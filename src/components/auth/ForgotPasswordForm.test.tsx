import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { authService } from "@/services/auth.service";
import { ForgotPasswordForm } from "./ForgotPasswordForm";

vi.mock("@/services/auth.service", () => ({
	authService: {
		forgotPassword: vi.fn(),
	},
}));

const authServiceMock = vi.mocked(authService);

function StateInspector() {
	const location = useLocation();
	const from = (location.state as { from?: string | { pathname?: string } })
		?.from;
	const fromString = typeof from === "string" ? from : from?.pathname;
	return fromString ? (
		<span data-testid="inherited-from">{fromString}</span>
	) : null;
}

function renderizar(
	onSuccess?: () => void,
	initialEntries: (string | { pathname: string; state?: unknown })[] = [
		"/esqueci-senha",
	],
) {
	return render(
		<MemoryRouter initialEntries={initialEntries}>
			<Routes>
				<Route
					path="/esqueci-senha"
					element={<ForgotPasswordForm onSuccess={onSuccess} />}
				/>
				<Route
					path="/login"
					element={
						<div>
							<p>Página de login</p>
							<StateInspector />
						</div>
					}
				/>
			</Routes>
		</MemoryRouter>,
	);
}

const campoEmail = () => screen.getByLabelText(/E-mail/);
const botaoEnviar = () =>
	screen.getByRole("button", { name: "Enviar link de recuperação" });

beforeEach(() => {
	vi.clearAllMocks();
});

describe("ForgotPasswordForm: validação", () => {
	it("exige e-mail antes de submeter", async () => {
		const usuario = userEvent.setup();
		renderizar();

		await usuario.click(botaoEnviar());

		expect(await screen.findByText("E-mail é obrigatório")).toBeInTheDocument();
		expect(authServiceMock.forgotPassword).not.toHaveBeenCalled();
	});

	it("recusa formato de e-mail inválido", async () => {
		const usuario = userEvent.setup();
		renderizar();

		await usuario.type(campoEmail(), "nao-eh-um-email");
		await usuario.click(botaoEnviar());

		expect(
			await screen.findByText("Insira um endereço de e-mail válido"),
		).toBeInTheDocument();
		expect(authServiceMock.forgotPassword).not.toHaveBeenCalled();
	});
});

describe("ForgotPasswordForm: envio e sucesso", () => {
	it("envia com sucesso e exibe mensagem neutra e aviso de spam", async () => {
		const usuario = userEvent.setup();
		const onSuccess = vi.fn();
		const respostaApi =
			"Se o e-mail estiver cadastrado, você receberá um link para redefinir sua senha.";

		authServiceMock.forgotPassword.mockResolvedValueOnce({
			message: respostaApi,
		});

		renderizar(onSuccess);

		await usuario.type(campoEmail(), "maria@verdear.dev");
		await usuario.click(botaoEnviar());

		expect(authServiceMock.forgotPassword).toHaveBeenCalledWith({
			email: "maria@verdear.dev",
		});

		expect(
			await screen.findByRole("heading", {
				name: "Verifique sua caixa de entrada",
			}),
		).toBeInTheDocument();

		expect(screen.getByText(respostaApi)).toBeInTheDocument();
		expect(
			screen.getByText(/Não se esqueça de conferir também a sua pasta de spam/),
		).toBeInTheDocument();
		expect(onSuccess).toHaveBeenCalledTimes(1);

		// Permite alternar de volta para enviar outro e-mail
		const botaoOutro = screen.getByRole("button", {
			name: "Enviar para outro e-mail",
		});
		await usuario.click(botaoOutro);

		expect(campoEmail()).toBeInTheDocument();
		expect(campoEmail()).toHaveValue("");
	});

	it("mostra mensagem de erro da API quando a requisição falha (ex: 429 rate limit)", async () => {
		const usuario = userEvent.setup();
		authServiceMock.forgotPassword.mockRejectedValueOnce({
			isAxiosError: true,
			response: {
				status: 429,
				data: {
					message:
						"Muitas tentativas em pouco tempo. Aguarde alguns minutos antes de tentar novamente.",
				},
			},
		});

		renderizar();

		await usuario.type(campoEmail(), "teste@verdear.dev");
		await usuario.click(botaoEnviar());

		expect(
			await screen.findByText(
				"Muitas tentativas em pouco tempo. Aguarde alguns minutos antes de tentar novamente.",
			),
		).toBeInTheDocument();
	});

	it("mostra fallback genérico quando a API devolve erro sem mensagem", async () => {
		const usuario = userEvent.setup();
		authServiceMock.forgotPassword.mockRejectedValueOnce(
			new Error("Network Error"),
		);

		renderizar();

		await usuario.type(campoEmail(), "teste@verdear.dev");
		await usuario.click(botaoEnviar());

		expect(
			await screen.findByText(
				"Não foi possível processar a solicitação. Tente novamente mais tarde.",
			),
		).toBeInTheDocument();
	});
});

describe("ForgotPasswordForm: links e navegação", () => {
	it("possui link para voltar ao login preservando o state", async () => {
		const usuario = userEvent.setup();
		renderizar(undefined, [
			{ pathname: "/esqueci-senha", state: { from: "/carrinho" } },
		]);

		const linkLogin = screen.getByRole("link", { name: "Voltar para o login" });
		expect(linkLogin).toHaveAttribute("href", "/login");

		await usuario.click(linkLogin);

		expect(await screen.findByText("Página de login")).toBeInTheDocument();
		expect(screen.getByTestId("inherited-from")).toHaveTextContent("/carrinho");
	});
});

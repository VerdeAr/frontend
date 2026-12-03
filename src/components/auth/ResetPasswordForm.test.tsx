import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { authService } from "@/services/auth.service";
import { ResetPasswordForm } from "./ResetPasswordForm";

vi.mock("@/services/auth.service", () => ({
	authService: {
		resetPassword: vi.fn(),
	},
}));

const authServiceMock = vi.mocked(authService);

function renderizar(
	token?: string,
	initialEntries: string[] = ["/redefinir-senha?token=tok-teste-123"],
	onSuccess?: () => void,
) {
	return render(
		<MemoryRouter initialEntries={initialEntries}>
			<Routes>
				<Route
					path="/redefinir-senha"
					element={<ResetPasswordForm token={token} onSuccess={onSuccess} />}
				/>
				<Route
					path="/esqueci-senha"
					element={<p>Página de solicitação de novo link</p>}
				/>
				<Route path="/login" element={<p>Página de login</p>} />
			</Routes>
		</MemoryRouter>,
	);
}

const campoNovaSenha = () => screen.getByLabelText(/Nova senha/);
const campoConfirmarSenha = () => screen.getByLabelText(/Confirmar nova senha/);
const botaoRedefinir = () =>
	screen.getByRole("button", { name: "Redefinir senha" });

beforeEach(() => {
	vi.clearAllMocks();
});

describe("ResetPasswordForm: token ausente", () => {
	it("mostra aviso e botão para pedir novo link quando não há token na URL nem por prop", async () => {
		const usuario = userEvent.setup();
		renderizar(undefined, ["/redefinir-senha"]);

		expect(
			screen.getByText("Link de recuperação inválido ou ausente"),
		).toBeInTheDocument();

		const botaoNovoLink = screen.getByRole("link", { name: "Pedir novo link" });
		expect(botaoNovoLink).toHaveAttribute("href", "/esqueci-senha");

		await usuario.click(botaoNovoLink);
		expect(
			await screen.findByText("Página de solicitação de novo link"),
		).toBeInTheDocument();
	});
});

describe("ResetPasswordForm: validação", () => {
	it("rejeita campos vazios antes de chamar a API", async () => {
		const usuario = userEvent.setup();
		renderizar();

		await usuario.click(botaoRedefinir());

		expect(
			await screen.findByText("Nova senha é obrigatória"),
		).toBeInTheDocument();
		expect(
			screen.getByText("Confirmação de senha é obrigatória"),
		).toBeInTheDocument();
		expect(authServiceMock.resetPassword).not.toHaveBeenCalled();
	});

	it("rejeita senha com menos de 6 caracteres", async () => {
		const usuario = userEvent.setup();
		renderizar();

		await usuario.type(campoNovaSenha(), "123");
		await usuario.type(campoConfirmarSenha(), "123");
		await usuario.click(botaoRedefinir());

		expect(
			await screen.findByText("A nova senha deve ter no mínimo 6 caracteres"),
		).toBeInTheDocument();
		expect(authServiceMock.resetPassword).not.toHaveBeenCalled();
	});

	it("rejeita senhas que não coincidem", async () => {
		const usuario = userEvent.setup();
		renderizar();

		await usuario.type(campoNovaSenha(), "senha123");
		await usuario.type(campoConfirmarSenha(), "outrasenha456");
		await usuario.click(botaoRedefinir());

		expect(
			await screen.findByText("As senhas não coincidem"),
		).toBeInTheDocument();
		expect(authServiceMock.resetPassword).not.toHaveBeenCalled();
	});
});

describe("ResetPasswordForm: interface e alternância de visibilidade", () => {
	it("alterna a visibilidade da nova senha e da confirmação", async () => {
		const usuario = userEvent.setup();
		renderizar();

		expect(campoNovaSenha()).toHaveAttribute("type", "password");
		expect(campoConfirmarSenha()).toHaveAttribute("type", "password");

		await usuario.click(
			screen.getByRole("button", { name: "Exibir nova senha" }),
		);
		expect(campoNovaSenha()).toHaveAttribute("type", "text");

		await usuario.click(
			screen.getByRole("button", { name: "Ocultar nova senha" }),
		);
		expect(campoNovaSenha()).toHaveAttribute("type", "password");

		await usuario.click(
			screen.getByRole("button", { name: "Exibir confirmação de senha" }),
		);
		expect(campoConfirmarSenha()).toHaveAttribute("type", "text");

		await usuario.click(
			screen.getByRole("button", { name: "Ocultar confirmação de senha" }),
		);
		expect(campoConfirmarSenha()).toHaveAttribute("type", "password");
	});
});

describe("ResetPasswordForm: envio e respostas da API", () => {
	it("envia com sucesso e exibe mensagem e botão para o login", async () => {
		const usuario = userEvent.setup();
		const onSuccess = vi.fn();
		authServiceMock.resetPassword.mockResolvedValueOnce({
			message: "Senha alterada com sucesso.",
		});

		renderizar(undefined, ["/redefinir-senha?token=meu-token-123"], onSuccess);

		await usuario.type(campoNovaSenha(), "novaSenhaForte1");
		await usuario.type(campoConfirmarSenha(), "novaSenhaForte1");
		await usuario.click(botaoRedefinir());

		expect(authServiceMock.resetPassword).toHaveBeenCalledWith({
			token: "meu-token-123",
			new_password: "novaSenhaForte1",
			confirm_password: "novaSenhaForte1",
		});

		expect(
			await screen.findByRole("heading", {
				name: "Senha redefinida com sucesso!",
			}),
		).toBeInTheDocument();
		expect(onSuccess).toHaveBeenCalledTimes(1);

		const linkLogin = screen.getByRole("link", { name: "Ir para o login" });
		expect(linkLogin).toHaveAttribute("href", "/login");

		await usuario.click(linkLogin);
		expect(await screen.findByText("Página de login")).toBeInTheDocument();
	});

	it("trata erro 400 de link expirado ou token inválido oferecendo pedir novo link", async () => {
		const usuario = userEvent.setup();
		authServiceMock.resetPassword.mockRejectedValueOnce({
			isAxiosError: true,
			response: {
				status: 400,
				data: {
					message: "Link de recuperação expirado ou inválido.",
				},
			},
		});

		renderizar();

		await usuario.type(campoNovaSenha(), "novaSenhaForte1");
		await usuario.type(campoConfirmarSenha(), "novaSenhaForte1");
		await usuario.click(botaoRedefinir());

		expect(
			await screen.findByRole("heading", {
				name: "Link expirado ou inválido",
			}),
		).toBeInTheDocument();
		expect(
			screen.getByText("Link de recuperação expirado ou inválido."),
		).toBeInTheDocument();

		const botaoNovoLink = screen.getByRole("link", { name: "Pedir novo link" });
		expect(botaoNovoLink).toHaveAttribute("href", "/esqueci-senha");
	});

	it("exibe mensagem de erro da API quando receber erro 429", async () => {
		const usuario = userEvent.setup();
		authServiceMock.resetPassword.mockRejectedValueOnce({
			isAxiosError: true,
			response: {
				status: 429,
				data: {
					message:
						"Muitas tentativas de redefinição. Aguarde antes de tentar novamente.",
				},
			},
		});

		renderizar();

		await usuario.type(campoNovaSenha(), "novaSenhaForte1");
		await usuario.type(campoConfirmarSenha(), "novaSenhaForte1");
		await usuario.click(botaoRedefinir());

		expect(
			await screen.findByText(
				"Muitas tentativas de redefinição. Aguarde antes de tentar novamente.",
			),
		).toBeInTheDocument();
	});
});

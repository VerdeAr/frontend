import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, Link, Outlet, RouterProvider } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/stores/auth.store";
import { criarUsuario } from "@/test/fixtures";
import type { RegisterData } from "@/types";
import { WelcomeEmailBanner } from "./WelcomeEmailBanner";

const mockRegisterPayload: RegisterData = {
	name: "Ana Produtora",
	email: "ana@verdear.com",
	password: "password123",
	cpf: "12345678901",
	role: "CLIENTE",
};

function TestShell() {
	return (
		<div>
			<WelcomeEmailBanner />
			<Outlet />
		</div>
	);
}

function renderWithRouter(initialPath = "/") {
	const router = createMemoryRouter(
		[
			{
				path: "/",
				element: <TestShell />,
				children: [
					{
						index: true,
						element: (
							<div>
								<h1>Vitrine</h1>
								<Link to="/produtos/1">Ver produto</Link>
							</div>
						),
					},
					{
						path: "cadastro",
						element: <h1>Cadastro</h1>,
					},
					{
						path: "produtos/:id",
						element: <h1>Detalhe do Produto</h1>,
					},
				],
			},
		],
		{ initialEntries: [initialPath] },
	);

	return render(<RouterProvider router={router} />);
}

describe("WelcomeEmailBanner - aviso de boas-vindas pós-cadastro (VER-84)", () => {
	beforeEach(() => {
		vi.clearAllMocks();
		useAuthStore.setState({
			user: null,
			isAuthenticated: false,
			isLoading: false,
			welcomeEmailNotice: null,
		});
	});

	it("displays the registered email notice once after successful registration and dismisses on close", async () => {
		const user = userEvent.setup();
		const registeredUser = criarUsuario({
			name: "Ana Produtora",
			email: "ana@verdear.com",
		});
		const registerSpy = vi
			.spyOn(authService, "register")
			.mockResolvedValue({ user: registeredUser });

		await useAuthStore.getState().register(mockRegisterPayload);

		renderWithRouter("/");

		const statusBanner = screen.getByRole("status");
		expect(statusBanner).toHaveTextContent(
			"Enviamos um e-mail de boas-vindas para ana@verdear.com.",
		);
		expect(statusBanner).toHaveTextContent(/spam/i);

		await user.click(
			screen.getByRole("button", {
				name: "Fechar aviso de e-mail de boas-vindas",
			}),
		);

		expect(screen.queryByRole("status")).not.toBeInTheDocument();
		expect(useAuthStore.getState().welcomeEmailNotice).toBeNull();

		registerSpy.mockRestore();
	});

	it("auto-dismisses after the user leaves the destination screen", async () => {
		const user = userEvent.setup();
		useAuthStore.setState({ welcomeEmailNotice: "ana@verdear.com" });

		renderWithRouter("/");

		expect(screen.getByRole("status")).toBeInTheDocument();

		await user.click(screen.getByRole("link", { name: "Ver produto" }));

		expect(
			await screen.findByRole("heading", { name: "Detalhe do Produto" }),
		).toBeInTheDocument();
		expect(screen.queryByRole("status")).not.toBeInTheDocument();
	});

	it("does not display any notice when registration fails", async () => {
		const registerSpy = vi
			.spyOn(authService, "register")
			.mockRejectedValue(new Error("E-mail já cadastrado"));

		await expect(
			useAuthStore.getState().register(mockRegisterPayload),
		).rejects.toThrow("E-mail já cadastrado");

		renderWithRouter("/");

		expect(screen.queryByRole("status")).not.toBeInTheDocument();
		expect(useAuthStore.getState().welcomeEmailNotice).toBeNull();

		registerSpy.mockRestore();
	});

	it("stays hidden while still on /cadastro", () => {
		useAuthStore.setState({ welcomeEmailNotice: "ana@verdear.com" });

		renderWithRouter("/cadastro");

		expect(
			screen.getByRole("heading", { name: "Cadastro" }),
		).toBeInTheDocument();
		expect(screen.queryByRole("status")).not.toBeInTheDocument();
	});
});

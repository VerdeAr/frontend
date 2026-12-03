import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it } from "vitest";
import ForgotPasswordPage from "@/pages/ForgotPasswordPage";
import { useAuthStore } from "@/stores";
import { criarUsuario } from "@/test/fixtures";

describe("ForgotPasswordPage", () => {
	beforeEach(() => {
		useAuthStore.setState({
			user: null,
			isAuthenticated: false,
			isLoading: false,
		});
	});

	it("renderiza o formulário de recuperação para visitante deslogado", () => {
		render(
			<MemoryRouter initialEntries={["/esqueci-senha"]}>
				<Routes>
					<Route path="/esqueci-senha" element={<ForgotPasswordPage />} />
				</Routes>
			</MemoryRouter>,
		);

		expect(
			screen.getByRole("heading", { name: "Recuperar senha" }),
		).toBeInTheDocument();
		expect(screen.getByLabelText(/E-mail/)).toBeInTheDocument();
	});

	it("redireciona para home ou state.from quando o usuário já está autenticado", () => {
		useAuthStore.setState({
			user: criarUsuario({ id: "user-1", email: "maria@verdear.dev" }),
			isAuthenticated: true,
			isLoading: false,
		});

		render(
			<MemoryRouter
				initialEntries={[
					{ pathname: "/esqueci-senha", state: { from: "/carrinho" } },
				]}
			>
				<Routes>
					<Route path="/esqueci-senha" element={<ForgotPasswordPage />} />
					<Route path="/carrinho" element={<p>Página do carrinho</p>} />
				</Routes>
			</MemoryRouter>,
		);

		expect(screen.getByText("Página do carrinho")).toBeInTheDocument();
		expect(
			screen.queryByRole("heading", { name: "Recuperar senha" }),
		).not.toBeInTheDocument();
	});
});

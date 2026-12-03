import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it } from "vitest";
import ResetPasswordPage from "@/pages/ResetPasswordPage";
import { useAuthStore } from "@/stores";
import { criarUsuario } from "@/test/fixtures";

describe("ResetPasswordPage", () => {
	beforeEach(() => {
		useAuthStore.setState({
			user: null,
			isAuthenticated: false,
			isLoading: false,
		});
	});

	it("renderiza o formulário de redefinição para visitante com token na URL", () => {
		render(
			<MemoryRouter initialEntries={["/redefinir-senha?token=tok-123"]}>
				<Routes>
					<Route path="/redefinir-senha" element={<ResetPasswordPage />} />
				</Routes>
			</MemoryRouter>,
		);

		expect(
			screen.getByRole("heading", { name: "Redefinir senha" }),
		).toBeInTheDocument();
		expect(screen.getByLabelText(/Nova senha/)).toBeInTheDocument();
		expect(screen.getByLabelText(/Confirmar nova senha/)).toBeInTheDocument();
	});

	it("continua acessível mesmo quando o usuário já está autenticado (funciona logado ou deslogado)", () => {
		useAuthStore.setState({
			user: criarUsuario({ id: "user-1", email: "maria@verdear.dev" }),
			isAuthenticated: true,
			isLoading: false,
		});

		render(
			<MemoryRouter initialEntries={["/redefinir-senha?token=tok-123"]}>
				<Routes>
					<Route path="/redefinir-senha" element={<ResetPasswordPage />} />
				</Routes>
			</MemoryRouter>,
		);

		expect(
			screen.getByRole("heading", { name: "Redefinir senha" }),
		).toBeInTheDocument();
		expect(screen.getByLabelText(/Nova senha/)).toBeInTheDocument();
	});
});

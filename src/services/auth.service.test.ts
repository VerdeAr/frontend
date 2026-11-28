import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "@/lib/api";
import { authService } from "./auth.service";

vi.mock("@/lib/api", () => ({
	api: {
		post: vi.fn(),
		get: vi.fn(),
		put: vi.fn(),
	},
}));

const apiMock = vi.mocked(api);

describe("authService: recuperação de senha", () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it("chama POST /auth/forgot-password com os dados corretos", async () => {
		const mockResponse = {
			data: {
				message:
					"Se o e-mail estiver cadastrado, você receberá um link para redefinir sua senha.",
			},
		};
		apiMock.post.mockResolvedValueOnce(mockResponse);

		const result = await authService.forgotPassword({
			email: "cliente@verdear.dev",
		});

		expect(apiMock.post).toHaveBeenCalledWith("/auth/forgot-password", {
			email: "cliente@verdear.dev",
		});
		expect(result).toEqual(mockResponse.data);
	});

	it("chama POST /auth/reset-password com token e nova senha", async () => {
		const mockResponse = {
			data: {
				message: "Senha alterada com sucesso.",
			},
		};
		apiMock.post.mockResolvedValueOnce(mockResponse);

		const payload = {
			token: "token-temporario-123",
			new_password: "novasenha123",
			confirm_password: "novasenha123",
		};

		const result = await authService.resetPassword(payload);

		expect(apiMock.post).toHaveBeenCalledWith("/auth/reset-password", payload);
		expect(result).toEqual(mockResponse.data);
	});
});

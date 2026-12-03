import { describe, expect, it } from "vitest";
import { forgotPasswordSchema, resetPasswordSchema } from "./auth.schema";

describe("forgotPasswordSchema", () => {
	it("valida com sucesso um e-mail correto", () => {
		const result = forgotPasswordSchema.safeParse({
			email: "cliente@verdear.dev",
		});
		expect(result.success).toBe(true);
	});

	it("rejeita e-mail em branco", () => {
		const result = forgotPasswordSchema.safeParse({ email: "" });
		expect(result.success).toBe(false);
		if (!result.success) {
			expect(result.error.issues[0]?.message).toBe("E-mail é obrigatório");
		}
	});

	it("rejeita e-mail com formato inválido", () => {
		const result = forgotPasswordSchema.safeParse({ email: "invalido" });
		expect(result.success).toBe(false);
		if (!result.success) {
			expect(result.error.issues[0]?.message).toBe(
				"Insira um endereço de e-mail válido",
			);
		}
	});
});

describe("resetPasswordSchema", () => {
	it("valida com sucesso quando todos os dados estão corretos e as senhas coincidem", () => {
		const result = resetPasswordSchema.safeParse({
			token: "token-valido-123",
			new_password: "novasenha123",
			confirm_password: "novasenha123",
		});
		expect(result.success).toBe(true);
	});

	it("rejeita token vazio", () => {
		const result = resetPasswordSchema.safeParse({
			token: "",
			new_password: "novasenha123",
			confirm_password: "novasenha123",
		});
		expect(result.success).toBe(false);
		if (!result.success) {
			expect(
				result.error.issues.some(
					(i) => i.message === "Token de recuperação é obrigatório",
				),
			).toBe(true);
		}
	});

	it("rejeita senha com menos de 6 caracteres", () => {
		const result = resetPasswordSchema.safeParse({
			token: "token-valido",
			new_password: "123",
			confirm_password: "123",
		});
		expect(result.success).toBe(false);
		if (!result.success) {
			expect(
				result.error.issues.some(
					(i) => i.message === "A nova senha deve ter no mínimo 6 caracteres",
				),
			).toBe(true);
		}
	});

	it("rejeita quando as senhas são diferentes", () => {
		const result = resetPasswordSchema.safeParse({
			token: "token-valido",
			new_password: "novasenha123",
			confirm_password: "outrasenha456",
		});
		expect(result.success).toBe(false);
		if (!result.success) {
			expect(
				result.error.issues.some(
					(i) => i.message === "As senhas não coincidem",
				),
			).toBe(true);
		}
	});
});

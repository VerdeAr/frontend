import { z } from "zod";

export const updateProfileSchema = z.object({
	name: z
		.string()
		.min(2, "Nome deve ter pelo menos 2 caracteres")
		.max(100, "Nome muito longo"),
	phone: z.string().max(20).optional().or(z.literal("")),
	address: z.string().max(255).optional().or(z.literal("")),
	neighborhood_id: z.string().optional().or(z.literal("")),
	cep: z.string().max(9).optional().or(z.literal("")),
	street: z.string().max(255).optional().or(z.literal("")),
	number: z.string().max(20).optional().or(z.literal("")),
	complement: z.string().max(100).optional().or(z.literal("")),
	neighborhood: z.string().max(100).optional().or(z.literal("")),
	city: z.string().max(100).optional().or(z.literal("")),
	state: z.string().max(2).optional().or(z.literal("")),

	// Campos opcionais do Vendedor Rural
	farm_name: z.string().max(150).optional().or(z.literal("")),
	description: z.string().max(500).optional().or(z.literal("")),
});

export type UpdateProfileFormData = z.infer<typeof updateProfileSchema>;

export const updatePasswordSchema = z
	.object({
		current_password: z.string().min(1, "Senha atual é obrigatória"),
		new_password: z
			.string()
			.min(6, "A nova senha deve ter no mínimo 6 caracteres"),
		confirm_password: z
			.string()
			.min(6, "Confirmação de senha deve ter no mínimo 6 caracteres"),
	})
	.refine((data) => data.new_password === data.confirm_password, {
		message: "A nova senha e a confirmação não coincidem",
		path: ["confirm_password"],
	});

export type UpdatePasswordFormData = z.infer<typeof updatePasswordSchema>;

export const updateShippingRateSchema = z.object({
	fixed_shipping_rate: z
		.number()
		.min(0, "A taxa de frete não pode ser negativa"),
});

export type UpdateShippingRateFormData = z.infer<
	typeof updateShippingRateSchema
>;

export const updateShippingSchema = z
	.object({
		shipping_type: z.enum(["FIXO", "CALCULADO"]),
		fixed_shipping_rate: z
			.number()
			.min(0, "A taxa de frete não pode ser negativa")
			.optional()
			.nullable(),
		base_rate: z
			.number()
			.min(0, "A taxa base não pode ser negativa")
			.optional()
			.nullable(),
		price_per_km: z
			.number()
			.min(0, "O preço por km não pode ser negativo")
			.optional()
			.nullable(),
		max_radius: z
			.number()
			.min(1, "O raio de atendimento deve ser de pelo menos 1 km")
			.optional()
			.nullable(),
		latitude: z.number().nullable().optional(),
		longitude: z.number().nullable().optional(),
	})
	.superRefine((data, ctx) => {
		if (data.shipping_type === "FIXO") {
			if (
				data.fixed_shipping_rate == null ||
				Number.isNaN(data.fixed_shipping_rate)
			) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					message: "Informe a taxa fixa de entrega",
					path: ["fixed_shipping_rate"],
				});
			}
		} else if (data.shipping_type === "CALCULADO") {
			if (data.base_rate == null || Number.isNaN(data.base_rate)) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					message: "Informe a taxa base de entrega",
					path: ["base_rate"],
				});
			}
			if (data.price_per_km == null || Number.isNaN(data.price_per_km)) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					message: "Informe o preço por quilômetro",
					path: ["price_per_km"],
				});
			}
			if (data.max_radius == null || Number.isNaN(data.max_radius)) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					message: "Informe o raio máximo de atendimento em km",
					path: ["max_radius"],
				});
			}
			if (data.latitude == null || data.longitude == null) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					message:
						"Marque a localização da sua propriedade rural no mapa ou utilize sua localização atual",
					path: ["latitude"],
				});
			}
		}
	});

export type UpdateShippingFormData = z.infer<typeof updateShippingSchema>;

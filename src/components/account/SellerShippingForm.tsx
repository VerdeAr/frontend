import { zodResolver } from "@hookform/resolvers/zod";
import {
	AlertCircle,
	CheckCircle2,
	DollarSign,
	Loader2,
	Navigation,
	Save,
	Truck,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { FormInput } from "@/components/ui/form-input";
import { cn } from "@/lib/utils";
import {
	type UpdateShippingFormData,
	updateShippingSchema,
} from "@/schemas/person.schema";
import { authService } from "@/services";
import { useAuthStore } from "@/stores";
import { SellerPropertyMap } from "./SellerPropertyMap";

interface SellerShippingFormProps {
	className?: string;
}

export function SellerShippingForm({ className }: SellerShippingFormProps) {
	const { user, setUser } = useAuthStore();
	const [serverError, setServerError] = useState<string | null>(null);
	const [successMessage, setSuccessMessage] = useState<string | null>(null);

	// Determina o tipo de frete inicial salvo no perfil do vendedor
	const sellerData = user?.seller;
	const savedLat = sellerData?.latitude ?? user?.latitude ?? null;
	const savedLng = sellerData?.longitude ?? user?.longitude ?? null;
	const savedShippingType =
		sellerData?.shipping_type ||
		user?.shipping_type ||
		(savedLat != null && savedLng != null ? "CALCULADO" : "FIXO");

	const defaultValues: UpdateShippingFormData = {
		shipping_type: savedShippingType as "FIXO" | "CALCULADO",
		fixed_shipping_rate: Number(user?.fixed_shipping_rate ?? 0),
		base_rate: Number(
			sellerData?.base_rate ??
				sellerData?.base_shipping_rate ??
				user?.base_rate ??
				user?.fixed_shipping_rate ??
				5,
		),
		price_per_km: Number(sellerData?.price_per_km ?? user?.price_per_km ?? 1.5),
		max_radius: Number(
			sellerData?.max_radius ??
				sellerData?.max_distance ??
				user?.max_radius ??
				20,
		),
		latitude: savedLat != null ? Number(savedLat) : null,
		longitude: savedLng != null ? Number(savedLng) : null,
	};

	const {
		register,
		handleSubmit,
		watch,
		setValue,
		reset,
		formState: { errors, isSubmitting },
	} = useForm<UpdateShippingFormData>({
		resolver: zodResolver(updateShippingSchema),
		defaultValues,
	});

	// Sincroniza os valores quando o usuário do store atualizar
	useEffect(() => {
		if (user) {
			const sData = user.seller;
			const lat = sData?.latitude ?? user.latitude ?? null;
			const lng = sData?.longitude ?? user.longitude ?? null;
			const sType =
				sData?.shipping_type ||
				user.shipping_type ||
				(lat != null && lng != null ? "CALCULADO" : "FIXO");

			reset({
				shipping_type: sType as "FIXO" | "CALCULADO",
				fixed_shipping_rate: Number(user.fixed_shipping_rate ?? 0),
				base_rate: Number(
					sData?.base_rate ??
						sData?.base_shipping_rate ??
						user.base_rate ??
						user.fixed_shipping_rate ??
						5,
				),
				price_per_km: Number(sData?.price_per_km ?? user.price_per_km ?? 1.5),
				max_radius: Number(
					sData?.max_radius ?? sData?.max_distance ?? user.max_radius ?? 20,
				),
				latitude: lat != null ? Number(lat) : null,
				longitude: lng != null ? Number(lng) : null,
			});
		}
	}, [user, reset]);

	const selectedShippingType = watch("shipping_type");
	const currentLatitude = watch("latitude");
	const currentLongitude = watch("longitude");

	const handleShippingTypeChange = (type: "FIXO" | "CALCULADO") => {
		setValue("shipping_type", type, {
			shouldDirty: true,
			shouldValidate: true,
		});
	};

	const handleLocationChange = (lat: number, lng: number) => {
		setValue("latitude", lat, { shouldDirty: true, shouldValidate: true });
		setValue("longitude", lng, { shouldDirty: true, shouldValidate: true });
	};

	const onSubmit = async (data: UpdateShippingFormData) => {
		setServerError(null);
		setSuccessMessage(null);

		try {
			// No frete fixo, latitude e longitude devem ser enviadas como null
			const payload = {
				shipping_type: data.shipping_type,
				fixed_shipping_rate:
					data.shipping_type === "FIXO"
						? Number(data.fixed_shipping_rate)
						: null,
				base_rate:
					data.shipping_type === "CALCULADO" ? Number(data.base_rate) : null,
				base_shipping_rate:
					data.shipping_type === "CALCULADO" ? Number(data.base_rate) : null,
				price_per_km:
					data.shipping_type === "CALCULADO" ? Number(data.price_per_km) : null,
				max_radius:
					data.shipping_type === "CALCULADO" ? Number(data.max_radius) : null,
				latitude: data.shipping_type === "CALCULADO" ? data.latitude : null,
				longitude: data.shipping_type === "CALCULADO" ? data.longitude : null,
			};

			const result = await authService.updateShipping(payload);

			if (user) {
				const updatedSeller = user.seller
					? {
							...user.seller,
							shipping_type: payload.shipping_type,
							fixed_shipping_rate: payload.fixed_shipping_rate,
							base_rate: payload.base_rate,
							price_per_km: payload.price_per_km,
							max_radius: payload.max_radius,
							latitude: payload.latitude,
							longitude: payload.longitude,
						}
					: null;

				setUser({
					...user,
					shipping_type: payload.shipping_type,
					fixed_shipping_rate: payload.fixed_shipping_rate,
					base_rate: payload.base_rate,
					price_per_km: payload.price_per_km,
					max_radius: payload.max_radius,
					latitude: payload.latitude,
					longitude: payload.longitude,
					seller: updatedSeller,
				});
			}

			setSuccessMessage(
				result.message || "Configuração de frete salva com sucesso!",
			);
			reset(data);
		} catch (err: unknown) {
			const error = err as {
				response?: { data?: { message?: string } };
				message?: string;
			};
			setServerError(
				error.response?.data?.message ||
					"Não foi possível salvar as configurações de frete.",
			);
		}
	};

	return (
		<form
			onSubmit={handleSubmit(onSubmit)}
			noValidate
			className={cn("flex flex-col gap-6 w-full max-w-xl", className)}
		>
			{/* Informações Gerais */}
			<div className="flex items-center gap-3 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-800 dark:text-emerald-300">
				<Truck className="size-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
				<p className="text-xs sm:text-sm leading-relaxed">
					Escolha a modalidade de entrega oferecida pela sua propriedade rural:
					valor fixo por pedido ou cálculo automático dinâmico pela distância
					(km).
				</p>
			</div>

			{/* Seletor de Tipo de Frete: Fixo vs. Calculado */}
			<div className="flex flex-col gap-2">
				<span className="text-xs sm:text-sm font-semibold text-foreground">
					Tipo de Cobrança do Frete
				</span>
				<div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
					<button
						type="button"
						onClick={() => handleShippingTypeChange("FIXO")}
						className={cn(
							"flex items-center gap-3 p-4 rounded-2xl border text-left transition-all min-h-[44px]",
							selectedShippingType === "FIXO"
								? "border-primary bg-primary/10 text-foreground ring-2 ring-primary/30"
								: "border-border/70 bg-card hover:bg-muted/50 text-muted-foreground",
						)}
					>
						<div
							className={cn(
								"flex size-9 items-center justify-center rounded-xl shrink-0",
								selectedShippingType === "FIXO"
									? "bg-primary text-primary-foreground"
									: "bg-muted text-muted-foreground",
							)}
						>
							<DollarSign className="size-5" />
						</div>
						<div className="flex flex-col">
							<span className="font-semibold text-xs sm:text-sm text-foreground">
								Frete Fixo
							</span>
							<span className="text-[11px] text-muted-foreground">
								Valor único para qualquer entrega na região
							</span>
						</div>
					</button>

					<button
						type="button"
						onClick={() => handleShippingTypeChange("CALCULADO")}
						className={cn(
							"flex items-center gap-3 p-4 rounded-2xl border text-left transition-all min-h-[44px]",
							selectedShippingType === "CALCULADO"
								? "border-primary bg-primary/10 text-foreground ring-2 ring-primary/30"
								: "border-border/70 bg-card hover:bg-muted/50 text-muted-foreground",
						)}
					>
						<div
							className={cn(
								"flex size-9 items-center justify-center rounded-xl shrink-0",
								selectedShippingType === "CALCULADO"
									? "bg-primary text-primary-foreground"
									: "bg-muted text-muted-foreground",
							)}
						>
							<Navigation className="size-5" />
						</div>
						<div className="flex flex-col">
							<span className="font-semibold text-xs sm:text-sm text-foreground">
								Calculado por Distância
							</span>
							<span className="text-[11px] text-muted-foreground">
								Taxa base + preço por km até o raio máximo
							</span>
						</div>
					</button>
				</div>
			</div>

			{serverError && (
				<div
					role="alert"
					className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 p-3.5 text-sm text-destructive dark:bg-destructive/20"
				>
					<AlertCircle className="size-4 shrink-0 mt-0.5" />
					<span className="leading-tight">{serverError}</span>
				</div>
			)}

			{successMessage && (
				<div
					role="status"
					className="flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-sm text-emerald-700 dark:text-emerald-300 dark:bg-emerald-500/15"
				>
					<CheckCircle2 className="size-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
					<span className="leading-tight">{successMessage}</span>
				</div>
			)}

			{/* Campos da Modalidade: Frete Fixo */}
			{selectedShippingType === "FIXO" && (
				<div className="flex flex-col gap-4 animate-in fade-in duration-200">
					<FormInput
						id="fixed_shipping_rate"
						label="Taxa Fixa de Entrega (R$)"
						required
						type="number"
						step="0.01"
						min="0"
						placeholder="0.00"
						helperText="Informe 0 se oferecer frete grátis para todos os pedidos na região."
						error={errors.fixed_shipping_rate?.message}
						disabled={isSubmitting}
						{...register("fixed_shipping_rate", { valueAsNumber: true })}
					/>
				</div>
			)}

			{/* Campos da Modalidade: Frete Calculado por Distância */}
			{selectedShippingType === "CALCULADO" && (
				<div className="flex flex-col gap-5 animate-in fade-in duration-200">
					<div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
						<FormInput
							id="base_rate"
							label="Taxa Base (R$)"
							required
							type="number"
							step="0.01"
							min="0"
							placeholder="5.00"
							helperText="Valor de partida da entrega"
							error={errors.base_rate?.message}
							disabled={isSubmitting}
							{...register("base_rate", { valueAsNumber: true })}
						/>

						<FormInput
							id="price_per_km"
							label="Preço por km (R$)"
							required
							type="number"
							step="0.01"
							min="0"
							placeholder="1.50"
							helperText="Cobrado por cada km rodado"
							error={errors.price_per_km?.message}
							disabled={isSubmitting}
							{...register("price_per_km", { valueAsNumber: true })}
						/>

						<FormInput
							id="max_radius"
							label="Raio Máximo (km)"
							required
							type="number"
							step="1"
							min="1"
							placeholder="25"
							helperText="Distância máxima atendida"
							error={errors.max_radius?.message}
							disabled={isSubmitting}
							{...register("max_radius", { valueAsNumber: true })}
						/>
					</div>

					{/* Mapa com clique e botão "Usar minha localização", sem digitação de coordenadas */}
					<SellerPropertyMap
						latitude={currentLatitude}
						longitude={currentLongitude}
						onLocationChange={handleLocationChange}
						error={errors.latitude?.message}
					/>
				</div>
			)}

			<div className="flex justify-end pt-2">
				<Button
					type="submit"
					className="h-11 px-6 font-semibold text-sm rounded-xl shadow-xs transition-all w-full sm:w-auto"
					disabled={isSubmitting}
				>
					{isSubmitting ? (
						<>
							<Loader2 className="size-4 animate-spin mr-2" />
							Salvando...
						</>
					) : (
						<>
							<Save className="size-4 mr-2" />
							Salvar Configuração de Frete
						</>
					)}
				</Button>
			</div>
		</form>
	);
}

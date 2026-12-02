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
import { authService, type UpdateShippingResponse } from "@/services";
import { useAuthStore } from "@/stores";
import type { UpdateShippingData, User } from "@/types";
import { SellerPropertyMap } from "./SellerPropertyMap";

interface SellerShippingFormProps {
	className?: string;
}

function parseOptionalNumber(value: unknown): number | null {
	if (value === "" || value === null || value === undefined) {
		return null;
	}
	const parsed = Number(value);
	return Number.isNaN(parsed) ? null : parsed;
}

function buildFormValues(user: User | null): UpdateShippingFormData {
	const sellerData = user?.seller;
	const savedLat = parseOptionalNumber(sellerData?.latitude ?? user?.latitude);
	const savedLng = parseOptionalNumber(
		sellerData?.longitude ?? user?.longitude,
	);
	const savedShippingType =
		savedLat != null && savedLng != null ? "CALCULADO" : "FIXO";

	return {
		shipping_type: savedShippingType,
		fixed_shipping_rate: parseOptionalNumber(
			sellerData?.fixed_shipping_rate ?? user?.fixed_shipping_rate,
		),
		shipping_base_fee: parseOptionalNumber(
			sellerData?.shipping_base_fee ?? user?.shipping_base_fee,
		),
		shipping_price_per_km: parseOptionalNumber(
			sellerData?.shipping_price_per_km ?? user?.shipping_price_per_km,
		),
		max_delivery_radius_km: parseOptionalNumber(
			sellerData?.max_delivery_radius_km ?? user?.max_delivery_radius_km,
		),
		latitude: savedLat,
		longitude: savedLng,
	};
}

function buildUpdatedUser(
	user: User,
	payload: UpdateShippingData,
	result: UpdateShippingResponse,
): User {
	if (result.user) {
		return {
			...user,
			...result.user,
			seller: result.user.seller ?? result.seller ?? user.seller,
		};
	}

	const nextFixedRate =
		result.fixed_shipping_rate !== undefined
			? parseOptionalNumber(result.fixed_shipping_rate)
			: "fixed_shipping_rate" in payload
				? payload.fixed_shipping_rate
				: user.fixed_shipping_rate;

	const nextBaseFee =
		result.shipping_base_fee !== undefined
			? result.shipping_base_fee
			: "shipping_base_fee" in payload
				? payload.shipping_base_fee
				: user.seller?.shipping_base_fee;

	const nextPricePerKm =
		result.shipping_price_per_km !== undefined
			? result.shipping_price_per_km
			: "shipping_price_per_km" in payload
				? payload.shipping_price_per_km
				: user.seller?.shipping_price_per_km;

	const nextMaxRadius =
		result.max_delivery_radius_km !== undefined
			? result.max_delivery_radius_km
			: "max_delivery_radius_km" in payload
				? payload.max_delivery_radius_km
				: user.seller?.max_delivery_radius_km;

	const nextLat =
		result.latitude !== undefined ? result.latitude : payload.latitude;
	const nextLng =
		result.longitude !== undefined ? result.longitude : payload.longitude;

	const updatedSeller = user.seller
		? {
				...user.seller,
				...result.seller,
				fixed_shipping_rate:
					result.seller?.fixed_shipping_rate ?? nextFixedRate,
				shipping_base_fee: result.seller?.shipping_base_fee ?? nextBaseFee,
				shipping_price_per_km:
					result.seller?.shipping_price_per_km ?? nextPricePerKm,
				max_delivery_radius_km:
					result.seller?.max_delivery_radius_km ?? nextMaxRadius,
				latitude: result.seller?.latitude ?? nextLat,
				longitude: result.seller?.longitude ?? nextLng,
			}
		: (result.seller ?? null);

	return {
		...user,
		fixed_shipping_rate: nextFixedRate,
		shipping_base_fee: nextBaseFee,
		shipping_price_per_km: nextPricePerKm,
		max_delivery_radius_km: nextMaxRadius,
		latitude: nextLat,
		longitude: nextLng,
		seller: updatedSeller,
	};
}

export function SellerShippingForm({ className }: SellerShippingFormProps) {
	const { user, setUser } = useAuthStore();
	const [serverError, setServerError] = useState<string | null>(null);
	const [successMessage, setSuccessMessage] = useState<string | null>(null);

	const {
		register,
		handleSubmit,
		watch,
		setValue,
		reset,
		formState: { errors, isSubmitting },
	} = useForm<UpdateShippingFormData>({
		resolver: zodResolver(updateShippingSchema),
		defaultValues: buildFormValues(user),
	});

	// Sincroniza os valores quando o usuário do store atualizar
	useEffect(() => {
		if (user) {
			reset(buildFormValues(user));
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
			// Calculado envia apenas campos de distância + coordenadas; fixo envia fixed_shipping_rate e coordenadas null
			const payload: UpdateShippingData =
				data.shipping_type === "CALCULADO"
					? {
							shipping_base_fee: Number(data.shipping_base_fee),
							shipping_price_per_km: Number(data.shipping_price_per_km),
							max_delivery_radius_km:
								data.max_delivery_radius_km != null
									? Number(data.max_delivery_radius_km)
									: null,
							latitude: Number(data.latitude),
							longitude: Number(data.longitude),
						}
					: {
							fixed_shipping_rate: Number(data.fixed_shipping_rate),
							latitude: null,
							longitude: null,
						};

			const result = await authService.updateShipping(payload);

			if (user) {
				const updatedUser = buildUpdatedUser(user, payload, result);
				setUser(updatedUser);
				reset(buildFormValues(updatedUser));
			} else {
				reset(data);
			}

			setSuccessMessage(
				result.message || "Configuração de frete salva com sucesso!",
			);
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
						{...register("fixed_shipping_rate", {
							setValueAs: parseOptionalNumber,
						})}
					/>
				</div>
			)}

			{/* Campos da Modalidade: Frete Calculado por Distância */}
			{selectedShippingType === "CALCULADO" && (
				<div className="flex flex-col gap-5 animate-in fade-in duration-200">
					<div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
						<FormInput
							id="shipping_base_fee"
							label="Taxa Base (R$)"
							required
							type="number"
							step="0.01"
							min="0"
							placeholder="5.00"
							helperText="Valor de partida da entrega"
							error={errors.shipping_base_fee?.message}
							disabled={isSubmitting}
							{...register("shipping_base_fee", {
								setValueAs: parseOptionalNumber,
							})}
						/>

						<FormInput
							id="shipping_price_per_km"
							label="Preço por km (R$)"
							required
							type="number"
							step="0.01"
							min="0"
							placeholder="1.50"
							helperText="Cobrado por cada km rodado"
							error={errors.shipping_price_per_km?.message}
							disabled={isSubmitting}
							{...register("shipping_price_per_km", {
								setValueAs: parseOptionalNumber,
							})}
						/>

						<FormInput
							id="max_delivery_radius_km"
							label="Raio Máximo (km)"
							type="number"
							step="1"
							min="1"
							placeholder="Sem limite"
							helperText="Opcional. Deixe vazio para sem limite"
							error={errors.max_delivery_radius_km?.message}
							disabled={isSubmitting}
							{...register("max_delivery_radius_km", {
								setValueAs: parseOptionalNumber,
							})}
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

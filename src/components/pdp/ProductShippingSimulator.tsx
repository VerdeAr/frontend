import {
	AlertCircle,
	CheckCircle2,
	Clock,
	HelpCircle,
	Loader2,
	Map as MapIcon,
	MapPin,
	Navigation,
	RefreshCw,
	Store,
	Truck,
} from "lucide-react";
import { useId, useState } from "react";
import {
	DeliveryRouteMap,
	DeliveryRouteMapSkeleton,
} from "@/components/common";
import { Button } from "@/components/ui/button";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatBRL } from "@/lib/formatters";
import { maskCep } from "@/lib/masks";
import { cn } from "@/lib/utils";
import {
	type CalcularRotaResponse,
	freteService,
} from "@/services/frete.service";
import { useAuthStore } from "@/stores/auth.store";
import type { Neighborhood } from "@/types";

export interface ProductShippingSimulatorProps {
	sellerId?: string;
	sellerFixedShippingRate?: number | null;
	neighborhoods?: Neighborhood[];
	className?: string;
}

export function ProductShippingSimulator({
	sellerId,
	className,
}: ProductShippingSimulatorProps) {
	const user = useAuthStore((state) => state.user);
	const cepInputId = useId();

	const initialCep = user?.zip_code || user?.cep;
	const [cep, setCep] = useState<string>(initialCep ? maskCep(initialCep) : "");
	const [isCalculating, setIsCalculating] = useState(false);
	const [calculation, setCalculation] = useState<CalcularRotaResponse | null>(
		null,
	);
	const [error, setError] = useState<string | null>(null);
	const [isMapExpanded, setIsMapExpanded] = useState(true);

	const handleCepChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const raw = e.target.value;
		const masked = maskCep(raw);
		setCep(masked);
		setError(null);

		const digitsOnly = masked.replace(/\D/g, "");
		if (digitsOnly.length === 8) {
			simulateShipping(digitsOnly);
		}
	};

	const simulateShipping = async (cleanCep?: string) => {
		const cepToUse = cleanCep || cep.replace(/\D/g, "");
		if (cepToUse.length !== 8) {
			setError("Digite um CEP válido com 8 dígitos.");
			return;
		}

		setIsCalculating(true);
		setError(null);

		try {
			const result = await freteService.calcularRota({
				cep: cepToUse,
				seller_id: sellerId,
			});
			setCalculation(result);
		} catch (err: unknown) {
			console.warn("Erro ao simular frete na PDP:", err);
			const message = getApiErrorMessage(
				err,
				"Não foi possível calcular o frete para este CEP. Tente novamente.",
			);
			setError(message);
		} finally {
			setIsCalculating(false);
		}
	};

	const isOutOfRange =
		calculation?.within_radius === false ||
		calculation?.status === "FORA_DO_RAIO" ||
		calculation?.status === "OUT_OF_RANGE";

	const isUnavailable =
		calculation?.status === "INDISPONIVEL" ||
		calculation?.status === "UNAVAILABLE";

	const shippingCostValue =
		calculation?.shipping_cost ?? calculation?.shipping_fee ?? 0;

	return (
		<div
			className={cn(
				"flex w-full flex-col gap-3.5 rounded-2xl border border-border/60 bg-card/60 p-4 shadow-xs sm:rounded-3xl sm:p-5",
				className,
			)}
		>
			{/* Cabeçalho */}
			<div className="flex items-center gap-2">
				<div className="flex size-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
					<Truck className="size-5" />
				</div>
				<div>
					<h2 className="text-sm font-bold text-foreground sm:text-base">
						Simulação de Frete e Entrega
					</h2>
					<p className="text-[11px] text-muted-foreground sm:text-xs">
						Cálculo oficial calculado diretamente com a propriedade rural
					</p>
				</div>
			</div>

			{/* Campo de CEP com Touch Target >= 44px */}
			<form
				onSubmit={(e) => {
					e.preventDefault();
					simulateShipping();
				}}
				className="flex flex-col gap-1.5 pt-1"
			>
				<label
					htmlFor={cepInputId}
					className="text-xs font-medium text-foreground flex items-center gap-1"
				>
					<MapPin className="size-3.5 text-muted-foreground" />
					<span>Informe seu CEP para calcular o frete e trajeto:</span>
				</label>

				<div className="flex items-center gap-2">
					<div className="relative flex-1">
						<input
							id={cepInputId}
							type="text"
							inputMode="numeric"
							value={cep}
							onChange={handleCepChange}
							placeholder="00000-000"
							maxLength={9}
							disabled={isCalculating}
							className="h-11 w-full rounded-xl border border-border/70 bg-background px-3 py-2 text-xs font-medium text-foreground transition-colors focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 sm:text-sm disabled:opacity-60"
						/>
						{isCalculating && (
							<div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
								<Loader2 className="size-4 animate-spin text-emerald-600" />
							</div>
						)}
					</div>

					<Button
						type="submit"
						disabled={isCalculating || cep.replace(/\D/g, "").length !== 8}
						className="h-11 px-5 text-xs font-semibold rounded-xl"
					>
						Calcular
					</Button>
				</div>
			</form>

			{/* Mensagem de Erro com Tentar Novamente */}
			{error && (
				<div className="rounded-xl border border-destructive/20 bg-destructive/10 p-3 text-xs flex items-center justify-between gap-2 text-destructive">
					<div className="flex items-center gap-2">
						<HelpCircle className="size-4 shrink-0" />
						<span>{error}</span>
					</div>
					<Button
						type="button"
						variant="outline"
						size="sm"
						onClick={() => simulateShipping()}
						className="h-8 text-[11px] gap-1 shrink-0"
					>
						<RefreshCw className="size-3" />
						<span>Tentar</span>
					</Button>
				</div>
			)}

			{/* Alerta de Fora do Raio ou Indisponível */}
			{calculation && (isOutOfRange || isUnavailable) && (
				<div className="rounded-xl border border-destructive/20 bg-destructive/10 p-3.5 text-xs flex flex-col gap-1.5 text-destructive">
					<div className="flex items-center gap-2 font-semibold">
						<AlertCircle className="size-4 shrink-0" />
						<span>
							{isOutOfRange
								? "Fora do raio de entrega"
								: "Entrega indisponível para este destino"}
						</span>
					</div>
					<p className="text-[11px] text-muted-foreground leading-relaxed">
						{calculation.message ||
							"A propriedade rural deste produto não realiza entrega direta neste endereço. Você pode selecionar a opção de Retirada no Local gratuitamente."}
					</p>
				</div>
			)}

			{/* Resultado da Simulação Bem-sucedida */}
			{calculation && !isOutOfRange && !isUnavailable && (
				<div className="flex flex-col gap-3 rounded-xl border border-emerald-600/20 bg-emerald-50/60 p-3.5 text-xs dark:bg-emerald-950/30 transition-all">
					<div className="flex items-center justify-between gap-2 border-b border-emerald-600/15 pb-2.5">
						<div className="flex flex-col">
							<span className="font-semibold text-foreground text-xs sm:text-sm">
								Entrega em domicílio
							</span>
							<span className="text-[11px] text-muted-foreground">
								{calculation.destination?.label || `CEP ${cep}`}
							</span>
						</div>
						<div className="text-right">
							<span className="text-sm sm:text-base font-bold text-emerald-700 dark:text-emerald-300">
								{shippingCostValue === 0
									? "Grátis"
									: formatBRL(shippingCostValue)}
							</span>
						</div>
					</div>

					{/* Distância e tempo de condução da rota (quando disponíveis) */}
					{(calculation.distance_km !== undefined ||
						calculation.duration_min !== undefined) && (
						<div className="grid grid-cols-2 gap-2 text-[11px] text-muted-foreground pt-0.5">
							{calculation.distance_km !== undefined && (
								<div className="flex items-center gap-1.5">
									<Navigation className="size-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
									<span>
										Distância: <strong>{calculation.distance_km} km</strong>
									</span>
								</div>
							)}
							{calculation.duration_min !== undefined && (
								<div className="flex items-center gap-1.5">
									<Clock className="size-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
									<span>
										Tempo estimado:{" "}
										<strong>~{calculation.duration_min} min</strong>
									</span>
								</div>
							)}
						</div>
					)}

					{/* Trajeto e Mapa Interativo (exibido apenas quando houver route) */}
					{Boolean(calculation.route ?? calculation.geojson) && (
						<>
							<div className="flex items-center justify-between text-[11px] text-muted-foreground/80 bg-background/50 rounded-lg p-2 border border-border/40">
								<span>Trajeto da propriedade rural até você</span>
								<button
									type="button"
									onClick={() => setIsMapExpanded((prev) => !prev)}
									className="inline-flex items-center gap-1 font-medium text-emerald-700 hover:text-emerald-800 dark:text-emerald-400 transition-colors"
								>
									<MapIcon className="size-3" />
									<span>{isMapExpanded ? "Ocultar Mapa" : "Ver Rota"}</span>
								</button>
							</div>

							{isMapExpanded && (
								<div className="pt-1 animate-in fade-in duration-300">
									<DeliveryRouteMap
										route={calculation.route ?? calculation.geojson}
										origin={calculation.origin}
										destination={calculation.destination}
										distanceKm={calculation.distance_km}
										durationMinutes={calculation.duration_min}
										className="h-56 sm:h-64 rounded-xl"
									/>
								</div>
							)}
						</>
					)}

					<div className="flex items-center gap-2 text-muted-foreground text-[11px]">
						<CheckCircle2 className="size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
						<span>
							Mesmo valor e condições aplicadas diretamente no carrinho
						</span>
					</div>
				</div>
			)}

			{/* Carregando com Esqueleto */}
			{isCalculating && (
				<DeliveryRouteMapSkeleton className="h-44 sm:h-52 rounded-xl" />
			)}

			{/* Opção Adicional: Retirada no Local (Sempre Grátis) */}
			<div className="flex items-center justify-between rounded-xl border border-border/40 bg-muted/20 p-2.5 text-xs">
				<div className="flex items-center gap-2">
					<Store className="size-4 text-emerald-600 dark:text-emerald-400" />
					<span className="font-medium text-foreground">
						Retirada na Propriedade Rural
					</span>
				</div>
				<span className="font-semibold text-emerald-700 dark:text-emerald-300">
					Grátis
				</span>
			</div>
		</div>
	);
}

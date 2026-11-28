import {
	AlertCircle,
	ArrowLeft,
	HelpCircle,
	Loader2,
	MapPin,
	Navigation,
	RefreshCw,
	ShoppingBag,
	Store,
	Truck,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import {
	Link,
	useLoaderData,
	useNavigate,
	useNavigation,
	useRevalidator,
} from "react-router";
import {
	CheckoutSummaryCard,
	DeliveryAddressCard,
	PaymentMethodSelector,
} from "@/components/checkout";
import {
	DeliveryRouteMap,
	DeliveryRouteMapSkeleton,
} from "@/components/common";
import { Button, buttonVariants } from "@/components/ui/button";
import { formatBRL } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import type { CheckoutLoaderData } from "@/router/loaders";
import {
	type CalcularRotaResponse,
	freteService,
} from "@/services/frete.service";
import { saleService } from "@/services/sale.service";
import {
	selectCartItems,
	selectCartShipping,
	selectCartSubtotal,
	selectCartTotal,
	selectDeliveryType,
	useAuthStore,
	useCartStore,
} from "@/stores";

export default function CheckoutPage() {
	const navigate = useNavigate();
	const navigation = useNavigation();
	const revalidator = useRevalidator();
	const { error } = useLoaderData<CheckoutLoaderData>();

	const user = useAuthStore((state) => state.user);

	const items = useCartStore(selectCartItems);
	const subtotal = useCartStore(selectCartSubtotal);
	const shipping = useCartStore(selectCartShipping);
	const total = useCartStore(selectCartTotal);
	const deliveryType = useCartStore(selectDeliveryType);
	const fetchCart = useCartStore((state) => state.fetchCart);
	const cart = useCartStore((state) => state.cart);

	const isLoading = navigation.state === "loading";

	const [routeData, setRouteData] = useState<CalcularRotaResponse | null>(null);
	const [isRouteLoading, setIsRouteLoading] = useState(false);
	const [routeError, setRouteError] = useState<string | null>(null);
	const [paymentMethod, setPaymentMethod] = useState<string>(
		cart?.payment_method || "PIX",
	);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	useEffect(() => {
		if (cart?.payment_method) {
			setPaymentMethod(cart.payment_method);
		}
	}, [cart?.payment_method]);

	const hasAnyAddress = Boolean(
		user?.address?.trim() || user?.street?.trim() || user?.cep?.trim(),
	);

	const fetchRoute = useCallback(async () => {
		if (deliveryType !== "ENTREGA" || !hasAnyAddress) {
			setRouteData(null);
			setRouteError(null);
			setIsRouteLoading(false);
			return;
		}

		setIsRouteLoading(true);
		setRouteError(null);

		try {
			const destinationAddress = user?.address || user?.street || undefined;
			const res = await freteService.calcularRota({
				address: destinationAddress,
				cep: user?.cep || undefined,
			});
			setRouteData(res);
		} catch (err: unknown) {
			console.warn("Falha ao calcular rota no checkout:", err);
			setRouteError(
				"Não foi possível calcular o trajeto da entrega para o seu endereço.",
			);
		} finally {
			setIsRouteLoading(false);
		}
	}, [deliveryType, hasAnyAddress, user?.address, user?.street, user?.cep]);

	useEffect(() => {
		fetchRoute();
	}, [fetchRoute]);

	const isOutOfRange =
		deliveryType === "ENTREGA" &&
		(cart?.shipping_status === "OUT_OF_RANGE" ||
			routeData?.status === "OUT_OF_RANGE");

	const isUnavailable =
		deliveryType === "ENTREGA" &&
		(cart?.shipping_status === "UNAVAILABLE" ||
			routeData?.status === "UNAVAILABLE");

	const isDeliveryBlocked =
		deliveryType === "ENTREGA" &&
		(!hasAnyAddress || isOutOfRange || isUnavailable);

	const handleSubmitOrder = async () => {
		setErrorMessage(null);

		if (deliveryType === "ENTREGA" && !hasAnyAddress) {
			setErrorMessage(
				"Para entrega em domicílio, você precisa cadastrar seu endereço no perfil antes de finalizar.",
			);
			return;
		}

		if (deliveryType === "ENTREGA" && (isOutOfRange || isUnavailable)) {
			setErrorMessage(
				cart?.shipping_message ||
					routeData?.message ||
					"Entrega indisponível para o endereço cadastrado. Retorne ao carrinho e selecione 'Retirada no Local'.",
			);
			return;
		}

		try {
			setIsSubmitting(true);
			const sale = await saleService.checkout({
				delivery_type: deliveryType || undefined,
				payment_method: paymentMethod,
			});

			await fetchCart();
			navigate(`/pedido-confirmado/${sale.id}`, { replace: true });
		} catch (error: unknown) {
			console.error("Erro ao realizar checkout:", error);
			const msg =
				error &&
				typeof error === "object" &&
				"response" in error &&
				error.response &&
				typeof error.response === "object" &&
				"data" in error.response &&
				error.response.data &&
				typeof error.response.data === "object" &&
				"message" in error.response.data &&
				typeof error.response.data.message === "string"
					? error.response.data.message
					: "Ocorreu um erro ao finalizar seu pedido. Verifique o estoque e tente novamente.";
			setErrorMessage(msg);
		} finally {
			setIsSubmitting(false);
		}
	};

	if (error) {
		return (
			<div className="flex w-full flex-col items-center justify-center rounded-3xl border border-destructive/30 bg-destructive/5 p-8 sm:p-12 text-center my-12 max-w-lg mx-auto">
				<div className="flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive mb-3">
					<AlertCircle className="size-7" />
				</div>
				<h3 className="text-base sm:text-lg font-semibold text-foreground mb-1">
					Erro ao carregar o checkout
				</h3>
				<p className="max-w-md text-xs sm:text-sm text-muted-foreground mb-5">
					{error}
				</p>
				<Button
					type="button"
					variant="outline"
					onClick={() => revalidator.revalidate()}
					className="h-11 rounded-2xl px-5 text-sm font-medium gap-2 border-border/80 hover:bg-muted/60"
				>
					<RefreshCw className="size-4" />
					<span>Tentar Novamente</span>
				</Button>
			</div>
		);
	}

	if (isLoading && items.length === 0) {
		return (
			<div className="flex min-h-[50vh] items-center justify-center">
				<Loader2 className="size-8 animate-spin text-primary" />
			</div>
		);
	}

	if (!isLoading && items.length === 0) {
		return (
			<div className="mx-auto max-w-lg py-16 px-4 text-center">
				<div className="flex size-16 mx-auto items-center justify-center rounded-2xl bg-muted text-muted-foreground mb-4">
					<ShoppingBag className="size-8" />
				</div>
				<h2 className="text-xl font-bold text-foreground mb-2">
					Seu carrinho está vazio
				</h2>
				<p className="text-sm text-muted-foreground mb-6">
					Adicione produtos frescos ao seu carrinho antes de prosseguir com o
					checkout.
				</p>
				<Link
					to="/#produtos"
					className={cn(buttonVariants({ variant: "default" }), "h-11 px-6")}
				>
					Voltar às compras
				</Link>
			</div>
		);
	}

	return (
		<div className="relative min-h-[calc(100vh-8rem)] py-8 px-4 sm:px-6 lg:px-8">
			{/* Subtle Ambient Glow */}
			<div
				className="pointer-events-none absolute inset-x-0 -top-20 -z-10 h-80 bg-linear-to-b from-emerald-500/10 via-emerald-500/5 to-transparent blur-3xl"
				aria-hidden="true"
			/>

			<div className="mx-auto max-w-6xl flex flex-col gap-6">
				{/* Top Bar / Breadcrumb */}
				<div className="flex items-center justify-between">
					<Link
						to="/carrinho"
						className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors group"
					>
						<ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
						<span>Voltar ao Carrinho</span>
					</Link>
				</div>

				{/* Page Heading */}
				<div className="pb-4 border-b border-border/60">
					<h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
						Finalizar Pedido
					</h1>
					<p className="text-sm text-muted-foreground mt-1">
						Revise os detalhes da entrega e confirme a forma de pagamento
					</p>
				</div>

				{/* Content Grid */}
				<div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
					{/* Left Column: Delivery Details & Payment Method */}
					<div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-6">
						{user && (
							<DeliveryAddressCard user={user} deliveryType={deliveryType} />
						)}

						{/* Alerta de ausência de endereço cadastrado */}
						{deliveryType === "ENTREGA" && !hasAnyAddress && (
							<div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs flex flex-col gap-2 text-amber-800 dark:text-amber-200">
								<div className="flex items-center gap-2 font-semibold">
									<MapPin className="size-4 shrink-0 text-amber-600 dark:text-amber-400" />
									<span>Endereço de entrega não encontrado</span>
								</div>
								<p className="text-[11px] leading-relaxed">
									Para receber seus produtos em domicílio, você precisa
									cadastrar um endereço completo no seu perfil.
								</p>
								<Link
									to="/minha-conta?aba=profile"
									className="inline-flex items-center gap-1 font-semibold text-primary underline underline-offset-2 text-xs pt-0.5"
								>
									Cadastrar endereço no perfil
								</Link>
							</div>
						)}

						{/* Alerta de fora do raio / indisponível com sugestão de retirada */}
						{deliveryType === "ENTREGA" && (isOutOfRange || isUnavailable) && (
							<div className="rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-xs flex flex-col gap-2.5 text-destructive">
								<div className="flex items-center gap-2 font-semibold">
									<AlertCircle className="size-4 shrink-0" />
									<span>Entrega indisponível para este endereço</span>
								</div>
								<p className="text-[11px] leading-relaxed">
									{cart?.shipping_message ||
										routeData?.message ||
										"Seu endereço está fora do raio de entrega dos produtores deste pedido."}
								</p>
								<Link
									to="/carrinho"
									className="inline-flex items-center gap-1 font-semibold underline underline-offset-2 text-xs text-foreground"
								>
									<Store className="size-3.5 mr-1" />
									<span>Voltar ao carrinho e mudar para Retirada no Local</span>
								</Link>
							</div>
						)}

						{/* Detalhamento de frete por vendedor quando há múltiplos produtores */}
						{deliveryType === "ENTREGA" &&
							cart?.shipping_details &&
							cart.shipping_details.length > 1 && (
								<div className="rounded-2xl border border-border/60 bg-muted/20 p-4 flex flex-col gap-2 text-xs">
									<span className="font-semibold text-foreground">
										Frete discriminado por produtor:
									</span>
									{cart.shipping_details.map((detail) => (
										<div
											key={detail.seller_id}
											className="flex items-center justify-between text-muted-foreground"
										>
											<span className="truncate pr-2">
												{detail.farm_name ||
													detail.seller_name ||
													"Produtor rural"}
												{detail.distance_km
													? ` (${detail.distance_km} km)`
													: ""}
											</span>
											<span className="font-medium text-foreground shrink-0">
												{formatBRL(detail.shipping_fee)}
											</span>
										</div>
									))}
								</div>
							)}

						{/* Card da Rota e Mapa Interativo (quando Entrega selecionada e endereço existente) */}
						{deliveryType === "ENTREGA" && hasAnyAddress && !isOutOfRange && (
							<div className="rounded-3xl border border-emerald-600/25 bg-card p-5 sm:p-6 shadow-xs flex flex-col gap-3.5 animate-in fade-in duration-300">
								<div className="flex items-center justify-between">
									<div className="flex items-center gap-2.5">
										<div className="flex size-8 items-center justify-center rounded-xl bg-primary/10 text-primary">
											<Truck className="size-4" />
										</div>
										<div>
											<h3 className="text-sm font-bold text-foreground">
												Trajeto de Entrega
											</h3>
											<p className="text-xs text-muted-foreground">
												{routeData?.distance_km
													? `${routeData.distance_km} km da propriedade rural até você`
													: "Trajeto calculado pelo produtor"}
											</p>
										</div>
									</div>
									<div className="text-right">
										<span className="text-sm font-bold text-emerald-700 dark:text-emerald-300">
											{formatBRL(shipping)}
										</span>
									</div>
								</div>

								{isRouteLoading ? (
									<DeliveryRouteMapSkeleton className="h-56 sm:h-64 rounded-2xl" />
								) : routeError ? (
									<div className="flex flex-col items-center justify-center rounded-2xl border border-border/60 bg-muted/30 p-5 text-center gap-2">
										<HelpCircle className="size-6 text-muted-foreground" />
										<p className="text-xs text-muted-foreground max-w-xs">
											{routeError}
										</p>
										<Button
											type="button"
											variant="outline"
											size="sm"
											onClick={fetchRoute}
											className="h-9 text-xs gap-1.5"
										>
											<RefreshCw className="size-3" />
											<span>Tentar novamente</span>
										</Button>
									</div>
								) : (
									<DeliveryRouteMap
										geojson={routeData?.geojson}
										origin={routeData?.origin}
										destination={routeData?.destination}
										distanceKm={routeData?.distance_km}
										durationMinutes={routeData?.duration_min}
										className="h-56 sm:h-64 rounded-2xl"
									/>
								)}

								{routeData?.distance_km !== undefined && (
									<div className="flex items-center gap-1.5 text-[11px] text-muted-foreground bg-muted/30 p-2.5 rounded-xl border border-border/40">
										<Navigation className="size-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
										<span>
											Distância estimada:{" "}
											<strong>{routeData.distance_km} km</strong>
											{routeData.duration_min
												? ` • Tempo de condução: ~${routeData.duration_min} min`
												: ""}
										</span>
									</div>
								)}
							</div>
						)}

						<PaymentMethodSelector
							selectedMethod={paymentMethod}
							onSelectMethod={setPaymentMethod}
							disabled={isSubmitting}
						/>
					</div>

					{/* Right Column: Order Summary & Confirmation CTA */}
					<div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-24">
						<CheckoutSummaryCard
							items={items}
							subtotal={subtotal}
							shipping={shipping}
							total={total}
							deliveryType={deliveryType}
							isSubmitting={isSubmitting}
							disabled={isDeliveryBlocked}
							onSubmitOrder={handleSubmitOrder}
							errorMessage={errorMessage}
						/>
					</div>
				</div>
			</div>
		</div>
	);
}

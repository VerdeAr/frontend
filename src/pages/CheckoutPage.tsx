import {
	AlertCircle,
	ArrowLeft,
	Loader2,
	Navigation,
	RefreshCw,
	ShoppingBag,
	Truck,
} from "lucide-react";
import { useEffect, useState } from "react";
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
import { DeliveryRouteMap } from "@/components/common";
import { Button, buttonVariants } from "@/components/ui/button";
import { formatBRL } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import type { CheckoutLoaderData } from "@/router/loaders";
import { saleService } from "@/services/sale.service";
import {
	type ShippingCalculationResult,
	shippingService,
} from "@/services/shipping.service";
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

	const [calculation, setCalculation] =
		useState<ShippingCalculationResult | null>(null);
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

	useEffect(() => {
		let isMounted = true;

		async function computeDynamicShipping() {
			if (deliveryType !== "ENTREGA") {
				setCalculation(null);
				return;
			}

			try {
				const neighborhoodName =
					typeof user?.neighborhood === "object"
						? user?.neighborhood?.name
						: user?.neighborhood || undefined;

				const result = await shippingService.calculateShipping({
					neighborhoodName,
					destinationAddress: user?.address || undefined,
				});

				if (isMounted) {
					setCalculation(result);
				}
			} catch (err) {
				console.error("Erro ao calcular frete no checkout:", err);
			}
		}

		computeDynamicShipping();

		return () => {
			isMounted = false;
		};
	}, [deliveryType, user]);

	const effectiveShipping =
		deliveryType === "ENTREGA" && calculation
			? calculation.totalPrice
			: shipping;

	const effectiveTotal =
		deliveryType === "ENTREGA" && calculation
			? subtotal + calculation.totalPrice
			: total;

	const handleSubmitOrder = async () => {
		setErrorMessage(null);

		const hasAnyAddress = Boolean(
			user?.address?.trim() || user?.street?.trim(),
		);
		if (deliveryType === "ENTREGA" && !hasAnyAddress) {
			setErrorMessage(
				"Para entrega em domicílio, você precisa cadastrar seu endereço no perfil antes de finalizar.",
			);
			return;
		}

		try {
			setIsSubmitting(true);
			const sale = await saleService.checkout({
				delivery_type: deliveryType || undefined,
				payment_method: paymentMethod,
			});

			// Revalida o estado do carrinho no store global
			await fetchCart();

			// Redireciona para a tela de confirmação, que busca o pedido formatado pelo ID. A resposta
			// do checkout é a entidade crua da venda (pagamento como objeto) e não serve de estado.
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

						{/* Card da Rota e Mapa Interativo (quando Entrega selecionada) */}
						{deliveryType === "ENTREGA" && calculation && (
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
												Da propriedade do produtor até seu endereço de entrega
											</p>
										</div>
									</div>
									<div className="text-right">
										<span className="text-sm font-bold text-emerald-700 dark:text-emerald-300">
											{formatBRL(calculation.totalPrice)}
										</span>
									</div>
								</div>

								<DeliveryRouteMap
									origin={calculation.origin}
									destination={calculation.destination}
									routeCoordinates={calculation.routeCoordinates}
									distanceKm={calculation.distanceKm}
									durationMinutes={calculation.durationMinutes}
									className="h-56 sm:h-64 rounded-2xl"
								/>

								<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px] text-muted-foreground bg-muted/30 p-2.5 rounded-xl border border-border/40">
									<div className="flex items-center gap-1.5">
										<Navigation className="size-3.5 text-emerald-600 dark:text-emerald-400" />
										<span>
											Distância: <strong>{calculation.distanceKm} km</strong> •
											Estimativa:{" "}
											<strong>~{calculation.durationMinutes} min</strong>
										</span>
									</div>
									<span>
										Cálculo: {formatBRL(calculation.baseFee)} base + (
										{calculation.distanceKm} km ×{" "}
										{formatBRL(calculation.pricePerKm)}/km)
									</span>
								</div>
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
							shipping={effectiveShipping}
							total={effectiveTotal}
							deliveryType={deliveryType}
							isSubmitting={isSubmitting}
							onSubmitOrder={handleSubmitOrder}
							errorMessage={errorMessage}
						/>
					</div>
				</div>
			</div>
		</div>
	);
}

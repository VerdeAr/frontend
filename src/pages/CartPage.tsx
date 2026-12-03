import {
	AlertCircle,
	ArrowLeft,
	Loader2,
	MapPin,
	Navigation,
	RefreshCw,
	Store,
} from "lucide-react";
import { useState } from "react";
import {
	Link,
	useLoaderData,
	useNavigation,
	useRevalidator,
} from "react-router";
import { CartItemList, CartSummary, DeliverySelector } from "@/components/cart";
import { DeliveryRouteMap } from "@/components/common";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { formatBRL } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import type { CartLoaderData } from "@/router/loaders";
import {
	selectCartItemCount,
	selectCartItems,
	selectCartShipping,
	selectCartSubtotal,
	selectCartTotal,
	selectDeliveryType,
	useAuthStore,
	useCartStore,
} from "@/stores";

export default function CartPage() {
	const { error: loaderError } = useLoaderData<CartLoaderData>();
	const navigation = useNavigation();
	const revalidator = useRevalidator();
	const user = useAuthStore((state) => state.user);

	const cart = useCartStore((state) => state.cart);
	const items = useCartStore(selectCartItems);
	const itemCount = useCartStore(selectCartItemCount);
	const subtotal = useCartStore(selectCartSubtotal);
	const shipping = useCartStore(selectCartShipping);
	const total = useCartStore(selectCartTotal);
	const deliveryType = useCartStore(selectDeliveryType);
	const isStoreLoading = useCartStore((state) => state.isLoading);
	const storeError = useCartStore((state) => state.error);
	const isUpdating = useCartStore((state) => state.isUpdating);
	const updateQuantity = useCartStore((state) => state.updateQuantity);
	const removeItem = useCartStore((state) => state.removeItem);
	const clearCart = useCartStore((state) => state.clearCart);
	const setDeliveryType = useCartStore((state) => state.setDeliveryType);

	const isLoading = navigation.state === "loading" || isStoreLoading;
	const error = loaderError || (!cart ? storeError : null);

	const hasAddress = Boolean(
		user?.address?.trim() ||
			user?.street?.trim() ||
			user?.zip_code?.trim() ||
			user?.cep?.trim(),
	);

	// Bloqueio de Entrega: qualquer shipping_status diferente de OK, ausência de endereço ou erro
	const isOutOfRange =
		deliveryType === "ENTREGA" &&
		(cart?.shipping_status === "FORA_DO_RAIO" ||
			cart?.shipping_status === "OUT_OF_RANGE");

	const isUnavailable =
		deliveryType === "ENTREGA" &&
		(cart?.shipping_status === "INDISPONIVEL" ||
			cart?.shipping_status === "UNAVAILABLE");

	const isDeliveryBlocked =
		deliveryType === "ENTREGA" &&
		(!hasAddress ||
			(Boolean(cart?.shipping_status) && cart?.shipping_status !== "OK"));

	const blockReason = !hasAddress
		? "Endereço de entrega necessário. Cadastre seu endereço no perfil para prosseguir."
		: isOutOfRange
			? cart?.shipping_message ||
				"Seu endereço está fora do raio de entrega dos produtores deste pedido. Escolha 'Retirada no Local' para concluir seu pedido."
			: isUnavailable
				? cart?.shipping_message ||
					"Entrega temporariamente indisponível para este destino. Sugerimos selecionar 'Retirada no Local'."
				: cart?.shipping_message ||
					"Entrega indisponível para o endereço informado. Escolha 'Retirada no Local' para prosseguir.";

	// Rota traçada calculada pela API nos detalhes de frete
	const detailWithRoute = cart?.shipping_details?.find((detail) =>
		Boolean(detail.route),
	);

	const [isClearDialogOpen, setIsClearDialogOpen] = useState(false);

	const handleConfirmClearCart = async () => {
		await clearCart();
		setIsClearDialogOpen(false);
	};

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
						to="/#produtos"
						className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors group"
					>
						<ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
						<span>Continuar comprando</span>
					</Link>

					{isUpdating && (
						<div className="flex items-center gap-2 text-xs text-muted-foreground animate-pulse">
							<Loader2 className="size-3.5 animate-spin text-primary" />
							<span>Atualizando carrinho...</span>
						</div>
					)}
				</div>

				{/* Page Heading */}
				<div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-4 border-b border-border/60">
					<div className="flex items-center gap-3">
						<h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
							Carrinho de Compras
						</h1>
						{itemCount > 0 && (
							<span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20">
								{itemCount} {itemCount === 1 ? "item" : "itens"}
							</span>
						)}
					</div>
				</div>

				{/* Loading State or Error State */}
				{error ? (
					<div className="flex w-full flex-col items-center justify-center rounded-3xl border border-destructive/30 bg-destructive/5 p-8 sm:p-12 text-center">
						<div className="flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive mb-3">
							<AlertCircle className="size-7" />
						</div>
						<h3 className="text-base sm:text-lg font-semibold text-foreground mb-1">
							Erro ao carregar o carrinho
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
				) : isLoading && items.length === 0 ? (
					<div className="flex min-h-75 items-center justify-center">
						<Loader2 className="size-8 animate-spin text-primary" />
					</div>
				) : (
					/* Content Grid */
					<div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
						{/* Cart Items List Column */}
						<div className="lg:col-span-7 xl:col-span-8">
							<CartItemList
								items={items}
								onUpdateQuantity={updateQuantity}
								onRemoveItem={removeItem}
								onClearCart={
									items.length > 0
										? () => setIsClearDialogOpen(true)
										: undefined
								}
								isUpdating={isUpdating}
							/>
						</div>

						{/* Delivery Selection and Summary Column */}
						{items.length > 0 && (
							<div className="lg:col-span-5 xl:col-span-4 flex flex-col gap-6 lg:sticky lg:top-24">
								<DeliverySelector
									deliveryType={deliveryType}
									onSelect={setDeliveryType}
									shipping={shipping}
									isUpdating={isUpdating}
								/>

								{/* Detalhamento do Frete por Vendedor (quando múltiplos vendedores) */}
								{deliveryType === "ENTREGA" &&
									cart?.shipping_details &&
									cart.shipping_details.length > 1 && (
										<div className="rounded-2xl border border-border/60 bg-muted/20 p-4 flex flex-col gap-2 text-xs">
											<span className="font-semibold text-foreground">
												Frete por produtor:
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
														{formatBRL(
															detail.shipping_cost ?? detail.shipping_fee ?? 0,
														)}
													</span>
												</div>
											))}
										</div>
									)}

								{/* Alerta de ausência de endereço cadastrado */}
								{deliveryType === "ENTREGA" && !hasAddress && (
									<div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs flex flex-col gap-2 text-amber-800 dark:text-amber-200">
										<div className="flex items-center gap-2 font-semibold">
											<MapPin className="size-4 shrink-0 text-amber-600 dark:text-amber-400" />
											<span>Endereço de entrega necessário</span>
										</div>
										<p className="text-[11px] leading-relaxed">
											Para calcular a entrega em domicílio, você precisa ter um
											endereço cadastrado no seu perfil.
										</p>
										<Link
											to="/minha-conta?aba=profile"
											className="inline-flex items-center gap-1 font-semibold text-primary underline underline-offset-2 text-xs pt-0.5"
										>
											Cadastrar endereço agora
										</Link>
									</div>
								)}

								{/* Alerta de entrega bloqueada (fora do raio ou indisponível) com sugestão de retirada */}
								{deliveryType === "ENTREGA" &&
									hasAddress &&
									isDeliveryBlocked && (
										<div className="rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-xs flex flex-col gap-2.5 text-destructive dark:text-destructive">
											<div className="flex items-center gap-2 font-semibold">
												<AlertCircle className="size-4 shrink-0" />
												<span>Entrega em domicílio indisponível</span>
											</div>
											<p className="text-[11px] leading-relaxed">
												{blockReason}
											</p>
											<div className="flex flex-wrap items-center gap-2 mt-1">
												{isUnavailable && (
													<Button
														type="button"
														variant="outline"
														onClick={() => revalidator.revalidate()}
														disabled={revalidator.state === "loading"}
														className="h-10 text-xs font-semibold gap-2 border-destructive/30 hover:bg-destructive/15"
													>
														<RefreshCw
															className={cn(
																"size-3.5",
																revalidator.state === "loading" &&
																	"animate-spin",
															)}
														/>
														<span>
															{revalidator.state === "loading"
																? "Recalculando..."
																: "Tentar novamente"}
														</span>
													</Button>
												)}
												<Button
													type="button"
													variant="outline"
													onClick={() => setDeliveryType("RETIRADA")}
													className="h-10 text-xs font-semibold gap-2 border-destructive/30 hover:bg-destructive/15"
												>
													<Store className="size-3.5" />
													<span>Mudar para Retirada no Local</span>
												</Button>
											</div>
										</div>
									)}

								{/* Rota e Mapa Interativo (exibido apenas quando houver rota em shipping_details) */}
								{deliveryType === "ENTREGA" &&
									hasAddress &&
									!isDeliveryBlocked &&
									detailWithRoute?.route && (
										<div className="rounded-3xl border border-emerald-600/25 bg-card p-4 sm:p-5 shadow-xs flex flex-col gap-3 animate-in fade-in duration-300">
											<div className="flex items-center justify-between">
												<div className="flex items-center gap-2">
													<div className="flex size-8 items-center justify-center rounded-xl bg-primary/10 text-primary">
														<Navigation className="size-4" />
													</div>
													<div>
														<h3 className="text-xs sm:text-sm font-bold text-foreground">
															Trajeto da Entrega
														</h3>
														<p className="text-[11px] text-muted-foreground">
															{detailWithRoute.distance_km
																? `${detailWithRoute.distance_km} km até você`
																: "Rota calculada pelo produtor"}
														</p>
													</div>
												</div>
												<span className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
													{formatBRL(shipping)}
												</span>
											</div>

											<DeliveryRouteMap
												route={detailWithRoute.route}
												origin={detailWithRoute.origin}
												distanceKm={detailWithRoute.distance_km}
												durationMinutes={detailWithRoute.duration_min}
												className="h-48 sm:h-56 rounded-xl"
											/>
										</div>
									)}

								<CartSummary
									subtotal={subtotal}
									shipping={shipping}
									total={total}
									deliveryType={deliveryType}
									itemCount={itemCount}
									isUpdating={isUpdating}
									isBlocked={isDeliveryBlocked}
									blockReason={blockReason}
								/>
							</div>
						)}
					</div>
				)}
			</div>

			<ConfirmDialog
				open={isClearDialogOpen}
				onOpenChange={setIsClearDialogOpen}
				title="Esvaziar carrinho"
				description="Deseja realmente esvaziar todo o seu carrinho? Todos os itens selecionados serão removidos."
				confirmLabel="Esvaziar carrinho"
				cancelLabel="Cancelar"
				variant="destructive"
				isLoading={isUpdating}
				onConfirm={handleConfirmClearCart}
			/>
		</div>
	);
}

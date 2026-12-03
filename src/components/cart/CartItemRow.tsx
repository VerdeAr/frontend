import { Sprout, Store, Trash2 } from "lucide-react";
import { useState } from "react";
import { QuantitySelector } from "@/components/common/QuantitySelector";
import { Badge } from "@/components/ui/badge";
import { formatBRL } from "@/lib/formatters";
import type { CartItemWithProduct } from "@/types";

export interface CartItemRowProps {
	item: CartItemWithProduct;
	onUpdateQuantity: (itemId: string, quantity: number) => Promise<void>;
	onRemoveItem: (itemId: string) => Promise<void>;
	isUpdating?: boolean;
}

export function CartItemRow({
	item,
	onUpdateQuantity,
	onRemoveItem,
	isUpdating = false,
}: CartItemRowProps) {
	const [imageError, setImageError] = useState(false);
	const [localLoading, setLocalLoading] = useState(false);

	const isMaxStock = item.quantity >= item.product.stock;
	const isActionDisabled = isUpdating || localLoading;

	const handleQuantityChange = async (nextQuantity: number) => {
		if (isActionDisabled) return;
		try {
			setLocalLoading(true);
			await onUpdateQuantity(item.id, nextQuantity);
		} finally {
			setLocalLoading(false);
		}
	};

	const handleRemove = async () => {
		if (isActionDisabled) return;
		try {
			setLocalLoading(true);
			await onRemoveItem(item.id);
		} finally {
			setLocalLoading(false);
		}
	};

	const sellerName =
		item.product.seller?.farm_name ||
		item.product.seller?.user?.name ||
		"Produtor Local";

	const unitSymbol =
		item.product.measurement_unit?.symbol ||
		item.product.measurement_unit?.name;

	return (
		<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-card border border-border/60 hover:border-border transition-colors">
			{/* Left: Thumbnail & Product Details */}
			<div className="flex items-center gap-3.5 min-w-0">
				{/* Thumbnail */}
				<div className="relative size-18 sm:size-20 shrink-0 overflow-hidden rounded-xl bg-muted/60 border border-border/50">
					{item.product.image_url && !imageError ? (
						<img
							src={item.product.image_url}
							alt={item.product.name}
							onError={() => setImageError(true)}
							className="size-full object-cover"
							loading="lazy"
						/>
					) : (
						<div className="size-full flex items-center justify-center text-muted-foreground/50">
							<Sprout className="size-8" />
						</div>
					)}
				</div>

				{/* Info */}
				<div className="flex flex-col min-w-0 gap-1">
					<h3 className="text-sm sm:text-base font-semibold text-foreground truncate">
						{item.product.name}
					</h3>

					<div className="flex items-center gap-1.5 text-xs text-muted-foreground">
						<Store className="size-3.5 shrink-0" />
						<span className="truncate">{sellerName}</span>
					</div>

					<div className="flex items-center gap-2 mt-0.5">
						<span className="text-xs sm:text-sm font-medium text-foreground">
							{formatBRL(item.price)}
							{unitSymbol && (
								<span className="text-xs text-muted-foreground ml-1">
									/{unitSymbol}
								</span>
							)}
						</span>

						{isMaxStock && (
							<Badge
								variant="secondary"
								className="text-[10px] px-1.5 py-0 bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20"
							>
								Estoque máx.
							</Badge>
						)}
					</div>
				</div>
			</div>

			{/* Right: Quantity Stepper, Subtotal & Delete Button */}
			<div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-6 pt-3 sm:pt-0 border-t border-border/40 sm:border-t-0">
				{/* Stepper Controls */}
				<QuantitySelector
					value={item.quantity}
					min={1}
					max={item.product.stock}
					disabled={isActionDisabled}
					itemLabel={item.product.name}
					debounceMs={300}
					onChange={handleQuantityChange}
				/>

				{/* Item Subtotal */}
				<div className="text-right min-w-20">
					<span className="text-xs text-muted-foreground block sm:hidden">
						Subtotal
					</span>
					<span className="text-sm sm:text-base font-bold text-foreground">
						{formatBRL(item.total)}
					</span>
				</div>

				{/* Delete Action Button */}
				<button
					type="button"
					onClick={handleRemove}
					disabled={isActionDisabled}
					className="flex h-11 w-11 items-center justify-center rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors disabled:opacity-40"
					aria-label={`Remover ${item.product.name} do carrinho`}
				>
					<Trash2 className="size-4.5" />
				</button>
			</div>
		</div>
	);
}

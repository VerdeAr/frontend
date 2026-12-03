import { PackageSearch, RotateCcw } from "lucide-react";
import { EmptyState } from "@/components/common";
import { cn } from "@/lib/utils";
import type { Product } from "@/types";
import { ProductCard } from "./ProductCard";
import { ProductSkeleton } from "./ProductSkeleton";

export interface ProductGridProps {
	products?: Product[];
	isLoading?: boolean;
	skeletonCount?: number;
	onAddToCart?: (product: Product) => void;
	onProductClick?: (product: Product) => void;
	emptyTitle?: string;
	emptyMessage?: string;
	onResetFilters?: () => void;
	className?: string;
}

export function ProductGrid({
	products = [],
	isLoading = false,
	skeletonCount = 8,
	onAddToCart,
	onProductClick,
	emptyTitle = "Nenhum produto encontrado",
	emptyMessage = "Não encontramos produtos para os filtros ou busca aplicados. Tente ajustar os termos ou selecionar outra categoria.",
	onResetFilters,
	className,
}: ProductGridProps) {
	// Estado de carregamento com Skeletons
	if (isLoading) {
		return (
			<div
				className={cn(
					"grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6",
					className,
				)}
			>
				{Array.from({ length: skeletonCount }).map((_, index) => (
					// biome-ignore lint/suspicious/noArrayIndexKey: Skeletons são estáticos para loading state
					<ProductSkeleton key={`skeleton-${index}`} />
				))}
			</div>
		);
	}

	// Estado vazio (Empty state)
	if (products.length === 0) {
		return (
			<EmptyState
				variant="dashed"
				icon={<PackageSearch className="size-8" />}
				title={emptyTitle}
				message={emptyMessage}
				action={
					onResetFilters
						? {
								label: "Limpar Filtros",
								onClick: onResetFilters,
								variant: "outline",
								icon: <RotateCcw className="size-4" />,
							}
						: undefined
				}
			/>
		);
	}

	// Grade de Produtos
	return (
		<div
			className={cn(
				"grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6",
				className,
			)}
		>
			{products.map((product) => (
				<ProductCard
					key={product.id}
					product={product}
					onAddToCart={onAddToCart}
					onClick={onProductClick}
				/>
			))}
		</div>
	);
}

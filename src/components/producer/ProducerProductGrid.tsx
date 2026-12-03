import { ArrowRight, PackageOpen, ShoppingBasket } from "lucide-react";
import { useMemo } from "react";
import { ProductGrid } from "@/components/catalog";
import { EmptyState } from "@/components/common";
import { cn } from "@/lib/utils";
import type { Product } from "@/types";

export interface ProducerProductGridProps {
	products: Product[];
	producerId: string;
	farmName?: string | null;
	producerName: string;
	isLoading?: boolean;
	onAddToCart?: (product: Product) => void;
	onProductClick?: (product: Product) => void;
	className?: string;
}

export function ProducerProductGrid({
	products,
	producerId,
	farmName,
	producerName,
	isLoading = false,
	onAddToCart,
	onProductClick,
	className,
}: ProducerProductGridProps) {
	// Ensure ProductCard displays this producer's name even when the public endpoint omits nested seller objects
	const enrichedProducts = useMemo<Product[]>(() => {
		return products.map((product) =>
			product.seller
				? product
				: {
						...product,
						seller: {
							id: producerId,
							user_id: "",
							farm_name: farmName,
							user: { name: producerName },
						},
					},
		);
	}, [products, producerId, farmName, producerName]);

	return (
		<section
			aria-label="Vitrine do produtor"
			className={cn("flex w-full flex-col gap-5", className)}
		>
			<div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
				<div className="flex items-center gap-2.5">
					<div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
						<ShoppingBasket className="size-5" aria-hidden="true" />
					</div>
					<div>
						<h2 className="text-lg font-bold tracking-tight text-foreground sm:text-xl">
							Produtos deste Produtor
						</h2>
						<p className="text-xs text-muted-foreground sm:text-sm">
							Itens ativos e disponíveis diretamente desta propriedade.
						</p>
					</div>
				</div>

				{!isLoading && (
					<span className="self-start text-xs font-medium text-muted-foreground sm:self-auto sm:text-sm">
						{products.length}{" "}
						{products.length === 1
							? "produto disponível"
							: "produtos disponíveis"}
					</span>
				)}
			</div>

			{!isLoading && products.length === 0 ? (
				<EmptyState
					variant="dashed"
					icon={<PackageOpen className="size-8" />}
					title="Nenhum produto disponível no momento"
					message="Este produtor ainda não possui produtos ativos com estoque na vitrine."
					action={{
						label: "Explorar outros produtores",
						to: "/#produtos",
						variant: "outline",
						icon: <ArrowRight className="size-4" />,
					}}
				/>
			) : (
				<ProductGrid
					products={enrichedProducts}
					isLoading={isLoading}
					skeletonCount={4}
					onAddToCart={onAddToCart}
					onProductClick={onProductClick}
				/>
			)}
		</section>
	);
}

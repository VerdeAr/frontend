import {
	AlertCircle,
	CheckCircle2,
	ChevronLeft,
	ChevronRight,
	FilterX,
	RefreshCw,
	Sparkles,
} from "lucide-react";
import { useCallback, useState } from "react";
import {
	useLoaderData,
	useNavigate,
	useNavigation,
	useRevalidator,
	useSearchParams,
} from "react-router";
import {
	CategorySelector,
	HeroBannerCarousel,
	ProductGrid,
	SearchBar,
} from "@/components/catalog";
import { Button } from "@/components/ui/button";
import { parsePageParam } from "@/lib/pagination";
import { cn } from "@/lib/utils";
import { type HomeLoaderData, PRODUCTS_PAGE_SIZE } from "@/router/loaders";
import { useAuthStore, useCartStore } from "@/stores";
import type { Product } from "@/types";

export default function Home() {
	const navigate = useNavigate();
	const [searchParams, setSearchParams] = useSearchParams();
	const navigation = useNavigation();
	const revalidator = useRevalidator();

	// Dados carregados pelo router loader
	const { categories, products, totalProducts, totalPages, error } =
		useLoaderData<HomeLoaderData>();

	// Só é carregamento do catálogo quando o destino é a própria Home. Ao abrir um produto,
	// a grade continua como está até a nova página entrar (evita salto, VER-118).
	const pendingLocation =
		navigation.state === "loading" ? navigation.location : undefined;
	const isLoadingProducts = pendingLocation?.pathname === "/";

	// Filtros sincronizados com a URL. Durante o carregamento, já mostram a URL de destino,
	// para a barra de filtros mudar no clique e não quando os dados chegam (VER-118).
	const displayParams =
		isLoadingProducts && pendingLocation
			? new URLSearchParams(pendingLocation.search)
			: searchParams;
	const currentCategory = displayParams.get("categoria") || null;
	const currentSearch = displayParams.get("q") || "";
	const currentPage = parsePageParam(displayParams.get("pagina"));

	// Feedback temporário de adição ao carrinho
	const [cartFeedback, setCartFeedback] = useState<string | null>(null);

	// Manipuladores de Filtros e Busca
	const handleSelectCategory = useCallback(
		(categoryId: string | null) => {
			const activeCategory = searchParams.get("categoria") || null;
			if (activeCategory === categoryId) return;

			const nextParams = new URLSearchParams(searchParams);
			if (categoryId) {
				nextParams.set("categoria", categoryId);
			} else {
				nextParams.delete("categoria");
			}
			nextParams.set("pagina", "1");
			setSearchParams(nextParams, { replace: true });
		},
		[searchParams, setSearchParams],
	);

	const handleSearch = useCallback(
		(term: string) => {
			const activeQuery = searchParams.get("q") || "";
			const trimmedTerm = term.trim();
			if (activeQuery.trim() === trimmedTerm) return;

			const nextParams = new URLSearchParams(searchParams);
			if (trimmedTerm) {
				nextParams.set("q", trimmedTerm);
			} else {
				nextParams.delete("q");
			}
			nextParams.set("pagina", "1");
			setSearchParams(nextParams, { replace: true });
		},
		[searchParams, setSearchParams],
	);

	const handlePageChange = (newPage: number) => {
		if (newPage < 1 || newPage > totalPages) return;
		const nextParams = new URLSearchParams(searchParams);
		nextParams.set("pagina", newPage.toString());
		setSearchParams(nextParams);

		// Rolagem suave para a seção de catálogo
		const catalogSection = document.getElementById("produtos");
		if (catalogSection) {
			catalogSection.scrollIntoView({ behavior: "smooth" });
		}
	};

	const handleResetFilters = () => {
		setSearchParams(new URLSearchParams(), { replace: true });
	};

	const handleAddToCart = async (product: Product) => {
		const { isAuthenticated } = useAuthStore.getState();
		if (!isAuthenticated) {
			navigate("/login", { state: { from: `/produtos/${product.id}` } });
			return;
		}

		try {
			await useCartStore.getState().addItem(product.id, 1);
			setCartFeedback(`"${product.name}" adicionado à sua sacola!`);
			setTimeout(() => {
				setCartFeedback(null);
			}, 3500);
		} catch (err) {
			console.error("Erro ao adicionar produto:", err);
		}
	};

	const handleProductClick = useCallback(
		(product: Product) => {
			navigate(`/produtos/${product.id}`);
		},
		[navigate],
	);

	const selectedCategoryName = categories.find(
		(cat) => cat.id === currentCategory,
	)?.name;

	return (
		<div className="flex flex-col gap-10 sm:gap-14 pb-12">
			{/* Carrossel Hero com Destaques */}
			<HeroBannerCarousel />

			{/* Âncora e Seção Principal do Catálogo */}
			<section
				id="produtos"
				aria-label="Catálogo de Produtos Agroecológicos"
				className="scroll-mt-20 flex flex-col gap-6"
			>
				{/* Cabeçalho da Seção */}
				<div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
					<div>
						<div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-1">
							<Sparkles className="size-3.5" />
							<span>Colheita Local & Sustentável</span>
						</div>
						<h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
							Nossos Produtos Frescos
						</h2>
						<p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
							Alimentos saudáveis colhidos com amor direto de pequenos
							produtores.
						</p>
					</div>

					{/* Contador de produtos: fica invisível no carregamento, mas mantém o espaço (VER-118) */}
					{!error && (
						<div
							aria-hidden={isLoadingProducts}
							className={cn(
								"text-xs sm:text-sm text-muted-foreground whitespace-nowrap self-start sm:self-auto font-medium",
								isLoadingProducts && "invisible",
							)}
						>
							{totalProducts}{" "}
							{totalProducts === 1
								? "produto disponível"
								: "produtos disponíveis"}
						</div>
					)}
				</div>

				{/* Barra de Busca Mobile e em Destaque */}
				<div className="w-full">
					<SearchBar
						value={currentSearch}
						onSearch={handleSearch}
						placeholder="Buscar por morango, alface, mel, ovos caipiras..."
					/>
				</div>

				{/* Seletor de Categorias em Pílulas */}
				{categories.length > 0 && (
					<CategorySelector
						categories={categories}
						selectedCategoryId={currentCategory}
						onSelectCategory={handleSelectCategory}
					/>
				)}

				{/* Filtros Ativos e Limpeza Rápida */}
				{(Boolean(currentSearch) || Boolean(currentCategory)) && (
					<div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground pt-1">
						<span className="font-medium">Filtros ativos:</span>
						{currentSearch && (
							<span className="inline-flex items-center gap-1 rounded-full bg-muted/60 px-3 py-1 font-medium text-foreground border border-border/50">
								Busca: &ldquo;{currentSearch}&rdquo;
							</span>
						)}
						{selectedCategoryName && (
							<span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-3 py-1 font-medium text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
								Categoria: {selectedCategoryName}
							</span>
						)}
						<button
							type="button"
							onClick={handleResetFilters}
							className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
						>
							<FilterX className="size-3.5" />
							<span>Limpar filtros</span>
						</button>
					</div>
				)}

				{/* Estado de Erro na Consulta */}
				{error ? (
					<div className="flex w-full flex-col items-center justify-center rounded-3xl border border-destructive/30 bg-destructive/5 p-8 sm:p-12 text-center">
						<div className="flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive mb-3">
							<AlertCircle className="size-7" />
						</div>
						<h3 className="text-base sm:text-lg font-semibold text-foreground mb-1">
							Erro ao carregar o catálogo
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
				) : (
					/* Grade Responsiva de Produtos */
					<ProductGrid
						products={products}
						isLoading={isLoadingProducts}
						// Mesma quantidade de cards da página atual, para a grade não mudar de altura
						skeletonCount={products.length || PRODUCTS_PAGE_SIZE}
						onAddToCart={handleAddToCart}
						onProductClick={handleProductClick}
						onResetFilters={handleResetFilters}
					/>
				)}

				{/* Paginação Mobile-First: continua montada no carregamento, com os botões desativados (VER-118) */}
				{totalPages > 1 && !error && (
					<nav
						aria-label="Paginação do catálogo"
						aria-busy={isLoadingProducts}
						className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-border/60 pt-6"
					>
						<p className="text-xs sm:text-sm text-muted-foreground order-2 sm:order-1">
							Página{" "}
							<span className="font-semibold text-foreground">
								{currentPage}
							</span>{" "}
							de{" "}
							<span className="font-semibold text-foreground">
								{totalPages}
							</span>{" "}
							<span className="hidden sm:inline">
								({totalProducts} produtos no total)
							</span>
						</p>

						<div className="flex items-center gap-2 order-1 sm:order-2 w-full sm:w-auto justify-between sm:justify-end">
							<Button
								type="button"
								variant="outline"
								disabled={isLoadingProducts || currentPage <= 1}
								onClick={() => handlePageChange(currentPage - 1)}
								className="h-11 rounded-2xl px-4 text-xs sm:text-sm font-medium gap-1.5 flex-1 sm:flex-initial"
							>
								<ChevronLeft className="size-4" />
								<span>Anterior</span>
							</Button>

							<Button
								type="button"
								variant="outline"
								disabled={isLoadingProducts || currentPage >= totalPages}
								onClick={() => handlePageChange(currentPage + 1)}
								className="h-11 rounded-2xl px-4 text-xs sm:text-sm font-medium gap-1.5 flex-1 sm:flex-initial"
							>
								<span>Próxima</span>
								<ChevronRight className="size-4" />
							</Button>
						</div>
					</nav>
				)}
			</section>

			{/* Micro-feedback Flutuante de Adição ao Carrinho */}
			{cartFeedback && (
				<div
					role="status"
					className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-2xl bg-emerald-600 px-4 py-3 text-xs sm:text-sm font-medium text-white shadow-xl backdrop-blur-xs transition-all animate-in fade-in slide-in-from-bottom-3"
				>
					<CheckCircle2 className="size-4.5 shrink-0" />
					<span>{cartFeedback}</span>
				</div>
			)}
		</div>
	);
}

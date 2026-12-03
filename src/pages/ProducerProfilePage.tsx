import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { useCallback, useState } from "react";
import {
	Link,
	useLoaderData,
	useLocation,
	useNavigate,
	useNavigation,
} from "react-router";
import {
	ProducerContactActions,
	ProducerHero,
	ProducerProductGrid,
	ProducerReviewsSection,
	ProducerStoryCard,
} from "@/components/producer";
import { getApiErrorMessage } from "@/lib/api-error";
import type { ProducerProfileLoaderData } from "@/router/loaders";
import { useAuthStore, useCartStore, useChatStore } from "@/stores";
import type { Product } from "@/types";

export default function ProducerProfilePage() {
	const { producer, reviews } = useLoaderData<ProducerProfileLoaderData>();
	const navigate = useNavigate();
	const location = useLocation();
	const navigation = useNavigation();

	const user = useAuthStore((state) => state.user);
	const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

	const [isContacting, setIsContacting] = useState(false);
	const [contactError, setContactError] = useState<string | null>(null);
	const [cartFeedback, setCartFeedback] = useState<string | null>(null);

	const isLoadingNavigation =
		navigation.state === "loading" &&
		navigation.location?.pathname.startsWith("/vendedores/");

	// Producers cannot start a chat with themselves (RN-47)
	const isOwnProfile = Boolean(
		isAuthenticated && user?.seller?.id && user.seller.id === producer.id,
	);

	const handleContactProducer = async () => {
		if (!useAuthStore.getState().isAuthenticated) {
			navigate("/login", { state: { from: location } });
			return;
		}

		try {
			setIsContacting(true);
			setContactError(null);
			const chat = await useChatStore
				.getState()
				.startChat({ seller_id: producer.id });
			navigate(`/chat/${chat.id}`);
		} catch (err: unknown) {
			console.error("Erro ao iniciar conversa com o produtor:", err);
			setContactError(
				getApiErrorMessage(
					err,
					"Não foi possível iniciar a conversa. Tente novamente.",
				),
			);
		} finally {
			setIsContacting(false);
		}
	};

	const handleProductClick = useCallback(
		(product: Product) => {
			navigate(`/produtos/${product.id}`);
		},
		[navigate],
	);

	const handleAddToCart = async (product: Product) => {
		if (!useAuthStore.getState().isAuthenticated) {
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
			console.error("Erro ao adicionar produto ao carrinho:", err);
		}
	};

	return (
		<div className="flex flex-col gap-6 pb-16 pt-2 sm:gap-8">
			{/* Top Back Navigation */}
			<nav aria-label="Navegação do perfil do produtor">
				<Link
					to="/#produtos"
					className="inline-flex h-11 items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground group"
				>
					<ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
					<span>Voltar para a vitrine</span>
				</Link>
			</nav>

			<ProducerHero
				farmName={producer.farm_name}
				producerName={producer.name}
				location={producer.location}
				memberSince={producer.member_since}
				rating={producer.rating}
				totalSales={producer.total_sales}
				actions={
					<ProducerContactActions
						isOwnProfile={isOwnProfile}
						onContact={handleContactProducer}
						isLoading={isContacting}
						error={contactError}
					/>
				}
			/>

			<ProducerStoryCard description={producer.description} />

			<ProducerProductGrid
				products={producer.products}
				producerId={producer.id}
				farmName={producer.farm_name}
				producerName={producer.name}
				isLoading={isLoadingNavigation}
				onAddToCart={handleAddToCart}
				onProductClick={handleProductClick}
			/>

			<ProducerReviewsSection reviews={reviews} rating={producer.rating} />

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

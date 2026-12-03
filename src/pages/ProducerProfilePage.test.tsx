import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
	createMemoryRouter,
	MemoryRouter,
	RouterProvider,
	useLocation,
} from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ProductCard } from "@/components/catalog";
import RootErrorBoundary from "@/components/layout/RootErrorBoundary";
import { ProductSellerCard } from "@/components/pdp";
import { producerProfileLoader } from "@/router/loaders";
import { producerService } from "@/services/producer.service";
import { reviewService } from "@/services/review.service";
import { useAuthStore } from "@/stores/auth.store";
import { useChatStore } from "@/stores/chat.store";
import { criarProduto, criarUsuario } from "@/test/fixtures";
import type { Chat, FormattedReviewItem, ProducerPublicProfile } from "@/types";
import ProducerProfilePage from "./ProducerProfilePage";

vi.mock("@/services/producer.service", () => ({
	producerService: {
		getPublicProfile: vi.fn(),
	},
}));

vi.mock("@/services/review.service", () => ({
	reviewService: {
		getReviewsBySeller: vi.fn(),
	},
}));

const SELLER_ID = "11111111-1111-4111-8111-111111111111";

const mockProducer: ProducerPublicProfile = {
	id: SELLER_ID,
	name: "João da Roça",
	farm_name: "Sítio Boa Esperança",
	description: "Cultivo orgânico familiar há três gerações.",
	member_since: "2026-03-15T12:00:00.000Z",
	location: {
		neighborhood: "Zona Rural",
		city: "Cornélio Procópio",
		state: "PR",
	},
	rating: {
		average: 4.8,
		count: 2,
	},
	total_sales: 14,
	products: [
		criarProduto({
			id: "prod-1",
			seller_id: SELLER_ID,
			name: "Morango Orgânico",
			price: 15.0,
			stock: 8,
		}),
	],
};

const mockReviews: FormattedReviewItem[] = [
	{
		id: "rev-1",
		rating: 5,
		comment: "Morangos muito frescos e doces!",
		created_at: "2026-10-10T14:00:00.000Z",
		customer: {
			id: "cust-1",
			name: "Maria Silva",
		},
	},
];

function LoginSpy() {
	const location = useLocation();
	const fromState = (location.state as { from?: { pathname?: string } } | null)
		?.from?.pathname;
	return (
		<div>
			<span>Tela de Login</span>
			<span data-testid="login-from">{fromState ?? ""}</span>
		</div>
	);
}

function TestHydrateFallback() {
	return <div>Carregando...</div>;
}

function renderProducerRoute(initialPath: string) {
	const router = createMemoryRouter(
		[
			{
				path: "/",
				errorElement: <RootErrorBoundary />,
				children: [
					{
						path: "vendedores/:id",
						element: <ProducerProfilePage />,
						loader: producerProfileLoader,
						HydrateFallback: TestHydrateFallback,
					},
					{
						path: "login",
						element: <LoginSpy />,
					},
					{
						path: "chat/:id",
						element: <div>Sala de Chat Aberta</div>,
					},
				],
			},
		],
		{ initialEntries: [initialPath] },
	);

	return render(<RouterProvider router={router} />);
}

describe("ProducerProfilePage", () => {
	beforeEach(() => {
		vi.clearAllMocks();
		useAuthStore.setState({
			user: null,
			isAuthenticated: false,
			isLoading: false,
		});
		vi.mocked(producerService.getPublicProfile).mockResolvedValue(mockProducer);
		vi.mocked(reviewService.getReviewsBySeller).mockResolvedValue(mockReviews);
	});

	it("renders public producer profile, catalog, and reviews without authentication", async () => {
		renderProducerRoute(`/vendedores/${SELLER_ID}`);

		expect(
			await screen.findByRole("heading", { name: "Sítio Boa Esperança" }),
		).toBeInTheDocument();
		expect(screen.getByText("João da Roça")).toBeInTheDocument();
		expect(
			screen.getByText("Zona Rural, Cornélio Procópio - PR"),
		).toBeInTheDocument();
		expect(screen.getByText(/Produtor desde/i)).toBeInTheDocument();
		expect(screen.getByText("14 vendas concluídas")).toBeInTheDocument();
		expect(
			screen.getByText("Cultivo orgânico familiar há três gerações."),
		).toBeInTheDocument();
		expect(screen.getByText("Morango Orgânico")).toBeInTheDocument();
		expect(screen.getByText("Maria Silva")).toBeInTheDocument();
		expect(
			screen.getByText("Morangos muito frescos e doces!"),
		).toBeInTheDocument();
	});

	it("renders empty states and fallback story when producer has no products or reviews", async () => {
		vi.mocked(producerService.getPublicProfile).mockResolvedValue({
			...mockProducer,
			description: null,
			rating: { average: 0, count: 0 },
			total_sales: 0,
			products: [],
		});
		vi.mocked(reviewService.getReviewsBySeller).mockResolvedValue([]);

		renderProducerRoute(`/vendedores/${SELLER_ID}`);

		expect(
			await screen.findByRole("heading", {
				name: "Nenhum produto disponível no momento",
			}),
		).toBeInTheDocument();
		expect(
			screen.getByRole("heading", { name: "Ainda sem avaliações" }),
		).toBeInTheDocument();
		expect(
			screen.getByText(/Produtor rural familiar comprometido/i),
		).toBeInTheDocument();
	});

	it("redirects unauthenticated user to /login preserving state.from when clicking contact", async () => {
		const user = userEvent.setup();
		renderProducerRoute(`/vendedores/${SELLER_ID}`);

		const contactBtn = await screen.findByRole("button", {
			name: "Conversar com o produtor",
		});
		await user.click(contactBtn);

		expect(await screen.findByText("Tela de Login")).toBeInTheDocument();
		expect(screen.getByTestId("login-from")).toHaveTextContent(
			`/vendedores/${SELLER_ID}`,
		);
	});

	it("starts chat with seller_id and navigates to chat room for authenticated customer", async () => {
		const user = userEvent.setup();
		useAuthStore.setState({
			user: criarUsuario({ id: "user-client", role: "CLIENTE" }),
			isAuthenticated: true,
		});

		const startChatSpy = vi
			.spyOn(useChatStore.getState(), "startChat")
			.mockResolvedValue({
				id: "chat-99",
				customer_id: "user-client",
				seller_id: SELLER_ID,
				status: "ATIVO",
			} as Chat);

		renderProducerRoute(`/vendedores/${SELLER_ID}`);

		await user.click(
			await screen.findByRole("button", { name: "Conversar com o produtor" }),
		);

		expect(startChatSpy).toHaveBeenCalledWith({ seller_id: SELLER_ID });
		expect(await screen.findByText("Sala de Chat Aberta")).toBeInTheDocument();
		startChatSpy.mockRestore();
	});

	it("hides contact button when viewing own producer profile", async () => {
		useAuthStore.setState({
			user: criarUsuario({
				id: "user-seller",
				role: "VENDEDOR",
				seller: {
					id: SELLER_ID,
					user_id: "user-seller",
					farm_name: "Sítio Boa Esperança",
				},
			}),
			isAuthenticated: true,
		});

		renderProducerRoute(`/vendedores/${SELLER_ID}`);

		expect(
			await screen.findByRole("heading", { name: "Sítio Boa Esperança" }),
		).toBeInTheDocument();
		expect(
			screen.queryByRole("button", { name: "Conversar com o produtor" }),
		).not.toBeInTheDocument();
	});

	it("shows friendly error boundary page for invalid non-UUID id without calling API", async () => {
		const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
		renderProducerRoute("/vendedores/abc");

		expect(
			await screen.findByRole("heading", { name: "Página não encontrada" }),
		).toBeInTheDocument();
		expect(producerService.getPublicProfile).not.toHaveBeenCalled();
		consoleSpy.mockRestore();
	});

	it("shows friendly error boundary page when API returns 404", async () => {
		const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
		vi.mocked(producerService.getPublicProfile).mockRejectedValue({
			isAxiosError: true,
			response: { status: 404, data: { message: "Vendedor não encontrado." } },
		});

		renderProducerRoute("/vendedores/00000000-0000-0000-0000-000000000000");

		expect(
			await screen.findByRole("heading", { name: "Página não encontrada" }),
		).toBeInTheDocument();
		consoleSpy.mockRestore();
	});

	it("links ProductCard producer name and ProductSellerCard to /vendedores/:id without triggering card click", async () => {
		const user = userEvent.setup();
		const onProductClick = vi.fn();
		const product = criarProduto({
			id: "prod-link",
			seller_id: SELLER_ID,
			seller: {
				id: SELLER_ID,
				user_id: "user-seller",
				farm_name: "Sítio Boa Esperança",
			},
		});

		render(
			<MemoryRouter>
				<ProductCard product={product} onClick={onProductClick} />
				<ProductSellerCard seller={product.seller} />
			</MemoryRouter>,
		);

		const cardProducerLink = screen.getByRole("link", {
			name: "Sítio Boa Esperança",
		});
		expect(cardProducerLink).toHaveAttribute(
			"href",
			`/vendedores/${SELLER_ID}`,
		);

		await user.click(cardProducerLink);
		expect(onProductClick).not.toHaveBeenCalled();

		const pdpProfileLink = screen.getByRole("link", {
			name: "Ver perfil do produtor",
		});
		expect(pdpProfileLink).toHaveAttribute("href", `/vendedores/${SELLER_ID}`);
	});
});

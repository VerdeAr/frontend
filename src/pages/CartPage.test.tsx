import { render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { freteService } from "@/services/frete.service";
import { useAuthStore } from "@/stores/auth.store";
import { useCartStore } from "@/stores/cart.store";
import type { CartItemWithProduct, CartResponse } from "@/types";
import CartPage from "./CartPage";

vi.mock("@/services/frete.service", () => ({
	freteService: {
		calcularRota: vi.fn(),
	},
}));

vi.mock("@/components/common", () => ({
	DeliveryRouteMap: () => <div data-testid="delivery-route-map" />,
	DeliveryRouteMapSkeleton: () => (
		<div data-testid="delivery-route-map-skeleton" />
	),
}));

const mockProductItem: CartItemWithProduct = {
	id: "item-1",
	cart_id: "cart-1",
	product_id: "prod-1",
	quantity: 1,
	price: 10.0,
	total: 10.0,
	product: {
		id: "prod-1",
		name: "Tomate Orgânico",
		price: 10.0,
		stock: 5,
		is_active: true,
		seller_id: "seller-1",
	},
};

function TestHydrateFallback() {
	return <div>Carregando...</div>;
}

function renderCartPage() {
	const router = createMemoryRouter(
		[
			{
				path: "/carrinho",
				element: <CartPage />,
				loader: () => ({ error: null }),
				HydrateFallback: TestHydrateFallback,
			},
		],
		{ initialEntries: ["/carrinho"] },
	);

	return render(<RouterProvider router={router} />);
}

describe("CartPage - Integração do Frete do Backend", () => {
	beforeEach(() => {
		vi.clearAllMocks();
		useCartStore.setState({
			cart: null,
			isLoading: false,
			isUpdating: false,
			error: null,
		});
		useAuthStore.setState({
			user: {
				id: "u-1",
				name: "Cliente Teste",
				email: "cliente@teste.com",
				role: "CLIENTE",
				is_active: true,
				address: "Rua Central, 100",
				zip_code: "86300-000",
			},
		});
	});

	it("Cenário 1 vendedor: exibe frete R$ 10,00 e total R$ 20,00 exatamente como fornecido pelo backend", async () => {
		const cart1Seller: CartResponse = {
			id: "cart-1",
			user_id: "u-1",
			delivery_type: "ENTREGA",
			payment_method: "PIX",
			items: [mockProductItem],
			subtotal: 10.0,
			shipping: 10.0,
			total: 20.0,
			total_items: 1,
			shipping_status: "OK",
		};

		useCartStore.setState({ cart: cart1Seller });
		renderCartPage();

		const totals = await screen.findAllByText("R$ 10,00");
		expect(totals.length).toBeGreaterThanOrEqual(1);
		expect(await screen.findByText("R$ 20,00")).toBeInTheDocument();
		expect(freteService.calcularRota).not.toHaveBeenCalled();
	});

	it("Cenário 2 vendedores: exibe frete discriminado por vendedor (R$ 10 e R$ 7) e total de R$ 37,00", async () => {
		const cart2Sellers: CartResponse = {
			id: "cart-2",
			user_id: "u-1",
			delivery_type: "ENTREGA",
			payment_method: "PIX",
			items: [
				mockProductItem,
				{
					...mockProductItem,
					id: "item-2",
					product_id: "prod-2",
					product: {
						...mockProductItem.product,
						id: "prod-2",
						name: "Alface Hidropônica",
						seller_id: "seller-2",
					},
				},
			],
			subtotal: 20.0,
			shipping: 17.0,
			total: 37.0,
			total_items: 2,
			shipping_status: "OK",
			shipping_details: [
				{
					seller_id: "seller-1",
					farm_name: "Fazenda Sol",
					shipping_cost: 10.0,
					distance_km: 5.0,
				},
				{
					seller_id: "seller-2",
					farm_name: "Sítio Verde",
					shipping_cost: 7.0,
					distance_km: 3.5,
				},
			],
		};

		useCartStore.setState({ cart: cart2Sellers });
		renderCartPage();

		expect(await screen.findByText("Frete por produtor:")).toBeInTheDocument();
		expect(await screen.findByText(/fazenda sol/i)).toBeInTheDocument();
		expect(
			(await screen.findAllByText("R$ 10,00")).length,
		).toBeGreaterThanOrEqual(1);
		expect(await screen.findByText(/sítio verde/i)).toBeInTheDocument();
		expect(await screen.findByText("R$ 7,00")).toBeInTheDocument();
		expect(
			(await screen.findAllByText("R$ 17,00")).length,
		).toBeGreaterThanOrEqual(1);
		expect(await screen.findByText("R$ 37,00")).toBeInTheDocument();
		expect(freteService.calcularRota).not.toHaveBeenCalled();
	});

	it("Cenário com rota em shipping_details: renderiza DeliveryRouteMap sem chamar freteService", async () => {
		const cartWithRoute: CartResponse = {
			id: "cart-route",
			user_id: "u-1",
			delivery_type: "ENTREGA",
			payment_method: "PIX",
			items: [mockProductItem],
			subtotal: 10.0,
			shipping: 10.0,
			total: 20.0,
			total_items: 1,
			shipping_status: "OK",
			shipping_details: [
				{
					seller_id: "seller-1",
					farm_name: "Fazenda Sol",
					shipping_cost: 10.0,
					distance_km: 5.0,
					route: {
						type: "LineString",
						coordinates: [
							[-50.61, -23.15],
							[-50.64, -23.18],
						],
					},
				},
			],
		};

		useCartStore.setState({ cart: cartWithRoute });
		renderCartPage();

		expect(await screen.findByText("Trajeto da Entrega")).toBeInTheDocument();
		expect(screen.getByTestId("delivery-route-map")).toBeInTheDocument();
		expect(freteService.calcularRota).not.toHaveBeenCalled();
	});

	it("Cenário fora do raio (FORA_DO_RAIO): bloqueia finalização, exibe alerta e sugere Retirada no Local", async () => {
		const cartOutOfRange: CartResponse = {
			id: "cart-3",
			user_id: "u-1",
			delivery_type: "ENTREGA",
			payment_method: "PIX",
			items: [mockProductItem],
			subtotal: 10.0,
			shipping: 0,
			total: 10.0,
			total_items: 1,
			shipping_status: "FORA_DO_RAIO",
			shipping_message:
				"Endereço fora do raio de 20 km atendido pelos produtores.",
		};

		useCartStore.setState({ cart: cartOutOfRange });
		renderCartPage();

		expect(
			(await screen.findAllByText(/entrega em domicílio indisponível/i)).length,
		).toBeGreaterThanOrEqual(1);
		expect(
			(
				await screen.findAllByText(
					/endereço fora do raio de 20 km atendido pelos produtores/i,
				)
			).length,
		).toBeGreaterThanOrEqual(1);
		expect(
			await screen.findByRole("button", {
				name: /mudar para retirada no local/i,
			}),
		).toBeInTheDocument();

		const checkoutBtn = await screen.findByRole("button", {
			name: /finalizar compra/i,
		});
		expect(checkoutBtn).toBeDisabled();
	});

	it("Cenário sem endereço cadastrado: exibe link para /minha-conta?aba=profile", async () => {
		useAuthStore.setState({
			user: {
				id: "u-1",
				name: "Cliente Teste",
				email: "cliente@teste.com",
				role: "CLIENTE",
				is_active: true,
				address: "",
				street: "",
				zip_code: "",
			},
		});

		const cartNoAddress: CartResponse = {
			id: "cart-no-addr",
			user_id: "u-1",
			delivery_type: "ENTREGA",
			payment_method: "PIX",
			items: [mockProductItem],
			subtotal: 10.0,
			shipping: 0,
			total: 10.0,
			total_items: 1,
			shipping_status: "SEM_ENDERECO",
		};

		useCartStore.setState({ cart: cartNoAddress });
		renderCartPage();

		const link = await screen.findByRole("link", {
			name: /cadastrar endereço agora/i,
		});
		expect(link).toBeInTheDocument();
		expect(link).toHaveAttribute("href", "/minha-conta?aba=profile");
		// Garante que não exibe dois avisos duplicados quando sem endereço
		expect(
			screen.queryByText(/mudar para retirada no local/i),
		).not.toBeInTheDocument();
	});

	it("Cenário frete INDISPONIVEL: exibe botão de Tentar novamente para revalidação", async () => {
		const cartUnavailable: CartResponse = {
			id: "cart-unavail",
			user_id: "u-1",
			delivery_type: "ENTREGA",
			payment_method: "PIX",
			items: [mockProductItem],
			subtotal: 10.0,
			shipping: 0,
			total: 10.0,
			total_items: 1,
			shipping_status: "INDISPONIVEL",
			shipping_message:
				"Entrega temporariamente indisponível para este destino.",
		};

		useCartStore.setState({ cart: cartUnavailable });
		renderCartPage();

		expect(
			await screen.findByRole("button", { name: /tentar novamente/i }),
		).toBeInTheDocument();
		expect(
			screen.getByRole("button", { name: /mudar para retirada no local/i }),
		).toBeInTheDocument();
	});

	it("Cenário Retirada no Local: não exibe rota e frete é Grátis", async () => {
		const cartRetirada: CartResponse = {
			id: "cart-4",
			user_id: "u-1",
			delivery_type: "RETIRADA",
			payment_method: "PIX",
			items: [mockProductItem],
			subtotal: 10.0,
			shipping: 0,
			total: 10.0,
			total_items: 1,
		};

		useCartStore.setState({ cart: cartRetirada });
		renderCartPage();

		expect(
			(await screen.findAllByText("Grátis")).length,
		).toBeGreaterThanOrEqual(1);
		expect(screen.queryByTestId("delivery-route-map")).not.toBeInTheDocument();
		expect(freteService.calcularRota).not.toHaveBeenCalled();
	});
});

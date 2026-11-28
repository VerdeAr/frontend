import { render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useAuthStore } from "@/stores/auth.store";
import { useCartStore } from "@/stores/cart.store";
import type { CartItemWithProduct, CartResponse } from "@/types";
import CheckoutPage from "./CheckoutPage";

vi.mock("@/services/frete.service", () => ({
	freteService: {
		calcularRota: vi.fn(),
	},
}));

vi.mock("@/services/sale.service", () => ({
	saleService: {
		checkout: vi.fn(),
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

function renderCheckoutPage() {
	const router = createMemoryRouter(
		[
			{
				path: "/checkout",
				element: <CheckoutPage />,
				loader: () => ({ error: null }),
			},
		],
		{ initialEntries: ["/checkout"] },
	);

	return render(<RouterProvider router={router} />);
}

describe("CheckoutPage - Integração do Frete e Totais do Backend", () => {
	beforeEach(() => {
		vi.clearAllMocks();
		useAuthStore.setState({
			user: {
				id: "u-1",
				name: "Cliente Teste",
				email: "cliente@teste.com",
				role: "CLIENTE",
				is_active: true,
				address: "Rua das Flores, 50",
				cep: "86300-000",
			},
		});
	});

	it("exibe exatamente os totais de frete e pedido fornecidos pelo backend", async () => {
		const cart: CartResponse = {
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

		useCartStore.setState({ cart });
		renderCheckoutPage();

		expect(
			(await screen.findAllByText("R$ 10,00")).length,
		).toBeGreaterThanOrEqual(1);
		expect(await screen.findByText("R$ 20,00")).toBeInTheDocument();
		expect(screen.queryByText("R$ 23,40")).not.toBeInTheDocument();
	});

	it("exibe frete de múltiplos vendedores e total correto de R$ 37,00", async () => {
		const cartMultiSellers: CartResponse = {
			id: "cart-2",
			user_id: "u-1",
			delivery_type: "ENTREGA",
			payment_method: "PIX",
			items: [mockProductItem],
			subtotal: 20.0,
			shipping: 17.0,
			total: 37.0,
			total_items: 2,
			shipping_status: "OK",
			shipping_details: [
				{
					seller_id: "seller-1",
					farm_name: "Fazenda A",
					shipping_fee: 10.0,
					distance_km: 5.0,
				},
				{
					seller_id: "seller-2",
					farm_name: "Sítio B",
					shipping_fee: 7.0,
					distance_km: 3.5,
				},
			],
		};

		useCartStore.setState({ cart: cartMultiSellers });
		renderCheckoutPage();

		expect(
			await screen.findByText("Frete discriminado por produtor:"),
		).toBeInTheDocument();
		expect(await screen.findByText(/fazenda a/i)).toBeInTheDocument();
		expect(await screen.findByText(/sítio b/i)).toBeInTheDocument();
		expect(
			(await screen.findAllByText("R$ 17,00")).length,
		).toBeGreaterThanOrEqual(1);
		expect(await screen.findByText("R$ 37,00")).toBeInTheDocument();
	});

	it("bloqueia confirmação do pedido quando fora do raio de entrega", async () => {
		const cartBlocked: CartResponse = {
			id: "cart-3",
			user_id: "u-1",
			delivery_type: "ENTREGA",
			payment_method: "PIX",
			items: [mockProductItem],
			subtotal: 10.0,
			shipping: 0,
			total: 10.0,
			total_items: 1,
			shipping_status: "OUT_OF_RANGE",
			shipping_message:
				"Endereço fora do raio de 20 km atendido pelos produtores.",
		};

		useCartStore.setState({ cart: cartBlocked });
		renderCheckoutPage();

		expect(
			await screen.findByText(/entrega indisponível para este endereço/i),
		).toBeInTheDocument();
		const submitBtn = await screen.findByRole("button", {
			name: /confirmar e finalizar pedido/i,
		});
		expect(submitBtn).toBeDisabled();
	});
});

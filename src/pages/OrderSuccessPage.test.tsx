import { render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it } from "vitest";
import type { OrderSuccessLoaderData } from "@/router/loaders";
import type { SaleResponse } from "@/types";
import OrderSuccessPage from "./OrderSuccessPage";

const mockSale: SaleResponse = {
	id: "sale-12345678-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
	customer_id: "user-1",
	status: "ABERTA",
	delivery_type: "ENTREGA",
	total_amount: 35.5,
	created_at: "2026-12-01T14:00:00.000Z",
	updated_at: "2026-12-01T14:00:00.000Z",
	items: [
		{
			id: "sale-item-1",
			product_id: "prod-1",
			product_name: "Tomate Orgânico",
			product_image: null,
			quantity: 2,
			unit_price: 12.75,
			total: 25.5,
			measurement_unit: "kg",
		},
	],
	payments: [
		{
			id: "pay-1",
			payment_method: "PIX",
			amount: 35.5,
		},
	],
};

function TestHydrateFallback() {
	return <div>Carregando...</div>;
}

function renderOrderSuccess(state?: Record<string, unknown>) {
	const loaderData: OrderSuccessLoaderData = {
		sale: mockSale,
		error: null,
	};

	const router = createMemoryRouter(
		[
			{
				path: "/pedido-confirmado/:id",
				element: <OrderSuccessPage />,
				loader: () => loaderData,
				HydrateFallback: TestHydrateFallback,
			},
		],
		{
			initialEntries: [
				{
					pathname: `/pedido-confirmado/${mockSale.id}`,
					state,
				},
			],
		},
	);

	return render(<RouterProvider router={router} />);
}

describe("OrderSuccessPage - aviso de e-mail transacional (VER-84)", () => {
	it("displays email confirmation notice when arriving from checkout via fromCheckout state", async () => {
		renderOrderSuccess({ fromCheckout: true });

		const statusBanner = await screen.findByRole("status");
		expect(statusBanner).toHaveTextContent(
			"Enviamos um resumo detalhado deste pedido para o seu e-mail cadastrado.",
		);
		expect(statusBanner).toHaveTextContent(/spam/i);
	});

	it("displays email confirmation notice when arriving with location.state.sale", async () => {
		renderOrderSuccess({ sale: mockSale });

		expect(await screen.findByRole("status")).toHaveTextContent(
			"Enviamos um resumo detalhado deste pedido para o seu e-mail cadastrado.",
		);
	});

	it("does not display email notice on direct access without checkout state", async () => {
		renderOrderSuccess();

		expect(
			await screen.findByRole("heading", { name: "Obrigado pela sua compra!" }),
		).toBeInTheDocument();
		expect(
			screen.queryByText(
				/Enviamos um resumo detalhado deste pedido para o seu e-mail cadastrado/i,
			),
		).not.toBeInTheDocument();
	});
});

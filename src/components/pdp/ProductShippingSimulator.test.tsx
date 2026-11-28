import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { freteService } from "@/services/frete.service";
import { useAuthStore } from "@/stores/auth.store";
import { ProductShippingSimulator } from "./ProductShippingSimulator";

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

describe("ProductShippingSimulator", () => {
	beforeEach(() => {
		vi.clearAllMocks();
		useAuthStore.setState({ user: null });
	});

	it("renderiza campo de CEP com máscara e opção de retirada grátis", () => {
		render(<ProductShippingSimulator sellerId="seller-1" />);

		expect(
			screen.getByRole("textbox", { name: /informe seu cep/i }),
		).toBeInTheDocument();
		expect(
			screen.getByRole("button", { name: /calcular/i }),
		).toBeInTheDocument();
		expect(
			screen.getByText(/retirada na propriedade rural/i),
		).toBeInTheDocument();
		expect(screen.getByText("Grátis")).toBeInTheDocument();
	});

	it("dispara cálculo de frete ao preencher 8 dígitos e exibe valor retornado pelo backend", async () => {
		vi.mocked(freteService.calcularRota).mockResolvedValueOnce({
			shipping_fee: 14.5,
			distance_km: 6.8,
			duration_min: 11,
			status: "OK",
			origin: { lat: -23.15, lng: -50.61 },
			destination: { lat: -23.18, lng: -50.64, label: "Centro" },
		});

		render(<ProductShippingSimulator sellerId="seller-1" />);

		const input = screen.getByRole("textbox", { name: /informe seu cep/i });
		await userEvent.type(input, "86300000");

		await waitFor(() => {
			expect(freteService.calcularRota).toHaveBeenCalledWith({
				cep: "86300000",
				seller_id: "seller-1",
			});
		});

		expect(await screen.findByText("R$ 14,50")).toBeInTheDocument();
		expect(screen.getByText("6.8 km")).toBeInTheDocument();
		expect(screen.getByText("~11 min")).toBeInTheDocument();
	});

	it("exibe aviso destacado quando endereço estiver fora do raio de entrega", async () => {
		vi.mocked(freteService.calcularRota).mockResolvedValueOnce({
			shipping_fee: 0,
			status: "OUT_OF_RANGE",
			message: "Endereço fora do raio de 25 km atendido pelo produtor.",
		});

		render(<ProductShippingSimulator sellerId="seller-1" />);

		const input = screen.getByRole("textbox", { name: /informe seu cep/i });
		await userEvent.type(input, "86300000");

		expect(
			await screen.findByText(/fora do raio de entrega/i),
		).toBeInTheDocument();
		expect(
			screen.getByText(/fora do raio de 25 km atendido pelo produtor/i),
		).toBeInTheDocument();
	});

	it("exibe mensagem de erro e botão tentar quando a chamada falhar", async () => {
		vi.mocked(freteService.calcularRota).mockRejectedValueOnce(
			new Error("Falha no servidor"),
		);

		render(<ProductShippingSimulator sellerId="seller-1" />);

		const input = screen.getByRole("textbox", { name: /informe seu cep/i });
		await userEvent.type(input, "86300000");

		expect(
			await screen.findByText(
				/não foi possível calcular o frete para este cep/i,
			),
		).toBeInTheDocument();
		expect(screen.getByRole("button", { name: /tentar/i })).toBeInTheDocument();
	});
});

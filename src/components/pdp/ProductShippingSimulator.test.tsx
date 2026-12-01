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

	it("inicializa com o CEP cadastrado no perfil do usuário via zip_code", () => {
		useAuthStore.setState({
			user: {
				id: "u1",
				name: "Maria",
				email: "maria@teste.com",
				role: "CLIENTE",
				is_active: true,
				zip_code: "86300000",
			},
		});

		render(<ProductShippingSimulator sellerId="seller-1" />);

		const input = screen.getByRole("textbox", {
			name: /informe seu cep/i,
		}) as HTMLInputElement;
		expect(input.value).toBe("86300-000");
	});

	it("dispara cálculo de frete por km e exibe valor correto retornado pelo backend (ex: R$ 32,00)", async () => {
		vi.mocked(freteService.calcularRota).mockResolvedValueOnce({
			shipping_cost: 32.0,
			distance_km: 15.0,
			duration_min: 22,
			within_radius: true,
			status: "OK",
			route: {
				type: "LineString",
				coordinates: [
					[-50.61, -23.15],
					[-50.64, -23.18],
				],
			},
			origin: { latitude: -23.15, longitude: -50.61 },
			destination: { latitude: -23.18, longitude: -50.64, label: "Centro" },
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

		expect(await screen.findByText("R$ 32,00")).toBeInTheDocument();
		expect(screen.getByText("15 km")).toBeInTheDocument();
		expect(screen.getByText("~22 min")).toBeInTheDocument();
		expect(screen.getByTestId("delivery-route-map")).toBeInTheDocument();
	});

	it("exibe valor correto para frete fixo (ex: R$ 10,00) sem renderizar mapa e sem labels vazios de distância e tempo quando a API devolver null", async () => {
		vi.mocked(freteService.calcularRota).mockResolvedValueOnce({
			shipping_cost: 10.0,
			distance_km: null as unknown as undefined,
			duration_min: null as unknown as undefined,
			within_radius: true,
			status: "OK",
		});

		render(<ProductShippingSimulator sellerId="seller-1" />);

		const input = screen.getByRole("textbox", { name: /informe seu cep/i });
		await userEvent.type(input, "86300000");

		expect(await screen.findByText("R$ 10,00")).toBeInTheDocument();
		expect(screen.queryByTestId("delivery-route-map")).not.toBeInTheDocument();
		expect(screen.queryByText(/distância:/i)).not.toBeInTheDocument();
		expect(screen.queryByText(/tempo estimado:/i)).not.toBeInTheDocument();
	});

	it("exibe aviso destacado quando endereço estiver fora do raio de entrega (status FORA_DO_RAIO)", async () => {
		vi.mocked(freteService.calcularRota).mockResolvedValueOnce({
			shipping_cost: 0,
			within_radius: false,
			status: "FORA_DO_RAIO",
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

	it("exibe mensagem real devolvida pela API quando a chamada falhar com erro 422", async () => {
		const axios422Error = {
			isAxiosError: true,
			response: {
				status: 422,
				data: {
					message: "Endereço fora da área de entrega direta da propriedade.",
				},
			},
		};
		vi.mocked(freteService.calcularRota).mockRejectedValueOnce(axios422Error);

		render(<ProductShippingSimulator sellerId="seller-1" />);

		const input = screen.getByRole("textbox", { name: /informe seu cep/i });
		await userEvent.type(input, "86300000");

		expect(
			await screen.findByText(
				"Endereço fora da área de entrega direta da propriedade.",
			),
		).toBeInTheDocument();
		expect(screen.getByRole("button", { name: /tentar/i })).toBeInTheDocument();
	});
});

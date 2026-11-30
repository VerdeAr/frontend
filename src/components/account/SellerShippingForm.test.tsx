import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/stores/auth.store";
import type { User } from "@/types";
import { SellerShippingForm } from "./SellerShippingForm";

vi.mock("@/services/auth.service", () => ({
	authService: {
		getProfile: vi.fn(),
		updateShipping: vi.fn(),
	},
}));

vi.mock("react-leaflet", () => ({
	MapContainer: ({ children }: { children: React.ReactNode }) => (
		<div data-testid="map-container">{children}</div>
	),
	TileLayer: () => <div data-testid="tile-layer" />,
	Marker: ({ children }: { children: React.ReactNode }) => (
		<div data-testid="map-marker">{children}</div>
	),
	Popup: ({ children }: { children: React.ReactNode }) => (
		<div data-testid="map-popup">{children}</div>
	),
	useMap: () => ({
		flyTo: vi.fn(),
		getZoom: () => 12,
	}),
	useMapEvents: vi.fn(),
}));

vi.mock("leaflet", () => ({
	default: {
		divIcon: vi.fn(() => ({})),
		latLngBounds: vi.fn(() => ({})),
	},
}));

describe("SellerShippingForm", () => {
	const mockSellerUser: User = {
		id: "seller-user-1",
		name: "Produtor João",
		email: "joao@fazenda.com",
		role: "VENDEDOR",
		is_active: true,
		fixed_shipping_rate: 10.0,
		seller: {
			id: "seller-1",
			user_id: "seller-user-1",
			shipping_type: "FIXO",
			fixed_shipping_rate: 10.0,
			latitude: null,
			longitude: null,
		},
	};

	beforeEach(() => {
		vi.clearAllMocks();
		useAuthStore.setState({ user: mockSellerUser, isAuthenticated: true });
		vi.mocked(authService.getProfile).mockResolvedValue(mockSellerUser);
	});

	it("renderiza inicialmente com frete fixo quando configurado como FIXO", async () => {
		render(<SellerShippingForm />);

		expect(
			screen.getByRole("button", { name: /frete fixo/i }),
		).toBeInTheDocument();
		expect(
			screen.getByRole("button", { name: /calculado por distância/i }),
		).toBeInTheDocument();

		const fixedInput = screen.getByLabelText(/taxa fixa de entrega/i);
		expect(fixedInput).toBeInTheDocument();
		expect(fixedInput).toHaveValue(10);
	});

	it("ao salvar frete fixo, envia fixed_shipping_rate e latitude/longitude como null", async () => {
		vi.mocked(authService.updateShipping).mockResolvedValueOnce({
			success: true,
			message: "Frete atualizado com sucesso!",
			fixed_shipping_rate: 12.5,
			shipping_type: "FIXO",
		});

		render(<SellerShippingForm />);

		const fixedInput = screen.getByLabelText(/taxa fixa de entrega/i);
		fireEvent.change(fixedInput, { target: { value: "12.50" } });

		const submitBtn = screen.getByRole("button", {
			name: /salvar configuração de frete/i,
		});
		await userEvent.click(submitBtn);

		await waitFor(() => {
			expect(authService.updateShipping).toHaveBeenCalledWith(
				expect.objectContaining({
					shipping_type: "FIXO",
					fixed_shipping_rate: 12.5,
					latitude: null,
					longitude: null,
				}),
			);
		});

		expect(
			await screen.findByText(/frete atualizado com sucesso!/i),
		).toBeInTheDocument();
	});

	it("permite alternar para frete calculado por distância e exibe os campos e mapa", async () => {
		render(<SellerShippingForm />);

		const calculatedTab = screen.getByRole("button", {
			name: /calculado por distância/i,
		});
		await userEvent.click(calculatedTab);

		expect(screen.getByLabelText(/taxa base/i)).toBeInTheDocument();
		expect(screen.getByLabelText(/preço por km/i)).toBeInTheDocument();
		expect(screen.getByLabelText(/raio máximo/i)).toBeInTheDocument();
		expect(screen.getByTestId("map-container")).toBeInTheDocument();
	});

	it("ao selecionar calculado e usar localização, salva com latitude e longitude informadas", async () => {
		const mockGeolocation = {
			getCurrentPosition: vi.fn((success) =>
				success({
					coords: {
						latitude: -23.155,
						longitude: -50.615,
					},
				}),
			),
		};

		vi.stubGlobal("navigator", {
			...navigator,
			geolocation: mockGeolocation,
		});

		vi.mocked(authService.updateShipping).mockResolvedValueOnce({
			success: true,
			message: "Configuração de frete salva com sucesso!",
			shipping_type: "CALCULADO",
			base_rate: 5.0,
			price_per_km: 2.0,
			max_radius: 30,
			latitude: -23.155,
			longitude: -50.615,
		});

		render(<SellerShippingForm />);

		const calculatedTab = screen.getByRole("button", {
			name: /calculado por distância/i,
		});
		await userEvent.click(calculatedTab);

		const baseRateInput = screen.getByLabelText(/taxa base/i);
		fireEvent.change(baseRateInput, { target: { value: "5.00" } });

		const pricePerKmInput = screen.getByLabelText(/preço por km/i);
		fireEvent.change(pricePerKmInput, { target: { value: "2.00" } });

		const maxRadiusInput = screen.getByLabelText(/raio máximo/i);
		fireEvent.change(maxRadiusInput, { target: { value: "30" } });

		// Usa o botão "Usar minha localização"
		const locateBtn = screen.getByRole("button", {
			name: /usar minha localização/i,
		});
		await userEvent.click(locateBtn);

		expect(
			await screen.findByText(/propriedade marcada no mapa/i),
		).toBeInTheDocument();

		const submitBtn = screen.getByRole("button", {
			name: /salvar configuração de frete/i,
		});
		await userEvent.click(submitBtn);

		await waitFor(() => {
			expect(authService.updateShipping).toHaveBeenCalledWith(
				expect.objectContaining({
					shipping_type: "CALCULADO",
					base_rate: 5,
					price_per_km: 2,
					max_radius: 30,
					latitude: -23.155,
					longitude: -50.615,
				}),
			);
		});

		expect(
			await screen.findByText(/configuração de frete salva com sucesso!/i),
		).toBeInTheDocument();
	});
});

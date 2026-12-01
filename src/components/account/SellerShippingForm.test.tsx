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
	const mockFixedSellerUser: User = {
		id: "seller-user-1",
		name: "Produtor João",
		email: "joao@fazenda.com",
		role: "VENDEDOR",
		is_active: true,
		fixed_shipping_rate: 10,
		seller: {
			id: "seller-1",
			user_id: "seller-user-1",
			fixed_shipping_rate: "10.00",
			shipping_base_fee: null,
			shipping_price_per_km: null,
			max_delivery_radius_km: null,
			latitude: null,
			longitude: null,
		},
	};

	beforeEach(() => {
		vi.clearAllMocks();
		useAuthStore.setState({ user: mockFixedSellerUser, isAuthenticated: true });
		vi.mocked(authService.getProfile).mockResolvedValue(mockFixedSellerUser);
	});

	it("renderiza inicialmente com frete fixo quando não há latitude/longitude salvas", () => {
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

	it("lê valores salvos em user.seller como texto e abre em modo calculado quando há coordenadas", async () => {
		useAuthStore.setState({
			user: {
				...mockFixedSellerUser,
				fixed_shipping_rate: null,
				seller: {
					id: "seller-1",
					user_id: "seller-user-1",
					fixed_shipping_rate: null,
					shipping_base_fee: "8.00",
					shipping_price_per_km: "3.00",
					max_delivery_radius_km: 40,
					latitude: "-23.155",
					longitude: "-50.615",
				},
			},
			isAuthenticated: true,
		});

		render(<SellerShippingForm />);

		expect(screen.getByLabelText(/taxa base/i)).toHaveValue(8);
		expect(screen.getByLabelText(/preço por km/i)).toHaveValue(3);
		expect(screen.getByLabelText(/raio máximo/i)).toHaveValue(40);
		expect(await screen.findByTestId("map-container")).toBeInTheDocument();
	});

	it("ao salvar frete fixo, envia fixed_shipping_rate e latitude/longitude como null sem shipping_type", async () => {
		vi.mocked(authService.updateShipping).mockResolvedValueOnce({
			success: true,
			message: "Frete atualizado com sucesso!",
			fixed_shipping_rate: 12.5,
			latitude: null,
			longitude: null,
		});

		render(<SellerShippingForm />);

		const fixedInput = screen.getByLabelText(/taxa fixa de entrega/i);
		fireEvent.change(fixedInput, { target: { value: "12.50" } });

		const submitBtn = screen.getByRole("button", {
			name: /salvar configuração de frete/i,
		});
		await userEvent.click(submitBtn);

		await waitFor(() => {
			expect(authService.updateShipping).toHaveBeenCalledWith({
				fixed_shipping_rate: 12.5,
				latitude: null,
				longitude: null,
			});
		});

		expect(
			await screen.findByText(/frete atualizado com sucesso!/i),
		).toBeInTheDocument();
		expect(useAuthStore.getState().user?.fixed_shipping_rate).toBe(12.5);
	});

	it("ao selecionar calculado e usar localização, envia apenas os campos do Swagger e atualiza user.seller", async () => {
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
			shipping_base_fee: "8.00",
			shipping_price_per_km: "3.00",
			max_delivery_radius_km: 40,
			latitude: -23.155,
			longitude: -50.615,
		});

		render(<SellerShippingForm />);

		await userEvent.click(
			screen.getByRole("button", { name: /calculado por distância/i }),
		);

		fireEvent.change(screen.getByLabelText(/taxa base/i), {
			target: { value: "8.00" },
		});
		fireEvent.change(screen.getByLabelText(/preço por km/i), {
			target: { value: "3.00" },
		});
		fireEvent.change(screen.getByLabelText(/raio máximo/i), {
			target: { value: "40" },
		});

		await userEvent.click(
			screen.getByRole("button", { name: /usar minha localização/i }),
		);

		expect(
			await screen.findByText(/propriedade marcada no mapa/i),
		).toBeInTheDocument();

		await userEvent.click(
			screen.getByRole("button", { name: /salvar configuração de frete/i }),
		);

		await waitFor(() => {
			expect(authService.updateShipping).toHaveBeenCalledWith({
				shipping_base_fee: 8,
				shipping_price_per_km: 3,
				max_delivery_radius_km: 40,
				latitude: -23.155,
				longitude: -50.615,
			});
		});

		expect(
			await screen.findByText(/configuração de frete salva com sucesso!/i),
		).toBeInTheDocument();
		expect(useAuthStore.getState().user?.seller?.shipping_base_fee).toBe(
			"8.00",
		);
		expect(useAuthStore.getState().user?.seller?.max_delivery_radius_km).toBe(
			40,
		);
	});

	it("ao deixar o raio máximo vazio no frete calculado, envia max_delivery_radius_km como null", async () => {
		useAuthStore.setState({
			user: {
				...mockFixedSellerUser,
				seller: {
					id: "seller-1",
					user_id: "seller-user-1",
					shipping_base_fee: "5.00",
					shipping_price_per_km: "2.00",
					max_delivery_radius_km: 25,
					latitude: -23.155,
					longitude: -50.615,
				},
			},
			isAuthenticated: true,
		});

		vi.mocked(authService.updateShipping).mockResolvedValueOnce({
			success: true,
			message: "Configuração de frete salva com sucesso!",
			shipping_base_fee: 5,
			shipping_price_per_km: 2,
			max_delivery_radius_km: null,
			latitude: -23.155,
			longitude: -50.615,
		});

		render(<SellerShippingForm />);

		const radiusInput = screen.getByLabelText(/raio máximo/i);
		fireEvent.change(radiusInput, { target: { value: "" } });

		await userEvent.click(
			screen.getByRole("button", { name: /salvar configuração de frete/i }),
		);

		await waitFor(() => {
			expect(authService.updateShipping).toHaveBeenCalledWith({
				shipping_base_fee: 5,
				shipping_price_per_km: 2,
				max_delivery_radius_km: null,
				latitude: -23.155,
				longitude: -50.615,
			});
		});

		expect(
			screen.queryByText(/expected number, received NaN/i),
		).not.toBeInTheDocument();
	});
});

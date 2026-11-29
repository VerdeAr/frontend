import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DeliveryRouteMap, DeliveryRouteMapSkeleton } from "./DeliveryRouteMap";
import DeliveryRouteMapInner from "./DeliveryRouteMapInner";

// Mock do react-leaflet para testes leves no jsdom sem necessidade de renderizar canvas/tiles reais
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
	Polyline: () => <div data-testid="map-polyline" />,
	useMap: () => ({
		invalidateSize: vi.fn(),
		fitBounds: vi.fn(),
	}),
}));

vi.mock("leaflet", () => ({
	default: {
		divIcon: vi.fn(() => ({})),
		latLngBounds: vi.fn(() => ({})),
	},
}));

describe("DeliveryRouteMapSkeleton", () => {
	it("renderiza indicador acessível com role status", () => {
		render(<DeliveryRouteMapSkeleton />);
		expect(
			screen.getByRole("status", { name: /carregando mapa interativo/i }),
		).toBeInTheDocument();
		expect(screen.getByText(/carregando mapa da rota/i)).toBeInTheDocument();
	});
});

describe("DeliveryRouteMapInner", () => {
	const sampleRouteCoordinates: [number, number][] = [
		[-23.155, -50.615],
		[-23.1818, -50.6475],
	];

	it("renderiza com role de acessibilidade, texto alternativo e botão de interação quando há rota", () => {
		render(
			<DeliveryRouteMapInner
				routeCoordinates={sampleRouteCoordinates}
				origin={{
					latitude: -23.155,
					longitude: -50.615,
					label: "Fazenda Sol",
				}}
				destination={{
					latitude: -23.1818,
					longitude: -50.6475,
					label: "Centro",
				}}
				distanceKm={8.5}
				durationMinutes={15}
			/>,
		);

		const mapRegion = screen.getByRole("region", {
			name: /mapa interativo da rota de entrega traçada/i,
		});
		expect(mapRegion).toBeInTheDocument();

		expect(
			screen.getByText(
				/mapa interativo da rota de entrega\. origem: fazenda sol\./i,
			),
		).toBeInTheDocument();

		const toggleButton = screen.getByRole("button", {
			name: /clique para interagir e navegar pelo mapa/i,
		});
		expect(toggleButton).toBeInTheDocument();
		expect(toggleButton).toHaveClass("min-h-[44px]");
		expect(toggleButton).toHaveClass("min-w-[44px]");
	});

	it("não renderiza nada (retorna null) quando não há rota", () => {
		const { container } = render(
			<DeliveryRouteMapInner distanceKm={10} durationMinutes={20} />,
		);
		expect(container.firstChild).toBeNull();
	});

	it("exibe overlay posicionado no topo direito com distância e tempo estimado", () => {
		render(
			<DeliveryRouteMapInner
				routeCoordinates={sampleRouteCoordinates}
				distanceKm={12.4}
				durationMinutes={20}
				showInfoOverlay={true}
			/>,
		);

		const overlay = screen.getByText("Rota da Entrega").closest("div.absolute");
		expect(overlay).toHaveClass("top-3");
		expect(overlay).toHaveClass("right-3");
		expect(screen.getByText("12.4 km")).toBeInTheDocument();
		expect(screen.getByText("~20 min")).toBeInTheDocument();
	});
});

describe("DeliveryRouteMap", () => {
	it("não exibe o mapa quando não há route (frete fixo)", () => {
		const { container } = render(
			<DeliveryRouteMap distanceKm={5.0} durationMinutes={10} />,
		);
		expect(container.firstChild).toBeNull();
	});

	it("renderiza o componente sob Suspense quando route está presente", async () => {
		render(
			<DeliveryRouteMap
				route={{
					type: "LineString",
					coordinates: [
						[-50.615, -23.155],
						[-50.6475, -23.1818],
					],
				}}
				distanceKm={5.0}
				durationMinutes={10}
			/>,
		);

		expect(
			await screen.findByRole("region", {
				name: /mapa interativo da rota de entrega traçada/i,
			}),
		).toBeInTheDocument();
	});
});

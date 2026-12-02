import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DeliveryRouteMap, DeliveryRouteMapSkeleton } from "./DeliveryRouteMap";
import DeliveryRouteMapInner from "./DeliveryRouteMapInner";

const mockMap = {
	invalidateSize: vi.fn(),
	fitBounds: vi.fn(),
	dragging: {
		enable: vi.fn(),
		disable: vi.fn(),
	},
	touchZoom: {
		enable: vi.fn(),
		disable: vi.fn(),
	},
	scrollWheelZoom: {
		enable: vi.fn(),
		disable: vi.fn(),
	},
};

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
	useMap: () => mockMap,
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

	beforeEach(() => {
		vi.clearAllMocks();
	});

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

	it("não renderiza overlay superior flutuante que possa obstruir os controles de zoom ou marcadores", () => {
		render(
			<DeliveryRouteMapInner
				routeCoordinates={sampleRouteCoordinates}
				distanceKm={12.4}
				durationMinutes={20}
			/>,
		);

		// O quadro "Rota da Entrega" que ficava em top-3 right-3 foi removido para não cobrir o botão + e marcador
		expect(screen.queryByText("Rota da Entrega")).not.toBeInTheDocument();
	});

	it("habilita arrastar por padrão no desktop e scrollWheelZoom ao alternar interação", () => {
		render(
			<DeliveryRouteMapInner
				routeCoordinates={sampleRouteCoordinates}
				distanceKm={8.5}
				durationMinutes={15}
			/>,
		);

		// No ambiente jsdom padrão (desktop), dragging deve ser habilitado
		expect(mockMap.dragging.enable).toHaveBeenCalled();

		const toggleButton = screen.getByRole("button", {
			name: /clique para interagir e navegar pelo mapa/i,
		});
		fireEvent.click(toggleButton);

		// Ao ativar, scrollWheelZoom é habilitado
		expect(mockMap.scrollWheelZoom.enable).toHaveBeenCalled();
	});

	it("no celular (375 px / touch), mantém dragging e touchZoom desabilitados até ativação explícita", () => {
		const originalInnerWidth = window.innerWidth;
		try {
			// Simula tela mobile (375 px)
			window.innerWidth = 375;

			render(
				<DeliveryRouteMapInner
					routeCoordinates={sampleRouteCoordinates}
					distanceKm={8.5}
					durationMinutes={15}
				/>,
			);

			// Antes de ativar, controles devem ser desativados para não travar a rolagem
			expect(mockMap.dragging.disable).toHaveBeenCalled();
			expect(mockMap.touchZoom.disable).toHaveBeenCalled();

			const toggleButton = screen.getByRole("button", {
				name: /clique para interagir e navegar pelo mapa/i,
			});
			fireEvent.click(toggleButton);

			// Após o clique, ativa os controles
			expect(mockMap.dragging.enable).toHaveBeenCalled();
			expect(mockMap.touchZoom.enable).toHaveBeenCalled();
		} finally {
			window.innerWidth = originalInnerWidth;
		}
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

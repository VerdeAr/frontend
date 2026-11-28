import { describe, expect, it, vi } from "vitest";
import { api } from "@/lib/api";
import {
	type CalcularRotaResponse,
	freteService,
	parseGeoJsonToLatLngs,
} from "./frete.service";

vi.mock("@/lib/api", () => ({
	api: {
		post: vi.fn(),
	},
}));

describe("freteService", () => {
	it("chama POST /frete/calcular-rota com os parâmetros fornecidos e retorna a rota", async () => {
		const mockResponse: CalcularRotaResponse = {
			shipping_fee: 15.5,
			distance_km: 7.2,
			duration_min: 12,
			status: "OK",
			geojson: {
				type: "LineString",
				coordinates: [
					[-50.6475, -23.1818],
					[-50.615, -23.155],
				],
			},
			origin: { lat: -23.155, lng: -50.615, label: "Fazenda Verde" },
			destination: { lat: -23.1818, lng: -50.6475, label: "Centro" },
		};

		vi.mocked(api.post).mockResolvedValueOnce({ data: mockResponse });

		const result = await freteService.calcularRota({
			cep: "86300000",
			seller_id: "seller-123",
		});

		expect(api.post).toHaveBeenCalledWith("/frete/calcular-rota", {
			cep: "86300000",
			seller_id: "seller-123",
		});
		expect(result).toEqual(mockResponse);
	});

	it("propaga erro quando o backend retorna falha ou 503", async () => {
		vi.mocked(api.post).mockRejectedValueOnce(
			new Error("Serviço de rotas temporariamente indisponível"),
		);

		await expect(
			freteService.calcularRota({ cep: "86300000" }),
		).rejects.toThrow("Serviço de rotas temporariamente indisponível");
	});
});

describe("parseGeoJsonToLatLngs", () => {
	it("converte coordenadas GeoJSON de [lon, lat] para [lat, lon]", () => {
		const geojson = {
			type: "LineString",
			coordinates: [
				[-50.6475, -23.1818] as [number, number],
				[-50.615, -23.155] as [number, number],
			],
		};

		const latLngs = parseGeoJsonToLatLngs(geojson);
		expect(latLngs).toEqual([
			[-23.1818, -50.6475],
			[-23.155, -50.615],
		]);
	});

	it("suporta GeoJSON com features aninhadas", () => {
		const geojson = {
			type: "FeatureCollection",
			features: [
				{
					type: "Feature",
					geometry: {
						type: "LineString",
						coordinates: [
							[-50.1, -23.2] as [number, number],
							[-50.2, -23.3] as [number, number],
						],
					},
					properties: {},
				},
			],
		};

		const latLngs = parseGeoJsonToLatLngs(geojson);
		expect(latLngs).toEqual([
			[-23.2, -50.1],
			[-23.3, -50.2],
		]);
	});

	it("retorna array vazio quando geojson for nulo ou indefinido", () => {
		expect(parseGeoJsonToLatLngs(null)).toEqual([]);
		expect(parseGeoJsonToLatLngs(undefined)).toEqual([]);
	});
});

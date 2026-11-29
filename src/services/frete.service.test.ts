import { describe, expect, it, vi } from "vitest";
import { api } from "@/lib/api";
import {
	freteService,
	parseGeoJsonToLatLngs,
	parseRouteToLatLngs,
} from "./frete.service";

vi.mock("@/lib/api", () => ({
	api: {
		post: vi.fn(),
	},
}));

describe("freteService", () => {
	it("chama POST /frete/calcular-rota com os parâmetros fornecidos e retorna a rota com shipping_cost", async () => {
		const mockBackendResponse = {
			shipping_cost: 15.5,
			distance_km: 7.2,
			duration_min: 12,
			within_radius: true,
			status: "OK",
			route: {
				type: "LineString",
				coordinates: [
					[-50.6475, -23.1818],
					[-50.615, -23.155],
				],
			},
			origin: {
				latitude: -23.155,
				longitude: -50.615,
				label: "Fazenda Verde",
			},
			destination: {
				latitude: -23.1818,
				longitude: -50.6475,
				label: "Centro",
			},
		};

		vi.mocked(api.post).mockResolvedValueOnce({ data: mockBackendResponse });

		const result = await freteService.calcularRota({
			cep: "86300000",
			seller_id: "seller-123",
		});

		expect(api.post).toHaveBeenCalledWith("/frete/calcular-rota", {
			cep: "86300000",
			seller_id: "seller-123",
		});
		expect(result.shipping_cost).toBe(15.5);
		expect(result.shipping_fee).toBe(15.5);
		expect(result.within_radius).toBe(true);
		expect(result.origin).toEqual({
			latitude: -23.155,
			longitude: -50.615,
			label: "Fazenda Verde",
		});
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

describe("parseRouteToLatLngs / parseGeoJsonToLatLngs", () => {
	it("converte coordenadas GeoJSON de [lon, lat] para [lat, lon]", () => {
		const geojson = {
			type: "LineString",
			coordinates: [
				[-50.6475, -23.1818] as [number, number],
				[-50.615, -23.155] as [number, number],
			],
		};

		const latLngs = parseRouteToLatLngs(geojson);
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

	it("suporta array simples de coordenadas [lon, lat][]", () => {
		const coords: [number, number][] = [
			[-50.1, -23.2],
			[-50.2, -23.3],
		];
		const latLngs = parseRouteToLatLngs(coords);
		expect(latLngs).toEqual([
			[-23.2, -50.1],
			[-23.3, -50.2],
		]);
	});

	it("retorna array vazio quando rota for nula ou indefinida", () => {
		expect(parseGeoJsonToLatLngs(null)).toEqual([]);
		expect(parseGeoJsonToLatLngs(undefined)).toEqual([]);
	});
});

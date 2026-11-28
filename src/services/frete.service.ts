import { api } from "@/lib/api";
import type { ShippingSellerDetail, ShippingStatus } from "@/types";

export interface CalcularRotaPayload {
	cep?: string;
	address?: string;
	seller_id?: string;
}

export interface RoutePoint {
	lat: number;
	lng: number;
	label?: string;
}

export interface GeoJsonGeometry {
	type: "LineString" | string;
	coordinates: [number, number][]; // GeoJSON padrão: [longitude, latitude]
}

export interface GeoJsonFeature {
	type?: string;
	geometry: GeoJsonGeometry;
	properties?: {
		distance?: number;
		duration?: number;
		summary?: {
			distance?: number;
			duration?: number;
		};
		[key: string]: unknown;
	};
}

export interface RotaGeoJson {
	type?: string;
	features?: GeoJsonFeature[];
	geometry?: GeoJsonGeometry;
	coordinates?: [number, number][];
}

export interface CalcularRotaResponse {
	shipping_fee: number;
	price?: number;
	distance_km?: number;
	duration_min?: number;
	status: ShippingStatus;
	message?: string;
	geojson?: RotaGeoJson | null;
	origin?: RoutePoint;
	destination?: RoutePoint;
	shipping_details?: ShippingSellerDetail[];
}

/**
 * Converte coordenadas GeoJSON recebidas do backend de [longitude, latitude] para [latitude, longitude] do Leaflet.
 */
export function parseGeoJsonToLatLngs(
	geojson?: RotaGeoJson | null,
): [number, number][] {
	if (!geojson) return [];

	let coords: [number, number][] = [];

	if (
		geojson.features &&
		geojson.features.length > 0 &&
		geojson.features[0]?.geometry?.coordinates
	) {
		coords = geojson.features[0].geometry.coordinates;
	} else if (geojson.geometry?.coordinates) {
		coords = geojson.geometry.coordinates;
	} else if (Array.isArray(geojson.coordinates)) {
		coords = geojson.coordinates;
	}

	return coords.map(([lon, lat]) => [lat, lon]);
}

export const freteService = {
	/**
	 * Consulta o frete e o traçado da rota no backend através de POST /frete/calcular-rota.
	 * O backend é a única autoridade para chamada do OpenRouteService e cálculo da distância/valor.
	 */
	async calcularRota(
		payload: CalcularRotaPayload = {},
	): Promise<CalcularRotaResponse> {
		const response = await api.post<CalcularRotaResponse>(
			"/frete/calcular-rota",
			payload,
		);
		return response.data;
	},
};

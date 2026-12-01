import { api } from "@/lib/api";
import type {
	GeoJsonFeature,
	GeoJsonGeometry,
	RotaGeoJson,
	RoutePoint,
	ShippingSellerDetail,
	ShippingStatus,
} from "@/types";

export interface CalcularRotaPayload {
	seller_id?: string;
	cep?: string;
	latitude?: number;
	longitude?: number;
	address?: string;
}

export interface CalcularRotaResponse {
	shipping_cost?: number;
	shipping_fee?: number;
	distance_km?: number;
	duration_min?: number;
	within_radius?: boolean;
	status?: ShippingStatus;
	message?: string;
	route?: RotaGeoJson | [number, number][] | null;
	origin?: RoutePoint;
	destination?: RoutePoint;
	shipping_details?: ShippingSellerDetail[];
	geojson?: RotaGeoJson | null;
}

/**
 * Converte coordenadas GeoJSON recebidas do backend de [longitude, latitude] para [latitude, longitude] do Leaflet.
 */
export function parseGeoJsonToLatLngs(
	route?: RotaGeoJson | [number, number][] | null,
): [number, number][] {
	if (!route) return [];

	if (Array.isArray(route)) {
		if (route.length === 0) return [];
		if (Array.isArray(route[0])) {
			return (route as [number, number][]).map(([lon, lat]) => [lat, lon]);
		}
		return [];
	}

	let coords: [number, number][] = [];

	if (
		route.features &&
		route.features.length > 0 &&
		route.features[0]?.geometry?.coordinates
	) {
		coords = route.features[0].geometry.coordinates;
	} else if (route.geometry?.coordinates) {
		coords = route.geometry.coordinates;
	} else if (Array.isArray(route.coordinates)) {
		coords = route.coordinates;
	}

	return coords.map(([lon, lat]) => [lat, lon]);
}

export const parseRouteToLatLngs = parseGeoJsonToLatLngs;

export const freteService = {
	/**
	 * Consulta o frete e o traçado da rota no backend através de POST /frete/calcular-rota.
	 * O backend é a única autoridade para cálculo de distância/valor via OpenRouteService.
	 */
	async calcularRota(
		payload: CalcularRotaPayload = {},
	): Promise<CalcularRotaResponse> {
		const response = await api.post<CalcularRotaResponse>(
			"/frete/calcular-rota",
			payload,
		);
		const data = response.data;
		const normalizedRoute = data.route ?? data.geojson ?? null;
		const normalizedCost = data.shipping_cost ?? data.shipping_fee ?? 0;
		return {
			...data,
			shipping_cost: normalizedCost,
			shipping_fee: normalizedCost,
			route: normalizedRoute,
			geojson:
				typeof normalizedRoute === "object" && !Array.isArray(normalizedRoute)
					? (normalizedRoute as RotaGeoJson)
					: null,
		};
	},
};

export type { GeoJsonFeature, GeoJsonGeometry, RotaGeoJson, RoutePoint };

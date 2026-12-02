import type { CartItem, DeliveryType } from "./models";

export type ShippingStatus =
	| "OK"
	| "FORA_DO_RAIO"
	| "INDISPONIVEL"
	| "SEM_ENDERECO"
	| "OUT_OF_RANGE"
	| "UNAVAILABLE"
	| (string & {});

export interface RoutePoint {
	latitude?: number;
	longitude?: number;
	lat?: number;
	lng?: number;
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

export interface ShippingSellerDetail {
	seller_id: string;
	seller_name?: string;
	farm_name?: string;
	shipping_cost?: number;
	shipping_fee?: number;
	distance_km?: number;
	duration_min?: number;
	within_radius?: boolean;
	origin?: RoutePoint;
	route?: RotaGeoJson | [number, number][] | null;
	status?: ShippingStatus;
	message?: string;
}

export interface CartResponse {
	id: string;
	user_id: string;
	delivery_type: DeliveryType | null;
	payment_method: string | null;
	items: CartItemWithProduct[];
	subtotal: number;
	shipping: number;
	shipping_details?: ShippingSellerDetail[];
	shipping_status?: ShippingStatus | null;
	shipping_message?: string | null;
	total: number;
	total_items: number;
	created_at?: string;
	updated_at?: string;
}

export interface CartItemWithProduct extends CartItem {
	total: number;
}

export interface AddCartItemData {
	product_id: string;
	quantity?: number;
}

export interface UpdateCartItemData {
	quantity: number;
}

export interface SetDeliveryTypeData {
	delivery_type: DeliveryType;
}

export interface SetPaymentMethodData {
	payment_method: string;
}

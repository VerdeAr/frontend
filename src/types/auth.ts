import type { User, UserRole } from "./models";

export interface LoginCredentials {
	email: string;
	password: string;
}

export interface RegisterData {
	name: string;
	email: string;
	password: string;
	cpf: string;
	role: UserRole;
	phone?: string | null;
	address?: string | null;
	neighborhood_id?: string | null;
	description?: string | null;
	cnpj?: string | null;
	farm_name?: string | null;
	cep?: string | null;
	zip_code?: string | null;
	street?: string | null;
	number?: string | null;
	complement?: string | null;
	neighborhood?: string | null;
	neighborhood_name?: string | null;
	city?: string | null;
	state?: string | null;
}

export interface AuthResponse {
	user: User;
}

export interface UpdateProfileData {
	name?: string;
	phone?: string | null;
	address?: string | null;
	neighborhood_id?: string | null;
	description?: string | null;
	farm_name?: string | null;
	cep?: string | null;
	zip_code?: string | null;
	street?: string | null;
	number?: string | null;
	complement?: string | null;
	neighborhood?: string | null;
	neighborhood_name?: string | null;
	city?: string | null;
	state?: string | null;
}

export interface UpdatePasswordData {
	current_password: string;
	new_password: string;
	confirm_password: string;
}

export interface ForgotPasswordData {
	email: string;
}

export interface ForgotPasswordResponse {
	message: string;
}

export interface ResetPasswordData {
	token: string;
	new_password: string;
	confirm_password: string;
}

export interface ResetPasswordResponse {
	message: string;
}
export type UpdateShippingData =
	| {
			fixed_shipping_rate: number;
			latitude: null;
			longitude: null;
	  }
	| {
			shipping_base_fee: number;
			shipping_price_per_km: number;
			max_delivery_radius_km: number | null;
			latitude: number;
			longitude: number;
	  };

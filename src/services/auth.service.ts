import { api } from "@/lib/api";
import type {
	AuthResponse,
	ForgotPasswordData,
	ForgotPasswordResponse,
	LoginCredentials,
	RegisterData,
	ResetPasswordData,
	ResetPasswordResponse,
	Seller,
	UpdatePasswordData,
	UpdateProfileData,
	UpdateShippingData,
	User,
} from "@/types";

export interface UpdateShippingResponse {
	success?: boolean;
	message?: string;
	user?: User;
	seller?: Seller;
	fixed_shipping_rate?: number | string | null;
	shipping_base_fee?: number | string | null;
	shipping_price_per_km?: number | string | null;
	max_delivery_radius_km?: number | string | null;
	latitude?: number | string | null;
	longitude?: number | string | null;
}

export const authService = {
	async login(credentials: LoginCredentials): Promise<AuthResponse> {
		const response = await api.post<AuthResponse>("/auth/login", credentials);
		return response.data;
	},

	async register(data: RegisterData): Promise<AuthResponse> {
		const response = await api.post<AuthResponse>("/auth/register", data);
		return response.data;
	},

	async getProfile(): Promise<User> {
		const response = await api.get<User>("/auth/me");
		return response.data;
	},

	async logout(): Promise<void> {
		await api.post("/auth/logout");
	},

	async updateProfile(
		data: UpdateProfileData,
	): Promise<{ success: boolean; message: string; user: User }> {
		const response = await api.put<{
			success: boolean;
			message: string;
			user: User;
		}>("/pessoa/cadastro", data);
		return response.data;
	},

	async updatePassword(
		data: UpdatePasswordData,
	): Promise<{ success: boolean; message: string }> {
		const response = await api.put<{
			success: boolean;
			message: string;
		}>("/pessoa/senha", data);
		return response.data;
	},

	async updateShipping(
		data: UpdateShippingData,
	): Promise<UpdateShippingResponse> {
		const response = await api.put<UpdateShippingResponse>(
			"/pessoa/frete",
			data,
		);
		return response.data;
	},

	async forgotPassword(
		data: ForgotPasswordData,
	): Promise<ForgotPasswordResponse> {
		const response = await api.post<ForgotPasswordResponse>(
			"/auth/forgot-password",
			data,
		);
		return response.data;
	},

	async resetPassword(data: ResetPasswordData): Promise<ResetPasswordResponse> {
		const response = await api.post<ResetPasswordResponse>(
			"/auth/reset-password",
			data,
		);
		return response.data;
	},
};

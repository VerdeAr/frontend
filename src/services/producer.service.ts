import { api } from "@/lib/api";
import type { ProducerPublicProfile } from "@/types";

export const producerService = {
	/**
	 * Fetches a producer's public profile, rating summary, and active products.
	 */
	async getPublicProfile(sellerId: string): Promise<ProducerPublicProfile> {
		const response = await api.get<ProducerPublicProfile>(
			`/vendedores/${sellerId}`,
		);
		return response.data;
	},
};

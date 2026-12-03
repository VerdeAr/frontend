import type { Product } from "./models";

export interface ProducerLocation {
	neighborhood: string | null;
	city: string | null;
	state: string | null;
}

export interface ProducerRatingStats {
	average: number;
	count: number;
}

export interface ProducerPublicProfile {
	id: string;
	name: string;
	farm_name: string | null;
	description: string | null;
	member_since: string;
	location: ProducerLocation;
	rating: ProducerRatingStats;
	total_sales: number;
	products: Product[];
}

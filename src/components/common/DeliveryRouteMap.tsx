import { Loader2, MapPin } from "lucide-react";
import React, { Suspense } from "react";
import { cn } from "@/lib/utils";
import type { DeliveryRouteMapProps } from "./DeliveryRouteMapInner";

// Lazy loading do componente Leaflet para isolar ~170 kB do bundle inicial da SPA
const LazyDeliveryRouteMapInner = React.lazy(
	() => import("./DeliveryRouteMapInner"),
);

export function DeliveryRouteMapSkeleton({
	className,
}: {
	className?: string;
}) {
	return (
		<div
			role="status"
			aria-label="Carregando mapa interativo..."
			className={cn(
				"relative flex w-full flex-col items-center justify-center overflow-hidden rounded-2xl sm:rounded-3xl border border-border/70 bg-muted/30 p-6 text-center animate-pulse",
				className || "h-64 sm:h-72",
			)}
		>
			<div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-3">
				<MapPin className="size-6 animate-bounce" />
			</div>
			<div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
				<Loader2 className="size-3.5 animate-spin text-primary" />
				<span>Carregando mapa da rota...</span>
			</div>
		</div>
	);
}

export function DeliveryRouteMap(props: DeliveryRouteMapProps) {
	const rawRoute = props.route ?? props.geojson;
	const hasRoute =
		Boolean(rawRoute) ||
		(Array.isArray(props.routeCoordinates) &&
			props.routeCoordinates.length >= 2);

	// Sem rota válida (como no frete fixo), não exibe o mapa
	if (!hasRoute) {
		return null;
	}

	return (
		<Suspense
			fallback={<DeliveryRouteMapSkeleton className={props.className} />}
		>
			<LazyDeliveryRouteMapInner {...props} />
		</Suspense>
	);
}

export type { DeliveryRouteMapProps };

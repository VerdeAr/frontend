import { Loader2, MapPin } from "lucide-react";
import React, { Suspense } from "react";
import { cn } from "@/lib/utils";
import type { SellerPropertyMapProps } from "./SellerPropertyMapInner";

// Lazy loading do componente Leaflet para não inflar o bundle inicial da SPA
const LazySellerPropertyMapInner = React.lazy(
	() => import("./SellerPropertyMapInner"),
);

function SellerPropertyMapSkeleton({ className }: { className?: string }) {
	return (
		<div
			role="status"
			aria-label="Carregando mapa da propriedade..."
			className={cn(
				"relative flex w-full h-64 sm:h-72 flex-col items-center justify-center overflow-hidden rounded-2xl sm:rounded-3xl border border-border/70 bg-muted/30 p-6 text-center animate-pulse",
				className,
			)}
		>
			<div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-3">
				<MapPin className="size-6 animate-bounce" />
			</div>
			<div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
				<Loader2 className="size-3.5 animate-spin text-primary" />
				<span>Carregando mapa da propriedade...</span>
			</div>
		</div>
	);
}

export function SellerPropertyMap(props: SellerPropertyMapProps) {
	return (
		<Suspense
			fallback={<SellerPropertyMapSkeleton className={props.className} />}
		>
			<LazySellerPropertyMapInner {...props} />
		</Suspense>
	);
}

export type { SellerPropertyMapProps };

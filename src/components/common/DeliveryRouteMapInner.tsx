import L from "leaflet";
import { Hand } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
	MapContainer,
	Marker,
	Polyline,
	Popup,
	TileLayer,
	useMap,
} from "react-leaflet";
import { cn } from "@/lib/utils";
import {
	parseRouteToLatLngs,
	type RotaGeoJson,
	type RoutePoint,
} from "@/services/frete.service";

export interface DeliveryRouteMapProps {
	origin?: RoutePoint;
	destination?: RoutePoint;
	route?: RotaGeoJson | [number, number][] | null;
	geojson?: RotaGeoJson | null; // Retrocompatibilidade
	routeCoordinates?: [number, number][];
	distanceKm?: number;
	durationMinutes?: number;
	className?: string;
	showInfoOverlay?: boolean;
}

// Marcador estilizado da Origem (Produtor Rural)
const originIcon = L.divIcon({
	className: "custom-origin-marker",
	html: `
		<div style="
			background: linear-gradient(135deg, #059669, #10b981);
			width: 36px;
			height: 36px;
			border-radius: 50%;
			border: 2.5px solid #ffffff;
			box-shadow: 0 4px 10px rgba(0, 0, 0, 0.35);
			display: flex;
			align-items: center;
			justify-content: center;
			color: white;
			font-size: 16px;
		">
			🌱
		</div>
	`,
	iconSize: [36, 36],
	iconAnchor: [18, 36],
	popupAnchor: [0, -36],
});

// Marcador estilizado do Destino (Comprador)
const destinationIcon = L.divIcon({
	className: "custom-dest-marker",
	html: `
		<div style="
			background: linear-gradient(135deg, #2563eb, #3b82f6);
			width: 36px;
			height: 36px;
			border-radius: 50%;
			border: 2.5px solid #ffffff;
			box-shadow: 0 4px 10px rgba(0, 0, 0, 0.35);
			display: flex;
			align-items: center;
			justify-content: center;
			color: white;
			font-size: 16px;
		">
			📍
		</div>
	`,
	iconSize: [36, 36],
	iconAnchor: [18, 36],
	popupAnchor: [0, -36],
});

// Componente para redimensionamento e enquadramento automático da rota
function MapController({ points }: { points: [number, number][] }) {
	const map = useMap();

	useEffect(() => {
		// Invalida o tamanho do container para corrigir tiles cinzas
		const resizeTimer = setTimeout(() => {
			try {
				map.invalidateSize();
			} catch {
				// Silencioso se mapa desmontado
			}
		}, 150);

		return () => clearTimeout(resizeTimer);
	}, [map]);

	useEffect(() => {
		if (points.length < 2) return;
		try {
			const bounds = L.latLngBounds(points);
			map.fitBounds(bounds, {
				padding: [35, 35],
				maxZoom: 15,
			});
		} catch {
			// Silencioso se o mapa ainda estiver inicializando
		}
	}, [map, points]);

	return null;
}

// Controlador dinâmico de interatividade: MapContainer só lê opções na criação
// No computador: dragging sempre ligado; scrollWheelZoom ativado sob demanda
// No celular: dragging e touchZoom ligados apenas após ativação para não prender a rolagem da página
export function MapInteractionController({
	isInteractive,
}: {
	isInteractive: boolean;
}) {
	const map = useMap();

	useEffect(() => {
		const isTouchDevice =
			typeof window !== "undefined" &&
			((typeof window.matchMedia === "function" &&
				window.matchMedia("(pointer: coarse)").matches) ||
				(window.innerWidth > 0 && window.innerWidth < 768));

		if (!isTouchDevice) {
			// No computador: arrastar sempre ativo
			map.dragging?.enable();
			if (isInteractive) {
				map.scrollWheelZoom?.enable();
			} else {
				map.scrollWheelZoom?.disable();
			}
		} else {
			// No celular: liga apenas após ativação pelo botão "Navegar no Mapa"
			if (isInteractive) {
				map.dragging?.enable();
				map.touchZoom?.enable();
				map.scrollWheelZoom?.enable();
			} else {
				map.dragging?.disable();
				map.touchZoom?.disable();
				map.scrollWheelZoom?.disable();
			}
		}
	}, [map, isInteractive]);

	return null;
}

export default function DeliveryRouteMapInner({
	origin,
	destination,
	route,
	geojson,
	routeCoordinates,
	distanceKm,
	durationMinutes,
	className,
}: DeliveryRouteMapProps) {
	const [isInteractive, setIsInteractive] = useState(false);

	// Extrai e inverte as coordenadas GeoJSON da API ([lon, lat] -> [lat, lon])
	const rawRoute = route ?? geojson;
	const effectiveRoute = useMemo(() => {
		if (rawRoute) {
			const parsed = parseRouteToLatLngs(rawRoute);
			if (parsed.length >= 2) return parsed;
		}

		if (routeCoordinates && routeCoordinates.length >= 2) {
			return routeCoordinates;
		}

		return [];
	}, [rawRoute, routeCoordinates]);

	// Sem rota válida (ex.: frete fixo), não exibe o mapa
	if (effectiveRoute.length < 2) {
		return null;
	}

	const originLat = origin?.latitude ?? origin?.lat ?? effectiveRoute[0]?.[0];
	const originLng = origin?.longitude ?? origin?.lng ?? effectiveRoute[0]?.[1];

	const destLat =
		destination?.latitude ??
		destination?.lat ??
		effectiveRoute[effectiveRoute.length - 1]?.[0];
	const destLng =
		destination?.longitude ??
		destination?.lng ??
		effectiveRoute[effectiveRoute.length - 1]?.[1];

	const originPos: [number, number] = [originLat, originLng];
	const destPos: [number, number] = [destLat, destLng];

	const centerLat = (originPos[0] + destPos[0]) / 2;
	const centerLng = (originPos[1] + destPos[1]) / 2;

	const accessibleText = `Mapa interativo da rota de entrega. Origem: ${origin?.label || "Propriedade rural"}. Destino: ${destination?.label || "Endereço do comprador"}. Distância estimada: ${distanceKm ?? "não informada"} km. Tempo estimado: ${durationMinutes ?? "não informado"} minutos.`;

	return (
		<section
			aria-label="Mapa interativo da rota de entrega traçada"
			className={cn(
				"relative w-full overflow-hidden rounded-2xl sm:rounded-3xl border border-border/70 bg-muted/20 shadow-xs focus:ring-2 focus:ring-primary/40 focus:outline-none",
				className || "h-64 sm:h-72",
			)}
		>
			{/* Descrição em texto para acessibilidade e leitores de tela */}
			<div className="sr-only" aria-live="polite">
				{accessibleText}
			</div>

			<MapContainer
				center={[centerLat, centerLng]}
				zoom={12}
				scrollWheelZoom={false}
				dragging={false}
				touchZoom={false}
				className="h-full w-full z-0"
			>
				<TileLayer
					attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
					url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
				/>

				<MapController points={effectiveRoute} />
				<MapInteractionController isInteractive={isInteractive} />

				{/* Marcador de Origem (Produtor Rural) */}
				<Marker position={originPos} icon={originIcon}>
					<Popup>
						<div className="text-xs font-sans">
							<strong className="block text-emerald-700">Origem:</strong>
							<span>{origin?.label || "Propriedade Rural do Produtor"}</span>
						</div>
					</Popup>
				</Marker>

				{/* Marcador de Destino (Comprador) */}
				<Marker position={destPos} icon={destinationIcon}>
					<Popup>
						<div className="text-xs font-sans">
							<strong className="block text-blue-700">Destino:</strong>
							<span>{destination?.label || "Endereço de Entrega"}</span>
						</div>
					</Popup>
				</Marker>

				{/* Linha da Rota Traçada da API */}
				<Polyline
					positions={effectiveRoute}
					pathOptions={{
						color: "#10b981",
						weight: 4.5,
						opacity: 0.9,
						dashArray: "8, 6",
					}}
				/>
			</MapContainer>

			{/* Botão de alternância de interação para controle e acessibilidade */}
			<button
				type="button"
				onClick={() => setIsInteractive((prev) => !prev)}
				className={cn(
					"absolute bottom-3 left-3 z-1000 inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium shadow-md transition-all backdrop-blur-md min-h-[44px] min-w-[44px]",
					isInteractive
						? "bg-primary text-primary-foreground border border-primary/40"
						: "bg-background/90 text-foreground border border-border/70 hover:bg-background",
				)}
				aria-label={
					isInteractive
						? "Interação com o mapa ativada. Clique para travar mapa e rolar a página"
						: "Clique para interagir e navegar pelo mapa"
				}
			>
				<Hand className="size-4" />
				<span className="hidden sm:inline">
					{isInteractive ? "Mapa Ativo (Navegação)" : "Navegar no Mapa"}
				</span>
			</button>

			{/* Legenda rápida inferior posicionada sem cobrir o botão de navegação */}
			<div className="absolute bottom-3 right-3 z-1000 hidden md:flex items-center gap-3 rounded-lg bg-background/90 px-2.5 py-1.5 text-[11px] font-medium text-muted-foreground backdrop-blur-xs border border-border/50 pointer-events-none">
				<div className="flex items-center gap-1">
					<span className="size-2 rounded-full bg-emerald-500" />
					<span>Origem (Produtor)</span>
				</div>
				<div className="flex items-center gap-1">
					<span className="size-2 rounded-full bg-blue-500" />
					<span>Destino</span>
				</div>
			</div>
		</section>
	);
}

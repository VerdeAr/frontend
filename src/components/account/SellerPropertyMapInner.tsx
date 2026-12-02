import L from "leaflet";
import { Check, Crosshair, Loader2, MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import {
	MapContainer,
	Marker,
	Popup,
	TileLayer,
	useMap,
	useMapEvents,
} from "react-leaflet";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Marcador estilizado da propriedade rural do vendedor
const farmIcon = L.divIcon({
	className: "custom-farm-marker",
	html: `
		<div style="
			background: linear-gradient(135deg, #059669, #10b981);
			width: 38px;
			height: 38px;
			border-radius: 50%;
			border: 2.5px solid #ffffff;
			box-shadow: 0 4px 12px rgba(0, 0, 0, 0.35);
			display: flex;
			align-items: center;
			justify-content: center;
			color: white;
			font-size: 18px;
		">
			🏡
		</div>
	`,
	iconSize: [38, 38],
	iconAnchor: [19, 38],
	popupAnchor: [0, -38],
});

interface LocationClickHandlerProps {
	onLocationSelected: (lat: number, lng: number) => void;
	selectedPos: [number, number] | null;
}

function LocationClickHandler({
	onLocationSelected,
	selectedPos,
}: LocationClickHandlerProps) {
	const map = useMap();

	useMapEvents({
		click(e) {
			onLocationSelected(e.latlng.lat, e.latlng.lng);
		},
	});

	useEffect(() => {
		if (selectedPos) {
			try {
				map.flyTo(selectedPos, Math.max(map.getZoom(), 13), { duration: 1 });
			} catch {
				// Silencioso se mapa ainda montando
			}
		}
	}, [map, selectedPos]);

	return selectedPos ? (
		<Marker position={selectedPos} icon={farmIcon}>
			<Popup>
				<div className="text-xs font-sans">
					<strong className="block text-emerald-700">Sua Propriedade</strong>
					<span>Ponto de partida do cálculo e das entregas</span>
				</div>
			</Popup>
		</Marker>
	) : null;
}

export interface SellerPropertyMapProps {
	latitude?: number | null;
	longitude?: number | null;
	onLocationChange: (lat: number, lng: number) => void;
	className?: string;
	error?: string;
}

export default function SellerPropertyMapInner({
	latitude,
	longitude,
	onLocationChange,
	className,
	error,
}: SellerPropertyMapProps) {
	const [isLocating, setIsLocating] = useState(false);
	const [geoError, setGeoError] = useState<string | null>(null);

	const hasCoords =
		typeof latitude === "number" &&
		!Number.isNaN(latitude) &&
		typeof longitude === "number" &&
		!Number.isNaN(longitude);

	const selectedPos: [number, number] | null = hasCoords
		? [latitude as number, longitude as number]
		: null;

	const defaultCenter: [number, number] = selectedPos || [-23.1818, -50.6475];

	const handleUseMyLocation = () => {
		if (!navigator.geolocation) {
			setGeoError("Seu navegador não suporta geolocalização automática.");
			return;
		}

		setIsLocating(true);
		setGeoError(null);

		navigator.geolocation.getCurrentPosition(
			(pos) => {
				setIsLocating(false);
				onLocationChange(pos.coords.latitude, pos.coords.longitude);
			},
			(err) => {
				setIsLocating(false);
				if (err.code === err.PERMISSION_DENIED) {
					setGeoError(
						"Permissão de localização negada. Clique no mapa para marcar a propriedade.",
					);
				} else {
					setGeoError(
						"Não foi possível obter a localização atual. Clique no mapa para marcar.",
					);
				}
			},
			{ enableHighAccuracy: true, timeout: 10000 },
		);
	};

	return (
		<div className={cn("flex flex-col gap-2.5 w-full", className)}>
			<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
				<div className="flex items-center gap-2">
					<MapPin className="size-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
					<label
						htmlFor="seller-map-container"
						className="text-xs sm:text-sm font-semibold text-foreground"
					>
						Localização da Propriedade Rural
					</label>
				</div>

				<Button
					type="button"
					variant="outline"
					size="sm"
					onClick={handleUseMyLocation}
					disabled={isLocating}
					className="h-9 px-3 text-xs font-semibold gap-1.5 border-border/80 hover:bg-muted self-start sm:self-auto min-h-[44px]"
				>
					{isLocating ? (
						<Loader2 className="size-3.5 animate-spin text-primary" />
					) : (
						<Crosshair className="size-3.5 text-primary" />
					)}
					<span>
						{isLocating ? "Obtendo localização..." : "Usar minha localização"}
					</span>
				</Button>
			</div>

			<p className="text-[11px] text-muted-foreground leading-relaxed">
				Clique no mapa para marcar o ponto de onde as entregas partem ou clique
				em "Usar minha localização". Não é necessário digitar coordenadas.
			</p>

			{/* Container do Mapa Leaflet */}
			<section
				id="seller-map-container"
				aria-label="Mapa interativo para seleção do ponto da propriedade rural"
				className={cn(
					"relative w-full h-64 sm:h-72 rounded-2xl sm:rounded-3xl border overflow-hidden bg-muted/20 shadow-xs transition-colors",
					error
						? "border-destructive ring-1 ring-destructive/40"
						: "border-border/70",
				)}
			>
				<MapContainer
					center={defaultCenter}
					zoom={selectedPos ? 13 : 11}
					scrollWheelZoom={false}
					className="size-full z-0"
				>
					<TileLayer
						attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
						url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
					/>
					<LocationClickHandler
						onLocationSelected={onLocationChange}
						selectedPos={selectedPos}
					/>
				</MapContainer>

				{/* Tag Informativa de Confirmação */}
				{selectedPos && (
					<div className="absolute top-3 right-3 z-1000 flex items-center gap-1.5 rounded-xl bg-background/90 px-3 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300 shadow-md backdrop-blur-md border border-emerald-500/30">
						<Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
						<span>Propriedade marcada no mapa</span>
					</div>
				)}
			</section>

			{/* Feedback de erro de geolocalização ou de validação */}
			{geoError && (
				<p className="text-xs text-amber-600 dark:text-amber-400 leading-tight">
					{geoError}
				</p>
			)}

			{error && (
				<p className="text-xs font-medium text-destructive leading-tight">
					{error}
				</p>
			)}
		</div>
	);
}

import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Calendar, MapPin, ShoppingBag, Store } from "lucide-react";
import type { ReactNode } from "react";
import { StarRatingDisplay } from "@/components/reviews";
import { cn } from "@/lib/utils";
import type { ProducerLocation, ProducerRatingStats } from "@/types";

export interface ProducerHeroProps {
	farmName?: string | null;
	producerName: string;
	location?: ProducerLocation | null;
	memberSince?: string | null;
	rating: ProducerRatingStats;
	totalSales?: number;
	actions?: ReactNode;
	className?: string;
}

function formatProducerLocation(
	location?: ProducerLocation | null,
): string | null {
	if (!location) return null;

	const neighborhood = location.neighborhood?.trim() || null;
	const city = location.city?.trim() || null;
	const state = location.state?.trim() || null;

	const cityWithState =
		city && state ? `${city} - ${state}` : city || state || null;

	if (neighborhood && cityWithState) {
		return `${neighborhood}, ${cityWithState}`;
	}

	return neighborhood || cityWithState;
}

function formatMemberSince(dateString?: string | null): string | null {
	if (!dateString) return null;
	const parsed = new Date(dateString);
	if (Number.isNaN(parsed.getTime())) return null;
	return format(parsed, "MMMM 'de' yyyy", { locale: ptBR });
}

export function ProducerHero({
	farmName,
	producerName,
	location,
	memberSince,
	rating,
	totalSales = 0,
	actions,
	className,
}: ProducerHeroProps) {
	const displayFarmName = farmName?.trim() || "Propriedade Agroecológica";
	const formattedLocation = formatProducerLocation(location);
	const formattedMemberSince = formatMemberSince(memberSince);

	return (
		<section
			aria-label="Informações do produtor"
			className={cn(
				"flex w-full flex-col gap-5 rounded-3xl border border-border/60 bg-card p-5 shadow-xs sm:p-8",
				className,
			)}
		>
			<div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
				<div className="flex items-start gap-4 min-w-0">
					<div className="flex size-14 shrink-0 items-center justify-center rounded-2xl border border-emerald-500/20 bg-emerald-500/15 text-emerald-600 shadow-xs sm:size-16 dark:text-emerald-400">
						<Store className="size-7 sm:size-8" aria-hidden="true" />
					</div>

					<div className="flex min-w-0 flex-1 flex-col gap-1.5">
						<h1 className="text-xl font-extrabold tracking-tight text-foreground sm:text-3xl wrap-break-word">
							{displayFarmName}
						</h1>

						<p className="text-sm text-muted-foreground">
							Produtor responsável:{" "}
							<span className="font-medium text-foreground">
								{producerName}
							</span>
						</p>

						<div className="mt-0.5 flex items-center">
							<StarRatingDisplay
								rating={rating.count > 0 ? rating.average : null}
								reviewCount={rating.count}
								size="md"
							/>
						</div>
					</div>
				</div>

				{actions && (
					<div className="w-full shrink-0 lg:w-auto lg:self-center">
						{actions}
					</div>
				)}
			</div>

			<div className="flex flex-wrap items-center gap-2.5 border-t border-border/50 pt-4 text-xs sm:text-sm text-muted-foreground">
				{formattedLocation && (
					<span className="inline-flex items-center gap-1.5 rounded-xl border border-border/50 bg-muted/40 px-3 py-1.5">
						<MapPin
							className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400"
							aria-hidden="true"
						/>
						<span>{formattedLocation}</span>
					</span>
				)}

				{formattedMemberSince && (
					<span className="inline-flex items-center gap-1.5 rounded-xl border border-border/50 bg-muted/40 px-3 py-1.5">
						<Calendar
							className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400"
							aria-hidden="true"
						/>
						<span>Produtor desde {formattedMemberSince}</span>
					</span>
				)}

				{totalSales > 0 && (
					<span className="inline-flex items-center gap-1.5 rounded-xl border border-border/50 bg-muted/40 px-3 py-1.5">
						<ShoppingBag
							className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400"
							aria-hidden="true"
						/>
						<span>
							{totalSales}{" "}
							{totalSales === 1 ? "venda concluída" : "vendas concluídas"}
						</span>
					</span>
				)}
			</div>
		</section>
	);
}

import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { MessageSquareText, Star } from "lucide-react";
import { EmptyState } from "@/components/common";
import { StarRatingDisplay } from "@/components/reviews";
import { cn } from "@/lib/utils";
import type { FormattedReviewItem, ProducerRatingStats } from "@/types";

export interface ProducerReviewsSectionProps {
	reviews: FormattedReviewItem[];
	rating: ProducerRatingStats;
	className?: string;
}

function formatReviewDate(dateString: string): string {
	const parsed = new Date(dateString);
	if (Number.isNaN(parsed.getTime())) return "";
	return format(parsed, "dd 'de' MMM 'de' yyyy", { locale: ptBR });
}

export function ProducerReviewsSection({
	reviews,
	rating,
	className,
}: ProducerReviewsSectionProps) {
	return (
		<section
			aria-label="Avaliações do produtor"
			className={cn("flex w-full flex-col gap-5", className)}
		>
			<div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
				<div className="flex items-center gap-2.5">
					<div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
						<Star className="size-5" aria-hidden="true" />
					</div>
					<div>
						<h2 className="text-lg font-bold tracking-tight text-foreground sm:text-xl">
							Avaliações de Clientes
						</h2>
						<p className="text-xs text-muted-foreground sm:text-sm">
							Experiências compartilhadas por quem já comprou deste produtor.
						</p>
					</div>
				</div>

				<div className="self-start sm:self-auto">
					<StarRatingDisplay
						rating={rating.count > 0 ? rating.average : null}
						reviewCount={rating.count}
						size="sm"
					/>
				</div>
			</div>

			{reviews.length === 0 ? (
				<EmptyState
					variant="dashed"
					icon={<MessageSquareText className="size-8" />}
					title="Ainda sem avaliações"
					message="Este produtor ainda não recebeu depoimentos de clientes."
				/>
			) : (
				<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
					{reviews.map((review) => {
						const customerName = review.customer?.name?.trim() || "Cliente";
						const initial = customerName.charAt(0).toUpperCase();
						const dateLabel = formatReviewDate(review.created_at);
						const trimmedComment = review.comment?.trim();

						return (
							<article
								key={review.id}
								className="flex flex-col gap-3 rounded-2xl border border-border/60 bg-card p-4 shadow-xs sm:p-5"
							>
								<div className="flex items-start justify-between gap-3">
									<div className="flex min-w-0 items-center gap-3">
										<div
											aria-hidden="true"
											className="flex size-10 shrink-0 items-center justify-center rounded-full border border-emerald-500/20 bg-emerald-500/10 text-sm font-bold text-emerald-700 dark:text-emerald-300 select-none"
										>
											{initial}
										</div>
										<div className="min-w-0">
											<p className="truncate text-sm font-semibold text-foreground">
												{customerName}
											</p>
											{dateLabel && (
												<p className="text-xs text-muted-foreground">
													{dateLabel}
												</p>
											)}
										</div>
									</div>

									<StarRatingDisplay
										rating={review.rating}
										showCount={false}
										size="sm"
										className="shrink-0"
									/>
								</div>

								{trimmedComment && (
									<p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
										{trimmedComment}
									</p>
								)}
							</article>
						);
					})}
				</div>
			)}
		</section>
	);
}

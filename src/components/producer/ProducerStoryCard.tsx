import { Sprout } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ProducerStoryCardProps {
	description?: string | null;
	className?: string;
}

const DEFAULT_STORY_TEXT =
	"Produtor rural familiar comprometido com o cultivo sustentável, respeito à terra e oferta de alimentos frescos e saudáveis para a comunidade local.";

export function ProducerStoryCard({
	description,
	className,
}: ProducerStoryCardProps) {
	const trimmedDescription = description?.trim();

	return (
		<section
			aria-label="História da propriedade"
			className={cn(
				"flex w-full flex-col gap-3 rounded-2xl border border-border/60 bg-card/70 p-5 shadow-xs sm:rounded-3xl sm:p-6",
				className,
			)}
		>
			<div className="flex items-center gap-2.5">
				<div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
					<Sprout className="size-5" aria-hidden="true" />
				</div>
				<h2 className="text-base font-bold text-foreground sm:text-lg">
					História e Práticas da Propriedade
				</h2>
			</div>

			<p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
				{trimmedDescription || DEFAULT_STORY_TEXT}
			</p>
		</section>
	);
}

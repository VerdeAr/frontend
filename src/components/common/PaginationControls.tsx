import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface PaginationControlsProps {
	currentPage: number;
	totalPages: number;
	totalItems?: number;
	itemLabel?: string;
	disabled?: boolean;
	isLoading?: boolean;
	onPageChange: (page: number) => void;
	ariaLabel?: string;
	className?: string;
}

export function PaginationControls({
	currentPage,
	totalPages,
	totalItems,
	itemLabel = "itens",
	disabled = false,
	isLoading = false,
	onPageChange,
	ariaLabel = "Paginação",
	className,
}: PaginationControlsProps) {
	if (totalPages <= 1) {
		return null;
	}

	const isControlsDisabled = disabled || isLoading;
	const isFirstPage = currentPage <= 1;
	const isLastPage = currentPage >= totalPages;

	const handlePrevious = () => {
		if (!isControlsDisabled && !isFirstPage) {
			onPageChange(currentPage - 1);
		}
	};

	const handleNext = () => {
		if (!isControlsDisabled && !isLastPage) {
			onPageChange(currentPage + 1);
		}
	};

	return (
		<nav
			aria-label={ariaLabel}
			aria-busy={isLoading || undefined}
			className={cn(
				"mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-border/60 pt-6",
				isLoading && "opacity-60",
				className,
			)}
		>
			<p className="text-xs sm:text-sm text-muted-foreground order-2 sm:order-1">
				Página{" "}
				<span className="font-semibold text-foreground">{currentPage}</span> de{" "}
				<span className="font-semibold text-foreground">{totalPages}</span>
				{typeof totalItems === "number" && (
					<>
						{" "}
						<span className="hidden sm:inline">
							({totalItems} {itemLabel} no total)
						</span>
					</>
				)}
			</p>

			<div className="flex items-center gap-2 order-1 sm:order-2 w-full sm:w-auto justify-between sm:justify-end">
				<Button
					type="button"
					variant="outline"
					disabled={isControlsDisabled || isFirstPage}
					onClick={handlePrevious}
					className="h-11 rounded-2xl px-4 text-xs sm:text-sm font-medium gap-1.5 flex-1 sm:flex-initial"
				>
					<ChevronLeft className="size-4" />
					<span>Anterior</span>
				</Button>

				<Button
					type="button"
					variant="outline"
					disabled={isControlsDisabled || isLastPage}
					onClick={handleNext}
					className="h-11 rounded-2xl px-4 text-xs sm:text-sm font-medium gap-1.5 flex-1 sm:flex-initial"
				>
					<span>Próxima</span>
					<ChevronRight className="size-4" />
				</Button>
			</div>
		</nav>
	);
}

import { Loader2, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface ProducerContactActionsProps {
	isOwnProfile?: boolean;
	onContact: () => void;
	isLoading?: boolean;
	error?: string | null;
	className?: string;
}

export function ProducerContactActions({
	isOwnProfile = false,
	onContact,
	isLoading = false,
	error,
	className,
}: ProducerContactActionsProps) {
	if (isOwnProfile) {
		return null;
	}

	return (
		<div className={cn("flex w-full flex-col gap-1.5 sm:w-auto", className)}>
			<Button
				type="button"
				onClick={onContact}
				disabled={isLoading}
				className="h-11 w-full rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white shadow-xs hover:bg-emerald-700 gap-2 sm:w-auto"
			>
				{isLoading ? (
					<Loader2 className="size-4 animate-spin" aria-hidden="true" />
				) : (
					<MessageCircle className="size-4" aria-hidden="true" />
				)}
				<span>
					{isLoading ? "Abrindo conversa..." : "Conversar com o produtor"}
				</span>
			</Button>

			{error && (
				<p role="alert" className="text-xs text-destructive">
					{error}
				</p>
			)}
		</div>
	);
}

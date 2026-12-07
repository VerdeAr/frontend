import { Lock } from "lucide-react";
import {
	getFinalStatusNotice,
	getSaleStatusTone,
	type SaleStatusAudience,
} from "@/lib/sale-status";
import { cn } from "@/lib/utils";
import type { SaleStatus } from "@/types";

export interface FinalStatusNoticeProps {
	status: SaleStatus;
	/** Quem está vendo: muda o texto do aviso. */
	audience?: SaleStatusAudience;
	className?: string;
}

/**
 * Aviso de que o pedido concluído ou cancelado não pode mais ser alterado (RF-52, VER-119).
 * Não renderiza nada quando o status ainda pode mudar.
 */
export function FinalStatusNotice({
	status,
	audience = "seller",
	className,
}: FinalStatusNoticeProps) {
	const notice = getFinalStatusNotice(status, audience);
	if (!notice) {
		return null;
	}

	const isSuccess = getSaleStatusTone(status) === "success";

	return (
		<p
			role="status"
			className={cn(
				"flex items-start gap-2 rounded-xl border p-3 text-xs sm:text-sm",
				isSuccess
					? "border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200"
					: "border-destructive/30 bg-destructive/10 text-destructive",
				className,
			)}
		>
			<Lock className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
			<span>
				<strong className="font-semibold">{notice.title}</strong>{" "}
				{notice.message}
			</span>
		</p>
	);
}

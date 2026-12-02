import type { VariantProps } from "class-variance-authority";
import { isValidElement, type ReactNode } from "react";
import { Link } from "react-router";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface EmptyStateAction {
	label: string;
	onClick?: () => void;
	to?: string;
	icon?: ReactNode;
	variant?: VariantProps<typeof buttonVariants>["variant"];
}

export interface EmptyStateProps {
	icon: ReactNode;
	title: string;
	message?: ReactNode;
	action?: EmptyStateAction | ReactNode;
	secondaryAction?: EmptyStateAction | ReactNode;
	variant?: "default" | "dashed";
	children?: ReactNode;
	className?: string;
}

function isEmptyStateAction(
	value: EmptyStateAction | ReactNode,
): value is EmptyStateAction {
	return (
		typeof value === "object" &&
		value !== null &&
		!isValidElement(value) &&
		"label" in value
	);
}

function renderAction(
	action: EmptyStateAction | ReactNode,
	defaultVariant: VariantProps<typeof buttonVariants>["variant"],
) {
	if (!action) {
		return null;
	}

	if (!isEmptyStateAction(action)) {
		return action;
	}

	const variant = action.variant ?? defaultVariant;
	const actionClasses =
		"h-11 w-full sm:w-auto rounded-xl px-6 gap-2 text-sm font-semibold shadow-xs";

	if (action.to) {
		return (
			<Link
				to={action.to}
				onClick={action.onClick}
				className={cn(buttonVariants({ variant }), actionClasses)}
			>
				<span>{action.label}</span>
				{action.icon}
			</Link>
		);
	}

	return (
		<Button
			type="button"
			variant={variant}
			onClick={action.onClick}
			className={actionClasses}
		>
			{action.icon}
			<span>{action.label}</span>
		</Button>
	);
}

export function EmptyState({
	icon,
	title,
	message,
	action,
	secondaryAction,
	variant = "default",
	children,
	className,
}: EmptyStateProps) {
	const hasActions = Boolean(action || secondaryAction);

	return (
		<div
			className={cn(
				"flex w-full flex-col items-center justify-center text-center px-4",
				variant === "dashed"
					? "rounded-3xl border border-dashed border-border/80 bg-muted/20 py-12 sm:p-12"
					: "py-14 sm:py-16",
				className,
			)}
		>
			<div className="mb-4 flex size-16 items-center justify-center rounded-2xl border border-emerald-500/20 bg-emerald-500/10 text-primary shadow-xs">
				{icon}
			</div>

			<h2 className="mb-2 text-lg sm:text-xl font-bold tracking-tight text-foreground">
				{title}
			</h2>

			{message && (
				<p className="max-w-md text-sm text-muted-foreground">{message}</p>
			)}

			{children && <div className="mt-4 w-full max-w-md">{children}</div>}

			{hasActions && (
				<div className="mt-6 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
					{renderAction(action, "default")}
					{renderAction(secondaryAction, "outline")}
				</div>
			)}
		</div>
	);
}

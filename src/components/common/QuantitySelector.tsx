import { Minus, Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface QuantitySelectorProps {
	value: number;
	min?: number;
	max?: number;
	disabled?: boolean;
	itemLabel?: string;
	unitSymbol?: string | null;
	debounceMs?: number;
	onChange: (nextValue: number) => void;
	className?: string;
}

export function QuantitySelector({
	value,
	min = 1,
	max,
	disabled = false,
	itemLabel,
	unitSymbol,
	debounceMs = 300,
	onChange,
	className,
}: QuantitySelectorProps) {
	const [displayValue, setDisplayValue] = useState<number>(value);
	const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
	const onChangeRef = useRef(onChange);
	const committedValueRef = useRef(value);

	useEffect(() => {
		onChangeRef.current = onChange;
	}, [onChange]);

	// Keep internal display value synchronized when external value changes
	useEffect(() => {
		if (timerRef.current !== null) {
			clearTimeout(timerRef.current);
			timerRef.current = null;
		}
		committedValueRef.current = value;
		setDisplayValue(value);
	}, [value]);

	// Clear any pending debounced update on unmount
	useEffect(() => {
		return () => {
			if (timerRef.current !== null) {
				clearTimeout(timerRef.current);
			}
		};
	}, []);

	const effectiveValue = debounceMs <= 0 ? value : displayValue;
	const isMin = effectiveValue <= min;
	const isMax = max !== undefined && effectiveValue >= max;

	const commitChange = (nextValue: number) => {
		if (timerRef.current !== null) {
			clearTimeout(timerRef.current);
			timerRef.current = null;
		}

		if (debounceMs <= 0) {
			committedValueRef.current = nextValue;
			onChangeRef.current(nextValue);
			return;
		}

		setDisplayValue(nextValue);

		// Skip callback if user returned to the already committed value within the debounce window
		if (nextValue === committedValueRef.current) {
			return;
		}

		timerRef.current = setTimeout(() => {
			timerRef.current = null;
			committedValueRef.current = nextValue;
			onChangeRef.current(nextValue);
		}, debounceMs);
	};

	const clamp = (candidate: number): number => {
		const upperBounded =
			max !== undefined ? Math.min(max, candidate) : candidate;
		return Math.max(min, upperBounded);
	};

	const handleDecrement = () => {
		if (disabled || isMin) return;
		const nextValue = clamp(effectiveValue - 1);
		if (nextValue !== effectiveValue) {
			commitChange(nextValue);
		}
	};

	const handleIncrement = () => {
		if (disabled || isMax) return;
		const nextValue = clamp(effectiveValue + 1);
		if (nextValue !== effectiveValue) {
			commitChange(nextValue);
		}
	};

	const decrementLabel = itemLabel
		? `Diminuir quantidade de ${itemLabel}`
		: "Diminuir quantidade";
	const incrementLabel = itemLabel
		? `Aumentar quantidade de ${itemLabel}`
		: "Aumentar quantidade";

	return (
		<div
			className={cn(
				"flex items-center rounded-xl border border-input bg-background shadow-2xs",
				className,
			)}
		>
			<button
				type="button"
				onClick={handleDecrement}
				disabled={disabled || isMin}
				className="flex h-11 w-11 items-center justify-center rounded-l-xl text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
				aria-label={decrementLabel}
			>
				<Minus className="size-4" />
			</button>

			<div className="flex min-w-9 items-center justify-center px-1 font-semibold text-sm sm:text-base text-foreground select-none">
				<span>{effectiveValue}</span>
				{unitSymbol && (
					<span className="ml-1 text-[11px] font-normal text-muted-foreground">
						{unitSymbol}
					</span>
				)}
			</div>

			<button
				type="button"
				onClick={handleIncrement}
				disabled={disabled || isMax}
				className="flex h-11 w-11 items-center justify-center rounded-r-xl text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
				aria-label={incrementLabel}
			>
				<Plus className="size-4" />
			</button>
		</div>
	);
}

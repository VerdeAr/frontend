import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { QuantitySelector } from "./QuantitySelector";

describe("QuantitySelector", () => {
	afterEach(() => {
		vi.useRealTimers();
	});

	it("disables decrement at min and increment at max", () => {
		const { rerender } = render(
			<QuantitySelector value={1} min={1} max={5} onChange={vi.fn()} />,
		);

		expect(
			screen.getByRole("button", { name: "Diminuir quantidade" }),
		).toBeDisabled();
		expect(
			screen.getByRole("button", { name: "Aumentar quantidade" }),
		).toBeEnabled();

		rerender(<QuantitySelector value={5} min={1} max={5} onChange={vi.fn()} />);

		expect(
			screen.getByRole("button", { name: "Diminuir quantidade" }),
		).toBeEnabled();
		expect(
			screen.getByRole("button", { name: "Aumentar quantidade" }),
		).toBeDisabled();
	});

	it("debounces rapid clicks into a single onChange call with the final value", () => {
		vi.useFakeTimers();
		const onChange = vi.fn();

		render(
			<QuantitySelector
				value={1}
				min={1}
				max={10}
				debounceMs={300}
				onChange={onChange}
			/>,
		);

		const incrementButton = screen.getByRole("button", {
			name: "Aumentar quantidade",
		});

		fireEvent.click(incrementButton);
		fireEvent.click(incrementButton);
		fireEvent.click(incrementButton);

		expect(screen.getByText("4")).toBeInTheDocument();
		expect(onChange).not.toHaveBeenCalled();

		act(() => {
			vi.advanceTimersByTime(299);
		});
		expect(onChange).not.toHaveBeenCalled();

		act(() => {
			vi.advanceTimersByTime(1);
		});
		expect(onChange).toHaveBeenCalledTimes(1);
		expect(onChange).toHaveBeenCalledWith(4);
	});

	it("does not fire onChange when returning to original value within debounce window", () => {
		vi.useFakeTimers();
		const onChange = vi.fn();

		render(
			<QuantitySelector
				value={2}
				min={1}
				max={5}
				debounceMs={300}
				onChange={onChange}
			/>,
		);

		fireEvent.click(
			screen.getByRole("button", { name: "Aumentar quantidade" }),
		);
		fireEvent.click(
			screen.getByRole("button", { name: "Diminuir quantidade" }),
		);

		act(() => {
			vi.advanceTimersByTime(400);
		});

		expect(screen.getByText("2")).toBeInTheDocument();
		expect(onChange).not.toHaveBeenCalled();
	});

	it("rolls back displayed value and allows retry when async onChange rejects", async () => {
		vi.useFakeTimers();
		const onChange = vi
			.fn<(nextValue: number) => Promise<void>>()
			.mockRejectedValueOnce(new Error("Estoque insuficiente"))
			.mockResolvedValueOnce(undefined);

		render(
			<QuantitySelector
				value={1}
				min={1}
				max={5}
				debounceMs={300}
				onChange={onChange}
			/>,
		);

		const incrementButton = screen.getByRole("button", {
			name: "Aumentar quantidade",
		});

		// First attempt: optimistic value becomes 2, then API rejects -> rolls back to 1
		fireEvent.click(incrementButton);
		expect(screen.getByText("2")).toBeInTheDocument();

		await act(async () => {
			vi.advanceTimersByTime(300);
			await Promise.resolve();
		});

		expect(onChange).toHaveBeenCalledTimes(1);
		expect(onChange).toHaveBeenLastCalledWith(2);
		expect(screen.getByText("1")).toBeInTheDocument();

		// Second attempt after rollback: clicking '+' again should fire onChange(2)
		fireEvent.click(incrementButton);
		expect(screen.getByText("2")).toBeInTheDocument();

		await act(async () => {
			vi.advanceTimersByTime(300);
			await Promise.resolve();
		});

		expect(onChange).toHaveBeenCalledTimes(2);
		expect(onChange).toHaveBeenLastCalledWith(2);
	});

	it("emits synchronously when debounceMs is 0", () => {
		const onChange = vi.fn();

		render(
			<QuantitySelector
				value={2}
				min={1}
				max={5}
				debounceMs={0}
				onChange={onChange}
			/>,
		);

		fireEvent.click(
			screen.getByRole("button", { name: "Aumentar quantidade" }),
		);
		expect(onChange).toHaveBeenCalledWith(3);
	});

	it("renders itemLabel in aria-labels, optional unitSymbol, and respects disabled", () => {
		render(
			<QuantitySelector
				value={3}
				max={10}
				itemLabel="Tomate Orgânico"
				unitSymbol="kg"
				disabled
				onChange={vi.fn()}
			/>,
		);

		expect(screen.getByText("3")).toBeInTheDocument();
		expect(screen.getByText("kg")).toBeInTheDocument();
		expect(
			screen.getByRole("button", {
				name: "Diminuir quantidade de Tomate Orgânico",
			}),
		).toBeDisabled();
		expect(
			screen.getByRole("button", {
				name: "Aumentar quantidade de Tomate Orgânico",
			}),
		).toBeDisabled();
	});

	it("syncs displayed value when external value prop updates", () => {
		const { rerender } = render(
			<QuantitySelector value={2} max={10} onChange={vi.fn()} />,
		);

		expect(screen.getByText("2")).toBeInTheDocument();

		rerender(<QuantitySelector value={7} max={10} onChange={vi.fn()} />);

		expect(screen.getByText("7")).toBeInTheDocument();
	});
});

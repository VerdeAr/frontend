import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { CartItemWithProduct } from "@/types";
import { CartItemRow } from "./CartItemRow";

const mockItem: CartItemWithProduct = {
	id: "item-1",
	cart_id: "cart-1",
	product_id: "prod-1",
	quantity: 1,
	price: 12.5,
	total: 12.5,
	product: {
		id: "prod-1",
		name: "Tomate Orgânico",
		price: 12.5,
		stock: 5,
		is_active: true,
		seller_id: "seller-1",
	},
};

describe("CartItemRow", () => {
	afterEach(() => {
		vi.useRealTimers();
	});

	it("still calls onUpdateQuantity if isUpdating becomes true before debounce finishes", async () => {
		vi.useFakeTimers();
		const onUpdateQuantity = vi
			.fn<(itemId: string, quantity: number) => Promise<void>>()
			.mockResolvedValue(undefined);

		const { rerender } = render(
			<CartItemRow
				item={mockItem}
				onUpdateQuantity={onUpdateQuantity}
				onRemoveItem={vi.fn()}
				isUpdating={false}
			/>,
		);

		fireEvent.click(
			screen.getByRole("button", {
				name: "Aumentar quantidade de Tomate Orgânico",
			}),
		);
		expect(screen.getByText("2")).toBeInTheDocument();

		// Another item starts updating globally while this item's debounce timer is pending
		rerender(
			<CartItemRow
				item={mockItem}
				onUpdateQuantity={onUpdateQuantity}
				onRemoveItem={vi.fn()}
				isUpdating={true}
			/>,
		);

		await act(async () => {
			vi.advanceTimersByTime(300);
			await Promise.resolve();
		});

		expect(onUpdateQuantity).toHaveBeenCalledTimes(1);
		expect(onUpdateQuantity).toHaveBeenCalledWith("item-1", 2);
	});

	it("rolls back displayed quantity when onUpdateQuantity rejects", async () => {
		vi.useFakeTimers();
		const onUpdateQuantity = vi
			.fn<(itemId: string, quantity: number) => Promise<void>>()
			.mockRejectedValue(new Error("Estoque insuficiente"));

		render(
			<CartItemRow
				item={mockItem}
				onUpdateQuantity={onUpdateQuantity}
				onRemoveItem={vi.fn()}
				isUpdating={false}
			/>,
		);

		fireEvent.click(
			screen.getByRole("button", {
				name: "Aumentar quantidade de Tomate Orgânico",
			}),
		);
		expect(screen.getByText("2")).toBeInTheDocument();

		await act(async () => {
			vi.advanceTimersByTime(300);
			await Promise.resolve();
		});

		expect(onUpdateQuantity).toHaveBeenCalledWith("item-1", 2);
		expect(screen.getByText("1")).toBeInTheDocument();
	});
});

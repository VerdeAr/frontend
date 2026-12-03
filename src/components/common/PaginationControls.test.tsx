import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { PaginationControls } from "./PaginationControls";

describe("PaginationControls", () => {
	it("renders nothing when totalPages is 1 or less", () => {
		const { container, rerender } = render(
			<PaginationControls
				currentPage={1}
				totalPages={1}
				onPageChange={vi.fn()}
			/>,
		);

		expect(container).toBeEmptyDOMElement();

		rerender(
			<PaginationControls
				currentPage={1}
				totalPages={0}
				onPageChange={vi.fn()}
			/>,
		);
		expect(container).toBeEmptyDOMElement();
	});

	it("renders current page, total pages, and optional total items label", () => {
		render(
			<PaginationControls
				currentPage={2}
				totalPages={5}
				totalItems={42}
				itemLabel="produtos"
				onPageChange={vi.fn()}
			/>,
		);

		expect(screen.getByRole("navigation", { name: "Paginação" })).toBeVisible();
		expect(screen.getByText(/42 produtos no total/)).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Anterior" })).toBeEnabled();
		expect(screen.getByRole("button", { name: "Próxima" })).toBeEnabled();
	});

	it("disables Anterior on first page and Próxima on last page", () => {
		const { rerender } = render(
			<PaginationControls
				currentPage={1}
				totalPages={3}
				onPageChange={vi.fn()}
			/>,
		);

		expect(screen.getByRole("button", { name: "Anterior" })).toBeDisabled();
		expect(screen.getByRole("button", { name: "Próxima" })).toBeEnabled();

		rerender(
			<PaginationControls
				currentPage={3}
				totalPages={3}
				onPageChange={vi.fn()}
			/>,
		);

		expect(screen.getByRole("button", { name: "Anterior" })).toBeEnabled();
		expect(screen.getByRole("button", { name: "Próxima" })).toBeDisabled();
	});

	it("calls onPageChange with previous and next page numbers", async () => {
		const user = userEvent.setup();
		const onPageChange = vi.fn();

		render(
			<PaginationControls
				currentPage={2}
				totalPages={4}
				onPageChange={onPageChange}
			/>,
		);

		await user.click(screen.getByRole("button", { name: "Anterior" }));
		expect(onPageChange).toHaveBeenLastCalledWith(1);

		await user.click(screen.getByRole("button", { name: "Próxima" }));
		expect(onPageChange).toHaveBeenLastCalledWith(3);
	});

	it("stays mounted with aria-busy and disabled controls while loading", () => {
		const onPageChange = vi.fn();

		render(
			<PaginationControls
				currentPage={2}
				totalPages={4}
				isLoading
				onPageChange={onPageChange}
			/>,
		);

		const nav = screen.getByRole("navigation", { name: "Paginação" });
		expect(nav).toHaveAttribute("aria-busy", "true");
		expect(screen.getByRole("button", { name: "Anterior" })).toBeDisabled();
		expect(screen.getByRole("button", { name: "Próxima" })).toBeDisabled();
	});

	it("disables both buttons when disabled prop is true", () => {
		render(
			<PaginationControls
				currentPage={2}
				totalPages={4}
				disabled
				onPageChange={vi.fn()}
			/>,
		);

		expect(screen.getByRole("button", { name: "Anterior" })).toBeDisabled();
		expect(screen.getByRole("button", { name: "Próxima" })).toBeDisabled();
	});
});

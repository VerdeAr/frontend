import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ShoppingCart } from "lucide-react";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { EmptyState } from "./EmptyState";

describe("EmptyState", () => {
	it("renders icon, title, message, and children", () => {
		render(
			<EmptyState
				icon={<ShoppingCart data-testid="empty-icon" className="size-8" />}
				title="Sua sacola está vazia"
				message="Adicione produtos frescos para continuar."
			>
				<p>Conteúdo adicional</p>
			</EmptyState>,
		);

		expect(screen.getByTestId("empty-icon")).toBeInTheDocument();
		expect(
			screen.getByRole("heading", { name: "Sua sacola está vazia" }),
		).toBeInTheDocument();
		expect(
			screen.getByText("Adicione produtos frescos para continuar."),
		).toBeInTheDocument();
		expect(screen.getByText("Conteúdo adicional")).toBeInTheDocument();
	});

	it("applies dashed variant styling when variant is dashed", () => {
		const { container } = render(
			<EmptyState
				icon={<ShoppingCart className="size-8" />}
				title="Nenhum resultado"
				variant="dashed"
			/>,
		);

		expect(container.firstElementChild?.className).toContain("border-dashed");
	});

	it("renders primary button action and secondary link action", async () => {
		const user = userEvent.setup();
		const handleReset = vi.fn();

		render(
			<MemoryRouter>
				<EmptyState
					icon={<ShoppingCart className="size-8" />}
					title="Sem produtos encontrados"
					action={{ label: "Limpar filtros", onClick: handleReset }}
					secondaryAction={{ label: "Voltar à vitrine", to: "/#produtos" }}
				/>
			</MemoryRouter>,
		);

		await user.click(screen.getByRole("button", { name: "Limpar filtros" }));
		expect(handleReset).toHaveBeenCalledTimes(1);

		const link = screen.getByRole("link", { name: "Voltar à vitrine" });
		expect(link).toHaveAttribute("href", "/#produtos");
	});

	it("renders custom ReactNode actions", () => {
		render(
			<EmptyState
				icon={<ShoppingCart className="size-8" />}
				title="Histórico vazio"
				action={<span data-testid="custom-action">Ação customizada</span>}
			/>,
		);

		expect(screen.getByTestId("custom-action")).toBeInTheDocument();
	});
});

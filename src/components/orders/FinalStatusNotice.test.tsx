import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FinalStatusNotice } from "./FinalStatusNotice";

describe("FinalStatusNotice", () => {
	it("avisa o vendedor de que o pedido concluído não pode ser alterado", () => {
		render(<FinalStatusNotice status="FINALIZADA" />);

		const aviso = screen.getByRole("status");
		expect(aviso).toHaveTextContent("Pedido concluído.");
		expect(aviso).toHaveTextContent(
			"Pedidos concluídos não podem ser cancelados nem ter o status alterado.",
		);
	});

	it("usa o texto do cliente em pedido cancelado", () => {
		render(<FinalStatusNotice status="CANCELADA" audience="customer" />);

		expect(screen.getByRole("status")).toHaveTextContent(
			"Este pedido foi cancelado e não pode mais ser alterado.",
		);
	});

	it("não aparece enquanto o pedido ainda pode mudar", () => {
		const { container } = render(<FinalStatusNotice status="EM_PREPARACAO" />);
		expect(container).toBeEmptyDOMElement();
	});
});

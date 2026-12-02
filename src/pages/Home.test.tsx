import { render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it } from "vitest";
import type { HomeLoaderData } from "@/router/loaders";
import { criarProduto } from "@/test/fixtures";
import Home from "./Home";

function renderizarHome(rotaInicial: string, totalPages = 3) {
	const dadosLoader: HomeLoaderData = {
		categories: [],
		products: [criarProduto()],
		totalProducts: 25,
		totalPages,
		error: null,
	};

	const router = createMemoryRouter(
		[
			{
				path: "/",
				loader: () => dadosLoader,
				element: <Home />,
			},
		],
		{ initialEntries: [rotaInicial] },
	);

	return render(<RouterProvider router={router} />);
}

describe("Home: paginação da vitrine", () => {
	it.each(["-3", "0", "abc"])(
		"exibe 'Página 1 de 3' no rodapé quando ?pagina=%s",
		async (paginaInvalida) => {
			renderizarHome(`/?pagina=${paginaInvalida}`, 3);

			const navPaginacao = await screen.findByRole("navigation", {
				name: "Paginação do catálogo",
			});

			expect(navPaginacao).toHaveTextContent(/Página\s+1\s+de\s+3/);
			expect(screen.getByRole("button", { name: "Anterior" })).toBeDisabled();
			expect(screen.getByRole("button", { name: "Próxima" })).toBeEnabled();
		},
	);

	it("mantém a página solicitada quando ?pagina=2 é válida", async () => {
		renderizarHome("/?pagina=2", 3);

		const navPaginacao = await screen.findByRole("navigation", {
			name: "Paginação do catálogo",
		});

		expect(navPaginacao).toHaveTextContent(/Página\s+2\s+de\s+3/);
		expect(screen.getByRole("button", { name: "Anterior" })).toBeEnabled();
		expect(screen.getByRole("button", { name: "Próxima" })).toBeEnabled();
	});
});

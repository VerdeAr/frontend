import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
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

const CATEGORIA_ID = "4f0c7a9e-2b1d-4c3e-9a8f-1d2e3f4a5b6c";

const dadosIniciais: HomeLoaderData = {
	categories: [{ id: CATEGORIA_ID, name: "Bebidas" }],
	products: Array.from({ length: 12 }, (_, i) =>
		criarProduto({ id: `produto-${i + 1}`, name: `Produto ${i + 1}` }),
	),
	totalProducts: 30,
	totalPages: 3,
	error: null,
};

function TestHydrateFallback() {
	return <div>Carregando...</div>;
}

// O primeiro carregamento resolve na hora; os seguintes ficam pendentes,
// para inspecionar a tela durante a navegação
function renderHome() {
	let chamadas = 0;
	const pendente = new Promise<never>(() => {});
	const router = createMemoryRouter(
		[
			{
				path: "/",
				element: <Home />,
				loader: () => {
					chamadas++;
					return chamadas === 1 ? dadosIniciais : pendente;
				},
				HydrateFallback: TestHydrateFallback,
			},
			{
				path: "/produtos/:id",
				element: <div>Página do produto</div>,
				loader: () => pendente,
			},
		],
		{ initialEntries: ["/"] },
	);

	render(<RouterProvider router={router} />);
	return router;
}

async function aguardarCatalogo() {
	await screen.findByText("30 produtos disponíveis");
}

describe("Home - estabilidade visual durante a navegação (VER-118)", () => {
	beforeEach(() => {
		// O jsdom não implementa a rolagem usada pela paginação
		Element.prototype.scrollIntoView = vi.fn();
	});

	it("mantém contador e paginação no lugar ao trocar de página", async () => {
		const user = userEvent.setup();
		renderHome();
		await aguardarCatalogo();

		await user.click(screen.getByRole("button", { name: /Próxima/ }));

		await waitFor(() => {
			expect(screen.queryAllByRole("article")).toHaveLength(0);
		});

		// O contador continua no DOM ocupando espaço, só invisível
		const contador = screen.getByText("30 produtos disponíveis");
		expect(contador).toHaveClass("invisible");

		// A paginação continua montada, com os botões desativados
		const paginacao = screen.getByRole("navigation", {
			name: "Paginação do catálogo",
		});
		expect(paginacao).toHaveAttribute("aria-busy", "true");
		expect(screen.getByRole("button", { name: /Próxima/ })).toBeDisabled();
		expect(screen.getByRole("button", { name: /Anterior/ })).toBeDisabled();
	});

	it("mostra o filtro escolhido no clique, antes de os dados chegarem", async () => {
		const user = userEvent.setup();
		renderHome();
		await aguardarCatalogo();

		await user.click(screen.getByRole("button", { name: /Bebidas/ }));

		expect(await screen.findByText("Categoria: Bebidas")).toBeInTheDocument();
	});

	it("não troca a grade por esqueletos ao abrir um produto", async () => {
		const user = userEvent.setup();
		renderHome();
		await aguardarCatalogo();

		await user.click(
			screen.getByRole("button", { name: "Ver detalhes de Produto 1" }),
		);

		// A navegação para o produto está pendente, e a Home segue igual
		expect(screen.queryByText("Página do produto")).not.toBeInTheDocument();
		expect(screen.getAllByRole("article")).toHaveLength(12);
		expect(screen.getByText("30 produtos disponíveis")).not.toHaveClass(
			"invisible",
		);
		expect(screen.getByRole("button", { name: /Próxima/ })).toBeEnabled();
	});
});

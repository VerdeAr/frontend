import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it, vi } from "vitest";
import type { ProductDetailLoaderData } from "@/router/loaders";
import { criarProduto } from "@/test/fixtures";
import ProductDetailPage from "./ProductDetailPage";

function renderizarPaginaProduto(loaderFn: () => ProductDetailLoaderData) {
	const router = createMemoryRouter(
		[
			{
				path: "/produtos/:id",
				loader: loaderFn,
				element: <ProductDetailPage />,
			},
			{
				path: "/",
				element: <div>Vitrine</div>,
			},
		],
		{ initialEntries: ["/produtos/f3e78d51-4386-4f39-8d58-dc36c2cdb89b"] },
	);

	return render(<RouterProvider router={router} />);
}

describe("ProductDetailPage: tratamento de erro de conexão e 404", () => {
	it("exibe 'Produto não encontrado' sem botão de tentar novamente para erro 404", async () => {
		renderizarPaginaProduto(() => ({
			product: null,
			neighborhoods: [],
			error:
				"Não foi possível encontrar as informações deste produto. Ele pode estar indisponível ou ter sido removido.",
			errorStatus: 404,
		}));

		expect(
			await screen.findByRole("heading", { name: "Produto não encontrado" }),
		).toBeInTheDocument();
		expect(
			screen.queryByRole("button", { name: /tentar novamente/i }),
		).not.toBeInTheDocument();
		expect(
			screen.getByRole("button", { name: /voltar ao catálogo/i }),
		).toBeInTheDocument();
	});

	it("exibe erro de carregamento com botão 'Tentar novamente' em falha de rede e recarrega ao clicar", async () => {
		const user = userEvent.setup();
		const produto = criarProduto({ name: "Tomate Orgânico" });
		const loaderSpy = vi
			.fn<() => ProductDetailLoaderData>()
			.mockReturnValueOnce({
				product: null,
				neighborhoods: [],
				error:
					"Não foi possível carregar as informações do produto no momento. Verifique sua conexão e tente novamente.",
				errorStatus: null,
			})
			.mockReturnValueOnce({
				product: produto,
				neighborhoods: [],
				error: null,
				errorStatus: null,
			});

		renderizarPaginaProduto(loaderSpy);

		expect(
			await screen.findByRole("heading", {
				name: "Erro ao carregar o produto",
			}),
		).toBeInTheDocument();
		expect(
			screen.queryByRole("heading", { name: "Produto não encontrado" }),
		).not.toBeInTheDocument();

		const retryButton = screen.getByRole("button", {
			name: /tentar novamente/i,
		});
		await user.click(retryButton);

		expect(loaderSpy).toHaveBeenCalledTimes(2);
		expect(
			await screen.findByRole("heading", { name: "Tomate Orgânico" }),
		).toBeInTheDocument();
	});

	it("exibe erro de carregamento com botão 'Tentar novamente' para erro 500", async () => {
		renderizarPaginaProduto(() => ({
			product: null,
			neighborhoods: [],
			error:
				"Não foi possível carregar as informações do produto no momento. Verifique sua conexão e tente novamente.",
			errorStatus: 500,
		}));

		expect(
			await screen.findByRole("heading", {
				name: "Erro ao carregar o produto",
			}),
		).toBeInTheDocument();
		expect(
			screen.getByRole("button", { name: /tentar novamente/i }),
		).toBeInTheDocument();
	});
});

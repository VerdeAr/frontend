import { createBrowserRouter } from "react-router";
import { ProtectedRoute, RoleRoute } from "@/components/auth";
import RootErrorBoundary from "@/components/layout/RootErrorBoundary";
import RootLayout from "@/components/layout/RootLayout";
import AccountSettingsPage from "@/pages/AccountSettingsPage";
import CartPage from "@/pages/CartPage";
import ChatInboxPage from "@/pages/ChatInboxPage";
import ChatRoomPage from "@/pages/ChatRoomPage";
import CheckoutPage from "@/pages/CheckoutPage";
import ForgotPasswordPage from "@/pages/ForgotPasswordPage";
import Home from "@/pages/Home";
import Login from "@/pages/Login";
import NotFoundPage from "@/pages/NotFoundPage";
import OrderSuccessPage from "@/pages/OrderSuccessPage";
import ProducerProfilePage from "@/pages/ProducerProfilePage";
import ProductDetailPage from "@/pages/ProductDetailPage";
import Register from "@/pages/Register";
import ResetPasswordPage from "@/pages/ResetPasswordPage";
import SellerOrderDetailPage from "@/pages/SellerOrderDetailPage";
import {
	cartLoader,
	checkoutLoader,
	homeLoader,
	orderSuccessLoader,
	producerProfileLoader,
	productDetailLoader,
	sellerOrderDetailLoader,
} from "./loaders";

export const router = createBrowserRouter([
	{
		path: "/",
		element: <RootLayout />,
		errorElement: <RootErrorBoundary />,
		children: [
			{
				index: true,
				element: <Home />,
				loader: homeLoader,
			},
			{
				path: "login",
				element: <Login />,
			},
			{
				path: "cadastro",
				element: <Register />,
			},
			{
				path: "esqueci-senha",
				element: <ForgotPasswordPage />,
			},
			{
				path: "redefinir-senha",
				element: <ResetPasswordPage />,
			},
			{
				path: "produtos/:id",
				element: <ProductDetailPage />,
				loader: productDetailLoader,
			},
			{
				path: "vendedores/:id",
				element: <ProducerProfilePage />,
				loader: producerProfileLoader,
			},
			{
				element: <ProtectedRoute />,
				children: [
					{
						path: "minha-conta",
						element: <AccountSettingsPage />,
					},
					{
						path: "carrinho",
						element: <CartPage />,
						loader: cartLoader,
					},
					{
						path: "checkout",
						element: <CheckoutPage />,
						loader: checkoutLoader,
					},
					{
						path: "pedido-confirmado/:id",
						element: <OrderSuccessPage />,
						loader: orderSuccessLoader,
					},
					{
						path: "chat",
						element: <ChatInboxPage />,
					},
					{
						path: "chat/:id",
						element: <ChatRoomPage />,
					},
					{
						// Telas exclusivas do vendedor; o cliente é redirecionado para a vitrine
						element: <RoleRoute allowedRoles={["VENDEDOR"]} />,
						children: [
							{
								path: "vendedor/pedidos/:id",
								element: <SellerOrderDetailPage />,
								loader: sellerOrderDetailLoader,
							},
						],
					},
				],
			},
			{
				// Qualquer endereço sem rota mostra a 404 dentro do layout, com Header e Footer
				path: "*",
				element: <NotFoundPage />,
			},
		],
	},
]);

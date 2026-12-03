import {
	ClipboardList,
	Loader2,
	LogOut,
	MessageCircle,
	Search,
	ShoppingCart,
	User as UserIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { CartBadge } from "@/components/cart";
import { ChatBadge } from "@/components/chat";
import { saleService } from "@/services/sale.service";
import { useAuthStore } from "@/stores/auth.store";
import { useCartStore } from "@/stores/cart.store";

export function Header() {
	const navigate = useNavigate();
	const { user, isAuthenticated } = useAuthStore();
	const [searchQuery, setSearchQuery] = useState("");
	const [pendingOrders, setPendingOrders] = useState(0);

	const isSeller = user?.role === "VENDEDOR";
	const [isLoggingOut, setIsLoggingOut] = useState(false);

	const handleLogout = async () => {
		setIsLoggingOut(true);
		try {
			await useAuthStore.getState().logout();
			useCartStore.getState().reset();
			navigate("/");
		} catch {
			alert("Não foi possível sair. Tente novamente.");
		} finally {
			setIsLoggingOut(false);
		}
	};

	useEffect(() => {
		if (isSeller) {
			saleService
				.getPendingOrdersCount()
				.then((res) => setPendingOrders(res.count))
				.catch(() => {});
		} else {
			setPendingOrders(0);
		}
	}, [isSeller]);

	const handleSearch = (e: React.FormEvent) => {
		e.preventDefault();
		if (searchQuery.trim()) {
			navigate(`/?q=${encodeURIComponent(searchQuery.trim())}#produtos`);
		}
	};

	return (
		<header className="sticky top-0 z-40 w-full border-b border-border/60 bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/80">
			<div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
				{/* Logo */}
				<Link
					to="/"
					className="flex items-center gap-2 transition-opacity hover:opacity-90 shrink-0"
					aria-label="Verdear Home"
				>
					{/* width/height intrínsecos reservam o espaço antes do carregamento (CLS, VER-118) */}
					<img
						src="/images/logo-transparent.webp"
						alt="Verdear"
						width={600}
						height={275}
						className="h-10 w-auto object-contain"
					/>
				</Link>

				{/* Barra de Pesquisa (visível a partir de sm, ou simplificada no mobile) */}
				<form
					onSubmit={handleSearch}
					className="hidden sm:flex flex-1 max-w-md items-center relative"
				>
					<input
						type="search"
						name="q"
						value={searchQuery}
						onChange={(e) => setSearchQuery(e.target.value)}
						placeholder="Pesquisar produtos agrícolas..."
						className="w-full h-10 rounded-full border border-input bg-muted/40 pl-10 pr-4 text-sm outline-none transition-colors focus:border-primary focus:bg-background"
					/>
					<Search
						className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground size-4"
						aria-hidden="true"
					/>
				</form>

				{/* Ícones de Ação */}
				<nav className="flex items-center gap-1 sm:gap-2">
					{/* Botão de Busca Mobile (abre busca rápida) */}
					<Link
						to="/produtos/busca"
						className="sm:hidden flex h-11 w-11 items-center justify-center rounded-lg text-foreground hover:bg-muted transition-colors"
						aria-label="Buscar produtos"
					>
						<Search className="size-5 text-muted-foreground" />
					</Link>

					{/* Chat */}
					<Link
						to="/chat"
						className="relative flex h-11 w-11 items-center justify-center rounded-lg text-foreground hover:bg-muted transition-colors"
						aria-label="Mensagens e Atendimento"
					>
						<MessageCircle className="size-5" />
						<ChatBadge />
					</Link>

					{/* Atalho do Produtor Rural (gestão de pedidos recebidos) */}
					{isSeller && (
						<Link
							to="/minha-conta?aba=orders"
							className="relative flex h-11 w-11 items-center justify-center rounded-lg text-foreground hover:bg-muted transition-colors"
							aria-label="Pedidos Recebidos & Vendas"
						>
							<ClipboardList className="size-5 text-primary" />
							{pendingOrders > 0 && (
								<span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-white shadow-xs pointer-events-none select-none">
									{pendingOrders > 99 ? "99+" : pendingOrders}
								</span>
							)}
						</Link>
					)}

					{/* Carrinho de Compras com Badge (disponível para todos os usuários) */}
					<Link
						to="/carrinho"
						className="relative flex h-11 w-11 items-center justify-center rounded-lg text-foreground hover:bg-muted transition-colors"
						aria-label="Carrinho de Compras"
					>
						<ShoppingCart className="size-5" />
						<CartBadge />
					</Link>

					{/* Perfil / Login */}
					<Link
						to={isAuthenticated ? "/minha-conta" : "/login"}
						className="flex h-11 w-11 items-center justify-center rounded-lg text-foreground hover:bg-muted transition-colors"
						aria-label={
							isAuthenticated ? `Conta de ${user?.name}` : "Fazer Login"
						}
					>
						<UserIcon className="size-5" />
					</Link>

					{/* Botão Sair (visível quando logado) */}
					{isAuthenticated && (
						<button
							type="button"
							onClick={handleLogout}
							disabled={isLoggingOut}
							className="flex h-11 w-11 items-center justify-center rounded-lg text-muted-foreground hover:text-destructive hover:bg-muted transition-colors disabled:opacity-50"
							aria-label="Sair da conta"
							title="Sair da conta"
						>
							{isLoggingOut ? (
								<Loader2 className="size-5 animate-spin" />
							) : (
								<LogOut className="size-5" />
							)}
						</button>
					)}
				</nav>
			</div>
		</header>
	);
}

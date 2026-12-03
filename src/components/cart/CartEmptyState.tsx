import { ArrowRight, ShoppingCart } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";

export function CartEmptyState() {
	return (
		<EmptyState
			icon={<ShoppingCart className="size-8" />}
			title="Seu carrinho está vazio"
			message="Descubra alimentos frescos, sementes e produtos artesanais direto da agricultura familiar sustentável."
			action={{
				label: "Explorar Produtos",
				to: "/#produtos",
				icon: <ArrowRight className="size-4" />,
			}}
		/>
	);
}

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Lock, Package, User } from "lucide-react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { type AccountTabItem, AccountTabsNav } from "./AccountTabsNav";

type TestTabId = "profile" | "security" | "products";

const TABS: ReadonlyArray<AccountTabItem<TestTabId>> = [
	{ id: "profile", label: "Dados Cadastrais", icon: User },
	{ id: "security", label: "Segurança e Senha", icon: Lock },
	{ id: "products", label: "Meus Produtos", icon: Package },
];

function StatefulTabsHarness({
	initialTab = "profile",
}: {
	initialTab?: TestTabId;
}) {
	const [activeTab, setActiveTab] = useState<TestTabId>(initialTab);
	return (
		<AccountTabsNav
			tabs={TABS}
			activeTab={activeTab}
			onTabChange={setActiveTab}
		/>
	);
}

describe("AccountTabsNav", () => {
	it("marks the active tab as selected with roving tabIndex", () => {
		render(
			<AccountTabsNav tabs={TABS} activeTab="security" onTabChange={vi.fn()} />,
		);

		expect(screen.getByRole("tablist")).toBeInTheDocument();

		const profileTab = screen.getByRole("tab", { name: "Dados Cadastrais" });
		const securityTab = screen.getByRole("tab", { name: "Segurança e Senha" });
		const productsTab = screen.getByRole("tab", { name: "Meus Produtos" });

		expect(profileTab).toHaveAttribute("aria-selected", "false");
		expect(profileTab).toHaveAttribute("tabindex", "-1");
		expect(securityTab).toHaveAttribute("aria-selected", "true");
		expect(securityTab).toHaveAttribute("tabindex", "0");
		expect(productsTab).toHaveAttribute("aria-selected", "false");
		expect(productsTab).toHaveAttribute("tabindex", "-1");
	});

	it("calls onTabChange when clicking another tab", async () => {
		const user = userEvent.setup();
		const onTabChange = vi.fn();

		render(
			<AccountTabsNav
				tabs={TABS}
				activeTab="profile"
				onTabChange={onTabChange}
			/>,
		);

		await user.click(screen.getByRole("tab", { name: "Meus Produtos" }));
		expect(onTabChange).toHaveBeenCalledWith("products");
	});

	it("supports ArrowRight, ArrowLeft, Home, and End keyboard navigation", async () => {
		const user = userEvent.setup();
		render(<StatefulTabsHarness initialTab="profile" />);

		const profileTab = screen.getByRole("tab", { name: "Dados Cadastrais" });
		const securityTab = screen.getByRole("tab", { name: "Segurança e Senha" });
		const productsTab = screen.getByRole("tab", { name: "Meus Produtos" });

		profileTab.focus();
		expect(profileTab).toHaveFocus();

		await user.keyboard("{ArrowRight}");
		expect(securityTab).toHaveAttribute("aria-selected", "true");
		expect(securityTab).toHaveFocus();

		await user.keyboard("{End}");
		expect(productsTab).toHaveAttribute("aria-selected", "true");
		expect(productsTab).toHaveFocus();

		await user.keyboard("{ArrowRight}");
		expect(profileTab).toHaveAttribute("aria-selected", "true");
		expect(profileTab).toHaveFocus();

		await user.keyboard("{ArrowLeft}");
		expect(productsTab).toHaveAttribute("aria-selected", "true");
		expect(productsTab).toHaveFocus();

		await user.keyboard("{Home}");
		expect(profileTab).toHaveAttribute("aria-selected", "true");
		expect(profileTab).toHaveFocus();
	});
});

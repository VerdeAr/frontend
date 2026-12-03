import type { LucideIcon } from "lucide-react";
import { type KeyboardEvent, useRef } from "react";
import { cn } from "@/lib/utils";

export interface AccountTabItem<T extends string> {
	id: T;
	label: string;
	icon: LucideIcon;
}

export interface AccountTabsNavProps<T extends string> {
	tabs: ReadonlyArray<AccountTabItem<T>>;
	activeTab: T;
	onTabChange: (tabId: T) => void;
	ariaLabel?: string;
	className?: string;
}

export function AccountTabsNav<T extends string>({
	tabs,
	activeTab,
	onTabChange,
	ariaLabel = "Navegação da conta",
	className,
}: AccountTabsNavProps<T>) {
	const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

	const focusAndSelectTab = (index: number) => {
		const target = tabs[index];
		if (!target) return;
		onTabChange(target.id);
		tabRefs.current[index]?.focus();
	};

	const handleKeyDown = (
		event: KeyboardEvent<HTMLButtonElement>,
		currentIndex: number,
	) => {
		if (tabs.length === 0) return;

		switch (event.key) {
			case "ArrowRight": {
				event.preventDefault();
				focusAndSelectTab((currentIndex + 1) % tabs.length);
				break;
			}
			case "ArrowLeft": {
				event.preventDefault();
				focusAndSelectTab((currentIndex - 1 + tabs.length) % tabs.length);
				break;
			}
			case "Home": {
				event.preventDefault();
				focusAndSelectTab(0);
				break;
			}
			case "End": {
				event.preventDefault();
				focusAndSelectTab(tabs.length - 1);
				break;
			}
			default:
				break;
		}
	};

	return (
		<div
			role="tablist"
			aria-label={ariaLabel}
			className={cn(
				"flex items-center gap-2 border-b border-border/60 pb-px overflow-x-auto no-scrollbar",
				className,
			)}
		>
			{tabs.map((tab, index) => {
				const Icon = tab.icon;
				const isActive = activeTab === tab.id;

				return (
					<button
						key={tab.id}
						ref={(element) => {
							tabRefs.current[index] = element;
						}}
						id={`account-tab-${tab.id}`}
						type="button"
						role="tab"
						aria-selected={isActive}
						tabIndex={isActive ? 0 : -1}
						onClick={() => onTabChange(tab.id)}
						onKeyDown={(event) => handleKeyDown(event, index)}
						className={cn(
							"h-11 px-4 flex items-center gap-2 text-sm font-medium border-b-2 transition-all select-none whitespace-nowrap -mb-px rounded-t-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 cursor-pointer",
							isActive
								? "border-primary text-foreground font-semibold"
								: "border-transparent text-muted-foreground hover:text-foreground hover:border-border",
						)}
					>
						<Icon className={cn("size-4", isActive && "text-primary")} />
						<span>{tab.label}</span>
					</button>
				);
			})}
		</div>
	);
}

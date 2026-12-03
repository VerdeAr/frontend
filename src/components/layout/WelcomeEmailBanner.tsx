import { Mail, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { useLocation } from "react-router";
import { useAuthStore } from "@/stores";

export function WelcomeEmailBanner() {
	const location = useLocation();
	const welcomeEmailNotice = useAuthStore((state) => state.welcomeEmailNotice);
	const dismissWelcomeEmailNotice = useAuthStore(
		(state) => state.dismissWelcomeEmailNotice,
	);
	const shownPathnameRef = useRef<string | null>(null);

	// Auto-dismiss after the user leaves the destination screen, while staying immune to
	// duplicate redirects to the same destination pathname between Register.tsx and RegisterForm.tsx
	useEffect(() => {
		if (!welcomeEmailNotice) {
			shownPathnameRef.current = null;
			return;
		}
		if (location.pathname === "/cadastro") {
			return;
		}
		if (shownPathnameRef.current === null) {
			shownPathnameRef.current = location.pathname;
			return;
		}
		if (shownPathnameRef.current !== location.pathname) {
			dismissWelcomeEmailNotice();
		}
	}, [welcomeEmailNotice, location.pathname, dismissWelcomeEmailNotice]);

	// Show only on the destination screen after redirecting away from /cadastro
	if (!welcomeEmailNotice || location.pathname === "/cadastro") {
		return null;
	}

	return (
		<div
			role="status"
			className="mb-6 flex w-full items-start justify-between gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 pl-4 text-xs sm:text-sm text-emerald-900 shadow-xs dark:text-emerald-100"
		>
			<div className="flex min-w-0 flex-1 items-start gap-3 pt-1">
				<Mail
					className="mt-0.5 size-4.5 shrink-0 text-emerald-600 dark:text-emerald-400"
					aria-hidden="true"
				/>
				<div className="min-w-0 flex-1 space-y-0.5">
					<p className="font-medium leading-snug wrap-break-word">
						Enviamos um e-mail de boas-vindas para{" "}
						<strong className="break-all font-semibold">
							{welcomeEmailNotice}
						</strong>
						.
					</p>
					<p className="text-xs text-emerald-800/80 dark:text-emerald-200/80">
						Confira sua caixa de entrada e, se necessário, a pasta de spam.
					</p>
				</div>
			</div>

			<button
				type="button"
				onClick={dismissWelcomeEmailNotice}
				aria-label="Fechar aviso de e-mail de boas-vindas"
				className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-emerald-700 transition-colors hover:bg-emerald-500/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:text-emerald-300 cursor-pointer"
			>
				<X className="size-4" aria-hidden="true" />
			</button>
		</div>
	);
}

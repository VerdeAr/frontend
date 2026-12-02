import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2, Loader2, Mail } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation } from "react-router";
import { Button, buttonVariants } from "@/components/ui/button";
import { FormInput } from "@/components/ui/form-input";
import { getApiErrorMessage } from "@/lib/api-error";
import { cn } from "@/lib/utils";
import { type ForgotPasswordFormData, forgotPasswordSchema } from "@/schemas";
import { authService } from "@/services/auth.service";

interface ForgotPasswordFormProps {
	onSuccess?: () => void;
	className?: string;
}

export function ForgotPasswordForm({
	onSuccess,
	className,
}: ForgotPasswordFormProps) {
	const location = useLocation();
	const [serverError, setServerError] = useState<string | null>(null);
	const [successMessage, setSuccessMessage] = useState<string | null>(null);

	const {
		register,
		handleSubmit,
		formState: { errors, isSubmitting },
		reset,
	} = useForm<ForgotPasswordFormData>({
		resolver: zodResolver(forgotPasswordSchema),
		defaultValues: {
			email: "",
		},
	});

	const onSubmit = async (data: ForgotPasswordFormData) => {
		setServerError(null);
		try {
			const response = await authService.forgotPassword(data);
			setSuccessMessage(
				response?.message ||
					"Se o e-mail estiver cadastrado, você receberá um link para redefinir sua senha.",
			);
			onSuccess?.();
		} catch (err: unknown) {
			const message = getApiErrorMessage(
				err,
				"Não foi possível processar a solicitação. Tente novamente mais tarde.",
			);
			setServerError(message);
		}
	};

	if (successMessage) {
		return (
			<div
				className={cn("flex flex-col gap-5 w-full text-center py-2", className)}
			>
				<div
					role="status"
					className="flex flex-col items-center gap-3 p-5 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-900 dark:text-emerald-100"
				>
					<div className="size-12 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
						<Mail className="size-6" />
					</div>
					<div className="flex flex-col gap-1.5">
						<h2 className="font-semibold text-base text-foreground">
							Verifique sua caixa de entrada
						</h2>
						<p className="text-sm text-muted-foreground leading-relaxed">
							{successMessage}
						</p>
					</div>
					<div className="flex items-center gap-2 text-xs text-muted-foreground bg-background/50 border border-border/50 rounded-xl p-3 mt-1">
						<CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
						<span>
							Não se esqueça de conferir também a sua pasta de spam ou lixo
							eletrônico.
						</span>
					</div>
				</div>

				<div className="flex flex-col sm:flex-row gap-3 mt-2">
					<Button
						type="button"
						variant="outline"
						className="h-11 w-full rounded-xl"
						onClick={() => {
							setSuccessMessage(null);
							reset();
						}}
					>
						Enviar para outro e-mail
					</Button>
					<Link
						to="/login"
						state={location.state}
						className={cn(
							buttonVariants({ variant: "default" }),
							"h-11 w-full rounded-xl font-semibold",
						)}
					>
						Voltar ao login
					</Link>
				</div>
			</div>
		);
	}

	return (
		<form
			onSubmit={handleSubmit(onSubmit)}
			noValidate
			className={cn("flex flex-col gap-4 w-full", className)}
		>
			{serverError && (
				<div
					role="alert"
					className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 p-3.5 text-sm text-destructive dark:bg-destructive/20"
				>
					<AlertCircle className="size-4 shrink-0 mt-0.5" />
					<span className="leading-tight">{serverError}</span>
				</div>
			)}

			<p className="text-sm text-muted-foreground leading-relaxed -mt-1 mb-1">
				Informe seu e-mail cadastrado e enviaremos instruções com um link para
				redefinição de senha.
			</p>

			<FormInput
				id="email"
				label="E-mail"
				type="email"
				autoComplete="email"
				autoCapitalize="none"
				placeholder="seu@email.com"
				required
				disabled={isSubmitting}
				error={errors.email?.message}
				{...register("email")}
			/>

			<Button
				type="submit"
				className="h-12 w-full mt-2 font-semibold text-sm rounded-xl shadow-xs transition-all"
				disabled={isSubmitting}
			>
				{isSubmitting ? (
					<>
						<Loader2 className="size-4 animate-spin mr-2" />
						Enviando link...
					</>
				) : (
					"Enviar link de recuperação"
				)}
			</Button>

			<div className="text-center text-sm text-muted-foreground mt-1">
				Lembrou da senha?{" "}
				<Link
					to="/login"
					state={location.state}
					className="font-semibold text-primary underline-offset-4 hover:underline min-h-[44px] inline-flex items-center"
				>
					Voltar para o login
				</Link>
			</div>
		</form>
	);
}

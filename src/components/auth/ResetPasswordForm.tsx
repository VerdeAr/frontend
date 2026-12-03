import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useSearchParams } from "react-router";
import { Button, buttonVariants } from "@/components/ui/button";
import { FormInput } from "@/components/ui/form-input";
import { getApiErrorMessage, getApiErrorStatus } from "@/lib/api-error";
import { cn } from "@/lib/utils";
import { type ResetPasswordFormData, resetPasswordSchema } from "@/schemas";
import { authService } from "@/services/auth.service";

interface ResetPasswordFormProps {
	token?: string;
	onSuccess?: () => void;
	className?: string;
}

export function ResetPasswordForm({
	token: propToken,
	onSuccess,
	className,
}: ResetPasswordFormProps) {
	const [searchParams] = useSearchParams();
	const token = propToken ?? (searchParams.get("token") || "");

	const [showNewPassword, setShowNewPassword] = useState(false);
	const [showConfirmPassword, setShowConfirmPassword] = useState(false);
	const [serverError, setServerError] = useState<string | null>(null);
	const [isInvalidToken, setIsInvalidToken] = useState(false);
	const [isSuccess, setIsSuccess] = useState(false);

	const {
		register,
		handleSubmit,
		formState: { errors, isSubmitting },
	} = useForm<ResetPasswordFormData>({
		resolver: zodResolver(resetPasswordSchema),
		defaultValues: {
			token,
			new_password: "",
			confirm_password: "",
		},
	});

	if (!token) {
		return (
			<div
				className={cn(
					"flex flex-col items-center text-center gap-4 py-2 w-full",
					className,
				)}
			>
				<div
					role="alert"
					className="flex flex-col items-center gap-3 p-5 rounded-2xl border border-destructive/20 bg-destructive/10 text-destructive w-full"
				>
					<div className="size-12 rounded-full bg-destructive/20 flex items-center justify-center text-destructive">
						<AlertCircle className="size-6" />
					</div>
					<div className="flex flex-col gap-1">
						<h2 className="font-semibold text-base text-foreground">
							Link de recuperação inválido ou ausente
						</h2>
						<p className="text-sm text-muted-foreground leading-relaxed">
							O link acessado não contém um token de recuperação válido. Para
							continuar, solicite um novo link de recuperação de senha.
						</p>
					</div>
				</div>

				<Link
					to="/esqueci-senha"
					className={cn(
						buttonVariants({ variant: "default" }),
						"h-11 w-full rounded-xl font-semibold mt-2",
					)}
				>
					Pedir novo link
				</Link>
			</div>
		);
	}

	if (isSuccess) {
		return (
			<div
				className={cn(
					"flex flex-col items-center text-center gap-5 py-2 w-full",
					className,
				)}
			>
				<div
					role="status"
					className="flex flex-col items-center gap-3 p-5 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-900 dark:text-emerald-100 w-full"
				>
					<div className="size-12 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
						<CheckCircle2 className="size-6" />
					</div>
					<div className="flex flex-col gap-1.5">
						<h2 className="font-semibold text-base text-foreground">
							Senha redefinida com sucesso!
						</h2>
						<p className="text-sm text-muted-foreground leading-relaxed">
							Sua senha foi alterada. Você já pode acessar sua conta utilizando
							a nova senha.
						</p>
					</div>
				</div>

				<Link
					to="/login"
					className={cn(
						buttonVariants({ variant: "default" }),
						"h-11 w-full rounded-xl font-semibold mt-2",
					)}
				>
					Ir para o login
				</Link>
			</div>
		);
	}

	if (isInvalidToken) {
		return (
			<div
				className={cn(
					"flex flex-col items-center text-center gap-4 py-2 w-full",
					className,
				)}
			>
				<div
					role="alert"
					className="flex flex-col items-center gap-3 p-5 rounded-2xl border border-destructive/20 bg-destructive/10 text-destructive w-full"
				>
					<div className="size-12 rounded-full bg-destructive/20 flex items-center justify-center text-destructive">
						<AlertCircle className="size-6" />
					</div>
					<div className="flex flex-col gap-1">
						<h2 className="font-semibold text-base text-foreground">
							Link expirado ou inválido
						</h2>
						<p className="text-sm text-muted-foreground leading-relaxed">
							{serverError ||
								"Este link de recuperação expirou ou já foi utilizado. Solicite um novo link para prosseguir."}
						</p>
					</div>
				</div>

				<Link
					to="/esqueci-senha"
					className={cn(
						buttonVariants({ variant: "default" }),
						"h-11 w-full rounded-xl font-semibold mt-2",
					)}
				>
					Pedir novo link
				</Link>
			</div>
		);
	}

	const onSubmit = async (data: ResetPasswordFormData) => {
		setServerError(null);
		setIsInvalidToken(false);
		try {
			await authService.resetPassword({
				token,
				new_password: data.new_password,
				confirm_password: data.confirm_password,
			});
			setIsSuccess(true);
			onSuccess?.();
		} catch (err: unknown) {
			const status = getApiErrorStatus(err);
			const message = getApiErrorMessage(
				err,
				"Não foi possível redefinir sua senha. Tente novamente mais tarde.",
			);

			if (status === 400) {
				setIsInvalidToken(true);
				setServerError(message);
			} else {
				setServerError(message);
			}
		}
	};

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

			<input type="hidden" value={token} {...register("token")} />

			<p className="text-sm text-muted-foreground leading-relaxed -mt-1 mb-1">
				Crie uma nova senha segura com no mínimo 6 caracteres para acessar sua
				conta.
			</p>

			<FormInput
				id="new_password"
				label="Nova senha"
				type={showNewPassword ? "text" : "password"}
				autoComplete="new-password"
				placeholder="••••••••"
				required
				disabled={isSubmitting}
				error={errors.new_password?.message}
				rightElement={
					<button
						type="button"
						onClick={() => setShowNewPassword((prev) => !prev)}
						className="h-11 w-11 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-r-xl"
						aria-label={
							showNewPassword ? "Ocultar nova senha" : "Exibir nova senha"
						}
						tabIndex={-1}
					>
						{showNewPassword ? (
							<EyeOff className="size-4" />
						) : (
							<Eye className="size-4" />
						)}
					</button>
				}
				{...register("new_password")}
			/>

			<FormInput
				id="confirm_password"
				label="Confirmar nova senha"
				type={showConfirmPassword ? "text" : "password"}
				autoComplete="new-password"
				placeholder="••••••••"
				required
				disabled={isSubmitting}
				error={errors.confirm_password?.message}
				rightElement={
					<button
						type="button"
						onClick={() => setShowConfirmPassword((prev) => !prev)}
						className="h-11 w-11 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-r-xl"
						aria-label={
							showConfirmPassword
								? "Ocultar confirmação de senha"
								: "Exibir confirmação de senha"
						}
						tabIndex={-1}
					>
						{showConfirmPassword ? (
							<EyeOff className="size-4" />
						) : (
							<Eye className="size-4" />
						)}
					</button>
				}
				{...register("confirm_password")}
			/>

			<Button
				type="submit"
				className="h-12 w-full mt-2 font-semibold text-sm rounded-xl shadow-xs transition-all"
				disabled={isSubmitting}
			>
				{isSubmitting ? (
					<>
						<Loader2 className="size-4 animate-spin mr-2" />
						Redefinindo senha...
					</>
				) : (
					"Redefinir senha"
				)}
			</Button>

			<div className="text-center text-sm text-muted-foreground mt-1">
				Lembrou da senha?{" "}
				<Link
					to="/login"
					className="font-semibold text-primary underline-offset-4 hover:underline min-h-[44px] inline-flex items-center"
				>
					Voltar para o login
				</Link>
			</div>
		</form>
	);
}

/**
 * Converte o parâmetro de página da URL em um inteiro positivo (>= 1).
 * Valores ausentes, não numéricos, zero ou negativos retornam 1.
 */
export function parsePageParam(value: string | null): number {
	const parsed = Number.parseInt(value ?? "", 10);
	return Number.isFinite(parsed) && parsed >= 1 ? parsed : 1;
}

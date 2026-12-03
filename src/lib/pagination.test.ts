import { describe, expect, it } from "vitest";
import { parsePageParam } from "./pagination";

describe("parsePageParam", () => {
	it("retorna 1 quando o valor é nulo ou vazio", () => {
		expect(parsePageParam(null)).toBe(1);
		expect(parsePageParam("")).toBe(1);
		expect(parsePageParam("   ")).toBe(1);
	});

	it("retorna 1 para valores não numéricos", () => {
		expect(parsePageParam("abc")).toBe(1);
		expect(parsePageParam("NaN")).toBe(1);
	});

	it("retorna 1 para zero ou números negativos", () => {
		expect(parsePageParam("0")).toBe(1);
		expect(parsePageParam("-1")).toBe(1);
		expect(parsePageParam("-3")).toBe(1);
	});

	it("retorna o número inteiro quando o valor é válido (>= 1)", () => {
		expect(parsePageParam("1")).toBe(1);
		expect(parsePageParam("2")).toBe(2);
		expect(parsePageParam("12")).toBe(12);
	});
});

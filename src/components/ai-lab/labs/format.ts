/** Auxiliares de texto das demonstrações do AI Lab (SPEC-017), compartilhados por todas. */

/** Preenche `{nome}` de um texto traduzido (as demonstrações recebem os textos como dados). */
export function fill(
  template: string,
  values: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in values ? String(values[name]) : match,
  );
}

/** Número com o separador decimal do idioma da página e um número fixo de casas. */
export function formatNumber(
  value: number,
  locale: string,
  digits: number,
): string {
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

/** Inteiro com separador de milhar do idioma. */
export function formatInteger(value: number, locale: string): string {
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(
    value,
  );
}

/** Classes dos botões das demonstrações: alvo de 44 px, mesmo visual do site. */
export const labButton =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-border px-4 text-small font-medium text-foreground transition-colors duration-(--duration-fast) ease-standard hover:bg-surface-elevated aria-disabled:pointer-events-none aria-disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

/** Botão de alternância (filtro, série, partida): marcado com `aria-pressed`. */
export function toggleButton(active: boolean): string {
  return [
    "inline-flex min-h-11 items-center rounded-full border px-4 text-small font-medium transition-colors duration-(--duration-fast) ease-standard focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
    active
      ? "border-primary bg-surface-elevated text-foreground"
      : "border-border text-muted hover:border-neural-purple/60 hover:text-foreground",
  ].join(" ");
}

/** Cor de cada classe do DoodleMind: círculo, quadrado e triângulo (sempre com o nome ao lado). */
export const classColors = [
  "var(--color-primary)",
  "var(--color-warning)",
  "var(--color-neural-purple)",
] as const;

import { getMessages } from "next-intl/server";
import type { CSSProperties } from "react";
import { measure } from "@/components/projects/layout";
import type { AiLabExperimentKey } from "@/config/aiLab";
import { aiLabDiagrams, type DiagramArrow } from "@/config/aiLabDiagrams";
import { cn } from "@/lib/utils/cn";

type ExperimentDiagramProps = {
  experiment: AiLabExperimentKey;
  className?: string;
};

type DiagramText = { caption: string; steps: Record<string, string> };

const glyph: Record<DiagramArrow, string> = {
  right: "→",
  down: "↓",
  left: "←",
  up: "↑",
};

/** Posição da seta, no vão entre as caixas (a partir de 768 px). */
const arrowPosition: Record<DiagramArrow, string> = {
  right: "md:top-1/2 md:-right-8 md:-translate-y-1/2",
  left: "md:top-1/2 md:-left-8 md:-translate-y-1/2",
  down: "md:-bottom-8 md:left-1/2 md:-translate-x-1/2",
  up: "md:-top-8 md:left-1/2 md:-translate-x-1/2",
};

/**
 * Diagrama estático do método (SPEC-016, ILU-RF-18 a ILU-RF-22): uma lista ordenada de
 * passos em texto real, desenhada como caixas ligadas por setas. As setas são
 * `aria-hidden`; sem CSS, ou lido por um leitor de tela, o diagrama é a lista. Abaixo
 * de 768 px o fluxo é vertical, na mesma ordem. Nada anima e não há JavaScript.
 */
export async function ExperimentDiagram({
  experiment,
  className,
}: ExperimentDiagramProps) {
  const diagram = aiLabDiagrams[experiment];
  if (!diagram) {
    return null;
  }

  // Os textos de cada diagrama (`aiLab.diagrams.<experimento>`) são lidos como um bloco.
  const messages = await getMessages();
  const diagrams = messages.aiLab.diagrams as unknown as Record<
    string,
    DiagramText
  >;
  const text = diagrams[experiment] as DiagramText;
  const gridStyle = {
    "--diagram-columns": diagram.columns,
  } as CSSProperties;

  return (
    <figure
      className={cn("max-w-full", className)}
      data-experiment-diagram={experiment}
      data-diagram-layout={diagram.layout}
    >
      <ol
        style={gridStyle}
        className={cn(
          "grid grid-cols-1 gap-8 md:[grid-template-columns:repeat(var(--diagram-columns),minmax(0,1fr))] md:gap-x-10",
          // O ciclo precisa de espaço entre as linhas para as setas verticais.
          diagram.layout === "cycle" ? "md:gap-y-10" : "md:gap-y-3",
        )}
      >
        {diagram.steps.map((step, index) => {
          const last = index === diagram.steps.length - 1;
          const placement = {
            "--col": step.col,
            "--row": step.row,
            "--col-span": step.colSpan ?? 1,
            "--row-span": step.rowSpan ?? 1,
          } as CSSProperties;

          return (
            <li
              key={step.id}
              data-step={step.id}
              data-check={step.check ? "true" : undefined}
              style={placement}
              className={cn(
                "relative flex items-center rounded-md border p-3 text-small text-foreground",
                "md:[grid-column:var(--col)/span_var(--col-span)] md:[grid-row:var(--row)/span_var(--row-span)]",
                step.note
                  ? "rounded-none border-0 border-l border-dashed border-neural-purple bg-transparent px-3 py-0 text-muted"
                  : "border-border bg-surface",
                step.check && "border-primary/60",
              )}
            >
              {step.check ? (
                <span aria-hidden="true" className="mr-2 text-primary">
                  ✓
                </span>
              ) : null}
              <span>{text.steps[step.id]}</span>
              {step.note ? null : (
                <>
                  {last ? null : (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-8 left-1/2 -translate-x-1/2 text-body leading-none text-neural-purple md:hidden"
                    >
                      {glyph.down}
                    </span>
                  )}
                  {step.arrow ? (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "pointer-events-none absolute hidden text-body leading-none text-neural-purple md:block",
                        arrowPosition[step.arrow],
                      )}
                    >
                      {glyph[step.arrow]}
                    </span>
                  ) : null}
                </>
              )}
            </li>
          );
        })}
      </ol>
      <figcaption className={cn("mt-6 text-small text-muted", measure)}>
        {text.caption}
      </figcaption>
    </figure>
  );
}

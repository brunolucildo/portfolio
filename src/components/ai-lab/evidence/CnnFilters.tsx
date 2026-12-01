import { getTranslations } from "next-intl/server";
import { measure } from "@/components/projects/layout";
import { cnnFilterSource, cnnFilterWeights } from "@/config/cnnFilters";
import { cn } from "@/lib/utils/cn";

type CnnFiltersProps = {
  className?: string;
};

/**
 * Cor de cada ponto de um filtro: o peso de cada canal (R, G, B) é normalizado entre o
 * mínimo e o máximo do próprio filtro e vira a intensidade do canal (SPEC-016, 7.5).
 */
function filterCells(channels: readonly (readonly number[])[]) {
  const all = channels.flat();
  const min = Math.min(...all);
  const max = Math.max(...all);
  const intensity = (weight: number) =>
    Math.round(((weight - min) / (max - min)) * 255);

  return Array.from({ length: 9 }, (_, point) => ({
    x: point % 3,
    y: Math.floor(point / 3),
    fill: `rgb(${channels
      .map((channel) => intensity(channel[point] ?? min))
      .join(" ")})`,
  }));
}

/**
 * Os quatro filtros 3 × 3 da primeira camada do modelo salvo da CNN, desenhados a
 * partir dos pesos (SPEC-016, ILU-RF-13). É SVG de servidor, sem imagem; ilustra o que
 * os pesos são e não é evidência de desempenho.
 */
export async function CnnFilters({ className }: CnnFiltersProps) {
  const t = await getTranslations("aiLab");

  return (
    <figure
      className={cn("max-w-full", className)}
      data-experiment-evidence="filters"
      data-filters-commit={cnnFilterSource.commit}
    >
      <div
        role="img"
        aria-label={t("evidence.filters.alt")}
        className="grid max-w-[28rem] grid-cols-2 gap-6 md:grid-cols-4"
      >
        {cnnFilterWeights.map((channels, index) => (
          <div key={cnnFilterSource.file + String(index)}>
            <svg
              aria-hidden="true"
              viewBox="0 0 3 3"
              shapeRendering="crispEdges"
              className="aspect-square w-full max-w-24 rounded border border-border"
            >
              {filterCells(channels).map((cell) => (
                <rect
                  key={`${cell.x}-${cell.y}`}
                  x={cell.x}
                  y={cell.y}
                  width="1"
                  height="1"
                  fill={cell.fill}
                />
              ))}
            </svg>
            <span className="mt-2 block text-small text-muted">
              {t("evidence.filters.label", { number: index + 1 })}
            </span>
          </div>
        ))}
      </div>
      <figcaption className={cn("mt-3 text-small text-muted", measure)}>
        {t("evidence.captions.filters")}
      </figcaption>
    </figure>
  );
}

"use client";

import {
  invencibleGenerations,
  invencibleValidationPositions,
} from "@/config/invencibleData";
import { fill, formatNumber } from "./format";
import { type ChartMetric, LineChart, type LineChartLabels } from "./LineChart";

export type InvencibleCurvesLabels = LineChartLabels & {
  point: string;
  countOf: string;
  accuracy: { label: string; description: string; best: string };
  rating: {
    label: string;
    description: string;
    best: string;
    average: string;
    bot: string;
  };
  loss: { label: string; description: string; value: string };
  peak: string;
};

type InvencibleCurvesProps = {
  locale: string;
  labels: InvencibleCurvesLabels;
};

/**
 * Curvas das 102 gerações da rodada de 240 s (SPEC-017, LAB-RF-08), de
 * `evidence/metrics.csv`: acerto de política do melhor jogador (contagem de 192
 * posições), rating do melhor e médio contra o Elo do bot de referência, e a perda.
 */
export function InvencibleCurves({ locale, labels }: InvencibleCurvesProps) {
  const generations = invencibleGenerations.map((row) => row[0]);
  const column = (position: number) =>
    invencibleGenerations.map((row) => row[position] as number);
  const bestRating = column(2);
  const peakIndex = bestRating.indexOf(Math.max(...bestRating));
  const integer = (value: number) => formatNumber(value, locale, 0);

  const metrics: ChartMetric[] = [
    {
      id: "accuracy",
      label: labels.accuracy.label,
      description: labels.accuracy.description,
      axisDigits: 2,
      domain: [0.3, 0.6],
      series: [
        {
          id: "accuracy",
          label: labels.accuracy.best,
          color: "var(--color-primary)",
          values: column(1),
          format: (value) =>
            fill(labels.countOf, {
              count: Math.round(value * invencibleValidationPositions),
              total: invencibleValidationPositions,
            }),
        },
      ],
    },
    {
      id: "rating",
      label: labels.rating.label,
      description: labels.rating.description,
      axisDigits: 0,
      marker: {
        index: peakIndex,
        label: fill(labels.peak, {
          generation: generations[peakIndex] ?? 0,
          rating: integer(bestRating[peakIndex] ?? 0),
        }),
      },
      series: [
        {
          id: "best",
          label: labels.rating.best,
          color: "var(--color-primary)",
          values: bestRating,
          format: integer,
        },
        {
          id: "average",
          label: labels.rating.average,
          color: "var(--color-neural-purple)",
          dash: "7 4",
          values: column(3),
          format: integer,
        },
        {
          id: "bot",
          label: labels.rating.bot,
          color: "var(--color-warning)",
          dash: "2 4",
          values: column(4),
          format: integer,
        },
      ],
    },
    {
      id: "loss",
      label: labels.loss.label,
      description: labels.loss.description,
      axisDigits: 2,
      series: [
        {
          id: "loss",
          label: labels.loss.value,
          color: "var(--color-primary)",
          values: column(5),
          format: (value) => formatNumber(value, locale, 4),
        },
      ],
    },
  ];

  return (
    <LineChart
      metrics={metrics}
      xValues={generations}
      locale={locale}
      labels={labels}
      pointLabel={(generation) => fill(labels.point, { n: generation })}
    />
  );
}

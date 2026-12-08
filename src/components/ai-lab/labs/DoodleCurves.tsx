"use client";

import {
  doodleMindBestEpoch,
  doodleMindDataset,
  doodleMindEpochs,
} from "@/config/doodleMindData";
import { fill, formatNumber } from "./format";
import { type ChartMetric, LineChart, type LineChartLabels } from "./LineChart";

export type DoodleCurvesLabels = LineChartLabels & {
  point: string;
  countOf: string;
  loss: {
    label: string;
    description: string;
    train: string;
    validation: string;
  };
  accuracy: {
    label: string;
    description: string;
    train: string;
    validation: string;
  };
  best: string;
};

type DoodleCurvesProps = {
  locale: string;
  labels: DoodleCurvesLabels;
};

/**
 * Curvas de treino da ShapeNet (SPEC-017, LAB-RF-08): perda e acerto de treino e de
 * validação nas 18 épocas de `evidence/metrics.csv`. O acerto de validação é mostrado
 * como contagem (de 1.800 desenhos); o de treino, como número de 0 a 1, porque é a média
 * das lotes com dropout ligado.
 */
export function DoodleCurves({ locale, labels }: DoodleCurvesProps) {
  const epochs = doodleMindEpochs.map((row) => row[0]);
  const number = (digits: number) => (value: number) =>
    formatNumber(value, locale, digits);
  const bestIndex = doodleMindBestEpoch - 1;

  const metrics: ChartMetric[] = [
    {
      id: "loss",
      label: labels.loss.label,
      description: labels.loss.description,
      axisDigits: 2,
      marker: {
        index: bestIndex,
        label: fill(labels.best, { epoch: doodleMindBestEpoch }),
      },
      series: [
        {
          id: "trainLoss",
          label: labels.loss.train,
          color: "var(--color-primary)",
          values: doodleMindEpochs.map((row) => row[1]),
          format: number(4),
        },
        {
          id: "valLoss",
          label: labels.loss.validation,
          color: "var(--color-neural-purple)",
          dash: "7 4",
          values: doodleMindEpochs.map((row) => row[2]),
          format: number(4),
        },
      ],
    },
    {
      id: "accuracy",
      label: labels.accuracy.label,
      description: labels.accuracy.description,
      axisDigits: 2,
      domain: [0.6, 1],
      marker: {
        index: bestIndex,
        label: fill(labels.best, { epoch: doodleMindBestEpoch }),
      },
      series: [
        {
          id: "trainAcc",
          label: labels.accuracy.train,
          color: "var(--color-primary)",
          values: doodleMindEpochs.map((row) => row[3]),
          format: number(4),
        },
        {
          id: "valAcc",
          label: labels.accuracy.validation,
          color: "var(--color-neural-purple)",
          dash: "7 4",
          values: doodleMindEpochs.map((row) => row[4]),
          format: (value) =>
            fill(labels.countOf, {
              count: Math.round(value * doodleMindDataset.val),
              total: doodleMindDataset.val,
            }),
        },
      ],
    },
  ];

  return (
    <LineChart
      metrics={metrics}
      xValues={epochs}
      locale={locale}
      labels={labels}
      pointLabel={(epoch) => fill(labels.point, { n: epoch })}
    />
  );
}

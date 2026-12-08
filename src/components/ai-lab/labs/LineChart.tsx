"use client";

import { type PointerEvent, useId, useState } from "react";
import { cn } from "@/lib/utils/cn";
import { formatNumber, toggleButton } from "./format";

export type ChartSeries = {
  id: string;
  label: string;
  /** Cor da linha (variável de cor do site); o traço também muda, para não depender de cor. */
  color: string;
  dash?: string;
  values: readonly number[];
  /** Texto de um valor na leitura e na tabela (ex.: "94 de 192"). */
  format: (value: number) => string;
};

export type ChartMetric = {
  id: string;
  label: string;
  /** Pergunta que o gráfico responde, em uma frase. */
  description: string;
  series: readonly ChartSeries[];
  /** Limites do eixo vertical; sem eles, usa o menor e o maior valor com folga. */
  domain?: readonly [number, number];
  /** Casas decimais dos números do eixo. */
  axisDigits: number;
  /** Ponto de destaque (índice e texto), ex.: a época escolhida. */
  marker?: { index: number; label: string };
};

export type LineChartLabels = {
  metrics: string;
  cursor: string;
  /** Rótulo do eixo horizontal e da primeira coluna da tabela (época ou geração). */
  xAxis: string;
  table: string;
};

type LineChartProps = {
  metrics: readonly ChartMetric[];
  /** Valor do eixo horizontal de cada ponto (época ou geração). */
  xValues: readonly number[];
  locale: string;
  labels: LineChartLabels;
  /** Nome do ponto no cursor: "Época 11". */
  pointLabel: (x: number) => string;
  className?: string;
};

const width = 640;
const height = 280;
const pad = { top: 16, right: 16, bottom: 28, left: 48 };
const innerWidth = width - pad.left - pad.right;
const innerHeight = height - pad.top - pad.bottom;

function niceDomain(values: readonly number[]): [number, number] {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || Math.abs(max) || 1;
  return [min - span * 0.08, max + span * 0.08];
}

/**
 * Gráfico de linhas dos dados de treino (SPEC-017, LAB-RF-08): uma métrica por vez, com
 * uma ou mais séries na mesma escala, cursor por ponteiro e por controle deslizante
 * (teclado), leitura dos valores no ponto e a mesma informação em uma tabela. As linhas
 * se distinguem por traço além da cor. Nada é estimado: cada ponto é um valor do arquivo
 * de métricas do repositório.
 */
export function LineChart({
  metrics,
  xValues,
  locale,
  labels,
  pointLabel,
  className,
}: LineChartProps) {
  const uid = useId();
  const [metricId, setMetricId] = useState(metrics[0]?.id ?? "");
  const [index, setIndex] = useState(xValues.length - 1);
  const metric = metrics.find((item) => item.id === metricId) ?? metrics[0];
  if (!metric) return null;

  const all = metric.series.flatMap((series) => [...series.values]);
  const [lo, hi] = metric.domain ?? niceDomain(all);
  const count = xValues.length;
  const x = (i: number) => pad.left + (i / Math.max(count - 1, 1)) * innerWidth;
  const y = (value: number) =>
    pad.top + (1 - (value - lo) / (hi - lo || 1)) * innerHeight;
  const yTicks = Array.from({ length: 5 }, (_, i) => lo + ((hi - lo) * i) / 4);
  const xTickEvery = Math.max(1, Math.ceil(count / 6));
  const xTicks = xValues
    .map((value, i) => ({ value, i }))
    .filter(({ i }) => i % xTickEvery === 0 || i === count - 1);

  const moveCursor = (event: PointerEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - rect.left) / rect.width;
    const position = (ratio * width - pad.left) / innerWidth;
    setIndex(
      Math.min(count - 1, Math.max(0, Math.round(position * (count - 1)))),
    );
  };

  return (
    <div className={cn("max-w-full", className)}>
      <fieldset className="m-0 flex min-w-0 flex-wrap gap-2 border-0 p-0">
        <legend className="sr-only">{labels.metrics}</legend>
        {metrics.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={item.id === metric.id}
            onClick={() => setMetricId(item.id)}
            className={toggleButton(item.id === metric.id)}
          >
            {item.label}
          </button>
        ))}
      </fieldset>
      <p className="mt-3 text-small text-muted max-w-[30rem]">
        {metric.description}
      </p>

      <div className="mt-4 rounded-lg border border-border bg-surface p-3 md:p-4">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="block h-auto w-full touch-pan-y"
          role="img"
          aria-label={`${metric.label}. ${metric.description}`}
          onPointerMove={moveCursor}
          onPointerDown={moveCursor}
        >
          {yTicks.map((tick) => (
            <g key={tick}>
              <line
                x1={pad.left}
                x2={width - pad.right}
                y1={y(tick)}
                y2={y(tick)}
                stroke="var(--color-border)"
                strokeWidth="1"
              />
              <text
                x={pad.left - 8}
                y={y(tick)}
                textAnchor="end"
                dominantBaseline="middle"
                fontSize="11"
                fill="var(--color-muted)"
              >
                {formatNumber(tick, locale, metric.axisDigits)}
              </text>
            </g>
          ))}
          {xTicks.map(({ value, i }) => (
            <text
              key={value}
              x={x(i)}
              y={height - 8}
              textAnchor="middle"
              fontSize="11"
              fill="var(--color-muted)"
            >
              {value}
            </text>
          ))}
          {metric.marker ? (
            <g>
              <line
                x1={x(metric.marker.index)}
                x2={x(metric.marker.index)}
                y1={pad.top}
                y2={height - pad.bottom}
                stroke="var(--color-muted)"
                strokeDasharray="2 4"
              />
            </g>
          ) : null}
          {metric.series.map((series) => (
            <polyline
              key={series.id}
              fill="none"
              stroke={series.color}
              strokeWidth="2"
              strokeDasharray={series.dash}
              strokeLinejoin="round"
              strokeLinecap="round"
              points={series.values
                .map((value, i) => `${x(i).toFixed(1)},${y(value).toFixed(1)}`)
                .join(" ")}
            />
          ))}
          <line
            x1={x(index)}
            x2={x(index)}
            y1={pad.top}
            y2={height - pad.bottom}
            stroke="var(--color-foreground)"
            strokeOpacity="0.5"
          />
          {metric.series.map((series) => (
            <circle
              key={series.id}
              cx={x(index)}
              cy={y(series.values[index] ?? 0)}
              r="4.5"
              fill="var(--color-background)"
              stroke={series.color}
              strokeWidth="2"
            />
          ))}
        </svg>

        <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-small">
          {metric.series.map((series) => (
            <li key={series.id} className="flex items-center gap-2">
              <svg
                aria-hidden="true"
                width="28"
                height="8"
                viewBox="0 0 28 8"
                className="shrink-0"
              >
                <line
                  x1="0"
                  x2="28"
                  y1="4"
                  y2="4"
                  stroke={series.color}
                  strokeWidth="2"
                  strokeDasharray={series.dash}
                />
              </svg>
              <span className="text-muted">{series.label}</span>
              <span className="font-medium text-foreground tabular-nums">
                {series.format(series.values[index] ?? 0)}
              </span>
            </li>
          ))}
        </ul>
        {metric.marker ? (
          <p className="mt-2 text-small text-muted max-w-[30rem]">
            <span aria-hidden="true">┆ </span>
            {metric.marker.label}
          </p>
        ) : null}

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
          <label
            htmlFor={`${uid}-cursor`}
            className="text-small font-medium text-foreground"
          >
            {labels.cursor}:{" "}
            <span className="tabular-nums text-primary">
              {pointLabel(xValues[index] ?? 0)}
            </span>
          </label>
          <input
            id={`${uid}-cursor`}
            type="range"
            min={0}
            max={count - 1}
            step={1}
            value={index}
            onChange={(event) => setIndex(Number(event.target.value))}
            className="h-11 min-w-48 flex-1 accent-(--color-primary)"
            aria-valuetext={pointLabel(xValues[index] ?? 0)}
          />
        </div>
      </div>

      <details className="mt-3">
        <summary className="inline-flex min-h-11 cursor-pointer items-center text-small text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
          {labels.table}
        </summary>
        <div className="mt-2 max-h-80 overflow-auto rounded-lg border border-border">
          <table className="w-full text-left text-small">
            <thead className="sticky top-0 bg-surface">
              <tr className="border-b border-border">
                <th scope="col" className="px-3 py-2 font-medium text-muted">
                  {labels.xAxis}
                </th>
                {metric.series.map((series) => (
                  <th
                    key={series.id}
                    scope="col"
                    className="px-3 py-2 font-medium text-muted"
                  >
                    {series.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {xValues.map((value, i) => (
                <tr key={value} className="border-b border-border">
                  <th
                    scope="row"
                    className="px-3 py-2 font-normal tabular-nums text-foreground"
                  >
                    {value}
                  </th>
                  {metric.series.map((series) => (
                    <td
                      key={series.id}
                      className="px-3 py-2 tabular-nums text-foreground"
                    >
                      {series.format(series.values[i] ?? 0)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

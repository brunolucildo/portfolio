"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils/cn";
import { classColors, formatNumber } from "./format";

/** Ícone de cada classe (círculo, quadrado, triângulo), sempre acompanhado do nome. */
export function ShapeGlyph({
  label,
  className,
}: {
  label: 0 | 1 | 2;
  className?: string;
}) {
  const color = classColors[label];
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={cn("size-6 shrink-0", className)}
      fill="none"
      stroke={color}
      strokeWidth="2.4"
      strokeLinejoin="round"
    >
      {label === 0 ? <circle cx="12" cy="12" r="8.5" /> : null}
      {label === 1 ? <rect x="4" y="4" width="16" height="16" /> : null}
      {label === 2 ? <path d="M12 3.5 21 20H3z" /> : null}
    </svg>
  );
}

type ProbabilityBarsProps = {
  probs: readonly number[];
  names: readonly [string, string, string];
  locale: string;
  highlight: number | null;
  /** Barras apagadas quando a rede ainda não opina. */
  muted?: boolean;
  label: string;
};

/**
 * As três probabilidades da rede, com o nome da classe e o número de 0 a 1 (nunca um
 * percentual, SPEC-017, seção 2.2). Cada barra é um medidor acessível.
 */
export function ProbabilityBars({
  probs,
  names,
  locale,
  highlight,
  muted,
  label,
}: ProbabilityBarsProps) {
  return (
    <ul aria-label={label} className="space-y-3">
      {names.map((name, index) => {
        const value = probs[index] ?? 0;
        return (
          <li
            key={name}
            className="grid grid-cols-[7rem_minmax(0,1fr)_3rem] items-center gap-3"
          >
            <span className="flex items-center gap-2 text-small text-foreground">
              <ShapeGlyph label={index as 0 | 1 | 2} className="size-5" />
              {name}
            </span>
            {/* biome-ignore lint/a11y/useSemanticElements: a barra estilizada precisa de um elemento sem a aparência nativa do <meter> */}
            <span
              role="meter"
              aria-label={name}
              aria-valuemin={0}
              aria-valuemax={1}
              aria-valuenow={Number(value.toFixed(2))}
              aria-valuetext={formatNumber(value, locale, 2)}
              className="block h-2.5 overflow-hidden rounded-full bg-border"
            >
              <span
                className={cn(
                  "block h-full rounded-full",
                  muted && "opacity-40",
                  highlight === index && !muted && "opacity-100",
                )}
                style={{
                  width: `${(value * 100).toFixed(1)}%`,
                  background: classColors[index as 0 | 1 | 2],
                }}
              />
            </span>
            <span className="text-right text-small tabular-nums text-foreground">
              {formatNumber(value, locale, 2)}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/** Imagem 28 × 28 que entra na rede, em tons de cinza, sem suavização. */
export function PixelImage({
  image,
  size,
  label,
  className,
}: {
  image: Float32Array | null;
  size: number;
  label: string;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const data = context.createImageData(size, size);
    for (let i = 0; i < size * size; i++) {
      const value = Math.round((image?.[i] ?? 0) * 255);
      data.data[i * 4] = value;
      data.data[i * 4 + 1] = value;
      data.data[i * 4 + 2] = value;
      data.data[i * 4 + 3] = 255;
    }
    context.putImageData(data, 0, 0);
  }, [image, size]);

  return (
    <canvas
      ref={ref}
      width={size}
      height={size}
      role="img"
      aria-label={label}
      className={cn(
        "block aspect-square w-full rounded border border-border bg-background [image-rendering:pixelated]",
        className,
      )}
    />
  );
}

/**
 * Os oito mapas da 1ª camada convolucional (14 × 14, depois de ReLU e max-pool) do
 * desenho atual. A escala é a mesma nos oito, para comparar a força de cada filtro.
 */
export function ActivationMaps({
  maps,
  count,
  size,
  mapLabel,
  groupLabel,
}: {
  maps: Float32Array | null;
  count: number;
  size: number;
  mapLabel: (n: number) => string;
  groupLabel: string;
}) {
  return (
    <ul aria-label={groupLabel} className="grid grid-cols-4 gap-2">
      {Array.from({ length: count }, (_, map) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: lista de comprimento fixo, nunca reordenada
        <li key={map}>
          <MapCanvas
            values={
              maps
                ? maps.subarray(map * size * size, (map + 1) * size * size)
                : null
            }
            max={maps ? Math.max(...maps, 1e-6) : 1}
            size={size}
            label={mapLabel(map + 1)}
          />
        </li>
      ))}
    </ul>
  );
}

function MapCanvas({
  values,
  max,
  size,
  label,
}: {
  values: Float32Array | null;
  max: number;
  size: number;
  label: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const data = context.createImageData(size, size);
    for (let i = 0; i < size * size; i++) {
      const t = Math.min(1, (values?.[i] ?? 0) / max);
      // Do fundo do site ao verde-limão: a intensidade é o que importa.
      data.data[i * 4] = Math.round(11 + t * (183 - 11));
      data.data[i * 4 + 1] = Math.round(13 + t * (243 - 13));
      data.data[i * 4 + 2] = Math.round(12 + t * (107 - 12));
      data.data[i * 4 + 3] = 255;
    }
    context.putImageData(data, 0, 0);
  }, [values, max, size]);

  return (
    <canvas
      ref={ref}
      width={size}
      height={size}
      role="img"
      aria-label={label}
      className="block aspect-square w-full rounded border border-border [image-rendering:pixelated]"
    />
  );
}

/** Linha do tempo do palpite: três linhas (uma por classe) ao longo do desenho. */
export function GuessTimeline({
  history,
  label,
}: {
  history: readonly (readonly number[])[];
  label: string;
}) {
  const width = 300;
  const height = 80;
  const points = (klass: number) =>
    history
      .map((probs, i) => {
        const x =
          history.length > 1 ? (i / (history.length - 1)) * width : width;
        const y = height - (probs[klass] ?? 0) * (height - 4) - 2;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={label}
      className="block h-auto w-full rounded border border-border bg-background"
    >
      <line
        x1="0"
        x2={width}
        y1={height / 2}
        y2={height / 2}
        stroke="var(--color-border)"
        strokeDasharray="3 4"
      />
      {history.length > 1
        ? ([0, 1, 2] as const).map((klass) => (
            <polyline
              key={klass}
              fill="none"
              stroke={classColors[klass]}
              strokeWidth="2"
              strokeDasharray={
                klass === 1 ? "6 3" : klass === 2 ? "2 3" : undefined
              }
              strokeLinejoin="round"
              points={points(klass)}
            />
          ))
        : null}
    </svg>
  );
}

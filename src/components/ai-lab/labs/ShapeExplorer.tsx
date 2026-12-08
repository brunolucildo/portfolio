"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { doodleMindSamples } from "@/config/doodleMindData";
import {
  BOARD_HEIGHT,
  BOARD_WIDTH,
  type Point,
  recognize,
  type Stroke,
} from "@/lib/doodlemind/shapenet";
import { cn } from "@/lib/utils/cn";
import { fill, formatNumber, toggleButton } from "./format";
import { PixelImage, ProbabilityBars, ShapeGlyph } from "./ShapeViews";
import { useShapeNet } from "./useShapeNet";

export type ShapeExplorerLabels = {
  samples: string;
  /** "{shape} {n}": nome da classe e número da amostra. */
  sample: string;
  seed: string;
  fraction: string;
  fractionValue: string;
  boardLabel: string;
  probabilities: string;
  sees: string;
  strip: string;
  stripNote: string;
  settled: string;
  neverSettled: string;
  stepLabel: string;
  loading: string;
  error: string;
  retry: string;
  classes: { circle: string; square: string; triangle: string };
};

type ShapeExplorerProps = {
  locale: string;
  labels: ShapeExplorerLabels;
};

const ink = "#15171a";
const paper = "#f4f5f1";
const ghost = "#c9ccc3";

/** Fração do contorno desenhada em cada passo do painel de palpites: 0,10 a 1,00 de 0,05 em 0,05. */
const steps = Array.from(
  { length: 19 },
  (_, i) => Math.round((0.1 + i * 0.05) * 100) / 100,
);

function toBoard(
  strokes: (typeof doodleMindSamples)[number]["strokes"],
): Stroke[] {
  return strokes.map((stroke) =>
    stroke.map(([x, y]) => ({
      x: BOARD_WIDTH / 2 + x * 280,
      y: BOARD_HEIGHT / 2 + y * 280,
    })),
  );
}

/** Corta os traços na fração `fraction` do comprimento total, como o gerador de teste. */
function cutStrokes(strokes: readonly Stroke[], fraction: number): Stroke[] {
  const lengths = strokes.map((stroke) =>
    stroke.reduce((sum, point, i) => {
      const previous = stroke[i - 1];
      return previous
        ? sum + Math.hypot(point.x - previous.x, point.y - previous.y)
        : sum;
    }, 0),
  );
  let left = lengths.reduce((a, b) => a + b, 0) * fraction;
  const out: Stroke[] = [];
  for (const stroke of strokes) {
    if (left <= 1e-9) break;
    const first = stroke[0] as Point;
    const part: Point[] = [first];
    for (let i = 1; i < stroke.length; i++) {
      const a = stroke[i - 1] as Point;
      const b = stroke[i] as Point;
      const distance = Math.hypot(b.x - a.x, b.y - a.y);
      if (distance <= left) {
        part.push(b);
        left -= distance;
      } else {
        const t = left / distance;
        part.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
        left = 0;
        break;
      }
    }
    out.push(part);
  }
  return out;
}

/**
 * Explorador de desenho incompleto (SPEC-017, LAB-RF-06): seis amostras reais do gerador do
 * repositório, cortadas em qualquer fração do contorno por um controle deslizante; a rede
 * opina a cada passo. O painel mostra o palpite em cada fração, para ver quando ele se firma.
 */
export function ShapeExplorer({ locale, labels }: ShapeExplorerProps) {
  const uid = useId();
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const model = useShapeNet(root);
  const [sampleIndex, setSampleIndex] = useState(0);
  const [percent, setPercent] = useState(100);
  const sample = doodleMindSamples[sampleIndex] ?? doodleMindSamples[0];
  const fraction = percent / 100;

  const names = [
    labels.classes.circle,
    labels.classes.square,
    labels.classes.triangle,
  ] as const;

  const full = useMemo(() => (sample ? toBoard(sample.strokes) : []), [sample]);
  const cut = useMemo(() => cutStrokes(full, fraction), [full, fraction]);
  const net = model.net;
  const result = useMemo(() => (net ? recognize(net, cut) : null), [net, cut]);

  // A resposta em cada fração, para o painel e para "a partir de quando acerta".
  const timeline = useMemo(() => {
    if (!net) return null;
    return steps.map((step) => recognize(net, cutStrokes(full, step)));
  }, [net, full]);

  const settledAt = useMemo(() => {
    if (!timeline || !sample) return null;
    let settled: number | null = null;
    for (let i = steps.length - 1; i >= 0; i--) {
      const item = timeline[i];
      if (item?.ready && item.best === sample.label) settled = steps[i] ?? null;
      else break;
    }
    return settled;
  }, [timeline, sample]);

  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext("2d");
    if (!element || !context) return;
    context.fillStyle = paper;
    context.fillRect(0, 0, BOARD_WIDTH, BOARD_HEIGHT);
    context.lineWidth = 7;
    context.lineCap = "round";
    context.lineJoin = "round";
    const stroke = (strokes: readonly Stroke[], color: string) => {
      context.strokeStyle = color;
      for (const item of strokes) {
        const first = item[0];
        if (!first) continue;
        context.beginPath();
        context.moveTo(first.x, first.y);
        for (const point of item.slice(1)) context.lineTo(point.x, point.y);
        context.stroke();
      }
    };
    stroke(full, ghost);
    stroke(cut, ink);
  }, [full, cut]);

  if (!sample) return null;

  const ready = result?.ready ?? false;
  const best = ready ? (result?.best ?? 0) : null;

  return (
    <div ref={root} data-lab="shape-explorer" className="@container space-y-6">
      <fieldset className="m-0 flex min-w-0 flex-wrap gap-2 border-0 p-0">
        <legend className="mb-2 text-small font-medium text-foreground">
          {labels.samples}
        </legend>
        {doodleMindSamples.map((item, index) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={index === sampleIndex}
            onClick={() => setSampleIndex(index)}
            className={cn(toggleButton(index === sampleIndex), "gap-2")}
          >
            <ShapeGlyph label={item.label} className="size-5" />
            {fill(labels.sample, {
              shape: names[item.label],
              n: index % 2 === 0 ? 1 : 2,
            })}
          </button>
        ))}
      </fieldset>

      <div className="grid gap-6 @2xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] @2xl:gap-8">
        <div>
          <div className="overflow-hidden rounded-lg border border-border">
            <canvas
              ref={canvas}
              width={BOARD_WIDTH}
              height={BOARD_HEIGHT}
              role="img"
              aria-label={labels.boardLabel}
              className="block aspect-[4/3] w-full bg-[#f4f5f1]"
            />
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            <label
              htmlFor={`${uid}-fraction`}
              className="text-small font-medium text-foreground"
            >
              {labels.fraction}:{" "}
              <span className="tabular-nums text-primary">
                {fill(labels.fractionValue, {
                  value: formatNumber(fraction, locale, 2),
                })}
              </span>
            </label>
            <input
              id={`${uid}-fraction`}
              type="range"
              min={10}
              max={100}
              step={1}
              value={percent}
              onChange={(event) => setPercent(Number(event.target.value))}
              aria-valuetext={fill(labels.fractionValue, {
                value: formatNumber(fraction, locale, 2),
              })}
              className="h-11 min-w-48 flex-1 accent-(--color-primary)"
            />
          </div>
          <p className="mt-1 text-small text-muted max-w-[30rem]">
            {fill(labels.seed, { seed: sample.seed })}
          </p>
        </div>

        <div className="min-w-0 space-y-6">
          <ProbabilityBars
            label={labels.probabilities}
            probs={result?.probs ?? [1 / 3, 1 / 3, 1 / 3]}
            names={names}
            locale={locale}
            highlight={best}
            muted={!ready}
          />
          <div className="grid gap-4 sm:grid-cols-[8rem_minmax(0,1fr)] sm:items-start">
            <section>
              <h3 className="text-small font-medium text-muted">
                {labels.sees}
              </h3>
              <PixelImage
                image={result?.image ?? null}
                size={28}
                label={labels.sees}
                className="mt-2"
              />
            </section>
            <section>
              <h3 className="text-small font-medium text-muted">
                {labels.strip}
              </h3>
              <ol
                aria-label={labels.strip}
                className="mt-2 grid grid-cols-[repeat(19,minmax(0,1fr))] gap-px"
              >
                {steps.map((step, i) => {
                  const item = timeline?.[i];
                  const label = item?.ready ? (item.best as 0 | 1 | 2) : null;
                  const current = Math.abs(step - fraction) < 0.025;
                  return (
                    <li
                      key={step}
                      title={fill(labels.stepLabel, {
                        value: formatNumber(step, locale, 2),
                        shape: label === null ? "—" : names[label],
                      })}
                      className={cn(
                        "grid aspect-square place-items-center rounded-sm border border-border bg-surface",
                        current && "border-primary",
                      )}
                    >
                      {label === null ? null : (
                        <ShapeGlyph label={label} className="size-full p-px" />
                      )}
                      <span className="sr-only">
                        {fill(labels.stepLabel, {
                          value: formatNumber(step, locale, 2),
                          shape: label === null ? "—" : names[label],
                        })}
                      </span>
                    </li>
                  );
                })}
              </ol>
              <p className="mt-2 text-small text-muted max-w-[30rem]">
                {settledAt === null
                  ? timeline
                    ? labels.neverSettled
                    : " "
                  : fill(labels.settled, {
                      value: formatNumber(settledAt, locale, 2),
                    })}
              </p>
            </section>
          </div>
          <p className="text-small text-muted max-w-[30rem]">
            {labels.stripNote}
          </p>
          {model.status === "error" ? (
            <p className="text-small text-error max-w-[30rem]">
              {labels.error}{" "}
              <button
                type="button"
                onClick={model.retry}
                className="text-primary underline underline-offset-4"
              >
                {labels.retry}
              </button>
            </p>
          ) : null}
          {model.status === "loading" ? (
            <p className="text-small text-muted max-w-[30rem]">
              {labels.loading}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

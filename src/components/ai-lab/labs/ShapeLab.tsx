"use client";

import {
  type PointerEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  BOARD_HEIGHT,
  BOARD_WIDTH,
  type Recognition,
  recognize,
  type Stroke,
} from "@/lib/doodlemind/shapenet";
import { fill, formatNumber, labButton } from "./format";
import {
  ActivationMaps,
  GuessTimeline,
  PixelImage,
  ProbabilityBars,
  ShapeGlyph,
} from "./ShapeViews";
import { useShapeNet } from "./useShapeNet";

export type ShapeLabLabels = {
  boardLabel: string;
  hint: string;
  undo: string;
  clear: string;
  loading: string;
  error: string;
  retry: string;
  needInk: string;
  guess: string;
  unsure: string;
  /** "{level}, {value}": nível e número de 0 a 1. */
  confidence: string;
  high: string;
  mid: string;
  low: string;
  probabilities: string;
  timeline: string;
  sees: string;
  seesNote: string;
  maps: string;
  mapLabel: string;
  footer: string;
  announce: string;
  classes: { circle: string; square: string; triangle: string };
};

type ShapeLabProps = {
  locale: string;
  labels: ShapeLabLabels;
};

/** Abaixo desta probabilidade a interface diz que ainda não sabe (como o aplicativo). */
const SURE = 0.6;
const HIGH = 0.85;
const THROTTLE_MS = 70;

const ink = "#15171a";
const paper = "#f4f5f1";

type View = {
  result: Recognition;
  conv1: Float32Array | null;
};

/**
 * Laboratório do DoodleMind (SPEC-017, LAB-RF-04 e LAB-RF-07): o usuário desenha na lousa
 * e a ShapeNet com os pesos reais opina ao vivo. O pré-processamento e a rede são os do
 * repositório (`src/lib/doodlemind/`); nada do que se desenha sai do navegador.
 */
export function ShapeLab({ locale, labels }: ShapeLabProps) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const strokes = useRef<Stroke[]>([]);
  const drawing = useRef(false);
  const timer = useRef<number | null>(null);
  const lastKey = useRef("");
  const model = useShapeNet(root);
  const net = model.net;

  const [view, setView] = useState<View | null>(null);
  const [history, setHistory] = useState<number[][]>([]);
  const [strokeCount, setStrokeCount] = useState(0);
  const [announcement, setAnnouncement] = useState("");

  const { circle, square, triangle } = labels.classes;
  // Estável entre renderizações: `run` depende dele e o efeito abaixo depende de `run`.
  const names = useMemo(
    () => [circle, square, triangle] as const,
    [circle, square, triangle],
  );

  const paint = useCallback(() => {
    const element = canvas.current;
    const context = element?.getContext("2d");
    if (!element || !context) return;
    context.fillStyle = paper;
    context.fillRect(0, 0, BOARD_WIDTH, BOARD_HEIGHT);
    context.strokeStyle = ink;
    context.fillStyle = ink;
    context.lineWidth = 7;
    context.lineCap = "round";
    context.lineJoin = "round";
    for (const stroke of strokes.current) {
      const first = stroke[0];
      if (!first) continue;
      context.beginPath();
      context.moveTo(first.x, first.y);
      for (const point of stroke.slice(1)) context.lineTo(point.x, point.y);
      if (stroke.length === 1) context.lineTo(first.x + 0.1, first.y);
      context.stroke();
    }
  }, []);

  useEffect(() => {
    paint();
  }, [paint]);

  const run = useCallback(() => {
    timer.current = null;
    if (!net) return;
    const result = recognize(net, strokes.current);
    setView({
      result,
      conv1: result.inference ? result.inference.conv1.slice() : null,
    });
    if (result.ready) {
      setHistory((previous) => [...previous.slice(-119), result.probs]);
      const sure = result.confidence >= SURE;
      const key = sure ? String(result.best) : "unsure";
      if (key !== lastKey.current) {
        lastKey.current = key;
        setAnnouncement(
          sure
            ? fill(labels.announce, {
                shape: names[result.best] ?? "",
                value: formatNumber(result.confidence, locale, 2),
              })
            : labels.unsure,
        );
      }
    }
  }, [net, labels.announce, labels.unsure, locale, names]);

  const schedule = useCallback(() => {
    if (timer.current === null) {
      timer.current = window.setTimeout(run, THROTTLE_MS);
    }
  }, [run]);

  // Quando os pesos chegam depois de o usuário já ter desenhado, opina logo.
  useEffect(() => {
    if (net && strokes.current.length > 0) run();
  }, [net, run]);

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );

  const toBoard = (event: PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) * BOARD_WIDTH) / rect.width,
      y: ((event.clientY - rect.top) * BOARD_HEIGHT) / rect.height,
    };
  };

  const onDown = (event: PointerEvent<HTMLCanvasElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drawing.current = true;
    strokes.current.push([toBoard(event)]);
    setStrokeCount(strokes.current.length);
    paint();
    schedule();
  };

  const onMove = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const stroke = strokes.current[strokes.current.length - 1];
    const context = canvas.current?.getContext("2d");
    if (!stroke || !context) return;
    const samples = event.nativeEvent.getCoalescedEvents?.() ?? [
      event.nativeEvent,
    ];
    const rect = event.currentTarget.getBoundingClientRect();
    for (const sample of samples.length > 0 ? samples : [event.nativeEvent]) {
      const point = {
        x: ((sample.clientX - rect.left) * BOARD_WIDTH) / rect.width,
        y: ((sample.clientY - rect.top) * BOARD_HEIGHT) / rect.height,
      };
      const last = stroke[stroke.length - 1];
      if (last && Math.hypot(point.x - last.x, point.y - last.y) < 1) continue;
      if (last) {
        context.beginPath();
        context.moveTo(last.x, last.y);
        context.lineTo(point.x, point.y);
        context.stroke();
      }
      stroke.push(point);
    }
    schedule();
  };

  const onUp = () => {
    drawing.current = false;
  };

  const reset = () => {
    strokes.current = [];
    lastKey.current = "";
    setStrokeCount(0);
    setHistory([]);
    setView(null);
    setAnnouncement("");
    paint();
  };

  const undo = () => {
    strokes.current = strokes.current.slice(0, -1);
    setStrokeCount(strokes.current.length);
    paint();
    if (strokes.current.length === 0) {
      reset();
      return;
    }
    setHistory([]);
    lastKey.current = "";
    run();
  };

  const result = view?.result ?? null;
  const ready = result?.ready ?? false;
  const sure = ready && (result?.confidence ?? 0) >= SURE;
  const best = ready ? (result?.best ?? 0) : null;
  const level = !result?.ready
    ? ""
    : result.confidence >= HIGH
      ? labels.high
      : result.confidence >= SURE
        ? labels.mid
        : labels.low;

  let statusText = labels.hint;
  if (model.status === "error") statusText = labels.error;
  else if (model.status === "loading" || model.status === "idle") {
    statusText = strokeCount > 0 ? labels.loading : labels.hint;
  } else if (strokeCount > 0 && !ready) statusText = labels.needInk;

  return (
    <div
      ref={root}
      data-lab="shape-lab"
      data-model-status={model.status}
      className="grid gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-8"
    >
      <div>
        <div className="overflow-hidden rounded-lg border border-border">
          <canvas
            ref={canvas}
            width={BOARD_WIDTH}
            height={BOARD_HEIGHT}
            role="img"
            aria-label={labels.boardLabel}
            data-stroke-count={strokeCount}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            className="block aspect-[4/3] w-full cursor-crosshair touch-none bg-[#f4f5f1]"
          />
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button
            type="button"
            className={labButton}
            onClick={undo}
            aria-disabled={strokeCount === 0}
          >
            {labels.undo}
          </button>
          <button
            type="button"
            className={labButton}
            onClick={reset}
            aria-disabled={strokeCount === 0}
          >
            {labels.clear}
          </button>
          <p className="min-w-0 flex-1 text-small text-muted">{statusText}</p>
          {model.status === "error" ? (
            <button type="button" className={labButton} onClick={model.retry}>
              {labels.retry}
            </button>
          ) : null}
        </div>
      </div>

      <div className="min-w-0 space-y-6">
        <section aria-label={labels.guess}>
          <h3 className="text-small font-medium text-muted">{labels.guess}</h3>
          <div className="mt-3 flex items-center gap-4 rounded-lg border border-border bg-surface p-4">
            <div className="grid size-14 shrink-0 place-items-center rounded-md border border-border bg-background">
              {best !== null && sure ? (
                <ShapeGlyph label={best as 0 | 1 | 2} className="size-8" />
              ) : (
                <span aria-hidden="true" className="text-h3 text-muted">
                  ?
                </span>
              )}
            </div>
            <div className="min-w-0">
              <p
                data-testid="shape-guess"
                data-guess={sure && best !== null ? String(best) : "none"}
                className="text-h4 text-foreground"
              >
                {sure && best !== null
                  ? names[best]
                  : ready
                    ? labels.unsure
                    : "—"}
              </p>
              <p className="text-small text-muted max-w-[30rem]">
                {ready && result
                  ? fill(labels.confidence, {
                      level,
                      value: formatNumber(result.confidence, locale, 2),
                    })
                  : " "}
              </p>
            </div>
          </div>
          <p className="sr-only" aria-live="polite">
            {announcement}
          </p>
        </section>

        <ProbabilityBars
          label={labels.probabilities}
          probs={result?.probs ?? [1 / 3, 1 / 3, 1 / 3]}
          names={names}
          locale={locale}
          highlight={sure ? best : null}
          muted={!ready}
        />

        <section>
          <h3 className="text-small font-medium text-muted">
            {labels.timeline}
          </h3>
          <div className="mt-2">
            <GuessTimeline history={history} label={labels.timeline} />
          </div>
        </section>

        <div className="grid gap-4 sm:grid-cols-[8rem_minmax(0,1fr)] sm:items-start">
          <section>
            <h3 className="text-small font-medium text-muted">{labels.sees}</h3>
            <PixelImage
              image={result?.image ?? null}
              size={28}
              label={labels.sees}
              className="mt-2"
            />
          </section>
          <section>
            <h3 className="text-small font-medium text-muted">{labels.maps}</h3>
            <div className="mt-2">
              <ActivationMaps
                maps={view?.conv1 ?? null}
                count={8}
                size={14}
                groupLabel={labels.maps}
                mapLabel={(n) => fill(labels.mapLabel, { n })}
              />
            </div>
          </section>
        </div>
        <p className="text-small text-muted max-w-[30rem]">{labels.seesNote}</p>
      </div>

      <p className="text-small text-muted lg:col-span-2 max-w-[30rem]">
        {net
          ? fill(labels.footer, {
              hash: net.weightsHash,
              params: formatNumber(net.paramCount, locale, 0),
            })
          : " "}
      </p>
    </div>
  );
}

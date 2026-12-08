"use client";

import { useState } from "react";
import { type DoodleSplitKey, doodleMindSplits } from "@/config/doodleMindData";
import { cn } from "@/lib/utils/cn";
import { fill, formatInteger, formatNumber, toggleButton } from "./format";
import { ShapeGlyph } from "./ShapeViews";

export type DoodleEvaluationLabels = {
  splits: string;
  split: { val: string; test: string; testHard: string };
  splitNote: { val: string; test: string; testHard: string };
  summary: string;
  matrixTitle: string;
  matrixCaption: string;
  real: string;
  predicted: string;
  completionTitle: string;
  completionCaption: string;
  /** "{lo} a {hi}": faixa do contorno já desenhado. */
  range: string;
  rangeFirst: string;
  countOf: string;
  classes: { circle: string; square: string; triangle: string };
};

type DoodleEvaluationProps = {
  locale: string;
  labels: DoodleEvaluationLabels;
};

const splitKeys: DoodleSplitKey[] = ["val", "test", "testHard"];

/**
 * Avaliação do DoodleMind (SPEC-017, LAB-RF-09), de `evidence/evaluation.json`: matriz de
 * confusão em contagens (a cor só reforça a proporção da linha; o número está em cada
 * célula) e acerto por quanto do contorno já foi desenhado, como "X de Y". A alternância
 * muda a divisão: validação, teste e teste difícil.
 */
export function DoodleEvaluation({ locale, labels }: DoodleEvaluationProps) {
  const [key, setKey] = useState<DoodleSplitKey>("test");
  const split = doodleMindSplits[key];
  const names = [
    labels.classes.circle,
    labels.classes.square,
    labels.classes.triangle,
  ] as const;
  const count = (value: number, total: number) =>
    fill(labels.countOf, {
      count: formatInteger(value, locale),
      total: formatInteger(total, locale),
    });

  return (
    <div
      data-lab="doodle-evaluation"
      data-split={key}
      className="@container max-w-full"
    >
      <fieldset className="m-0 flex min-w-0 flex-wrap gap-2 border-0 p-0">
        <legend className="sr-only">{labels.splits}</legend>
        {splitKeys.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={item === key}
            onClick={() => setKey(item)}
            className={toggleButton(item === key)}
          >
            {labels.split[item]}
          </button>
        ))}
      </fieldset>
      <p className="mt-3 text-small text-muted max-w-[30rem]">
        {labels.splitNote[key]}
      </p>
      <p
        className="mt-3 text-body-lg text-foreground"
        aria-live="polite"
        data-testid="split-summary"
      >
        {fill(labels.summary, {
          correct: formatInteger(split.correct, locale),
          total: formatInteger(split.n, locale),
          loss: formatNumber(split.loss, locale, 4),
        })}
      </p>

      <div className="mt-6 grid gap-8 @2xl:grid-cols-2">
        <div className="min-w-0">
          <h3 className="text-small font-medium text-foreground">
            {labels.matrixTitle}
          </h3>
          <section
            aria-label={labels.matrixTitle}
            // biome-ignore lint/a11y/noNoninteractiveTabindex: a matriz rola na horizontal em telas estreitas e o bloco precisa de foco para ser operado pelo teclado
            tabIndex={0}
            className="mt-3 overflow-x-auto rounded-lg border border-border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <table className="w-full text-left text-small">
              <caption className="border-t border-border bg-surface px-3 py-2 text-left text-small text-muted [caption-side:bottom]">
                {labels.matrixCaption}
              </caption>
              <thead>
                <tr className="border-b border-border">
                  <th scope="col" className="px-3 py-2 font-normal text-muted">
                    <span className="block">{labels.real} ↓</span>
                    <span className="block">{labels.predicted} →</span>
                  </th>
                  {names.map((name, index) => (
                    <th
                      key={name}
                      scope="col"
                      className="px-3 py-2 font-medium text-foreground"
                    >
                      <span className="flex items-center gap-2">
                        <ShapeGlyph
                          label={index as 0 | 1 | 2}
                          className="size-4"
                        />
                        {name}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {split.confusion.map((row, rowIndex) => {
                  const total = row.reduce((a, b) => a + b, 0);
                  return (
                    <tr
                      key={names[rowIndex]}
                      className="border-b border-border"
                    >
                      <th
                        scope="row"
                        className="px-3 py-2 font-medium text-foreground"
                      >
                        <span className="flex items-center gap-2">
                          <ShapeGlyph
                            label={rowIndex as 0 | 1 | 2}
                            className="size-4"
                          />
                          {names[rowIndex]}
                        </span>
                      </th>
                      {row.map((value, column) => (
                        <td
                          key={names[column]}
                          className={cn(
                            "px-3 py-2 tabular-nums text-foreground",
                            rowIndex === column && "font-semibold",
                          )}
                          style={{
                            background: `rgb(183 243 107 / ${(0.06 + 0.34 * (value / total)).toFixed(3)})`,
                          }}
                        >
                          {formatInteger(value, locale)}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        </div>

        <div className="min-w-0">
          <h3 className="text-small font-medium text-foreground">
            {labels.completionTitle}
          </h3>
          <ul className="mt-3 space-y-3">
            {split.byCompletion.map((bucket) => {
              const text =
                bucket.lo === 0
                  ? fill(labels.rangeFirst, {
                      hi: formatNumber(bucket.hi, locale, 1),
                    })
                  : fill(labels.range, {
                      lo: formatNumber(bucket.lo, locale, 1),
                      hi: formatNumber(bucket.hi, locale, 1),
                    });
              return (
                <li
                  key={bucket.hi}
                  className="grid grid-cols-[8.5rem_minmax(0,1fr)] items-center gap-3 text-small"
                >
                  <span className="text-muted">{text}</span>
                  <span className="flex min-w-0 items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="block h-2.5 min-w-0 flex-1 overflow-hidden rounded-full bg-border"
                    >
                      <span
                        className="block h-full rounded-full bg-primary"
                        style={{
                          width: `${((bucket.correct / bucket.n) * 100).toFixed(1)}%`,
                        }}
                      />
                    </span>
                    <span className="shrink-0 tabular-nums text-foreground">
                      {count(bucket.correct, bucket.n)}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-small text-muted max-w-[30rem]">
            {labels.completionCaption}
          </p>
        </div>
      </div>
    </div>
  );
}

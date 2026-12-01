"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { buttonStyles } from "@/components/ui/Button";
import { cn } from "@/lib/utils/cn";

export type PlayerLine = {
  role: "command" | "output" | "omission";
  text: string;
};

type Phase = "static" | "armed" | "playing" | "done";

type TerminalPlayerProps = {
  lines: readonly PlayerLine[];
  kindLabel: string;
  lang: string;
  labels: { skip: string; replay: string };
};

/** Duração total máxima da reprodução (ILU-RF-07). */
const totalMs = 5000;

/**
 * Bloco do terminal (SPEC-016, ILU-RF-06 a ILU-RF-08). O texto completo está sempre no
 * HTML do servidor, em um `<pre><code>` selecionável: sem JavaScript ou com
 * `prefers-reduced-motion` o bloco fica completo e estático. Com JavaScript e sem
 * essa preferência, quando metade do bloco entra na janela o comando é "digitado" e as
 * linhas aparecem em sequência, uma vez, em até 5 segundos. Só a opacidade muda (as
 * linhas ainda não reveladas continuam na árvore de acessibilidade e a área é
 * reservada). Nada é executado: é só a reprodução de linhas que já existem.
 */
export function TerminalPlayer({
  lines,
  kindLabel,
  lang,
  labels,
}: TerminalPlayerProps) {
  const [phase, setPhase] = useState<Phase>("static");
  // Última linha revelada por inteiro e caracteres já digitados do comando (linha 0).
  const [cursor, setCursor] = useState(lines.length - 1);
  const [typed, setTyped] = useState(Number.POSITIVE_INFINITY);
  const [enabled, setEnabled] = useState(false);
  const bodyRef = useRef<HTMLElement>(null);
  const timers = useRef<number[]>([]);
  const started = useRef(false);

  const clear = useCallback(() => {
    for (const timer of timers.current) window.clearTimeout(timer);
    timers.current = [];
  }, []);

  const play = useCallback(() => {
    clear();
    setPhase("playing");
    setCursor(0);
    setTyped(0);

    const command = lines[0]?.text ?? "";
    const perChar = Math.max(
      8,
      Math.min(30, 1100 / Math.max(command.length, 1)),
    );
    let elapsed = 0;
    for (let n = 1; n <= command.length; n++) {
      elapsed += perChar;
      timers.current.push(window.setTimeout(() => setTyped(n), elapsed));
    }
    elapsed += 250;
    const rest = Math.max(lines.length - 1, 1);
    const perLine = Math.min(220, (totalMs - 200 - elapsed) / rest);
    for (let i = 1; i < lines.length; i++) {
      elapsed += perLine;
      timers.current.push(window.setTimeout(() => setCursor(i), elapsed));
    }
    timers.current.push(
      window.setTimeout(() => setPhase("done"), elapsed + 100),
    );
  }, [clear, lines]);

  const skip = useCallback(() => {
    clear();
    setCursor(lines.length - 1);
    setTyped(Number.POSITIVE_INFINITY);
    setPhase("done");
  }, [clear, lines.length]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setEnabled(true);
    setPhase("armed");
    setCursor(-1);
    setTyped(0);

    const body = bodyRef.current;
    const start = () => {
      if (started.current) return;
      started.current = true;
      play();
    };
    if (!body || typeof IntersectionObserver === "undefined") {
      start();
      return clear;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          start();
        }
      },
      { threshold: 0.5 },
    );
    observer.observe(body);
    return () => {
      observer.disconnect();
      clear();
    };
  }, [clear, play]);

  return (
    <div data-terminal-state={phase}>
      <div className="flex min-h-12 items-center justify-between gap-3 border-b border-border px-4 py-1 text-small text-muted">
        <span>{kindLabel}</span>
        {enabled && phase === "playing" ? (
          <button
            type="button"
            onClick={skip}
            className={cn(
              buttonStyles({ variant: "ghost", size: "md" }),
              "cursor-pointer px-3",
            )}
          >
            {labels.skip}
          </button>
        ) : null}
        {enabled && phase === "done" ? (
          <button
            type="button"
            onClick={() => {
              started.current = true;
              play();
            }}
            className={cn(
              buttonStyles({ variant: "ghost", size: "md" }),
              "cursor-pointer px-3",
            )}
          >
            {labels.replay}
          </button>
        ) : null}
      </div>
      <section
        ref={bodyRef}
        aria-label={kindLabel}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: linhas longas rolam na horizontal e o bloco precisa de foco para ser operado pelo teclado
        tabIndex={0}
        className="overflow-x-auto px-4 py-4"
      >
        <pre className="font-mono text-small leading-[1.25] text-foreground [font-variant-ligatures:none]">
          <code lang={lang} data-terminal-output="">
            {lines.map((line, index) => {
              const hidden = index > cursor;
              if (line.role === "command") {
                const count = Math.min(typed, line.text.length);
                return (
                  <span
                    // biome-ignore lint/suspicious/noArrayIndexKey: as linhas são fixas e só mudam de estado
                    key={index}
                    data-line="command"
                    className={cn(
                      "block whitespace-pre before:mr-2 before:text-primary before:content-['$']",
                      hidden && count === 0 && "opacity-0",
                    )}
                  >
                    <span>{line.text.slice(0, count)}</span>
                    <span className="opacity-0">{line.text.slice(count)}</span>
                  </span>
                );
              }
              return (
                <span
                  // biome-ignore lint/suspicious/noArrayIndexKey: as linhas são fixas e só mudam de estado
                  key={index}
                  data-line={line.role}
                  className={cn(
                    "block min-h-[1.25em] whitespace-pre",
                    line.role === "omission" && "text-muted",
                    hidden && "opacity-0",
                  )}
                >
                  {line.text}
                </span>
              );
            })}
          </code>
        </pre>
      </section>
    </div>
  );
}

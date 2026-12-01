"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { buttonStyles } from "@/components/ui/Button";
import { cn } from "@/lib/utils/cn";

type DemoState = "idle" | "loading" | "playing" | "error";

type ProjectDemoPlayerProps = {
  poster: string;
  gif: string;
  width: number;
  height: number;
  alt: string;
  labels: { play: string; pause: string; error: string };
};

/**
 * Demonstração em GIF com reprodução sob controle de quem lê (SPEC-015, RLX-RF-09
 * a RLX-RF-11). A página mostra o quadro estático (o primeiro quadro do GIF); o GIF
 * só é pedido à rede depois do clique em "Play demo" e só é exibido quando já está
 * baixado, para a figura não mudar de tamanho nem piscar. "Pause demo" devolve o
 * quadro estático. Nada anima sozinho, com ou sem `prefers-reduced-motion`. Sem
 * JavaScript, o botão não existe (o componente só o monta depois da hidratação).
 */
export function ProjectDemoPlayer({
  poster,
  gif,
  width,
  height,
  alt,
  labels,
}: ProjectDemoPlayerProps) {
  const [state, setState] = useState<DemoState>("idle");
  const [run, setRun] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  // Cada reprodução usa uma URL própria, para o GIF recomeçar do primeiro quadro.
  const source = run > 1 ? `${gif}?play=${run}` : gif;

  function play() {
    if (state === "loading") return;
    const nextRun = run + 1;
    const url = nextRun > 1 ? `${gif}?play=${nextRun}` : gif;
    setState("loading");
    const probe = new window.Image();
    probe.onload = () => {
      setRun(nextRun);
      setState("playing");
    };
    probe.onerror = () => setState("error");
    probe.src = url;
  }

  const playing = state === "playing";
  const frame = "h-auto w-full rounded-lg border border-border";
  // Proporção fixa: o quadro estático (otimizado) e o GIF ocupam exatamente a mesma área.
  const ratio = { aspectRatio: `${width} / ${height}` };

  return (
    <div data-demo-state={state}>
      <div className="relative w-full max-w-60">
        {playing ? (
          <Image
            key={source}
            src={source}
            alt={alt}
            width={width}
            height={height}
            unoptimized
            className={frame}
            style={ratio}
          />
        ) : (
          <Image
            src={poster}
            alt={alt}
            width={width}
            height={height}
            sizes="240px"
            className={frame}
            style={ratio}
          />
        )}
        {mounted ? (
          <div
            className={cn(
              "absolute inset-x-0 flex justify-center",
              playing ? "bottom-3" : "top-1/2 -translate-y-1/2",
            )}
          >
            <button
              type="button"
              onClick={playing ? () => setState("idle") : play}
              aria-busy={state === "loading" || undefined}
              className={cn(
                buttonStyles({ variant: "secondary", size: "md" }),
                "cursor-pointer bg-background/85 backdrop-blur-sm",
              )}
            >
              <span aria-hidden="true">{playing ? "❚❚" : "▶"}</span>
              {playing ? labels.pause : labels.play}
            </button>
          </div>
        ) : null}
      </div>
      <p
        role="status"
        className={cn(state === "error" && "mt-2 text-small text-muted")}
      >
        {state === "error" ? labels.error : null}
      </p>
    </div>
  );
}

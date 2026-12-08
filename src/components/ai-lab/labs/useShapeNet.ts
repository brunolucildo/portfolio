"use client";

import { type RefObject, useCallback, useEffect, useState } from "react";
import { type SerializedShapeNet, ShapeNet } from "@/lib/doodlemind/shapenet";

/**
 * Arquivo dos pesos treinados (`models/doodlemind.json` do repositório, 275 KB). É a única
 * busca de rede das demonstrações (SPEC-017, seção 2.2): mesmo domínio, uma vez por
 * visita, e só quando uma demonstração entra na janela.
 */
const modelUrl = "/models/doodlemind-shapenet.json";

let cached: Promise<ShapeNet> | null = null;

function loadModel(): Promise<ShapeNet> {
  if (!cached) {
    cached = fetch(modelUrl)
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json() as Promise<SerializedShapeNet>;
      })
      .then((data) => new ShapeNet(data));
    cached.catch(() => {
      cached = null;
    });
  }
  return cached;
}

export type ModelState =
  | { status: "idle" | "loading" | "error"; net: null }
  | { status: "ready"; net: ShapeNet };

/**
 * Carrega a ShapeNet quando o elemento entra na janela (LAB-RF-16). `retry` tenta de novo
 * depois de uma falha; várias demonstrações na mesma página compartilham o mesmo arquivo.
 */
export function useShapeNet(target: RefObject<Element | null>) {
  const [state, setState] = useState<ModelState>({ status: "idle", net: null });
  const [attempt, setAttempt] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = target.current;
    if (!element || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [target]);

  // `attempt` muda quando o usuário pede para tentar de novo e refaz a busca.
  // biome-ignore lint/correctness/useExhaustiveDependencies: attempt só reinicia a busca
  useEffect(() => {
    if (!visible) return;
    let cancelled = false;
    setState({ status: "loading", net: null });
    loadModel().then(
      (net) => {
        if (!cancelled) setState({ status: "ready", net });
      },
      () => {
        if (!cancelled) setState({ status: "error", net: null });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [visible, attempt]);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);
  return { ...state, retry };
}

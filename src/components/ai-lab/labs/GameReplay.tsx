"use client";

import {
  type KeyboardEvent,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { type ReplayGame, replayGames } from "@/config/invencibleData";
import {
  type Board,
  capturedPieces,
  isWhite,
  type Piece,
  positionsOf,
  squareIndex,
} from "@/lib/invencible/board";
import { cn } from "@/lib/utils/cn";
import { fill, labButton } from "./format";

export type GameReplayLabels = {
  game: string;
  groupNetwork: string;
  groupSearch: string;
  /** "{opponent}, {color}: {outcome}": texto de cada partida no seletor. */
  option: string;
  summary: string;
  white: string;
  black: string;
  win: string;
  draw: string;
  loss: string;
  bots: readonly [string, string, string, string, string, string];
  boardLabel: string;
  first: string;
  previous: string;
  play: string;
  pause: string;
  next: string;
  last: string;
  position: string;
  positionValue: string;
  moves: string;
  start: string;
  announce: string;
  captured: string;
  capturedBy: string;
  nothing: string;
  keys: string;
  reducedMotion: string;
  networkSide: string;
  checkmate: string;
};

type GameReplayProps = {
  labels: GameReplayLabels;
};

const light = "#2c352e";
const dark = "#1b221d";
const files = "abcdefgh";

/** Partida mostrada de início: a rede com busca vence um bot de busca (o caso mais forte). */
function defaultGame(): number {
  const index = replayGames.findIndex(
    (game) =>
      game.player === "networkSearch" &&
      game.bot >= 4 &&
      game.outcome === "win",
  );
  return Math.max(index, 0);
}

function PieceMark({ piece, x, y }: { piece: Piece; x: number; y: number }) {
  const white = isWhite(piece);
  return (
    <g transform={`translate(${x + 0.5} ${y + 0.5})`}>
      <circle
        r="0.4"
        fill={white ? "#f3f5f2" : "#0b0d0c"}
        stroke={white ? "#929a91" : "#c9ccc3"}
        strokeWidth="0.05"
      />
      <text
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="0.44"
        fontWeight="700"
        fill={white ? "#0b0d0c" : "#f3f5f2"}
        style={{ fontFamily: "var(--font-display), system-ui, sans-serif" }}
      >
        {piece.toUpperCase()}
      </text>
    </g>
  );
}

/**
 * Replay das partidas gravadas do Invencible AI (SPEC-017, LAB-RF-10): tabuleiro, lista
 * de lances clicável, controles, controle deslizante e atalhos de seta. As 24 partidas são
 * as de `evidence/episodes.txt`, refeitas com o motor do repositório; nada é jogado ou
 * calculado aqui. A rede fica embaixo, seja qual for a cor.
 */
export function GameReplay({ labels }: GameReplayProps) {
  const uid = useId();
  const [gameIndex, setGameIndex] = useState(defaultGame);
  const game = replayGames[gameIndex] as ReplayGame;
  const sans = useMemo(() => game.san.split(" "), [game]);
  const boards = useMemo(() => positionsOf(game.uci.split(" ")), [game]);
  const ucis = useMemo(() => game.uci.split(" "), [game]);
  const total = sans.length;
  const [ply, setPly] = useState(total);
  const [playing, setPlaying] = useState(false);
  const [reduced, setReduced] = useState(false);
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(query.matches);
    const onChange = () => setReduced(query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setPly((current) => {
        if (current >= total) {
          setPlaying(false);
          return current;
        }
        return current + 1;
      });
    }, 750);
    return () => window.clearInterval(id);
  }, [playing, total]);

  // Mantém o lance atual visível na lista sem rolar a página.
  // biome-ignore lint/correctness/useExhaustiveDependencies: o efeito lê o DOM (aria-current), que muda com `ply`
  useEffect(() => {
    const list = listRef.current;
    const current = list?.querySelector<HTMLElement>('[aria-current="step"]');
    if (!list || !current) return;
    const top = current.offsetTop - list.offsetTop;
    if (
      top < list.scrollTop ||
      top + current.offsetHeight > list.scrollTop + list.clientHeight
    ) {
      list.scrollTop = top - list.clientHeight / 2;
    }
  }, [ply]);

  const board: Board = boards[ply] as Board;
  const flipped = game.networkColor === "black";
  const lastMove = ply > 0 ? ucis[ply - 1] : undefined;
  const lastFrom = lastMove ? squareIndex(lastMove.slice(0, 2)) : -1;
  const lastTo = lastMove ? squareIndex(lastMove.slice(2, 4)) : -1;
  const lost = capturedPieces(board);

  const colorLabel =
    game.networkColor === "white" ? labels.white : labels.black;
  const outcomeLabel = labels[game.outcome];
  const opponent = labels.bots[game.bot] ?? "";
  const moveText = (index: number) => {
    const san = sans[index] ?? "";
    const number = Math.floor(index / 2) + 1;
    return `${number}${index % 2 === 0 ? "." : "…"} ${san}`;
  };

  const chooseGame = (index: number) => {
    setGameIndex(index);
    setPlaying(false);
    setPly(replayGames[index]?.san.split(" ").length ?? 1);
  };

  const go = (target: number) => {
    setPlaying(false);
    setPly(Math.min(total, Math.max(0, target)));
  };

  const togglePlay = () => {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (ply >= total) setPly(0);
    setPlaying(true);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    if (target.closest("select, input, textarea")) return;
    if (event.key === "ArrowRight") go(ply + 1);
    else if (event.key === "ArrowLeft") go(ply - 1);
    else if (event.key === "Home") go(0);
    else if (event.key === "End") go(total);
    else return;
    event.preventDefault();
  };

  const rows = Array.from({ length: 8 }, (_, row) => (flipped ? 7 - row : row));
  const columns = Array.from({ length: 8 }, (_, column) =>
    flipped ? 7 - column : column,
  );

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: atalhos de seta para quem está dentro da demonstração; os botões fazem o mesmo
    <div
      data-lab="game-replay"
      data-game={game.id}
      data-ply={ply}
      onKeyDown={onKeyDown}
      className="space-y-5"
    >
      <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
        <div className="min-w-0 flex-1 basis-72">
          <label
            htmlFor={`${uid}-game`}
            className="block text-small font-medium text-foreground"
          >
            {labels.game}
          </label>
          <select
            id={`${uid}-game`}
            value={gameIndex}
            onChange={(event) => chooseGame(Number(event.target.value))}
            className="mt-2 min-h-11 w-full rounded-md border border-border bg-surface px-3 text-small text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {(["network", "networkSearch"] as const).map((player) => (
              <optgroup
                key={player}
                label={
                  player === "network"
                    ? labels.groupNetwork
                    : labels.groupSearch
                }
              >
                {replayGames.map((item, index) =>
                  item.player === player ? (
                    <option key={item.id} value={index}>
                      {fill(labels.option, {
                        opponent: labels.bots[item.bot] ?? "",
                        color:
                          item.networkColor === "white"
                            ? labels.white
                            : labels.black,
                        outcome: labels[item.outcome],
                      })}
                    </option>
                  ) : null,
                )}
              </optgroup>
            ))}
          </select>
        </div>
        <p
          className="text-small text-muted max-w-[30rem]"
          data-testid="replay-summary"
        >
          {fill(labels.summary, {
            player:
              game.player === "network"
                ? labels.groupNetwork
                : labels.groupSearch,
            opponent,
            color: colorLabel,
            outcome: outcomeLabel,
            moves: Math.ceil(total / 2),
          })}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:gap-8">
        <div className="min-w-0">
          <svg
            viewBox="0 0 8 8"
            role="img"
            aria-label={fill(labels.boardLabel, {
              ply,
              total,
              move: ply > 0 ? moveText(ply - 1) : labels.start,
            })}
            className="block h-auto w-full max-w-[26rem] rounded-lg border border-border"
            data-testid="replay-board"
          >
            {rows.map((rank, rowIndex) =>
              columns.map((file, columnIndex) => {
                const index = rank * 8 + file;
                const isLight = (rank + file) % 2 === 1;
                const highlighted = index === lastFrom || index === lastTo;
                const piece = board[index] as "" | Piece;
                return (
                  <g key={index}>
                    <rect
                      x={columnIndex}
                      y={7 - rowIndex}
                      width="1"
                      height="1"
                      fill={isLight ? light : dark}
                    />
                    {highlighted ? (
                      <rect
                        x={columnIndex}
                        y={7 - rowIndex}
                        width="1"
                        height="1"
                        fill="var(--color-primary)"
                        fillOpacity="0.28"
                      />
                    ) : null}
                    {columnIndex === 0 ? (
                      <text
                        x={columnIndex + 0.05}
                        y={7 - rowIndex + 0.22}
                        fontSize="0.2"
                        fill="var(--color-muted)"
                      >
                        {rank + 1}
                      </text>
                    ) : null}
                    {rowIndex === 0 ? (
                      <text
                        x={columnIndex + 0.95}
                        y={7 - rowIndex + 0.95}
                        fontSize="0.2"
                        textAnchor="end"
                        fill="var(--color-muted)"
                      >
                        {files[file]}
                      </text>
                    ) : null}
                    {piece === "" ? null : (
                      <PieceMark
                        piece={piece}
                        x={columnIndex}
                        y={7 - rowIndex}
                      />
                    )}
                  </g>
                );
              }),
            )}
          </svg>
          <p className="mt-2 text-small text-muted max-w-[30rem]">
            {fill(labels.networkSide, { side: colorLabel })}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              className={labButton}
              onClick={() => go(0)}
              aria-disabled={ply === 0}
              aria-label={labels.first}
            >
              <span aria-hidden="true">⏮</span>
            </button>
            <button
              type="button"
              className={labButton}
              onClick={() => go(ply - 1)}
              aria-disabled={ply === 0}
              aria-label={labels.previous}
            >
              <span aria-hidden="true">◀</span>
            </button>
            {reduced ? null : (
              <button
                type="button"
                className={cn(labButton, "min-w-24")}
                onClick={togglePlay}
                aria-pressed={playing}
              >
                <span aria-hidden="true">{playing ? "⏸" : "▶"}</span>
                {playing ? labels.pause : labels.play}
              </button>
            )}
            <button
              type="button"
              className={labButton}
              onClick={() => go(ply + 1)}
              aria-disabled={ply >= total}
              aria-label={labels.next}
            >
              <span aria-hidden="true">▶</span>
            </button>
            <button
              type="button"
              className={labButton}
              onClick={() => go(total)}
              aria-disabled={ply >= total}
              aria-label={labels.last}
            >
              <span aria-hidden="true">⏭</span>
            </button>
          </div>

          <div className="mt-3">
            <label
              htmlFor={`${uid}-ply`}
              className="text-small font-medium text-foreground"
            >
              {labels.position}:{" "}
              <span className="tabular-nums text-primary">
                {fill(labels.positionValue, { ply, total })}
              </span>
            </label>
            <input
              id={`${uid}-ply`}
              type="range"
              min={0}
              max={total}
              step={1}
              value={ply}
              onChange={(event) => go(Number(event.target.value))}
              aria-valuetext={fill(labels.positionValue, { ply, total })}
              className="block h-11 w-full accent-(--color-primary)"
            />
          </div>
          <p className="sr-only" aria-live="polite">
            {ply > 0
              ? fill(labels.announce, { n: ply, move: moveText(ply - 1) })
              : labels.start}
            {ply === total ? ` ${labels.checkmate}` : ""}
          </p>
          <p className="text-small text-muted max-w-[30rem]">{labels.keys}</p>
          {reduced ? (
            <p className="text-small text-muted max-w-[30rem]">
              {labels.reducedMotion}
            </p>
          ) : null}
        </div>

        <div className="min-w-0">
          <h3 className="text-small font-medium text-foreground">
            {labels.moves}
          </h3>
          <ol
            ref={listRef}
            className="relative mt-3 grid max-h-[22rem] grid-cols-[2.5rem_minmax(0,1fr)_minmax(0,1fr)] content-start gap-x-1 gap-y-1 overflow-y-auto rounded-lg border border-border bg-surface p-2"
          >
            {Array.from({ length: Math.ceil(total / 2) }, (_, pair) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: os pares de lances são posicionais e a lista nunca é reordenada
              <li key={pair} className="contents">
                <span className="py-2 text-right text-small tabular-nums text-muted">
                  {pair + 1}.
                </span>
                {[pair * 2, pair * 2 + 1].map((index) =>
                  index < total ? (
                    <button
                      key={index}
                      type="button"
                      aria-current={ply === index + 1 ? "step" : undefined}
                      onClick={() => go(index + 1)}
                      className={cn(
                        "min-h-9 rounded px-2 text-left text-small text-foreground transition-colors duration-(--duration-fast) hover:bg-surface-elevated focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary",
                        ply === index + 1 &&
                          "bg-surface-elevated font-semibold text-primary",
                      )}
                    >
                      {sans[index]}
                    </button>
                  ) : (
                    <span key={index} />
                  ),
                )}
              </li>
            ))}
          </ol>

          <dl className="mt-4 space-y-2 text-small">
            <div className="flex flex-wrap gap-x-2">
              <dt className="text-muted">
                {fill(labels.capturedBy, { side: labels.white })}:
              </dt>
              <dd className="tabular-nums text-foreground">
                {lost.black.length > 0
                  ? lost.black.map((piece) => piece.toUpperCase()).join(" ")
                  : labels.nothing}
              </dd>
            </div>
            <div className="flex flex-wrap gap-x-2">
              <dt className="text-muted">
                {fill(labels.capturedBy, { side: labels.black })}:
              </dt>
              <dd className="tabular-nums text-foreground">
                {lost.white.length > 0
                  ? lost.white.map((piece) => piece.toUpperCase()).join(" ")
                  : labels.nothing}
              </dd>
            </div>
          </dl>
          <p className="mt-2 text-small text-muted max-w-[30rem]">
            {labels.captured}
          </p>
        </div>
      </div>
    </div>
  );
}

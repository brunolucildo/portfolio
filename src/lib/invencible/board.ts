/**
 * Tabuleiro do replay do Invencible AI (SPEC-017, LAB-RF-10). Só aplica lances em UCI já
 * validados pelo motor do repositório (cada partida foi refeita lá, ver
 * `src/config/invencibleData.ts`): não gera nem confere lances legais. As casas vão de
 * `a1` (índice 0) a `h8` (índice 63).
 */
export type Piece =
  | "P"
  | "N"
  | "B"
  | "R"
  | "Q"
  | "K"
  | "p"
  | "n"
  | "b"
  | "r"
  | "q"
  | "k";

export type Square = Piece | "";
export type Board = readonly Square[];

const backRank: readonly Piece[] = ["R", "N", "B", "Q", "K", "B", "N", "R"];

export function initialBoard(): Board {
  const board: Square[] = Array.from({ length: 64 }, () => "");
  for (let file = 0; file < 8; file++) {
    board[file] = backRank[file] as Piece;
    board[8 + file] = "P";
    board[48 + file] = "p";
    board[56 + file] = (backRank[file] as string).toLowerCase() as Piece;
  }
  return board;
}

export function squareIndex(name: string): number {
  return (name.charCodeAt(1) - 49) * 8 + (name.charCodeAt(0) - 97);
}

export const isWhite = (piece: Piece) => piece === piece.toUpperCase();

/** Aplica um lance em UCI (`e2e4`, `e7e8q`), com roque, en passant e promoção. */
export function applyUci(board: Board, uci: string): Board {
  const from = squareIndex(uci.slice(0, 2));
  const to = squareIndex(uci.slice(2, 4));
  const next = [...board];
  const piece = next[from] as Square;
  if (piece === "") return board;

  const type = piece.toLowerCase();
  const capturedHere = next[to] !== "";
  // En passant: o peão anda na diagonal para uma casa vazia e leva o peão ao lado.
  if (type === "p" && (from & 7) !== (to & 7) && !capturedHere) {
    next[(from >> 3) * 8 + (to & 7)] = "";
  }
  // Roque: o rei anda duas colunas e a torre salta por cima dele.
  if (type === "k" && Math.abs((to & 7) - (from & 7)) === 2) {
    const rank = from >> 3;
    const kingSide = (to & 7) > (from & 7);
    const rookFrom = rank * 8 + (kingSide ? 7 : 0);
    const rookTo = rank * 8 + (kingSide ? 5 : 3);
    next[rookTo] = next[rookFrom] as Square;
    next[rookFrom] = "";
  }
  next[from] = "";
  const promotion = uci[4];
  next[to] = promotion
    ? ((isWhite(piece) ? promotion.toUpperCase() : promotion) as Piece)
    : piece;
  return next;
}

/** Posição inicial e a posição depois de cada lance. */
export function positionsOf(uci: readonly string[]): Board[] {
  const boards: Board[] = [initialBoard()];
  for (const move of uci) {
    boards.push(applyUci(boards[boards.length - 1] as Board, move));
  }
  return boards;
}

const startCounts: Record<string, number> = { p: 8, n: 2, b: 2, r: 2, q: 1 };
export const capturedOrder = ["q", "r", "b", "n", "p"] as const;

/** Peças que cada lado já perdeu (sem contar promoções), na ordem de valor. */
export function capturedPieces(board: Board) {
  const present: Record<string, number> = {};
  for (const square of board) {
    if (square !== "") present[square] = (present[square] ?? 0) + 1;
  }
  const lost = (white: boolean) =>
    capturedOrder.flatMap((type) => {
      const key = white ? type.toUpperCase() : type;
      const missing = Math.max(
        0,
        (startCounts[type] ?? 0) - (present[key] ?? 0),
      );
      return Array.from({ length: missing }, () => key);
    });
  return { white: lost(true), black: lost(false) };
}

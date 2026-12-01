import type { TerminalLine } from "./aiLabEvidence";

/*
 * Linhas dos terminais do AI Lab (SPEC-016, seção 7). Geradas a partir das fontes
 * citadas em `aiLabEvidence.ts` (log de treino e resultados salvos dos repositórios
 * públicos): valores literais, sem arredondar; percentuais de acerto viram contagem só
 * quando a contagem reproduz o percentual impresso; as tabelas são as do
 * `console.table` do Node (v24.20.0).
 */

/** `logs/train-output.txt` do neural-network, com o acerto em contagens (ILU-RF-09). */
export const cnnTrainingLines: readonly TerminalLine[] = [
  { role: "command", text: "npx tsx cli/train.ts" },
  { role: "output", text: "Epoch 1/50" },
  { role: "output", text: "  train loss=0.3236  acc=188/210" },
  { role: "output", text: "  val   loss=0.3483  acc=38/44" },
  { role: "omission", key: "cnnEpochs2to6" },
  { role: "output", text: "Epoch 7/50" },
  { role: "output", text: "  train loss=0.0029  acc=210/210" },
  { role: "output", text: "  val   loss=0.0808  acc=43/44" },
  { role: "output", text: "Epoch 8/50" },
  { role: "output", text: "  train loss=0.0015  acc=210/210" },
  { role: "output", text: "  val   loss=0.1290  acc=43/44" },
  { role: "output", text: "Model has overfitted!" },
  { role: "omission", key: "cnnEpochs9to49" },
  { role: "output", text: "Epoch 50/50" },
  { role: "output", text: "  train loss=0.0000  acc=210/210" },
  { role: "output", text: "  val   loss=0.1433  acc=43/44" },
  { role: "output", text: "Model has overfitted!" },
  { role: "output", text: "Test accuracy: 44/46" },
  { role: "output", text: "Training completed" },
  { role: "output", text: "" },
  { role: "output", text: "Tempo total: 3m39.589s" },
];

/** `eval:judge`, reconstruída de `eval-results/judge-calibration-2026-11-05.json`. */
export const judgeCalibrationLines: readonly TerminalLine[] = [
  { role: "command", text: "npm run eval:judge" },
  {
    role: "output",
    text: "Calibração do verificador: 30 afirmações rotuladas × 3 repetições — eval-results/judge-calibration-2026-11-05.json",
  },
  { role: "output", text: "" },
  {
    role: "output",
    text: "┌─────────┬───────────┬────────────────┬───────────────┬───────────────┬──────────────────┬──────────────┬─────────────────┬─────────────────────┬──────────┐",
  },
  {
    role: "output",
    text: "│ (index) │ repeticao │ rejeitou_certo │ deixou_passar │ aceitou_certo │ bloqueou_correta │ indisponivel │ recall_rejeicao │ taxa_falsa_rejeicao │ acuracia │",
  },
  {
    role: "output",
    text: "├─────────┼───────────┼────────────────┼───────────────┼───────────────┼──────────────────┼──────────────┼─────────────────┼─────────────────────┼──────────┤",
  },
  {
    role: "output",
    text: "│ 0       │ 1         │ 14             │ 1             │ 14            │ 1                │ 0            │ '14/15'         │ '1/15'              │ '28/30'  │",
  },
  {
    role: "output",
    text: "│ 1       │ 2         │ 13             │ 2             │ 14            │ 1                │ 0            │ '13/15'         │ '1/15'              │ '27/30'  │",
  },
  {
    role: "output",
    text: "│ 2       │ 3         │ 14             │ 1             │ 14            │ 1                │ 0            │ '14/15'         │ '1/15'              │ '28/30'  │",
  },
  {
    role: "output",
    text: "│ 3       │ 'total'   │ 41             │ 4             │ 42            │ 3                │ 0            │ '41/45'         │ '3/45'              │ '83/90'  │",
  },
  {
    role: "output",
    text: "└─────────┴───────────┴────────────────┴───────────────┴───────────────┴──────────────────┴──────────────┴─────────────────┴─────────────────────┴──────────┘",
  },
  {
    role: "output",
    text: "Itens classificados errado (id: vezes): a14: 3, r3: 3, r4: 1",
  },
];

/** `eval:consistency`, reconstruída da segunda execução (`consistency-2026-11-05-run2.json`). */
export const consistencyLines: readonly TerminalLine[] = [
  { role: "command", text: "npm run eval:consistency" },
  {
    role: "output",
    text: "Experimento de consistência (8 execuções por caso e modo) — eval-results/consistency-2026-11-05-run2.json",
  },
  { role: "output", text: "" },
  {
    role: "output",
    text: "┌─────────┬────────────────────────────┬─────────────────────────────────┬───────────┬─────────┬───────────────────┬─────────────────────────────┬──────────────────┐",
  },
  {
    role: "output",
    text: "│ (index) │ caso                       │ modo                            │ execucoes │ validas │ vetores_distintos │ parcela_do_vetor_mais_comum │ dispersao_maxima │",
  },
  {
    role: "output",
    text: "├─────────┼────────────────────────────┼─────────────────────────────────┼───────────┼─────────┼───────────────────┼─────────────────────────────┼──────────────────┤",
  },
  {
    role: "output",
    text: "│ 2       │ 'atleta-dados-completos'   │ 'consenso T=0.5 (mediana de 3)' │ 8         │ 8       │ 6                 │ '2/8'                       │ 8                │",
  },
  {
    role: "output",
    text: "│ 3       │ 'atleta-dados-completos'   │ 'consenso T=0.2 (mediana de 3)' │ 8         │ 8       │ 4                 │ '4/8'                       │ 8                │",
  },
  {
    role: "output",
    text: "│ 13      │ 'novo-zagueiro-sem-ataque' │ 'temperature 0, com seed'       │ 8         │ 8       │ 3                 │ '6/8'                       │ 8                │",
  },
  {
    role: "output",
    text: "│ 15      │ 'novo-zagueiro-sem-ataque' │ 'consenso T=0.2 (mediana de 3)' │ 8         │ 8       │ 3                 │ '6/8'                       │ 6                │",
  },
  {
    role: "output",
    text: "└─────────┴────────────────────────────┴─────────────────────────────────┴───────────┴─────────┴───────────────────┴─────────────────────────────┴──────────────────┘",
  },
  { role: "omission", key: "consistencyRows" },
];

/**
 * `logs/train-output.txt` do mini-gpt-from-scratch (commit `3571a06`), inteiro e literal, sem
 * nenhuma conversão: o log só traz perdas, sem percentuais.
 */
export const miniGptTrainingLines: readonly TerminalLine[] = [
  { role: "command", text: "npx tsx cli/mini-gpt/train.ts" },
  { role: "output", text: "TextDataset" },
  { role: "output", text: "  vocab:     29" },
  { role: "output", text: "  train ids: 1247" },
  { role: "output", text: "  val ids:   1247" },
  { role: "output", text: "  test ids:  1247" },
  { role: "output", text: "  context:   96" },
  { role: "output", text: "  train wins:1151" },
  { role: "output", text: "TinyGPT" },
  { role: "output", text: "  vocab:    29" },
  { role: "output", text: "  dim:      64" },
  { role: "output", text: "  context:  96" },
  { role: "output", text: "  blocks:   1 (single-head attention + FFN)" },
  { role: "output", text: "  params:   43101" },
  {
    role: "output",
    text: "Training next-token on documents (no question/answer pairs)…",
  },
  { role: "output", text: "Train examples: 460 (from 23 document sentences)" },
  { role: "output", text: "Epoch 1/60 loss=1.1441" },
  { role: "output", text: "Epoch 2/60 loss=0.2126" },
  { role: "output", text: "Epoch 3/60 loss=0.1714" },
  { role: "output", text: "Epoch 4/60 loss=0.0990" },
  { role: "output", text: "Epoch 5/60 loss=0.0393" },
  { role: "output", text: "Epoch 6/60 loss=0.0388" },
  { role: "output", text: "Epoch 7/60 loss=0.0368" },
  { role: "output", text: "Epoch 8/60 loss=0.2033" },
  { role: "output", text: "Epoch 9/60 loss=0.3889" },
  { role: "output", text: "Epoch 10/60 loss=0.1640" },
  { role: "output", text: "Epoch 11/60 loss=0.0792" },
  { role: "output", text: "Epoch 12/60 loss=0.0351" },
  { role: "output", text: "Early stop at epoch 12 (loss < 0.06)" },
  { role: "output", text: "Validation loss: 0.0341" },
  { role: "output", text: "Test loss:       0.0341" },
  { role: "output", text: "Saved model → ./models\\mini-gpt.json" },
  {
    role: "output",
    text: "Indexed 23 knowledge chunks → ./models\\doc-store.json",
  },
];

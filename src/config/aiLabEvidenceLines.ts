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

/**
 * `evidence/training-log.txt` do doodle-mind (commit `1d54154`), aparado: as linhas dos
 * conjuntos de dados, a lista de camadas, a tabela de épocas e a tabela por completude
 * ficam de fora, e os percentuais viram contagens (acerto) e números de 0 a 1 (confiança
 * média), porque o log imprime percentuais (SPEC-017, LAB-RF-13).
 */
export const doodleMindTrainingLines: readonly TerminalLine[] = [
  { role: "command", text: "bun run train" },
  {
    role: "output",
    text: "DoodleMind — treino da ShapeNet (bun 1.4.4, win32)",
  },
  {
    role: "output",
    text: 'Hiperparâmetros: {"epochs":18,"batchSize":32,"lr":0.002,"weightDecay":0.0001,"initSeed":7,"shuffleSeed":11}',
  },
  { role: "output", text: "Semente dos dados: 20261208" },
  { role: "omission", key: "doodleData" },
  { role: "output", text: "Arquitetura (51,683 parâmetros):" },
  { role: "omission", key: "doodleArchitecture" },
  { role: "output", text: "Hash dos pesos iniciais: c6659b9b" },
  { role: "omission", key: "doodleEpochs" },
  {
    role: "output",
    text: "Treino concluído em 177.7 s. Melhor época (menor loss de validação): 11 (val loss 0.2524).",
  },
  { role: "output", text: "Hash dos pesos finais: 368f234f" },
  { role: "output", text: "" },
  {
    role: "output",
    text: "val       acc=1618/1800  loss=0.2524  ECE=0.0104  confiança média=0.908",
  },
  {
    role: "output",
    text: "test      acc=1623/1800  loss=0.2484  ECE=0.0050  confiança média=0.901",
  },
  {
    role: "output",
    text: "testHard  acc=838/1200  loss=0.7819  ECE=0.0826  confiança média=0.781",
  },
  { role: "omission", key: "doodleCompletion" },
];

/**
 * `evidence/run-output.txt` do invencible-ai (commit `44fb162`), inteiro e literal, sem
 * nenhuma conversão: a saída só traz contagens (V, E, D) e o acerto como número de 0 a 1.
 * O comando é o de `ENTREGA.md`.
 */
export const invencibleRunLines: readonly TerminalLine[] = [
  { role: "command", text: "bun run scripts/evidence.ts 240" },
  {
    role: "output",
    text: '{"generations":102,"steps":154290,"best":"P6","acc":0.4895833333333333,"rating":604,"bot":"busca 1"}',
  },
  {
    role: "output",
    text: "rede pura (feixe 2 lances) x bot 0 (aleatório): V8 E2 D0",
  },
  {
    role: "output",
    text: "rede pura (feixe 2 lances) x bot 1 (guloso): V4 E3 D3",
  },
  {
    role: "output",
    text: "rede pura (feixe 2 lances) x bot 2 (busca 1): V0 E0 D10",
  },
  {
    role: "output",
    text: "rede pura (feixe 2 lances) x bot 3 (busca 2): V0 E0 D10",
  },
  {
    role: "output",
    text: "rede pura (feixe 2 lances) x bot 4 (busca 3): V0 E0 D10",
  },
  {
    role: "output",
    text: "rede pura (feixe 2 lances) x bot 5 (busca 4): V0 E0 D10",
  },
  {
    role: "output",
    text: "rede + busca prof. 4 x bot 0 (aleatório): V10 E0 D0",
  },
  { role: "output", text: "rede + busca prof. 4 x bot 1 (guloso): V10 E0 D0" },
  { role: "output", text: "rede + busca prof. 4 x bot 2 (busca 1): V9 E1 D0" },
  { role: "output", text: "rede + busca prof. 4 x bot 3 (busca 2): V10 E0 D0" },
  { role: "output", text: "rede + busca prof. 4 x bot 4 (busca 3): V7 E2 D1" },
  { role: "output", text: "rede + busca prof. 4 x bot 5 (busca 4): V4 E1 D5" },
  { role: "output", text: "exit 0" },
];

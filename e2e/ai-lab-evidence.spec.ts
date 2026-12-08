import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, type Page, test } from "@playwright/test";
import { aiLabDiagrams } from "../src/config/aiLabDiagrams";
import { aiLabEvidence } from "../src/config/aiLabEvidence";
import { cnnFilterSource, cnnFilterWeights } from "../src/config/cnnFilters";

/**
 * SPEC-016: terminal que reproduz saídas com fonte, tabelas de contagens, filtros
 * aprendidos da CNN e diagramas do método nos detalhes do AI Lab. Os textos e as
 * linhas esperados são cópias independentes do que foi aprovado na SPEC (seção 7 e
 * Anexo A), para o teste acusar uma troca acidental.
 */

type Locale = "en" | "pt-BR";

const locales: { locale: Locale; base: string }[] = [
  { locale: "en", base: "/en/ai-lab" },
  { locale: "pt-BR", base: "/pt-BR/ai-lab" },
];

const slugs = [
  "rag-grounding",
  "output-validation",
  "score-consistency",
  "analyst-personas",
  "approach-and-model-choice",
  "prompt-test-framework",
  "lora-fine-tuning",
  "cnn-from-scratch",
  "mini-gpt-from-scratch",
] as const;

const omissions: Record<Locale, Record<string, string>> = {
  en: {
    ragAnswer: "… (answer and excerpts omitted)",
    cnn2to6: "… (epochs 2 to 6 omitted)",
    cnn9to49: "… (epochs 9 to 49 omitted; the warning appears 27 times in all)",
    consistency: "… (20 rows with a score spread of 0 omitted)",
  },
  "pt-BR": {
    ragAnswer: "… (resposta e trechos omitidos)",
    cnn2to6: "… (épocas 2 a 6 omitidas)",
    cnn9to49: "… (épocas 9 a 49 omitidas; o aviso aparece 27 vezes no total)",
    consistency: "… (20 linhas com dispersão de notas 0 omitidas)",
  },
};

const copy = {
  en: {
    notice: "Replayed here. Nothing runs in your browser.",
    source: "Source",
    skip: "Skip",
    replay: "Replay",
    kinds: {
      recorded: "Recorded output",
      documented: "Example documented in the repository",
      reconstructed: "Reconstructed from saved results",
    },
    captions: {
      rag: "Example of the grounding report, as documented in the repository's README. The program prints in Portuguese; the answer and the excerpts are omitted.",
      cnn: "Training log of the saved model, trimmed to a few epochs. Accuracy is shown as counts: the original log prints percentages. The program prints in English.",
      miniGpt:
        "Training log of the saved model, as recorded in the repository, with nothing trimmed. The program prints in English.",
      judgeTerminal:
        "Output of the verifier calibration, rebuilt from the saved results file: the program's own table format filled with the stored values. Percentage columns are shown as counts. The file name shown is the saved one; the program prints a name with date and time. The program prints in Portuguese.",
      consistencyTerminal:
        "Output of the consistency experiment (second run), rebuilt from the saved results file. Only the rows with a score spread above zero are shown, at their original positions; the rest are omitted. Percentages are shown as counts. The program prints in Portuguese.",
      filters:
        "The four first-layer filters of the saved model, drawn from its weights. Colors are scaled within each filter.",
      judgeTable:
        "The semantic verifier on 30 statements labelled by the author, three repetitions pooled.",
      loraTable:
        "Counts on the same 75 reviews used for training, with the adapter off and on. They show what the adapter learned, not how it would do on new reviews.",
    },
    filtersAlt:
      "Four 3 by 3 grids of colored squares, one for each filter of the first layer of the network.",
    filterLabels: ["Filter 1", "Filter 2", "Filter 3", "Filter 4"],
    judgeHead: ["Statements", "Rejected", "Accepted"],
    judgeRows: [
      ["Unsupported statements (45)", "41", "4"],
      ["Supported statements (45)", "3", "42"],
    ],
    loraHead: ["Measure", "Adapter off", "Adapter on"],
    loraRows: [
      ["Correct labels", "55 of 75", "63 of 75"],
      ["Invalid answers", "13 of 75", "1 of 75"],
      ["Negative reviews found", "14 of 25", "22 of 25"],
      ["Positive reviews found", "23 of 25", "25 of 25"],
      ["Neutral reviews found", "18 of 25", "16 of 25"],
      ["Neutral reviews labelled positive", "5 of 25", "9 of 25"],
    ],
    diagrams: {
      "analyst-personas": {
        caption: "How a message reaches the model and comes back.",
        steps: [
          "Message in the terminal",
          "Input check",
          "Persona instructions: sports analysis, transfer proposal or tactical analysis",
          "History in SQLite, limited or summarized",
          "OpenAI API, answer streamed",
          "Output check",
        ],
      },
      "approach-and-model-choice": {
        caption: "The hybrid design that came out of the comparison.",
        steps: [
          "Four approaches compared across ten criteria: rules, machine learning, a language model and a hybrid",
          "Three language models compared: GPT-4o, Claude Sonnet and Llama 3 70B",
          "Rules: calculations and objective criteria",
          "Machine learning: classification",
          "Language model: interpreting and writing analyses",
          "Output validation",
          "Human review for critical cases",
        ],
      },
      "prompt-test-framework": {
        caption: "The test cycle for a prompt.",
        steps: [
          "Test: ten cases, each run three times, scored on eight criteria",
          "Find failures",
          "Analyze causes",
          "Fix the prompt with explicit, checkable rules",
          "Retest the same cases",
          "Validate",
          "Repeat whenever the prompt, the model or the indicators change.",
        ],
      },
    },
  },
  "pt-BR": {
    notice: "Reproduzido aqui. Nada é executado no seu navegador.",
    source: "Fonte",
    skip: "Pular",
    replay: "Repetir",
    kinds: {
      recorded: "Saída gravada",
      documented: "Exemplo documentado no repositório",
      reconstructed: "Reconstruído a partir de resultados salvos",
    },
    captions: {
      rag: "Exemplo do relatório de fundamentação, como documentado no README do repositório. O programa imprime em português; a resposta e os trechos foram omitidos.",
      cnn: "Registro do treino do modelo salvo, reduzido a algumas épocas. O acerto aparece como contagem: o registro original imprime percentuais. O programa imprime em inglês.",
      miniGpt:
        "Registro do treino do modelo salvo, como gravado no repositório, sem cortes. O programa imprime em inglês.",
      judgeTerminal:
        "Saída da calibração do verificador, reconstruída a partir do arquivo de resultados salvo: o formato de tabela do próprio programa preenchido com os valores guardados. As colunas de percentual aparecem como contagem. O nome de arquivo mostrado é o do arquivo salvo; o programa imprime um nome com data e hora. O programa imprime em português.",
      consistencyTerminal:
        "Saída do experimento de consistência (segunda execução), reconstruída a partir do arquivo de resultados salvo. Só aparecem as linhas com dispersão de notas maior que zero, nas posições originais; as demais foram omitidas. Os percentuais aparecem como contagem. O programa imprime em português.",
      filters:
        "Os quatro filtros da primeira camada do modelo salvo, desenhados a partir dos pesos. As cores são escaladas dentro de cada filtro.",
      judgeTable:
        "O verificador semântico em 30 afirmações rotuladas pelo autor, três repetições somadas.",
      loraTable:
        "Contagens nas mesmas 75 avaliações usadas no treino, com o adaptador desligado e ligado. Elas mostram o que o adaptador aprendeu, não como ele se sairia com avaliações novas.",
    },
    filtersAlt:
      "Quatro grades de 3 por 3 quadrados coloridos, uma para cada filtro da primeira camada da rede.",
    filterLabels: ["Filtro 1", "Filtro 2", "Filtro 3", "Filtro 4"],
    judgeHead: ["Afirmações", "Rejeitadas", "Aceitas"],
    judgeRows: [
      ["Afirmações sem suporte (45)", "41", "4"],
      ["Afirmações com suporte (45)", "3", "42"],
    ],
    loraHead: ["Medida", "Adaptador desligado", "Adaptador ligado"],
    loraRows: [
      ["Rótulos corretos", "55 de 75", "63 de 75"],
      ["Respostas inválidas", "13 de 75", "1 de 75"],
      ["Avaliações negativas encontradas", "14 de 25", "22 de 25"],
      ["Avaliações positivas encontradas", "23 de 25", "25 de 25"],
      ["Avaliações neutras encontradas", "18 de 25", "16 de 25"],
      ["Avaliações neutras rotuladas como positivas", "5 de 25", "9 de 25"],
    ],
    diagrams: {
      "analyst-personas": {
        caption: "Como uma mensagem chega ao modelo e volta.",
        steps: [
          "Mensagem no terminal",
          "Checagem da entrada",
          "Instruções da persona: análise esportiva, proposta de transferência ou análise tática",
          "Histórico no SQLite, limitado ou resumido",
          "API da OpenAI, resposta transmitida",
          "Checagem da saída",
        ],
      },
      "approach-and-model-choice": {
        caption: "O desenho híbrido que saiu da comparação.",
        steps: [
          "Quatro abordagens comparadas em dez critérios: regras, aprendizado de máquina, um modelo de linguagem e uma abordagem híbrida",
          "Três modelos de linguagem comparados: GPT-4o, Claude Sonnet e Llama 3 70B",
          "Regras: cálculos e critérios objetivos",
          "Aprendizado de máquina: classificação",
          "Modelo de linguagem: interpretar e escrever análises",
          "Validação das saídas",
          "Revisão humana nos casos críticos",
        ],
      },
      "prompt-test-framework": {
        caption: "O ciclo de teste de um prompt.",
        steps: [
          "Testar: dez casos, cada um rodado três vezes, com nota em oito critérios",
          "Identificar falhas",
          "Analisar causas",
          "Corrigir o prompt com regras explícitas e verificáveis",
          "Retestar os mesmos casos",
          "Validar",
          "Repetir sempre que o prompt, o modelo ou os indicadores mudarem.",
        ],
      },
    },
  },
} as const;

const sources = {
  rag: "https://github.com/brunolucildo/football-stat-analytics-cli/blob/main/README.md",
  cnn: "https://github.com/brunolucildo/neural-network/blob/main/logs/train-output.txt",
  judge:
    "https://github.com/brunolucildo/football-stat-analytics-cli/blob/main/eval-results/judge-calibration-2026-11-05.json",
  consistency:
    "https://github.com/brunolucildo/football-stat-analytics-cli/blob/main/eval-results/consistency-2026-11-05-run2.json",
};

/** Linhas de saída esperadas (SPEC-016, 7.2 e 7.3), sem o `$` do prompt. */
const ragLines = (locale: Locale) => [
  "node --experimental-strip-types --env-file=.env.local src/index.ts",
  omissions[locale].ragAnswer ?? "",
  "Verificação de fundamentação (lexical, não semântica): 1 de 2 afirmações com suporte nos trechos recuperados.",
  '[!] Sem suporte lexical suficiente (0.25): "O atleta lidera a competição em finalizações certas."',
  "[!] Números ausentes dos trechos recuperados: 20",
];

const cnnLines = (locale: Locale) => [
  "npx tsx cli/train.ts",
  "Epoch 1/50",
  "  train loss=0.3236  acc=188/210",
  "  val   loss=0.3483  acc=38/44",
  omissions[locale].cnn2to6 ?? "",
  "Epoch 7/50",
  "  train loss=0.0029  acc=210/210",
  "  val   loss=0.0808  acc=43/44",
  "Epoch 8/50",
  "  train loss=0.0015  acc=210/210",
  "  val   loss=0.1290  acc=43/44",
  "Model has overfitted!",
  omissions[locale].cnn9to49 ?? "",
  "Epoch 50/50",
  "  train loss=0.0000  acc=210/210",
  "  val   loss=0.1433  acc=43/44",
  "Model has overfitted!",
  "Test accuracy: 44/46",
  "Training completed",
  "",
  "Tempo total: 3m39.589s",
];

const miniGptLines = [
  "npx tsx cli/mini-gpt/train.ts",
  "TextDataset",
  "  vocab:     29",
  "  train ids: 1247",
  "  val ids:   1247",
  "  test ids:  1247",
  "  context:   96",
  "  train wins:1151",
  "TinyGPT",
  "  vocab:    29",
  "  dim:      64",
  "  context:  96",
  "  blocks:   1 (single-head attention + FFN)",
  "  params:   43101",
  "Training next-token on documents (no question/answer pairs)…",
  "Train examples: 460 (from 23 document sentences)",
  "Epoch 1/60 loss=1.1441",
  "Epoch 2/60 loss=0.2126",
  "Epoch 3/60 loss=0.1714",
  "Epoch 4/60 loss=0.0990",
  "Epoch 5/60 loss=0.0393",
  "Epoch 6/60 loss=0.0388",
  "Epoch 7/60 loss=0.0368",
  "Epoch 8/60 loss=0.2033",
  "Epoch 9/60 loss=0.3889",
  "Epoch 10/60 loss=0.1640",
  "Epoch 11/60 loss=0.0792",
  "Epoch 12/60 loss=0.0351",
  "Early stop at epoch 12 (loss < 0.06)",
  "Validation loss: 0.0341",
  "Test loss:       0.0341",
  "Saved model → ./models\\mini-gpt.json",
  "Indexed 23 knowledge chunks → ./models\\doc-store.json",
];

const judgeHeadLine =
  "Calibração do verificador: 30 afirmações rotuladas × 3 repetições — eval-results/judge-calibration-2026-11-05.json";
const judgeHeader = [
  "(index)",
  "repeticao",
  "rejeitou_certo",
  "deixou_passar",
  "aceitou_certo",
  "bloqueou_correta",
  "indisponivel",
  "recall_rejeicao",
  "taxa_falsa_rejeicao",
  "acuracia",
];
const judgeRows = [
  ["0", "1", "14", "1", "14", "1", "0", "'14/15'", "'1/15'", "'28/30'"],
  ["1", "2", "13", "2", "14", "1", "0", "'13/15'", "'1/15'", "'27/30'"],
  ["2", "3", "14", "1", "14", "1", "0", "'14/15'", "'1/15'", "'28/30'"],
  ["3", "'total'", "41", "4", "42", "3", "0", "'41/45'", "'3/45'", "'83/90'"],
];
const judgeLast =
  "Itens classificados errado (id: vezes): a14: 3, r3: 3, r4: 1";

const consistencyHeadLine =
  "Experimento de consistência (8 execuções por caso e modo) — eval-results/consistency-2026-11-05-run2.json";
const consistencyHeader = [
  "(index)",
  "caso",
  "modo",
  "execucoes",
  "validas",
  "vetores_distintos",
  "parcela_do_vetor_mais_comum",
  "dispersao_maxima",
];
const consistencyRows = [
  [
    "2",
    "'atleta-dados-completos'",
    "'consenso T=0.5 (mediana de 3)'",
    "8",
    "8",
    "6",
    "'2/8'",
    "8",
  ],
  [
    "3",
    "'atleta-dados-completos'",
    "'consenso T=0.2 (mediana de 3)'",
    "8",
    "8",
    "4",
    "'4/8'",
    "8",
  ],
  [
    "13",
    "'novo-zagueiro-sem-ataque'",
    "'temperature 0, com seed'",
    "8",
    "8",
    "3",
    "'6/8'",
    "8",
  ],
  [
    "15",
    "'novo-zagueiro-sem-ataque'",
    "'consenso T=0.2 (mediana de 3)'",
    "8",
    "8",
    "3",
    "'6/8'",
    "6",
  ],
];

const mainText = async (page: Page) =>
  (await page.getByRole("main").textContent()) ?? "";

const terminal = (page: Page, id: string) =>
  page.locator(`[data-terminal-id="${id}"]`);

const lineTexts = (page: Page, id: string) =>
  terminal(page, id).locator("[data-line]").allTextContents();

/** Células de uma linha do `console.table` (`│ a │ b │`). */
const cells = (line: string) =>
  line
    .split("│")
    .slice(1, -1)
    .map((cell) => cell.trim());

test.describe("configuração das evidências do AI Lab", () => {
  test("cada experimento com figura existe e cada terminal tem comando, tipo e fonte", () => {
    const keys = Object.keys(aiLabEvidence);
    expect(keys.sort()).toEqual(
      [
        "ragGrounding",
        "outputValidation",
        "scoreConsistency",
        "analystPersonas",
        "approachAndModelChoice",
        "promptTestFramework",
        "loraFineTuning",
        "cnnFromScratch",
        "miniGptFromScratch",
        "doodleMind",
        "invencibleAi",
      ].sort(),
    );

    for (const items of Object.values(aiLabEvidence)) {
      for (const item of items ?? []) {
        if (item.type !== "terminal") continue;
        expect(item.lines[0]?.role, item.id).toBe("command");
        expect(["recorded", "documented", "reconstructed"]).toContain(
          item.kind,
        );
        expect(item.source.url, item.id).toMatch(
          /^https:\/\/github\.com\/brunolucildo\/.+\/blob\/main\//,
        );
        // Nenhuma linha tem percentual (ILU-RF-09).
        for (const line of item.lines) {
          if (line.role !== "omission") {
            expect(line.text, item.id).not.toContain("%");
          }
        }
      }
    }
  });

  test("os diagramas de config cobrem os três experimentos do Anexo A e os dois destaques", () => {
    expect(Object.keys(aiLabDiagrams).sort()).toEqual([
      "analystPersonas",
      "approachAndModelChoice",
      "doodleMind",
      "invencibleAi",
      "promptTestFramework",
    ]);
    for (const diagram of Object.values(aiLabDiagrams)) {
      expect(diagram?.steps.length).toBeGreaterThan(5);
    }
  });

  test("os pesos dos filtros são 4 × 3 × 9 números e o commit de origem está registrado", () => {
    expect(cnnFilterWeights).toHaveLength(4);
    for (const channels of cnnFilterWeights) {
      expect(channels).toHaveLength(3);
      for (const channel of channels) expect(channel).toHaveLength(9);
    }
    expect(cnnFilterSource.commit).toMatch(/^[0-9a-f]{40}$/);
  });

  test("as chaves de aiLab.evidence e aiLab.diagrams são as mesmas em en e pt-BR", () => {
    const read = (locale: string) =>
      JSON.parse(
        readFileSync(
          path.join(process.cwd(), "src", "content", locale, "common.json"),
          "utf8",
        ),
      ).aiLab as Record<string, unknown>;
    const shape = (value: unknown, prefix = ""): string[] =>
      value && typeof value === "object"
        ? Object.entries(value).flatMap(([key, child]) =>
            shape(child, `${prefix}${key}.`),
          )
        : [prefix];

    for (const part of ["evidence", "diagrams"]) {
      expect(shape(read("pt-BR")[part]).sort(), part).toEqual(
        shape(read("en")[part]).sort(),
      );
    }
  });
});

for (const { locale, base } of locales) {
  const t = copy[locale];

  test.describe(`Evidências do AI Lab (${locale})`, () => {
    test("cada figura fica na seção prevista, depois do parágrafo, sem títulos", async ({
      page,
    }) => {
      const placement: Record<string, { section: string; figures: string }> = {
        "rag-grounding": { section: "approach", figures: "terminal" },
        "output-validation": { section: "approach", figures: "terminal,table" },
        "score-consistency": { section: "results", figures: "terminal" },
        "analyst-personas": { section: "approach", figures: "diagram" },
        "approach-and-model-choice": {
          section: "approach",
          figures: "diagram",
        },
        "prompt-test-framework": { section: "approach", figures: "diagram" },
        "lora-fine-tuning": { section: "results", figures: "table" },
        "cnn-from-scratch": { section: "results", figures: "terminal,filters" },
        "mini-gpt-from-scratch": { section: "results", figures: "terminal" },
      };

      for (const slug of slugs) {
        await page.goto(`${base}/${slug}`);
        const expected = placement[slug];
        if (!expected) throw new Error(slug);
        const section = page.locator(`#${expected.section}`);

        const found = await section
          .locator("[data-experiment-evidence], [data-experiment-diagram]")
          .evaluateAll((els) =>
            els.map(
              (el) =>
                el.getAttribute("data-experiment-evidence") ??
                (el.hasAttribute("data-experiment-diagram") ? "diagram" : ""),
            ),
          );
        expect(found.join(","), slug).toBe(expected.figures);

        // Só essas figuras existem na página (nenhuma na outra seção).
        await expect(
          page.locator("[data-experiment-evidence], [data-experiment-diagram]"),
          slug,
        ).toHaveCount(expected.figures.split(",").length);

        // Depois do parágrafo e sem nível de título dentro da figura.
        const order = await section.evaluate((el) => {
          const paragraph = el.querySelector("p");
          const figure = el.querySelector("figure");
          return paragraph && figure
            ? paragraph.compareDocumentPosition(figure) &
                Node.DOCUMENT_POSITION_FOLLOWING
            : 0;
        });
        expect(order, slug).toBeTruthy();
        await expect(
          page.locator("figure").locator("h1, h2, h3, h4, h5, h6"),
          slug,
        ).toHaveCount(0);
        // A página segue com um h1 e seis h2.
        await expect(page.locator("main h1")).toHaveCount(1);
        await expect(page.locator("main h2")).toHaveCount(6);
      }
    });

    test("as páginas dos experimentos não têm percentual", async ({ page }) => {
      for (const slug of slugs) {
        await page.goto(`${base}/${slug}`);
        expect(await mainText(page), slug).not.toContain("%");
      }
    });

    test("o terminal do RAG mostra o exemplo documentado, com tipo, aviso, fonte e legenda", async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`${base}/rag-grounding`);
      const figure = terminal(page, "grounding-report");

      await expect(figure).toHaveAttribute("data-terminal-kind", "documented");
      await expect(figure.locator("section")).toHaveAttribute(
        "aria-label",
        t.kinds.documented,
      );
      expect(await lineTexts(page, "grounding-report")).toEqual(
        ragLines(locale),
      );
      await expect(figure.locator("code")).toHaveAttribute("lang", "pt-BR");
      await expect(figure.locator("p").first()).toHaveText(t.notice);
      const source = figure.getByRole("link");
      await expect(source).toHaveAttribute("href", sources.rag);
      await expect(source).toHaveAttribute("target", "_blank");
      await expect(source).toHaveAttribute("rel", /noopener/);
      await expect(source).toContainText("README.md");
      await expect(figure.locator("figcaption")).toHaveText(t.captions.rag);
    });

    test("o terminal da CNN mostra o log gravado, com acerto em contagens e omissões marcadas", async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`${base}/cnn-from-scratch`);
      const figure = terminal(page, "training-log");

      await expect(figure).toHaveAttribute("data-terminal-kind", "recorded");
      expect(await lineTexts(page, "training-log")).toEqual(cnnLines(locale));
      await expect(figure.locator("code")).toHaveAttribute("lang", "en");
      await expect(figure.getByRole("link")).toHaveAttribute(
        "href",
        sources.cnn,
      );
      await expect(figure.locator("figcaption")).toHaveText(t.captions.cnn);

      // O aviso do overfitting aparece nas duas épocas mostradas, e a omissão conta o total.
      const warnings = (await lineTexts(page, "training-log")).filter(
        (line) => line === "Model has overfitted!",
      );
      expect(warnings).toHaveLength(2);
    });

    test("o terminal do mini GPT mostra o log do repositório inteiro, sem cortes nem conversões", async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`${base}/mini-gpt-from-scratch`);
      const figure = terminal(page, "training-log");

      await expect(figure).toHaveAttribute("data-terminal-kind", "recorded");
      expect(await lineTexts(page, "training-log")).toEqual(miniGptLines);
      await expect(figure.locator("code")).toHaveAttribute("lang", "en");
      await expect(figure.getByRole("link")).toHaveAttribute(
        "href",
        "https://github.com/brunolucildo/mini-gpt-from-scratch/blob/main/logs/train-output.txt",
      );
      await expect(figure.locator("figcaption")).toHaveText(t.captions.miniGpt);

      // A perda sobe nas épocas 8 e 9 e o treino para na 12: tudo isso está no log.
      const lines = await lineTexts(page, "training-log");
      expect(lines).toContain("Epoch 9/60 loss=0.3889");
      expect(lines).toContain("Early stop at epoch 12 (loss < 0.06)");
      expect(lines.filter((line) => line.includes("%"))).toEqual([]);
    });

    test("os terminais reconstruídos mostram o formato do programa com os valores salvos", async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });

      await page.goto(`${base}/output-validation`);
      const judge = terminal(page, "judge-calibration");
      await expect(judge).toHaveAttribute(
        "data-terminal-kind",
        "reconstructed",
      );
      const judgeLines = await lineTexts(page, "judge-calibration");
      expect(judgeLines[0]).toBe("npm run eval:judge");
      expect(judgeLines[1]).toBe(judgeHeadLine);
      const tableLines = judgeLines.filter((line) => line.startsWith("│"));
      expect(cells(tableLines[0] ?? "")).toEqual(judgeHeader);
      expect(tableLines.slice(1).map(cells)).toEqual(judgeRows);
      expect(judgeLines.at(-1)).toBe(judgeLast);
      await expect(judge.getByRole("link")).toHaveAttribute(
        "href",
        sources.judge,
      );
      await expect(judge.locator("figcaption")).toHaveText(
        t.captions.judgeTerminal,
      );

      await page.goto(`${base}/score-consistency`);
      const consistency = terminal(page, "consistency-run");
      const lines = await lineTexts(page, "consistency-run");
      expect(lines[0]).toBe("npm run eval:consistency");
      expect(lines[1]).toBe(consistencyHeadLine);
      const rows = lines.filter((line) => line.startsWith("│"));
      expect(cells(rows[0] ?? "")).toEqual(consistencyHeader);
      expect(rows.slice(1).map(cells)).toEqual(consistencyRows);
      expect(lines.at(-1)).toBe(omissions[locale].consistency);
      await expect(consistency.getByRole("link")).toHaveAttribute(
        "href",
        sources.consistency,
      );
      await expect(consistency.locator("figcaption")).toHaveText(
        t.captions.consistencyTerminal,
      );
    });

    test("com movimento reduzido, o terminal aparece completo e sem botões", async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`${base}/cnn-from-scratch`);
      const figure = terminal(page, "training-log");
      await figure.scrollIntoViewIfNeeded();
      await page.waitForTimeout(800);

      await expect(figure.locator("[data-terminal-state]")).toHaveAttribute(
        "data-terminal-state",
        "static",
      );
      await expect(figure.getByRole("button")).toHaveCount(0);
      const opacities = await figure
        .locator("[data-line]")
        .evaluateAll((els) => els.map((el) => getComputedStyle(el).opacity));
      expect(new Set(opacities)).toEqual(new Set(["1"]));
    });

    test("sem JavaScript, o terminal está completo e estático, sem botões", async ({
      browser,
    }) => {
      const context = await browser.newContext({ javaScriptEnabled: false });
      const page = await context.newPage();
      await page.goto(`${base}/cnn-from-scratch`);
      const figure = terminal(page, "training-log");

      expect(await lineTexts(page, "training-log")).toEqual(cnnLines(locale));
      await expect(figure.getByRole("button")).toHaveCount(0);
      await context.close();
    });
  });
}

test.describe("reprodução do terminal", () => {
  test("reproduz uma vez ao entrar na janela, em até 5 segundos, só com opacidade, e permite pular e repetir", async ({
    page,
  }) => {
    const requests: { type: string; url: string }[] = [];
    page.on("request", (request) =>
      requests.push({ type: request.resourceType(), url: request.url() }),
    );
    await page.goto("/en/ai-lab/cnn-from-scratch");
    const figure = terminal(page, "training-log");
    const player = figure.locator("[data-terminal-state]");
    const total = (await lineTexts(page, "training-log")).length;

    // Antes de chegar ao bloco: armado, com todas as linhas no DOM e nenhuma visível.
    await expect(player).toHaveAttribute("data-terminal-state", "armed");
    await expect(figure.locator("[data-line]")).toHaveCount(total);
    const hidden = await figure
      .locator("[data-line]")
      .evaluateAll((els) => els.map((el) => getComputedStyle(el).opacity));
    expect(new Set(hidden)).toEqual(new Set(["0"]));
    await expect(figure.getByRole("button")).toHaveCount(0);

    await player.evaluate((el) => {
      const marks: Record<string, number> = {};
      (window as unknown as { __marks: typeof marks }).__marks = marks;
      new MutationObserver(() => {
        const state = el.getAttribute("data-terminal-state") ?? "";
        marks[state] ??= performance.now();
      }).observe(el, { attributes: true });
    });

    const before = requests.length;
    await figure.scrollIntoViewIfNeeded();
    await expect(player).toHaveAttribute("data-terminal-state", "playing");
    await expect(figure.getByRole("button", { name: "Skip" })).toBeVisible();
    await expect(player).toHaveAttribute("data-terminal-state", "done", {
      timeout: 8000,
    });

    const marks = await page.evaluate(
      () => (window as unknown as { __marks: Record<string, number> }).__marks,
    );
    const duration = (marks.done ?? 0) - (marks.playing ?? 0);
    expect(duration).toBeGreaterThan(0);
    expect(duration).toBeLessThanOrEqual(5400);

    // Nada de rede pelo terminal: nenhuma chamada fetch ou XHR que não seja a pré-busca do Next.
    const during = requests
      .slice(before)
      .filter(
        (request) =>
          (request.type === "fetch" || request.type === "xhr") &&
          !request.url.includes("_rsc="),
      );
    expect(during).toEqual([]);

    const visible = await figure
      .locator("[data-line]")
      .evaluateAll((els) => els.map((el) => getComputedStyle(el).opacity));
    expect(new Set(visible)).toEqual(new Set(["1"]));

    // Repetir reproduz de novo, e Pular completa na hora.
    await figure.getByRole("button", { name: "Replay" }).click();
    await expect(player).toHaveAttribute("data-terminal-state", "playing");
    await figure.getByRole("button", { name: "Skip" }).click();
    await expect(player).toHaveAttribute("data-terminal-state", "done");
    const afterSkip = await figure
      .locator("[data-line]")
      .evaluateAll((els) => els.map((el) => getComputedStyle(el).opacity));
    expect(new Set(afterSkip)).toEqual(new Set(["1"]));
  });

  test("os botões têm 44 px e são acionáveis por teclado", async ({ page }) => {
    await page.goto("/en/ai-lab/cnn-from-scratch");
    const figure = terminal(page, "training-log");
    await figure.scrollIntoViewIfNeeded();
    const skip = figure.getByRole("button", { name: "Skip" });
    await expect(skip).toBeVisible();
    expect((await skip.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);
    await skip.focus();
    await page.keyboard.press("Enter");
    await expect(figure.locator("[data-terminal-state]")).toHaveAttribute(
      "data-terminal-state",
      "done",
    );
    const replay = figure.getByRole("button", { name: "Replay" });
    expect((await replay.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(
      44,
    );
  });

  test("o bloco rola na horizontal por teclado e não estoura a página", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/en/ai-lab/output-validation");
    const body = terminal(page, "judge-calibration").locator("section");

    await expect(body).toHaveAttribute("tabindex", "0");
    expect(await body.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(
      true,
    );
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});

for (const { locale, base } of locales) {
  const t = copy[locale];

  test.describe(`Tabelas e filtros (${locale})`, () => {
    test("a tabela do verificador tem caption, th com scope e só contagens", async ({
      page,
    }) => {
      await page.goto(`${base}/output-validation`);
      const table = page.locator('[data-table-id="judge-counts"] table');

      await expect(table.locator("caption")).toHaveText(t.captions.judgeTable);
      await expect(table.locator("thead th")).toHaveText(t.judgeHead);
      for (const th of await table.locator("thead th").all()) {
        await expect(th).toHaveAttribute("scope", "col");
      }
      const rows = await table.locator("tbody tr").evaluateAll((trs) =>
        trs.map((tr) =>
          [...tr.children].map((cell) => ({
            tag: cell.tagName,
            scope: cell.getAttribute("scope"),
            text: cell.textContent?.trim() ?? "",
          })),
        ),
      );
      expect(rows.map((row) => row.map((cell) => cell.text))).toEqual(
        t.judgeRows,
      );
      for (const row of rows) {
        expect(row[0]?.tag).toBe("TH");
        expect(row[0]?.scope).toBe("row");
      }
    });

    test("a tabela do LoRA diz que as contagens são das avaliações do treino", async ({
      page,
    }) => {
      await page.goto(`${base}/lora-fine-tuning`);
      const table = page.locator('[data-table-id="lora-counts"] table');

      await expect(table.locator("caption")).toHaveText(t.captions.loraTable);
      await expect(table.locator("thead th")).toHaveText(t.loraHead);
      const rows = await table
        .locator("tbody tr")
        .evaluateAll((trs) =>
          trs.map((tr) =>
            [...tr.children].map((cell) => cell.textContent?.trim() ?? ""),
          ),
        );
      expect(rows).toEqual(t.loraRows);
    });

    test("os filtros da CNN são quatro grades 3 × 3 em SVG, com texto alternativo e legenda", async ({
      page,
    }) => {
      await page.goto(`${base}/cnn-from-scratch`);
      const figure = page.locator('[data-experiment-evidence="filters"]');

      await expect(figure).toHaveAttribute(
        "data-filters-commit",
        cnnFilterSource.commit,
      );
      const group = figure.getByRole("img", { name: t.filtersAlt });
      await expect(group).toHaveCount(1);
      await expect(group.locator("svg")).toHaveCount(4);
      for (const svg of await group.locator("svg").all()) {
        await expect(svg.locator("rect")).toHaveCount(9);
        await expect(svg).toHaveAttribute("aria-hidden", "true");
      }
      await expect(group.locator("span")).toHaveText(t.filterLabels);
      await expect(figure.locator("figcaption")).toHaveText(t.captions.filters);
      await expect(figure.locator("img, canvas")).toHaveCount(0);
    });
  });
}

for (const { locale, base } of locales) {
  const t = copy[locale];

  for (const slug of [
    "analyst-personas",
    "approach-and-model-choice",
    "prompt-test-framework",
  ] as const) {
    test(`o diagrama de ${slug} é uma lista ordenada de passos, com setas ocultas (${locale})`, async ({
      page,
    }) => {
      await page.goto(`${base}/${slug}`);
      const figure = page.locator(`[data-experiment-diagram]`);
      const expected = t.diagrams[slug];

      await expect(figure.locator("figcaption")).toHaveText(expected.caption);
      const steps = figure.locator("ol > li");
      const texts = await steps.evaluateAll((els) =>
        els.map((el) =>
          // Ignora os glifos decorativos (aria-hidden): o texto do passo é o que sobra.
          [...el.childNodes]
            .filter(
              (node) =>
                !(
                  node instanceof HTMLElement &&
                  node.getAttribute("aria-hidden") === "true"
                ),
            )
            .map((node) => node.textContent ?? "")
            .join("")
            .trim(),
        ),
      );
      expect(texts).toEqual([...expected.steps]);

      // Setas e marcas são decorativas, e não há imagem, canvas nem JavaScript no diagrama.
      const glyphs = await figure
        .locator('[aria-hidden="true"]')
        .allTextContents();
      expect(glyphs.length).toBeGreaterThan(4);
      for (const glyph of glyphs) expect(glyph.trim()).toMatch(/^[→←↑↓✓]$/);
      await expect(figure.locator("img, canvas, svg, script")).toHaveCount(0);
      await expect(figure.locator("h1, h2, h3, h4, h5, h6")).toHaveCount(0);

      // Nenhuma nota com percentual, nota de modelo ou ranking.
      const text = (await figure.textContent()) ?? "";
      expect(text).not.toContain("%");
      expect(text).not.toMatch(/\b\d+(\.\d+)? ?\/ ?(5|10)\b/);
    });
  }

  test(`o verde dos diagramas só marca checagens e decisões, com texto ao lado (${locale})`, async ({
    page,
  }) => {
    const checks: Record<string, string[]> = {
      "analyst-personas": [
        copy[locale].diagrams["analyst-personas"].steps[1],
        copy[locale].diagrams["analyst-personas"].steps[5],
      ],
      "approach-and-model-choice": [
        copy[locale].diagrams["approach-and-model-choice"].steps[5],
      ],
      "prompt-test-framework": [
        copy[locale].diagrams["prompt-test-framework"].steps[5],
      ],
    };

    for (const [slug, expected] of Object.entries(checks)) {
      await page.goto(`${base}/${slug}`);
      const marked = await page
        .locator("[data-experiment-diagram] li[data-check]")
        .evaluateAll((els) =>
          els.map((el) => {
            const mark = el.querySelector('[aria-hidden="true"]');
            const own = [...el.querySelectorAll("span")].find(
              (span) => !span.hasAttribute("aria-hidden"),
            );
            return { mark: mark?.textContent?.trim(), text: own?.textContent };
          }),
        );
      expect(
        marked.map((item) => item.text),
        slug,
      ).toEqual(expected);
      for (const item of marked) expect(item.mark).toBe("✓");
    }
  });
}

test.describe("fluxo dos diagramas", () => {
  test("é horizontal a partir de 768 px e vertical abaixo disso", async ({
    page,
  }) => {
    const lefts = () =>
      page.locator("[data-experiment-diagram] ol > li").evaluateAll((els) =>
        els.map((el) => {
          const box = el.getBoundingClientRect();
          return { left: Math.round(box.left), top: Math.round(box.top) };
        }),
      );

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/en/ai-lab/analyst-personas");
    const desktop = await lefts();
    expect(desktop[1]?.left ?? 0).toBeGreaterThan(desktop[0]?.left ?? 0);
    expect(desktop[5]?.left ?? 0).toBeGreaterThan(desktop[4]?.left ?? 0);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/en/ai-lab/analyst-personas");
    const mobile = await lefts();
    expect(new Set(mobile.map((item) => item.left)).size).toBe(1);
    for (let index = 1; index < mobile.length; index++) {
      expect(mobile[index]?.top ?? 0).toBeGreaterThan(
        mobile[index - 1]?.top ?? 0,
      );
    }
  });

  test("o ciclo volta ao início: o último passo fica abaixo do primeiro no desktop", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/en/ai-lab/prompt-test-framework");
    const boxes = await page
      .locator("[data-experiment-diagram] ol > li")
      .evaluateAll((els) =>
        els.map((el) => {
          const box = el.getBoundingClientRect();
          return { left: Math.round(box.left), top: Math.round(box.top) };
        }),
      );
    // Passos 1 a 3 na primeira linha, da esquerda para a direita; 4 a 6 na segunda, da direita para a esquerda.
    expect(boxes[0]?.top).toBe(boxes[2]?.top);
    expect(boxes[3]?.top ?? 0).toBeGreaterThan(boxes[0]?.top ?? 0);
    expect(boxes[5]?.left).toBe(boxes[0]?.left);
    expect(boxes[3]?.left ?? 0).toBeGreaterThan(boxes[4]?.left ?? 0);
  });
});

for (const width of [360, 390, 768, 1024, 1366, 1440, 1920]) {
  test(`os detalhes com figura não rolam na horizontal com ${width} px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });

    for (const base of ["/en/ai-lab", "/pt-BR/ai-lab"]) {
      for (const slug of slugs) {
        await page.goto(`${base}/${slug}`);
        const overflow = await page.evaluate(
          () =>
            document.documentElement.scrollWidth -
            document.documentElement.clientWidth,
        );
        expect(overflow, `${base}/${slug}`).toBeLessThanOrEqual(0);
      }
    }
  });
}

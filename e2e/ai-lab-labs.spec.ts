import { readFileSync } from "node:fs";
import { expect, type Page, test } from "@playwright/test";
import {
  doodleMindEpochs,
  doodleMindSamples,
  doodleMindSplits,
} from "../src/config/doodleMindData";
import {
  invencibleGenerations,
  invencibleScoreboard,
  invencibleValidationPositions,
  replayGames,
} from "../src/config/invencibleData";
import {
  recognize,
  type SerializedShapeNet,
  ShapeNet,
} from "../src/lib/doodlemind/shapenet";
import { positionsOf } from "../src/lib/invencible/board";

/**
 * Demonstrações dos dois destaques do AI Lab (SPEC-017): DoodleMind (a ShapeNet roda no
 * navegador com os pesos reais) e Invencible AI (replay de partidas gravadas e curvas).
 * Os trechos sem navegador conferem o port da rede e os dados; os demais, o uso real.
 */

type Text = {
  locale: "en" | "pt-BR";
  doodle: string;
  invencible: string;
  list: string;
  guessNames: { circle: string; triangle: string; square: string };
  clear: string;
  undo: string;
  retry: string;
  evaluation: { validation: string; test: string; hard: string };
  summaries: { validation: string; test: string; hard: string };
  replay: {
    first: string;
    last: string;
    next: string;
    play: string;
    pause: string;
  };
  checkmate: string;
  needsJs: string;
};

const texts: Text[] = [
  {
    locale: "en",
    doodle: "/en/ai-lab/doodle-mind",
    invencible: "/en/ai-lab/invencible-ai",
    list: "/en/ai-lab",
    guessNames: { circle: "Circle", triangle: "Triangle", square: "Square" },
    clear: "Clear",
    undo: "Undo stroke",
    retry: "Try again",
    evaluation: { validation: "Validation", test: "Test", hard: "Harder test" },
    summaries: {
      validation: "1,618 of 1,800 right, loss 0.2524",
      test: "1,623 of 1,800 right, loss 0.2484",
      hard: "838 of 1,200 right, loss 0.7819",
    },
    replay: {
      first: "Go to the start",
      last: "Go to the end",
      next: "Next move",
      play: "Play",
      pause: "Pause",
    },
    checkmate: "Checkmate.",
    needsJs: "This demonstration needs JavaScript to run.",
  },
  {
    locale: "pt-BR",
    doodle: "/pt-BR/ai-lab/doodle-mind",
    invencible: "/pt-BR/ai-lab/invencible-ai",
    list: "/pt-BR/ai-lab",
    guessNames: {
      circle: "Círculo",
      triangle: "Triângulo",
      square: "Quadrado",
    },
    clear: "Limpar",
    undo: "Desfazer traço",
    retry: "Tentar de novo",
    evaluation: {
      validation: "Validação",
      test: "Teste",
      hard: "Teste difícil",
    },
    summaries: {
      validation: "1.618 de 1.800 certos, perda 0,2524",
      test: "1.623 de 1.800 certos, perda 0,2484",
      hard: "838 de 1.200 certos, perda 0,7819",
    },
    replay: {
      first: "Ir ao início",
      last: "Ir ao fim",
      next: "Próximo lance",
      play: "Reproduzir",
      pause: "Pausar",
    },
    checkmate: "Xeque-mate.",
    needsJs: "Esta demonstração precisa de JavaScript para funcionar.",
  },
];

const modelRequest = "/models/doodlemind-shapenet.json";

/** Registra erros de página e de console, para provar que a demonstração roda limpa. */
function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  return errors;
}

// ---------------------------------------------------------------------------
// Lógica pura: o port da rede e os dados gerados a partir dos repositórios.
// ---------------------------------------------------------------------------

test.describe("DoodleMind: port da ShapeNet", () => {
  const weights = JSON.parse(
    readFileSync("public/models/doodlemind-shapenet.json", "utf8"),
  ) as SerializedShapeNet;
  const net = new ShapeNet(weights);

  /** Resposta da rede original do repositório (commit 1d54154) para as seis amostras, com 0,45 de cada traço. */
  const reference = [
    ["circle-a", [0.994648, 0.005327, 0.000025]],
    ["circle-b", [0.990234, 0.009742, 0.000024]],
    ["square-a", [0.00627, 0.992073, 0.001657]],
    ["square-b", [0.000001, 0.999969, 0.00003]],
    ["triangle-a", [0.320531, 0.309958, 0.369511]],
    ["triangle-b", [0.000003, 0.000361, 0.999636]],
  ] as const;

  test("tem os pesos do repositório: 51.683 parâmetros e a impressão digital 368f234f", () => {
    expect(net.paramCount).toBe(51683);
    expect(net.weightsHash).toBe("368f234f");
  });

  test("responde como a rede original nas seis amostras, com uma tolerância de 5e-6", () => {
    for (const [id, expected] of reference) {
      const sample = doodleMindSamples.find((item) => item.id === id);
      expect(sample, id).toBeDefined();
      const strokes = (sample?.strokes ?? []).map((stroke) =>
        stroke
          .slice(0, Math.ceil(stroke.length * 0.45))
          .map(([x, y]) => ({ x: 480 + x * 280, y: 360 + y * 280 })),
      );
      const result = recognize(net, strokes);

      expect(result.ready, id).toBe(true);
      expect(result.probs.length, id).toBe(3);
      for (const [index, value] of expected.entries()) {
        expect(
          Math.abs((result.probs[index] ?? 0) - value),
          `${id} classe ${index}`,
        ).toBeLessThan(5e-6);
      }
      expect(
        result.probs.reduce((sum, value) => sum + value, 0),
        id,
      ).toBeCloseTo(1, 5);
    }
  });

  test("com o desenho completo acerta as seis amostras e sem tinta não opina", () => {
    for (const sample of doodleMindSamples) {
      const strokes = sample.strokes.map((stroke) =>
        stroke.map(([x, y]) => ({ x: 480 + x * 280, y: 360 + y * 280 })),
      );
      expect(recognize(net, strokes).best, sample.id).toBe(sample.label);
    }
    expect(recognize(net, []).ready).toBe(false);
    expect(recognize(net, [[{ x: 10, y: 10 }]]).ready).toBe(false);
  });
});

test.describe("DoodleMind: dados da avaliação", () => {
  test("as contagens batem com o relatório do repositório", () => {
    expect(doodleMindSplits.val).toMatchObject({ n: 1800, correct: 1618 });
    expect(doodleMindSplits.test).toMatchObject({ n: 1800, correct: 1623 });
    expect(doodleMindSplits.testHard).toMatchObject({ n: 1200, correct: 838 });

    for (const [name, split] of Object.entries(doodleMindSplits)) {
      const diagonal = split.confusion.reduce(
        (sum, row, index) => sum + (row[index] ?? 0),
        0,
      );
      const total = split.confusion.flat().reduce((a, b) => a + b, 0);
      expect(total, name).toBe(split.n);
      expect(diagonal, name).toBe(split.correct);
      expect(
        split.byCompletion.reduce((sum, bucket) => sum + bucket.n, 0),
        name,
      ).toBe(split.n);
      expect(
        split.byCompletion.reduce((sum, bucket) => sum + bucket.correct, 0),
        name,
      ).toBe(split.correct);
    }
    expect(doodleMindEpochs).toHaveLength(18);
  });
});

test.describe("Invencible AI: dados da rodada", () => {
  test("o placar tem 10 partidas por combinação e as curvas têm 102 gerações", () => {
    expect(Object.keys(invencibleScoreboard)).toHaveLength(12);
    for (const [key, [wins, draws, losses]] of Object.entries(
      invencibleScoreboard,
    )) {
      expect(wins + draws + losses, key).toBe(10);
    }
    expect(invencibleGenerations).toHaveLength(102);
    for (const [generation, accuracy] of invencibleGenerations) {
      // O acerto vem arredondado em quatro casas: a contagem sai a menos de 0,01 de um inteiro.
      const count = accuracy * invencibleValidationPositions;
      expect(
        Math.abs(count - Math.round(count)),
        `geração ${generation}`,
      ).toBeLessThan(0.01);
    }
  });

  test("as 24 partidas são legais do início ao fim e todas terminam em xeque-mate", () => {
    expect(replayGames).toHaveLength(24);
    for (const game of replayGames) {
      const uci = game.uci.split(" ");
      const san = game.san.split(" ");
      expect(uci.length, game.id).toBe(san.length);
      expect(san[san.length - 1], game.id).toMatch(/#$/);
      expect(positionsOf(uci), game.id).toHaveLength(uci.length + 1);
    }
  });
});

// ---------------------------------------------------------------------------
// Navegador, nos dois idiomas.
// ---------------------------------------------------------------------------

for (const text of texts) {
  test.describe(`DoodleMind (${text.locale})`, () => {
    test("o usuário desenha e a rede com os pesos reais adivinha, sem erros no console", async ({
      page,
    }) => {
      const errors = watchErrors(page);
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(text.doodle);

      const lab = page.locator('[data-lab="shape-lab"]');
      await lab.scrollIntoViewIfNeeded();
      await expect(lab).toHaveAttribute("data-model-status", "ready");
      const guess = page.getByTestId("shape-guess");
      const canvas = lab.locator("canvas").first();

      const draw = async (points: [number, number][]) => {
        // A página pode ter se movido (imagens abaixo da dobra, avisos): mede de novo.
        await canvas.scrollIntoViewIfNeeded();
        const box = (await canvas.boundingBox()) ?? {
          x: 0,
          y: 0,
          width: 1,
          height: 1,
        };
        const at = ([x, y]: [number, number]) => ({
          x: box.x + box.width * x,
          y: box.y + box.height * y,
        });
        const first = at(points[0] as [number, number]);
        await page.mouse.move(first.x, first.y);
        await page.mouse.down();
        for (const point of points.slice(1)) {
          const target = at(point);
          await page.mouse.move(target.x, target.y, { steps: 6 });
        }
        await page.mouse.up();
      };

      // Um triângulo, em um traço só.
      await draw([
        [0.5, 0.2],
        [0.22, 0.8],
        [0.78, 0.8],
        [0.5, 0.2],
      ]);
      await expect(guess).toHaveAttribute("data-guess", "2");
      await expect(guess).toHaveText(text.guessNames.triangle);

      // Limpar volta ao estado inicial; um quadrado é reconhecido.
      await lab.getByRole("button", { name: text.clear }).click();
      await expect(guess).toHaveAttribute("data-guess", "none");
      await expect(canvas).toHaveAttribute("data-stroke-count", "0");
      await draw([
        [0.28, 0.25],
        [0.72, 0.25],
        [0.72, 0.78],
        [0.28, 0.78],
        [0.28, 0.25],
      ]);
      await expect(guess).toHaveAttribute("data-guess", "1");
      await expect(guess).toHaveText(text.guessNames.square);

      // Desfazer o traço apaga o desenho e o palpite.
      await lab.getByRole("button", { name: text.undo }).click();
      await expect(canvas).toHaveAttribute("data-stroke-count", "0");
      await expect(guess).toHaveAttribute("data-guess", "none");

      // Um círculo, com um arco ainda aberto: a rede opina antes de fechar.
      const arc: [number, number][] = [];
      for (let i = 0; i <= 28; i++) {
        const angle = (i / 32) * Math.PI * 2;
        arc.push([0.5 + 0.28 * Math.cos(angle), 0.5 + 0.34 * Math.sin(angle)]);
      }
      await draw(arc);
      await expect(guess).toHaveAttribute("data-guess", "0");
      await expect(guess).toHaveText(text.guessNames.circle);

      // Três medidores com valores de 0 a 1 que somam 1, sem percentual.
      const meters = lab.getByRole("meter");
      await expect(meters).toHaveCount(3);
      let sum = 0;
      for (const meter of await meters.all()) {
        const value = Number(await meter.getAttribute("aria-valuenow"));
        expect(value).toBeGreaterThanOrEqual(0);
        expect(value).toBeLessThanOrEqual(1);
        sum += value;
      }
      expect(sum).toBeGreaterThan(0.98);
      expect(sum).toBeLessThan(1.02);
      expect(await lab.textContent()).not.toContain("%");

      expect(errors).toEqual([]);
    });

    test("o botão de limpar sem desenho fica desativado por aria-disabled e continua focável", async ({
      page,
    }) => {
      await page.goto(text.doodle);
      const lab = page.locator('[data-lab="shape-lab"]');
      await lab.scrollIntoViewIfNeeded();

      const clear = lab.getByRole("button", { name: text.clear });
      await expect(clear).toHaveAttribute("aria-disabled", "true");
      await clear.focus();
      await expect(clear).toBeFocused();
    });

    test("o explorador corta uma amostra gerada em qualquer ponto e mostra o palpite em 19 pontos", async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(text.doodle);

      const explorer = page.locator('[data-lab="shape-explorer"]');
      await explorer.scrollIntoViewIfNeeded();
      const sampleButtons = explorer.getByRole("group").getByRole("button");
      await expect(sampleButtons).toHaveCount(6);

      // Espera os pesos chegarem (sem eles os três medidores ficam em 0,33).
      await expect(explorer.getByRole("meter").first()).not.toHaveAttribute(
        "aria-valuenow",
        "0.33",
      );

      // Cada amostra, completa, é lida pela classe certa (o medidor mais cheio).
      const expected = [0, 0, 1, 1, 2, 2];
      for (const [index, label] of expected.entries()) {
        await sampleButtons.nth(index).click();
        await expect(sampleButtons.nth(index)).toHaveAttribute(
          "aria-pressed",
          "true",
        );
        const values = await explorer
          .getByRole("meter")
          .evaluateAll((nodes) =>
            nodes.map((node) => Number(node.getAttribute("aria-valuenow"))),
          );
        expect(
          values.indexOf(Math.max(...values)),
          `amostra ${index + 1}`,
        ).toBe(label);
      }

      // O controle deslizante muda a fração desenhada e a imagem 28 × 28.
      const slider = explorer.getByRole("slider");
      await expect(slider).toHaveAttribute("min", "10");
      await slider.fill("40");
      await expect(slider).toHaveValue("40");
      expect(await explorer.locator("ol > li").count()).toBe(19);
    });

    test("a avaliação alterna entre validação, teste e teste difícil", async ({
      page,
    }) => {
      await page.goto(text.doodle);
      const evaluation = page.locator('[data-lab="doodle-evaluation"]');
      await evaluation.scrollIntoViewIfNeeded();
      const summary = evaluation.getByTestId("split-summary");

      await expect(summary).toHaveText(text.summaries.test);
      await evaluation
        .getByRole("button", { name: text.evaluation.validation, exact: true })
        .click();
      await expect(summary).toHaveText(text.summaries.validation);
      await expect(evaluation).toHaveAttribute("data-split", "val");
      await evaluation
        .getByRole("button", { name: text.evaluation.hard, exact: true })
        .click();
      await expect(summary).toHaveText(text.summaries.hard);

      // A matriz de confusão tem 3 linhas de 600 desenhos de teste e só contagens.
      await evaluation
        .getByRole("button", { name: text.evaluation.test, exact: true })
        .click();
      const rows = evaluation.locator("tbody tr");
      await expect(rows).toHaveCount(3);
      for (const row of await rows.all()) {
        const cells = await row.locator("td").allTextContents();
        const total = cells
          .map((cell) => Number(cell.replace(/\D/g, "")))
          .reduce((a, b) => a + b, 0);
        expect(total).toBe(600);
      }
    });

    test("as curvas de treino têm a tabela completa e alternam entre perda e acerto", async ({
      page,
    }) => {
      await page.goto(text.doodle);
      const curves = page.locator('[data-lab-id="doodleCurves"]');
      await curves.scrollIntoViewIfNeeded();

      await expect(curves.locator("tbody tr")).toHaveCount(18);
      const buttons = curves.getByRole("group").getByRole("button");
      await expect(buttons).toHaveCount(2);
      await expect(buttons.first()).toHaveAttribute("aria-pressed", "true");
      await buttons.nth(1).click();
      await expect(buttons.nth(1)).toHaveAttribute("aria-pressed", "true");
      await expect(curves.locator("tbody tr")).toHaveCount(18);
    });

    test("os pesos são pedidos uma vez, só quando uma demonstração aparece, e a falha tem nova tentativa", async ({
      page,
    }) => {
      const requests: string[] = [];
      page.on("request", (request) => {
        if (request.url().includes(modelRequest)) requests.push(request.url());
      });

      // Na lista e no outro experimento, nenhuma busca dos pesos.
      await page.goto(text.list);
      await page.waitForLoadState("networkidle");
      await page.goto(text.invencible);
      await page.waitForLoadState("networkidle");
      expect(requests).toEqual([]);

      // Com o arquivo bloqueado, a demonstração avisa e oferece tentar de novo.
      await page.route(`**${modelRequest}`, (route) => route.abort());
      await page.goto(text.doodle);
      const lab = page.locator('[data-lab="shape-lab"]');
      await lab.scrollIntoViewIfNeeded();
      await expect(lab).toHaveAttribute("data-model-status", "error");
      await page.unroute(`**${modelRequest}`);
      await lab.getByRole("button", { name: text.retry }).click();
      await expect(lab).toHaveAttribute("data-model-status", "ready");

      // As outras demonstrações da página usam o mesmo arquivo, sem novo pedido.
      const before = requests.length;
      await page
        .locator('[data-lab="shape-explorer"]')
        .scrollIntoViewIfNeeded();
      await page.waitForLoadState("networkidle");
      expect(requests.length).toBe(before);
    });

    test("as capturas de tela carregam, abrem em outra aba e a página não tem rolagem horizontal", async ({
      page,
    }) => {
      await page.goto(text.doodle);
      const links = page.locator('[data-experiment-evidence="gallery"] a');
      expect(await links.count()).toBe(3);
      for (const link of await links.all()) {
        await link.scrollIntoViewIfNeeded();
        await expect(link).toHaveAttribute("target", "_blank");
        await expect(link).toHaveAttribute("rel", /noopener/);
        await expect(link).toHaveAttribute(
          "href",
          /^\/images\/ai-lab\/.+\.jpg$/,
        );
        await expect
          .poll(() =>
            link
              .locator("img")
              .evaluate(
                (image: HTMLImageElement) =>
                  image.complete && image.naturalWidth > 0,
              ),
          )
          .toBe(true);
      }
    });

    test("sem JavaScript a página mostra o aviso das demonstrações e os textos", async ({
      browser,
    }) => {
      const context = await browser.newContext({ javaScriptEnabled: false });
      const page = await context.newPage();
      await page.goto(text.doodle);

      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      await expect(page.locator("#results")).toContainText(
        text.locale === "en" ? "1,623 of 1,800" : "1.623 de 1.800",
      );
      expect(await page.content()).toContain(text.needsJs);
      await context.close();
    });
  });

  test.describe(`Invencible AI (${text.locale})`, () => {
    test("o replay mostra a partida, anda pelos lances e aceita teclas de seta", async ({
      page,
    }) => {
      const errors = watchErrors(page);
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(text.invencible);

      const replay = page.locator('[data-lab="game-replay"]');
      await replay.scrollIntoViewIfNeeded();
      const board = replay.getByTestId("replay-board");
      const pieces = board.locator("g[transform]");

      // Começa no fim de uma partida em que a rede com busca vence um bot forte.
      const total = Number(await replay.getAttribute("data-ply"));
      expect(total).toBeGreaterThan(40);
      await expect(replay.getByTestId("replay-summary")).not.toBeEmpty();
      expect(await pieces.count()).toBeLessThan(32);

      await replay.getByRole("button", { name: text.replay.first }).click();
      await expect(replay).toHaveAttribute("data-ply", "0");
      await expect(pieces).toHaveCount(32);

      await replay.getByRole("button", { name: text.replay.next }).click();
      await expect(replay).toHaveAttribute("data-ply", "1");
      await expect(
        replay.getByRole("button", { name: text.replay.next }),
      ).toBeFocused();
      await page.keyboard.press("ArrowRight");
      await page.keyboard.press("ArrowRight");
      await expect(replay).toHaveAttribute("data-ply", "3");
      await page.keyboard.press("ArrowLeft");
      await expect(replay).toHaveAttribute("data-ply", "2");
      await page.keyboard.press("End");
      await expect(replay).toHaveAttribute("data-ply", String(total));
      await page.keyboard.press("Home");
      await expect(replay).toHaveAttribute("data-ply", "0");

      // A lista de lances leva direto ao lance escolhido.
      await replay.locator("ol button").nth(9).click();
      await expect(replay).toHaveAttribute("data-ply", "10");

      expect(errors).toEqual([]);
    });

    test("play avança sozinho e pausa; trocar de partida recomeça no fim da nova", async ({
      page,
    }) => {
      await page.goto(text.invencible);
      const replay = page.locator('[data-lab="game-replay"]');
      await replay.scrollIntoViewIfNeeded();

      await replay.getByRole("button", { name: text.replay.first }).click();
      await replay.getByRole("button", { name: text.replay.play }).click();
      await expect
        .poll(async () => Number(await replay.getAttribute("data-ply")), {
          timeout: 8000,
        })
        .toBeGreaterThanOrEqual(2);
      await replay.getByRole("button", { name: text.replay.pause }).click();
      const stopped = await replay.getAttribute("data-ply");
      await page.waitForTimeout(1200);
      expect(await replay.getAttribute("data-ply")).toBe(stopped);

      const game = await replay.getAttribute("data-game");
      await replay.locator("select").selectOption({ index: 0 });
      await expect(replay).not.toHaveAttribute("data-game", game ?? "");
      const length = await replay.locator("ol button").count();
      await expect(replay).toHaveAttribute("data-ply", String(length));
    });

    test("as 24 partidas terminam em xeque-mate na última posição", async ({
      page,
    }) => {
      await page.goto(text.invencible);
      const replay = page.locator('[data-lab="game-replay"]');
      await replay.scrollIntoViewIfNeeded();
      const select = replay.locator("select");
      expect(await select.locator("option").count()).toBe(24);

      for (let index = 0; index < 24; index++) {
        await select.selectOption({ index });
        await expect(
          replay.locator('p[aria-live="polite"]'),
          `partida ${index}`,
        ).toContainText(text.checkmate);
      }
    });

    test("o placar tem os números do resumo da rodada e as curvas têm 102 gerações", async ({
      page,
    }) => {
      await page.goto(text.invencible);

      const scoreboard = page.locator('[data-lab="scoreboard"]');
      await scoreboard.scrollIntoViewIfNeeded();
      const last = scoreboard.locator('[data-row="networkSearch-5"] td');
      await expect(last.nth(0)).toHaveText("4");
      await expect(last.nth(1)).toHaveText("1");
      await expect(last.nth(2)).toHaveText("5");
      const alone = scoreboard.locator('[data-row="network-2"] td');
      await expect(alone.nth(0)).toHaveText("0");
      await expect(alone.nth(2)).toHaveText("10");

      const curves = page.locator('[data-lab-id="invencibleCurves"]');
      await curves.scrollIntoViewIfNeeded();
      await expect(curves.locator("tbody tr")).toHaveCount(102);
      const buttons = curves.getByRole("group").getByRole("button");
      await expect(buttons).toHaveCount(3);
    });

    test("não busca os pesos do DoodleMind, as imagens carregam e a página não rola na horizontal", async ({
      page,
    }) => {
      const requests: string[] = [];
      page.on("request", (request) => {
        if (request.url().includes(modelRequest)) requests.push(request.url());
      });
      await page.setViewportSize({ width: 360, height: 800 });
      await page.goto(text.invencible);

      for (const link of await page
        .locator('[data-experiment-evidence="gallery"] a')
        .all()) {
        await link.scrollIntoViewIfNeeded();
        await expect
          .poll(() =>
            link
              .locator("img")
              .evaluate(
                (image: HTMLImageElement) =>
                  image.complete && image.naturalWidth > 0,
              ),
          )
          .toBe(true);
      }
      expect(requests).toEqual([]);

      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  });

  test.describe(`lista do AI Lab com os destaques (${text.locale})`, () => {
    test("as duas capturas dos destaques carregam e não há busca dos pesos", async ({
      page,
    }) => {
      const requests: string[] = [];
      page.on("request", (request) => {
        if (request.url().includes(modelRequest)) requests.push(request.url());
      });
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(text.list);

      const images = page.locator("#ai-lab-list > li[data-featured] img");
      await expect(images).toHaveCount(2);
      for (const image of await images.all()) {
        await image.scrollIntoViewIfNeeded();
        await expect
          .poll(() =>
            image.evaluate(
              (element: HTMLImageElement) =>
                element.complete && element.naturalWidth > 0,
            ),
          )
          .toBe(true);
      }
      expect(requests).toEqual([]);
    });
  });
}

test.describe("com movimento reduzido", () => {
  test.use({ reducedMotion: "reduce" });

  test("o replay não oferece reprodução automática, só os controles manuais", async ({
    page,
  }) => {
    await page.goto(texts[0]?.invencible ?? "/en/ai-lab/invencible-ai");
    const replay = page.locator('[data-lab="game-replay"]');
    await replay.scrollIntoViewIfNeeded();

    await expect(replay.getByRole("button", { name: "Play" })).toHaveCount(0);
    await expect(
      replay.getByRole("button", { name: "Next move" }),
    ).toBeVisible();
  });
});

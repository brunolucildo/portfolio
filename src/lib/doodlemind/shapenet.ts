/**
 * Inferência da ShapeNet do DoodleMind (SPEC-017), portada do repositório público
 * brunolucildo/doodle-mind (`src/core/raster.ts`, `src/core/smooth.ts` e `src/ml/`).
 * Só o passo direto: os pesos são os do modelo treinado (`public/models/`), e o
 * pré-processamento é o mesmo do treino. Nada aqui treina nem usa biblioteca de
 * aprendizado de máquina; os buffers são criados uma vez e reaproveitados.
 *
 *   entrada 1×28×28
 *     Conv 3×3 (1→8)  + ReLU + MaxPool 2×2   → 8×14×14
 *     Conv 3×3 (8→16) + ReLU + MaxPool 2×2   → 16×7×7
 *     Dense 784→64 + ReLU
 *     Dense 64→3 → softmax
 */

export type Point = { x: number; y: number };
export type Stroke = Point[];

export const IMG_SIZE = 28;
export const CLASS_COUNT = 3;

/** Tinta mínima (px da lousa de 960 × 720) para a rede opinar, como no aplicativo. */
export const MIN_EXTENT = 36;
export const MIN_LENGTH = 60;

/** Lousa lógica do aplicativo original; o desenho do site usa o mesmo espaço. */
export const BOARD_WIDTH = 960;
export const BOARD_HEIGHT = 720;

// ---------------------------------------------------------------- limpeza dos traços

/** Pontos por "extensão do desenho" depois da reamostragem. */
const SAMPLES = 64;
const SMOOTH_PASSES = 2;

function resampleStroke(stroke: Stroke, spacing: number): Stroke {
  if (stroke.length < 2 || !(spacing > 0)) {
    return stroke.map((p) => ({ x: p.x, y: p.y }));
  }
  const first = stroke[0] as Point;
  const out: Point[] = [{ x: first.x, y: first.y }];
  let carry = 0;
  for (let i = 1; i < stroke.length; i++) {
    const a = stroke[i - 1] as Point;
    const b = stroke[i] as Point;
    const segLen = Math.hypot(b.x - a.x, b.y - a.y);
    if (segLen < 1e-12) continue;
    let pos = spacing - carry;
    while (pos <= segLen) {
      const t = pos / segLen;
      out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
      pos += spacing;
    }
    carry = segLen - (pos - spacing);
  }
  const last = stroke[stroke.length - 1] as Point;
  const tail = out[out.length - 1] as Point;
  if (Math.hypot(last.x - tail.x, last.y - tail.y) > 1e-9) {
    out.push({ x: last.x, y: last.y });
  }
  return out;
}

/** Média móvel [1 2 1] / 4 com as pontas fixas. */
function smoothStroke(stroke: Stroke): Stroke {
  let current = stroke;
  for (let pass = 0; pass < SMOOTH_PASSES && current.length >= 3; pass++) {
    const next: Point[] = [current[0] as Point];
    for (let i = 1; i < current.length - 1; i++) {
      const a = current[i - 1] as Point;
      const b = current[i] as Point;
      const c = current[i + 1] as Point;
      next.push({ x: (a.x + 2 * b.x + c.x) / 4, y: (a.y + 2 * b.y + c.y) / 4 });
    }
    next.push(current[current.length - 1] as Point);
    current = next;
  }
  return current;
}

function cleanStrokes(strokes: readonly Stroke[]): Stroke[] {
  const stats = inkStats(strokes);
  if (!(stats.extent > 1e-9)) {
    return strokes.map((s) => s.map((p) => ({ x: p.x, y: p.y })));
  }
  const spacing = stats.extent / SAMPLES;
  return strokes.map((s) => smoothStroke(resampleStroke(s, spacing)));
}

// ---------------------------------------------------------------- rasterização

export type InkStats = {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  /** Maior lado da caixa que contém a tinta. */
  extent: number;
  /** Comprimento total dos traços. */
  length: number;
  points: number;
};

export function inkStats(strokes: readonly Stroke[]): InkStats {
  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;
  let length = 0;
  let points = 0;
  for (const stroke of strokes) {
    for (let i = 0; i < stroke.length; i++) {
      const p = stroke[i] as Point;
      if (p.x < minX) minX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.x > maxX) maxX = p.x;
      if (p.y > maxY) maxY = p.y;
      points++;
      if (i > 0) {
        const q = stroke[i - 1] as Point;
        length += Math.hypot(p.x - q.x, p.y - q.y);
      }
    }
  }
  if (points === 0) {
    return { minX: 0, minY: 0, maxX: 0, maxY: 0, extent: 0, length: 0, points };
  }
  return {
    minX,
    minY,
    maxX,
    maxY,
    extent: Math.max(maxX - minX, maxY - minY),
    length,
    points,
  };
}

const MARGIN = 3;
/** Distância, em px da imagem, em que o traço some por completo. */
const FALLOFF = 1.25;

function stampSegment(
  img: Float32Array,
  size: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
) {
  const x0 = Math.max(0, Math.floor(Math.min(ax, bx) - FALLOFF));
  const x1 = Math.min(size - 1, Math.ceil(Math.max(ax, bx) + FALLOFF));
  const y0 = Math.max(0, Math.floor(Math.min(ay, by) - FALLOFF));
  const y1 = Math.min(size - 1, Math.ceil(Math.max(ay, by) + FALLOFF));
  const dx = bx - ax;
  const dy = by - ay;
  const len2 = dx * dx + dy * dy;
  for (let y = y0; y <= y1; y++) {
    const py = y + 0.5;
    for (let x = x0; x <= x1; x++) {
      const px = x + 0.5;
      let t = len2 > 1e-12 ? ((px - ax) * dx + (py - ay) * dy) / len2 : 0;
      t = Math.min(Math.max(t, 0), 1);
      const d = Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
      const v = FALLOFF - d;
      if (v > 0) {
        const value = Math.min(v, 1);
        const index = y * size + x;
        if (value > (img[index] as number)) img[index] = value;
      }
    }
  }
}

/** Traços (pontos da lousa) → imagem 28 × 28 em tons de cinza, de 0 a 1. */
export function rasterize(raw: readonly Stroke[], out?: Float32Array) {
  const size = IMG_SIZE;
  const img = out ?? new Float32Array(size * size);
  img.fill(0);
  const strokes = cleanStrokes(raw);
  const stats = inkStats(strokes);
  if (stats.points === 0) return img;

  const scale = stats.extent > 1e-9 ? (size - 2 * MARGIN) / stats.extent : 0;
  const cx = (stats.minX + stats.maxX) / 2;
  const cy = (stats.minY + stats.maxY) / 2;
  const half = size / 2;

  for (const stroke of strokes) {
    if (stroke.length === 0) continue;
    const first = stroke[0] as Point;
    let px = (first.x - cx) * scale + half;
    let py = (first.y - cy) * scale + half;
    if (stroke.length === 1) stampSegment(img, size, px, py, px, py);
    for (let i = 1; i < stroke.length; i++) {
      const p = stroke[i] as Point;
      const qx = (p.x - cx) * scale + half;
      const qy = (p.y - cy) * scale + half;
      stampSegment(img, size, px, py, qx, qy);
      px = qx;
      py = qy;
    }
  }
  return img;
}

// ---------------------------------------------------------------- rede

export type SerializedShapeNet = {
  format: "doodlemind-shapenet-v1";
  config: {
    imageSize: number;
    conv1: number;
    conv2: number;
    hidden: number;
    dropout: number;
    classes: number;
  };
  paramCount: number;
  weightsHash: string;
  /** Float32 little-endian em base64. */
  weights: string;
};

/** O que a rede calculou para uma imagem: probabilidades e as ativações de cada etapa. */
export type Inference = {
  probs: number[];
  /** Mapas da 1ª convolução depois de ReLU e max-pool: 8 × 14 × 14. */
  conv1: Float32Array;
  /** Mapas da 2ª convolução depois de ReLU e max-pool: 16 × 7 × 7. */
  conv2: Float32Array;
  /** Camada oculta depois de ReLU: 64 valores. */
  hidden: Float32Array;
};

function decodeWeights(base64: string): Float32Array {
  const text = atob(base64);
  const bytes = new Uint8Array(text.length);
  for (let i = 0; i < text.length; i++) bytes[i] = text.charCodeAt(i);
  // Float32 em little-endian, como o treino gravou.
  const view = new DataView(bytes.buffer);
  const out = new Float32Array(bytes.length / 4);
  for (let i = 0; i < out.length; i++) out[i] = view.getFloat32(i * 4, true);
  return out;
}

export class ShapeNet {
  readonly paramCount: number;
  readonly weightsHash: string;
  readonly conv1Filters: Float32Array;
  private readonly c1: number;
  private readonly c2: number;
  private readonly hiddenSize: number;
  private readonly classes: number;
  private readonly w1: Float32Array;
  private readonly b1: Float32Array;
  private readonly w2: Float32Array;
  private readonly b2: Float32Array;
  private readonly wd1: Float32Array;
  private readonly bd1: Float32Array;
  private readonly wd2: Float32Array;
  private readonly bd2: Float32Array;
  private readonly act1: Float32Array;
  private readonly pool1: Float32Array;
  private readonly act2: Float32Array;
  private readonly pool2: Float32Array;
  private readonly hid: Float32Array;
  private readonly logits: Float32Array;

  constructor(data: SerializedShapeNet) {
    if (data.format !== "doodlemind-shapenet-v1") {
      throw new Error(`Formato de modelo desconhecido: ${data.format}`);
    }
    const { imageSize, conv1, conv2, hidden, classes } = data.config;
    if (imageSize !== IMG_SIZE) throw new Error("Tamanho de imagem inesperado");
    const params = decodeWeights(data.weights);
    if (params.length !== data.paramCount) {
      throw new Error("Número de parâmetros incompatível");
    }
    this.paramCount = data.paramCount;
    this.weightsHash = data.weightsHash;
    this.c1 = conv1;
    this.c2 = conv2;
    this.hiddenSize = hidden;
    this.classes = classes;

    let offset = 0;
    const take = (count: number) => {
      const slice = params.subarray(offset, offset + count);
      offset += count;
      return slice;
    };
    // A ordem é a das camadas: pesos e vieses de cada uma, em sequência.
    this.w1 = take(conv1 * 9);
    this.b1 = take(conv1);
    this.w2 = take(conv2 * conv1 * 9);
    this.b2 = take(conv2);
    this.wd1 = take(hidden * conv2 * 7 * 7);
    this.bd1 = take(hidden);
    this.wd2 = take(classes * hidden);
    this.bd2 = take(classes);
    if (offset !== params.length)
      throw new Error("Pesos de tamanho inesperado");
    this.conv1Filters = this.w1;

    const s = IMG_SIZE;
    this.act1 = new Float32Array(conv1 * s * s);
    this.pool1 = new Float32Array(conv1 * (s / 2) * (s / 2));
    this.act2 = new Float32Array(conv2 * (s / 2) * (s / 2));
    this.pool2 = new Float32Array(conv2 * (s / 4) * (s / 4));
    this.hid = new Float32Array(hidden);
    this.logits = new Float32Array(classes);
  }

  /** Convolução 3 × 3 "same", seguida de ReLU (como `Conv2D` + `ReLU` do original). */
  private conv(
    x: Float32Array,
    inC: number,
    outC: number,
    size: number,
    w: Float32Array,
    b: Float32Array,
    out: Float32Array,
  ) {
    const plane = size * size;
    for (let oc = 0; oc < outC; oc++) {
      const o0 = oc * plane;
      const bias = b[oc] as number;
      for (let i = 0; i < plane; i++) out[o0 + i] = bias;
      for (let ic = 0; ic < inC; ic++) {
        const i0 = ic * plane;
        for (let ky = 0; ky < 3; ky++) {
          const dy = ky - 1;
          const yStart = dy < 0 ? 1 : 0;
          const yEnd = dy > 0 ? size - 1 : size;
          for (let kx = 0; kx < 3; kx++) {
            const dx = kx - 1;
            const wv = w[((oc * inC + ic) * 3 + ky) * 3 + kx] as number;
            const xStart = dx < 0 ? 1 : 0;
            const xEnd = dx > 0 ? size - 1 : size;
            for (let y = yStart; y < yEnd; y++) {
              const oRow = o0 + y * size;
              const iRow = i0 + (y + dy) * size + dx;
              for (let xx = xStart; xx < xEnd; xx++) {
                out[oRow + xx] =
                  (out[oRow + xx] as number) + wv * (x[iRow + xx] as number);
              }
            }
          }
        }
      }
    }
    for (let i = 0; i < out.length; i++) {
      if ((out[i] as number) < 0) out[i] = 0;
    }
  }

  private pool(
    x: Float32Array,
    channels: number,
    size: number,
    out: Float32Array,
  ) {
    const half = size >> 1;
    let o = 0;
    for (let c = 0; c < channels; c++) {
      const base = c * size * size;
      for (let y = 0; y < half; y++) {
        for (let xx = 0; xx < half; xx++) {
          const i = base + 2 * y * size + 2 * xx;
          let best = x[i] as number;
          if ((x[i + 1] as number) > best) best = x[i + 1] as number;
          if ((x[i + size] as number) > best) best = x[i + size] as number;
          if ((x[i + size + 1] as number) > best)
            best = x[i + size + 1] as number;
          out[o++] = best;
        }
      }
    }
  }

  /** Passo direto de uma imagem 28 × 28. As ativações devolvidas são buffers reaproveitados. */
  infer(image: Float32Array): Inference {
    const s = IMG_SIZE;
    this.conv(image, 1, this.c1, s, this.w1, this.b1, this.act1);
    this.pool(this.act1, this.c1, s, this.pool1);
    this.conv(this.pool1, this.c1, this.c2, s / 2, this.w2, this.b2, this.act2);
    this.pool(this.act2, this.c2, s / 2, this.pool2);

    const inSize = this.c2 * (s / 4) * (s / 4);
    for (let o = 0; o < this.hiddenSize; o++) {
      let sum = this.bd1[o] as number;
      const row = o * inSize;
      for (let i = 0; i < inSize; i++) {
        sum += (this.wd1[row + i] as number) * (this.pool2[i] as number);
      }
      this.hid[o] = Math.max(sum, 0);
    }
    for (let o = 0; o < this.classes; o++) {
      let sum = this.bd2[o] as number;
      const row = o * this.hiddenSize;
      for (let i = 0; i < this.hiddenSize; i++) {
        sum += (this.wd2[row + i] as number) * (this.hid[i] as number);
      }
      this.logits[o] = sum;
    }

    let max = Number.NEGATIVE_INFINITY;
    for (const value of this.logits) if (value > max) max = value;
    let total = 0;
    const exps = Array.from(this.logits, (v) => {
      const e = Math.exp(v - max);
      total += e;
      return e;
    });
    return {
      probs: exps.map((e) => e / total),
      conv1: this.pool1,
      conv2: this.pool2,
      hidden: this.hid,
    };
  }
}

export type Recognition = {
  /** Falso enquanto há pouca tinta: a rede não opina, e `probs` fica uniforme. */
  ready: boolean;
  probs: number[];
  best: number;
  confidence: number;
  ink: InkStats;
  /** Imagem 28 × 28 que a rede enxergou. */
  image: Float32Array;
  inference: Inference | null;
};

/** Traços da lousa → imagem 28 × 28 → ShapeNet → probabilidades, como no aplicativo. */
export function recognize(
  net: ShapeNet,
  strokes: readonly Stroke[],
): Recognition {
  const image = new Float32Array(IMG_SIZE * IMG_SIZE);
  const ink = inkStats(strokes);
  rasterize(strokes, image);
  const uniform = Array.from({ length: CLASS_COUNT }, () => 1 / CLASS_COUNT);
  if (ink.extent < MIN_EXTENT || ink.length < MIN_LENGTH) {
    return {
      ready: false,
      probs: uniform,
      best: 0,
      confidence: 1 / CLASS_COUNT,
      ink,
      image,
      inference: null,
    };
  }
  const inference = net.infer(image);
  let best = 0;
  for (let c = 1; c < inference.probs.length; c++) {
    if ((inference.probs[c] as number) > (inference.probs[best] as number)) {
      best = c;
    }
  }
  return {
    ready: true,
    probs: inference.probs,
    best,
    confidence: inference.probs[best] as number,
    ink,
    image,
    inference,
  };
}

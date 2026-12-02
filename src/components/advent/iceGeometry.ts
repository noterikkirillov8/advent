// Геометрия для «Break the Ice»: форма глыбы, рисунок внутри, трещины от места удара и осколки.
// Трещины и осколки — одно и то же: осколки собираются из линий трещин, поэтому разлетаются ровно те куски, что видны.

export type Pt = { x: number; y: number };
export type Rng = () => number;

/** Детерминированный генератор: одна и та же глыба из одного зерна, и никакого Math.random при отрисовке на сервере. */
export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TAU = Math.PI * 2;
const range = (r: Rng, a: number, b: number) => a + (b - a) * r();
const lerp = (a: Pt, b: Pt, t: number): Pt => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
const dist = (a: Pt, b: Pt) => Math.hypot(b.x - a.x, b.y - a.y);
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const r1 = (v: number) => Math.round(v * 10) / 10;

export function polyD(pts: Pt[], closed = false): string {
  if (!pts.length) return "";
  const body = pts.map((p, i) => `${i ? "L" : "M"}${r1(p.x)} ${r1(p.y)}`).join("");
  return closed ? `${body}Z` : body;
}

export function pointInPolygon(p: Pt, poly: Pt[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j];
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

function distToSeg(p: Pt, a: Pt, b: Pt): number {
  const l2 = (b.x - a.x) ** 2 + (b.y - a.y) ** 2;
  const t = l2 ? clamp(((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / l2, 0, 1) : 0;
  return dist(p, lerp(a, b, t));
}

function edgeDistance(p: Pt, poly: Pt[]): number {
  let d = Infinity;
  for (let i = 0; i < poly.length; i++) d = Math.min(d, distToSeg(p, poly[i], poly[(i + 1) % poly.length]));
  return d;
}

/** Пересечение отрезков pq и rs: параметры t (на pq) и u (на rs) или null. */
function segInter(p: Pt, q: Pt, r: Pt, s: Pt): { t: number; u: number } | null {
  const ax = q.x - p.x, ay = q.y - p.y, bx = s.x - r.x, by = s.y - r.y;
  const den = ax * by - ay * bx;
  if (Math.abs(den) < 1e-9) return null;
  const cx = r.x - p.x, cy = r.y - p.y;
  const t = (cx * by - cy * bx) / den;
  const u = (cx * ay - cy * ax) / den;
  if (t < 0 || t > 1 || u < 0 || u > 1) return null;
  return { t, u };
}

function polygonArea(pts: Pt[]): number {
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[(i + 1) % pts.length];
    a += p.x * q.y - q.x * p.y;
  }
  return a / 2;
}

function centroid(pts: Pt[]): Pt {
  const a = polygonArea(pts);
  if (Math.abs(a) < 1e-6) return pts.reduce((s, p) => ({ x: s.x + p.x / pts.length, y: s.y + p.y / pts.length }), { x: 0, y: 0 });
  let cx = 0, cy = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[(i + 1) % pts.length];
    const f = p.x * q.y - q.x * p.y;
    cx += (p.x + q.x) * f;
    cy += (p.y + q.y) * f;
  }
  return { x: cx / (6 * a), y: cy / (6 * a) };
}

/** Шестилучевая снежинка с маленькими веточками: один путь, чтобы рисовать одним штрихом. */
export function flakeD(cx: number, cy: number, R: number, rot = 0): string {
  const parts: string[] = [];
  const at = (ang: number, d: number): Pt => ({ x: cx + Math.cos(ang) * d, y: cy + Math.sin(ang) * d });
  for (let i = 0; i < 6; i++) {
    const a = rot + (i * TAU) / 6;
    const tip = at(a, R);
    parts.push(`M${r1(cx)} ${r1(cy)}L${r1(tip.x)} ${r1(tip.y)}`);
    const base = at(a, R * 0.55);
    for (const side of [-1, 1]) {
      const b = { x: base.x + Math.cos(a + side * 0.75) * R * 0.3, y: base.y + Math.sin(a + side * 0.75) * R * 0.3 };
      parts.push(`M${r1(base.x)} ${r1(base.y)}L${r1(b.x)} ${r1(b.y)}`);
    }
  }
  return parts.join("");
}

/* ───────── Глыба: каждая своя ───────── */

export type IceArt = {
  W: number;
  H: number;
  outline: Pt[];
  /** Толщина: верхняя грань сдвинута на этот вектор, получается боковая грань снизу и справа. */
  depthVec: Pt;
  fill: { x1: number; y1: number; x2: number; y2: number; stops: string[] };
  side: { top: string; bottom: string };
  deeps: { x: number; y: number; r: number; color: string; opacity: number }[];
  cloud: { x: number; y: number; rx: number; ry: number; rot: number; opacity: number };
  card: { x: number; y: number; w: number; h: number; rot: number };
  streaks: { d: string; width: number; opacity: number; soft: boolean }[];
  planes: { d: string; edge: string; opacity: number }[];
  bubbles: { x: number; y: number; r: number }[];
  flake: { d: string; width: number };
  facets: { d: string; edge: string }[];
  glints: string[];
  rim: { light: string; dark: string };
  crack: string;
  frostSeed: number;
};

const hsl = (h: number, s: number, l: number) => `hsl(${r1(h)} ${r1(s)}% ${r1(l)}%)`;

/** Внутренняя нормаль ребра a→b при обходе по часовой стрелке на экране. */
function inward(a: Pt, b: Pt): Pt {
  const len = dist(a, b) || 1;
  return { x: -(b.y - a.y) / len, y: (b.x - a.x) / len };
}

/** Контур: рубленый, с крупными сколами и выщерблинами. Силуэты двух глыб различаются с первого взгляда. */
function makeOutline(r: Rng, W: number, H: number, dv: Pt): { outline: Pt[]; chips: Pt[][] } {
  const m = Math.min(W, H);
  const left = m * range(r, 0.03, 0.1), top = m * range(r, 0.03, 0.09);
  const right = dv.x + m * range(r, 0.02, 0.08), bottom = dv.y + m * range(r, 0.02, 0.07);
  const j = () => range(r, -7, 7);
  const corners: Pt[] = [
    { x: left + j(), y: top + j() },
    { x: W - right + j(), y: top + j() },
    { x: W - right + j(), y: H - bottom + j() },
    { x: left + j(), y: H - bottom + j() },
  ];
  // Сколоты два-три угла, каждый по-своему: крупно, мелко, в одну или две грани.
  const order = [0, 1, 2, 3].sort(() => r() - 0.5);
  const chipped = new Set(order.slice(0, 2 + Math.floor(r() * 2)));
  const base: Pt[] = [];
  const chips: Pt[][] = [];
  corners.forEach((c, i) => {
    if (!chipped.has(i)) return void base.push(c);
    const prev = corners[(i + 3) % 4], next = corners[(i + 1) % 4];
    const big = r() < 0.6;
    const p1 = lerp(c, prev, range(r, big ? 34 : 16, big ? 62 : 30) / dist(c, prev));
    const p2 = lerp(c, next, range(r, big ? 30 : 14, big ? 56 : 28) / dist(c, next));
    const chain = [p1];
    if (r() < 0.6) chain.push(lerp(lerp(p1, p2, range(r, 0.3, 0.7)), c, range(r, 0.15, 0.45)));
    chain.push(p2);
    base.push(...chain);
    chips.push(chain);
  });

  const long = base.map((_, i) => i).filter((i) => dist(base[i], base[(i + 1) % base.length]) > 110);
  const notches = new Set(long.sort(() => r() - 0.5).slice(0, 1 + Math.floor(r() * 3)));
  const out: Pt[] = [];
  base.forEach((a, i) => {
    const b = base[(i + 1) % base.length];
    out.push(a);
    const len = dist(a, b);
    if (len < 30) return;
    const n = inward(a, b);
    // Ребро слегка выгнуто или вогнуто, как у рубленого льда.
    const bow = range(r, -7, 7);
    const steps = Math.max(2, Math.round(len / range(r, 22, 40)));
    const notchAt = notches.has(i) ? 1 + Math.floor(r() * (steps - 1)) : -1;
    for (let s = 1; s < steps; s++) {
      const t = (s + range(r, -0.25, 0.25)) / steps;
      const p = lerp(a, b, t);
      const off = Math.sin(t * Math.PI) * bow + range(r, -2.6, 2.6);
      if (s === notchAt) {
        const w = range(r, 6, 14) / len, depth = range(r, 5, 13);
        out.push(lerp(a, b, t - w));
        out.push({ x: p.x + n.x * depth, y: p.y + n.y * depth });
        if (r() < 0.5) out.push({ x: p.x + n.x * depth * 0.5 + (b.x - a.x) / len * 4, y: p.y + n.y * depth * 0.5 + (b.y - a.y) / len * 4 });
        out.push(lerp(a, b, t + w * range(r, 0.6, 1.3)));
      } else {
        out.push({ x: p.x + n.x * off, y: p.y + n.y * off });
      }
    }
  });

  // Легкий наклон всей глыбы.
  const tilt = range(r, -0.03, 0.03), cx = W / 2, cy = H / 2;
  const cos = Math.cos(tilt), sin = Math.sin(tilt);
  const turn = (p: Pt) => ({ x: cx + (p.x - cx) * cos - (p.y - cy) * sin, y: cy + (p.x - cx) * sin + (p.y - cy) * cos });
  return { outline: out.map(turn), chips: chips.map((c) => c.map(turn)) };
}

function curve(r: Rng, a: Pt, b: Pt, bend: number): string {
  const mid = lerp(a, b, range(r, 0.35, 0.65));
  const len = dist(a, b) || 1;
  const nx = -(b.y - a.y) / len, ny = (b.x - a.x) / len;
  const c = { x: mid.x + nx * bend, y: mid.y + ny * bend };
  return `M${r1(a.x)} ${r1(a.y)}Q${r1(c.x)} ${r1(c.y)} ${r1(b.x)} ${r1(b.y)}`;
}

export function makeIce(seed: number, W: number, H: number): IceArt {
  const r = mulberry32(seed);
  const depthVec = { x: range(r, 2, 5), y: range(r, 8, 13) };
  const { outline, chips } = makeOutline(r, W, H, depthVec);
  const c0 = centroid(outline);
  const inside = (p: Pt, margin: number) => pointInPolygon(p, outline) && edgeDistance(p, outline) > margin;
  const somewhere = (margin: number, avoid?: (p: Pt) => boolean): Pt => {
    for (let i = 0; i < 40; i++) {
      const p = { x: range(r, 0, W), y: range(r, 0, H) };
      if (inside(p, margin) && !(avoid && avoid(p))) return p;
    }
    return { x: W * range(r, 0.3, 0.7), y: H * range(r, 0.3, 0.7) };
  };

  // Оттенок: холодный бело-сине-зеленый, рядом с молочной бумагой, хвоей и бордо.
  const hue = range(r, 166, 206);
  const sat = range(r, 16, 32);
  const topL = range(r, 84, 90), botL = range(r, 63, 73);
  const ang = range(r, -0.5, 0.5) + Math.PI / 2 + (r() < 0.3 ? range(r, -0.6, 0.6) : 0);
  const half = Math.hypot(W, H) / 2;
  const fill = {
    x1: W / 2 - Math.cos(ang) * half, y1: H / 2 - Math.sin(ang) * half,
    x2: W / 2 + Math.cos(ang) * half, y2: H / 2 + Math.sin(ang) * half,
    stops: [hsl(hue - 4, sat - 4, topL), hsl(hue + 3, sat + 2, (topL + botL) / 2 + range(r, -2, 2)), hsl(hue + 8, sat + 6, botL)],
  };
  const side = { top: hsl(hue + 6, sat + 2, range(r, 74, 80)), bottom: hsl(hue + 10, sat + 6, range(r, 52, 60)) };

  // Глубина: темные «толстые» места против светлой мутной середины, контраст заметнее.
  const deeps: IceArt["deeps"] = [];
  const nDeep = 1 + Math.floor(r() * 2);
  for (let i = 0; i < nDeep; i++) {
    const p = somewhere(4);
    deeps.push({ x: p.x, y: p.y, r: W * range(r, i ? 0.14 : 0.28, i ? 0.26 : 0.5), color: hsl(hue + 8, sat + 20, range(r, 36, 46)), opacity: range(r, 0.42, 0.62) });
  }
  const cp = somewhere(30);
  const cloud = { x: cp.x, y: cp.y, rx: W * range(r, 0.16, 0.3), ry: H * range(r, 0.14, 0.28), rot: range(r, -30, 30), opacity: range(r, 0.55, 0.8) };

  const cw = W * range(r, 0.54, 0.66), ch = H * range(r, 0.4, 0.52);
  const card = { x: W / 2 - cw / 2 + range(r, -10, 10), y: H / 2 - ch / 2 + range(r, -8, 8), w: cw, h: ch, rot: range(r, -4, 4) };
  const onCard = (p: Pt) => p.x > card.x - 6 && p.x < card.x + card.w + 6 && p.y > card.y - 6 && p.y < card.y + card.h + 6;

  // Внутренние полосы: мягкие пелены и тонкие плоскости, иногда пучком параллельно.
  const streaks: IceArt["streaks"] = [];
  const veils = 1 + Math.floor(r() * 3);
  for (let i = 0; i < veils; i++) {
    const a = somewhere(6), b = somewhere(6);
    if (dist(a, b) < W * 0.3) continue;
    streaks.push({ d: curve(r, a, b, range(r, -40, 40)), width: range(r, 3, 9), opacity: range(r, 0.16, 0.32), soft: true });
  }
  const lines = 2 + Math.floor(r() * 3);
  for (let i = 0; i < lines; i++) {
    const a = somewhere(14);
    const th = range(r, 0, TAU), len = range(r, 40, 140);
    const b = { x: a.x + Math.cos(th) * len, y: a.y + Math.sin(th) * len };
    streaks.push({ d: curve(r, a, b, range(r, -12, 12)), width: range(r, 0.5, 1.1), opacity: range(r, 0.35, 0.65), soft: false });
  }

  // Плоскости раскола внутри льда: узкие клинья, один край ловит свет.
  const planes: IceArt["planes"] = [];
  const nPlanes = 2 + Math.floor(r() * 3);
  for (let i = 0; i < nPlanes; i++) {
    const a = somewhere(16);
    const th = range(r, 0, TAU), len = range(r, 50, 150);
    const b = { x: a.x + Math.cos(th) * len, y: a.y + Math.sin(th) * len };
    const n = { x: -Math.sin(th), y: Math.cos(th) };
    const wa = range(r, 4, 12), wb = range(r, 1, 3);
    const b2 = { x: b.x + n.x * wb, y: b.y + n.y * wb }, a2 = { x: a.x + n.x * wa, y: a.y + n.y * wa };
    planes.push({ d: polyD([a, b, b2, a2], true), edge: polyD([a, b]), opacity: range(r, 0.08, 0.18) });
  }

  // Пузырьки: одна-две цепочки вверх и несколько одиночных.
  const bubbles: IceArt["bubbles"] = [];
  const trails = 1 + Math.floor(r() * 2);
  for (let t = 0; t < trails; t++) {
    let p = somewhere(18);
    const th = -Math.PI / 2 + range(r, -0.7, 0.7);
    const n = 4 + Math.floor(r() * 6);
    let rad = range(r, 2, 3.4);
    for (let k = 0; k < n && inside(p, 4); k++) {
      bubbles.push({ x: p.x, y: p.y, r: rad });
      const step = range(r, 4.5, 11);
      p = { x: p.x + Math.cos(th) * step + range(r, -2, 2), y: p.y + Math.sin(th) * step };
      rad = Math.max(0.7, rad * range(r, 0.7, 0.98));
    }
  }
  const singles = 3 + Math.floor(r() * 5);
  for (let k = 0; k < singles; k++) {
    const p = somewhere(8);
    bubbles.push({ x: p.x, y: p.y, r: range(r, 0.6, 2.2) });
  }

  // Снежинка: в другом месте и другого размера, не на карточке.
  const fp = somewhere(24, onCard);
  const R = range(r, 5.5, 12);
  const flake = { d: flakeD(fp.x, fp.y, R, range(r, 0, TAU)), width: R > 9 ? 0.95 : 0.8 };

  // Грани сколов светлые: скол — свежая плоскость, она блестит.
  const facets = chips.map((chain) => {
    const depth = range(r, 5, 9);
    const inner = chain.map((p) => lerp(p, c0, depth / (dist(p, c0) || 1)));
    const edge = chain.map((p) => lerp(p, c0, 1.4 / (dist(p, c0) || 1)));
    return { d: polyD([...chain, ...inner.reverse()], true), edge: polyD(edge) };
  });

  // Блики вдоль верхнего края: короткие четкие штрихи на двух-трех участках.
  const glints: string[] = [];
  const topEdges = outline.map((_, i) => i).filter((i) => {
    const a = outline[i], b = outline[(i + 1) % outline.length];
    return inward(a, b).y > 0.8 && dist(a, b) > 8;
  });
  const nGlint = Math.min(topEdges.length, 2 + Math.floor(r() * 2));
  const picks = topEdges.sort(() => r() - 0.5).slice(0, nGlint);
  for (const i of picks) {
    const run: Pt[] = [];
    const count = 2 + Math.floor(r() * 2);
    for (let k = 0; k <= count; k++) {
      const a = outline[(i + k) % outline.length], b = outline[(i + k + 1) % outline.length];
      const n = inward(a, b);
      if (n.y < 0.6) break;
      run.push({ x: a.x + n.x * 2.6, y: a.y + n.y * 2.6 });
    }
    if (run.length > 1) glints.push(polyD(run));
  }

  return {
    W, H, outline, depthVec, fill, side, deeps, cloud, card, streaks, planes, bubbles, flake, facets, glints,
    rim: { light: "rgb(255 255 255 / 0.95)", dark: hsl(hue + 8, sat + 18, 38) },
    crack: hsl(hue + 6, sat + 14, 24),
    frostSeed: Math.floor(r() * 1000),
  };
}

/* ───────── Трещины и осколки ───────── */

export type Crack = {
  id: number;
  pts: Pt[];
  /** Конец трещины еще не дошел до края или другой трещины. */
  open: boolean;
  /** Задержка и длительность прорисовки, мс. */
  delay: number;
  dur: number;
  /** Белая полоса плоскости раскола: широкая у места удара, волосок на конце. */
  band: string;
  /** Более бледная и широкая полоса вокруг: помутнение льда у трещины. */
  halo: string;
  /** Короткая волосяная трещинка: рисуется линией и в осколки не входит. */
  hairline: boolean;
};

/** След удара: смятая белая звездочка из коротких осколков и одной-двух дуг. */
export type Impact = { id: number; x: number; y: number; splinters: string; core: string; arcs: string };

/** Ломаная превращается в полосу неровной ширины: от w0 у начала до w1 на конце, чуть смещенную в одну сторону. */
function bandD(r: Rng, src: Pt[], w0: number, w1: number): string {
  if (src.length < 2) return "";
  // Промежуточные точки делают край полосы неровным.
  const pts: Pt[] = [src[0]];
  for (let i = 1; i < src.length; i++) {
    if (dist(src[i - 1], src[i]) > 10) pts.push(lerp(src[i - 1], src[i], range(r, 0.35, 0.65)));
    pts.push(src[i]);
  }
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + dist(pts[i - 1], pts[i]));
  const total = cum[cum.length - 1] || 1;
  const left: Pt[] = [], right: Pt[] = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const n = inward(a, b);
    const edge = i === 0 || i === pts.length - 1;
    const w = (w0 + (w1 - w0) * Math.pow(cum[i] / total, 0.6)) * (edge ? 1 : range(r, 0.65, 1.35));
    const k = edge ? 0.5 : range(r, 0.28, 0.72);
    left.push({ x: p.x + n.x * w * 2 * k, y: p.y + n.y * w * 2 * k });
    right.push({ x: p.x - n.x * w * 2 * (1 - k), y: p.y - n.y * w * 2 * (1 - k) });
  });
  return polyD([...left, ...right.reverse()], true);
}

function makeImpact(r: Rng, id: number, p: Pt, k: number): Impact {
  const parts: string[] = [];
  const n = (k === 4 ? 10 : 6 + k) + Math.floor(r() * 4);
  const reach = 7 + k * 2.4;
  for (let i = 0; i < n; i++) {
    const th = (i / n) * TAU + range(r, -0.25, 0.25);
    const len = range(r, reach * 0.5, reach * 1.6);
    const half = range(r, 0.14, 0.3);
    const b1 = { x: p.x + Math.cos(th - half) * 3, y: p.y + Math.sin(th - half) * 3 };
    const b2 = { x: p.x + Math.cos(th + half) * 3, y: p.y + Math.sin(th + half) * 3 };
    const tip = { x: p.x + Math.cos(th) * len, y: p.y + Math.sin(th) * len };
    parts.push(polyD([b1, tip, b2], true));
  }
  const core: Pt[] = [];
  const nc = 6 + Math.floor(r() * 3);
  for (let i = 0; i < nc; i++) {
    const th = (i / nc) * TAU, rr = range(r, 2.8, 4.8) + k * 0.5;
    core.push({ x: p.x + Math.cos(th) * rr, y: p.y + Math.sin(th) * rr });
  }
  const arcs: string[] = [];
  const na = 1 + Math.floor(r() * 2);
  for (let a = 0; a < na; a++) {
    const rad = range(r, 8, 12) + a * range(r, 4, 7) + k * 1.5;
    const th0 = r() * TAU, span = range(r, 1, 2.6);
    const arc: Pt[] = [];
    for (let s = 0; s <= 5; s++) {
      const th = th0 + (span * s) / 5;
      const rr = rad * range(r, 0.9, 1.1);
      arc.push({ x: p.x + Math.cos(th) * rr, y: p.y + Math.sin(th) * rr });
    }
    arcs.push(polyD(arc));
  }
  return { id, x: p.x, y: p.y, splinters: parts.join(""), core: polyD(core, true), arcs: arcs.join("") };
}

export type Shard = { pts: Pt[]; cx: number; cy: number; area: number; box: [number, number, number, number] };

type Segment = { a: Pt; b: Pt; owner: number };

// Сила ударов: длина лучей в долях ширины, ветки и кольцевые трещины вокруг точки удара.
const HIT = [
  null,
  { rays: [3, 4], reach: 0.24, branches: [1, 1], rings: [[14, 24]], pairs: [1, 1], micro: [3, 5] },
  { rays: [4, 4], reach: 0.4, branches: [1, 2], rings: [[24, 40]], pairs: [1, 1], micro: [10, 14] },
  { rays: [4, 5], reach: 0.62, branches: [2, 2], rings: [[22, 36]], pairs: [1, 2], micro: [18, 24] },
  { rays: [4, 5], reach: 3, branches: [1, 2], rings: [[18, 30], [44, 64]], pairs: [1, 2], micro: [0, 0] },
] as const;

export const SHARDS_MIN = 14;
export const SHARDS_MAX = 22;

export class Fracture {
  cracks: Crack[] = [];
  /** След последнего удара. */
  impact: Impact | null = null;
  private nextId = 0;

  readonly art: IceArt;
  private r: Rng;

  constructor(art: IceArt, r: Rng) {
    this.art = art;
    this.r = r;
  }

  private segments(): Segment[] {
    const segs: Segment[] = [];
    const o = this.art.outline;
    for (let i = 0; i < o.length; i++) segs.push({ a: o[i], b: o[(i + 1) % o.length], owner: -1 });
    for (const c of this.cracks) for (let i = 1; i < c.pts.length; i++) segs.push({ a: c.pts[i - 1], b: c.pts[i], owner: c.id });
    return segs;
  }

  /** Трещина растет зубчатыми отрезками и останавливается, как только упирается в край или другую трещину. */
  private grow(start: Pt, heading: number, maxLen: number, self: number): { pts: Pt[]; open: boolean } {
    const r = this.r;
    const stops = this.segments().filter((s) => s.owner !== self);
    const pts = [start];
    let cur = start, len = 0, wander = 0;
    while (len < maxLen) {
      wander = clamp(wander + range(r, -0.2, 0.2), -0.38, 0.38);
      const ang = heading + wander + range(r, -0.42, 0.42);
      const step = range(r, 12, 30);
      const next = { x: cur.x + Math.cos(ang) * step, y: cur.y + Math.sin(ang) * step };
      let best: number | null = null;
      for (const s of stops) {
        const hit = segInter(cur, next, s.a, s.b);
        // Начало отрезка лежит на родительской трещине: это касание не считаем.
        if (hit && hit.t * step > 0.5 && (best === null || hit.t < best)) best = hit.t;
      }
      if (best !== null) {
        // Чуть перелетаем через границу, чтобы пересечение было настоящим; хвостик потом отрезается.
        pts.push(lerp(cur, next, Math.min(1, best + 0.8 / step)));
        return { pts, open: false };
      }
      pts.push(next);
      cur = next;
      len += step;
    }
    return { pts, open: true };
  }

  private add(pts: Pt[], open: boolean, delay: number, dur: number, w0: number, w1: number): Crack {
    const r = this.r;
    const c = { id: this.nextId++, pts, open, delay, dur, band: bandD(r, pts, w0, w1), halo: bandD(r, pts, w0 * 2.3, w1 * 2.5), hairline: false };
    this.cracks.push(c);
    return c;
  }

  /** Волосяные трещинки от уже видимых трещин: только рисунок, на осколки не влияют. */
  private micro(count: number, delay: number): Crack[] {
    const r = this.r, out: Crack[] = [];
    const pool = this.cracks.filter((c) => c.pts.length > 2);
    for (let i = 0; i < count && pool.length; i++) {
      const c = pool[Math.floor(r() * pool.length)];
      const j = 1 + Math.floor(r() * (c.pts.length - 2));
      const at = c.pts[j], prev = c.pts[j - 1];
      let th = Math.atan2(at.y - prev.y, at.x - prev.x) + (r() < 0.5 ? -1 : 1) * range(r, 0.5, 1.3);
      const pts = [at];
      let cur = at;
      const segs = 1 + Math.floor(r() * 3);
      for (let s = 0; s < segs; s++) {
        th += range(r, -0.5, 0.5);
        cur = { x: cur.x + Math.cos(th) * range(r, 4, 11), y: cur.y + Math.sin(th) * range(r, 4, 11) };
        if (!pointInPolygon(cur, this.art.outline)) break;
        pts.push(cur);
      }
      if (pts.length > 1) out.push({ id: this.nextId++, pts, open: true, delay: delay + range(r, 0, 90), dur: range(r, 60, 100), band: "", halo: "", hairline: true });
    }
    return out;
  }

  private inside(p: Pt): Pt {
    const o = this.art.outline;
    const c = centroid(o);
    let q = p;
    for (let i = 0; i < 12 && !(pointInPolygon(q, o) && edgeDistance(q, o) > 6); i++) q = lerp(q, c, 0.25);
    return q;
  }

  /** Удар в точку p (координаты глыбы). Возвращает новые трещины для прорисовки, включая волосяные. */
  hit(point: Pt, k: 1 | 2 | 3 | 4, soften = 0): Crack[] {
    const r = this.r;
    const cfg = HIT[k]!;
    const p = this.inside(point);
    const before = this.cracks.length;
    const rayDur = k === 4 ? 70 : range(r, 140, 180);
    // soften > 0: повторная попытка последнего удара, если кусков вышло слишком много.
    const n = Math.max(3, cfg.rays[0] + Math.floor(r() * (cfg.rays[1] - cfg.rays[0] + 1)) - soften);
    const base = r() * TAU;
    const rays: Crack[] = [];
    for (let i = 0; i < n; i++) {
      const a = base + (i * TAU) / n + range(r, -0.44, 0.44); // ±25°
      const id = this.nextId;
      const g = this.grow(p, a, cfg.reach * this.art.W * range(r, 0.8, 1.15), id);
      rays.push(this.add(g.pts, g.open, 0, rayDur, range(r, 3.4, 4.6), 0.4));
    }

    // Ветки от лучей.
    const nb = cfg.branches[0] + Math.floor(r() * (cfg.branches[1] - cfg.branches[0] + 1));
    for (let b = 0; b < nb; b++) {
      const ray = rays[Math.floor(r() * rays.length)];
      if (ray.pts.length < 3) continue;
      const j = 1 + Math.floor(r() * (ray.pts.length - 2));
      const prev = ray.pts[j - 1], at = ray.pts[j];
      const heading = Math.atan2(at.y - prev.y, at.x - prev.x) + (r() < 0.5 ? -1 : 1) * range(r, 0.45, 0.9);
      const g = this.grow(at, heading, Math.max(20, cfg.reach * this.art.W * range(r, 0.3, 0.6)), this.nextId);
      if (g.pts.length > 1) this.add(g.pts, g.open, (rayDur * j) / ray.pts.length, rayDur * 0.7, range(r, 1.8, 2.5), 0.3);
    }

    // Кольцевые трещины между соседними лучами: от них у места удара мелкие осколки.
    const sorted = rays
      .map((ray) => ({ ray, a: Math.atan2(ray.pts[1].y - p.y, ray.pts[1].x - p.x) }))
      .sort((x, y) => x.a - y.a);
    const rings = cfg.rings.slice(0, Math.max(1, cfg.rings.length - soften));
    for (const [lo, hi] of rings) {
      const pairs = Math.max(0, cfg.pairs[0] + Math.floor(r() * (cfg.pairs[1] - cfg.pairs[0] + 1)) - (soften > 1 ? 1 : 0));
      const start = Math.floor(r() * sorted.length);
      for (let q = 0; q < pairs; q++) {
        const A = sorted[(start + q) % sorted.length], B = sorted[(start + q + 1) % sorted.length];
        if (A === B) continue;
        const rad = range(r, lo, hi);
        const va = nearestAt(A.ray.pts, p, rad), vb = nearestAt(B.ray.pts, p, rad);
        if (!va || !vb) continue;
        const ta = Math.atan2(va.y - p.y, va.x - p.x);
        let delta = Math.atan2(vb.y - p.y, vb.x - p.x) - ta;
        while (delta <= 0) delta += TAU;
        if (delta > 2.4) continue;
        const steps = Math.max(2, Math.round((rad * delta) / 14));
        const arc: Pt[] = [va];
        for (let s = 1; s < steps; s++) {
          const th = ta + (delta * s) / steps + range(r, -0.08, 0.08);
          const rr = rad * range(r, 0.86, 1.14);
          arc.push({ x: p.x + Math.cos(th) * rr, y: p.y + Math.sin(th) * rr });
        }
        arc.push(vb);
        if (arc.every((v) => pointInPolygon(v, this.art.outline))) {
          const w = range(r, 1.3, 1.8);
          this.add(arc, false, rayDur * 0.45, rayDur * 0.6, w, w * 0.8);
        }
      }
    }

    // Последний удар: все незаконченные трещины добегают до края, глыба распадается.
    if (k === 4) {
      for (const c of [...this.cracks]) {
        if (!c.open || c.pts.length < 2) continue;
        const a = c.pts[c.pts.length - 2], b = c.pts[c.pts.length - 1];
        c.open = false;
        const g = this.grow(b, Math.atan2(b.y - a.y, b.x - a.x), this.art.W * 3, this.nextId);
        if (g.pts.length > 1) this.add(g.pts, false, 20, 60, 1.2, 0.35);
      }
    }
    this.impact = makeImpact(r, this.nextId++, p, k);
    const fresh = this.cracks.slice(before);
    const m = cfg.micro[0] + Math.floor(r() * (cfg.micro[1] - cfg.micro[0] + 1));
    return m ? [...fresh, ...this.micro(m, rayDur * 0.6)] : fresh;
  }

  /** Финальный удар с подбором: если кусков слишком мало, добавляем разлом через самый большой; если много, пробуем еще раз. */
  shatter(point: Pt): { fresh: Crack[]; shards: Shard[] } {
    const savedCracks = this.cracks.map((c) => ({ ...c }));
    const savedId = this.nextId;
    let best: { fresh: Crack[]; shards: Shard[]; cracks: Crack[]; id: number; impact: Impact | null } | null = null;
    for (let attempt = 0; attempt < 5; attempt++) {
      this.cracks = savedCracks.map((c) => ({ ...c }));
      this.nextId = savedId;
      const before = this.cracks.length;
      this.hit(point, 4, Math.min(attempt, 3));
      let shards = this.shards();
      for (let extra = 0; shards.length < SHARDS_MIN && extra < 10; extra++) {
        const big = shards.reduce((m, s) => (s.area > m.area ? s : m), shards[0]);
        if (!big) break;
        const c = { x: big.cx, y: big.cy };
        const th = this.r() * TAU;
        const g1 = this.grow(c, th, this.art.W * 3, this.nextId);
        this.add(g1.pts, false, 15, 60, 1, 0.3);
        const g2 = this.grow(c, th + Math.PI + range(this.r, -0.3, 0.3), this.art.W * 3, this.nextId);
        this.add(g2.pts, false, 15, 60, 1, 0.3);
        shards = this.shards();
      }
      const result = { fresh: this.cracks.slice(before), shards, cracks: this.cracks, id: this.nextId, impact: this.impact };
      if (!best || Math.abs(shards.length - 18) < Math.abs(best.shards.length - 18)) best = result;
      if (shards.length <= SHARDS_MAX) break;
    }
    this.cracks = best!.cracks;
    this.nextId = best!.id;
    this.impact = best!.impact;
    return { fresh: best!.fresh, shards: best!.shards };
  }

  /** Осколки — грани плоского графа из контура и всех трещин. Висячие концы отрезаются. */
  shards(): Shard[] {
    const polylines = this.cracks.map((c) => c.pts);
    return facesOf(this.art.outline, polylines)
      .map((pts) => {
        const area = Math.abs(polygonArea(pts));
        const c = centroid(pts);
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        for (const p of pts) { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }
        // Рамка с запасом под боковую грань осколка.
        const pad = 3, dv = this.art.depthVec;
        return { pts, cx: c.x, cy: c.y, area, box: [x0 - pad, y0 - pad, x1 - x0 + pad * 2 + dv.x, y1 - y0 + pad * 2 + dv.y] as Shard["box"] };
      })
      .filter((s) => s.area > 12);
  }
}

/** Вершина ломаной, ближайшая к расстоянию rad от точки удара. */
function nearestAt(pts: Pt[], p: Pt, rad: number): Pt | null {
  let best: Pt | null = null, bestErr = Infinity;
  for (let i = 1; i < pts.length; i++) {
    const err = Math.abs(dist(pts[i], p) - rad);
    if (err < bestErr) { bestErr = err; best = pts[i]; }
  }
  return bestErr < 12 ? best : null;
}

function facesOf(outline: Pt[], polylines: Pt[][]): Pt[][] {
  type Seg = { a: Pt; b: Pt; cuts: { t: number; p: Pt }[] };
  const segs: Seg[] = [];
  const push = (a: Pt, b: Pt) => { if (dist(a, b) > 1e-6) segs.push({ a, b, cuts: [] }); };
  for (let i = 0; i < outline.length; i++) push(outline[i], outline[(i + 1) % outline.length]);
  for (const line of polylines) for (let i = 1; i < line.length; i++) push(line[i - 1], line[i]);

  for (let i = 0; i < segs.length; i++) {
    for (let j = i + 1; j < segs.length; j++) {
      const s = segs[i], q = segs[j];
      const hit = segInter(s.a, s.b, q.a, q.b);
      if (!hit) continue;
      const p = lerp(s.a, s.b, hit.t);
      s.cuts.push({ t: hit.t, p });
      q.cuts.push({ t: hit.u, p });
    }
  }

  const key = (p: Pt) => `${Math.round(p.x * 20)}:${Math.round(p.y * 20)}`;
  const nodes = new Map<string, { p: Pt; nb: Set<string> }>();
  const node = (p: Pt) => {
    const k = key(p);
    let n = nodes.get(k);
    if (!n) { n = { p, nb: new Set() }; nodes.set(k, n); }
    return k;
  };
  for (const s of segs) {
    const list = [{ t: 0, p: s.a }, ...s.cuts, { t: 1, p: s.b }].sort((x, y) => x.t - y.t);
    for (let i = 1; i < list.length; i++) {
      const ka = node(list[i - 1].p), kb = node(list[i].p);
      if (ka === kb) continue;
      nodes.get(ka)!.nb.add(kb);
      nodes.get(kb)!.nb.add(ka);
    }
  }

  // Отрезаем висячие концы трещин: осколков они не образуют.
  const queue = [...nodes.keys()].filter((k) => nodes.get(k)!.nb.size < 2);
  while (queue.length) {
    const k = queue.pop()!;
    const n = nodes.get(k);
    if (!n) continue;
    for (const o of n.nb) {
      const m = nodes.get(o);
      if (!m) continue;
      m.nb.delete(k);
      if (m.nb.size < 2) queue.push(o);
    }
    nodes.delete(k);
  }

  const sorted = new Map<string, string[]>();
  for (const [k, n] of nodes) {
    sorted.set(k, [...n.nb].sort((a, b) => {
      const pa = nodes.get(a)!.p, pb = nodes.get(b)!.p;
      return Math.atan2(pa.y - n.p.y, pa.x - n.p.x) - Math.atan2(pb.y - n.p.y, pb.x - n.p.x);
    }));
  }

  const seen = new Set<string>();
  const faces: { pts: Pt[]; area: number }[] = [];
  for (const [u, n] of nodes) {
    for (const v of n.nb) {
      if (seen.has(`${u}>${v}`)) continue;
      const pts: Pt[] = [];
      let a = u, b = v, guard = 0;
      do {
        seen.add(`${a}>${b}`);
        pts.push(nodes.get(a)!.p);
        const around = sorted.get(b)!;
        const i = around.indexOf(a);
        const c = around[(i - 1 + around.length) % around.length];
        a = b;
        b = c;
      } while (!(a === u && b === v) && ++guard < 5000);
      if (pts.length >= 3) faces.push({ pts, area: polygonArea(pts) });
    }
  }
  if (!faces.length) return [];
  // Внешняя грань — самая большая по модулю и с обратным знаком обхода; остальные — осколки.
  const outer = faces.reduce((m, f) => (Math.abs(f.area) > Math.abs(m.area) ? f : m), faces[0]);
  const sign = Math.sign(outer.area);
  return faces.filter((f) => f !== outer && Math.sign(f.area) === -sign).map((f) => f.pts);
}

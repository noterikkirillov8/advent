"use client";

import { useEffect, useRef, useState } from "react";

/* ───────── Праздничный слой страницы: снег на первом экране и отсчет дней до нового года ─────────
   Снег только оформление, с aria-hidden. При reduced motion он не падает. */

/** Контур снежинки: шесть лучей, на каждом две пары веточек. r — длина луча. */
export function flakePath(r: number): string {
  let d = "";
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const p = (x: number, y: number) => `${(x * c - y * s).toFixed(2)} ${(x * s + y * c).toFixed(2)}`;
    d += `M${p(0, 0)}L${p(r, 0)}`;
    for (const k of [0.45, 0.72]) {
      const b = r * (0.3 - k * 0.12);
      d += `M${p(r * k, 0)}L${p(r * k + b, b)}M${p(r * k, 0)}L${p(r * k + b, -b)}`;
    }
  }
  return d;
}

/** Снег: снежинки медленно падают по родительскому блоку. Canvas размером с этот блок, рисует, только пока блок виден
    и вкладка открыта. На первом экране снег белый, на светлом поле календаря серебристый. На телефоне снежинок вдвое меньше. */
export function Snowfall({ color = "#ffffff", count = 54 }: { color?: string; count?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    const box = canvas?.parentElement;
    if (!canvas || !ctx || !box || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const dpr = Math.min(2, devicePixelRatio || 1);
    let w = 0;
    let h = 0;
    const size = () => {
      const r = box.getBoundingClientRect();
      w = canvas.width = Math.round(r.width * dpr);
      h = canvas.height = Math.round(r.height * dpr);
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(box);
    const flakes = Array.from({ length: innerWidth < 720 ? Math.ceil(count / 2) : count }, () => ({
      x: Math.random() * w, y: Math.random() * h, r: Math.round((Math.random() * 6 + 3) * dpr),
      fall: (Math.random() * 0.35 + 0.2) * dpr, a: Math.random() * 6.28, spin: (Math.random() - 0.5) * 0.006,
      sway: Math.random() * 6.28, alpha: Math.random() * 0.45 + 0.4,
    }));
    const paths = new Map<number, Path2D>();
    let frame = 0;
    let seen = true;
    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.lineWidth = 1.2 * dpr;
      ctx.lineCap = "round";
      ctx.strokeStyle = color;
      for (const f of flakes) {
        f.y += f.fall; f.a += f.spin; f.sway += 0.008; f.x += Math.sin(f.sway) * 0.25 * dpr;
        if (f.y > h + 20) { f.y = -20; f.x = Math.random() * w; }
        let path = paths.get(f.r);
        if (!path) { path = new Path2D(flakePath(f.r)); paths.set(f.r, path); }
        ctx.save();
        ctx.globalAlpha = f.alpha;
        ctx.translate(f.x, f.y);
        ctx.rotate(f.a);
        ctx.stroke(path);
        ctx.restore();
      }
      frame = requestAnimationFrame(tick);
    };
    const run = () => { cancelAnimationFrame(frame); if (seen && !document.hidden) frame = requestAnimationFrame(tick); };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); });
    io.observe(box);
    document.addEventListener("visibilitychange", run);
    run();
    return () => { cancelAnimationFrame(frame); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", run); };
  }, [color, count]);
  return <canvas ref={ref} className="adv-snow" aria-hidden="true" />;
}

/** Сколько дней осталось до 1 января следующего года. Считается в браузере, чтобы число было сегодняшним. */
function useDaysToNewYear() {
  const [state, setState] = useState<{ days: number; year: number } | null>(null);
  useEffect(() => {
    const now = new Date();
    const year = now.getFullYear() + 1;
    const days = Math.max(0, Math.ceil((new Date(year, 0, 1).getTime() - now.getTime()) / 86_400_000));
    setState({ days, year });
  }, []);
  return state;
}

/** Отрывной календарь на первом экране: красная планка с кольцами, крупное число дней до Нового года. */
export function TearOffCalendar() {
  const state = useDaysToNewYear();
  const word = state?.days === 1 ? "day to go" : "days to go";
  return (
    <div className="adv-tearoff">
      <span className="adv-tearoff-top" aria-hidden="true">
        <span>New Year</span>
        <span>{state?.year ?? ""}</span>
      </span>
      <span className="adv-tearoff-body">
        <b>{state ? state.days : "\u00a0"}</b>
        <span className="adv-tearoff-word">{state ? word : "\u00a0"}</span>
        {state && <small>until 1 January {state.year}</small>}
      </span>
    </div>
  );
}

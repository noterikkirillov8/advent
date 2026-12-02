"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { ADVENT_CONFIG, type AdventContent, type IceCard } from "@/lib/advent";
import { CopyButton, writeClipboard } from "./bits";
import { IceAudio } from "./iceAudio";
import { openExternal, openTelegramLink, startTelegram, telegramImpact, telegramNotify, telegramShareLink } from "./telegram";
import { Fracture, flakeD, makeIce, mulberry32, polyD, type Crack, type IceArt, type Impact, type Pt, type Shard } from "./iceGeometry";

type Content = Extract<AdventContent, { kind: "ice-breaker" }>;

/** Звук по умолчанию. Владелица еще не решила, поэтому одна константа. */
const SOUND_ON_BY_DEFAULT = true;
const SOUND_KEY = "unifyhub-advent-sound";
const HITS = 4;
/** Насколько лед белеет и мутнеет после каждого удара: к третьему карточка почти не видна. */
const FROST = [0.04, 0.16, 0.36, 0.7, 0.7];
const HIT_STOP = 80;
const SIDE_STEPS = 8;
const KIND_LABEL: Record<IceCard["kind"], string> = { question: "A question", compliment: "A compliment", wish: "A wish" };
const LEFT_HINT = ["", "3 more", "2 more", "one more"];
const LEFT_STATUS = ["", "Ice cracked. 3 more.", "Ice cracked. 2 more.", "Ice cracked. One more."];
const SHARE_TITLE = "Break the Ice: end-of-year questions for your team meeting";
/** Молочный цвет страницы: им же красим шапку и фон Telegram, а не цветами его темы. */
const PAGE_COLOR = "#f5eee1";
const EASE_OUT = "cubic-bezier(.2,.8,.2,1)";
const EASE_REVEAL = "cubic-bezier(.16,1,.3,1)";

type Block = { gen: number; art: IceArt };

/**
 * Мини-игра «Break the Ice»: карточка вмерзла в лед, четыре удара — и она видна.
 * Трещины идут от места касания, а осколки — это куски между трещинами. Каждая глыба своя.
 */
export function IceBreaker({ content, standalone = false }: { content: Content; standalone?: boolean }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const [card, setCard] = useState<number | null>(null);
  const [seen, setSeen] = useState<number[]>([]);
  const [gen, setGen] = useState(0);
  const [block, setBlock] = useState<Block | null>(null);
  const [cracks, setCracks] = useState<Crack[]>([]);
  const [impacts, setImpacts] = useState<Impact[]>([]);
  const [hits, setHits] = useState(0);
  const [open, setOpen] = useState(false);
  const [sound, setSound] = useState(SOUND_ON_BY_DEFAULT);
  const [reduced, setReduced] = useState(false);
  const [status, setStatus] = useState("");
  /** Игра открыта внутри Telegram (только на отдельной странице /advent/ice). */
  const [inTelegram, setInTelegram] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const iceRef = useRef<HTMLButtonElement>(null);
  const blockRef = useRef<HTMLDivElement>(null);
  const springRef = useRef<HTMLDivElement>(null);
  const trembleRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<SVGSVGElement>(null);
  const speckRef = useRef<HTMLDivElement>(null);
  const shardRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const sweepRef = useRef<HTMLSpanElement>(null);

  const fracture = useRef<Fracture | null>(null);
  const audio = useRef<IceAudio | null>(null);
  const hitCount = useRef(0);
  const busy = useRef(false);
  const lastHit = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const springAnim = useRef<Animation | null>(null);
  const trembleAnim = useRef<Animation | null>(null);
  const focusCard = useRef(false);
  const focusIce = useRef(false);
  const reducedRef = useRef(false);
  /** Высота сцены до смены лед/карточка: от нее плавно переходим к новой. */
  const heightBefore = useRef(0);

  const later = (fn: () => void, ms: number) => { timers.current.push(setTimeout(fn, ms)); };
  const clearTimers = () => { timers.current.forEach(clearTimeout); timers.current.length = 0; };
  const clearShards = () => { if (shardRef.current) shardRef.current.replaceChildren(); };

  // Карточки, которых еще не было, идут первыми; одна и та же два раза подряд не выпадает (как в рулетке).
  const pick = useCallback((current: number | null, list: number[]) => {
    const all = content.cards.map((_, i) => i);
    const fresh = all.filter((i) => !list.includes(i));
    const pool = (fresh.length ? fresh : all).filter((i) => i !== current);
    const next = pool[Math.floor(Math.random() * pool.length)] ?? 0;
    return { next, seen: fresh.length ? [...list, next] : [next] };
  }, [content.cards]);

  // Все случайное — только в браузере, после монтирования: так нет расхождений с серверной разметкой.
  useEffect(() => {
    const first = pick(null, []);
    setCard(first.next);
    setSeen(first.seen);
    setGen(1);
    try {
      const saved = localStorage.getItem(SOUND_KEY);
      if (saved === "on" || saved === "off") setSound(saved === "on");
    } catch {
      /* хранилище недоступно: остается значение по умолчанию */
    }
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => { reducedRef.current = media.matches; setReduced(media.matches); };
    sync();
    media.addEventListener?.("change", sync);
    const a = new IceAudio();
    a.load();
    audio.current = a;
    const shardLayer = shardRef.current;
    const pending = timers.current;
    return () => {
      media.removeEventListener?.("change", sync);
      a.close();
      audio.current = null;
      pending.forEach(clearTimeout);
      shardLayer?.replaceChildren();
    };
  }, [pick]);

  useEffect(() => { if (audio.current) audio.current.enabled = sound; }, [sound]);

  // Скрипт Telegram грузится после React: несколько секунд проверяем, не появился ли он и не внутри ли мы Telegram.
  useEffect(() => {
    if (!standalone) return;
    let tries = 0;
    const timer = setInterval(() => {
      if (startTelegram(PAGE_COLOR)) {
        setInTelegram(true);
        clearInterval(timer);
      } else if (++tries > 40) clearInterval(timer);
    }, 150);
    return () => clearInterval(timer);
  }, [standalone]);

  /** Плавно ведем высоту сцены от прежней к новой, без скачка кнопок. */
  const settleHeight = () => {
    const stage = stageRef.current;
    const from = heightBefore.current;
    heightBefore.current = 0;
    if (!stage || !from) return 0;
    const to = stage.offsetHeight;
    if (reducedRef.current || Math.abs(to - from) < 2) return to;
    stage.animate([{ height: `${from}px` }, { height: `${to}px` }], { duration: 440, easing: EASE_REVEAL });
    return to;
  };

  // Новая глыба под размер сцены: высота сцены зависит от длины текста карточки.
  useLayoutEffect(() => {
    if (card === null || !gen) return;
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const W = rect.width < 480 ? 400 : 520;
    const H = Math.round((W * rect.height) / Math.max(1, rect.width));
    const seed = (Math.random() * 2 ** 32) >>> 0;
    const art = makeIce(seed, W, H);
    fracture.current = new Fracture(art, mulberry32(seed ^ 0x2f6b9d1));
    hitCount.current = 0;
    busy.current = false;
    setBlock({ gen, art });
  }, [card, gen]);

  // Лед намерзает заново: короткое проявление, сцена плавно вырастает до глыбы, фокус возвращается на лед.
  useLayoutEffect(() => {
    const el = blockRef.current;
    if (!block || !el || block.gen < 2) return;
    const body = bodyRef.current;
    const to = settleHeight();
    // Пока сцена растет, глыба уже в полный размер и не растягивается.
    if (body && to) {
      body.style.height = `${to}px`;
      body.style.bottom = "auto";
      later(() => { body.style.height = ""; body.style.bottom = ""; }, 460);
    }
    if (reducedRef.current) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: "ease-out" });
    else el.animate(
      [{ opacity: 0.2, transform: "scale(1.015)", filter: "blur(4px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }],
      { duration: 420, easing: EASE_REVEAL },
    );
    if (focusIce.current) iceRef.current?.focus({ preventScroll: true });
    focusIce.current = false;
  }, [block]);

  // Карточка встает на место глыбы: проявляется из легкой дымки, один мягкий блик, сцена садится по ее высоте.
  useLayoutEffect(() => {
    if (!open) return;
    const el = cardRef.current;
    if (!el) return;
    settleHeight();
    if (reducedRef.current) {
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, easing: "ease-out" });
    } else {
      el.animate(
        [{ transform: "scale(.94)", filter: "blur(3px)", opacity: 0.6 }, { transform: "none", filter: "blur(0)", opacity: 1 }],
        { duration: 420, easing: EASE_REVEAL },
      );
      sweepRef.current?.animate(
        [{ transform: "translateX(-100%)", opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: "translateX(100%)", opacity: 0 }],
        { duration: 760, delay: 90, easing: "cubic-bezier(.4,0,.2,1)", fill: "both" },
      );
    }
    if (focusCard.current) el.focus({ preventScroll: true });
    focusCard.current = false;
  }, [open]);

  /* ───────── Отклик на удар ───────── */

  const spring = (x: number, y: number) => {
    const el = springRef.current;
    if (!el || reducedRef.current) return;
    el.style.transformOrigin = `${x}px ${y}px`;
    springAnim.current?.cancel();
    springAnim.current = el.animate(
      [
        { transform: "scale(1)", easing: "cubic-bezier(.3,0,.6,1)" },
        { transform: "scale(.97)", offset: 0.185, easing: EASE_OUT },
        { transform: "scale(1.01)", offset: 0.62, easing: "ease-in-out" },
        { transform: "scale(1)" },
      ],
      { duration: 270 },
    );
  };

  const tremble = () => {
    const el = trembleRef.current;
    if (!el || reducedRef.current) return;
    trembleAnim.current?.cancel();
    trembleAnim.current = el.animate(
      ["0", "1.5px", "-1.5px", "1.2px", "-1.2px", "0.8px", "-0.5px", "0"].map((x) => ({ transform: `translateX(${x})` })),
      { duration: 260, delay: 110, easing: "linear" },
    );
  };

  /** Мелкая ледяная крошка из точки удара. */
  const specks = (x: number, y: number) => {
    const layer = speckRef.current;
    if (!layer || reducedRef.current) return;
    const n = 6 + Math.floor(Math.random() * 5);
    for (let i = 0; i < n; i++) {
      const el = document.createElement("i");
      el.className = "adv-ice-speck";
      const size = 1.6 + Math.random() * 2.4;
      const th = Math.random() * Math.PI * 2;
      const d = 10 + Math.random() * 14;
      el.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px;margin:${-size / 2}px 0 0 ${-size / 2}px`;
      layer.appendChild(el);
      el.animate(
        [
          { transform: "translate(0,0) scale(1)", opacity: 1 },
          { transform: `translate(${Math.cos(th) * d}px, ${Math.sin(th) * d}px) scale(.5)`, opacity: 0 },
        ],
        { duration: 300 + Math.random() * 200, easing: EASE_OUT },
      ).onfinish = () => el.remove();
    }
  };

  /** Тактильный отклик: внутри Telegram через его HapticFeedback, иначе navigator.vibrate. При reduced motion ничего. */
  const buzz = (step: 1 | 2 | 3 | 4 | "reveal") => {
    if (reducedRef.current) return;
    if (inTelegram) {
      const done = step === "reveal" ? telegramNotify("success") : telegramImpact((["light", "medium", "rigid", "heavy"] as const)[step - 1]);
      if (done) return;
    }
    if (step === "reveal") return;
    vibrate(step === 4 ? [30, 20, 12, 15, 10] : [8, 10, 14][step - 1]);
  };

  const vibrate = (pattern: number | number[]) => {
    try {
      // Без настоящего жеста Chrome блокирует вибрацию и пишет ошибку в консоль.
      const active = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation?.hasBeenActive ?? true;
      if (active && "vibrate" in navigator) navigator.vibrate(pattern);
    } catch {
      /* нет вибрации */
    }
  };

  /* ───────── Раскол ───────── */

  const launchShards = (shards: Shard[], impact: Pt, art: IceArt) => {
    const body = bodyRef.current, stage = stageRef.current, layer = shardRef.current;
    if (!body || !stage || !layer) return;
    // Слой осколков закреплен на экране и обрезан по панели окошка: осколки не растягивают прокрутку.
    const s = body.getBoundingClientRect();
    const panel = stage.closest(".adv-panel, .adv-ice-page");
    const clip = panel ? panel.getBoundingClientRect() : new DOMRect(0, 0, window.innerWidth, window.innerHeight);
    layer.style.cssText = `left:${clip.left}px;top:${clip.top}px;width:${clip.width}px;height:${clip.height}px`;
    const kx = s.width / art.W, ky = s.height / art.H;
    const maxArea = Math.max(...shards.map((sh) => sh.area));
    const ref = (n: string) => `${uid}-${n}-${gen}`;
    const dv = art.depthVec;
    const g = 1400;
    shards.forEach((sh, i) => {
      const [bx, by, bw, bh] = sh.box;
      const el = document.createElement("div");
      el.className = "adv-ice-shard";
      el.style.cssText = `left:${s.left - clip.left + bx * kx}px;top:${s.top - clip.top + by * ky}px;width:${bw * kx}px;height:${bh * ky}px;transform-origin:${(sh.cx - bx) * kx}px ${(sh.cy - by) * ky}px`;
      const d = polyD(sh.pts, true);
      const cid = `${uid}-s${gen}-${i}`;
      // У каждого осколка своя боковая грань: видна толщина, когда куски расходятся.
      let sides = "";
      for (let t = SIDE_STEPS; t >= 1; t--) {
        sides += `<path d="${d}" transform="translate(${((dv.x * t) / SIDE_STEPS).toFixed(2)} ${((dv.y * t) / SIDE_STEPS).toFixed(2)})" fill="url(#${ref("side")})"${t === SIDE_STEPS ? ` stroke="${art.rim.dark}" stroke-width="0.7" stroke-opacity="0.5"` : ""}/>`;
      }
      el.innerHTML =
        `<svg viewBox="${bx} ${by} ${bw} ${bh}" preserveAspectRatio="none" width="100%" height="100%" aria-hidden="true" focusable="false">` +
        `<defs><clipPath id="${cid}"><path d="${d}"/></clipPath></defs>${sides}` +
        `<g clip-path="url(#${cid})"><use href="#${ref("top")}"/><use href="#${ref("frost")}" opacity="${FROST[HITS]}"/><use href="#${ref("cracks")}"/></g>` +
        `<path d="${d}" fill="none" stroke="#fff" stroke-width="0.9" stroke-opacity="0.8"/></svg>`;
      layer.appendChild(el);

      // Крупные куски летят медленнее и дольше, мелкие — быстрее и крутятся сильнее.
      const size = Math.sqrt(sh.area / maxArea);
      const dx = (sh.cx - impact.x) * kx, dy = (sh.cy - impact.y) * ky;
      const far = Math.hypot(dx, dy);
      const th = (far < 6 ? Math.random() * Math.PI * 2 : Math.atan2(dy, dx)) + (Math.random() - 0.5) * 0.7;
      const speed = (620 - 340 * size) * (0.88 + Math.random() * 0.24);
      const vx = Math.cos(th) * speed, vy = Math.sin(th) * speed - 120;
      const spin = (Math.random() * 2 - 1) * 220 * (1 - 0.5 * size);
      const T = Math.min(900, 500 + 360 * size + Math.random() * 80);
      const frames: Keyframe[] = [];
      for (let f = 0; f <= 12; f++) {
        const t = ((f / 12) * T) / 1000;
        const fade = f / 12 < 0.25 ? 1 : 1 - Math.pow((f / 12 - 0.25) / 0.75, 1.3);
        frames.push({ transform: `translate(${vx * t}px, ${vy * t + 0.5 * g * t * t}px) rotate(${spin * t}deg)`, opacity: fade });
      }
      el.animate(frames, { duration: T, delay: Math.min(40, far * 0.12), easing: "linear", fill: "both" }).onfinish = () => el.remove();
    });
  };

  const shatter = (shards: Shard[], impact: Pt, art: IceArt) => {
    const wrap = blockRef.current;
    const active = document.activeElement;
    focusCard.current = active === iceRef.current || active === document.body;
    heightBefore.current = stageRef.current?.offsetHeight ?? 0;
    if (reducedRef.current) {
      wrap?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, easing: "ease-out", fill: "forwards" });
    } else {
      launchShards(shards, impact, art);
      if (wrap) wrap.style.opacity = "0";
    }
    shadowRef.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: reducedRef.current ? 400 : 90, easing: "ease-out", fill: "forwards" });
    const c = card === null ? null : content.cards[card];
    setStatus(c ? `${KIND_LABEL[c.kind]}: ${c.text}` : "");
    setOpen(true);
    busy.current = false;
    buzz("reveal");
  };

  const strike = (x: number, y: number) => {
    const f = fracture.current, body = bodyRef.current;
    if (busy.current || open || !f || !body || !block) return;
    const rect = body.getBoundingClientRect();
    const k = hitCount.current + 1;
    hitCount.current = k;
    lastHit.current = performance.now();
    // Звук первым, до любой перемены на экране.
    const a = audio.current;
    if (a) {
      a.unlock();
      a.hit(k, Math.max(-0.2, Math.min(0.2, (x / rect.width - 0.5) * 0.4)));
    }
    const p = { x: (x * f.art.W) / rect.width, y: (y * f.art.H) / rect.height };
    specks(x, y);
    if (k < HITS) {
      buzz(k as 1 | 2 | 3);
      spring(x, y);
      if (k === 3) tremble();
      const fresh = f.hit(p, k as 1 | 2 | 3);
      const mark = f.impact;
      setCracks((list) => [...list, ...fresh]);
      if (mark) setImpacts((list) => [...list, mark]);
      setHits(k);
      setStatus(LEFT_STATUS[k]);
      return;
    }
    // Четвертый удар: короткая пауза-замирание, последние трещины добегают до края, и глыба распадается.
    buzz(4);
    busy.current = true;
    trembleAnim.current?.cancel();
    springAnim.current?.cancel();
    const { fresh, shards } = f.shatter(p);
    const mark = f.impact;
    setCracks((list) => [...list, ...fresh]);
    if (mark) setImpacts((list) => [...list, mark]);
    setHits(k);
    const art = f.art;
    later(() => shatter(shards, p, art), reducedRef.current ? 0 : HIT_STOP);
  };

  const freeze = () => {
    audio.current?.unlock();
    audio.current?.freeze();
    clearTimers();
    clearShards();
    heightBefore.current = stageRef.current?.offsetHeight ?? 0;
    const next = pick(card, seen);
    setCard(next.next);
    setSeen(next.seen);
    setCracks([]);
    setImpacts([]);
    setHits(0);
    setOpen(false);
    setGen((n) => n + 1);
    setStatus("A new card is frozen in the ice.");
    focusIce.current = true;
  };

  const toggleSound = () => {
    const next = !sound;
    setSound(next);
    if (audio.current) {
      audio.current.enabled = next;
      if (next) audio.current.unlock();
    }
    try {
      localStorage.setItem(SOUND_KEY, next ? "on" : "off");
    } catch {
      /* без запоминания */
    }
  };

  const strikeCentre = () => {
    const r = bodyRef.current?.getBoundingClientRect();
    if (!r) return;
    strike(r.width / 2 + (Math.random() - 0.5) * r.width * 0.08, r.height / 2 + (Math.random() - 0.5) * r.height * 0.08);
  };

  /** Текст для «Send to myself» и «Copy all»: адрес страницы читаем в момент нажатия. */
  const keepText = (short = false, where: "email" | "chat" = "email") => {
    const c = card === null ? null : content.cards[card];
    const n = content.cards.length;
    const page = typeof window === "undefined" ? "" : `${window.location.origin}${window.location.pathname}`;
    const middle = short
      ? [where === "chat" ? `The full list of ${n} questions is already copied. Paste it into the chat as your next message.` : `The full list of ${n} questions is already copied. Paste it here (Ctrl+V or ⌘V).`]
      : [`All ${n} questions:`, content.cards.map((q, i) => `${i + 1}. ${q.text}`).join("\n")];
    return [SHARE_TITLE, "", "Your question:", c?.text ?? "", "", ...middle, "", "From Closer, the UnifyHub end-of-year advent calendar:", page].join("\n");
  };

  const current = card === null ? null : content.cards[card];
  const art = block?.art;
  const ids = { f: (n: string) => `${uid}-${n}-${gen}` };
  const left = HITS - hits;

  return (
    <div className="adv-ice" onPointerDown={() => audio.current?.unlock()} onKeyDown={() => audio.current?.unlock()} onClick={() => audio.current?.unlock()}>
      <div className="adv-ice-top">
        <p className="adv-muted">{content.intro}</p>
        <button type="button" className="adv-ice-sound" onClick={toggleSound}>
          {sound ? <IconSound /> : <IconMuted />}
          <span>{sound ? "Sound on" : "Sound off"}</span>
        </button>
      </div>

      <div className="adv-ice-stage" ref={stageRef} data-open={open || undefined}>
        {current && (
          <div className="adv-ice-card" ref={cardRef} tabIndex={-1} aria-hidden={!open} data-open={open || undefined}>
            <div className="adv-ice-card-head">
              <span>{KIND_LABEL[current.kind]}</span>
              <span className="adv-ice-card-no">No. {card! + 1}</span>
            </div>
            <p className="adv-ice-card-text">{current.text}</p>
            <span className="adv-ice-sweep" ref={sweepRef} aria-hidden="true" />
          </div>
        )}

        {art && block && (
          <div className="adv-ice-body" ref={bodyRef} key={block.gen}>
            <svg className="adv-ice-defs" width="0" height="0" aria-hidden="true" focusable="false">
              <IceDefs art={art} f={ids.f} />
            </svg>
            <svg className="adv-ice-shadow" ref={shadowRef} viewBox={`0 0 ${art.W} ${art.H}`} preserveAspectRatio="none" aria-hidden="true">
              <path d={polyD(art.outline, true)} transform={`translate(${art.depthVec.x * 0.6} ${art.depthVec.y + 6})`} filter={`url(#${ids.f("shadow")})`} />
            </svg>
            <div className="adv-ice-block" ref={blockRef} data-gone={open || undefined} inert={open || undefined}>
              <div className="adv-ice-tremble" ref={trembleRef}>
                <div className="adv-ice-spring" ref={springRef}>
                  <button
                    type="button"
                    ref={iceRef}
                    className="adv-ice-button"
                    aria-label={`Ice with a card frozen inside. ${left} ${left === 1 ? "tap" : "taps"} to break it.`}
                    onPointerDown={(e) => {
                      if (e.pointerType === "mouse" && e.button !== 0) return;
                      const r = bodyRef.current!.getBoundingClientRect();
                      strike(e.clientX - r.left, e.clientY - r.top);
                    }}
                    onKeyDown={(e) => {
                      if (e.key !== "Enter" && e.key !== " ") return;
                      e.preventDefault();
                      if (!e.repeat) strikeCentre();
                    }}
                    onKeyUp={(e) => { if (e.key === " ") e.preventDefault(); }}
                    onClick={(e) => {
                      // Экранные дикторы нажимают без указателя и клавиш: тогда бьем в центр.
                      if (e.detail === 0 && performance.now() - lastHit.current > 400) strikeCentre();
                    }}
                  >
                    <svg className="adv-ice-svg" viewBox={`0 0 ${art.W} ${art.H}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
                      <use href={`#${ids.f("sides")}`} />
                      <use href={`#${ids.f("top")}`} />
                      <use href={`#${ids.f("frost")}`} className="adv-ice-frost" style={{ opacity: FROST[hits] }} />
                      <g id={ids.f("cracks")} clipPath={`url(#${ids.f("clip")})`}>
                        {cracks.map((c) => <CrackLine key={c.id} crack={c} art={art} maskId={`${uid}-m${gen}-${c.id}`} reduced={reduced} />)}
                        {impacts.map((m) => <ImpactMark key={m.id} impact={m} color={art.crack} reduced={reduced} />)}
                      </g>
                    </svg>
                  </button>
                </div>
              </div>
            </div>
            <div className="adv-ice-specks" ref={speckRef} aria-hidden="true" />
          </div>
        )}
      </div>

      <div className="adv-ice-foot">
        {open && current ? (
          <>
            <button type="button" className="adv-btn adv-btn-primary" onClick={freeze}>
              <IconFlake />
              <span>Freeze another</span>
            </button>
            <CopyButton text={current.text} label="Copy" />
          </>
        ) : (
          <p className="adv-ice-hint" aria-hidden="true">{hits ? LEFT_HINT[hits] ?? "" : "Tap the ice"}</p>
        )}
      </div>

      {open && current && (
        <section className="adv-ice-keep" aria-labelledby={`${uid}-keep`}>
          <h3 className="adv-ice-keep-title" id={`${uid}-keep`}>Keep the questions</h3>
          <div className="adv-ice-keep-actions">
            <SendToSelf getText={keepText} count={content.cards.length} telegram={inTelegram} />
            <CopyButton getText={() => keepText()} label={`Copy all ${content.cards.length}`} />
          </div>
          <p className="adv-ice-keep-note">
            {inTelegram
              ? "We don't collect your contacts. You choose the chat yourself, for example Saved Messages, and nothing is sent to us."
              : "We don't collect your email or contacts. The text opens in your own mail or messaging app, and nothing is sent to us."}
          </p>
        </section>
      )}

      {standalone && (
        <p className="adv-ice-page-note">
          This is one of twelve windows in Closer, the UnifyHub end-of-year advent calendar for teams.{" "}
          <a
            className="adv-link"
            href="/advent"
            onClick={(e) => {
              // Календарь нельзя показать в рамке Telegram: открываем его во внешнем браузере.
              if (inTelegram && openExternal(new URL("/advent", window.location.href).href)) e.preventDefault();
            }}
          >
            Open the calendar
          </a>
        </p>
      )}

      <p className="sr-only" aria-live="polite">{status}</p>
      <div className="adv-ice-shards" ref={shardRef} aria-hidden="true" />
    </div>
  );
}

/* ───────── Рисунок льда ───────── */

/** Слои глыбы: боковая грань, верхняя грань, изморозь. Их показывают и сама глыба, и каждый осколок через <use>. */
function IceDefs({ art, f }: { art: IceArt; f: (n: string) => string }) {
  const outline = polyD(art.outline, true);
  const { fill, cloud, card, depthVec: dv } = art;
  const ys = art.outline.map((p) => p.y);
  const top = Math.min(...ys), bottom = Math.max(...ys) + dv.y;
  const steps = Array.from({ length: SIDE_STEPS }, (_, i) => SIDE_STEPS - i);
  return (
    <defs>
      <linearGradient id={f("fill")} gradientUnits="userSpaceOnUse" x1={fill.x1} y1={fill.y1} x2={fill.x2} y2={fill.y2}>
        <stop offset="0" stopColor={fill.stops[0]} />
        <stop offset="0.55" stopColor={fill.stops[1]} />
        <stop offset="1" stopColor={fill.stops[2]} />
      </linearGradient>
      <linearGradient id={f("side")} gradientUnits="userSpaceOnUse" x1="0" y1={top} x2="0" y2={bottom}>
        <stop offset="0" stopColor={art.side.top} />
        <stop offset="1" stopColor={art.side.bottom} />
      </linearGradient>
      {art.deeps.map((d, i) => (
        <radialGradient key={i} id={f(`deep${i}`)} gradientUnits="userSpaceOnUse" cx={d.x} cy={d.y} r={d.r}>
          <stop offset="0" stopColor={d.color} stopOpacity={d.opacity} />
          <stop offset="0.55" stopColor={d.color} stopOpacity={d.opacity * 0.45} />
          <stop offset="1" stopColor={d.color} stopOpacity="0" />
        </radialGradient>
      ))}
      <linearGradient id={f("rim")} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={art.W} y2={art.H}>
        <stop offset="0" stopColor={art.rim.light} />
        <stop offset="0.55" stopColor="rgb(255 255 255 / 0.4)" />
        <stop offset="1" stopColor="rgb(255 255 255 / 0.7)" />
      </linearGradient>
      <filter id={f("soft")} x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="10" />
      </filter>
      <filter id={f("hint")} x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="8" />
      </filter>
      <filter id={f("fine")} x="-10%" y="-10%" width="120%" height="120%">
        <feGaussianBlur stdDeviation="1.4" />
      </filter>
      <filter id={f("shadow")} x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="8" />
      </filter>
      <filter id={f("frostf")} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.035 0.06" numOctaves="3" seed={art.frostSeed} />
        <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.5 -0.38" />
      </filter>
      <clipPath id={f("clip")}>
        <path d={outline} />
      </clipPath>

      {/* Боковая грань: верхняя грань, сдвинутая вниз и вправо несколько раз. */}
      <g id={f("sides")}>
        {steps.map((t) => (
          <path
            key={t}
            d={outline}
            transform={`translate(${((dv.x * t) / SIDE_STEPS).toFixed(2)} ${((dv.y * t) / SIDE_STEPS).toFixed(2)})`}
            fill={`url(#${f("side")})`}
            stroke={t === SIDE_STEPS ? art.rim.dark : undefined}
            strokeWidth={t === SIDE_STEPS ? 0.8 : undefined}
            strokeOpacity={t === SIDE_STEPS ? 0.55 : undefined}
          />
        ))}
      </g>

      <g id={f("top")}>
        <g clipPath={`url(#${f("clip")})`}>
          <path d={outline} fill={`url(#${f("fill")})`} />
          {art.deeps.map((_, i) => <rect key={i} width={art.W} height={art.H} fill={`url(#${f(`deep${i}`)})`} />)}
          <ellipse cx={cloud.x} cy={cloud.y} rx={cloud.rx} ry={cloud.ry} transform={`rotate(${cloud.rot} ${cloud.x} ${cloud.y})`} fill="#fff" opacity={cloud.opacity} filter={`url(#${f("soft")})`} />
          {/* Карточка внутри только угадывается: светлый размытый силуэт, без строк. */}
          <rect x={card.x} y={card.y} width={card.w} height={card.h} rx="4" fill="#f8f3e8" opacity="0.38" transform={`rotate(${card.rot} ${card.x + card.w / 2} ${card.y + card.h / 2})`} filter={`url(#${f("hint")})`} />
          {art.planes.map((p, i) => (
            <g key={i}>
              <path d={p.d} fill="#fff" opacity={p.opacity} />
              <path d={p.edge} fill="none" stroke="#fff" strokeWidth="0.8" strokeLinecap="round" opacity="0.6" />
            </g>
          ))}
          {art.streaks.map((s, i) => (
            <path key={i} d={s.d} fill="none" stroke="#fff" strokeWidth={s.width} strokeLinecap="round" opacity={s.opacity} filter={s.soft ? `url(#${f("fine")})` : undefined} />
          ))}
          {art.bubbles.map((b, i) => (
            <g key={i}>
              <circle cx={b.x} cy={b.y} r={b.r} fill="rgb(255 255 255 / 0.22)" stroke="rgb(255 255 255 / 0.85)" strokeWidth={b.r > 1.4 ? 0.6 : 0.45} />
              {b.r > 1.2 && <circle cx={b.x - b.r * 0.32} cy={b.y - b.r * 0.32} r={b.r * 0.3} fill="#fff" />}
            </g>
          ))}
          <path d={art.flake.d} fill="none" stroke={art.rim.dark} strokeWidth={art.flake.width * 1.6} strokeLinecap="round" opacity="0.2" filter={`url(#${f("fine")})`} />
          <path d={art.flake.d} fill="none" stroke="#fff" strokeWidth={art.flake.width} strokeLinecap="round" opacity="0.9" />
          {art.facets.map((c, i) => (
            <g key={i}>
              <path d={c.d} fill="#fff" opacity="0.5" />
              <path d={c.edge} fill="none" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" />
            </g>
          ))}
          <path d={outline} fill="none" stroke={`url(#${f("rim")})`} strokeWidth="4.5" />
          {art.glints.map((d, i) => <path key={i} d={d} fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />)}
        </g>
        <path d={outline} fill="none" stroke="#fff" strokeWidth="1" strokeOpacity="0.8" />
      </g>

      <g id={f("frost")}>
        <rect width={art.W} height={art.H} clipPath={`url(#${f("clip")})`} filter={`url(#${f("frostf")})`} />
        <path d={outline} fill="#fff" opacity="0.42" />
      </g>
    </defs>
  );
}

/**
 * Трещина — белая плоскость раскола с темной сердцевиной. Рисует себя от места удара наружу:
 * полосу открывает маска с бегущим штрихом, после прорисовки маска снимается.
 */
function CrackLine({ crack, art, maskId, reduced }: { crack: Crack; art: IceArt; maskId: string; reduced: boolean }) {
  const ref = useRef<SVGGElement>(null);
  const reveal = useRef<SVGPathElement>(null);
  useLayoutEffect(() => {
    const g = ref.current;
    if (!g) return;
    if (reduced) {
      g.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: "ease-out", fill: "backwards" });
      return;
    }
    const timing = { duration: crack.dur, delay: crack.delay, easing: EASE_OUT, fill: "backwards" as const };
    if (crack.hairline) {
      g.querySelectorAll("path").forEach((p) => p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], timing));
      return;
    }
    const a = reveal.current?.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], timing);
    if (a) a.onfinish = () => g.removeAttribute("mask");
    // Рисуем один раз, при появлении трещины.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const d = polyD(crack.pts);
  if (crack.hairline) {
    const dash = reduced ? undefined : "1 2";
    return (
      <g ref={ref}>
        <path d={d} fill="none" stroke="#fff" strokeWidth="1.1" strokeLinejoin="round" opacity="0.85" pathLength={1} strokeDasharray={dash} />
        <path d={d} fill="none" stroke={art.crack} strokeWidth="0.4" strokeLinejoin="round" opacity="0.5" pathLength={1} strokeDasharray={dash} />
      </g>
    );
  }
  return (
    <>
      {!reduced && (
        <mask id={maskId} maskUnits="userSpaceOnUse" x={-20} y={-20} width={art.W + 40} height={art.H + 40}>
          <path ref={reveal} d={d} fill="none" stroke="#fff" strokeWidth="24" strokeLinejoin="round" pathLength={1} strokeDasharray="1 2" />
        </mask>
      )}
      <g ref={ref} mask={reduced ? undefined : `url(#${maskId})`}>
        <path d={crack.halo} fill="#fff" opacity="0.42" />
        {/* Холодная тень с одной стороны: плоскость раскола стоит под углом, белое читается и на светлом льду. */}
        <path d={crack.band} fill={art.rim.dark} opacity="0.32" transform="translate(1.1 1.3)" />
        <path d={crack.band} fill="#fff" opacity="0.96" />
        <path d={d} fill="none" stroke={art.crack} strokeWidth="0.6" strokeLinejoin="round" opacity="0.6" />
      </g>
    </>
  );
}

/** След удара: смятая белая звездочка, появляется сразу, коротким толчком. */
function ImpactMark({ impact, color, reduced }: { impact: Impact; color: string; reduced: boolean }) {
  const ref = useRef<SVGGElement>(null);
  useLayoutEffect(() => {
    const g = ref.current;
    if (!g) return;
    if (reduced) g.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: "ease-out" });
    else g.animate([{ opacity: 0, transform: "scale(.4)" }, { opacity: 1, transform: "scale(1)" }], { duration: 110, easing: EASE_OUT });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <g ref={ref} style={{ transformOrigin: `${impact.x}px ${impact.y}px` }}>
      <path d={impact.splinters} fill="#fff" opacity="0.95" />
      <path d={impact.core} fill="#fff" />
      <path d={impact.arcs} fill="none" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" opacity="0.9" />
      <path d={impact.arcs} fill="none" stroke={color} strokeWidth="0.4" opacity="0.45" />
    </g>
  );
}

/* ───────── «Send to myself» и значки (копирование: CopyButton и writeClipboard из bits) ───────── */

/** Длинные ссылки mailto Outlook и почта Windows открывают ненадежно: длиннее этого берем короткое письмо. */
const MAILTO_LIMIT = 1900;

const mailtoFor = (text: string) =>
  // Переводы строк как %0D%0A: так их показывают почтовые программы.
  `mailto:?subject=${encodeURIComponent(SHARE_TITLE)}&body=${encodeURIComponent(text.replace(/\n/g, "\r\n"))}`;

/**
 * Письмо или сообщение самому себе: системное меню отправки, а где его нет, почта с пустым адресом.
 * Если полное письмо слишком длинное, полный список кладем в буфер, а в письме просим его вставить. Мы ничего не получаем.
 */
/** Ссылки t.me длиннее этого Telegram может обрезать: тогда короткий текст и полный список в буфере. */
const TELEGRAM_LIMIT = 4000;

function SendToSelf({ getText, count, telegram }: { getText: (short?: boolean, where?: "email" | "chat") => string; count: number; telegram: boolean }) {
  const [canShare, setCanShare] = useState(false);
  const [href, setHref] = useState("mailto:");
  const [note, setNote] = useState<"" | "copied" | "fail">("");
  const build = useCallback(() => {
    const full = mailtoFor(getText());
    return full.length <= MAILTO_LIMIT ? { href: full, long: false } : { href: mailtoFor(getText(true)), long: true };
  }, [getText]);
  useEffect(() => {
    setCanShare(typeof navigator.share === "function");
    setHref(build().href);
  }, [build]);
  const content = (
    <>
      <IconMail />
      <span>Send to myself</span>
    </>
  );
  const status = (where: "email" | "chat") => (
    <span className="adv-ice-keep-status" aria-live="polite">
      {note === "copied" ? `Full list copied. Paste it into the ${where === "chat" ? "chat" : "email"}.` : note === "fail" ? `Couldn't copy the list. Use "Copy all ${count}" first.` : ""}
    </span>
  );
  if (telegram) {
    // Внутри Telegram: его собственный выбор чата, например «Избранное». Мы ничего не получаем.
    const send = () => {
      const page = `${window.location.origin}${window.location.pathname}`;
      const url = ADVENT_CONFIG.telegramAppUrl || page;
      const full = telegramShareLink(url, getText());
      if (full.length <= TELEGRAM_LIMIT) {
        openTelegramLink(full);
        return;
      }
      // Буфер пишем в том же нажатии, до перехода в выбор чата.
      void writeClipboard(getText()).then((ok) => setNote(ok ? "copied" : "fail"));
      openTelegramLink(telegramShareLink(url, getText(true, "chat")));
    };
    return (
      <>
        <button type="button" className="adv-btn adv-btn-quiet" onClick={send}>{content}</button>
        {status("chat")}
      </>
    );
  }
  if (canShare) {
    const share = async () => {
      try {
        await navigator.share({ title: SHARE_TITLE, text: getText() });
      } catch {
        /* человек закрыл меню (AbortError) или отправка недоступна: ничего не делаем */
      }
    };
    return <button type="button" className="adv-btn adv-btn-quiet" onClick={share}>{content}</button>;
  }
  return (
    <>
      <a
        className="adv-btn adv-btn-quiet"
        href={href}
        onClick={(e) => {
          const next = build();
          e.currentTarget.href = next.href;
          // Буфер пишем в том же нажатии, почта открывается сама по ссылке.
          if (next.long) void writeClipboard(getText()).then((ok) => setNote(ok ? "copied" : "fail"));
        }}
      >
        {content}
      </a>
      {status("email")}
    </>
  );
}

const iconBase = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

const IconSound = () => (
  <svg {...iconBase}><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" /><path d="M15.5 9.2a4 4 0 0 1 0 5.6M18.2 6.6a7.6 7.6 0 0 1 0 10.8" /></svg>
);
const IconMuted = () => (
  <svg {...iconBase}><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" /><path d="M16 10l4.5 4.5M20.5 10L16 14.5" /></svg>
);
const IconFlake = () => (
  <svg {...iconBase}><path d={flakeD(12, 12, 9, -Math.PI / 2)} /></svg>
);
const IconMail = () => (
  <svg {...iconBase}><rect x="3" y="5.5" width="18" height="13" rx="2" /><path d="M3.8 7l8.2 6 8.2-6" /></svg>
);

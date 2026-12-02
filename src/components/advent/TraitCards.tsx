"use client";

import { useEffect, useState } from "react";
import { type AdventContent, type AdventGuest } from "@/lib/advent";
import { CopyButton, IconArrow } from "./bits";
import { flakePath } from "./Festive";
import { GuestCover } from "./GuestCover";

type Content = Extract<AdventContent, { kind: "trait-cards" }>;
const PICKED_KEY = "unifyhub-advent-traits";

/** Еловая веточка с ягодами и золотой шар с номером, висящий на ней. Только оформление. */
function Bauble({ n }: { n: number }) {
  return (
    <span className="adv-trait-bauble" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="adv-trait-sprig" src="/advent/deck/garland-fir.webp" alt="" width={1600} height={896} loading="lazy" />
      <span className="adv-trait-ball"><span>{n}</span></span>
    </span>
  );
}

/** Три бледные снежинки в углу карточки. */
function Flakes() {
  return (
    <svg className="adv-trait-flakes" viewBox="0 0 160 120" aria-hidden="true" focusable="false">
      <path d={flakePath(22)} transform="translate(118 34) rotate(12)" />
      <path d={flakePath(12)} transform="translate(64 22) rotate(-8)" />
      <path d={flakePath(9)} transform="translate(140 92)" />
    </svg>
  );
}

/** Красный бант, которым записка «попробуй» прикреплена к карточке. */
function NoteBow() {
  return (
    <svg className="adv-trait-bow" viewBox="0 0 96 50" aria-hidden="true" focusable="false">
      <path d="M48 30C34 6 8 2 6 18c-2 14 22 18 42 12Z" />
      <path d="M48 30C62 6 88 2 90 18c2 14-22 18-42 12Z" />
      <path d="M45 32 33 50h8l9-15Z" />
      <path d="M51 32l12 18h-8l-9-15Z" />
      <rect className="adv-trait-bow-knot" x="40" y="22" width="16" height="16" rx="5" />
    </svg>
  );
}

/**
 * Карточки гостя: сверху спикер (фото, имя со ссылкой на LinkedIn, роль, компания, биография) и кнопки на его ссылки, под ними колода с вкладками, колода с вкладками, на каждой карточке «почему это важно» и записка «попробуй».
 * Отмеченные записки собираются в план на каникулы, его можно скопировать для команды. Выбор помнится только в этом браузере.
 */
export function TraitCards({ content: c, guest }: { content: Content; guest?: AdventGuest }) {
  const guestName = guest?.name;
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number[]>([]);

  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(PICKED_KEY) ?? "[]");
      if (Array.isArray(saved)) setPicked(saved.filter((n): n is number => typeof n === "number" && n >= 0 && n < c.cards.length));
    } catch { /* хранилище недоступно */ }
  }, [c.cards.length]);

  const toggle = (k: number) => {
    const next = picked.includes(k) ? picked.filter((n) => n !== k) : [...picked, k].sort((a, b) => a - b);
    setPicked(next);
    try { localStorage.setItem(PICKED_KEY, JSON.stringify(next)); } catch { /* не запоминаем */ }
  };
  const go = (k: number) => setI((k + c.cards.length) % c.cards.length);
  const card = c.cards[i];
  const planText = () =>
    ["My plan for the break", ...picked.map((k, n) => `${n + 1}. ${c.cards[k].title}. ${c.cards[k].tryThis}`), "", `From ${guestName ?? "our guest"}'s window in Closer, the end-of-year advent calendar by UnifyHub.`].join("\n");

  return (
    <div className="adv-traits">
      {guest && <GuestCover guest={guest} />}

      <div className="adv-traits-tabs" role="tablist" aria-label="Five cards">
        {c.cards.map((item, k) => (
          <button
            key={item.title}
            type="button"
            role="tab"
            id={`adv-trait-tab-${k}`}
            aria-selected={k === i}
            aria-controls="adv-trait-card"
            className={picked.includes(k) ? "is-picked" : undefined}
            onClick={() => go(k)}
          >
            <span aria-hidden="true">{picked.includes(k) ? "✓" : k + 1}</span>
            {item.title}
          </button>
        ))}
      </div>

      <div className="adv-traits-deck">
        <article className="adv-trait" id="adv-trait-card" role="tabpanel" aria-labelledby={`adv-trait-tab-${i}`} key={i}>
          <Flakes />
          <div>
            <Bauble n={i + 1} />
            <h3 className="adv-trait-title"><span className="sr-only">Card {i + 1}. </span>{card.title}</h3>
            <p className="adv-trait-pull">“{card.pull}”</p>
            <p className="adv-trait-label">Why it matters in 2027</p>
            <p className="adv-trait-why">{card.why}</p>
          </div>
          <div className="adv-trait-try">
            <NoteBow />
            <p className="adv-trait-label">Small thing to try</p>
            <p>{card.tryThis}</p>
            <label>
              <input type="checkbox" checked={picked.includes(i)} onChange={() => toggle(i)} />
              I&apos;ll try this over the break
            </label>
          </div>
        </article>
      </div>

      <div className="adv-traits-nav">
        <button type="button" className="adv-btn adv-btn-quiet" onClick={() => go(i - 1)}>Previous</button>
        <span>{i + 1} of {c.cards.length}</span>
        <button type="button" className="adv-btn adv-btn-primary" onClick={() => go(i + 1)}>
          <span>Next card</span>
          <IconArrow />
        </button>
      </div>

      <section className="adv-traits-plan" aria-live="polite">
        <h3 className="adv-h4">Your plan for the break</h3>
        {picked.length > 0 ? (
          <>
            <ol>
              {picked.map((k) => <li key={k}><b>{c.cards[k].title}.</b> {c.cards[k].tryThis}</li>)}
            </ol>
            <CopyButton getText={planText} label="Copy the plan for my team" />
          </>
        ) : (
          <p>Tick &ldquo;I&apos;ll try this&rdquo; on any card, and it appears here, ready to send to your team.</p>
        )}
      </section>
    </div>
  );
}

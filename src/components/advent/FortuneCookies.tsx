"use client";

import { useState } from "react";
import { CopyButton } from "./bits";

/** Печенье с пожеланием: две половинки, которые расходятся, когда его открывают. */
function Cookie({ open }: { open: boolean }) {
  return (
    <svg className={open ? "adv-cookie is-open" : "adv-cookie"} viewBox="0 0 120 84" aria-hidden="true" focusable="false">
      <g className="adv-cookie-left">
        <path d="M60 70C34 72 10 58 8 38 6 20 26 8 46 10c10 1 14 8 14 16Z" />
        <path className="adv-cookie-shade" d="M60 70C40 66 24 52 22 34c12 14 26 20 38 20Z" />
      </g>
      <g className="adv-cookie-right">
        <path d="M60 70c26 2 50-12 52-32 2-18-18-30-38-28-10 1-14 8-14 16Z" />
        <path className="adv-cookie-shade" d="M60 70c20-4 36-18 38-36-12 14-26 20-38 20Z" />
      </g>
    </svg>
  );
}

/**
 * Печенья с пожеланиями: поднос с печеньями, в каждом одно пожелание. Открытое печенье остается раскрытым,
 * пожелание показано на бумажной ленте, его можно скопировать. Порядок пожеланий перемешан при загрузке,
 * ничего не запоминается и никуда не отправляется.
 */
export function FortuneCookies({ title, lead, wishes }: { title: string; lead: string; wishes: string[] }) {
  // Перемешиваем один раз на клиенте, чтобы у каждого печенья было свое пожелание и они не шли по списку.
  const [order] = useState(() => wishes.map((_, i) => i).sort(() => Math.random() - 0.5));
  const [opened, setOpened] = useState<number[]>([]);
  const [current, setCurrent] = useState<number | null>(null);
  const wish = current === null ? null : wishes[order[current]];
  const left = wishes.length - opened.length;

  const open = (i: number) => {
    if (!opened.includes(i)) setOpened([...opened, i]);
    setCurrent(i);
  };

  return (
    <section className="adv-cookies" aria-labelledby="adv-cookies-title">
      <p className="adv-kit-kicker">A wish for your year</p>
      <h3 className="adv-gift-title" id="adv-cookies-title">{title}</h3>
      <p className="adv-cookies-lead">{lead}</p>

      <ul className="adv-cookies-tray">
        {wishes.map((_, i) => (
          <li key={i}>
            <button type="button" className={current === i ? "adv-cookie-btn is-current" : "adv-cookie-btn"} aria-pressed={opened.includes(i)} onClick={() => open(i)}>
              <Cookie open={opened.includes(i)} />
              <span className="sr-only">{opened.includes(i) ? `Cookie ${i + 1}, opened` : `Open cookie ${i + 1}`}</span>
            </button>
          </li>
        ))}
      </ul>

      <div className="adv-cookies-slip" aria-live="polite">
        {wish ? (
          <>
            <p className="adv-cookies-wish" key={current}>{wish}</p>
            <div className="adv-cookies-actions">
              <CopyButton text={wish} label="Copy the wish" />
              <span>{left > 0 ? `${left} ${left === 1 ? "cookie" : "cookies"} left` : "That was the last one. Happy holidays!"}</span>
            </div>
          </>
        ) : (
          <p className="adv-cookies-hint">Pick any cookie to open it.</p>
        )}
      </div>
    </section>
  );
}

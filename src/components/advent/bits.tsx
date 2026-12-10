"use client";

import { useEffect, useRef, useState } from "react";
import { isLink } from "@/lib/advent";

/* ───────── Значки: один штрих, одна толщина ───────── */

type IconProps = { className?: string };
const base = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

export const IconArrow = ({ className }: IconProps) => (
  <svg {...base} className={className}><path d="M4 12h15M13 6l6 6-6 6" /></svg>
);
export const IconClose = ({ className }: IconProps) => (
  <svg {...base} className={className}><path d="M6 6l12 12M18 6L6 18" /></svg>
);
export const IconCopy = ({ className }: IconProps) => (
  <svg {...base} className={className}><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V6a2 2 0 0 1 2-2h8" /></svg>
);
export const IconCheck = ({ className }: IconProps) => (
  <svg {...base} className={className}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
);
export const IconShare = ({ className }: IconProps) => (
  <svg {...base} className={className}><path d="M12 15V4M8 8l4-4 4 4M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" /></svg>
);
export const IconOut = ({ className }: IconProps) => (
  <svg {...base} className={className}><path d="M9 6h9v9M18 6L7 17" /></svg>
);
export const IconSpin = ({ className }: IconProps) => (
  <svg {...base} className={className}><path d="M20 12a8 8 0 1 1-2.6-5.9M20 4v4h-4" /></svg>
);

/* ───────── Внешняя ссылка, которой пока может не быть ───────── */

/**
 * Если ссылка задана в настройках, это обычная ссылка в новой вкладке.
 * Если нет, показываем ту же подпись и честную пометку, что ссылки еще нет. Ничего не имитируем.
 */
export function OutLink({ href, className = "", pending = "The link will appear before launch", children }: { href: string; className?: string; pending?: string; children: React.ReactNode }) {
  if (isLink(href)) {
    return (
      <a className={className} href={href} target="_blank" rel="noopener noreferrer">
        <span>{children}</span>
        <IconOut />
      </a>
    );
  }
  return (
    <span className={`${className} is-pending`}>
      <span>{children}</span>
      <small>{pending}</small>
    </span>
  );
}

/* ───────── Копирование текста ───────── */

export async function writeClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Старые браузеры и страницы без доступа к буферу.
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      (document.querySelector("dialog[open]") ?? document.body).appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

/** Состояние «Copied» на две секунды. */
function useFlash(): [string, (state: string) => void] {
  const [state, setState] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const flash = (next: string) => {
    setState(next);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setState(""), 2400);
  };
  return [state, flash];
}

/** Кнопка копирования. getText вместо text, если текст нужно собрать в момент нажатия (например, с адресом страницы). */
export function CopyButton({ text, getText, label = "Copy", done = "Copied", className = "adv-btn adv-btn-quiet" }: { text?: string; getText?: () => string; label?: string; done?: string; className?: string }) {
  const [state, flash] = useFlash();
  return (
    <button type="button" className={className} onClick={async () => flash((await writeClipboard(getText ? getText() : text ?? "")) ? "ok" : "fail")}>
      {state === "ok" ? <IconCheck /> : <IconCopy />}
      <span aria-live="polite">{state === "ok" ? done : state === "fail" ? "Couldn't copy. Select the text instead" : label}</span>
    </button>
  );
}

/* ───────── Share this window ───────── */

/** Системное меню отправки, а где его нет, копирование ссылки. Ничего не публикует само. path: отдельный адрес окошка, /advent/window/N. */
export function ShareButton({ title, path }: { title: string; path: string }) {
  const [state, flash] = useFlash();
  const share = async () => {
    const url = `${location.origin}${path}`;
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, url });
        return;
      } catch (error) {
        // Человек закрыл меню: ничего не делаем.
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    flash((await writeClipboard(url)) ? "ok" : "fail");
  };
  return (
    <button type="button" className="adv-btn adv-btn-quiet" onClick={share}>
      {state === "ok" ? <IconCheck /> : <IconShare />}
      <span aria-live="polite">{state === "ok" ? "Link copied" : state === "fail" ? "Couldn't copy the link" : "Share this window"}</span>
    </button>
  );
}

"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ADVENT_CONFIG, ADVENT_WINDOWS, READY_WINDOWS, doorNumber, guestOf, teamMessage, windowBy, windowHash, windowPath, type AdventWindow } from "@/lib/advent";
import { CopyButton, IconArrow, IconClose, OutLink, ShareButton } from "./bits";
import { flakePath } from "./Festive";
import { WindowContent } from "./WindowContent";

const OPENED_KEY = "unifyhub-advent-opened";
const DOORS_KEY = "closer-advent-opened";

/* ───────── Дверца раскрывается в окошко ─────────
   View Transitions: бумага дверцы вырастает в панель, большая цифра переезжает в заголовок, при закрытии все уходит обратно.
   Где View Transitions нет, остается прежнее появление панели из CSS. При reduced motion только короткая смена кадра. */
type MorphTransition = { finished: Promise<void> };
type MorphDocument = { startViewTransition?: (update: () => void) => MorphTransition };
const MORPH_SHEET = "adv-window";
const MORPH_NUM = "adv-window-num";

/** Окошко за дверцей с этим номером, если оно сейчас видно на экране: из него вырастает панель (иначе раскрывать не из чего). */
function visibleDoor(n: number): HTMLElement | null {
  const tag = document.querySelector<HTMLElement>(`.adv-door[data-window="${n}"] .adv-inside`);
  if (!tag) return null;
  const box = tag.getBoundingClientRect();
  return box.bottom > 0 && box.top < innerHeight ? tag : null;
}

/** Фото за дверцей готового окошка (по его number). Если фото нет, за дверцей темно-зеленое поле. У гостя с логотипом своя светлая дверца. */
const DOOR_PHOTOS: Record<number, string> = {
  8: "/advent/deck/windows/game-couple.webp",
  9: "/advent/deck/windows/question-box.webp",
  10: "/advent/deck/windows/game-fireplace.webp",
  11: "/advent/deck/windows/gift-woman.webp",
  12: "/advent/deck/windows/game-fireplace.webp",
};

/** Номер окошка из адреса вида #window-8. */
function numberFromHash(): number | null {
  const match = /^#window-(\d{1,2})$/.exec(location.hash);
  const n = match ? Number(match[1]) : NaN;
  return ADVENT_WINDOWS.some((w) => w.number === n) ? n : null;
}

/** Шкафчик с готовыми окошками (дверцы приоткрыты, за ними фото и название), закрытая дверца «скоро будут еще» и панель открытого окошка.
    Окошки, которые еще готовятся, на странице не показаны; по прямой ссылке #window-N они открываются с пометкой «Coming soon».
    openWindow: человек пришел по отдельному адресу окошка /advent/window/N. Адрес меняем на /advent#window-N и открываем окошко:
    дальше все работает как на обычной странице календаря, а превью в посте уже показано по отдельному адресу. */
export function Calendar({ openWindow }: { openWindow?: number }) {
  // active остается после закрытия, чтобы панель не пустела, пока она плавно исчезает.
  const [active, setActive] = useState<AdventWindow | null>(null);
  const [run, setRun] = useState(0);
  const [opened, setOpened] = useState<number[]>([]);
  const openedRef = useRef<number[]>([]);
  const dialog = useRef<HTMLDialogElement>(null);
  // Створки: какие дверцы открыты (запоминается в браузере) и надо ли открывать без анимации (из хранилища и по ссылке).
  const [doors, setDoors] = useState<number[]>([]);
  const [instant, setInstant] = useState(false);
  const doorsRef = useRef<number[]>([]);
  const morphRun = useRef(0);
  const tagged = useRef(new Set<HTMLElement>());
  // Окошко, открытое с дверцы, кладет свой адрес в историю: кнопка «Назад» на телефоне закрывает окошко, а не уходит со страницы.
  const pushed = useRef(false);
  const activeNum = useRef<number | null>(null);

  const unlock = useCallback((n: number, animate: boolean) => {
    if (doorsRef.current.includes(n)) return;
    doorsRef.current = [...doorsRef.current, n];
    setInstant(!animate);
    setDoors(doorsRef.current);
    try { localStorage.setItem(DOORS_KEY, JSON.stringify(doorsRef.current)); } catch { /* хранилище недоступно */ }
  }, []);

  // Створка распахивается по клику, Enter или пробелу; фокус уходит на главную кнопку карточки под ней.
  const unlockDoor = (n: number) => {
    unlock(n, true);
    requestAnimationFrame(() => document.querySelector<HTMLElement>(`.adv-door[data-window="${n}"]`)?.focus({ preventScroll: true }));
  };

  const resetDoors = () => {
    doorsRef.current = [];
    setInstant(false);
    setDoors([]);
    try { localStorage.removeItem(DOORS_KEY); } catch { /* хранилище недоступно */ }
    // Кнопка «Close all doors» исчезает вместе с фокусом: возвращаем его на первую дверцу.
    requestAnimationFrame(() => document.querySelector<HTMLElement>(".adv-leaf")?.focus({ preventScroll: true }));
  };

  const open = useCallback((n: number) => {
    const w = ADVENT_WINDOWS.find((item) => item.number === n);
    if (!w) return;
    if (w.status === "ready") unlock(n, false);
    setActive(w);
    activeNum.current = n;
    setRun((value) => value + 1);
    // Адрес окошка в строке браузера: им можно поделиться. Положение прокрутки не меняется.
    if (location.hash !== windowHash(n)) history.replaceState(null, "", windowHash(n));
    if (openedRef.current.includes(n)) return;
    const next = [...openedRef.current, n];
    openedRef.current = next;
    setOpened(next);
    try { localStorage.setItem(OPENED_KEY, JSON.stringify(next)); } catch { /* хранилище недоступно: просто не запоминаем */ }
  }, [unlock]);

  /**
   * Смена «дверца ↔ окошко» через View Transition. from — что раскрывается сейчас, to — во что после update().
   * Имена переходов ставим только на эти два элемента и их большие цифры, иначе браузер найдет дубли.
   */
  const morph = useCallback((direction: "open" | "close", from: () => HTMLElement | null, to: () => HTMLElement | null, update: () => void) => {
    const start = (document as unknown as MorphDocument).startViewTransition?.bind(document);
    if (!start) { update(); return; }
    const root = document.documentElement;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = ++morphRun.current;
    const untagAll = () => {
      tagged.current.forEach((el) => el.style.removeProperty("view-transition-name"));
      tagged.current.clear();
    };
    const tag = (sheet: HTMLElement | null) => {
      if (!sheet || calm) return;
      const num = sheet.querySelector<HTMLElement>(".adv-num");
      sheet.style.setProperty("view-transition-name", MORPH_SHEET);
      tagged.current.add(sheet);
      if (num) { num.style.setProperty("view-transition-name", MORPH_NUM); tagged.current.add(num); }
    };
    untagAll();
    const first = from();
    root.dataset.advMorph = calm ? "calm" : direction;
    tag(first);
    const transition = start(() => {
      untagAll();
      update();
      const last = to();
      tag(last);
    });
    transition.finished.finally(() => {
      if (morphRun.current !== id) return;
      untagAll();
      delete root.dataset.advMorph;
    });
  }, []);

  const panel = () => dialog.current?.querySelector<HTMLElement>(".adv-panel") ?? null;

  /** Открыть окошко с дверцы: бумага дверцы раскрывается в панель. */
  const openFromDoor = (n: number) => {
    if (location.hash !== windowHash(n)) {
      history.pushState(null, "", windowHash(n));
      pushed.current = true;
    }
    morph("open", () => visibleDoor(n), panel, () => {
      flushSync(() => open(n));
      const el = dialog.current;
      if (el && !el.open) el.showModal();
    });
  };

  // Открытые окошки запоминаем только в этом браузере. Окошко из адреса открываем сразу.
  useEffect(() => {
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(DOORS_KEY) ?? "[]");
      if (Array.isArray(stored) && stored.length) {
        doorsRef.current = [...new Set([...doorsRef.current, ...stored.filter((n): n is number => typeof n === "number")])];
        setInstant(true);
        setDoors(doorsRef.current);
      }
    } catch { /* нет доступа к хранилищу */ }
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(OPENED_KEY) ?? "[]");
      if (Array.isArray(saved)) {
        openedRef.current = saved.filter((n): n is number => typeof n === "number");
        setOpened(openedRef.current);
      }
    } catch { /* нет доступа к хранилищу */ }
    const fromHash = () => {
      const n = numberFromHash();
      if (n !== null) open(n);
    };
    if (openWindow !== undefined && !location.hash) {
      history.replaceState(null, "", `/${location.search}${windowHash(openWindow)}`);
    }
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [open, openWindow]);

  useEffect(() => {
    const el = dialog.current;
    if (active && run > 0 && el && !el.open) el.showModal();
  }, [active, run]);

  // Убираем номер окошка из адреса. Страница остается там же, где была.
  const clearHash = () => {
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
  };
  /** Окошко складывается обратно в дверцу. */
  const fold = useCallback(() => {
    const n = activeNum.current;
    morph("close", () => dialog.current?.querySelector<HTMLElement>(".adv-panel") ?? null, () => (n ? visibleDoor(n) : null), () => {
      dialog.current?.close();
      if (location.hash) history.replaceState(null, "", location.pathname + location.search);
    });
  }, [morph]);

  // Крестик, Esc и «Back to the calendar»: если адрес окошка мы сами положили в историю, уходим по ней назад, окошко закроет popstate.
  const close = () => {
    if (pushed.current) {
      pushed.current = false;
      history.back();
      return;
    }
    fold();
  };

  // «Назад» в браузере или жестом закрывает открытое окошко.
  useEffect(() => {
    const onPop = () => {
      if (!dialog.current?.open || numberFromHash() !== null) return;
      pushed.current = false;
      fold();
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [fold]);

  const activeNo = active ? doorNumber(active) : null;
  const activeGuest = active ? guestOf(active) : undefined;

  return (
    <div className="adv-wrap">
      <div className="adv-field-head">
        <h2 className="adv-h2" id="calendar-title">Pick any <mark className="adv-hl">window</mark></h2>
      </div>

      <div className="adv-cab">
        {/* Пряничный человечек сидит на краю шкафчика, как на слайде «Customize Your Advent Calendar». */}
        <Image className="adv-ginger" src="/advent/deck/gingerbread-one.webp" alt="" width={500} height={585} sizes="90px" />
        <ul className={`adv-grid${instant ? " is-instant" : ""}`} aria-labelledby="calendar-title">
          {READY_WINDOWS.map((w) => {
            const no = doorNumber(w);
            const guest = guestOf(w);
            const photo = DOOR_PHOTOS[w.number];
            return (
              <li key={w.number} data-n={w.number}>
                {/* Закрытая створка лежит поверх карточки и сама кнопка; карточка под ней inert, пока створку не откроют. */}
                <div className={doors.includes(w.number) ? "adv-slot is-open" : "adv-slot"}>
                <button type="button" className="adv-door" data-window={w.number} inert={!doors.includes(w.number)} onClick={() => openFromDoor(w.number)}>
                  <span className={guest?.portraitDoor ? "adv-inside adv-inside-guest" : "adv-inside"}>
                    {photo && !guest?.portraitDoor && <Image className="adv-inside-photo" src={photo} alt="" width={640} height={420} sizes="(max-width: 900px) 100vw, 380px" />}
                    {guest?.portraitDoor && (
                      /* Легкий праздник на дверце гостя: еловая ветка с шишками и шаром в углу, три бледные снежинки и снежный край снизу. */
                      <span className="adv-guest-deco" aria-hidden="true">
                        <svg className="adv-guest-flakes" viewBox="0 0 120 120" focusable="false">
                          <path d={flakePath(14)} transform="translate(90 26) rotate(10)" />
                          <path d={flakePath(8)} transform="translate(50 62) rotate(-12)" />
                          <path d={flakePath(6)} transform="translate(104 78)" />
                        </svg>
                        <Image className="adv-guest-sprig" src="/advent/deck/garland-fir.webp" alt="" width={1600} height={896} sizes="140px" />
                      </span>
                    )}
                    {guest?.portraitDoor ? (
                      <span className="adv-guest-row">
                        <span className="adv-guest-face">
                          <Image className="adv-guest-portrait" src={guest.photo} alt="" width={120} height={120} sizes="64px" />
                          {/* Квадратный знак компании: значок на углу фото, как у профиля. */}
                          {guest.companyLogo && !guest.companyLogo.wide && (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img className="adv-guest-badge" src={guest.companyLogo.src} alt="" width={200} height={200} loading="lazy" />
                          )}
                        </span>
                        {guest.logo ? (
                          <span className="adv-guest-logo">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={guest.logo} alt={`${guest.name}, ${guest.company}`} width={566} height={208} loading="lazy" />
                          </span>
                        ) : (
                          <span className={guest.name.length > 15 ? "adv-guest-logo adv-guest-logo-text adv-guest-logo-long" : "adv-guest-logo adv-guest-logo-text"}>
                            <span>{guest.name}</span>
                            {/* Логотип-надпись встает на место названия компании, иначе название текстом. */}
                            {guest.companyLogo?.wide ? (
                              /* eslint-disable-next-line @next/next/no-img-element */
                              <img className="adv-guest-wordmark" src={guest.companyLogo.src} alt={guest.company} width={195} height={62} loading="lazy" />
                            ) : (
                              <small>{guest.company}</small>
                            )}
                          </span>
                        )}
                      </span>
                    ) : (
                      <span className="adv-num" aria-hidden="true">{no}</span>
                    )}
                    <span className="sr-only">Window {no}. </span>
                    {/* Длинное название гостя не сокращаем, только набираем мельче, чтобы кнопка осталась на дверце. */}
                    <span className={w.title.length > 40 ? "adv-door-title adv-door-title-long" : "adv-door-title"}>{w.title}</span>
                    <span className="adv-door-meta">
                      {w.formatLabel}{w.duration && <span className="adv-door-dur"> · {w.duration}</span>}
                      {opened.includes(w.number) && <span className="adv-door-opened"> · Opened</span>}
                    </span>
                    {guest && !guest.portraitDoor && (
                      <span className="adv-door-who">
                        <Image className="adv-door-face" src={guest.photo} alt="" width={44} height={44} sizes="24px" />
                        <span className="adv-door-by">{windowBy(w)}</span>
                      </span>
                    )}
                    <span className="sr-only">{w.summary} </span>
                    <span className="adv-door-act">{w.action} <IconArrow /></span>
                  </span>
</button>
                <button type="button" className="adv-leaf" tabIndex={doors.includes(w.number) ? -1 : 0} aria-label={`Open window ${no}: ${w.title}`} aria-hidden={doors.includes(w.number) || undefined} onClick={() => unlockDoor(w.number)}>
                  <span className="adv-leaf-num" aria-hidden="true">{no}</span>
                  <span className="adv-knob" aria-hidden="true" />
                </button>
                </div>
              </li>
            );
          })}
          {/* Последняя дверца закрыта: новые окошки появляются в декабре. */}
          <li className="adv-more">
            <span className="adv-leaf">
              <span className="adv-more-text">More windows open through December.</span>
              <span className="adv-knob" aria-hidden="true" />
            </span>
          </li>
        </ul>
        {doors.length > 0 && <p className="adv-reset"><button type="button" className="adv-link" onClick={resetDoors}>Close all doors</button></p>}
      </div>

      <dialog
        ref={dialog}
        className="adv-dialog"
        aria-labelledby="adv-dialog-title"
        onClose={clearHash}
        // Esc закрывает так же, как кнопка: окошко складывается обратно в дверцу.
        onCancel={(event) => { event.preventDefault(); close(); }}
        onClick={(event) => { if (event.target === event.currentTarget) close(); }}
      >
        {active && (
          <article className="adv-panel" key={run}>
            <div className="adv-panel-bar">
              <span className="adv-panel-strip" aria-hidden="true">UNIFYHUB</span>
              <span className="adv-panel-tag">{activeNo ? `Window ${activeNo} · ` : ""}{active.formatLabel}{active.duration ? ` · ${active.duration}` : ""}</span>
              <button type="button" className="adv-close" onClick={close} aria-label={activeNo ? `Close window ${activeNo}` : "Close the window"}>
                <IconClose />
              </button>
            </div>
            <div className={`adv-panel-title${activeNo === null ? " adv-panel-title-plain" : ""}`}>
              {activeNo !== null && <span className="adv-num" aria-hidden="true">{activeNo}</span>}
              <div>
                <h2 id="adv-dialog-title">{active.title}</h2>
                <p className="adv-door-by">{windowBy(active)}{active.author && active.brand ? `, ${active.brand}` : ""}</p>
                {active.status === "soon" && <span className="adv-door-seal">Coming soon</span>}
              </div>
            </div>

            <div className="adv-panel-body">
              <dl className="adv-meta">
                <div><dt>What&apos;s inside</dt><dd>{active.inside}</dd></div>
              </dl>

              <WindowContent window={active} />

              {/* У карточек, подборки и набора гостя спикер уже показан сверху, второй раз внизу его не повторяем. */}
              {activeGuest && !["trait-cards", "follow-list", "team-kit", "episode"].includes(active.content.kind) && (
                <section className="adv-panel-guest" aria-label={`About ${activeGuest.name}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={activeGuest.photo} alt="" width={96} height={96} />
                  <div>
                    <h3 className="adv-h4">{activeGuest.name}</h3>
                    <p className="adv-panel-guest-role">{activeGuest.role}, {activeGuest.company}</p>
                    <p>{activeGuest.bio ?? activeGuest.about}</p>
                    <p className="adv-panel-guest-links">
                      <OutLink className="adv-link" href={activeGuest.linkedin}>Follow {activeGuest.name.split(" ")[0]} on LinkedIn</OutLink>
                      {activeGuest.links?.map((l) => <OutLink key={l.url} className="adv-link" href={l.url}>{l.label}</OutLink>)}
                    </p>
                  </div>
                </section>
              )}

              {/* Отправить команде: готовое сообщение для Slack, Teams или Telegram со ссылкой на отдельный адрес окошка (у него свое превью). */}
              <section className="adv-team" aria-labelledby="adv-team-title">
                <div>
                  <h3 className="adv-h4" id="adv-team-title">Bring it to your team</h3>
                </div>
                <CopyButton
                  className="adv-btn adv-btn-primary"
                  label="Send to your team"
                  done="Copied. Paste it in your team chat"
                  getText={() => teamMessage(active, `${location.origin}${windowPath(active.number)}`)}
                />
              </section>

              <div className="adv-panel-foot">
                <ShareButton title={`${activeNo ? `Window ${activeNo}: ` : ""}${active.title} · ${ADVENT_CONFIG.name}, the end-of-year advent calendar by UnifyHub`} path={windowPath(active.number)} />
                <button type="button" className="adv-btn adv-btn-quiet" onClick={close}>Back to the calendar</button>
              </div>
            </div>
          </article>
        )}
      </dialog>
    </div>
  );
}

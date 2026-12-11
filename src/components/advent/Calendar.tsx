"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ADVENT_WINDOWS, READY_WINDOWS, SCHEDULED_WINDOWS, doorNumber, guestOf, teamMessage, windowBy, windowByline, windowDate, windowHash, windowPath, type AdventWindow } from "@/lib/advent";
import { CopyButton, IconArrow, IconClose, OutLink, writeClipboard } from "./bits";
import { flakePath } from "./Festive";
import { WindowContent } from "./WindowContent";

const OPENED_KEY = "unifyhub-advent-opened";
/** Посетитель уже видел, как открываются двери: при следующем заходе они открыты сразу (ТЗ, 1.3). */
const SEEN_KEY = "unifyhub-advent-doors-seen";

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

/** Номер окошка из адреса вида #window-8. */
function numberFromHash(): number | null {
  const match = /^#window-(\d{1,2})$/.exec(location.hash);
  const n = match ? Number(match[1]) : NaN;
  return ADVENT_WINDOWS.some((w) => w.number === n) ? n : null;
}

/** Адрес окна для «Copy link»: эта же страница с #window-N (ТЗ, 1.2). */
function windowUrl(n: number): string {
  return `${location.origin}${location.pathname}${windowHash(n)}`;
}

/** Соседние готовые окна для «← Window N-1 / Window N+1 →». Окно, которое еще готовится, пропускаем. */
function neighbours(n: number): [AdventWindow | undefined, AdventWindow | undefined] {
  const i = READY_WINDOWS.findIndex((w) => w.number === n);
  return [i > 0 ? READY_WINDOWS[i - 1] : undefined, i >= 0 ? READY_WINDOWS[i + 1] : undefined];
}

/** Строка «Share this window»: адрес окна в поле только для чтения и кнопка копирования. Если буфер недоступен, выделяем адрес. */
function ShareRow({ n }: { n: number }) {
  const field = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState("");
  const [done, setDone] = useState(false);
  useEffect(() => setUrl(windowUrl(n)), [n]);
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setDone(false), 2000);
    return () => clearTimeout(t);
  }, [done]);
  const copy = async () => {
    if (await writeClipboard(windowUrl(n))) setDone(true);
    else field.current?.select();
  };
  return (
    <div className="adv-share-row">
      <label htmlFor={`adv-share-${n}`}>Share this window</label>
      <input id={`adv-share-${n}`} ref={field} readOnly value={url.replace(/^https?:\/\//, "")} onFocus={(e) => e.currentTarget.select()} />
      <button type="button" className="adv-btn adv-btn-quiet" onClick={copy}>
        <span aria-live="polite">{done ? "Copied" : "Copy link"}</span>
      </button>
    </div>
  );
}

/** Шапка карточки окна: аватар (фото гостя или круг «UH» для окон UnifyHub), имя курсивом и организация капителью. */
function CardHead({ w }: { w: AdventWindow }) {
  const by = windowByline(w);
  return (
    <span className="adv-card-head">
      <span className={by.photo ? "adv-card-avatar" : "adv-card-avatar adv-card-avatar-uh"}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {by.photo ? <img src={by.photo} alt={`Portrait of ${by.name}`} width={104} height={104} loading="lazy" /> : <span aria-hidden="true">UH</span>}
      </span>
      <span className="adv-card-who">
        <span className="adv-card-name">{by.name}</span>
        <span className="adv-card-org">{by.org}</span>
      </span>
    </span>
  );
}

/** Сетка из десяти окон, плитка «Pass it on» и панель открытого окна.
    При первом появлении сетки двери открываются сами по очереди, у вернувшегося посетителя и при reduced motion открыты сразу (ТЗ, 1.3).
    Окно, которое еще готовится, не открывается: на его карточке «Opens …», а #window-N прокручивает к ней.
    openWindow: человек пришел по отдельному адресу окошка /advent/window/N. Адрес меняем на /advent#window-N и открываем окошко:
    дальше все работает как на обычной странице календаря, а превью в посте уже показано по отдельному адресу. */
export function Calendar({ openWindow }: { openWindow?: number }) {
  // active остается после закрытия, чтобы панель не пустела, пока она плавно исчезает.
  const [active, setActive] = useState<AdventWindow | null>(null);
  const [run, setRun] = useState(0);
  const [opened, setOpened] = useState<number[]>([]);
  const openedRef = useRef<number[]>([]);
  const dialog = useRef<HTMLDialogElement>(null);
  const morphRun = useRef(0);
  const tagged = useRef(new Set<HTMLElement>());
  // Окошко, открытое с дверцы, кладет свой адрес в историю: кнопка «Назад» на телефоне закрывает окошко, а не уходит со страницы.
  const pushed = useRef(false);
  const activeNum = useRef<number | null>(null);
  // Двери: "closed" до первого появления сетки, "opening" по очереди с задержкой, "open" сразу (вернувшийся посетитель, reduced motion).
  const [doors, setDoors] = useState<"closed" | "opening" | "open">("closed");
  const grid = useRef<HTMLUListElement>(null);
  const [target, setTarget] = useState<number | null>(null);

  const open = useCallback((n: number) => {
    const w = ADVENT_WINDOWS.find((item) => item.number === n);
    if (!w) return;
    if (w.status !== "ready") {
      // Окно еще готовится: без панели, показываем его карточку в сетке с подписью «Opens …».
      if (dialog.current?.open) dialog.current.close();
      setDoors((d) => (d === "closed" ? "open" : d));
      setTarget(n);
      document.querySelector(`.adv-grid li[data-n="${n}"]`)?.scrollIntoView({ block: "center" });
      return;
    }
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
  }, []);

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
      history.replaceState(null, "", `${location.pathname.replace(/\/window\/\d+\/?$/, "") || "/"}${location.search}${windowHash(openWindow)}`);
    }
    // Пришли по ссылке на окно: под панелью уже сетка, а не первый экран.
    if (numberFromHash() !== null) document.getElementById("calendar")?.scrollIntoView({ block: "start" });
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [open, openWindow]);

  useEffect(() => {
    const el = dialog.current;
    if (active && run > 0 && el && !el.open) el.showModal();
  }, [active, run]);

  // Двери открываются сами, когда сетка впервые попадает в окно браузера. Второй раз и при reduced motion сразу открыты.
  useEffect(() => {
    let seen = false;
    try { seen = localStorage.getItem(SEEN_KEY) === "1"; } catch { /* хранилище недоступно */ }
    const remember = () => { try { localStorage.setItem(SEEN_KEY, "1"); } catch { /* не запоминаем */ } };
    if (seen || matchMedia("(prefers-reduced-motion: reduce)").matches || typeof IntersectionObserver === "undefined") {
      setDoors("open");
      remember();
      return;
    }
    const el = grid.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      setDoors((d) => (d === "closed" ? "opening" : d));
      remember();
    }, { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Подсветка карточки окна, к которому прокрутили по ссылке, гаснет через пару секунд.
  useEffect(() => {
    if (target === null) return;
    const t = setTimeout(() => setTarget(null), 2600);
    return () => clearTimeout(t);
  }, [target]);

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
        <p className="adv-field-sub">Start with today&apos;s pick or any window you like. Most take under 15 minutes.</p>
      </div>

      <div className="adv-cab">
        {/* Пряничный человечек сидит на краю шкафчика, как на слайде «Customize Your Advent Calendar». */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="adv-ginger" src="/advent/deck/gingerbread-one.webp" alt="" aria-hidden="true" width={500} height={585} loading="lazy" />
        <ul className={`adv-grid adv-grid-${doors}`} aria-labelledby="calendar-title" ref={grid}>
          {SCHEDULED_WINDOWS.map((w, i) => {
            const no = doorNumber(w);
            const ready = w.status === "ready";
            const gift = w.content.kind === "gift";
            const isOpen = doors !== "closed" || opened.includes(w.number);
            const cls = ["adv-door", isOpen ? "is-open" : "", gift ? "adv-door-gift" : "", ready ? "" : "is-soon", target === w.number ? "is-target" : ""].filter(Boolean).join(" ");
            const inside = (
              <>
                <span className="adv-inside">
                  {gift ? (
                    <span className="adv-card-head adv-card-head-gift">
                      <span className="adv-door-brand" aria-hidden="true"><b>UNIFY</b>HUB</span>
                      <span className="adv-card-gift">A gift from us</span>
                    </span>
                  ) : (
                    <CardHead w={w} />
                  )}
                  {!gift && (
                    /* Еловая ветка и бледные снежинки в углу карточки. Только оформление. */
                    <span className="adv-guest-deco" aria-hidden="true">
                      <svg className="adv-guest-flakes" viewBox="0 0 120 120" focusable="false">
                        <path d={flakePath(14)} transform="translate(90 26) rotate(10)" />
                        <path d={flakePath(8)} transform="translate(50 62) rotate(-12)" />
                      </svg>
                    </span>
                  )}
                  <span className="sr-only">Window {no}. </span>
                  <span className="adv-door-title">{w.title}</span>
                  {w.pitch && <span className="adv-card-pitch">{w.pitch}</span>}
                  <span className="adv-door-meta">
                    <b className="adv-door-date">{windowDate(w)}</b> · {w.formatLabel}{w.duration && <> · {w.duration}</>}
                  </span>
                  {ready ? (
                    <span className="adv-door-act">{w.action} <IconArrow /></span>
                  ) : (
                    <span className="adv-door-act adv-door-act-soon">Opens {windowDate(w)}</span>
                  )}
                </span>
                <span className="adv-leaf" aria-hidden="true">
                  <span className="adv-leaf-num">{no}</span>
                  <span className="adv-leaf-date">{windowDate(w)}</span>
                  <span className="adv-knob" />
                </span>
              </>
            );
            return (
              <li key={w.number} data-n={w.number} style={{ "--i": i } as React.CSSProperties}>
                {ready ? (
                  <button type="button" className={cls} data-window={w.number} onClick={() => openFromDoor(w.number)}>{inside}</button>
                ) : (
                  <div className={cls} data-window={w.number} aria-label={`Window ${no}: ${w.title}. Opens ${windowDate(w)}.`}>{inside}</div>
                )}
              </li>
            );
          })}
          {/* «Передай дальше»: занимает пустые места в последнем ряду. Копирует адрес календаря без номера окна. */}
          <li className="adv-pass">
            <div>
              <p className="adv-pass-kicker">Pass it on</p>
              <h3>Know a team that could use this?</h3>
              <p>Send them the whole calendar, or just one window. Every window has its own link.</p>
            </div>
            <CopyButton className="adv-btn adv-pass-btn" label="Copy calendar link" done="Copied" getText={() => `${location.origin}${location.pathname}`} />
          </li>
        </ul>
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
              <span className="adv-panel-tag">{activeNo ? `Window ${activeNo} · ${windowDate(active)} · ` : ""}{active.formatLabel}{active.duration ? ` · ${active.duration}` : ""}</span>
              <button type="button" className="adv-close" onClick={close} aria-label={activeNo ? `Close window ${activeNo}` : "Close the window"}>
                <IconClose />
              </button>
            </div>
            <div className={`adv-panel-title${activeNo === null ? " adv-panel-title-plain" : ""}`}>
              {activeNo !== null && <span className="adv-num" aria-hidden="true">{activeNo}</span>}
              <div>
                <h2 id="adv-dialog-title">{active.title}</h2>
                {active.content.kind !== "gift" && <p className="adv-door-by">{windowBy(active)}{active.author && active.brand ? `, ${active.brand}` : ""}</p>}
              </div>
            </div>

            <div className="adv-panel-body">
              {active.content.kind !== "gift" && (
                <dl className="adv-meta">
                  <div><dt>What&apos;s inside</dt><dd>{active.inside}</dd></div>
                  <div><dt>Who it&apos;s for</dt><dd>{active.forWhom}</dd></div>
                </dl>
              )}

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
              {active.content.kind !== "gift" && <section className="adv-team" aria-labelledby="adv-team-title">
                <div>
                  <h3 className="adv-h4" id="adv-team-title">Bring it to your team</h3>
                  <p className="adv-muted">We&apos;ll copy a short message with the link. Paste it into Slack, Teams or your team chat.</p>
                </div>
                <CopyButton
                  className="adv-btn adv-btn-primary"
                  label="Send to your team"
                  done="Copied. Paste it in your team chat"
                  getText={() => teamMessage(active, `${location.origin}${windowPath(active.number)}`)}
                />
              </section>}

              {/* Поделиться этим окном и перейти к соседним (ТЗ, 1.2). */}
              <ShareRow n={active.number} />
              <nav className="adv-panel-nav" aria-label="Other windows">
                {(() => {
                  const [prev, next] = neighbours(active.number);
                  return (
                    <>
                      {prev ? <a href={windowHash(prev.number)} onClick={(e) => { e.preventDefault(); open(prev.number); }}><span aria-hidden="true">←</span> Window {prev.number}</a> : <span />}
                      {next ? <a href={windowHash(next.number)} onClick={(e) => { e.preventDefault(); open(next.number); }}>Window {next.number} <span aria-hidden="true">→</span></a> : <span />}
                    </>
                  );
                })()}
              </nav>
            </div>
          </article>
        )}
      </dialog>
    </div>
  );
}

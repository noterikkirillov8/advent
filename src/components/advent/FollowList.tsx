"use client";

import { useEffect, useState } from "react";
import { type AdventContent, type AdventGuest } from "@/lib/advent";
import { CopyButton, IconCheck, IconOut } from "./bits";
import { flakePath } from "./Festive";
import { GuestCover } from "./GuestCover";

type Content = Extract<AdventContent, { kind: "follow-list" }>;
type Tab = "newsletters" | "communities";
const PICKED_KEY = "unifyhub-advent-follow";

/** Ключ пункта в списке читателя: раздел и название. */
const keyOf = (tab: Tab, name: string) => `${tab === "newsletters" ? "n" : "c"}:${name}`;

/** Две бледные снежинки в углу карточки. Только оформление. */
function Flakes() {
  return (
    <svg className="adv-picks-flakes" viewBox="0 0 80 60" aria-hidden="true" focusable="false">
      <path d={flakePath(12)} transform="translate(56 20) rotate(12)" />
      <path d={flakePath(7)} transform="translate(26 40) rotate(-8)" />
    </svg>
  );
}

/**
 * Подборка гостя: обложка спикера, его вступление, две вкладки (рассылки и подкасты, сообщества).
 * Читатель добавляет пункты в свой список на новый год и копирует его со ссылками. Выбор помнится только в этом браузере.
 */
export function FollowList({ content: c, guest }: { content: Content; guest?: AdventGuest }) {
  const [tab, setTab] = useState<Tab>("newsletters");
  const [picked, setPicked] = useState<string[]>([]);
  const all = new Set([...c.newsletters.map((n) => keyOf("newsletters", n.name)), ...c.communities.map((m) => keyOf("communities", m.name))]);

  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(PICKED_KEY) ?? "[]");
      if (Array.isArray(saved)) setPicked(saved.filter((k): k is string => typeof k === "string" && all.has(k)));
    } catch { /* хранилище недоступно */ }
    // all строится из content, который не меняется
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c]);

  const toggle = (k: string) => {
    const next = picked.includes(k) ? picked.filter((x) => x !== k) : [...picked, k];
    setPicked(next);
    try { localStorage.setItem(PICKED_KEY, JSON.stringify(next)); } catch { /* не запоминаем */ }
  };

  const myNews = c.newsletters.filter((n) => picked.includes(keyOf("newsletters", n.name)));
  const myGroups = c.communities.filter((m) => picked.includes(keyOf("communities", m.name)));
  const listText = () =>
    [
      "My list for the new year",
      ...(myNews.length ? ["", "Newsletters and podcasts", ...myNews.map((n) => `- ${n.name} by ${n.by}: ${n.url}`)] : []),
      ...(myGroups.length ? ["", "Communities", ...myGroups.map((m) => `- ${m.name}${m.by ? ` by ${m.by}` : ""}: ${m.url}`)] : []),
      "",
      `From ${guest?.name ?? "our guest"}'s hand-picked list in Closer, the end-of-year advent calendar by UnifyHub.`,
    ].join("\n");

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: "newsletters", label: "Newsletters and podcasts", count: c.newsletters.length },
    { key: "communities", label: "Communities", count: c.communities.length },
  ];

  const Add = ({ k, name }: { k: string; name: string }) => {
    const on = picked.includes(k);
    return (
      <button type="button" className="adv-picks-add" aria-pressed={on} onClick={() => toggle(k)}>
        {on ? <IconCheck /> : <span aria-hidden="true">+</span>}
        {on ? "On my list" : "Add to my list"}
        <span className="sr-only">: {name}</span>
      </button>
    );
  };

  return (
    <div className="adv-traits adv-picks">
      {guest && <GuestCover guest={guest} />}

      <section className="adv-picks-why" aria-labelledby="adv-picks-why">
        <h3 className="adv-picks-kicker" id="adv-picks-why">Why communities and newsletters</h3>
        {c.why.filter((p) => !p.lead).map((p) => <p key={p.text} className="adv-picks-lede">{p.text}</p>)}
        <div className="adv-picks-pair">
          {c.why.filter((p) => p.lead).map((p) => (
            <p key={p.text}><b>{p.lead}</b> {p.text}</p>
          ))}
        </div>
      </section>

      <div className="adv-traits-tabs adv-picks-tabs" role="tablist" aria-label={guest ? `${guest.name.split(" ")[0]}'s list` : "The list"}>
        {tabs.map((t) => (
          <button key={t.key} type="button" role="tab" id={`adv-picks-tab-${t.key}`} aria-selected={tab === t.key} aria-controls="adv-picks-panel" onClick={() => setTab(t.key)}>
            <span aria-hidden="true">{t.count}</span>
            {t.label}
          </button>
        ))}
      </div>

      <div className="adv-picks-grid" id="adv-picks-panel" role="tabpanel" aria-labelledby={`adv-picks-tab-${tab}`} key={tab}>
        {tab === "newsletters"
          ? c.newsletters.map((n) => {
              const k = keyOf("newsletters", n.name);
              return (
                <article key={k} className={`adv-picks-item${picked.includes(k) ? " is-on" : ""}`}>
                  <Flakes />
                  <h4>
                    <a href={n.url} target="_blank" rel="noopener noreferrer">{n.name}<IconOut /></a>
                  </h4>
                  <p className="adv-picks-by">by <a href={n.byUrl} target="_blank" rel="noopener noreferrer">{n.by}</a></p>
                  <p className="adv-picks-text">{n.why}</p>
                  <Add k={k} name={n.name} />
                </article>
              );
            })
          : c.communities.map((m) => {
              const k = keyOf("communities", m.name);
              return (
                <article key={k} className={`adv-picks-item${picked.includes(k) ? " is-on" : ""}`}>
                  <Flakes />
                  <h4>
                    <a href={m.url} target="_blank" rel="noopener noreferrer">{m.name}<IconOut /></a>
                  </h4>
                  {m.by && <p className="adv-picks-by">by {m.by}</p>}
                  <p className="adv-picks-text">{m.what}</p>
                  <Add k={k} name={m.name} />
                </article>
              );
            })}
      </div>

      <section className="adv-traits-plan" aria-live="polite">
        <h3 className="adv-h4">Your list for the new year</h3>
        {myNews.length + myGroups.length > 0 ? (
          <>
            <ul className="adv-picks-mine">
              {myNews.map((n) => <li key={n.name}><a href={n.url} target="_blank" rel="noopener noreferrer">{n.name}</a> <span>by {n.by}</span></li>)}
              {myGroups.map((m) => <li key={m.name}><a href={m.url} target="_blank" rel="noopener noreferrer">{m.name}</a> <span>community</span></li>)}
            </ul>
            <CopyButton getText={listText} label="Copy my list with links" />
          </>
        ) : (
          <p>Tap &ldquo;Add to my list&rdquo; on anything you&apos;d like to follow or join. It appears here with its link, ready to save or share with your team.</p>
        )}
      </section>
    </div>
  );
}

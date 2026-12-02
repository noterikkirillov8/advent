"use client";

import { useId, useState } from "react";
import type { AdventContent, MapRegion } from "@/lib/advent";
import { CopyButton } from "./bits";
import { LAND_H, LAND_PATH, LAND_W, project } from "./worldLand";

type MapContent = Extract<AdventContent, { kind: "interview-map" }>;

/** Видимая часть карты: от Аляски до Индии, без пустого Тихого океана. */
const CROP = (() => {
  const a = project(-128, 72);
  const b = project(80, -56);
  return { x: a.x, y: a.y, w: b.x - a.x, h: b.y - a.y };
})();

/** Сетка параллелей и меридианов через 30 градусов: тонкая, как на старой почтовой карте. */
const MERIDIANS = [-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150, 180];
const PARALLELS = [60, 30, 0, -30];

/** Пунктирная «авиапочтовая» дуга между двумя метками. */
function route(a: MapRegion, b: MapRegion): string {
  const p = project(a.lon, a.lat);
  const q = project(b.lon, b.lat);
  const mx = (p.x + q.x) / 2;
  const my = Math.min(p.y, q.y) - Math.abs(q.x - p.x) * 0.18 - 20;
  return `M${p.x.toFixed(1)} ${p.y.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
}

/**
 * Окошко «Interview Map»: карта с тремя регионами. Метка на карте выбирает регион,
 * ниже карточка: что ждут кандидаты (гость) и что им сказать (UnifyHub).
 */
export function InterviewMap({ content }: { content: MapContent }) {
  const regions = content.regions;
  const [activeId, setActiveId] = useState(regions[0]?.id ?? "");
  const active = regions.find((r) => r.id === activeId) ?? regions[0];
  const cardId = useId();
  if (!active) return null;

  const phrasesText = active.phrases.map((p) => p.en).join("\n");

  return (
    <div className="adv-map">
      <p className="adv-muted">{content.intro}</p>
      {content.draft && <p className="adv-map-draft">{content.draft}</p>}

      <figure className="adv-map-figure">
        <svg viewBox={`${CROP.x.toFixed(1)} ${CROP.y.toFixed(1)} ${CROP.w.toFixed(1)} ${CROP.h.toFixed(1)}`} className="adv-map-svg" aria-hidden="true" focusable="false">
          <g className="adv-map-grid">
            {MERIDIANS.map((lon) => {
              const { x } = project(lon, 0);
              return <line key={`m${lon}`} x1={x} x2={x} y1={0} y2={LAND_H} />;
            })}
            {PARALLELS.map((lat) => {
              const { y } = project(0, lat);
              return <line key={`p${lat}`} x1={0} x2={LAND_W} y1={y} y2={y} className={lat === 0 ? "is-equator" : undefined} />;
            })}
          </g>
          <path className="adv-map-land" d={LAND_PATH} />
          <g className="adv-map-routes">
            {regions.slice(1).map((r, i) => <path key={r.id} d={route(regions[i], r)} />)}
          </g>
        </svg>

        <div className="adv-map-pins" role="group" aria-label="Regions on the map">
          {regions.map((r) => {
            const { x, y } = project(r.lon, r.lat);
            const left = ((x - CROP.x) / CROP.w) * 100;
            const top = ((y - CROP.y) / CROP.h) * 100;
            return (
              <button
                key={r.id}
                type="button"
                className="adv-map-pin"
                style={{ left: `${left}%`, top: `${top}%` }}
                // У правого края подпись ставим слева от точки, чтобы она не вылезала за карту.
                data-side={left > 70 ? "left" : undefined}
                aria-pressed={r.id === active.id}
                aria-controls={cardId}
                data-soon={r.status === "soon" ? "" : undefined}
                onClick={() => setActiveId(r.id)}
              >
                <span className="adv-map-dot" aria-hidden="true" />
                <span className="adv-map-pin-label">
                  {r.label}
                  {r.status === "soon" && <span className="sr-only">, coming soon</span>}
                </span>
              </button>
            );
          })}
        </div>
        <figcaption className="sr-only">A world map with three regions you can pick: {regions.map((r) => r.name).join(", ")}.</figcaption>
      </figure>

      <article className="adv-map-card" id={cardId}>
        <header className="adv-map-card-head" aria-live="polite">
          <h3 className="adv-h3">{active.name}</h3>
          {active.status === "soon" && <span className="adv-stamp">Soon</span>}
        </header>

        {active.status === "soon" ? (
          <p className="adv-muted adv-map-soon">Anastasia is preparing this region. Her three points and our phrases will appear here.</p>
        ) : (
          <div className="adv-map-cols">
            <section>
              <p className="adv-label">{content.expectsBy}</p>
              <ol className="adv-map-expects">
                {active.expects.map((item) => (
                  <li key={item.title}>
                    <h4 className="adv-h4">{item.title}</h4>
                    <p>{item.text}</p>
                  </li>
                ))}
              </ol>
            </section>
            <section>
              <p className="adv-label">{content.phrasesBy}</p>
              <ul className="adv-map-phrases">
                {active.phrases.map((phrase) => (
                  <li key={phrase.en}>
                    <p className="adv-en" lang="en">{phrase.en}</p>
                    <p className="adv-muted">{phrase.note}</p>
                  </li>
                ))}
              </ul>
              <CopyButton key={active.id} text={phrasesText} label="Copy the phrases" />
            </section>
          </div>
        )}
      </article>
    </div>
  );
}

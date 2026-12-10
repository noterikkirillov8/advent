"use client";

import { useState } from "react";
import { guestOf, isLink, windowPath, type AdventContent, type AdventWindow } from "@/lib/advent";
import { CopyButton, IconOut, IconSpin } from "./bits";
import { CvLineGame } from "./CvLineGame";
import { DialogueGame } from "./DialogueGame";
import { Episode } from "./Episode";
import { FollowList } from "./FollowList";
import { Gift } from "./Gift";
import { IceBreaker } from "./IceBreaker";
import { InterviewMap } from "./InterviewMap";
import { Quiz } from "./Quiz";
import { RadioPlay } from "./RadioPlay";
import { TeamKit } from "./TeamKit";
import { TraitCards } from "./TraitCards";

type Of<K extends AdventContent["kind"]> = Extract<AdventContent, { kind: K }>;

/** Содержимое открытого окошка: сам материал или честное описание того, что готовится. */
export function WindowContent({ window: w }: { window: AdventWindow }) {
  const c = w.content;
  if (w.status === "soon" || c.kind === "planned") return <Planned window={w} />;
  switch (c.kind) {
    case "dialogue-game":
      return <DialogueGame game={c} />;
    case "roulette":
      return <Roulette content={c} />;
    case "steps":
      return <Steps content={c} />;
    case "phrase-cards":
      return <PhraseCards content={c} />;
    case "choices":
      return <Choices content={c} />;
    case "ice-breaker":
      return <IceBreaker content={c} />;
    case "interview-map":
      return <InterviewMap content={c} />;
    case "cv-line":
      return <CvLineGame content={c} />;
    case "trait-cards": {
      const guest = guestOf(w);
      return <TraitCards content={c} guest={guest} />;
    }
    case "follow-list":
      return <FollowList content={c} guest={guestOf(w)} />;
    case "team-kit":
      return <TeamKit content={c} guest={guestOf(w)} />;
    case "episode":
      return <Episode content={c} guest={guestOf(w)} />;
    case "gift":
      return <Gift content={c} />;
    case "radio-play":
      return <RadioPlay content={c} />;
    case "quiz":
      return (
        <>
          <Quiz content={c} link={windowPath(w.number)} />
          <section className="adv-quiz-live" aria-labelledby="adv-quiz-live-title">
            <h3 className="adv-h3" id="adv-quiz-live-title">{c.live.title}</h3>
            <ul className="adv-list">
              {c.live.points.map((point) => <li key={point}>{point}</li>)}
            </ul>
            {w.event && <EventDetails window={w} />}
          </section>
        </>
      );
  }
}

/* ───────── Материал готовится / подарок партнера / встреча ───────── */

function Planned({ window: w }: { window: AdventWindow }) {
  const points = w.content.kind === "planned" ? w.content.points : [];
  const note = w.content.kind === "planned" ? w.content.note : undefined;
  const ready = w.status === "ready";
  return (
    <div className="adv-planned">
      {!ready && (
        <p className="adv-soon-line">
          {w.event ? "The event is still being planned." : "This one is still being prepared."} {points.length > 0 && "The topic and format are provisional and may change."}
        </p>
      )}

      {points.length > 0 && (
        <>
          <h3 className="adv-h3">{ready ? "What's inside" : "What we have in mind"}</h3>
          <ul className="adv-list">
            {points.map((point) => <li key={point}>{point}</li>)}
          </ul>
        </>
      )}

      {w.event && <EventDetails window={w} />}
      {note && <p className="adv-muted">{note}</p>}

      {ready && isLink(w.link) && (
        <a className="adv-btn adv-btn-primary" href={w.link} target="_blank" rel="noopener noreferrer">
          <span>{w.action}</span>
          <IconOut />
        </a>
      )}
    </div>
  );
}

/** Данные встречи. Пустые поля показываем как «to be confirmed», запись открываем только по настоящей ссылке. */
function EventDetails({ window: w }: { window: AdventWindow }) {
  const e = w.event!;
  const pending = <span className="adv-pending-value">to be confirmed</span>;
  const when = e.time ? [e.time, e.timezone].filter(Boolean).join(", ") : "";
  return (
    <>
      <h3 className="adv-h3">When and where</h3>
      <dl className="adv-facts">
        <div><dt>Date</dt><dd>{e.date || pending}</dd></div>
        <div><dt>Time and time zone</dt><dd>{when || pending}</dd></div>
        <div>
          <dt>Place</dt>
          <dd>
            {e.place || (isLink(e.onlineUrl) ? <a href={e.onlineUrl} target="_blank" rel="noopener noreferrer">Online: link to the room</a> : pending)}
          </dd>
        </div>
      </dl>
      {isLink(e.registrationUrl) ? (
        <a className="adv-btn adv-btn-primary" href={e.registrationUrl} target="_blank" rel="noopener noreferrer">
          <span>Register for the event</span>
          <IconOut />
        </a>
      ) : (
        <p className="adv-btn adv-btn-off">Registration opens soon</p>
      )}
    </>
  );
}

/* ───────── Small Talk Roulette (сейчас не стоит ни в одном окошке, см. SMALL_TALK_ROULETTE_CONTENT) ───────── */

function Roulette({ content }: { content: Of<"roulette"> }) {
  const [index, setIndex] = useState<number | null>(null);
  const [seen, setSeen] = useState<number[]>([]);
  const spin = () => {
    // Сначала показываем ситуации, которых еще не было.
    const all = content.spins.map((_, i) => i);
    const fresh = all.filter((i) => !seen.includes(i));
    const pool = (fresh.length ? fresh : all).filter((i) => i !== index);
    const next = pool[Math.floor(Math.random() * pool.length)] ?? 0;
    setIndex(next);
    setSeen((list) => (fresh.length ? [...list, next] : [next]));
  };
  const current = index === null ? null : content.spins[index];
  return (
    <div className="adv-roulette">
      <p className="adv-muted">{content.intro}</p>
      <div className="adv-ticket" aria-live="polite">
        {current ? (
          <>
            <p className="adv-ticket-situation">{current.situation}</p>
            <p className="adv-label">Start with</p>
            <p className="adv-en adv-en-big">{current.opener}</p>
            <p className="adv-label">To keep it going</p>
            <p className="adv-en">{current.followUp}</p>
          </>
        ) : (
          <p className="adv-ticket-empty">Your situation and first line will appear here.</p>
        )}
      </div>
      <div className="adv-actions">
        <button type="button" className="adv-btn adv-btn-primary" onClick={spin}>
          <IconSpin />
          <span>{current ? "Another situation" : "Spin the roulette"}</span>
        </button>
        {current && <CopyButton text={`${current.opener}\n${current.followUp}`} label="Copy the lines" />}
      </div>
    </div>
  );
}

/* ───────── «My year in English» (сейчас не стоит ни в одном окошке, см. MY_YEAR_CONTENT) ───────── */

function Steps({ content }: { content: Of<"steps"> }) {
  return (
    <div className="adv-steps">
      <p className="adv-muted">{content.intro}</p>
      <ol className="adv-step-list">
        {content.steps.map((step) => (
          <li key={step.title}>
            <h3 className="adv-h4">{step.title}</h3>
            <ul className="adv-starters">
              {step.starters.map((s) => <li key={s} className="adv-en">{s}</li>)}
            </ul>
            <p className="adv-example"><span className="adv-label">Example</span> <span>{step.example}</span></p>
          </li>
        ))}
      </ol>
      <section className="adv-sheet">
        <h3 className="adv-h4">{content.sampleTitle}</h3>
        <p className="adv-en">{content.sample}</p>
      </section>
      <section className="adv-sheet adv-sheet-template">
        <h3 className="adv-h4">A template for your own story</h3>
        <pre>{content.template}</pre>
        <CopyButton text={content.template} label="Copy the template" />
      </section>
    </div>
  );
}

/* ───────── «Thanking a colleague» ───────── */

function PhraseCards({ content }: { content: Of<"phrase-cards"> }) {
  return (
    <div className="adv-cards">
      <p>{content.intro}</p>
      <p className="adv-muted">{content.tip}</p>
      <ul className="adv-card-list">
        {content.cards.map((card) => (
          <li key={card.phrase}>
            <p className="adv-label">{card.situation}</p>
            <p className="adv-en adv-en-big">{card.phrase}</p>
            <CopyButton text={card.phrase} />
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ───────── «How to say no politely» ───────── */

function Choices({ content }: { content: Of<"choices"> }) {
  return (
    <div className="adv-choices">
      <p className="adv-muted">{content.intro}</p>
      {content.cases.map((item) => (
        <section key={item.situation} className="adv-case">
          <h3 className="adv-h4">{item.situation}</h3>
          <ul>
            {item.options.map((option) => (
              <li key={option.phrase}>
                <p className="adv-en">{option.phrase}</p>
                <p className="adv-case-note"><span className="adv-tone">{option.tone}</span> {option.note}</p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

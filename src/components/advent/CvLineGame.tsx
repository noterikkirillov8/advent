"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { AdventContent, CvPerson } from "@/lib/advent";
import { CopyButton, IconArrow, IconCheck } from "./bits";

type Content = Extract<AdventContent, { kind: "cv-line" }>;

/**
 * Окошко «The Line Missing From My CV» (игра Анастасии Морозовой, Cool HR).
 * Сверху пробный раунд на придуманной команде, ниже все для ведущего: шаги, сообщение команде,
 * пустая карта и фразы. Ничего не сохраняется и никуда не отправляется.
 */
export function CvLineGame({ content }: { content: Content }) {
  const kitTitle = useId();
  const kit = useRef<HTMLElement>(null);
  const toKit = () => {
    kit.current?.focus({ preventScroll: true });
    kit.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  };
  const emptyMap = `${content.mapColumns.join("\t")}\n`;
  const phrasesText = content.phrases.map((p) => p.en).join("\n");

  return (
    <div className="adv-cv">
      <figure className="adv-cv-quote">
        <blockquote>{content.quote}</blockquote>
        <figcaption>{content.quoteBy}</figcaption>
      </figure>
      {content.draft && <p className="adv-cv-draft">{content.draft}</p>}

      <DemoRound content={content} onRun={toKit} />

      <section className="adv-cv-kit" ref={kit} tabIndex={-1} aria-labelledby={kitTitle}>
        <h3 className="adv-h3" id={kitTitle}>Run it with your team</h3>
        <p className="adv-muted">{content.kitLead}</p>

        <ol className="adv-cv-steps">
          {content.steps.map((step) => (
            <li key={step.title}>
              <h4 className="adv-h4">{step.title}</h4>
              <ul className="adv-list">
                {step.points.map((point) => <li key={point}>{point}</li>)}
              </ul>
            </li>
          ))}
        </ol>
        <div className="adv-cv-copyrow">
          <CopyButton text={emptyMap} label="Copy the empty map" />
          <span className="adv-muted">Paste it into Google Sheets or Notion and share your screen.</span>
        </div>

        <section className="adv-sheet adv-cv-invite">
          <p className="adv-label">{content.inviteLabel}</p>
          <pre>{content.invite}</pre>
          <CopyButton text={content.invite} label="Copy the message" />
        </section>

        <div className="adv-cv-after">
          {content.after.map((block) => (
            <section key={block.title}>
              <h4 className="adv-h4">{block.title}</h4>
              <ul className="adv-list">
                {block.points.map((point) => <li key={point}>{point}</li>)}
              </ul>
            </section>
          ))}
        </div>

        <p className="adv-label">{content.phrasesBy}</p>
        <ul className="adv-phrases">
          {content.phrases.map((p) => (
            <li key={p.en}>
              <span className="adv-en" lang="en">{p.en}</span>
              <span className="adv-muted">{p.note}</span>
            </li>
          ))}
        </ul>
        <div className="adv-actions">
          <CopyButton text={phrasesText} label="Copy the phrases" />
        </div>
      </section>
    </div>
  );
}

/* ───────── Пробный раунд ───────── */

/** Итог раунда: сколько строк угадано с первой попытки. */
function verdict(firstTry: number, total: number): string {
  if (firstTry === total) return "Are you a recruiter?";
  if (firstTry * 2 >= total) return "Job titles only get you so far.";
  return "Job titles don't say much, which is why the game works.";
}

/**
 * Одна строка и четыре резюме с пропуском. Верное резюме получает строку, а в Team Talent Map
 * появляется запись «с чем идти к этому человеку». Ошибка ничего не стоит: резюме просто откладывается.
 */
function DemoRound({ content, onRun }: { content: Content; onRun: () => void }) {
  const { people, lines } = content.demo;
  const total = lines.length;
  const titleId = useId();
  const [step, setStep] = useState(0); // 0..total-1: строки, total: итог
  const [found, setFound] = useState<number[]>([]); // номера строк, которые уже встали в резюме
  const [wrong, setWrong] = useState<string[]>([]); // кого уже пробовали для текущей строки
  const [firstTry, setFirstTry] = useState(0);
  const strip = useRef<HTMLDivElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const moved = useRef(false);

  const current = step < total ? lines[step] : null;
  const solved = current !== null && found.includes(step);
  const personOf = (id: string) => people.find((p) => p.id === id);
  const owner = current ? personOf(current.personId) : undefined;
  const lastWrong = wrong.length > 0 ? personOf(wrong[wrong.length - 1]) : undefined;

  // После верного ответа фокус уходит на «Next line», после перехода возвращается к новой строке.
  useEffect(() => {
    if (!solved) return;
    next.current?.focus({ preventScroll: true });
    // На телефоне кнопка может оказаться ниже экрана: подводим к ней, если ее не видно.
    next.current?.scrollIntoView({ block: "nearest" });
  }, [solved]);
  useEffect(() => {
    if (!moved.current) return;
    strip.current?.focus({ preventScroll: true });
    strip.current?.scrollIntoView({ block: "nearest" });
  }, [step]);

  const pick = (person: CvPerson) => {
    if (!current || solved || wrong.includes(person.id)) return;
    if (found.some((index) => lines[index].personId === person.id)) return;
    if (person.id === current.personId) {
      setFound((list) => [...list, step]);
      if (wrong.length === 0) setFirstTry((n) => n + 1);
    } else {
      setWrong((list) => [...list, person.id]);
    }
  };
  const go = (to: number) => {
    moved.current = true;
    setWrong([]);
    setStep(to);
  };
  const restart = () => {
    setFound([]);
    setFirstTry(0);
    go(0);
  };

  return (
    <section className="adv-cv-demo" aria-labelledby={titleId}>
      <div className="adv-cv-demo-head">
        <h3 className="adv-h3" id={titleId}>Try a round</h3>
        <p className="adv-muted">{content.demo.lead}</p>
      </div>

      <div className="adv-cv-now" ref={strip} tabIndex={-1}>
        {current ? (
          <>
            <p className="adv-label">Line {step + 1} of {total}</p>
            <p className="adv-cv-strip" data-placed={solved ? "" : undefined} key={step}><span lang="en">{current.line}</span></p>
          </>
        ) : (
          <>
            <p className="adv-label">Round over</p>
            <p className="adv-cv-score">{firstTry} of {total} on the first try. {verdict(firstTry, total)}</p>
          </>
        )}
      </div>

      <ul className="adv-cv-desk">
        {people.map((person) => {
          const lineIndex = lines.findIndex((l) => l.personId === person.id);
          const isFound = found.includes(lineIndex);
          const isWrong = !isFound && wrong.includes(person.id);
          const off = isFound || isWrong || solved || !current;
          return (
            <li key={person.id}>
              <button
                type="button"
                className="adv-cv-card"
                data-state={isFound ? "found" : isWrong ? "wrong" : undefined}
                aria-disabled={off || undefined}
                onClick={() => pick(person)}
              >
                <span className="adv-cv-card-top">
                  <span className="adv-cv-card-tag">CV</span>
                  {isFound && <span className="adv-cv-card-ok"><IconCheck /><span className="sr-only">Line found</span></span>}
                </span>
                <span className="adv-cv-card-name">{person.name}</span>
                <span className="adv-cv-card-role">{person.role}</span>
                <span className="adv-cv-card-city">{person.city}</span>
                <span className="adv-cv-bars" aria-hidden="true"><i /><i /></span>
                {isFound ? (
                  <span className="adv-cv-gap is-filled" lang="en">{lines[lineIndex].line}</span>
                ) : (
                  <span className="adv-cv-gap">{isWrong ? "not this one" : "missing line"}</span>
                )}
                <span className="adv-cv-bars" aria-hidden="true"><i /></span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="adv-cv-feedback" aria-live="polite">
        {current && !solved && (
          <p className="adv-muted">{lastWrong ? `Not ${lastWrong.name}. Try another CV.` : "Tap the CV you think it belongs to."}</p>
        )}
        {current && solved && owner && (
          <>
            <p>
              <b>It&apos;s {owner.name}&apos;s line.</b> On the map: come to {owner.name} when {current.when}.
            </p>
            <button ref={next} type="button" className="adv-btn adv-btn-primary" onClick={() => go(step + 1)}>
              {step + 1 < total ? "Next line" : "See the result"}
              <IconArrow />
            </button>
          </>
        )}
        {!current && (
          <>
            <p>Four lines, and this team knows who to call. It&apos;s more fun with people you know.</p>
            <div className="adv-actions">
              <button type="button" className="adv-btn adv-btn-primary" onClick={onRun}>
                Run it with your team
                <IconArrow />
              </button>
              <button type="button" className="adv-btn adv-btn-quiet" onClick={restart}>Play again</button>
            </div>
          </>
        )}
      </div>

      <figure className="adv-cv-map">
        <figcaption>
          <span className="adv-h4">Team Talent Map</span>
          <span className="adv-muted">{found.length === total ? "Filled in. This is what your team keeps." : "It fills in as you play."}</span>
        </figcaption>
        <table>
          <thead>
            <tr>{content.mapColumns.map((column) => <th key={column} scope="col">{column}</th>)}</tr>
          </thead>
          <tbody>
            {found.map((index) => (
              <tr key={index} className="is-filled">
                <th scope="row">{personOf(lines[index].personId)?.name}</th>
                <td lang="en">{lines[index].line}</td>
                <td>…{lines[index].when}</td>
              </tr>
            ))}
            {Array.from({ length: total - found.length }, (_, i) => (
              <tr key={`empty-${i}`} aria-hidden="true"><th /><td /><td /></tr>
            ))}
          </tbody>
        </table>
      </figure>
    </section>
  );
}

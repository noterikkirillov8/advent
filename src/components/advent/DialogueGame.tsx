"use client";

import { useEffect, useRef, useState } from "react";
import { ADVENT_CONFIG, type AdventContent } from "@/lib/advent";
import { CopyButton, IconArrow, OutLink } from "./bits";

type Game = Extract<AdventContent, { kind: "dialogue-game" }>;

/**
 * Игра «What did you actually say?»: пять ситуаций, три ответа, реакция собеседника и разбор оттенка.
 * Баллов нет. Ничего не сохраняется и никуда не отправляется.
 */
export function DialogueGame({ game }: { game: Game }) {
  const total = game.scenes.length;
  const [step, setStep] = useState(0); // 0..total-1 ситуации, total = итог
  const [choice, setChoice] = useState<number | null>(null);
  const [tried, setTried] = useState<number[]>([]);
  const top = useRef<HTMLDivElement>(null);
  const result = useRef<HTMLDivElement>(null);
  const firstOption = useRef<HTMLButtonElement>(null);
  const moved = useRef(false);
  const retried = useRef(false);

  // После перехода к следующей ситуации возвращаем фокус и прокрутку к ее началу.
  useEffect(() => {
    if (!moved.current) return;
    top.current?.focus({ preventScroll: true });
    top.current?.scrollIntoView({ block: "start" });
  }, [step]);

  // После выбора показываем разбор; после «Try another reply» возвращаем фокус к вариантам.
  useEffect(() => {
    if (choice !== null) result.current?.scrollIntoView({ block: "nearest" });
    else if (retried.current) firstOption.current?.focus();
    retried.current = false;
  }, [choice]);

  const go = (next: number) => {
    moved.current = true;
    setChoice(null);
    setTried([]);
    setStep(next);
  };

  if (step >= total) {
    const all = game.phrases.map((p) => `${p.en} (${p.note})`).join("\n");
    return (
      <div className="adv-game" ref={top} tabIndex={-1}>
        <h3 className="adv-h3">Phrases to take with you</h3>
        <p className="adv-muted">The phrases from the game. They come in handy in emails and on calls.</p>
        <ul className="adv-phrases">
          {game.phrases.map((p) => (
            <li key={p.en}>
              <span className="adv-en">{p.en}</span>
              <span className="adv-muted">{p.note}</span>
            </li>
          ))}
        </ul>
        <div className="adv-actions">
          <CopyButton text={all} label="Copy the phrases" />
          <button type="button" className="adv-btn adv-btn-quiet" onClick={() => go(0)}>Play again</button>
        </div>

        <aside className="adv-invite">
          <p className="adv-invite-text">Enjoyed listening for tone? On LinkedIn, UnifyHub shares ideas for international teams, conversations with HR leaders and materials on English for work.</p>
          <OutLink className="adv-btn adv-btn-wine" href={ADVENT_CONFIG.linkedinFollowUrl}>Follow UnifyHub on LinkedIn</OutLink>
        </aside>
      </div>
    );
  }

  const scene = game.scenes[step];
  const picked = choice === null ? null : scene.options[choice];
  const pick = (index: number) => {
    setChoice(index);
    setTried((list) => (list.includes(index) ? list : [...list, index]));
  };
  const retry = () => {
    retried.current = true;
    setChoice(null);
  };

  return (
    <div className="adv-game" ref={top} tabIndex={-1}>
      {step === 0 && <p className="adv-muted adv-game-intro">{game.intro}</p>}

      <div className="adv-progress" role="img" aria-label={`Situation ${step + 1} of ${total}`}>
        <span className="adv-progress-text">Situation {step + 1} of {total}</span>
        <span className="adv-progress-bar">
          {game.scenes.map((s, i) => <i key={s.title} data-state={i < step ? "done" : i === step ? "now" : "next"} />)}
        </span>
      </div>

      <h3 className="adv-h3">{scene.title}</h3>
      <p>{scene.context}</p>
      <p className="adv-goal"><b>Your goal:</b> {scene.goal}</p>

      {scene.prompt && (
        <figure className="adv-bubble">
          <figcaption>{scene.partner}</figcaption>
          <blockquote>{scene.prompt}</blockquote>
        </figure>
      )}

      <fieldset className="adv-options">
        <legend>{scene.ask}</legend>
        {scene.options.map((option, index) => (
          <button
            key={option.reply}
            ref={index === 0 ? firstOption : undefined}
            type="button"
            className="adv-option"
            aria-pressed={choice === index}
            data-tried={tried.includes(index) && choice !== index ? "" : undefined}
            onClick={() => pick(index)}
          >
            {option.reply}
          </button>
        ))}
      </fieldset>

      <div className="adv-result" ref={result} aria-live="polite">
        {picked && (
          <>
            <p className="adv-tone">{picked.tone}</p>
            <figure className="adv-bubble adv-bubble-reply">
              <figcaption>{scene.partner} might reply</figcaption>
              <blockquote>{picked.reaction}</blockquote>
            </figure>
            <p className="adv-note">{picked.note}</p>
            <div className="adv-actions">
              {tried.length < scene.options.length && (
                <button type="button" className="adv-btn adv-btn-quiet" onClick={retry}>Try another reply</button>
              )}
              <button type="button" className="adv-btn adv-btn-primary" onClick={() => go(step + 1)}>
                {step + 1 < total ? "Next" : "See the phrases"}
                <IconArrow />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

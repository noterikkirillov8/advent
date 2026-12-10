"use client";

import { useEffect, useRef, useState } from "react";
import type { AdventContent } from "@/lib/advent";
import { CopyButton, IconArrow } from "./bits";

type QuizContent = Extract<AdventContent, { kind: "quiz" }>;

/**
 * «The Closer Quiz»: двенадцать вопросов, три ответа, один выбор на вопрос. После ответа видно верный вариант и пояснение.
 * В конце счет, итог и вызов команде (копируется сообщение со ссылкой). Ничего не сохраняется и никуда не отправляется.
 */
export function Quiz({ content, link }: { content: QuizContent; link: string }) {
  const total = content.questions.length;
  const [step, setStep] = useState(0); // 0..total-1 вопросы, total = итог
  const [answers, setAnswers] = useState<number[]>([]);
  const top = useRef<HTMLDivElement>(null);
  const result = useRef<HTMLDivElement>(null);
  const moved = useRef(false);

  useEffect(() => {
    if (!moved.current) return;
    top.current?.focus({ preventScroll: true });
    top.current?.scrollIntoView({ block: "start" });
  }, [step]);

  const chosen = answers[step];
  useEffect(() => {
    if (chosen !== undefined) result.current?.scrollIntoView({ block: "nearest" });
  }, [chosen]);

  const go = (next: number) => {
    moved.current = true;
    if (next === 0) setAnswers([]);
    setStep(next);
  };

  if (step >= total) {
    const score = answers.filter((a, i) => a === content.questions[i].answer).length;
    const res = [...content.results].reverse().find((r) => score >= r.min) ?? content.results[0];
    const challenge = () =>
      `I got ${score}/${total} on the Closer Quiz: office English, December at work and a few questions about an advent calendar for teams. Can you beat it?\n\n${location.origin}${link}`;
    return (
      <div className="adv-game adv-quiz" ref={top} tabIndex={-1}>
        <div className="adv-quiz-score">
          <p className="adv-quiz-num" aria-label={`${score} out of ${total}`}>
            <b>{score}</b>/{total}
          </p>
          <div>
            <h3 className="adv-h3">{res.title}</h3>
            <p>{res.text}</p>
          </div>
        </div>
        <ol className="adv-quiz-review">
          {content.questions.map((q, i) => (
            <li key={q.question} data-mark={answers[i] === q.answer ? "right" : "wrong"}>
              <span className="adv-quiz-review-q">{q.question}</span>
              <span className="adv-muted">{q.options[q.answer]}</span>
            </li>
          ))}
        </ol>
        <div className="adv-actions">
          <CopyButton className="adv-btn adv-btn-primary" label="Challenge your team" done="Copied. Paste it in your team chat" getText={challenge} />
          <button type="button" className="adv-btn adv-btn-quiet" onClick={() => go(0)}>Take it again</button>
        </div>
      </div>
    );
  }

  const q = content.questions[step];
  const answered = chosen !== undefined;
  const pick = (index: number) => {
    if (answered) return;
    setAnswers((list) => {
      const next = [...list];
      next[step] = index;
      return next;
    });
  };

  return (
    <div className="adv-game adv-quiz" ref={top} tabIndex={-1}>
      {content.draft && <p className="adv-cv-draft">{content.draft}</p>}
      {step === 0 && <p className="adv-muted adv-game-intro">{content.intro}</p>}

      <div className="adv-progress" role="img" aria-label={`Question ${step + 1} of ${total}`}>
        <span className="adv-progress-text">Question {step + 1} of {total} · {q.topic}</span>
        <span className="adv-progress-bar">
          {content.questions.map((item, i) => <i key={item.question} data-state={i < step ? "done" : i === step ? "now" : "next"} />)}
        </span>
      </div>

      <fieldset className="adv-options">
        <legend className="adv-quiz-q">{q.question}</legend>
        {q.options.map((option, index) => (
          <button
            key={option}
            type="button"
            className="adv-option"
            aria-pressed={chosen === index}
            aria-disabled={answered && chosen !== index ? true : undefined}
            data-mark={answered ? (index === q.answer ? "right" : chosen === index ? "wrong" : undefined) : undefined}
            onClick={() => pick(index)}
          >
            {option}
            {answered && index === q.answer && <span className="sr-only"> (correct answer)</span>}
          </button>
        ))}
      </fieldset>

      <div className="adv-result" ref={result} aria-live="polite">
        {answered && (
          <>
            <p className="adv-tone">{chosen === q.answer ? "Right" : "Not quite"}</p>
            <p className="adv-note">{q.note}</p>
            <div className="adv-actions">
              <button type="button" className="adv-btn adv-btn-primary" onClick={() => go(step + 1)}>
                {step + 1 < total ? "Next question" : "See your score"}
                <IconArrow />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

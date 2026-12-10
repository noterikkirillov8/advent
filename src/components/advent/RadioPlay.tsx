import { type AdventContent } from "@/lib/advent";
import { IconOut } from "./bits";
import { EpisodeAudio } from "./Episode";
import { FortuneCookies } from "./FortuneCookies";

type Content = Extract<AdventContent, { kind: "radio-play" }>;

/**
 * Радиоспектакль преподавателей: вступление, строка-цитата, аудио, роли и чтецы, несколько реплик из текста,
 * старые слова с объяснением и как послушать с командой. Ничего не запоминает и никуда не отправляет.
 */
export function RadioPlay({ content: c }: { content: Content }) {
  return (
    <div className="adv-traits adv-kit adv-play">
      {c.draft && <p className="adv-cv-draft">{c.draft}</p>}

      <div className="adv-kit-intro">
        {c.intro.map((part) => <p key={part}>{part}</p>)}
      </div>

      <figure className="adv-play-pull">
        <blockquote>“{c.pull.text}”</blockquote>
        <figcaption>{c.pull.who}</figcaption>
      </figure>

      <EpisodeAudio audio={c.audio} note={c.audioNote} label="The radio play" />

      {c.cookies && <FortuneCookies title={c.cookies.title} lead={c.cookies.lead} wishes={c.cookies.wishes} />}

      <section className="adv-play-cast" aria-labelledby="adv-play-cast-title">
        <h3 className="adv-kit-kicker" id="adv-play-cast-title">Five voices</h3>
        <ul>
          {c.cast.map((part) => (
            <li key={part.role}>
              <p className="adv-play-role">{part.role}</p>
              <p className="adv-play-who">{part.who || "A UnifyHub teacher"}</p>
              <p>{part.note}</p>
            </li>
          ))}
        </ul>
      </section>

      <div className="adv-play-text">
        <section aria-labelledby="adv-play-lines-title">
          <h3 className="adv-kit-kicker" id="adv-play-lines-title">From the text</h3>
          {c.lines.map((line) => (
            <p key={line.text} className="adv-play-line"><b>{line.who}</b> {line.text}</p>
          ))}
          <p className="adv-play-source">
            {c.source.title} by {c.source.author}, {c.source.year}.{" "}
            <a href={c.source.url} target="_blank" rel="noopener noreferrer">{c.source.label}<IconOut /></a>
          </p>
        </section>

        <section aria-labelledby="adv-play-words-title">
          <h3 className="adv-kit-kicker" id="adv-play-words-title">Old words, explained</h3>
          <dl className="adv-play-words">
            {c.words.map((w) => (
              <div key={w.word}><dt>{w.word}</dt><dd>{w.meaning}</dd></div>
            ))}
          </dl>
        </section>
      </div>

      <section className="adv-traits-plan" aria-labelledby="adv-play-how-title">
        <h3 className="adv-h4" id="adv-play-how-title">Listening with your team</h3>
        <ol>
          {c.howTo.map((step) => <li key={step}>{step}</li>)}
        </ol>
      </section>
    </div>
  );
}

import { isLink, type AdventContent, type AdventGuest } from "@/lib/advent";
import { CopyButton, IconOut } from "./bits";
import { flakePath } from "./Festive";
import { GuestCover } from "./GuestCover";

type Content = Extract<AdventContent, { kind: "team-kit" }>;

/** Три бледные снежинки в углу карточки с видео. Только оформление. */
function Flakes() {
  return (
    <svg className="adv-kit-flakes" viewBox="0 0 160 120" aria-hidden="true" focusable="false">
      <path d={flakePath(20)} transform="translate(120 32) rotate(12)" />
      <path d={flakePath(11)} transform="translate(70 22) rotate(-8)" />
      <path d={flakePath(8)} transform="translate(142 88)" />
    </svg>
  );
}

/** Красный бант на записке «попробуй», тот же рисунок, что на карточках Ванессы. */
function NoteBow() {
  return (
    <svg className="adv-trait-bow" viewBox="0 0 96 50" aria-hidden="true" focusable="false">
      <path d="M48 30C34 6 8 2 6 18c-2 14 22 18 42 12Z" />
      <path d="M48 30C62 6 88 2 90 18c2 14-22 18-42 12Z" />
      <path d="M45 32 33 50h8l9-15Z" />
      <path d="M51 32l12 18h-8l-9-15Z" />
      <rect className="adv-trait-bow-knot" x="40" y="22" width="16" height="16" rx="5" />
    </svg>
  );
}

const Out = ({ href, children }: { href: string; children: React.ReactNode }) =>
  isLink(href) ? <a href={href} target="_blank" rel="noopener noreferrer">{children}<IconOut /></a> : <>{children}</>;

/**
 * Набор гостя «как сблизить команду»: обложка спикера, короткое видео с субтитрами и записка «попробуй»,
 * почему общий смех сближает и советы гостя по номерам (первый с крупной цитатой, упражнения по шагам).
 * Советы можно скопировать текстом. Ничего не запоминает и никуда не отправляет.
 */
export function TeamKit({ content: c, guest }: { content: Content; guest?: AdventGuest }) {
  const first = guest?.name.split(" ")[0] ?? "our guest";
  return (
    <div className="adv-traits adv-kit">
      {guest && <GuestCover guest={guest} />}
      {c.draft && <p className="adv-cv-draft">{c.draft}</p>}

      <div className="adv-kit-intro">
        {c.intro.map((part, i) => <p key={part} className={i === 0 ? undefined : "adv-picks-lede"}>{part}</p>)}
      </div>

      <section className="adv-kit-film" aria-labelledby="adv-kit-film-title">
        <Flakes />
        <div className="adv-kit-screen">
          <video controls preload="metadata" playsInline poster={c.video.poster} aria-label={`${guest?.name ?? "Our guest"} answers: ${c.video.question}`}>
            <source src={c.video.src} type="video/mp4" />
            <track kind="captions" src={c.video.captions} srcLang="en" label="English" default />
          </video>
          <p className="adv-kit-length">{c.video.length}, with English captions</p>
        </div>
        <div className="adv-kit-film-text">
          <p className="adv-kit-kicker">A minute with {first}</p>
          <h3 className="adv-kit-title" id="adv-kit-film-title">{c.video.question}</h3>
          <p className="adv-trait-pull">“{c.video.quote}”</p>
          <ul className="adv-kit-points">
            {c.video.points.map((point) => <li key={point}>{point}</li>)}
          </ul>
        </div>
        <div className="adv-trait-try adv-kit-try">
          <NoteBow />
          <p className="adv-trait-label">Small thing to try</p>
          <p>{c.video.tryThis}</p>
        </div>
      </section>

      <section className="adv-kit-why" aria-labelledby="adv-kit-why-title">
        <h3 className="adv-kit-kicker" id="adv-kit-why-title">{c.why.title}</h3>
        {c.why.text.map((part) => <p key={part}>{part}</p>)}
        <p className="adv-kit-source">From <Out href={c.why.source.url}>{c.why.source.label}</Out></p>
        <p className="adv-kit-research">
          {c.why.research}{" "}
          {c.why.studies.map((study, i) => (
            <span key={study.url}>{i > 0 && " · "}<Out href={study.url}>{study.label}</Out></span>
          ))}
        </p>
      </section>

      <section className="adv-kit-plan" aria-labelledby="adv-kit-tips-title">
        <h3 className="adv-h3" id="adv-kit-tips-title">{c.tips.title}</h3>
        <p className="adv-muted">{c.tips.lead}</p>
        <ol className="adv-kit-steps">
          {c.tips.items.map((tip, i) => (
            <li key={tip.title}>
              <span className="adv-kit-ball" aria-hidden="true">{i + 1}</span>
              <article className={tip.quote ? "adv-kit-step adv-kit-step-lead" : "adv-kit-step"}>
                <p className="adv-kit-from">{tip.from}</p>
                <h4>{tip.title}</h4>
                {tip.quote && (
                  <figure className="adv-kit-quote">
                    <blockquote>“{tip.quote.text}”</blockquote>
                    <figcaption><Out href={tip.quote.url}>{tip.quote.label}</Out></figcaption>
                  </figure>
                )}
                {tip.text && <p>{tip.text}</p>}
                {tip.points && (
                  <ul>
                    {tip.points.map((point) => <li key={point}>{point}</li>)}
                  </ul>
                )}
                {tip.steps && (
                  <ol>
                    {tip.steps.map((line) => <li key={line}>{line}</li>)}
                  </ol>
                )}
                {tip.note && <p className="adv-kit-note">{tip.note}</p>}
              </article>
            </li>
          ))}
        </ol>
      </section>

      <section className="adv-traits-plan">
        <h3 className="adv-h4">Take the tips with you</h3>
        <pre className="adv-kit-invite">{c.tips.copy}</pre>
        <CopyButton text={c.tips.copy} label="Copy the tips" />
      </section>

      <section className="adv-kit-more" aria-labelledby="adv-kit-more-title">
        <h3 className="adv-kit-kicker" id="adv-kit-more-title">More from {first}{guest ? ` and ${guest.company}` : ""}</h3>
        <ul>
          {c.more.map((item) => (
            <li key={item.url}>
              <Out href={item.url}>{item.label}</Out>
              <span>{item.note}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

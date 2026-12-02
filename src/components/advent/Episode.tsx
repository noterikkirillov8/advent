import { type AdventContent, type AdventGuest } from "@/lib/advent";
import { flakePath } from "./Festive";
import { GuestCover } from "./GuestCover";

type Content = Extract<AdventContent, { kind: "episode" }>;

/** Значок наушников на карточке выпуска. Только оформление. */
function IconHeadphones() {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 15v-3a8 8 0 0 1 16 0v3" />
      <rect x="3" y="14" width="5" height="7" rx="1.6" />
      <rect x="16" y="14" width="5" height="7" rx="1.6" />
    </svg>
  );
}

/** Аудио выпуска, а пока его нет, честная карточка «монтируется». Общая для выпуска гостя и радиоспектакля. */
export function EpisodeAudio({ audio, note, label }: { audio: Content["audio"]; note: string; label: string }) {
  return (
    <section className="adv-ep-audio" aria-label={label}>
      <svg className="adv-ep-flakes" viewBox="0 0 120 80" aria-hidden="true" focusable="false">
        <path d={flakePath(14)} transform="translate(92 26) rotate(10)" />
        <path d={flakePath(8)} transform="translate(56 54) rotate(-12)" />
      </svg>
      <span className="adv-ep-icon"><IconHeadphones /></span>
      <div>
        <p className="adv-kit-kicker">{label}</p>
        {audio ? (
          <>
            <audio controls preload="metadata" src={audio.src} />
            <p className="adv-ep-note">{audio.length}</p>
          </>
        ) : (
          <p className="adv-ep-note">{note}</p>
        )}
      </div>
    </section>
  );
}

/**
 * Выпуск HR Unwritten с гостем: обложка гостя, аудио, темы разговора по порядку и идеи гостя из записи.
 * Ничего не запоминает и никуда не отправляет.
 */
export function Episode({ content: c, guest }: { content: Content; guest?: AdventGuest }) {
  const first = guest?.name.split(" ")[0] ?? "our guest";
  return (
    <div className="adv-traits adv-kit adv-ep">
      {guest && <GuestCover guest={guest} />}
      {c.draft && <p className="adv-cv-draft">{c.draft}</p>}

      <EpisodeAudio audio={c.audio} note={c.audioNote} label={`HR Unwritten with ${first}`} />

      <section className="adv-ep-topics" aria-labelledby="adv-ep-topics-title">
        <h3 className="adv-kit-kicker" id="adv-ep-topics-title">In this conversation</h3>
        <ol>
          {c.topics.map((topic) => <li key={topic}>{topic}</li>)}
        </ol>
      </section>

      {c.ideas && c.ideas.length > 0 && (
        <section className="adv-kit-plan" aria-labelledby="adv-ep-ideas-title">
          <h3 className="adv-h3" id="adv-ep-ideas-title">{c.ideasTitle ?? `Ideas from ${first}`}</h3>
          <ol className="adv-kit-steps">
            {c.ideas.map((idea, i) => (
              <li key={idea.title}>
                <span className="adv-kit-ball" aria-hidden="true">{i + 1}</span>
                <article className="adv-kit-step">
                  <h4>{idea.title}</h4>
                  <p>{idea.text}</p>
                  {idea.quote && <p className="adv-ep-quote">“{idea.quote}” <span>{first}</span></p>}
                </article>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}

import { type AdventContent } from "@/lib/advent";

type Content = Extract<AdventContent, { kind: "gift" }>;

/** Линейные иконки подарков: книга для плейбука, облачко чата для клуба. */
function GiftIcon({ kind }: { kind: "book" | "chat" }) {
  return (
    <svg className="adv-gift2-icon" viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {kind === "book" ? (
        <>
          <path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3Z" />
          <path d="M5 17a3 3 0 0 1 3-3h11M9 8h6M9 11h4" />
        </>
      ) : (
        <>
          <path d="M4 12a8 7 0 1 1 3.6 5.8L4 19l1-3.4A6.6 6.6 0 0 1 4 12Z" />
          <path d="M9 12h.01M12 12h.01M15 12h.01" />
        </>
      )}
    </svg>
  );
}

/**
 * Окно 9, два подарка рядом (ТЗ команды от 11 декабря 2026, экран 2a): плейбук скачивается с сайта, клуб ведет в чат.
 * На телефоне подарки идут друг под другом.
 */
export function Gift({ content: c }: { content: Content }) {
  return (
    <div className="adv-gift2">
      <p className="adv-gift2-lead">{c.lead}</p>
      <div className="adv-gift2-grid">
        {c.gifts.map((g) => (
          <section key={g.title} className={`adv-gift2-card adv-gift2-${g.icon}`} aria-labelledby={`gift-${g.icon}`}>
            <GiftIcon kind={g.icon} />
            <p className="adv-gift2-kicker">{g.kicker}</p>
            <h3 id={`gift-${g.icon}`}>{g.title}</h3>
            <p>{g.text}</p>
            {g.download ? (
              <a className="adv-btn adv-btn-primary" href={g.url} download>{g.cta}</a>
            ) : (
              <a className="adv-btn adv-gift2-dark" href={g.url} target="_blank" rel="noopener noreferrer">{g.cta}</a>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}

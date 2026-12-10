import { type AdventContent } from "@/lib/advent";
import { IconArrow, OutLink } from "./bits";

type Content = Extract<AdventContent, { kind: "gift" }>;

/** Красный бант на карточке подарка. Только оформление. */
function Bow() {
  return (
    <svg className="adv-gift-bow" viewBox="0 0 96 50" aria-hidden="true" focusable="false">
      <path d="M48 30C34 6 8 2 6 18c-2 14 22 18 42 12Z" />
      <path d="M48 30C62 6 88 2 90 18c2 14-22 18-42 12Z" />
      <path d="M45 32 33 50h8l9-15Z" />
      <path d="M51 32l12 18h-8l-9-15Z" />
      <rect className="adv-gift-knot" x="40" y="22" width="16" height="16" rx="5" />
    </svg>
  );
}

/**
 * Окошко-подарок от UnifyHub: приглашение в разговорный клуб English for HR (что там делают, формат, условия подарка)
 * и плейбук English for HR с оглавлением. Ничего не собирает: вступить можно по ссылке на чат клуба.
 */
export function Gift({ content: c }: { content: Content }) {
  return (
    <div className="adv-traits adv-kit adv-gift">
      {c.draft && <p className="adv-cv-draft">{c.draft}</p>}

      <div className="adv-kit-intro">
        {c.intro.map((part) => <p key={part}>{part}</p>)}
      </div>

      <section className="adv-gift-club" aria-labelledby="adv-gift-club-title">
        <Bow />
        <p className="adv-kit-kicker">Gift one</p>
        <h3 className="adv-gift-title" id="adv-gift-club-title">{c.community.title}</h3>
        <p className="adv-gift-offer">{c.community.offer}</p>
        <p className="adv-gift-about">{c.community.about}</p>

        <div className="adv-gift-cols">
          <div>
            <h4 className="adv-gift-sub">What happens there</h4>
            <ul className="adv-gift-list">
              {c.community.what.map((line) => <li key={line}>{line}</li>)}
            </ul>
            <h4 className="adv-gift-sub">Recent topics</h4>
            <ul className="adv-gift-topics">
              {c.community.topics.map((topic) => <li key={topic}>{topic}</li>)}
            </ul>
          </div>
          <dl className="adv-gift-format">
            {c.community.format.map((row) => (
              <div key={row.label}><dt>{row.label}</dt><dd>{row.value}</dd></div>
            ))}
          </dl>
        </div>

        <div className="adv-gift-join">
          <OutLink className="adv-btn adv-btn-milk adv-btn-big" href={c.community.joinUrl}>{c.community.joinLabel}</OutLink>
          <p>{c.community.note}</p>
        </div>
      </section>

      <section className="adv-gift-guide" aria-labelledby="adv-gift-guide-title">
        <p className="adv-kit-kicker">Gift two · {c.guide.kicker}</p>
        <h3 className="adv-gift-title" id="adv-gift-guide-title">{c.guide.title}</h3>
        <p className="adv-picks-lede">{c.guide.lead}</p>
        <ol className="adv-gift-modules">
          {c.guide.modules.map((m) => (
            <li key={m.title}>
              <h4>{m.title}{m.isNew && <span className="adv-gift-new">New</span>}</h4>
              <p>{m.text}</p>
            </li>
          ))}
        </ol>
        {/* Плейбук лежит на этом же сайте (public/advent), поэтому ссылка локальная и сразу скачивает файл. */}
        {c.guide.url.startsWith("/") ? (
          <a className="adv-btn adv-btn-primary adv-btn-big" href={c.guide.url} download>
            <span>{c.guide.label}</span>
            <IconArrow />
          </a>
        ) : (
          <OutLink className="adv-btn adv-btn-primary adv-btn-big" href={c.guide.url} pending="The download link will appear before the window opens">{c.guide.label}</OutLink>
        )}
        <p className="adv-gift-file">{c.guide.note}</p>
      </section>
    </div>
  );
}

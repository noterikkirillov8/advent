import { Wordmark } from "@/components/SiteHeader";
import { Calendar } from "@/components/advent/Calendar";
import { IconArrow, OutLink } from "@/components/advent/bits";
import { Snowfall } from "@/components/advent/Festive";
import { TodayPick } from "@/components/advent/TodayPick";
import { ADVENT_CONFIG as CONFIG, ADVENT_GUESTS, ADVENT_WINDOWS, isLink, windowDate, windowHash } from "@/lib/advent";

/** Как в презентации «Christmas Events»: ключевые слова стоят на красной плашке. Если фразы в тексте нет, текст выводится как есть. */
function highlight(text: string, phrase: string) {
  const i = text.indexOf(phrase);
  if (i < 0) return text;
  return (
    <>
      {text.slice(0, i)}
      <mark className="adv-hl">{phrase}</mark>
      {text.slice(i + phrase.length)}
    </>
  );
}

/** В названии первая «o» золотая, как елочный шар. Если название другое, оно выводится как есть. */
function nameWithGoldO(name: string) {
  const i = name.indexOf("o");
  if (i < 0) return name;
  return (
    <>
      {name.slice(0, i)}
      <i className="adv-h1-o">o</i>
      {name.slice(i + 1)}
    </>
  );
}

/** Наклон полароидов в блоке гостей: у соседних карточек разный, от −1.5 до +1.6 градуса (ТЗ, 5.3). */
const TILTS = [-1.5, 1.2, -0.6, 1.6, -1.1, 0.8, -1.4];

/** Разметка для поисковиков и AI-поиска: организация и само событие (ТЗ, 9.4). */
const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": "https://unifyhub.eu/#org", name: "UnifyHub", url: CONFIG.unifyhubUrl, sameAs: [CONFIG.linkedinFollowUrl, CONFIG.telegramUrl] },
    {
      "@type": "Event",
      name: `${CONFIG.name}: the end-of-year advent calendar for teams`,
      description: "Ten short windows for HR and team leads: games for your last team call, podcasts with Neil Mullarkey, Laughology and People Sorted, and two gifts for January. Free, no sign-up.",
      startDate: "2026-12-14",
      endDate: "2026-12-25",
      eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
      eventStatus: "https://schema.org/EventScheduled",
      isAccessibleForFree: true,
      location: { "@type": "VirtualLocation", url: "https://closer-advent.replit.app/" },
      organizer: { "@id": "https://unifyhub.eu/#org" },
    },
  ],
};

/** Вся страница календаря. openWindow: окно, которое открыть сразу (страница /advent/window/N). */
export function AdventView({ openWindow }: { openWindow?: number }) {
  // Гости по номерам окон; на первом экране три аватара и «and N more».
  const guests = [...ADVENT_GUESTS].sort((a, b) => a.window - b.window);
  const faces = ["Neil Mullarkey", "Stephanie Davies", "Michelle Hartley"].map((n) => guests.find((g) => g.name === n)).filter((g) => g !== undefined);
  const gift = ADVENT_WINDOWS.find((w) => w.content.kind === "gift");

  return (
    <div className="adv-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />
      <a className="adv-skip" href="#calendar">Skip to the calendar</a>

      <header className="adv-header">
        <div className="adv-wrap adv-header-row">
          <a href="#top" className="adv-logo" aria-label="UnifyHub, back to the top">
            <Wordmark />
          </a>
          <nav className="adv-nav" aria-label="Page sections">
            <a href="#calendar">Calendar</a>
            <a href="#guests">Guests</a>
            <a href="#about">About us</a>
          </nav>
        </div>
      </header>

      <main id="main">
        {/* Первый экран (ТЗ, раздел 2): слева название и что внутри, справа карточка «окно дня». Снег только по краям. */}
        <section className="adv-hero" id="top">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="adv-hero-photo" src="/advent/deck/hero-fir.webp" alt="" aria-hidden="true" width={2400} height={1345} fetchPriority="high" />
          <div className="adv-hero-snow" aria-hidden="true"><Snowfall count={60} /></div>
          <div className="adv-wrap adv-hero-grid">
            <div className="adv-hero-text">
              <p className="adv-eyebrow">{CONFIG.season}</p>
              <h1 className="adv-h1">
                <span className="adv-h1-name">{nameWithGoldO(CONFIG.name)}</span>
                <span className="adv-h1-sub">{highlight("An end-of-year advent calendar for teams", "advent calendar")}</span>
              </h1>
              <p className="adv-lead">Find a question for your last team call, a game to play with colleagues, or a podcast for the break.</p>
              <div className="adv-hero-actions">
                <a className="adv-btn adv-btn-primary adv-btn-big" href="#calendar">
                  <span>Pick a window</span>
                  <IconArrow />
                </a>
                <span className="adv-hero-note">All windows are open. Any order, no sign-up.</span>
              </div>
              <a className="adv-hero-faces" href="#guests">
                <span className="adv-hero-avatars" aria-hidden="true">
                  {faces.map((g) => (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img key={g.name} src={g.photo} alt="" width={80} height={80} />
                  ))}
                </span>
                <span>With {faces.map((g) => g.name).join(", ")} <b>and {guests.length - faces.length} more</b></span>
              </a>
              {gift && (
                <p className="adv-hero-also">
                  <a href={windowHash(gift.number)}>Also inside: a free English for HR playbook and two free months of our speaking club →</a>
                </p>
              )}
            </div>
            <TodayPick />
          </div>
        </section>

        {/* Календарь: узкая еловая гирлянда над заголовком, по светлому полю идет серебристый снег */}
        <section className="adv-field" id="calendar" aria-labelledby="calendar-title">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="adv-fir" src="/advent/deck/garland-fir.webp" alt="" aria-hidden="true" width={1600} height={896} loading="lazy" />
          <Snowfall color="#9fb2c9" count={44} />
          <Calendar openWindow={openWindow} />
        </section>

        {/* Гости (ТЗ, раздел 5): полароиды по номерам окон, что гость сделал для Closer, одна деталь и две ссылки. */}
        <section className="adv-section adv-guests" id="guests" aria-labelledby="guests-title">
          <div className="adv-wrap">
            <div className="adv-section-head">
              <h2 className="adv-h2" id="guests-title">Meet our <mark className="adv-hl">guests</mark></h2>
              <p>Seven guests shared something for Closer, from a team game to a conversation about ending the year without forced fun.</p>
            </div>
            <ul className="adv-polaroids">
              {guests.map((g, i) => {
                const w = ADVENT_WINDOWS.find((item) => item.number === g.window);
                const ready = w?.status === "ready";
                return (
                  <li key={g.window} className="adv-polaroid-card">
                    <a className="adv-polaroid" href={windowHash(g.window)} style={{ rotate: `${TILTS[i % TILTS.length]}deg` }} tabIndex={-1} aria-hidden="true">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={g.photo} alt="" width={480} height={480} loading="lazy" />
                      <span>Window {g.window} · {w ? windowDate(w) : ""}</span>
                    </a>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img className="sr-only" src={g.photo} alt={`Portrait of ${g.name}`} width={1} height={1} />
                    <h3>{g.name}</h3>
                    <p className="adv-polaroid-org">{g.company}</p>
                    <p className="adv-polaroid-what">{g.contribution}</p>
                    <p className="adv-polaroid-detail">{g.detail}</p>
                    <p className="adv-polaroid-links">
                      {ready ? <a className="adv-polaroid-main" href={windowHash(g.window)}>{g.cta}</a> : <span className="adv-polaroid-soon">Opens {w ? windowDate(w) : ""}</span>}
                      {isLink(g.linkedin) && <a className="adv-polaroid-li" href={g.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>}
                    </p>
                  </li>
                );
              })}
            </ul>
            <p className="adv-guests-by">Closer was put together by <b>UnifyHub</b> with our guests.</p>
          </div>
        </section>

        {/* Письмо от Ксении (ТЗ, раздел 6) */}
        <section className="adv-section adv-letter" aria-labelledby="note-title">
          <div className="adv-wrap adv-letter-grid">
            <figure className="adv-letter-photo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/advent/ksenia-izotova.jpg" alt="Portrait of Ksenia Izotova" width={800} height={800} loading="lazy" />
              <figcaption>Ksenia, host of HR Unwritten</figcaption>
            </figure>
            <div className="adv-letter-text">
              <p className="adv-letter-kicker">A note from Ksenia</p>
              <h2 id="note-title">Why we made this calendar</h2>
              <p>The last team call of the year can be a lovely moment, but it&apos;s harder to join in when you&apos;re speaking a second language. So we asked people who bring teams together for a living to share one thing each, to make that conversation a little easier.</p>
              <p>For our clients, this is our end-of-year gift. And if we haven&apos;t met yet, we&apos;d be glad to get to know you. Thanks for spending a little of your December with us.</p>
              <p className="adv-sign">Ksenia Izotova</p>
              <p className="adv-letter-role">Co-founder of UnifyHub and host of <a href={CONFIG.podcastUrl} target="_blank" rel="noopener noreferrer">HR Unwritten</a></p>
            </div>
          </div>
        </section>

        {/* Финал UnifyHub (ТЗ, раздел 7): темный праздничный блок, одна главная кнопка. Записи на звонок нет, поэтому кнопка открывает письмо. */}
        <section className="adv-final" id="about" aria-labelledby="about-title">
          <div className="adv-wrap adv-final-grid">
            <div className="adv-final-text">
              <p className="adv-eyebrow">About UnifyHub</p>
              <h2 id="about-title">English for the conversations your team has at work</h2>
              <p>We build training around the work your team already does, from giving feedback and running meetings to presenting ideas. And we take the operations off HR: testing, groups, schedules and progress reports.</p>
              <p className="adv-final-stat"><b>100+</b> teachers, so several teams can start at once</p>
            </div>
            <div className="adv-final-card">
              <h3>Planning English training for 2027?</h3>
              <p>Tell us what your team would like to get better at. We&apos;ll come back with a plan.</p>
              <a className="adv-btn adv-btn-primary adv-btn-big" href={`mailto:${CONFIG.contactEmail}?subject=${encodeURIComponent("Team training in 2027")}`}>
                <span>Email us about team training</span>
                <IconArrow />
              </a>
              <p className="adv-final-links">
                <OutLink className="adv-link" href={CONFIG.unifyhubUrl}>UnifyHub website</OutLink>
                <OutLink className="adv-link" href={CONFIG.podcastUrl}>HR Unwritten podcast</OutLink>
                <OutLink className="adv-link" href={CONFIG.linkedinFollowUrl}>LinkedIn</OutLink>
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="adv-footer">
        <div className="adv-wrap adv-footer-row">
          <div>
            <Wordmark />
            <p>{CONFIG.name}. The end-of-year advent calendar for teams, 14–25 December 2026.</p>
          </div>
          <nav aria-label="Footer">
            <a href="#calendar">Calendar</a>
            <a href="#guests">Guests</a>
            <a href={CONFIG.linkedinFollowUrl} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
            <a href={CONFIG.telegramUrl} target="_blank" rel="noopener noreferrer">Telegram ↗</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}

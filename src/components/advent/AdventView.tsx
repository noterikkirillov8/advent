import { Wordmark } from "@/components/SiteHeader";
import { Calendar } from "@/components/advent/Calendar";
import { IconArrow, OutLink } from "@/components/advent/bits";
import { Snowfall, TearOffCalendar } from "@/components/advent/Festive";
import { ADVENT_CONFIG as CONFIG, ADVENT_GUESTS, ADVENT_WINDOWS, READY_WINDOWS, doorNumber, isLink, windowHash } from "@/lib/advent";

/** Число словом для первых двенадцати, чтобы фраза в тексте читалась по-человечески. */
function inWords(n: number): string {
  return ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"][n] ?? String(n);
}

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

/** Строка фактов внизу первого экрана. Число окошек считается по готовым. */
const FACTS: { icon: "cal" | "gift" | "door" | "user"; title: string; note: string }[] = [
  { icon: "cal", title: CONFIG.season, note: "one window every working day" },
  { icon: "gift", title: `${READY_WINDOWS.length} ${READY_WINDOWS.length === 1 ? "window" : "windows"}`, note: "open now" },
  { icon: "door", title: "Any order", note: "open what you like" },
  { icon: "user", title: "No sign-up", note: "open and play" },
];

function FactIcon({ kind }: { kind: (typeof FACTS)[number]["icon"] }) {
  const paths = {
    cal: <><rect x="5" y="7" width="22" height="20" rx="3" /><path d="M5 13h22M11 4v6M21 4v6" /></>,
    gift: <><rect x="5" y="13" width="22" height="14" rx="2" /><path d="M3 9h26v4H3zM16 9v18M16 9c-2-5-8-5-7-1 1 2 5 1 7 1zM16 9c2-5 8-5 7-1-1 2-5 1-7 1z" /></>,
    door: <><path d="M7 28V5h14v23M4 28h24M21 5l6 3v20" /><circle cx="17" cy="17" r="1.2" /></>,
    user: <><circle cx="16" cy="11" r="5" /><path d="M6 27c1-6 5-8 10-8s9 2 10 8" /></>,
  };
  return <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">{paths[kind]}</svg>;
}

/** Вся страница календаря. openWindow: окошко, которое открыть сразу (страница /advent/window/N). */
export function AdventView({ openWindow }: { openWindow?: number }) {
  const own = ADVENT_WINDOWS.filter((w) => !w.guest);
  const season = CONFIG.season.replace(/^(\w{3})\w*/, "$1");

  return (
    <div className="adv-page">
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
        {/* Первый экран как обложка презентации «Christmas Events»: еловые ветки и золотые шары на темно-зеленом, по ним идет снег.
            Справа от названия отрывной календарь с отсчетом дней до Нового года, внизу строка фактов. */}
        <section className="adv-hero" id="top">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="adv-hero-photo" src="/advent/deck/hero-fir.webp" alt="" width={2400} height={1345} fetchPriority="high" />
          <Snowfall count={70} />
          <div className="adv-wrap adv-hero-grid">
            <div className="adv-hero-text">
              <p className="adv-eyebrow">{CONFIG.season}</p>
              <h1 className="adv-h1">
                <span className="adv-h1-name">{nameWithGoldO(CONFIG.name)}</span>
                <span className="adv-h1-sub">{highlight(CONFIG.tagline, "advent calendar")}</span>
              </h1>
              <p className="adv-lead">Ten windows from 14 to 25 December, one for every working day, with games, conversations and gifts that bring a team closer, from UnifyHub and the guests we invited.</p>
              <div className="adv-hero-actions">
                <a className="adv-btn adv-btn-primary adv-btn-big" href="#calendar">
                  <span>Open the calendar</span>
                  <IconArrow />
                </a>
              </div>
            </div>
            <TearOffCalendar />
          </div>
          <ul className="adv-facts-row" aria-label="In short">
            {FACTS.map((f) => (
              <li key={f.title}>
                <FactIcon kind={f.icon} />
                <p><b>{f.title}</b><span>{f.note}</span></p>
              </li>
            ))}
          </ul>
        </section>

        {/* Календарь: сверху лежит еловая ветка с ягодами, по светлому полю идет серебристый снег */}
        <section className="adv-field" id="calendar" aria-labelledby="calendar-title">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="adv-fir" src="/advent/deck/garland-fir.webp" alt="" width={1600} height={896} loading="lazy" />
          <Snowfall color="#9fb2c9" count={44} />
          <Calendar openWindow={openWindow} />
        </section>

        {/* Гости: марки с фотографиями */}
        <section className="adv-section" id="guests" aria-labelledby="guests-title">
          <div className="adv-wrap">
            <div className="adv-section-head">
              <h2 className="adv-h2" id="guests-title">Who we&apos;re <mark className="adv-hl">making it with</mark></h2>
              <p>{inWords(ADVENT_GUESTS.length)} windows come from guests. Each of them has their own way of bringing people closer: improv, a card game, a 20-minute adventure. UnifyHub is making the other {inWords(own.length).toLowerCase()}. The guests&apos; topics are provisional for now. When a piece is ready, its window opens.</p>
            </div>
            <ul className="adv-experts">
              {ADVENT_GUESTS.map((g) => {
                const w = ADVENT_WINDOWS.find((item) => item.number === g.window);
                const door = w ? doorNumber(w) : null;
                return (
                  <li key={g.window} className="adv-expert">
                    <a className="adv-expert-stamp" href={windowHash(g.window)} aria-label={door ? `Open window ${door}, ${g.name}` : `${g.name}, coming soon`}>
                      <span className="adv-stampframe">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={g.photo} alt="" width={480} height={480} loading="lazy" />
                        <span className="adv-stamp-cap" aria-hidden="true">
                          <span>{door ? `Window ${door}` : "Coming soon"}</span>
                          <span>{season}</span>
                        </span>
                      </span>
                    </a>
                    <h3 className="adv-expert-name">{g.name}</h3>
                    <p className="adv-expert-company">{g.company}</p>
                    <p className="adv-expert-role">{g.role}</p>
                    <p className="adv-expert-about">{g.about}</p>
                    <p className="adv-expert-links">
                      <a className="adv-link" href={windowHash(g.window)}>{w ? w.formatLabel : "Details"}</a>
                      {isLink(g.linkedin) && <OutLink className="adv-link" href={g.linkedin}>LinkedIn</OutLink>}
                      {g.links?.map((l) => <OutLink key={l.url} className="adv-link" href={l.url}>{l.label}</OutLink>)}
                    </p>
                  </li>
                );
              })}
              <li className="adv-expert">
                <a className="adv-expert-stamp" href="#calendar" aria-label="Open the UnifyHub windows">
                  <span className="adv-stampframe">
                    <span className="adv-stamp-own" aria-hidden="true">UH</span>
                    <span className="adv-stamp-cap" aria-hidden="true">
                      <span>{own.filter((w) => w.status === "ready").length} windows</span>
                      <span>{season}</span>
                    </span>
                  </span>
                </a>
                <h3 className="adv-expert-name">UnifyHub</h3>
                <p className="adv-expert-company">Corporate language training</p>
                <p className="adv-expert-role">Games and materials on English for work</p>
                <p className="adv-expert-about">Five windows about what people say to each other at the end of the year: a question, a thank-you, a polite no.</p>
                <p className="adv-expert-links">
                  <a className="adv-link" href="#calendar">Open now</a>
                </p>
              </li>
            </ul>
          </div>
        </section>

        {/* Об организаторе */}
        <section className="adv-section adv-about" id="about" aria-labelledby="about-title">
          <div className="adv-wrap adv-about-grid">
            <h2 className="adv-h2" id="about-title">Why we made <mark className="adv-hl">this calendar</mark></h2>
            <div className="adv-about-text">
              <p>In December, HR teams wrap up the year for the whole company: results, plans, parties. And somewhere in there, they bring everyone together one last time. In international companies, many people get through that last call or party in their second language.</p>
              <p>That&apos;s what this calendar is about: making a team a little closer before the year ends. We invited people who do it for a living, each in their own way: an improviser, a psychologist of laughter, a game master, and HR leaders who look after teams in many countries. Several of them joined us on HR Unwritten, the UnifyHub podcast, so you can hear how it works before you try it with your own team.</p>
              <p>We made {inWords(own.length).toLowerCase()} of the windows at UnifyHub: a game for breaking the ice, two gifts from our HR community and a Christmas tale read by our teachers.</p>
              <p>You can open the calendar over a coffee, in any order, without signing up or keeping to a schedule. For our clients, this is our end-of-year gift. And if we haven&apos;t met yet, we&apos;d be glad to get to know you.</p>
              <p className="adv-sign">The UnifyHub team</p>

              <dl className="adv-about-facts">
                <div>
                  <dt>English for HR</dt>
                  <dd>
                    Our speaking club for HR people who work in English: small groups, a new HR topic every week, native-speaker hosts.
                    <OutLink className="adv-link" href="https://t.me/Unifyhub_English_for_HR">Join the chat in Telegram</OutLink>
                  </dd>
                </div>
                <div>
                  <dt>HR Unwritten</dt>
                  <dd>
                    Our podcast: real conversations with HR leaders about work, people and global teams.
                    <OutLink className="adv-link" href={CONFIG.podcastUrl} pending="the link will appear before launch">Listen to the podcast</OutLink>
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* О компании и кнопка запроса. Формы на странице нет: кнопка открывает письмо на адрес из CONFIG.contactEmail. */}
          <div className="adv-wrap">
            <section className="adv-us" aria-labelledby="us-title">
              <div className="adv-us-text">
                <p className="adv-us-kicker">About us</p>
                <h2 className="adv-h3" id="us-title">UnifyHub teaches English to teams in international companies</h2>
                <p>Our lessons are built around what people do at work: meetings, interviews, emails and presentations. Each programme is put together for the team and the job.</p>
                <ul className="adv-us-facts">
                  <li><b>100+</b><span>teachers who work with an international audience</span></li>
                  <li><b>Our own</b><span>learning platform</span></li>
                  <li><b>Europe and beyond</b><span>clients in Serbia, Cyprus, Armenia, Georgia and the UAE</span></li>
                </ul>
              </div>
              <div className="adv-us-cta">
                <p>Planning English training for your team in 2027?</p>
                {CONFIG.contactEmail ? (
                  <a className="adv-btn adv-btn-primary adv-btn-big" href={`mailto:${CONFIG.contactEmail}?subject=${encodeURIComponent("English training for our team")}`}>
                    <span>Ask about training</span>
                    <IconArrow />
                  </a>
                ) : null}
                <small>Opens an email to {CONFIG.contactEmail}</small>
                <OutLink className="adv-link" href={CONFIG.unifyhubUrl}>UnifyHub website</OutLink>
              </div>
            </section>
          </div>

          <div className="adv-follow">
            <div className="adv-wrap adv-follow-grid">
              <div>
                <h2 className="adv-h2">More on <mark className="adv-hl">LinkedIn</mark></h2>
                <p>That&apos;s where UnifyHub shares ideas for international teams, conversations with HR leaders and materials on English for work.</p>
              </div>
              <div className="adv-follow-actions">
                <OutLink className="adv-btn adv-btn-milk adv-btn-big" href={CONFIG.linkedinFollowUrl}>Follow UnifyHub on LinkedIn</OutLink>
                <OutLink className="adv-link" href={CONFIG.telegramUrl}>UnifyHub on Telegram</OutLink>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="adv-footer">
        <div className="adv-wrap adv-footer-grid">
          <div>
            <Wordmark />
            <p>{CONFIG.name}. {CONFIG.tagline}. {CONFIG.season}.</p>
          </div>
          <nav aria-label="Page sections, footer">
            <a href="#calendar">Calendar</a>
            <a href="#guests">Guests</a>
            <a href="#about">About us</a>
          </nav>
          <div className="adv-footer-links">
            <OutLink className="adv-link" href={CONFIG.linkedinFollowUrl}>UnifyHub on LinkedIn</OutLink>
            <OutLink className="adv-link" href={CONFIG.telegramUrl}>UnifyHub on Telegram</OutLink>
            <OutLink className="adv-link" href={CONFIG.unifyhubUrl}>unifyhub.eu</OutLink>
            <OutLink className="adv-link" href={CONFIG.podcastUrl} pending="soon">HR Unwritten podcast</OutLink>
          </div>
          <div className="adv-footer-contact">
            <p>Get in touch</p>
            {CONFIG.contactEmail ? (
              <a className="adv-link" href={`mailto:${CONFIG.contactEmail}`}>{CONFIG.contactEmail}</a>
            ) : isLink(CONFIG.unifyhubUrl) ? (
              <p className="adv-footer-pending">An email address will appear before launch. Until then, you&apos;ll find our contacts on the UnifyHub website.</p>
            ) : null}
          </div>
        </div>
      </footer>
    </div>
  );
}

import { isLink, type AdventGuest } from "@/lib/advent";
import { IconOut } from "./bits";
import { Snowfall } from "./Festive";

/** Значок LinkedIn: буквы in в скругленном квадрате, одним цветом. */
function IconLinkedIn() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
      <rect x="2" y="2" width="20" height="20" rx="4" fill="currentColor" />
      <path d="M7 10v7M7 7v.01M11 17v-7M11 13.2c0-2 1.3-3.2 2.9-3.2S17 11 17 13v4" stroke="var(--li-ink, #233024)" strokeWidth="2" strokeLinecap="round" fill="none" />
    </svg>
  );
}

/**
 * Обложка гостевого окошка: темно-зеленое поле со снегом, фото в золотом кольце, имя со ссылкой на LinkedIn,
 * роль и компания, био гостя (абзацы через пустую строку) и кнопки на его ссылки.
 */
export function GuestCover({ guest }: { guest: AdventGuest }) {
  const first = guest.name.split(" ")[0];
  return (
    <section className="adv-traits-cover" aria-label={`About ${guest.name}`}>
      <Snowfall count={26} />
      <a className="adv-traits-photo" href={guest.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${guest.name} on LinkedIn`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={guest.photo} alt="" width={160} height={160} />
      </a>
      <div className="adv-traits-speaker">
        <h3 className="adv-traits-name">
          <a href={guest.linkedin} target="_blank" rel="noopener noreferrer">{guest.name}</a>
        </h3>
        <p className="adv-traits-role">
          {guest.role},{" "}
          {isLink(guest.website) ? (
            <a href={guest.website} target="_blank" rel="noopener noreferrer">{guest.company}</a>
          ) : (
            guest.company
          )}
        </p>
        {/* Пока гость не прислал свое био, показываем короткую справку about (факты из его профиля). */}
        {(guest.bio ?? guest.about).split("\n\n").map((part) => <p key={part} className="adv-traits-bio">{part}</p>)}
      </div>
      <div className="adv-traits-links">
        {isLink(guest.linkedin) && (
          <a className="adv-traits-li" href={guest.linkedin} target="_blank" rel="noopener noreferrer">
            <IconLinkedIn />
            <span>Follow {first} on LinkedIn</span>
          </a>
        )}
        {guest.links?.filter((l) => isLink(l.url)).map((l) => (
          <a key={l.url} className="adv-traits-more" href={l.url} target="_blank" rel="noopener noreferrer">
            <span>{l.label}</span>
            <IconOut />
          </a>
        ))}
      </div>
    </section>
  );
}

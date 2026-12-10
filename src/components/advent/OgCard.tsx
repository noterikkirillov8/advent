import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { ADVENT_CONFIG, doorNumber, guestOf, type AdventWindow } from "@/lib/advent";

/**
 * Картинка для превью ссылки (1200×630): LinkedIn, Slack, Teams, Telegram.
 * Фон — еловые ветки с первого экрана календаря (public/advent/og/bg.jpg, сделан из deck/hero-fir.webp),
 * справа на пустом зеленом поле название окошка, гость или UnifyHub и номер дверцы.
 * Шрифт по умолчанию из next/og (Noto Sans): Plex и Playfair в генератор картинок не подключены.
 */

export const OG_SIZE = { width: 1200, height: 630 };

const C = { gold: "#e2c27a", white: "#ffffff", soft: "#c9d6c6", pine: "#233024" };

/** Файл из public/ как data URL: генератор картинок не ходит по сети за своими же файлами. */
async function asDataUrl(publicPath: string): Promise<string | null> {
  try {
    const file = await readFile(join(process.cwd(), "public", publicPath));
    const type = publicPath.endsWith(".png") ? "image/png" : "image/jpeg";
    return `data:${type};base64,${file.toString("base64")}`;
  } catch {
    return null;
  }
}

function titleSize(title: string): number {
  if (title.length > 60) return 46;
  if (title.length > 36) return 54;
  return 64;
}

/** Общий фон и строка «Closer · …» сверху. */
function Frame({ bg, children }: { bg: string | null; children: React.ReactNode }) {
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", backgroundColor: C.pine }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {bg && <img src={bg} width={1200} height={630} alt="" style={{ position: "absolute", left: 0, top: 0 }} />}
      {/* Мягкая темно-зеленая подложка справа: ветки под текстом приглушены, слева остаются как есть. Цвет снят с фона. */}
      <div style={{ position: "absolute", left: 400, top: 0, width: 800, height: 630, display: "flex", backgroundImage: "linear-gradient(90deg, rgba(20,42,34,0) 0%, rgba(20,42,34,0.84) 12%, rgba(20,42,34,0.9) 100%)" }} />
      <div style={{ position: "absolute", left: 470, top: 0, bottom: 0, right: 60, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <div style={{ display: "flex", alignItems: "baseline", fontSize: 26, color: C.soft }}>
          <span style={{ color: C.gold, fontSize: 30, letterSpacing: 1 }}>{ADVENT_CONFIG.name}</span>
          <span style={{ marginLeft: 14 }}>the end-of-year advent calendar for teams</span>
        </div>
        {children}
      </div>
    </div>
  );
}

/** Превью окошка. */
export async function windowCard(w: AdventWindow): Promise<ImageResponse> {
  const bg = await asDataUrl("/advent/og/bg.jpg");
  const guest = guestOf(w);
  const photo = guest ? await asDataUrl(guest.photo) : null;
  const door = doorNumber(w);
  const who = guest ? guest.name : "UnifyHub";
  const sub = guest ? guest.company : w.formatLabel;
  const tag = [door ? `Window ${door}` : "Coming soon", guest ? w.formatLabel : null].filter(Boolean).join(" · ");

  return new ImageResponse(
    (
      <Frame bg={bg}>
        <div style={{ display: "flex", marginTop: 26, fontSize: titleSize(w.title), lineHeight: 1.08, color: C.white, maxWidth: 680 }}>{w.title}</div>
        <div style={{ display: "flex", alignItems: "center", marginTop: 34 }}>
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photo} width={92} height={92} alt="" style={{ borderRadius: 46, border: `4px solid ${C.gold}`, objectFit: "cover" }} />
          ) : (
            <div style={{ width: 92, height: 92, borderRadius: 46, border: `4px solid ${C.gold}`, display: "flex", alignItems: "center", justifyContent: "center", color: C.gold, fontSize: 44 }}>
              {door ?? "·"}
            </div>
          )}
          <div style={{ display: "flex", flexDirection: "column", marginLeft: 22 }}>
            <span style={{ fontSize: 30, color: C.white }}>{who}</span>
            <span style={{ fontSize: 24, color: C.soft, marginTop: 2 }}>{sub}</span>
            <span style={{ fontSize: 22, color: C.gold, marginTop: 6 }}>{tag}</span>
          </div>
        </div>
      </Frame>
    ),
    OG_SIZE,
  );
}

/** Превью всего календаря (/advent). */
export async function calendarCard(): Promise<ImageResponse> {
  const bg = await asDataUrl("/advent/og/bg.jpg");
  return new ImageResponse(
    (
      <Frame bg={bg}>
        <div style={{ display: "flex", marginTop: 26, fontSize: 60, lineHeight: 1.08, color: C.white, maxWidth: 680 }}>Twelve windows that bring a team closer before the year ends</div>
        <div style={{ display: "flex", marginTop: 30, fontSize: 26, color: C.gold }}>Games, conversations and gifts · {ADVENT_CONFIG.season}</div>
      </Frame>
    ),
    OG_SIZE,
  );
}

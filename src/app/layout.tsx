import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans, Playfair_Display } from "next/font/google";
import { SITE_URL } from "@/lib/advent";
import "./base.css";
import "@/styles/advent.css";

// Шрифт как в декабрьской презентации UnifyHub «Christmas Events»: IBM Plex Sans для заголовков и текста.
const sans = IBM_Plex_Sans({ subsets: ["latin", "latin-ext"], weight: ["400", "500", "600", "700"], style: ["normal", "italic"], variable: "--a-font-sans", display: "swap" });
// Название «Closer», номера на дверцах и число дней набраны наклонным Playfair Display, как в выбранном варианте J.
const display = Playfair_Display({ subsets: ["latin"], weight: ["600", "700"], style: ["italic"], variable: "--a-font-display", display: "swap" });

const title = "Closer: the end-of-year advent calendar for teams · UnifyHub";
const description = "Ten windows from 14 to 25 December, with games, conversations and gifts that bring a team closer, from UnifyHub and the guests we invited. Anything that's ready can be opened straight away.";

// metadataBase нужен для превью ссылок: og:image должен быть полным адресом. Адрес сайта задается SITE_URL (см. SITE_URL в lib/advent.ts).
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  openGraph: { title, description, url: "/", siteName: "Closer by UnifyHub", type: "website" },
  twitter: { card: "summary_large_image", title, description },
  // Guests haven't all approved their pages yet: keep the site out of search engines.
  robots: { index: false, follow: false, nocache: true },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#334533" };

/** Адвент живет в своем оформлении и на английском, отдельно от страниц с уроками. */
export default function AdventLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className={`advent ${sans.variable} ${display.variable}`}>{children}</div>
      </body>
    </html>
  );
}

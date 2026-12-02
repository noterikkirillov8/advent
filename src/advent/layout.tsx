import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans, Playfair_Display } from "next/font/google";
import "@/styles/advent.css";

// Шрифт как в декабрьской презентации UnifyHub «Christmas Events»: IBM Plex Sans для заголовков и текста.
const sans = IBM_Plex_Sans({ subsets: ["latin", "latin-ext"], weight: ["400", "500", "600", "700"], style: ["normal", "italic"], variable: "--a-font-sans", display: "swap" });
// Название «Closer», номера на дверцах и число дней набраны наклонным Playfair Display, как в выбранном варианте J.
const display = Playfair_Display({ subsets: ["latin"], weight: ["600", "700"], style: ["italic"], variable: "--a-font-display", display: "swap" });

export const metadata: Metadata = {
  title: "Closer: the end-of-year advent calendar for teams · UnifyHub",
  description: "Twelve windows for December, with games, conversations and gifts that bring a team closer, from UnifyHub and the guests we invited. Anything that's ready can be opened straight away.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#334533" };

/** Адвент живет в своем оформлении и на английском, отдельно от страниц с уроками. */
export default function AdventLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`advent ${sans.variable} ${display.variable}`} lang="en">
      {children}
    </div>
  );
}

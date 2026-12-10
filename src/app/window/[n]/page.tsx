import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdventView } from "@/components/advent/AdventView";
import { ADVENT_CONFIG, ADVENT_WINDOWS, windowBy, windowPath } from "@/lib/advent";

/**
 * Отдельный адрес окошка: /advent/window/N, где N — его number (как в #window-N).
 * Нужен для постов: LinkedIn, Slack, Teams и Telegram показывают превью с названием окошка, гостем и своей картинкой.
 * Сама страница та же, что /advent, только окошко сразу открыто.
 */

type Props = { params: Promise<{ n: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return ADVENT_WINDOWS.map((w) => ({ n: String(w.number) }));
}

function find(n: string) {
  return ADVENT_WINDOWS.find((w) => String(w.number) === n);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const w = find((await params).n);
  if (!w) return {};
  const by = windowBy(w);
  const title = `${w.title}${by && by !== "UnifyHub" ? `, ${by}` : ""} · ${ADVENT_CONFIG.name}`;
  return {
    title,
    description: w.summary,
    alternates: { canonical: windowPath(w.number) },
    openGraph: {
      title,
      description: w.summary,
      url: windowPath(w.number),
      siteName: `${ADVENT_CONFIG.name} by UnifyHub`,
      type: "website",
    },
    twitter: { card: "summary_large_image", title, description: w.summary },
  };
}

export default async function WindowPage({ params }: Props) {
  const w = find((await params).n);
  if (!w) notFound();
  return <AdventView openWindow={w.number} />;
}

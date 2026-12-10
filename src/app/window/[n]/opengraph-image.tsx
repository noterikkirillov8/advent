import { OG_SIZE, windowCard } from "@/components/advent/OgCard";
import { ADVENT_WINDOWS } from "@/lib/advent";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "A window of Closer, the end-of-year advent calendar for teams by UnifyHub";
export const dynamicParams = false;

export function generateStaticParams() {
  return ADVENT_WINDOWS.map((w) => ({ n: String(w.number) }));
}

export default async function Image({ params }: { params: Promise<{ n: string }> }) {
  const { n } = await params;
  const w = ADVENT_WINDOWS.find((item) => String(item.number) === n) ?? ADVENT_WINDOWS[0];
  return windowCard(w);
}

export const dynamic = "force-static";

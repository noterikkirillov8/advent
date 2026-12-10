import { OG_SIZE, calendarCard } from "@/components/advent/OgCard";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Closer, the end-of-year advent calendar for teams by UnifyHub";

export default function Image() {
  return calendarCard();
}

export const dynamic = "force-static";

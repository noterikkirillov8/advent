import type { Metadata } from "next";
import "./base.css";
import AdventLayout, { metadata as advent } from "@/advent/layout";

export { viewport } from "@/advent/layout";

// Same as the UnifyHub site: keep the draft out of search engines (Pages can't send X-Robots-Tag, so it's a meta tag).
export const metadata: Metadata = { ...advent, robots: { index: false, follow: false, nocache: true } };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AdventLayout>{children}</AdventLayout>
      </body>
    </html>
  );
}

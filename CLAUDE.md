# Closer (advent calendar)

Ksenia's "Closer" advent calendar for HR teams: the /advent page of UnifyHub, cut out as its own static site. Source came from her Drive folder (2 Dec 2026, zips closer-advent-1-code + closer-advent-2-video). UnifyHub rules apply (Ksenia owns the content).

- Next.js 15 static export (`output: "export"`, `trailingSlash: true`). `npm run build` writes `out/`; the postbuild script (`scripts/og-png.mjs`) renames the link-preview images to `.png`.
- 10 Dec 2026: Ksenia's version from Drive folder "Closer advent 2026-12-10" applied as is (Erik's call), only adapted to the site root. It brings back the hero facts row and ajar doors that open the window in one click.
- Live since 9 Dec 2026 at https://closer-advent.replit.app (calendar at the root, windows at `/window/N/`, the Telegram game at `/ice/`). Replit app: `@staskirillov/TerrificRoyalblueInverse` (rename failed; the domain is right), a static deployment set up by `.replit`.
- UnifyHub's old `/advent` addresses redirect here (UnifyHub commit 359f77c). The advent code was removed from UnifyHub on 10 Dec; this repo is the only source now.
- The GitHub Pages copy (noterikkirillov8.github.io/advent, 2 Dec version) was switched off on 10 Dec when the code moved here.
- Files are linked as `/advent/...`, so they live in `public/advent/`. `src/components/SiteHeader.tsx` = just the UnifyHub Wordmark; `src/app/base.css` = the bits of UnifyHub's global reset the page needs.
- Deploy: push to main, then in the Replit app's Shell run `git pull`, then Republish (Replit runs `npm ci && npm run build` and serves `out/`). Publishing needs Erik's yes.
- Not agreed with guests yet (her note): Michelle, Neil, Stephanie and Timur haven't seen their pages; Neil's photo is from LinkedIn; Michelle's quotes unverified. Noindex meta is on.

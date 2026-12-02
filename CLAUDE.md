# Closer (advent calendar)

Ksenia's "Closer" advent calendar for HR teams: the /advent page of UnifyHub, cut out as its own static site. Source came from her Drive folder (2 Dec 2026, zips closer-advent-1-code + closer-advent-2-video). UnifyHub rules apply (Ksenia owns the content).

- Next.js 15 static export (`output: "export"`, `basePath: "/advent"`). `npm run build` writes `out/`.
- Live (2 Dec, Erik OKed public repo): GitHub Pages, repo noterikkirillov8/advent, URL https://noterikkirillov8.github.io/advent/ (`.github/workflows/pages.yml` builds on push to main).
- The page code links files as `/advent/...`, so `public/` holds them without an `advent/` folder and the repo must stay named `advent`.
- `src/advent/` = Ksenia's page files unchanged (moved out of `app/` so the routes sit at the basePath root); `src/app/` only re-exports them. `src/components/SiteHeader.tsx` = just the UnifyHub Wordmark.
- Not agreed with guests yet (her note): Michelle, Neil, Stephanie and Timur haven't seen their pages; Neil's photo is from LinkedIn; Michelle's quotes unverified. Noindex meta is on.

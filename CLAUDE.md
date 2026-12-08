# CLAUDE.md — Abdelmoneim Diab portfolio

Read this first, then `docs/design-brief.md` (the owner's full design brief) and `docs/TOOLS-AND-SKILLS.md`.

## Who and what
- Owner: Abdelmoneim Ashraf Diab, graphic designer / motion designer. He writes Arabic (Egyptian dialect) and English; reply in the language he uses.
- Goal: rebuild the portfolio from scratch (Phase 1: static front-end only; Phase 2: admin/CMS later).
- Current state (2026-11-28): Phase 1 front-end in `index.html` + `assets/`; all content in `assets/js/content.js`.
  - Home: teal hero with the cut-out portrait drawn by `assets/js/portrait-gl.js` (WebGL; print-halftone on pointer and during the scroll glide into About; the owner rejected any effect that warps the face), name masthead with italic-serif signature letters, About with info list, clients strip (18 clients, 10 logos in `assets/logos/` as colour + mono), Creative Circle strip (placeholders), footer. Mouse-wheel section snapping on Home.
  - Company pages at `#/client/<id>` (logo FLIP morph from the strip). Work page with giant WORK and a curved carousel. Full-screen menu. EN/AR. Dark mode (device setting + header toggle). Above 1600px everything scales in vw.
  - Added 2026-12-08 (branch `feat/tools-fresh-rig`): a Toolkit section after About (`S.tools`: software and AI, each with what it is for; static, site colours only, after the owner rejected a coloured hero ticker), "Fresh off the timeline" strip after About (`S.fresh`; the six entries are stand-ins until the owner sends new work), the AI-workflow line as the Toolkit intro, and a `#/rig` page with a 3D PC case (`assets/js/rig-3d.js`, Three.js 0.170 loaded from jsDelivr only on that page; specs in `S.rig`, read from the owner's machine; PSU and cooler models unknown, so they are not listed).
  - Added 2026-12-08 (same branch): client Beauty Center Maher & Waleed (logo from the owner's files, 10 YouTube Shorts; the newest four fill `S.fresh`). Projects with a `youtube` id play a muted preview on their card while on screen (YouTube player API, max 4, poster kept on error) and play from the start with sound in the viewer. `S.groups` folds the six MB companies into one strip entry that unfolds a panel. Video xVm4Gc-eh-4 fails in the embedded player and stays a poster.
  - Added 2026-12-08 (same branch): past clients from the owner's Drive: Omouma Bela Qalaq, JAL, Yora, Bany, Glorivia, plus work and logos for Sky Hub El Galala (replaced the wrong Sky City logo and name), Rentex, Kosharista, Lafah w Lazah, Planet of Skills (PSA); logos also for WHWM and ESSEC. Logos are cut out from the owner's files into `assets/logos/` (colour + mono in ink #1C2321). Rules from the owner: GIFs go with the social posts; logo animations get their own "Logo animation" category per client (global category `motion`). Large GIFs stay on Drive (poster + Drive player), never in the repo. Several about lines for these clients were written from their own materials and still need the owner's check.
  - Later on 2026-12-08: WHWM got 24 YouTube videos (22 Shorts under "Videos", 2 horizontal under "Brand films"); ESSEC got 18 more Drive videos. Toolkit is now two compact buttons that open an orbit of flat two-letter tool tiles (`bindKit`); the About lead writes itself once About arrives (time-based, not scrubbed). Contact: phone +20 115 074 1729 (tel link), WhatsApp Business +20 120 803 0992, email abdelmoneimashrafdiab@gmail.com. Optional background music: drop `assets/audio/ambient.mp3` (see the README there); it fades in quietly on the first interaction and has a mute button in the header.
  - Owner workflow: show changes locally first; push/deploy only when the owner says "طبّق".
  - Experience and education come from the owner's LinkedIn (`/in/abdelmoneimdiab`), not the brief. The brief's "B.A. in Media, Mansoura University" and "Head of Graphic Design" are outdated: the correct education is Helwan University (B. Foreign Trade, 2019–2023) and Ain Shams University (Professional Financial Accountant, 2023); the MB title is Graphic Design Specialist.
  - Placeholders still waiting for the owner: Creative Circle people, 8 client logos, roles for 8 clients, per-company deliverables and category stories, services/availability/fun-fact lines.

## Infrastructure (verified 2026-11-22)
- GitHub: `abdelmoeimediab/abdelmoneim-portfolio`, default branch `main`. Pushes to any branch get a Vercel preview; `main` is production.
- Vercel: project `abdelmoneim-portfolio` (`prj_BWpXtKe1fT3wp5YvgHQrKMFfFNP9`), team `team_KtFZhTm3dQ59hFyMXxhMPGqn`, Hobby plan, no custom domain. Preview deployments are behind Vercel SSO protection.
- Vercel env vars (all environments): `SUPABASE_URL`, `SUPABASE_ANON_KEY` (both public values).
- Build: `vercel.json` runs `node build.js`, which copies `index.html` and `assets/` to `dist/`, cache-busts local CSS/JS, and writes the two env vars to `dist/assets/js/supabase-config.js` (ready for Phase 2, not loaded by the page). If the file layout changes or a framework is added, update `build.js` and `vercel.json` together.
- Supabase: project ref `wcbluejcttbocervgwot` (eu-west-1). Schema in `supabase-schema.sql`: tables `portfolio_partners`, `portfolio_projects`, `portfolio_settings`, `portfolio_admins`. RLS: public read; writes only for users listed in `portfolio_admins` (checked by `is_portfolio_admin()`). One admin user exists. On 2026-11-22 the admin signed in through the old page, which seeded 23 projects, 6 partners and 2 settings rows (this proved admin write works). The new front-end does not read these tables.
- Content sync (2026-12-08): Supabase mirrors `content.js`. After every content change run `node tools/sync-supabase.js` (writes `tools/out/supabase-sync.sql`, git-ignored) and apply it with the Supabase MCP `execute_sql` (large inserts go in parts; projects can be sent compactly and built in SQL). It upserts `portfolio_partners` (one row per company, with `order` and absolute logo URLs), `portfolio_projects`, and `portfolio_settings` (`site`, `ui`, `circle`), and deletes rows no longer on the site. On 2026-12-08 the DB was synced: 26 partners, 248 projects, 3 settings; verified equal to content.js. The front-end still reads content.js (Phase 2 will read the tables).
- 2026-12-08: a Supabase platform upgrade (Postgres 17.11 -> 17.12) made the DB and REST answer "password authentication failed" / HTTP 526 for about 4 minutes; it recovered on its own. If that happens again, wait and retry before changing anything.
- Public sign-ups are already disabled (verified 2026-11-27). Optional: enable leaked-password protection.
- Videos: posters are first-frame stills saved locally by `node tools/fetch-posters.js` (Drive thumbnails rate-limit with HTTP 429 when many load at once); playback uses Drive's `/preview` embed.

## First task in every new setup: audit the Vercel <-> Supabase link
Do this before designing anything. Report results; do not change anything destructive.
1. Vercel: project settings, env vars present for production/preview/development, latest production deployment READY, build log shows "Wrote Supabase config from environment variables".
2. Supabase: tables exist with RLS on, policies match `supabase-schema.sql`, run the security advisor, confirm `portfolio_admins` has a row.
3. End to end: open the production URL and confirm no console errors; with the anon key, confirm REST read works and anon write is refused (the Phase 1 page itself does not call Supabase).
4. Check the repo: no secrets committed (only the anon key may appear, and only in build output), `.gitignore` covers `dist/`.
5. Report any drift, then wait for the owner before continuing.

## Rules for working here
- Work on a branch and open a PR; never push straight to `main` unless asked.
- Never print or commit secrets. The Supabase anon key is public by design; the service-role key must never appear anywhere.
- Ask before any destructive database or Vercel action (drop, delete, reset, env var removal).
- Look at what you build: run it locally and screenshot it (Playwright MCP) at 375, 768 and 1440 px before saying it is done.
- Phase 1 has no admin panel, login, or CMS. Keep Supabase wired and ready but unused by the front-end until Phase 2.
- The design brief's non-negotiables win over any default taste: 100% flat, no black background, no neon/glass/gradient text, no boxes around headlines, strict EN/AR separation (Alexandria for Arabic, brand names in `<bdi dir="ltr">`), Lenis + GSAP ScrollTrigger synced through `gsap.ticker`, animations must never get stuck invisible (CSS fallback).
- First design step is to propose 2–3 directions and wait for the owner to choose.

## Open questions for the owner (unanswered when this file was written)
1. Contact details differ between the brief and the old site (email and phone). Which are correct? The brief also mentions `...-pink.vercel.app`, but the current Vercel domain is `abdelmoneim-portfolio-theta.vercel.app`.
2. Project count and years of experience to show on the home screen.
3. `rasas-portfolio-guide-ar.pdf` has not been provided yet.
4. Where do project images/videos live (Behance, Google Drive, local), who writes each case-study line (client, role, visual decision), and how is NDA work shown?
5. Should the brand teal `#00AA83` be the accent colour, or should the directions propose their own palette?

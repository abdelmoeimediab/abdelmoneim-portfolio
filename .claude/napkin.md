# Napkin: Abdelmoneim portfolio

## Mistakes
- Portrait effects that warp, zoom or slice the owner's face (lens zoom, liquid, slices) were rejected: "مبوظ ملامحي".
- Certifications as a vertical list were rejected; he wanted a horizontal strip.
- Arabic "و" glued to an English <bdi> term rendered as "Multimediag" and split the term across lines.

- Dark mode was flattened (no glow/glass) to follow the generic rules; he wanted his glossy teal-glow dark mode back.

## Do instead
- Portrait: halftone / reveal / slight tilt only; never distort the face.
- Lists of credentials or items: a horizontal, draggable card strip.
- Arabic copy: "و <bdi dir="ltr">Term</bdi>" with a space; English terms inside Arabic p/li never wrap (CSS nowrap).
- Show every change locally first; push to GitHub/Vercel only when he says "طبّق".
- Reply in Egyptian Arabic when he writes Arabic.
- Dark mode: keep his glossy version (teal glows, glass header, gradient footer). His own choice beats the generic no-glow rule (style tier 1).
- New Drive work: run the probe (type + size per file), posters via tools/fetch-posters.js, then compress posters to 540px JPEG.
- A two-lane tools ticker at the hero foot with brand-coloured Adobe tiles and dots was rejected: "زحمة، مرقّع، مش احترافي". It broke the stone/ink/teal palette and added a 4th and 5th moving strip.
- Do instead: tools as a static typographic list (name + what it is for) in the site colours, in its own section after About. Keep the hero to name, portrait, tagline and one main action; no extra pills or tickers.

## Mistakes
- 2026-12-08: dark mode turned client logos into flat white silhouettes (mask). Owner: "logos have nothing to do with dark mode".

## Do instead
- Client logos always show their own artwork. In dark mode the logo surfaces (clients strip, MB group panel, company-page logo plate) keep the light stone background so the original colours read.
- GIFs go with a client's social posts; logo animations get their own "Logo animation" category.

## Mistakes
- 2026-12-10: the first-visit loader (teal 9:16 → 4:5 → 16:9 frame) and the ~1.5 s page curtain felt slow: "عايز الدخول سلس أوي وسريع".

## Do instead
- No loading screen: the link opens straight on Home (portrait + name). Keep entrances short (Home portrait ~1.3 s, name ~0.9 s).
- Page curtain stays quick (~0.7 s total: 0.32 s in, 0.38 s out). Don't lengthen page transitions without asking.

## Mistakes
- 2026-12-10: Back swipe on a client page skipped its tabs and left for Home; the company "Back" link always went Home. Owner: "رخمة قوي".
- 2026-12-10: 16:9 previews on phones looked bad: Fresh cards 747px wide on a 375px screen, 16:9 cards shrunk to 161x90 in 2-column grids, YouTube title/share/pause marks over previews.

## Do instead
- Every tab that changes what a page shows is a history step (`#/client/<id>/<tab>`); in-page Back links use `goBack()` (history.back when there is a page before).
- Test phones with the built-in browser's mobile preset (375x812, touch); no plugin needed. Never declare globals named `t`/`e` in test scripts: lenis.min.js uses a global `t` (clamp).
- 16:9 on phones: never wider than the screen, full row in mixed grids, YouTube marks cropped (player 128px taller than the card), reveal after 3.2s on touch.

## Do instead
- Every approved change goes to the Supabase DB AND Vercel, never only one; report both (2026-12-10, owner: مهم جدًا).

## Mistakes
- 2026-12-15: Studio and Experience collapsed to a 0-40px column on ultrawide / 4K: `--pad` (which grows to centre the 2200px column) was used as padding inside a narrower max-width. The earlier QA stopped at 1920.

## Do instead
- A page with its own max-width sets `--pad: var(--gutter)` above 1600px. Check every new page at 2560x1440, 3440x1440 and 3840x2160 in EN and AR, and measure the content width, not only overflow.

## Mistakes
- 2026-12-20: In dark mode a clicked client logo flew to its page doubled (one-colour + colour stacked). Earlier QA looked only at the start and end states.

## Do instead
- Test transitions while they run: click the logo for real and count the logos on every frame, light and dark, desktop and phone.
- Reel covers the owner sends are design work to show on their own, not posters for the videos; videos autoplay with no cover.

## Mistakes
- 2026-12-23: The hologram went through a mannequin, a flat cut-out (a blob with ugly edges) and a 3D copy of his photo. Final decision: an empty hologram with the exact outline of his body, dimensional, nothing of his face until the pointer reveals it.
- 2026-12-23: The first robot morph turned into a generic box that had nothing to do with the 3D rig, stood still, then vanished. The owner: "مش مظبوط".
- 2026-12-23: A phone audit that checked words passed while the name was cut in half ("ABDELM / ONEIM"): GSAP wraps each letter, so check letter positions, and look at the screenshots.

## Do instead
- A morph ends exactly on the real thing (position, size, parts), with no dead beat; review it in slow motion, both ways, interrupted, on phone and desktop.
- Test in a headless browser: the Playwright window is visible on the owner's screen and his mouse changes the result.
- The service worker keeps old CSS / JS on localhost: give the preview a new `?v=` after every change.
- Top and bottom bars are one control: one shown at a time, swapped in the same frame from one spring value (owner, 2026-12-23). The old version had two thresholds (140 / 260px), so both could show or both be gone.
- A measuring script can lie: check it once on a case that must fail (sharp `.extract().stats()` measures the whole picture; synthetic pinch gestures do nothing in headless, use two real touch points).
- A fixed canvas with a set width must not use `inset: 0`: in Arabic, desktop scrollbars pushed it 15px to the left, so the brush missed the cursor. Pin `left: 0` and check with a real scrollbar (headless hides it).
- Full-page screenshots lie here: fixed layers (curtain, bars) land mid-page and pictures over 16384px repeat. Check long pages one screen at a time.
- `multiply` only sees what is inside its own layer: a parent with a transform needs its own background, or the photo keeps its white box.
- In flow layouts reset `inset-inline-*` too, not only `inset`: a desktop side inset pushed the Arabic name 20px off centre on phones.

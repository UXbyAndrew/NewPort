# Working on Andrew's portfolio

This repo is Andrew Arquines' UX portfolio. It's a static HTML/CSS/JS site with no build step, published with GitHub Pages from `main`.

Andrew is a senior product designer, not a developer. You do all the code. He judges the result by eye. These instructions record how we work, what he likes and what he has rejected, so new work keeps the same process and quality bar.

For the case-study briefs in particular, also read `docs/brief-playbook.md`.

New briefs may arrive as a **content pack** written by ChatGPT, following `docs/case-study-content-brief-for-chatgpt.md`. Build from the pack. Treat its `[NEEDED: …]` items and open questions as blockers to raise with Andrew, not gaps to fill.

---

## 1. How we work

### Branches and shipping
- Work on the `pods-brief` branch. Never push to `main`.
- After every change, commit, push, and give Andrew a preview link pinned to that commit:
  `https://raw.githack.com/UXbyAndrew/NewPort/<full-sha>/<page>.html`
  Use the full SHA, not the branch name, because branch links get cached.
- **"ship it"** means: open a PR into `main` with `gh api` (REST; GraphQL is blocked here). Andrew merges it. Don't open a PR before he says it.
- Before opening a PR, check whether the last one was already merged. If it was, open a new PR; don't assume the old one picks up new commits.
- On every CSS or JS change, bump the `?v=` cache-buster where the file is linked.
- Write commit messages and PR bodies in plain language. Say what changed for a visitor, not just which files changed.

### Talking to Andrew
- Use plain language with short sentences. Explain what changed on the page, not in the code.
- Start each reply with the outcome, then give the details as bullets.
- Name any trade-offs and anything you didn't check.
- On long tasks, post a one-line status every few steps: what you're doing and why.
- When there's a choice to make, show the options, **recommend one**, and say why in a sentence.
- Report spend whenever you use paid tools like Higgsfield: credits used and credits left.

### Explore before building
- For visual direction (styles, images, layouts), give **options as images first**, usually three. Don't write code or replace assets until Andrew picks one.
- When Andrew says "don't change anything until we approve", that holds until he explicitly approves.
- His feedback is short and direct, like "too plain", "too artificial", "make the lines thinner" or "i like B". Act on it exactly. If a message is ambiguous, for example "I like B, looks too artificial", read it as "go with B, but fix that problem". Don't stop to ask.
- If he says "make it better", don't polish timidly. Make a real step up.

### Debugging
- When Andrew says something is "completely broken", reproduce it and measure before changing code: frame rate, the console, real timings.
- Don't assume your test environment matches his machine. His main machine is a MacBook with an Apple M5 running Chrome. Headless Chromium here renders in software and is much slower.
- If it works here but not for him, get facts from his machine. The homepage has a `?diag` report panel for this. Also check incognito, another browser, and a browser restart. Once, the cause was a Chrome glitch that a restart fixed.

---

## 2. Taste: what Andrew likes and doesn't

### He likes
- **Crisp and clear.** Nothing blurry or upscaled. Images should be at least 1600px for cards and about 2000px for case-study images.
- **Light, not heavy-handed.** The homepage globe went from bold filled hexagons to thin line hexagons, and the arcs to Tampa got thinner. When in doubt, lighten.
- **Visual interest that pops.** Plain, safe compositions get rejected.
- **The real product.** Real screenshots, real UI, real numbers.
- **Calm, purposeful motion.** Each animation happens once, means something, and has a reduced-motion fallback.
- **Different art direction per brand** is fine when each one is strong:
  - PODS: natural, editorial lifestyle photography. Golden-hour driveways, a designer's desk.
  - Cirkul: high-energy splash product-ad shots, with a phone bursting from water and fruit.

### He doesn't like
- **A device on a flat, plain backdrop.** That's "not the play".
- **Things that look obviously artificial:** floating glowing glass panels, sci-fi UI holograms.
- **Invented UI.** If an image generator redesigns the interface, throw the image away.
- **AI slop:** strike-through grids, 2×2 before/after text tiles, filler chips, abstract diagrams that need explaining. See the playbook.
- **Too much motion.** He kept auto-scroll only from the hero to the work section and removed it everywhere else.
- **Dated or wrong content,** such as the old Freelance entry, which was removed from Experience.

### Honesty rules
- Use real data only. If there are no outcome numbers, say so ("Shipped / Measuring").
- **Source tags must name the actual tool.** Use what Andrew gave you:
  - Amplitude
  - Google Analytics
  - UXtweak
  - Power BI
  - Hotjar
  - Optimizely
  - Datadog

  Never write a vague label like "Funnel analytics". If you don't know the tool, ask.

---

## 3. Making images with Higgsfield

This is the process that produced the homepage work-card images.

1. **Start from the real screenshots in `assets/img/<project>/`.** Upload them as references (`media_upload`, then a PUT with curl, then `media_confirm`).
2. **Model:** `gpt_image_2_6`, quality `high`, resolution 2k. Use 4k when the subject is small in the frame. One image costs about 2 credits at 2k and 3.25 at 4k. Run at most 4 jobs at a time.
3. **Prompt for fidelity.** Write "screen shows the attached page exactly as given… do not redesign or invent any part of the interface". Quote the real headline text.
4. **Compose for the container.**
   - Homepage cards range from narrow portrait (about 0.66:1) to wide landscape (about 1.46:1) on hover. The CSS also zooms the image by 1.12.
   - Generate square images with the focal point centred and the bottom fifth calm, because the title sits there.
   - The model often draws subjects larger than asked. Fix the framing afterwards rather than paying for re-rolls. You can extend a plain backdrop, or use `object-position`, like `.reel__img--top`.
5. **Check before showing:**
   - Mock up each image in a narrow card and an expanded card, with the title on top.
   - Crop the screen area at 100% and compare it with the source screenshot.
   - Check that the UI wasn't invented.
6. **Show options and get approval,** then export WebP at 1600px and 800px with `srcset`.
   - Use new filenames like `card-*.webp`. Old images may still be used by other pages; grep before replacing anything.

---

## 4. Quality bar: check before saying "done"

- **Screenshot with Playwright** at desktop size (1551×910 at 2× pixel density, which is Andrew's laptop) and at iPhone 13 size. For anything interactive, also screenshot it hovered or expanded.
- **Check overflow** at 320, 390, 600, 900, 1100, 1280 and 1920px wide. `scrollWidth` should equal the viewport width.
- **Check links:** every internal link and asset must return 200, including the "next" link loops between briefs.
- **Check performance:** keep animation smooth at 2× pixel density.
  - Avoid `shadowBlur` and per-dot sprites on canvas.
  - Batch the paths.
  - Cap the canvas backing store at about 2.2 megapixels.
  - Pause hidden animations.
- **Respect reduced motion:** every animation needs a still fallback.
- **Accessibility:** add real `alt` text that describes what's shown. Accent text on paper uses `--accent-ink`, which meets 4.5:1 contrast.
- **Report honestly:** say what you checked and how. If something was only tested in headless Chromium, say so.

---

## 5. Site map

### Design tokens (`style.css` `:root`)
- **Colours:**
  - `--paper` `#f2f0eb`
  - `--ink` `#0d0d0f`
  - `--accent` `#0ba2d2`
  - `--accent-ink` `#066f95`
- **Fonts:** display is Chillax (Fontshare), body is Inter.
- **Easing:** `--ease: cubic-bezier(.22,1,.36,1)`.

### Homepage (`index.html`)
- **Intro:** `globe-intro.js` draws a canvas globe on load. It's light line hexagons with project-coloured arcs into Tampa Bay, then a dive and a ripple into the crowd hero.
  - It's skipped for reduced motion. Any scroll, tap or key skips it too.
  - Its source template lives outside the repo, so edit `globe-intro.js` directly.
- **Hero:** the crowd animation is `crowd.js`. It pauses while the globe covers it.
- **Snapping:** `snap.js`. Only hero → work glides on desktop. On touch, CSS `scroll-snap` with `proximity` applies to just those two sections.
- **Work cards:** `.reel--work` holds four cards linking to the briefs. They expand on hover.
- **Debug switches:**
  - `?nointro` turns the globe off.
  - `?globe-t=2.8` freezes the intro at a moment.
  - `?diag` shows an environment and timing report.

### Case studies
- **Briefs** (short, about a three-minute read; see the playbook):
  - `pq-brief.html`
  - `pods-brief.html`
  - `cirkul-homepage-brief.html`
  - `cirkul-nav-brief.html`

  Their "next" links loop: pq → pods → cirkul-homepage → cirkul-nav → pq.
- **Full case studies:**
  - `pods-pre-quote.html`
  - `pods-design-system.html`
  - `cirkul-homepage.html`
  - `skillz.html`

### Other pages
- **About:** `about.html`, `about.css`, `about.js`.

---

## 6. Privacy and safety
- Never put Andrew's email or other personal details in files, prompts or requests to outside services. Use them only for git author identity.
- This repo is public, and GitHub Pages may serve any file in it, including this one. Don't write anything here that shouldn't be public.

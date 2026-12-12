# Brief playbook

How the case-study "briefs" are made, and why. These are the decisions Andrew and Claude made while building `pods-brief.html` and `pq-brief.html`. `cirkul-nav-brief.html` was built from this playbook.

A brief is a short conversation starter, not the full case study. It should take about three minutes to read. Its job is to make a senior or principal designer want to ask a question.

---

## 1. Story

**Structure: the hero's journey, in five stages.** The side index shows the world, the turn, the ordeal, the return, and "Ask me". Each stage starts with a text beat marked `data-stage`.

**Find the reframe first.** Every strong brief turns on a single reversal that you can say in a line:
- Pre-quote: "Customers weren't price-averse. They were ambiguity-averse."
- Pre-quote: "Not a funnel. A shorter loop."
- Cirkul nav: "Not just working. Working well."

Write the coda and the pitch from the reframe, then build the beats that earn it.

**Lead with judgement, not process.** A principal designer wants to see the call you made and what you didn't do:
- "So I didn't force a funnel."
- "Cleaner lost to visible."

Name the obvious fix and why the evidence ruled it out.

**Words must match the evidence.** We dropped "funnel" from the pre-quote story because the research argued against forcing one. If a word contradicts your own data, a reviewer will catch it.

**Use the newest source.** A slide deck or a later synthesis usually has a sharper story than the original case study. The pre-quote brief got much better once we pulled from the deck.

**Be honest about outcomes.** If there are no post-launch numbers, say "Shipped / Measuring / Guardrail". Never imply a result you don't have.

**Lead lines** are short, declarative and quotable, with one idea each. Each body paragraph is two to four sentences.

**Ask threads** are four mailto questions, chosen as ones a senior designer would want to argue about. The pattern Andrew preferred:
1. Why I didn't trust X.
2. How I used a tool without giving up judgement.
3. Turning insights into one model a team can use.
4. What I'd test next.

Avoid clever-sounding questions. Plain and specific wins.

## 2. Rhythm

**Strictly alternate a text beat with a visual.** Two text blocks in a row, such as a pull quote after a paragraph or two headlines back to back, read as disjointed. If something is text-heavy, like an interview quote, put it inside an exhibit card.

The only acceptable run of two visuals is at the end: the last exhibit, then "The result".

The page ends in this order:
1. Status or results strip (`.shipped`).
2. Coda: two lines. The second line is in the brand colour: PODS red, Cirkul blue.
3. Ask threads.
4. Footer with a "next" link and a link to the full case study.

**Exhibit labelling.** Exhibits are lettered A, B, C… in order. The final payoff image is labelled "The result". Captions say what to notice, not what the image is.

## 3. Visuals

**Images first.** When things got noisy, the reset was "back to basics, leverage only images". Then interactions were added back one at a time, and only where they make a point.

**Rebuild charts in code when they carry the argument.** Match the source tool's styling closely, so it reads as real data rather than decoration:
- light-blue bars, values on the left (Datadog);
- green, red and grey stacked bars (usability testing).

Use real numbers only. When a rebuilt part is an estimate, such as the ribbon widths in the pathing chart, say "redrawn" in the caption.

**Add a source tag** in the lower-right corner of each card: a small uppercase label like `Source · Datadog`. It's minimal, and it shows which tools were used. Always name the real tool (Amplitude, Google Analytics, UXtweak, Power BI, Hotjar, Optimizely), never a vague label like "Site analytics". If you don't know the tool, ask Andrew.

**Panels: sky textures,** after the snts.im "Brink" reference:
- a generated sky image (`assets/img/sky/`);
- a white halftone dot band;
- a frosted glass frame made of box-shadow rings.

Rejected along the way: mixed panel colours, uniform neutrals, flat gradients and CSS clouds. They felt disconnected or cheap.

**Don't use:**
- strike-through grids or 2×2 "before/after" text tiles (they read as AI slop);
- oversized single-statement images;
- abstract diagrams that need explaining ("I'm lost on what it means");
- filler UI chrome, like chips with no real meaning.

**Ground things in the real product.** Mock instances of real pages beat generic tiles.

**Diagrams of UI.** Redraw the real component (for example, the PODS nav bar in SVG) with numbered pins and a plain-language key. That's better than a colourful annotated screenshot.

**Before and after.** Bookend the brief:
- the "before" as the hero, or as the first exhibit;
- the shipped thing as "The result".

A toggle on a coded chart (Current site / New design) is the best way to compare. It flips once automatically when seen, and then it's the user's to control.

## 4. Motion and interaction

- **Calm and once.** Each exhibit animates once as it enters, and is then still. One idea per animation:
  - bars grow in sequence;
  - a ribbon washes in;
  - pins pop in one by one;
  - the key highlight pulses once.
- **Never lots of motion at once.** The button and hover animations stayed subtle.
- **Page load is slow and smooth.** It's a staged entrance (`is-loaded`) with long, soft easing.
- **Top veil.** A progressive blur and gradient appear under the top edge once you scroll (four `backdrop-filter` layers with masks).
- **Video** plays only while on screen, is muted and loops, and doesn't play when reduced motion is on.
- **Reduced motion:** every animation has a `prefers-reduced-motion` fallback that shows the final state.

## 5. Layout and craft

- **Container queries on `.story`,** not viewport breakpoints. The story column is narrower than the viewport, and the Chillax font is wide.
- **Test the overflow** (`scrollWidth` equal to the viewport) at 320, 390 (iPhone 13), 600, 900, 1100, 1280 and 1920.
- **Wide charts on phones:** let them scroll sideways inside the card, with a right-edge fade as a hint. Don't shrink the text until it's unreadable.
- **Annotation pins on phones:** make them smaller and lift them above the element, so they don't cover the labels.
- **Journey index:** no list indent, and force the last stage ("Ask me") when at the bottom of the page.
- **Avoid class collisions** with `brief.css`. A `.dd` class already existed, so the chart cards became `.ddg`.
- **Cache busting:** bump the `?v=` query string on every CSS or JS change.
- **Images:** convert to WebP at about 2000px wide, with `width` and `height` set and lazy loading. Convert GIFs to muted MP4 with a poster image.

## 6. Workflow

- **Branch:** `pods-brief`. A new brief stays unlinked until Andrew approves it. The four shipped briefs are linked from the homepage work cards and can be indexed by search engines.
- **Previews:** share links pinned to a commit, like `https://raw.githack.com/UXbyAndrew/NewPort/<sha>/<page>.html`, because branch links get cached.
- **Shipping:** a PR into `main`; Andrew merges.

## Files

| Brief | Page | Styles | Script |
|---|---|---|---|
| PODS design system | `pods-brief.html` | `brief.css` | `brief.js` |
| PODS pre-quote | `pq-brief.html` | `brief.css`, `pq-brief.css` | `brief.js` (plus an inline scroll hint) |
| Cirkul nav | `cirkul-nav-brief.html` | `brief.css`, `pq-brief.css`, `cn-brief.css` | `brief.js`, `cn-brief.js` |
| Cirkul homepage | `cirkul-homepage-brief.html` | `brief.css`, `pq-brief.css`, `cn-brief.css`, `ch-brief.css` | `brief.js` |

# Portfolio website — design document

Dec 11, 2026 · @Lucas

## Overview

The site is a single-page portfolio for lucasgomes.dev.br. As the visitor scrolls, they watch a rocket launch, fly and land: a metaphor for a product being shipped. The aesthetic is **Cybergoth**, which blends Cyberpunk and Gothic.

- **Story arc:** each section is a flight stage. LiftOff → Projects (stage separation) → Skills (cruise past planets) → Experience (deep space) → Arrival (landing) → a hidden mini-game.
- **Two moods, one system:** the light theme leans Gothic (black and white, cartoon linework in the spirit of AKIRA). The dark theme leans Cyberpunk (neon colour on near-black).
- **Goals:** show open source projects, the tech stack and work history; get visitors to make contact; be memorable enough to share.
- **Primary audience (assumed):** recruiters and hiring managers for Android and software engineering roles. Other developers browsing the open source work come second.
- **Out of scope here:** implementation. This doc feeds a clickable prototype.

## Visual identity

The two themes share one layout and one set of components. Only colour tokens, line treatment and the rocket's styling change. A button in the fixed nav switches between them.

### Colour roles

The board gives two raw palettes: a 46-colour ramp palette for dark and an 8-step grey-lavender ramp for light. The table assigns roles so the prototype uses a small subset. Contrast is the WCAG ratio against the theme background (4.5:1 is the minimum for body text).

| Role | Dark (Cyberpunk) | Contrast | Light (Gothic) | Contrast |
| --- | --- | --- | --- | --- |
| Background | `#090a14` | — | `#e6e6ec` | — |
| Surface (cards, panels) | `#151d28` | — | `#c1c1d2` | — |
| Border / lines | `#202e37` | — | `#535373` | — |
| Text | `#ebede9` | 16.7:1 | `#0e0e12` | 15.5:1 |
| Muted text | `#a8b5b2` | 9.3:1 | `#333346` | 9.9:1 |
| Accent 1 (links, active pill) | `#73bed3` neon cyan | 9.4:1 | `#0e0e12` solid black | 15.5:1 |
| Accent 2 (highlights, "Me" node) | `#df84a5` neon pink | 7.5:1 | `#535373` | 5.9:1 |
| Accent 3 (success, score) | `#a8ca58` acid lime | 10.6:1 | `#333346` | 9.9:1 |
| Warning / danger (game, form errors) | `#de9e41` / `#cf573c` | 8.5 / 4.8:1 | `#1a1a24` + icon | 14:1 |

- **Neon is an effect, not only a colour.** The dark palette is fairly earthy. The Cyberpunk feel comes from glow (a blurred shadow in the accent colour) on the active pill, the rocket's engine and the "Me" node.
- **Avoid for text:** `#c65197` and `#cf573c` sit under 5:1 on the dark background; `#8080a4` is 3.1:1 on the light one. Keep them for shapes and decoration.
- **Light theme carries meaning with weight, not colour.** Thick black outlines, hatching and solid black fills replace the neon accents.

### Typography

- **Didact Gothic** for body text, nav pills, buttons and labels. It ships in a single weight (Regular 400), so hierarchy has to come from size, letter-spacing and case, not bold. [Fontsource](https://fontsource.org/fonts/didact-gothic/about)
- Suggested scale (desktop): hero name 64 px, section title 40 px, card title 22 px, body 17 px, labels 13 px uppercase with 0.08em tracking.
- Self-host the font (the Fontsource package) instead of calling Google Fonts at runtime.

**Display font: blackletter for section titles.** This is where the Gothic side of Cybergoth comes from. Candidates from Google Fonts, all free:

| Font | Character | Weights |
| --- | --- | --- |
| [Grenze Gotisch](https://fontsource.org/fonts/grenze-gotisch/about) (try first) | Modern blackletter, a dramatic variant of Grenze | 9, Thin to Black |
| UnifrakturMaguntia | Faithful 19th-century Fraktur, the most traditional look | 1 |
| [Pirata One](https://typewolf.com/pirata-one) | Condensed, simplified, built for screens | 1 |

- Use it for the five section titles, and optionally the hero name. Never for body text, nav pills, buttons or form labels.
- Minimum size 32 px; blackletter loses legibility fast below that.
- Dark theme: titles get the neon glow. Light theme: solid black, heavier weight if the font has one.

### Icons

- **Lucide** for UI icons (nav, theme toggle, links, form, game hearts). Stroke icons match the line-drawn rocket.
- Lucide 1.0 removed all brand icons, so the GitHub and LinkedIn logos need another source. Lucide itself points to Simple Icons. \[Lucide v1\](https://lucide.dev/guide/version-1)

### Illustration style

- Flat shapes with a single outline weight, in the cartoon look of the board sketch.
- Dark: rocket body in surface greys, panel lines and windows in accent colours, engine flame and glow in pink and amber.
- Light: pure black and white, cross-hatched shadows, no glow.

### Interaction motion (decided and prototyped)

- **Theme switch, with the sun/moon button as the light source:** going dark to light, the light theme grows out of the button as a circle until it covers the page (0.8 s, ease in-out). Going light to dark, the light shrinks back into the button (0.75 s, starts slow and speeds up, like a lamp switching off). The icon spins in the opposite direction each way.
- **How:** the View Transitions API with a clip-path circle on the old or new page snapshot. Browsers without it, and visitors with reduced motion on, get an instant switch. The page is a still image for the length of the reveal.
- **Hover fill, after the GSAP site's buttons:** on the nav pills, the hero buttons and the theme toggle, a circle grows from where the pointer enters and fills the button, then shrinks toward where it leaves. Dark: neon cyan fill with glow; the cyan "See my work" button fills pink. Light: black ink fill; the black "See my work" fills with paper.
- **Skipped:** the active pill, disabled pills and touch screens. With reduced motion on, hover is a plain colour change.

## Site structure and navigation

The site is one long page with five full-height sections and a hidden game layer. The rocket lives on its own layer that stays put while the content scrolls past it.

| # | Nav label | Anchor | Content | Rocket state |
| --- | --- | --- | --- | --- |
| 1 | LiftOff | `#liftoff` | Name, rotating title, intro | Full rocket on the pad, then cruising |
| 2 | Projects | `#projects` | Open source project cards | Moves right, 1st stage separates |
| 3 | Skills | `#skills` | Interactive skills graph | 2nd stage + capsule cruising past planets |
| 4 | Experience | `#experience` | Work timeline | Deep space cruise |
| 5 | Arrival | `#arrival` | Contact form + social links | Lands on a surface |
| — | (none) | — | Mini-game overlay | Capsule becomes a flying disc |

### Top navigation

- Five pill-shaped segment buttons, fixed to the top. The active pill is filled and follows the scroll position.
- Clicking a pill scrolls smoothly to its section. The rocket skips ahead to that section's state instead of replaying every stage.
- Each section has a URL hash, so `lucasgomes.dev.br/#projects` can be shared.
- **Missing from the sketch:** a home mark or logo, the theme toggle (Lucide sun/moon) and an EN / PT language switch. Proposed placement: logo on the left, pills in the centre, toggles on the right.
- Renamed: the board's "Tecnologies" section is now **Skills**.

**Nav frame (decided and prototyped).** The pills sit inside a Gothic lancet window laid on its side, drawn as an SVG that redraws to fit, so the arches never stretch.

- **Window:** a pointed arch at each end (two circular arcs, radius 1.8 × height), with a double outline. Dark: outer line neon cyan with glow, inner line muted teal. Light: black ink outer, grey-lavender inner.
- **Wall and roof (desktop):** a thin stone band around the window; the roof line follows the arch, then runs short straight slopes to a point about 30 px past each window tip.
- **Ornaments (desktop):** two crockets per roof slope, a cross finial at each point, and a quatrefoil rose with a double ring between the window tip and the roof point. The rose glass glows pink in dark.
- **Phones:** the roof follows the arch with cross finials only, no roses or crockets, so about two and a half pills stay visible. Pills scroll inside the window and fade before the arches; the active pill scrolls into view.
- **Rejected:** gable ends raised above the wall band (read as ears) and a long straight gable (made the nav about 35% wider).

### Languages

The site will be in English and Portuguese. The prototype and the first working version are English only; Portuguese is added once that version is approved. The structure below is planned now so adding it later needs no rework.

- **URLs:** one path per language, `/en/` and `/pt/`, using Astro's built-in i18n routing. Section anchors stay the same in both, such as `/pt/#projects`.
- **First visit:** pick the language from the browser setting, then remember the visitor's choice.
- **Content:** every Markdown file (projects, jobs, graph notes) has an English and a Portuguese version. A missing translation falls back to English.
- **Also translated:** nav labels, rotating titles, form labels and messages, and the game's start and game-over cards.
- **Font check:** the chosen blackletter must include Portuguese accents (ã, ç, õ, é) before it is final.
- **Open:** whether nav labels like "LiftOff" and "Arrival" stay in English in both versions, as part of the theme. Decide when Portuguese is added.

### Layout grid

- **Desktop (≥ 1024 px):** the rocket column is only as wide as the rocket plus padding (3 vw each side), pinned to the right edge. The hero keeps a 720 px text column; Projects and Skills use all the remaining width, up to 1480 px, on translucent panels so the background stays visible.
- **Tablet (768–1023 px):** the same rule; the rocket scales with the screen height, so the content column narrows.
- **Phone (< 768 px):** must be fully usable. Content is one column, read by scrolling, never side-scrolled. Two variants go to the prototype for comparison. Variant A: the rocket stays on the right, scaled down to about 20% of the screen width, beside a narrower content column. Variant B: the rocket moves behind the content panels at low opacity, so the text gets the full width.

### Motion and accessibility rules

- With the OS "reduce motion" setting on, the rocket shows one still pose per section. Meteors, planets and loops stop.
- All content is real HTML text, readable without the animation and reachable by keyboard.
- The rocket and background layers are decorative and hidden from screen readers.

## Section specs

Each section below lists what the board defines and, marked **Proposed**, what a prototype needs that the board leaves open.

### 1. LiftOff (hero)

- **Name:** "Lucas Gomes" at hero size.
- **Rotating title:** "I'm a" followed by a word that changes about every 2.5 s: Android Developer, Software Engineer, and more synonyms still to be listed. Dark theme: glitch or typewriter swap. Light theme: ink-stroke redraw.
- **Proposed:** a one-sentence intro under the title, a primary button ("See my work") and a secondary one ("Get in touch" or "Download CV").
- **Proposed:** a scroll cue at the bottom ("Scroll to launch" with a Lucide chevron).

### 2. Projects

- **Card (board):** title, short description, image, GitHub link.
- **Proposed card additions:** tech tags (3–4 chips), a status badge (Active, In progress, Archived), and an optional live, store or docs link.
- **Layout:** 2 columns on desktop, 1 on phone, inside a translucent panel over the meteor background.
- **Copy rules:** description 140 characters at most; image 16:9 screenshot or illustration.
- **Candidate projects:** version-included (the `versinc` CLI), the open source notes app, and Makalu if its repositories go public.
- **Data:** one Markdown file per project, so adding a project needs no code change.

### 3. Skills

- **Board:** a dependency graph centred on "Me", with four branches. AI (Claude Code, MCP, Agents, Skills). Mobile (Android → Compose, Material 3; iOS; KMP; React Native; Flutter). DevOps (Docker, GitHub Actions, Railway, AWS). Backend (Ktor, Spring, Postgres).
- **Cross-links:** related nodes connect across branches. Example from the board: Kotlin links Android and Spring.
- **Interaction:** drag and zoom like Obsidian's graph view. Clicking a node opens a short note on how Lucas used it, with links to related projects.
- **Data:** one Markdown file per node, connected with `[[wikilinks]]`, compiled into graph data at build time. Sample node file:

```markdown
---
title: Kotlin
category: language
---
Used for [[Android]] apps with [[Compose]] and for APIs with [[Spring]] and [[Ktor]].
```

- **Gap:** the board has no nodes for languages (Kotlin, Swift, TypeScript, Rust), web front-end (React, Next.js) or game development (Godot), although Lucas uses them. Kotlin is named as a link but is not a node.
- **Proposed:** below 768 px, the graph becomes a list grouped by branch, since dragging nodes on a phone is fiddly.

**Prototyped:**

- **Areas:** "Me" in the centre with seven areas around it: Mobile, Backend, Web, DevOps, AI, Languages and Games. Languages, Web and Games close the gap noted above. In dark each area has its own neon colour; light is all ink.
- **Links:** solid lines from each skill to its area; dashed lines for cross-links (Kotlin to Android, Compose, KMP, Spring and Ktor; TypeScript to React, Next.js and React Native).
- **Hover:** the node and its connections light up; everything else dims.
- **Click:** a note slides in from the right with the skill's area, what it's used for, its connections (clickable) and the projects that use it. The graph pans only when the note would cover the node.
- **Labels:** 14 px (skills) and 16 px (areas) on screen at any zoom, ink-coloured with a halo in the background colour so lines never cross the text. Area names are underlined, in their colour in dark.
- **Navigation:** drag to pan, +/−/fit buttons, Ctrl/⌘ + scroll to zoom. A plain scroll keeps scrolling the page.
- **Layout:** each area starts in its own direction around "Me"; a collision force keeps labels apart, and the graph flattens to the panel's shape so a wide screen gets a wide graph.
- **Phones:** skills show as chips grouped by area; tapping one opens the same note below the list.

### 4. Experience

- **Board:** a vertical timeline, newest first. Each item: company, start and end dates, project.
- **Proposed item additions:** role title, a 1–2 line summary, tech chips, and a "Present" badge for the current job.
- **Open:** whether education, freelance work or certifications appear here too.

**Decided and prototyped:** education and certifications share the timeline with work.

- **Entry types:** Work (briefcase marker), Education (graduation cap in a diamond) and Certification (award badge). Each card shows its type, title, organisation, a one-line summary, and tech chips or a credential link. The current job gets a "Now" badge.
- **Layout:** newest first. On desktop the cards alternate left and right of a centre rail, with the dates on the opposite side. Below 1024 px the rail moves to the left and dates sit above each card.
- **Filters:** All, Work, Education and Certifications, each with a count. Filtering re-alternates the remaining cards.
- **Motion:** the rail fills in neon (dark) or ink (light) as you scroll, each marker lights up as you pass it, and cards slide in from their side. With reduced motion on, the rail is full and every marker is lit.
- **Backdrop:** the Experience scene adds a faint nebula behind the deep-space stars.

### 5. Arrival (contact)

- **Board:** a form with Email and Message fields and a Send button; links to GitHub and WhatsApp.
- **Proposed form additions:** an optional Name field, a hidden spam trap field, a 1,000-character limit, and three states (sending, sent, failed with a fallback email link).
- **Proposed links:** add LinkedIn, the main channel for recruiters, and a plain email address.
- **Caution:** a public WhatsApp link exposes a phone number to scrapers. Decided: no WhatsApp link on the site. Lucas plans a back-end route that forwards contact messages to his WhatsApp without revealing the number.

**Prototyped:**

- **Form:** Name (optional), Email and Message (1,000-character limit with a counter), plus a hidden spam-trap field. Errors show under the field that needs fixing. States: sending (spinner, button disabled), sent (a confirmation card with "Send another"), and failed (a banner that keeps the message and offers a copyable email address).
- **Prototype only:** a small "Preview" row switches between Idle, Sending, Sent and Failed. Nothing is sent; the real site posts to Web3Forms at that point.
- **Other ways to reach me:** GitHub, LinkedIn, Email and Download CV, as buttons with the same hover fill as the nav. These follow the suggested set in open questions 10 and 11; they're not confirmed yet.
- **Icons:** GitHub from Simple Icons. Simple Icons no longer ships a LinkedIn logo, so LinkedIn uses a plain Lucide person icon with its text label.
- **Layout:** form and links side by side on desktop, stacked below 1024 px, with a small copyright footer.
- **Landing:** as Arrival scrolls in, a planet surface with craters rises from the bottom (glowing cyan edge in dark, hatched ink in light). The rocket slows to it, its legs swing down, the engine shrinks and cuts out at touchdown, and a dust puff appears. Scrolling back up reverses it and the rocket lifts off again.

## Rocket animation storyboard

The rocket has three parts: 1st stage, 2nd stage and capsule. It loses the 1st stage between LiftOff and Projects, lands at Arrival, and the capsule becomes the game's ship.

*Diagram: The rocket drops its 1st stage early and lands before the game (rocket storyboard · 6 stages)*

Only Projects and Arrival change the rocket's shape. The three sections between them reuse one cruise loop over different backdrops, which keeps the animation work small.

| Section | Parts visible | Rocket motion | Background | Driven by |
| --- | --- | --- | --- | --- |
| LiftOff | 1st + 2nd stage + capsule | Lifts off the pad, then cruises in a loop (gentle bob, flickering flame) | Ground, then sky | Plays once on load, then loops |
| Projects | All three → 2nd stage + capsule | Slides to the right edge; 1st stage separates and falls away | Meteors streaming the opposite way | Scroll (separation reverses on scroll up) |
| Skills | 2nd stage + capsule | Cruise loop | Planets drifting past, solar-system feel | Loop + light scroll parallax |
| Experience | 2nd stage + capsule | Cruise loop | Deep space: sparse stars, nebula | Loop + light scroll parallax |
| Arrival | 2nd stage + capsule | Slows, deploys legs, lands | A ground line rises into view | Scroll |
| Easter egg | Capsule | Detaches and morphs into a flying disc | Same ground | Click on the capsule |

**Theme differences.** Dark: coloured body panels, neon engine glow, glowing meteor trails. Light: black-and-white linework, a hatched flame, meteors as ink outlines. The motion is identical in both.

**Proposed:** a short "help!" speech bubble or blinking window on the capsule after landing, so visitors find the easter egg.

## Easter egg and mini-game

After landing, someone in the capsule (Lucas) asks for help. Clicking the capsule detaches it from the 2nd stage, morphs it into an alien flying disc, and starts an endless shooter inspired by Galaga.

### Rules (from the board)

- The player's disc shoots a laser at enemy ships and meteorites.
- Each enemy or piece of debris destroyed scores points. The best score is kept.
- 3 lives, shown as hearts. Getting hit by an enemy or a meteorite costs one life; losing all three ends the game.
- Difficulty rises over time: the disc moves faster and more enemies and debris appear.
- HUD: hearts and "SCORE" in the top-left corner.

### Proposed details

- **Where it plays:** decided: a game window that expands in the page below the contact form (not a full-screen overlay), with an X button, a "Back to the landing" button and the Esc key to close.
- **Desktop controls:** ←/→ or A/D to move, Space to shoot, P to pause.
- **Touch controls:** drag to move, auto-fire always on.
- **Starting point values (tune in playtests):** enemy ship 100, meteorite 50, small debris 25.
- **Screens:** a start card ("Tap or press Space"), the game, and a game-over card with score, best score and "Play again".
- **Theme:** the game follows the site theme — neon sprites on black, or ink sprites on paper.
- **Pause** automatically when the tab is hidden.
- **Sound:** off by default, with a mute toggle in the HUD.

### Open points

- Whether enemies shoot back, or only collide.
- Where the best score lives: this browser only, or a global leaderboard (needs a small backend and cheat protection).
- Power-ups (shield, triple shot) for variety, or none to keep scope small.

### Handoff (prototyped; the game itself is not built yet)

1. **Hint:** after touchdown, a speech bubble pops out beside the capsule: "Help! I'm stuck in here. Get me out?" It bobs gently, glows pink in dark, and hides if the rocket lifts off again.
2. **Trigger:** clicking the bubble or the capsule (keyboard: Tab to the bubble, then Enter).
3. **Transformation:** the capsule pops up off the 2nd stage, squashes flat and fades while the flying disc springs out in its place. The disc reuses the rocket's own `#rk-disc` drawing.
4. **Game window:** the disc lifts off and hovers while the landed 2nd stage and the ground slide down out of view. Meanwhile the window expands below the form to the full page width (the rocket column is gone by then) and the page scrolls to it. It has a HUD (three hearts, score, best score, close), a star field with sample enemy ships and meteors, and a "Rescue run" start card. "Play" is disabled (coming soon).
5. **Flight:** the disc flies from the rocket in an arc into the window and settles at the bottom centre, where the player's ship will start, hovering.
6. **Close:** the window collapses, the 2nd stage and the ground slide back up, and the capsule drops back onto the stage with a bounce; the bubble returns. Scrolling away mid-sequence resets everything.

On phones the play area is shorter (52 vh) and the start card drops the keyboard hints. With reduced motion on, each step happens instantly.

## Technical options

Recommended baseline: a static Astro site on GitHub Pages, with the rocket as an inline SVG animated by GSAP, the graph drawn by force-graph, the form sent through Web3Forms, and the game loaded only when someone clicks the capsule. Each choice below lists the alternatives considered.

### Rocket animation

| Option | How the theme swap works | Strengths | Weaknesses |
| --- | --- | --- | --- |
| **Inline SVG + GSAP ScrollTrigger (recommended)** | Rocket colours are CSS variables, so the theme toggle restyles it for free | ScrollTrigger is the standard for scroll-linked motion; MorphSVG covers the capsule-to-disc morph; all of GSAP is free, plugins included | Cartoon squash-and-stretch is drawn by hand in code |
| Rive | Colours bound to View Model colour properties, set from JavaScript on toggle | Visual editor with state machines; best for expressive cartoon motion | A new tool to learn; runtime adds weight |
| CSS scroll-driven animations only | CSS variables, as above | No JavaScript | Multi-stage sequences are hard to manage; Firefox only shipped it in October 2026 |

Sources: [GSAP pricing](https://gsap.com/pricing/), [GSAP license](https://gsap.com/community/standard-license/), [Rive data binding](https://rive.app/docs/editor/data-binding), [InfoQ on Firefox 159](https://infoq.com/news/2026/12/firefox-159-scroll-animations).

### Skills graph

- **force-graph (recommended):** draws on canvas with d3-force physics. Zoom, pan, node drag and click handlers come built in, and nodes can be custom-drawn (neon dots or ink circles). [force-graph](https://github.com/vasturiano/force-graph)
- **Raw d3-force + SVG:** the approach Quartz uses for its Obsidian-style graph. More control, more code. [Quartz graph view](https://quartz.jzhao.xyz/features/graph-view)
- **Content pipeline:** node notes are Markdown files with `[[wikilinks]]`. A build step turns them into a nodes-and-links JSON file the graph reads. Editing a note in Obsidian and pushing it updates the site.

**Implementation notes from the prototype (force-graph 1.52.0):**

- Don't call `pauseAnimation()` / `resumeAnimation()` to idle the graph off screen: it leaves the hit-test canvas stale, so hover and click miss nodes. Toggle `autoPauseRedraw()` instead.
- `linkPointerAreaPaint(() => {})` keeps links out of hit-testing, since they aren't interactive.
- `enableZoomInteraction(e => e.type !== 'wheel' || e.ctrlKey || e.metaKey)` limits wheel zoom to Ctrl/⌘, so the page keeps scrolling.

### Contact form

| Option | Free tier | Notes |
| --- | --- | --- |
| **Web3Forms (recommended for launch)** | 250 submissions/month | No account needed, just an access key; forwards to email |
| Formspree | 50 submissions/month | Best known, better dashboard |
| Own endpoint on Railway | Railway cost | Full control (Spring or Ktor + an email API); one more service to run |

Sources: [Web3Forms comparison](https://web3forms.com/alternatives/formspree-alternative), [DEV comparison](https://dev.to/allenarduino/web3forms-alternatives-in-2026-4cb2).

### Mini-game

- **Canvas 2D + TypeScript (recommended):** the game is small (one player, two enemy types, a score), so a hand-written loop keeps the download tiny.
- **Godot web export:** familiar engine. Since Godot 4.3, the single-threaded export no longer needs special server headers, so GitHub Pages can host it. It uses the Compatibility (WebGL 2) renderer and is a much larger download. [Godot docs](https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html)
- Either way, the game code loads only after the capsule is clicked, so it never slows the first page load.

### Site stack and hosting

- **Astro (recommended):** a static site with Markdown content collections for projects, jobs and graph notes. Interactive parts (rocket, graph, game) load as islands.
- **Next.js static export:** familiar from Makalu, but heavier for a mostly static page.
- **Hosting:** GitHub Pages with the custom domain lucasgomes.dev.br through a `CNAME` file, deployed by Astro's official GitHub Action. [Astro deploy guide](https://docs.astro.build/en/guides/deploy/github)

## Gaps and open questions

The first five rows change the prototype's layout or scope, so they need answers before prototyping starts. The rest can be settled while it is being built.

| # | Question | Why it matters | Suggested answer |
| --- | --- | --- | --- |
| 1 | Where does the rocket go on phones? | The side-by-side layout does not fit under 768 px | Fully usable on phones; prototype variants A (rocket at right, \~20% width) and B (rocket behind content) and compare |
| 2 | Is the animation tied to scroll position, or does it play when a section appears? | Decides whether scrolling back up rewinds the rocket | Stage changes (separation, landing) follow scroll; idle loops run on a timer; no scroll snapping |
| 3 | Where does the Gothic feel come from? | Didact Gothic is a clean sans-serif ("Gothic" here means sans, not goth) | Decided: blackletter section titles (see Typography); ornamental dividers in the light theme still optional |
| 4 | English only, or English and Portuguese? | Doubles the copy and adds a switch to the nav | Decided: English only until a working version is approved, then Portuguese (see Languages) |
| 5 | Who draws the rocket and scenery, and in what tool? | The animation plan depends on getting clean, layered SVG parts | Draw in Figma or Inkscape with each part on its own named layer |
| 6 | Default theme | First impression | Follow the visitor's OS setting, then remember their choice |
| 7 | Full list of rotating titles | Hero copy | 4–6 short titles |
| 8 | Add languages, web front-end and Godot to the graph? | The graph currently under-represents the stack | Yes, as a fifth "Languages" branch plus Web and Games nodes |
| 9 | Show skill levels in the graph? | Node size could encode depth | Size by years used, no labels like "expert" |
| 10 | Which contact links? | Recruiters look for LinkedIn first | Decided: no WhatsApp link (messages may be forwarded to WhatsApp behind the scenes); GitHub, LinkedIn, email suggested |
| 11 | Offer a CV download? | Common recruiter request | Yes, a PDF link in the hero and the Arrival section |
| 12 | Which projects go in, with what screenshots? | Cards need real images | 4–6 projects at launch |
| 13 | Education and certifications in the timeline? | Scope of section 4 | Decided: yes, education and certifications share the timeline |
| 14 | Best score: local or global leaderboard? | A global board needs a backend | Local first |
| 15 | Visitor analytics? | Privacy and setup | A cookie-free tool, or none |

## Prototypes

Two working pages cover the rocket, the first three sections, the nav and the theme switch. Content in them is sample text.

| Prototype | What it covers |
| --- | --- |
| [Rocket part test](https://claude.ai/artifact/SkNnVuT483FPrDa72Y2RmH) | The layered rocket SVG: assembled, exploded, separation, landed and disc states in both themes |
| [Rocket scroll test](https://claude.ai/artifact/BLCrPEUUDV4hqZyCc7XCaQ) | All five sections, LiftOff to Arrival, with the scroll-driven flight, gable nav, light-source theme switch, hover fills, the skills graph, the experience timeline, the contact form and the landing |

## Next steps to prototype

The prototype should prove two things: the layout works at desktop and phone sizes, and the rocket reads clearly in both themes. Content can stay as placeholders.

- [x] Answer open questions 1–5
- [x] Draw the rocket as layered SVG: 1st stage, 2nd stage, capsule, legs, flame, disc
- [ ] Make desktop frames and both phone variants (A and B) for all five sections, in both themes
- [x] Draw the nav in its default, active and hover states, plus the theme toggle
- [x] Make a motion test of the LiftOff → Projects stage separation
- [ ] Feed the skills graph from real Markdown notes (the prototype keeps its data in the page)
- [ ] Sketch the game's start, play and game-over screens
- [ ] Write the real copy: intro sentence, project descriptions, job summaries, in English (Portuguese after the first working version)

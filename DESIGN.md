---
name: OPTCG Sim (working name)
description: The whole app is the playmat. Royal navy, printed line work, type set like the power on a card.
colors:
  bg: "#06102a"
  mat: "#0c2a66"
  mat-zone: "#103376"
  mat-line: "#7d9fe0"
  mat-rule: "#a9bcec"
  surface-1: "#0a1a40"
  surface-2: "#0f224f"
  surface-3: "#17306a"
  line: "#24407f"
  line-strong: "#86a2dc"
  text: "#f2f5ff"
  text-muted: "#bccaea"
  text-subtle: "#a6b6df"
  primary: "#ffd84a"
  primary-hover: "#ffe58a"
  on-primary: "#1a1300"
  accent: "#8fe3ff"
  accent-hover: "#b6edff"
  on-accent: "#021a26"
  accent-text: "#9ee7ff"
  opponent: "#f5a35c"
  on-opponent: "#1f1000"
  opponent-text: "#f7b277"
  warning: "#f2c94c"
  on-warning: "#1c1300"
  attack: "#ff6b7a"
  success: "#5fd49a"
  don: "#b7a3ff"
  plate: "#06080b"
  plate-text: "#ffffff"
  focus: "#f4f7fb"
  focus-gap: "#06080b"
typography:
  display:
    fontFamily: "'Barlow Condensed', 'Arial Narrow', 'Inter Variable', sans-serif"
    fontSize: "32px"
    fontWeight: 800
    lineHeight: "40px"
    letterSpacing: "0.005em"
  headline:
    fontFamily: "'Barlow Condensed', 'Arial Narrow', 'Inter Variable', sans-serif"
    fontSize: "20px"
    fontWeight: 800
    lineHeight: "28px"
    letterSpacing: "0.005em"
  body-lg:
    fontFamily: "'Inter Variable', 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: "24px"
  body:
    fontFamily: "'Inter Variable', 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: "20px"
    fontFeature: "'tnum' 1"
  body-sm:
    fontFamily: "'Inter Variable', 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: "18px"
  button:
    fontFamily: "'Barlow Condensed', 'Arial Narrow', 'Inter Variable', sans-serif"
    fontSize: "16px"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "0.02em"
  label:
    fontFamily: "'Barlow Condensed', 'Arial Narrow', 'Inter Variable', sans-serif"
    fontSize: "13px"
    fontWeight: 800
    lineHeight: "16px"
    letterSpacing: "0.06em"
  numeric:
    fontFamily: "'Inter Variable', 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "28px"
    fontWeight: 700
    lineHeight: "32px"
    fontFeature: "'tnum' 1, 'ss01' 1"
rounded:
  "1": "4px"
  "2": "6px"
  "3": "8px"
  "4": "12px"
  pill: "999px"
spacing:
  "0-5": "2px"
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "5": "20px"
  "6": "24px"
  "8": "32px"
  "10": "40px"
  "12": "48px"
  "16": "64px"
components:
  button:
    backgroundColor: "transparent"
    textColor: "{colors.text}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    padding: "0 14px"
    height: "36px"
  button-hover:
    backgroundColor: "{colors.surface-3}"
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    padding: "0 14px"
    height: "36px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-sentence:
    rounded: "{rounded.4}"
  button-small:
    padding: "0 10px"
    height: "28px"
  button-disabled:
    backgroundColor: "transparent"
    textColor: "{colors.text-subtle}"
  input:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.text}"
    rounded: "{rounded.2}"
    padding: "0 10px"
    height: "36px"
  chip:
    backgroundColor: "{colors.surface-3}"
    textColor: "{colors.text}"
    rounded: "{rounded.1}"
    padding: "0 7px"
    height: "22px"
  chip-outline:
    backgroundColor: "transparent"
    textColor: "{colors.text-muted}"
  nav-link:
    textColor: "{colors.text-muted}"
    rounded: "{rounded.2}"
    padding: "6px 10px"
  nav-link-current:
    backgroundColor: "{colors.surface-3}"
    textColor: "{colors.text}"
  zone:
    backgroundColor: "transparent"
    rounded: "{rounded.3}"
  zone-empty:
    backgroundColor: "{colors.mat-zone}"
    rounded: "{rounded.3}"
  zone-label:
    textColor: "{colors.text}"
    typography: "{typography.label}"
    padding: "0 6px"
  rail-panel:
    backgroundColor: "{colors.surface-1}"
    textColor: "{colors.text}"
  prompt-floating:
    backgroundColor: "{colors.surface-2}"
    rounded: "{rounded.3}"
    width: "340px"
---

# Design System: OPTCG Sim (working name)

Recorded from the shipped code on 2026-12-11 (slice 7). Source of truth for values: `app/src/styles/tokens.css`. The frontmatter above mirrors the dark `:root`, which is the Playmat world. **The light theme (`data-theme="light"`) is the older light theme and was not redesigned**; nothing in this document describes it.

## Overview

**Creative North Star: "The Playmat"**

The whole app is the playmat, not a window that contains one. Royal navy ground, pale-blue printed line work, zone names printed on the mat, and numbers and headings set like the power on a card: heavy, italic, uppercase. Places are drawn as printed zones; cards and Leader art are the only things with real presence on top of them.

It should feel like a game you want to play, at a table, handling cards. It refuses the dashboard look: grey panels and cards of text.

**Key Characteristics:**
- Navy on navy: a brighter mat, darker chrome around it, pale line work between.
- One heavy italic uppercase voice for anything that names a thing or a move; plain Inter for sentences.
- Only controls look pressable. Everything else is a word or a printed line.
- Straw yellow appears once per screen, on the one thing to do next.
- Card art leads. It loads at runtime; the repo ships three official images and no other Bandai art or logos.
- Desktop first (1280x720 and 1920x1080), then iPad. WCAG 2.2 AA. American English.

**Open items (not decisions):**
- **Light theme.** Not redesigned; it still has the earlier look.
- **Name and logo.** "OPTCG Sim" is a working name. No logo exists.
- **Light theme.** Not redesigned.

## Colors

Navy throughout; three signal colors with fixed jobs, and none of them carries meaning without a word or an icon beside it.

### Primary
- **Straw Yellow** (`primary`, hover `primary-hover`, text on it `on-primary`): the one call to action on a screen. Filled pill or the End turn button. Also the ring of the wordmark.

### Secondary
- **Pale Cyan** (`accent`, `accent-hover`, `on-accent`; as text `accent-text`): you, and what you can do. The legal-move ring, the selection ring, the primary action in a card's action bar, "YOU" in the event log, links.

### Tertiary
- **Opponent Orange** (`opponent`, `on-opponent`; as text `opponent-text`): the opponent and their actions. "OPP" in the event log.
- **Spotlight Yellow** (`warning`, `on-warning`): the coach's pick, shown only after a hint is asked for: a 3px ring with a soft glow. The same token marks low-deck and 0-Life warnings, always with words.
- **Status:** `attack` (hits, lethal), `success` (attack fails, you survive), `don` (DON!! tokens). Always with an icon and words.

### Neutral
- **Mat Navy** (`mat`): the playmat and the page body.
- **Chrome Navy** (`bg`): the app header, the rail, the turn strip, input wells. The darkest step.
- **Zone Fill** (`mat-zone`): the faint fill of an empty zone.
- **Printed Line** (`mat-line` for zone outlines on the mat; `mat-rule` for line work on pages and the header rule). Decorative, never the only boundary of a control.
- **Rail Panels** (`surface-1` log and coach, `surface-2` prompts and popovers, `surface-3` hover, pressed and current).
- **Lines** (`line` dividers; `line-strong` control boundaries, at least 3:1).
- **Text** (`text`, `text-muted`, `text-subtle`). `text-subtle` is the lowest step allowed and stays at or above 4.5:1 on every surface.
- **Card Plates** (`plate`, `plate-text`): opaque, the same in every theme, for numbers that sit on card art.

### Named Rules
**The One Straw Rule.** One straw-yellow button per screen. Straw is never the legal-move color.

**The Cyan Is You Rule.** Legal moves, your selection and your name are pale cyan. The opponent is orange. Neither is used for anything else.

**The Asked-For Spotlight Rule.** The yellow glow ring appears only on the coach's pick, and only after the player asks for a hint. What is merely legal holds still in cyan.

**The Never Alone Rule.** Color never carries meaning by itself: a word, an icon or a glyph is always with it.

**The Checked Pairs Rule.** Every text and control pair is in `scripts/contrast.ts`, which runs in the build. A new pair is added there before it ships.

## Typography

**Display Font:** Barlow Condensed, 800 italic uppercase (owner approved, 2026-12-12; `--font-display`)
**Body Font:** Inter Variable (with Inter, system-ui, -apple-system, Segoe UI, Roboto, sans-serif)
**Numerals:** Inter, tabular everywhere; open 6 and 9 (`ss01`) on badges and battle numbers

Two families, self-hosted from `@fontsource` (OFL 1.1). Only the 800 and 800 italic Latin files of Barlow Condensed ship. Fraunces is gone.

**Character:** Two voices. The display voice shouts a name or a move the way a card prints its power. The plain voice says a sentence and gets out of the way.

### Hierarchy
- **Display** (800 italic uppercase, 32px/40px, +0.005em): page titles (`h1`).
- **Headline** (800 italic uppercase, 20px/28px, +0.005em): section and panel titles (`h2`).
- **Wordmark** (800 italic uppercase, 26px/1, +0.01em).
- **Button** (800 italic uppercase, 16px/1, +0.02em; 14px on small buttons).
- **Label** (800 italic uppercase, 13px/16px, +0.06em): zone names printed on the mat. Setup column names are the same voice at 16px, +0.08em.
- **Body large** (400, 16px/24px): coach and explanation prose, ledes. Max 68ch.
- **Body** (400, 14px/20px): default UI text.
- **Body small** (400, 13px/18px): log lines, secondary labels.
- **Caption** (12px/16px): the floor. No text is smaller than 12px.
- **Numeric** (700 tabular, 28px/32px battle power; 40px results; 20px DON!! count; card badges scale with the card).

At 1600x900 and up the UI steps grow by about 1px (13/14/15/17/22) and battle numbers to 36px.

### Named Rules
**The Card Power Rule.** Anything that names a place, a move or a player is 800 italic uppercase. Tight tracking (-0.01em) at 14px and above; open tracking (+0.06em to +0.08em) at 12 to 13px.

**The Plain Sentence Rule.** A full sentence is never set in the display voice. A sentence inside a button is plain case, upright, 400.

## Layout

- Designed at 1280x720 (compact, the default) and 1920x1080 (roomy, from 1600x900 up), then iPad both ways up. Phone portrait is out of scope.
- 4px grid. Spacing steps: 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64.
- App header: 56px tall, chrome navy, a 2px printed rule (`mat-rule`) under it.
- Pages: 32px by 40px padding, max width 1200px.
- Board: the mat fills the space left of a 320px rail (400px roomy); 8px gaps and 16px margins (12px and 24px roomy). Card width is computed at runtime; every badge and radius on a card scales from it. When the rail does not fit beside the board it stacks below it.
- Targets: 24px minimum, 36px controls (40px roomy), 44px for touch.

## Elevation & Depth

The mat is flat. Zones, panels and setup columns are printed, not raised, and carry no shadow. Only things a hand could pick up have depth: cards, and what floats above the mat to ask a question.

### Shadow Vocabulary
- **Card at rest** (`0 1px 2px rgb(0 0 0 / 0.45)`).
- **Raised card, popover, action bar** (`0 4px 12px rgb(0 0 0 / 0.5)`).
- **Prompt on the board, preview, dialog** (`0 12px 32px rgb(0 0 0 / 0.6)`).
- **Card in the hand of the pointer** (`0 18px 40px rgb(0 0 0 / 0.65)`).

### Motion
- Effects have presence without being intense. A carried card is drawn with perspective: pitched back 9° at rest, leaning into its motion, 1.1 in size over a long shadow, flat again over the spot it will land on. A card selected on the board tips back the same way and rises 8px.
- What you can act on has a still ring and a pool of light in the hint color. The coach's pick is a spotlight: the other cards dim to half brightness.
- Moments are large and brief: a hit washes that half of the board in the attack color and floats its words at 38px; K.O. at 52px; the turn is a 56px band across the board, straw yellow for yours.
- Durations: 120ms feedback, 200ms panels and turning a card, 240ms card travel, 320ms large panels.
- Easing: things arrive on an ease-out (`cubic-bezier(0.2, 0, 0, 1)` standard, `cubic-bezier(0, 0, 0.2, 1)` enter), leave on `cubic-bezier(0.4, 0, 1, 1)`, travel on `cubic-bezier(0.3, 0, 0.2, 1)`. Arrivals on the board (a card landing, a DON!! landing, a lock-on) use a small overshoot, `cubic-bezier(0.34, 1.56, 0.64, 1)`. Nothing is linear.
- Only transform, opacity and box-shadow animate. A loop never moves a control; it only glows.
- All effects sit under the root `.fx` class, which is present only when Effects is Full and motion is not reduced. Reduced motion sets travel and panel durations to 0 and lengthens the pacing dwell (800ms, 1200ms after an attack) so the opponent's moves stay followable.
- CSS and the browser animation API only. No animation library.

### Named Rules
**The Printed Mat Rule.** A place is a line on the mat. If it has a shadow, it is a card or it is asking you something.

**The Calm Rule.** Everything new works with Effects set to Calm and with reduced motion: state is still shown, without travel, tilt or loops.

## Shapes

- **Zones:** 1.5px solid line, softly rounded corners (8px), no fill, or the faint zone fill when empty.
- **Buttons:** full pills (999px). A button that carries a sentence squares up to 12px.
- **Inputs and nav links:** 6px.
- **Chips and small plates:** 4px.
- **Floating prompts and popovers:** 8px with a 1px line.
- **Cards:** radius is 4.5% of the card's width.
- **Rings:** legal is a 2px cyan outline 3px off the card; selected is 3px cyan; the coach's pick is 3px yellow, 4px off, with a glow; keyboard focus is a two-tone ring (2px light, with a dark gap) so it reads on any art.

## Components

### Buttons
Only controls look pressable; a button is the only filled pill on a screen.
- **Shape:** pill (999px), 36px tall (28px small), 0 14px padding, display voice.
- **Primary:** straw fill, dark text. One per screen.
- **Secondary:** transparent with a 1px `line-strong` outline; hover fills with `surface-3`.
- **Sentence button:** a second line (a plain-case sentence, 400 upright) squares the corners to 12px.
- **Disabled:** `text-subtle` text, `line` outline, no fill.
- **Focus:** the two-tone ring, 6px out.

### Zones
- **Style:** 1.5px `mat-line` outline, 8px corners. Empty zones take the faint `mat-zone` fill.
- **Name:** printed in the Label voice, in `text`, inside or on the zone's line. A zone name is never a plate or a tab.
- **Setup columns** are zones too: a 1.5px `mat-rule` line with the name on the line, no fill.

### Event log
- Who did it ("YOU", "OPP") is a word in the display voice, cyan or orange, with no fill. Log text is Body small; turn dividers are 12px semibold in `text-subtle` over a `line` rule.

### Card action bar and prompts
- **Action bar:** attached to the selected card; `surface-2`, 1px `line-strong`, 8px corners, raised shadow. Its first action is filled cyan (it is your move), the rest `surface-3`.
- **Prompt on the board:** beside the card or zone it concerns; `surface-2`, 1px cyan line, 8px corners, 340px wide.

### Inputs / Fields
- **Style:** 36px tall, chrome-navy well, 1px `line-strong`, 6px corners.
- **Focus:** the ring sits 2px out so it never crosses the label above.

### Navigation
- Header links are plain Inter 500 in `text-muted`; hover is `text`; the current page gets a `surface-3` fill with 6px corners.
- The menu is Play, Decks and Learn, with My games and a gear for Settings at the right. The wordmark goes Home. Nothing else goes in the menu.

### Wordmark
- "OPTCG SIM" in the display voice at 20px, preceded by an 18px circle with a 2px straw line. This is a wordmark for a working name, not a logo.

### Card art
- Card and Leader art loads at runtime and leads every screen it appears on. Numbers on art sit on opaque dark plates.
- The repo ships three official images only: the deck card back, the DON!! card back and the DON!! card front. No other Bandai art, and no Bandai logos, ever.
- On Home the two Leader cards are the art.

### Words
- A page intro is one line. Detail goes behind a details control (`shell/More.tsx`): a text link as the summary, muted body text, 68ch at most.
- A tile says its name and its state; what explains it opens on request.

### Lists of decks and cards
- Lists that can pass a dozen entries get a "Find" box that filters as you type, never a system dropdown.
- In the builder a card row is a 30px thumbnail, "×n", then the name over its number.

### Steps, crumbs and choice marks
- A plan is numbered steps: a printed zone per step, the number in a 36px ring in the display voice, the title, a few words, and the step's action at the right.
- A page reached from another section carries a breadcrumb above its title (Home › Train › deck), small and muted, the current page in the text color.
- Radio and checkbox marks in Settings are drawn, not the browser's: 20px, a 2px ring in the text color, a cyan center when chosen.

### Deck insight
- A playstyle tag is a small outlined pill (1.5px mat line, 12px semibold), two at most per deck: the pace first, then one trait. It carries its meaning as a tooltip.
- The cost curve is nine bars in the accent color in a printed zone: the count above each bar, the cost below on a mat line, an empty cost as a 2px stub. One line in words sits beside its title.

### Pack opening
- A sealed pack is a drawn wrapper: crimped straw strip, navy body, a straw band with the set code in the display voice. Opened, the strip is gone and the top edge is ragged.
- The rip is 1.1 seconds (shake, the strip tears away). Then one card in hand at 240px, its name in the display voice, rarity in words, Rare or better ringed in straw yellow. Cards turn in 260 ms. Under Calm and reduced motion nothing moves.

### Versus intro
- Before a game: the screen split on a slant, your side on the mat color with an accent rule below, theirs on the dark with the opponent's orange above. Leader card, who plays it, the Leader's name in the display voice, the deck's name, up to four fact pills. "VS" on a straw yellow plate, turned 6°.
- 3.2 seconds, or until Skip, any key or a click. Under Calm and reduced motion it is the same screen, still.

### Setup
- Watch has its own setup (`play/setup/SetupFlow.tsx`): the summary first (a printed zone, one line per choice with a "Change" text link, the straw start button), then numbered steps, then the summary again. One column, 640px at most, centered.
- Play has no setup page: the face-off is where a game is chosen and started.

### Home, the face-off
- This deck against that deck: the screen split on the versus intro's slant, a Leader card on each side, the Leaders' names in the display voice, and one straw button, "Play", between them (`play/faceoff/`). `/play` is the same screen.
- The rays start at the middle of each card and travel with it, turning 18° in 30 seconds. Going to a list and back takes 520 ms: the seam sweeps, the card glides, the list slides in solid. A picked deck is dealt over the last one. Calm and reduced motion: all of it is still.
- Rows: hover lights the row, grows a bar in the side's color and lifts the card; pressed, the row gives; chosen, it keeps the bar and a tint. The outline buttons fill with the text color.
- The bottom corners are slanted tabs in the display voice; the whole tab is the target.
- "Change deck" and "Change opponent" are outline buttons under their Leader. The list opens on the other side, so the Leader being chosen stays large beside it. "Done" is then the one straw button.
- A row is the Leader's card as a small thumbnail, the Leader and build, and your record with it.
- What few people need (two on this device, a friend, sealed, Watch) sits behind "Other ways to play"; the game's options behind the opponent's list.
- First run shows only the welcome question until it is answered.

### The library
- Decks, Meta and Cards are one place with three tabs under the menu (`decks/LibraryTabs.tsx`). The menu keeps Decks current on all three.
- A deck is its Leader's card with "Play" and "Edit" under it. The card opens the deck.

## Do's and Don'ts

### Do:
- **Do** draw a place as a printed zone: 1.5px line, 8px corners, its name printed in the Label voice.
- **Do** keep one straw-yellow button per screen, on the next thing to do.
- **Do** use pale cyan for the player and their legal moves, orange for the opponent, each with a word or icon.
- **Do** set names, moves and headings in 800 italic uppercase, and sentences in plain Inter.
- **Do** let card and Leader art carry the screen; put words beside it, one line where a paragraph stood.
- **Do** put every new text and control color pair into `scripts/contrast.ts`.
- **Do** make every effect work under Effects "Calm" and reduced motion.
- **Do** take every value from `tokens.css`.

### Don't:
- **Don't** build the dashboard look: grey panels and cards of text.
- **Don't** fill or raise anything that is not a control: who-did-it tags, zone names and setup columns are words or printed lines. (Number plates on card art and on piles are the exception; they are there for legibility over art.)
- **Don't** use straw yellow for legal moves, or the yellow glow ring for anything but an asked-for hint.
- **Don't** let color carry meaning alone.
- **Don't** set a sentence in the display voice.
- **Don't** commit card faces, other Bandai art or Bandai logos. Three shipped images, nothing else.
- **Don't** add an animation library, animate layout properties, or loop a control's position.
- **Don't** install or reference a new display face until the owner approves one.
- **Don't** treat the light theme as part of this system.

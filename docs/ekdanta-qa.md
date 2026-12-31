# Ekdanta QA log

The ui-ux-pro-max pre-delivery checklist (see `design-system/ekdanta/MASTER.md` → Pre-Delivery Checklist), run on every Ekdanta section and every new admin screen, desktop and mobile. One row per item checked. Open items are at the top.

## Open items

| # | Where | Finding | Proposed fix | Status |
|---|---|---|---|---|
| 1 | Every page with looping motion (trunk and beam, orbit, marquees, phone dial, blinking "e") | WCAG 2.2.2 Pause, Stop, Hide (Level A): motion that starts by itself, lasts over 5 s and runs beside other content needs a way to pause it. The design has none. | "Pause animations" text button in the Finale footer line and the mobile menu; switches to the reduced-motion state; remembered per visitor | Approved 8 Oct 2026, built in Phase 3/4 |
| 2 | Big Brand Finale at 360 × 640 (short phones) | The stage is scaled by height (u ≈ 0.76), but text keeps its 12–13 px floor, so the card grows and its last row of buttons wraps, and the footer line overlaps the card. 390 × 844 matches the design | Done in Phase 6 with every other section at 360 × 640: the card and footer line share one column, tighter on short screens (see the Phase 6 rows) | Fixed 13 Oct 2026 |

## Decisions already made

| Date | Item | Measured | Decision |
|---|---|---|---|
| 8 Oct 2026 | Focus ring `#F2A230` | 2.1:1 on white, 1.3:1 on green | Approved: keep the orange outline, add an ink halo (element → 3 px ink → 3 px orange → 2 px ink) |
| 8 Oct 2026 | Small muted captions `#7B867F` on paper | 3.5:1 | Approved: `#6A736D` where text is small (4.5:1) |
| 8 Oct 2026 | Small green eyebrows `#1E8E47` | 3.9:1 | Approved: `#1B8141` under 18 px (4.53:1); large green headings unchanged |
| 8 Oct 2026 | "/6" suffix `#9AA39E` (64 px) | 2.4:1 | Approved: `#85908A` (3.04:1) |
| 8 Oct 2026 | White "BIG BRAND!" on `#2EB45D` (200 px) | 2.7:1 | Approved: finale band `#2CAA58` (3.0:1), footer line `#0D351F` (4.53:1) |
| 8 Oct 2026 | Unlit founder-story words | 1.5:1 | Accepted: a transient scroll state that ends fully lit; shown lit under reduced motion |
| 8 Oct 2026 | Mobile menu arrows | 2.9:1 | Accepted: decorative, `aria-hidden` |
| 10 Oct 2026 | Brief Builder text boxes: outline `#CFD8D1` on white | 1.5:1 (WCAG 1.4.11 needs 3:1) | Approved: text-box outline `#85908A` (`--tk-suffix`), 3.3:1 on white, 3.0:1 against the paper fill. Chips keep the drawn outline (their text identifies them) |
| 10 Oct 2026 | Expertise Cards label ("6 SERVICES", 14 px bold) at 70 % opacity on the green card | 4.2:1 | Approved: 80 % opacity on every card (5.1:1 on green; the others 6.0–12:1) |
| 10 Oct 2026 | Service Deep Dive, Branding panel: white Hinglish line on `#2EB45D` | 2.7:1 (30 px desktop needs 3:1, 17 px phones 4.5:1) | Approved: ink line `#0D1410` (6.9:1); a Service groups colour, so it stays editable |
| 10 Oct 2026 | Service Deep Dive, Films panel: orange `#F2A230` Hinglish line on `#0A5A30` | 4.0:1 (17 px bold on phones needs 4.5:1) | Approved: `#F7B955` on both sizes (4.8:1) |
| 10 Oct 2026 | Proof Carousel counter suffix (" / 06", 26 px) in muted `#56605A` on ink | 2.9:1 (needs 3:1) | The approved counter-suffix shade applied (8 Oct decision): `#85908A`, 5.7:1 |
| 12 Oct 2026 | While You Wait, Instagram card: label `#6B3D00` on orange `#F2A230` (13 px desktop, 11 px phones) | 4.35:1 | Approved: `#633800` (4.8:1) on both sizes |
| 12 Oct 2026 | Page Finder (404): result count ("3 matches", 12 px / 11 px) `#8A968F` on white | 3.1:1 | Approved: `#6A736D` (`--tk-muted-2-sm`), 4.9:1 |
| 12 Oct 2026 | Page Finder (404): search box outline `#DCE3DA` | 1.2:1 against its paper fill and the white page (needs 3:1) | Approved: the Brief Builder text-box outline `#85908A` (`--tk-suffix`); the hint text (browser default in the design) set to `#6A736D` |
| 12 Oct 2026 | Four Promises (About): tabs not in view, titles `#9AA39E` (22 px bold) and numbers `#C5CCC7` (14 px) on white | 2.4:1 and 1.6:1 | Approved: titles `#85908A` (`--tk-suffix`, 3.0:1), numbers `#6A736D` (`--tk-muted-2-sm`, 4.9:1); the current tab keeps ink and green (small-text green `#1B8141` for its number) |
| 12 Oct 2026 | Team Roll Call (About): role numbers at 70 % opacity | 3.9:1 on the dark rows, 4.3:1 on the lit row | Approved: 85 % (5.2:1 and 5.4:1), as the row descriptions |
| 12 Oct 2026 | Case Studies Scroller (Work): index entries not in view at 50 % on the six case colours | sectors 2.7–2.9:1, numbers 3.1–3.5:1, names down to 4.2:1 | Approved: 80 % for entries not in view and sector lines at 75 % white (65 % drawn): names 8.3:1+, sectors 5.4:1+, numbers 5.7:1+ on every case colour |
| 12 Oct 2026 | Reels Arc (Work) counter suffix (" / 05", 26 px bold) in muted `#56605A` on ink | 2.7:1 (needs 3:1) | The approved counter-suffix shade applied (8 Oct decision): `#85908A`, 5.7:1 |
| 12 Oct 2026 | Case Gallery Zoom (case study): the lit item's number, ink at 70 % on green | 4.3:1 | Approved: 85 % (5.4:1), as Team Roll Call |
| 12 Oct 2026 | Case Results (case study): the "[ + ]" placeholder in `#C5CCC7` (46 px) on paper | 1.6:1 (needs 3:1) | Approved: `#85908A` (`--tk-suffix`, 3.0:1) while a card still shows its placeholder; real numbers show in ink |
| 12 Oct 2026 | Service detail: labels on a service's colours (hero GOOD FOR / ALL SERVICES 65 %, Works Well With group 70 %, 12 px) | 3.7:1 and 4.1:1 on the Branding green | Approved: 80 % on every service (5.1:1 on Branding, 6:1+ elsewhere) |
| 12 Oct 2026 | How It Works (service): the lit step's "STEP n", ink at 70 % on green | 4.3:1 | Approved: 85 % (5.4:1), as Team Roll Call |
| 12 Oct 2026 | Service Pricing: factor numbers `#1B8141` on the mint circle `#D9F2E1` | 4.2:1 | Approved: `#0A5A30` (`--tk-green-deep`), 7.0:1 |
| 12 Oct 2026 | Blog Hero search pill: outline `#DCE3DA` | 1.2:1 | The approved 404 search-box fix applied (same component): outline `#85908A`, hint `#6A736D` |
| 12 Oct 2026 | Blog article, compare rows: "THE BROCHURE SAYS" in `#8A968F` (13 px bold) | 3.1:1 | Approved: `#6A736D` (`--tk-muted-2-sm`, 4.9:1). "THE REEL SHOWS" (`#1E8E47`, 4.2:1) takes the approved small-text green `#1B8141` (8 Oct decision) |

## Checklist results

Recorded per phase from Phase 1 on.

| Phase | Area | Result | Status |
|---|---|---|---|
| Phase 0 | Setup (docs, design system, dependency) | No UI changed; nothing to check | n/a |
| Phase 1 | Site header (all three navigation styles) | Menu buttons were 40 × 40 and lost their focus outline (`outline: none`, only a faint tint): now 44 × 44 with a 2 px ring on keyboard focus. Full-screen menu is a modal `<dialog>`: focus trapped, Esc closes, focus returns to the button; `aria-label` on both icon buttons, `aria-expanded` and `aria-controls` on the toggle. Current item gets `aria-current="page"`. Dropdown active item: ink on light tint (was accent text on Bootstrap blue). Rising items and the bars-to-cross skip animation under reduced motion and the site-wide switch | Pass |
| Phase 1 | Header Builder → Navigation style | Three labelled selects with plain-language options and a heading; Header JS shown only to Developer Mode | Pass |
| Phase 1 | Theme Customizer → Typography | Font family is a labelled text field with a suggestion list (`<datalist>`) and helper text; stored values are never replaced on save; invalid names get a field error | Pass |
| Phase 1 | Theme Customizer → Animations | Helper text under each setting; list matches the section editor | Pass |
| Phase 1 | Forms → edit | "Also save submissions as enquiries" switch with helper text replaces the fixed source list | Pass |
| Phase 1 | Error pages (403, 404) | Message renders as text; no raw Blade | Pass |
| Phase 2 | Settings → Business (phone numbers, offices) | Repeating rows with Add / Remove; "Add" moves focus to the new row; Remove has an `aria-label`; row errors are shown as text under the list. Found: every repeater field (here and in all builder repeaters) was labelled only by its placeholder, so a filled row lost its labels (WCAG 3.3.2), and selects had no name at all. Fixed in the shared partial: visible caption over each control, the same text as its `aria-label` | Pass after fix |
| Phase 2 | Page settings (role, header style, menu, button, footer, page code) | Every control has a `<label for>`; page code shown only with Developer Mode | Pass |
| Phase 2 | Builder preview sizes + Reduce motion | Size buttons are a labelled group with `aria-pressed`; the switch has a label; the iframe has a `title`; reload button got an `aria-label` | Pass |
| Phase 2 | Header Builder (style, progress bar, WhatsApp button, full-screen menu extras) | All fields labelled. Floating pill: `scroll-padding-top: 96px`, so anchors and focus are never hidden under it. WhatsApp button is 44 × 44 with an `aria-label` (Ekdanta: ink on `#2EB45D`, 6.9:1). Progress bar is `aria-hidden` and drawn with `scaleX`. Found: the full-screen menu's new button still animated under reduced motion, and the call line was dimmed to 0.8 opacity. Fixed: no animation under reduced motion or the site switch, full-opacity text | Pass after fix |
| Phase 2 | Brand → Design colours | Each colour picker sits inside a label naming its token; 44 × 44; invalid values are refused with a field error; tokens with transparency stay in Theme Customizer | Pass |
| Phase 2 | Ekdanta theme preset | Colours, fonts and radii are copied from MASTER.md, including the approved accessibility shades (`#1B8141` links, `#2CAA58` finale band). Body text is ink `#0D1410`, the colour used in the design files | Pass |
| Phase 3 | Motion engine on the public site | In headless Chrome (1280 × 720 and 390 × 844): no console errors, every scene boots, and with `prefers-reduced-motion` forced every section shows its final state at once. By feature/JS tests and the CSS rules (browser runs come in Phase 6 with Playwright): `?reduce-motion=1` and the site switch give the same result, with no pinning and no loops. Without JS nothing is hidden or pinned. If the script never arrives, the content shows after 2.5 s. Loops pause off screen. Keyboard focus moving onto a part still hidden in a pinned stage scrolls the scene to where the part is shown. Steps set `is-active` and `aria-current="step"`. Split text keeps an accessible copy; count-ups keep the real number for screen readers | Pass |
| Phase 3 | Visitor "Pause animations" button (full-screen menu; Finale in Phase 4) | Text button, at least 44 px tall, `aria-pressed`. The label stays the same, and the pressed state is also shown with a ✓, not only by colour. The choice is remembered on the device and applied before first paint. Hidden when the site has already switched motion off | Pass |
| Phase 3 | Section → Motion tab | Every control has a `<label for>`. Switches are labelled, the "edited" badge has a text title, and steps and scene settings use native `<details>`. Reset and Remove ask first. The preview slider and Play drive the live preview. JSON fields report a named error instead of saving | Pass |
| Phase 3 | Motion Library (list, form, preview) | Icon-only actions have an `aria-label`. The import field is labelled, errors show as text with `role="alert"`, and the preview iframe has a `title`. Built-in presets can't be deleted (Duplicate is offered instead) | Pass |
| Phase 3 | Older pages | Old entrance effects keep their fixed 32/40 px distances: "px" strings are screen px, plain numbers are design px. Found in Chrome: they first scaled with the screen (28.6 px at 1280 × 720). Fixed. The Hero's entrance renders from the same keyframes as before | Pass after fix |
| Phase 4 | Home sections (hero, obstacles, work, reels, brands, services, founders, finale) | Checked in Chrome at 1440 × 900 and 390 × 844 against the design, with and without reduced motion. Every section is drawn in its final, readable state; under reduced motion stages show their final state or switch step by step. Count-ups keep the real number for screen readers; the founders' story stays one sentence for screen readers while it lights up. Text below 24 px uses the approved small-text shades (founders signature `#1B8141`). Finale: band `#2CAA58`, footer line `#0D351F`, "Pause animations" button (44 px target that keeps the footer at its drawn height) | Pass |
| Phase 4 | Site header (Header Builder, Ekdanta setup) | Floating pill as drawn: 30 px menu gaps, 42 px "Become a big brand" button, 32 / 27 px logo. Found: Bootstrap primary buttons ignored the theme (blue), and the logo's per-device height was ignored. Fixed in the CMS (theme colours; per-device max height). Filled menu button gets an ink focus outline so it shows on the white pill | Pass after fix |
| Phase 4 | Contact Hero (Phone Dial) | The phone and chat bubble are pictures (`role="img"` with a description naming the number dialled; bubble `aria-hidden`). Under reduced motion the loops stop on a still frame (number typed, keypad showing) and the parts that leave as you scroll stay as drawn (new reduce mode "start") | Pass |
| Phase 4 | Contact Channels | The list is real buttons: tapping or pressing Enter on a channel jumps to its card; the current card has `aria-current="step"`. Only the current card is visible, so keyboard focus never lands on a hidden card. The rolling number keeps its real text for screen readers | Pass |
| Phase 4 | Visit Us (Map) | The map is one picture with a description; its labels are part of the illustration. Its small print uses the approved small-text shade `#6A736D` (was `#7B867F`, 3.5:1). The address is an `<address>` | Pass after fix |
| Phase 4 | FAQ Deck | Previous / next are labelled buttons (jump a card); the counter is a polite live region. Design difference, on purpose: the design hides the cards behind the front one from screen readers (`aria-hidden`); here every question and answer stays readable, in order, since none of them is interactive | Pass |
| Phase 4 | Forms → edit (steps, chips, hidden fields, after sending) | Found: field rows were labelled only by placeholders (WCAG 3.3.2) and the remove button had no name. Fixed: every control has a visible caption, the remove button an `aria-label`; settings that don't apply to a field type are hidden; "After sending" is a labelled group with helper text; a page link that isn't a page, section, web address, phone, email or WhatsApp link is refused with a field error | Pass after fix |
| Phase 4 | Brief Builder | Real form controls: each step is a `<fieldset>` with its question as the `<legend>`; chips are checkboxes / radios with labels (keyboard and screen readers get native behaviour), with the approved focus ring on the pill. Next stays `aria-disabled` until the step is answered; the step counter is a polite live region; focus moves to the new step. "Send" is a real link to WhatsApp, the brief is saved first (keepalive request). Without JS every step shows and the form posts normally, then opens WhatsApp. Found: focusing a chip scrolled the clipped stage sideways; fixed with `overflow: clip` on every Ekdanta stage | Pass after fix |
| Phase 4 | Services Hero (Orbit) | The orbit is decoration (`aria-hidden`); the rolling words are one sentence for screen readers ("We handle your branding, reels, …"). Loops stop under reduced motion and "Pause animations"; the parts that leave on scroll stay as drawn | Pass |
| Phase 4 | Expertise Cards | Each card is a link with a name ("See all Branding services") that jumps to its group in the Deep Dive (and to the section's anchor without JS). Found: the card label on the green card was 4.2:1; fixed with your approval (80 % opacity) | Pass after fix |
| Phase 4 | Service Deep Dive | Each group is a region named by its heading; the services are a real list with their one-liners; the tiles repeat them as pictures (`aria-hidden`). Group tabs are buttons with `aria-current`. Under reduced motion each panel switches in place and every tile shows its finished state. Found: two Hinglish lines below AA (white on green 2.7:1, orange on deep green 4.0:1 at 17 px); fixed with your approval | Pass after fix |
| Phase 4 | Process Path | The steps are an ordered list; nodes and the riding mark are decoration. Reduced motion shows the finished path, every step and the mark at the end | Pass |
| Phase 4 | Proof Carousel | Cards are a list of case studies with real headings and a list of what we made; pictures have descriptions. The counter is the step number. Found: the counter suffix was 2.9:1; the approved suffix shade applied | Pass after fix |
| Phase 4 | Pricing (No Fixed Packages) | The quote factors and plan items are lists; the tumbling packages and stamp are decoration (`aria-hidden`). Drawn in the final state, which is also the reduced-motion state | Pass |
| Phase 4 | Thank-you Hero | One `<h1>`; the received line is a polite status region and gets the visitor's local time (without JS it reads "just now"). The tick, rings, chips and live dot are decoration (`aria-hidden`). The opening plays once on load; under reduced motion the page starts in the finished state and the loops stop | Pass |
| Phase 4 | Next Steps Track | The steps are an ordered list; the current step has `aria-current="step"` and the counter is a polite live region. Track, marker and pulse are decoration. Reduced motion switches steps without tweening | Pass |
| Phase 4 | Save Our Number | The numbers are a list of tap-to-call links; the button downloads the contact card. The phone is one picture with a description (`role="img"`); its call screens are hidden from screen readers. Loops (ring, vibrate) stop under reduced motion; the phone is drawn saved | Pass |
| Phase 4 | While You Wait | Each card is one link, named by its label, title, text and link text; the photos, phone feed and notebook are decoration (`aria-hidden`). Under reduced motion the cards are dealt in, the photos fanned, and the feed and titles stop on their first item. Found: the Instagram card label was 4.35:1; fixed with your approval (`#633800`) | Pass after fix |
| Phase 4 | 404 Hero | One `<h1>`; the big number is one picture named by its code ("404"), the paper sheets, trail and pin are decoration. The opening (4s drop, "e" rolls in, text rises) plays once on load; under reduced motion it starts arrived, the loops stop and the blinking eyelid stays open | Pass |
| Phase 4 | Page Finder | Cards are links named by their title and text; their icons are decoration. The search box is a labelled `type="search"` inside `role="search"`; the result count is a polite status; results are plain links; the clear button has a name and returns focus to the box. The focus ring sits on the pill (the input has no outline of its own). Without JS the box stays hidden and the cards remain. Found: count text 3.1:1 and box outline 1.2:1; fixed with your approval | Pass after fix |
| Phase 4 | Report Broken Link | The chain is one picture with a description; the button is a real WhatsApp link that carries the address the visitor tried to open (on by default, a switch in the section). Drawn fixed; reduced motion shows it fixed with the loops stopped | Pass |
| Phase 4 | About Hero (Dictionary) | One `<h1>` named by the word (its letters are split for the animation and hidden from screen readers); the Devanagari spelling is marked `lang="hi"`; the meanings are an ordered list. The ledger is decoration. Drawn finished (highlight on, ledger open and written); the opening plays once; reduced motion starts finished. The ledger's handwriting font (Kalam, from the design) loads only on pages with this section. Phones (no design): the entry stacks above a smaller ledger | Pass |
| Phase 4 | Our Story | The five beats are steps (`aria-current="step"`), all real text in reading order. The counters are drawn with their final numbers; while they count they are hidden from screen readers, which read the final number in text. The founders' cards are figures with their names; photos are fields (the `[Photo: …]` text shows until one is added). Reduced motion switches beats without tweening. Phones (no design): founders above, beats below | Pass |
| Phase 4 | Four Promises | The tabs are buttons (steps, `aria-current="step"`) that turn the block to their promise; focusing one scrolls it into view. Each face is a heading and text (all four stay readable to screen readers; the big face numbers are decoration). Phones (no design): the block is drawn at 60 %, so its text has a floor that still renders at 13 px. Found: inactive tabs below AA; fixed with your approval | Pass after fix |
| Phase 4 | Team Roll Call | The roles (Collections → Team roles) are an ordered list, all text. The roll-call highlight is colour only and repeats nothing a reader needs; under reduced motion it stays off. Phones (no design): role over description in each row. Found: row numbers 3.9:1; fixed with your approval | Pass after fix |
| Phase 4 | Who We Work With | Numbers count up with the real value kept in text for screen readers (engine count-up). Logos are images named by the client; the industry cards are a list, each counting its clients from the collection. Under reduced motion the rows stay where drawn and the numbers still follow the scroll (not movement) | Pass |
| Phase 4 | Work Hero (Wall) | One `<h1>`; the wall of pictures is decoration (`aria-hidden`), filled from the Case studies and Reels collections. Loops stop under reduced motion and the wall stays where drawn. Phones (no design): text first, the wall clipped to the band below, buttons stacked | Pass |
| Phase 4 | Case Studies Scroller | The index buttons are steps (`aria-current="step"`); only the case in view can be read or focused (the others are `visibility: hidden` until their turn), and each "Read the full case study" link names its brand. Pictures are described. Found: dimmed index entries below AA on the case colours; fixed with your approval. Phones (no design): numbered index buttons (named by brand) above the picture and story | Pass after fix |
| Phase 4 | Reels Arc | Each phone is one link named "Watch … by … on Instagram"; the phones are steps, so focusing one scrolls it into the spotlight. The spotlight (size, brightness, ring, play button) is decoration; reduced motion leaves the arc resting. The counter suffix uses the approved suffix shade | Pass |
| Phase 4 | Client Logo Wall | Logos are images named by the client in a list. The filter is a labelled group of toggle buttons (`aria-pressed`); the count is a polite live region; filtered-out logos fade and then leave the accessibility tree. Without JS the filter is hidden and every logo shows; reduced motion moves logos without gliding | Pass |
| Phase 4 | Case Hero | Reads the case from the template page (`/work/{slug}`); one `<h1>` (the brand). The profile card's header is decoration; its grid picture is described. Previous / next are real links named with the case they open. Phones (no design): text, then a smaller card | Pass |
| Phase 4 | Case Overview | Three columns with their own headings; "what we made" is a list; client facts count up with the real value kept in text (non-numeric facts stay as written) | Pass |
| Phase 4 | Case Gallery Zoom | The grid picture is described; the guided zoom is scroll-linked and ends on the whole grid, which is also the reduced-motion and no-JS view. Found: the lit item's number 4.3:1; fixed with your approval | Pass after fix |
| Phase 4 | Case Results | Result cards are a list (value, measure, note); the quote is a `figure` with `blockquote` and caption. Found: the "[ + ]" placeholder 1.6:1; fixed with your approval | Pass after fix |
| Phase 4 | Next Case | A heading with the next brand, its story and a real link to its page (named with the brand); the grid picture is described | Pass |
| Phase 4 | Service Hero (Live Scene) | Reads the service from the template page (`/services/{slug}`); its colours and scene come from Collections → Services. One `<h1>`; "good for" is a list; the other services are a named `nav` of links with `aria-current="page"`. The six scenes are decoration (`aria-hidden`); their loops are Motion tab tracks and stop under reduced motion. Found: dimmed labels 3.7:1 on Branding; fixed with your approval | Pass after fix |
| Phase 4 | What's Included | A list of the service's items, each a heading and text; ticks are decoration. Drawn dealt and ticked | Pass |
| Phase 4 | How It Works | An ordered list of steps (the engine's steps, `aria-current="step"`). Future steps are dimmed only until reached (a scroll state; all are reached at the end and under reduced motion). Found: lit "STEP n" 4.3:1; fixed with your approval | Pass after fix |
| Phase 4 | Related Work | Case cards with described pictures and named links; services without cases yet show their `[Add …]` placeholder cards | Pass |
| Phase 4 | Service Pricing + FAQ | Factors are an ordered list; the questions are native `<details>` (keyboard and screen readers get native behaviour, and they work without JS). Found: factor numbers 4.2:1; fixed with your approval | Pass after fix |
| Phase 4 | Works Well With | Related services are links to their pages, on their own colours | Pass |
| Phase 4 | Blog Hero (Notebook) | One `<h1>`; the search is a real form (`role="search"`, labelled field) that filters the grid as you type and works without JS (`?search=`). The post stack and topic ticker are decoration; loops stop under reduced motion | Pass |
| Phase 4 | Featured Article | The newest featured post: an `article` with its heading, excerpt, byline and a named link; the cover has its media description | Pass |
| Phase 4 | Article Grid | Flows with the page. Topic chips are links (`aria-current` on the topic in view) that filter in place with JS and on the server without; the result heading changes with the search; cards are links with real titles; covers are described; tiles without a cover are decoration. Re-sorting uses View Transitions where available, skipped under reduced motion. Cards rise as each comes into view (the engine's enter tracks now play per element) | Pass |
| Phase 4 | WhatsApp Tips | Heading, text and a real WhatsApp link; the tips are an ordered list. The plane and its trail are decoration and hidden under reduced motion. Phones: the phone is drawn at 55 %, so its text has a floor that renders at 13 px (12 px labels), and three tips fit | Pass |
| Phase 4 | Article Hero (Typewriter) | The heading's name is the title (`aria-label`); the typed letters are `aria-hidden`. Static markup is the typed state, so no script or reduced motion shows the whole title, the swoosh drawn and the cover open. Share: real WhatsApp and LinkedIn links with names; Copy link is a button whose name changes to "Link copied" and a status line says so. The drawing's brochure and phone are pictures with descriptions. Phones: the drawing at 42 % with its messages left out | Pass |
| Phase 4 | Article Body + Reading Rail | The text is drawn once (one id per heading). The contents are a `nav` of links, `aria-current` on the heading in view; the rail is an `aside` with a name. Compare rows are a table with row, column-header and cell roles (the design had only `role="table"`). The first letter is the paragraph's own (`::first-letter`), so it is read normally. The theme's paragraph size no longer shrinks the article text (found in the browser, fixed). Scripts, inline handlers and `javascript:` links in a post body are dropped when it is drawn. Reduced motion: every block, tick, highlight and figure shows in its final state; the minutes-left count still follows the scroll. Phones: the rail stacks above the text, without the ring (the header's bar shows progress) | Pass after fix |
| Phase 4 | Keep Reading | Heading, a real link to all articles and article cards (the Article Grid's card). Related articles come first. Phones: the cards scroll sideways with snap, links stay in tab order | Pass |
| Phase 4 | Ponytail review (end of phase) | Cut: an unused collection-registry lookup, a one-caller model method, the tablet-composition CSS (no view draws one: tablets use the phone composition), an unused reduced-motion helper class, a class toggle no CSS read. Shared: the scenes' easing helpers (one module instead of 22 copies), the composition lookup (the engine hands it to each scene), the design-unit helper (`ek_u()` instead of a closure in 55 views). Tests, build and the preview pages re-checked after | Done |
| Phase 5 | Pages list: export and import | Each export icon has a name ("Export Contact", "Export Contact with media"), not just a tooltip. The import card has a visible label, a file input that accepts .json, help text tied to it (`aria-describedby`) and its error under it. A bad file shows one message and changes nothing (one transaction) | Pass |
| Phase 5 | Page settings: conversion tags | Labelled inputs with example placeholders, help text tied to them, errors under each field (an ID that isn't digits, or "AW-" plus digits, is refused). The group opens by itself when it holds values. The tags fire on the live page only, never in the builder preview | Pass |
| Phase 5 | Help → Ekdanta guide | One page: the guide (headings in order, tables with header cells), then the pages in build order and every section's fields and default motion, with a linked index. Markdown is rendered with its HTML escaped. Only for users who can manage pages | Pass |
| Phase 5 | Contact details from settings | Found: Contact Channels, the Contact Hero and Brief Builder call lines, the Home Hero WhatsApp label and Visit Us held typed copies of the numbers, so a change in Settings → Business would not reach them (the brief asks that it does). Fixed: {phone:1} / {whatsapp} / {email} in text and phone:1 / email: / office:1 in links, used by the design's defaults | Pass after fix |
| Phase 5 | Ponytail review (end of phase) | One walk over a section's media fields (export and import used two copies) and one for a style's background media. Seeder steps, link grammar, tokens and the guide each have a caller; nothing else to cut | Done |
| Phase 6 | Browser checks (tests/visual/check.mjs), every page | No console errors or failed requests; layout shift while loading 0.000–0.011 (under 0.1); no page scrolls sideways; no text runs into other text in any finished layout (reduced motion) at 1440 × 900, 1280 × 720, 390 × 844 or 360 × 640 | Pass |
| Phase 6 | JavaScript off | Found: sections whose items take turns on one stage (Work Showcase, Contact Channels, FAQ Deck, Proof Carousel, Our Story, Case Studies Scroller) showed only their first item. Fixed: each lists every item in a `<noscript>` block. FAQ answers in closed `<details>` open without a script | Pass after fix |
| Phase 6 | 360 × 640 (short phones), every section | The stage scales by height (u ≈ 0.76) while text keeps its 12–13 px minimum, so text grew into what sits below it. Found and fixed: Home Hero (buttons over the chips: the buttons follow the text; chips keep to one scrolling row on short screens), Big Brand Finale (footer line over the card), Visit Us (map over the buttons: the map gives way), Pricing (heading under the plan card, buttons off screen), Next Steps (cards overlapping, last one cut), Work Hero (wall showing through a button), Case Studies Scroller (button off screen), Case Hero (card over the buttons), Case Overview and Service Pricing + FAQ (text and opened answers cut off: on phones they flow with the page instead of pinning). 390 × 844 still matches the design | Pass after fix |
| Phase 6 | Motion on, every section at its start, ⅓, ⅔ and end (`tests/visual/sections.mjs`), 1440 × 900 (249 shots) and 390 × 844 (242 shots) | Compared with the design. Parts only cross while they move (the FAQ deck's thrown card, cross-fades in Contact Channels, Save Our Number and Report Broken Link, Team rows sliding in, logos flying onto the shelves); every resting state is clear. Sections whose parts build in with the scroll (Service Deep Dive tiles, Expertise Cards deal, What's Included) start empty and fill within the first sixth, as drawn | Pass |
| Phase 6 | Language of parts (WCAG 3.1.2), every page | Found: the Hindi words (विघ्नहर्ता, रिद्धि-सिद्धि, कर्ता-धर्ता, हमारा काम ही हमारी पहचान है।, शुभ आरंभ! and the Finale's footer line) sat in English text with no `lang`, so screen readers read them with an English voice. Only the About Hero's spelling was marked. Fixed where every section is drawn (`lang_parts()` in `render-section`): Devanagari in any field gets `<span lang="hi">`, so text an editor types later is covered too. Tags, attributes and script/style contents are left alone; no change on screen (pixel-compared) | Pass after fix |
| Phase 6 | Ponytail review (end of phase) | Cut: `mm:webp-media --dry` (the command only adds copies, nothing to preview). Tidied: a doc comment left above the wrong Media accessor. Found while reviewing: `lang_parts()` now also leaves `<svg>` contents alone, because an HTML `<span>` inside SVG text would break the drawing (no such text today; covered by the test). Visual tools, the noscript lists and the short-phone rules each have a caller; nothing else to cut | Done |
| Phase 6 | Ponytail audit (whole build) | Cut: the last `.ek-comp--t` selectors in ten rules (tablets draw the phone composition since Phase 4), an unused `export`, a hand-written filter where the collection scope exists. Found a gap, not a cut: Settings → Business → Reply time (asked for in the brief) had no reader; it is now the `{reply_time}` token, usable in any text (e.g. Next Steps' "[Add reply time]" chip), with a test | Done |
| Phase 6 | Ponytail debt | The marker deferring the dead shop CSS to this phase came due: 1,387 lines of rules that can only match shop classes no markup uses (products, product page, swatches, cart, checkout, filters, quick view, inquiry modal, product carousel, account menu, catalogue PDF viewer) are removed from `frontend.scss`. Every page compared pixel by pixel at 1440 × 900 and 390 × 844 before and after: identical (only the thank-you clock differs). Two markers left, both with a trigger (below) | Done |
| Phase 6 | Lighthouse, Home, after the Hindi marking | Found: layout shift rose from 0.001 to 0.06–0.09. Before the web fonts arrive, the hero's "रिद्धि-सिद्धि" broke across two lines; the new `lang` span made that reflow count. Root cause: the theme's font lists ended without a generic family (`'Hind'`), so the browser drew Times New Roman first, which wraps differently. Fixed in `ThemeService::fontStack()`: a list with no generic family ends in `sans-serif` (every site benefits). Rejected: preloading the fonts stylesheet (no change) and making it render-blocking (first paint 3.5 s). Now 90–92, layout shift 0.002 | Pass after fix |
| Phase 6 | Reduced motion, Work Showcase | Found: the first case appeared over the heading and the cases cross-faded mid-scroll. Fixed: the heading, then each case, switch in place, whole | Pass after fix |
| Phase 6 | Lighthouse, Home, mobile (performance) | Measured through a gzip proxy (tests/visual/gzip-proxy.mjs, as a production server compresses; the dev server does not): 66 at first (LCP 9.3 s, 1.9 MB). Fixed: images below the first screen load lazily; Ekdanta images use full-size WebP copies (`Media::web_url`, `php artisan mm:webp-media` for older uploads); the hero image loads first; Google Fonts and Font Awesome stylesheets no longer block the first paint; the header's WhatsApp icon is the design's inline chat icon; a favicon is set (browsers no longer fetch the 404 page as /favicon.ico). Now 92–95 (FCP 1.7 s, LCP 2.8 s, CLS 0.001, 455 KB). `sh tests/visual/lh.sh` | Pass after fix |
| P3 Phase 1 | Admin: every page (safety net) | A super admin opens every GET route under /cms (with one seeded record each, every form, every settings group): all 200. Found: the form editor crashed on every form (leftover markup, Phase 4.4); the Custom WhatsApp API settings tab answered 404 (the group pattern refused "_") | Pass after fix |
| P3 Phase 2 | Form builder: consent box | New field type "consent": one box, unticked, its label plus an optional note and link, and shorter phone wording. Required is checked on the server too ("Tick the box above to send."). A ticked box is kept as "Yes, {date, time UTC}: {the exact words shown}" in the submission, the enquiry, the submissions table and the CSV. Its admin settings show only for consent boxes, each with a visible caption | Pass |
| P3 Phase 2 | Brief Builder: last step | Checked at 1440 × 900, 390 × 844 and 820 × 1180 against `Contact.dc.html` (#c-brief). Real checkbox under the drawn box (Space toggles it, the label names it, the note is its description), orange ring with the ink halo on focus, the whole line is a 44 px target. Send stays disabled, focusable, with the reason in a polite live region: "Add your name and phone number to send.", then "Tick the box above to send.". Name and phone required. Phones and tablets held upright: short wording, name and phone side by side, no summary. Found: the box's words took the theme's label font (Poppins bold); now Hind regular as drawn. The WhatsApp message is unchanged | Pass after fix |
| P3 Phase 2 | Cookie bar | The design's ck-card: a slim white pill (desktop, laptop, tablets), a white card on phones; "Allow all" dark green, "Only necessary" outlined, both 44 px tall; link in the approved small-text green `#1B8141`. A region named "Cookie choices", not a dialog: it takes no focus on load and traps none; "Cookie settings" brings it back and moves focus to it, and focus returns there after a choice. It sits at the bottom, clear of the skip link. Its entrance (600 ms, 1.2 s in) is off under reduced motion and "Pause animations" | Pass |
| P3 Phase 2 | Tracking tags | With no choice or "Only necessary", `/` and `/thank-you` contain no Analytics, Tag Manager, Meta Pixel or Google Ads tag (CookieConsentTest). After "Allow all" they all load, Google's behind Consent Mode v2 (denied by default, then granted). Never in the builder preview. Scripts an editor marks `<script type="text/plain" data-tracking>` run only after "Allow all". Settings → Cookies off: tags load as before, no bar | Pass |
| P3 Phase 2 | WhatsApp Tips small print | "You join by sending us the message yourself. Leave any time by replying STOP." followed by a "Privacy Policy" link (new link fields, mint `#8FE3AE` on the dark card) | Pass |
| P3 Phase 2 | Ponytail review | Cut: the Send button's own copy of "what is missing" (missing() now returns the box to focus); the unused "on" consent value | Done |
| P3 Phase 3 | Skip link | "Skip to main content" is the first focusable element on every public page, the error pages included: hidden above the screen until focused, then a dark pill at the top left over the header, orange ring; Enter moves focus to `<main id="main" tabindex="-1">` (checked at 1440, 1536, 820 and 390 wide). Its slide is off under reduced motion | Pass |
| P3 Phase 3 | Big Brand Finale footer | As drawn: wide screens two rows (page links from "Ekdanta main menu" on the left; Privacy Policy, Terms of Service, Cookie settings on the right; the legal line and the tagline below); phones and tablets held upright three lines. Links in Poppins 600 with 44 px targets that don't move the layout. "Pause animations" (WCAG 2.2.2) stays, beside Cookie settings. Two navigation landmarks: "Footer" and "Legal". Found: on phones the taller footer ran past the stage; the card's three buttons wrapped (325 px of buttons in 318). Fixed: 10 px button sides (drawn 12) keep them on one row as drawn, and the footer fits at 390 × 844 | Pass after fix |
| P3 Phase 3 | Settings → Business: legal entity | Legal name, Trade name, Constitution and Registered address beside the GST number, each labelled, with hints naming the tokens ({legal_line}, {gstin}, {registered_address}) | Pass |
| P3 Phase 3 | Settings → Cookies | Labelled fields; a value never saved shows the wording the site uses (the field's default), so what the admin sees is what visitors see | Pass |
| P3 Phase 3 | Ponytail review | Nothing to cut: each addition has its caller. The old "Cookie settings" label setting was dropped while building: the Finale owns that button | Done |
| P3 Phase 4 | Legal pages (Privacy, Terms), every section | Checked at 1440 × 900 and 390 × 844 at each section's start, ⅓, ⅔ and end against `Privacy.dc.html` and `Terms.dc.html`, and in the browser checks at all four sizes: no errors, no overlaps, layout shift 0–0.001, readable without JavaScript. One `<h1>` per layout. Hero: the picture is decoration (hidden from screen readers), the heading rises line by line, under reduced motion everything is drawn finished and the rings stop. In Short: the cards are headings (h3) in a stack; card numbers are decoration. Full text: numbered `h2`s with ids, "On this page" is a labelled navigation whose current link gets `aria-current`; on phones its rows are 44 px tall. The phone bar under the header is decoration (the contents list says the same). Questions: a description list; buttons 46–54 px | Pass |
| P3 Phase 4 | Contrast inside the legal boards | Card numbers are drawn `#7B867F` at 14 px (3.4:1 on the light card, 4.0:1 on the dark one): they take the approved small-text shades instead, `#6A736D` and `#8A968F` (4.6:1, 4.9:1). Heading numbers drawn `#2EB45D` (2.9:1, 34 px bold) take the approved large green `#1E8E47`; the rail's question link and the phone contents numbers `#1B8141`. Everything else as drawn | Pass (approved shades) |
| P3 Phase 4 | Reading time | Worked out from the page text as the articles are (200 words a minute): Privacy 4 min, Terms 3 min. The boards show 7 and 6; edit the hero's date line to write a number instead of {minutes} | Note |
| P3 Phase 4 | Ponytail review | Cut: an unused variable, the icon labels typed twice, a one-use variable | Done |
| P3 Phase 5 | Founder photos | In the Media Library (Ekdanta folder) as `ekdanta/founder-vaishali-hirpara` and `ekdanta/founder-dishant-bhagat`, described "Vaishali Hirpara, founder of Ekdanta" and "Dishant Bhagat, founder of Ekdanta"; filled into the empty photo fields of Our Story (About) and Founders Story (Home), and the defaults of new sections. Drawn with their description and cropped as the boards (`object-position: center 22%`) | Pass |
| P3 Phase 5 | Reel posters, decorative pictures | Each reel poster described "Reel by Ekdanta for {brand}: {title}" from its Reels item (where empty). On the page the reel cards are links named after the reel, so the poster inside stays `alt=""`. New Media Library switch "Decorative": no description, not flagged as missing one; set on the e-mark and the two elephant layers. Checked on all 13 pages: all 43 places these three are drawn have `alt=""` | Pass |
| P3 Phase 5 | Reduced motion, count-ups | Found: under reduced motion the numbers that count up (Home founders and brands, About, case results) stopped about a third of the way (3+, 3,301+, 15+): stages are not pinned then, so the scroll never ran through their range. Fixed: under reduced motion they show their final number at once, as the boards' reduced state does. All 16 count-ups checked | Pass after fix |
| P3 Phase 5 | Services count | 26 services, 24 in the deep dive (six per group, marked "in the grid"). The other two, Branding and packaging and Product shoots and reels, are services with their own detail page kept out of the grid. No duplicates; nothing deleted | Note |
| P3 Phase 6 | Screen fit in the engine | The "Ekdanta screen fit, v2" snippet (Theme Customizer → Custom CSS/JS; copy in `docs/screen-fit-v2/`) now lives in the engine: `motion/fit.js` measures, `scss/ekdanta/_fit.scss` moves, and each section type lists the parts it anchors by hand (`fitParts()`, the snippet's 23 overrides). Compared on the preview copy with the snippet removed: all 13 pages, a screen at a time, at 1536 × 735, 1536 × 680, 1440 × 900, 1180 × 820, 1920 × 1080, 820 × 1180, 390 × 844 and 360 × 640 (1,027 shots): identical apart from the thank-you clock and two late-loading images. The snippet was removed from the main site's Theme Customizer on 31 Oct 2026 with your OK; Theme Customizer → Backups → "Before removing Ekdanta screen fit v2 (31 Oct 2026)" brings it back | Pass |
| P3 Phase 6.2 | Tablet held upright | One definition of "tablet" everywhere (layouts, motion, pinning, header, article text): 768–991 px wide, or held upright up to 1366 px tall. A 1024 × 1366 tablet now gets the tablet layout instead of the desktop one with empty bands. Home, Services, Contact and Thank you: the phone layout, larger and centred. The other nine pages and the Big Brand Finale: the phone layout widened to the screen (724 px column on 820 wide; `ek_x()` / `--ux`), with blog cards, Works Well With, the legal contents and the legal term rows in two columns. Article and legal text as the Blog-Post tablet board (724 px column, 19 px body, 34 px headings, reel ideas two by two). Header as the tablet boards: logo, dark "Become a big brand", green WhatsApp, menu button, 52 px buttons | Pass |
| P3 Phase 6.2 | Tablet tab | Section editor and Block Library: the Tablet and Mobile tabs show the device's own values, with the value an empty field uses in grey ("Same as Mobile: …"). An empty Tablet field uses the Mobile value, then the Desktop one. Before, the tabs showed the inherited value as if it were set, so saving copied it (the Finale and WhatsApp Tips hold such copies: content task). A section draws a tablet layout of its own only when its tablet words differ from the phone's. Motion's Tablet tab follows Mobile until edited | Pass |
| P3 Phase 6.2 | Checks at 768 × 1024, 820 × 1180, 1024 × 1366 | `EK_SIZES=820x1180,1024x1366,768x1024 node tests/visual/check.mjs`: 13 pages, no errors, overlaps, sideways scroll, unnamed controls or skipped headings. Found: Thank you shifted 0.14–0.16 while loading (0.12 at 1536 × 735, About 0.12 too): full-screen background layers were widened by screen fit after the first paint. Fixed: those layers are marked in the markup and the fit CSS starts from the centred gaps, so they are in place at once (Thank you 0.01–0.02, About 0.001, Home 0.002–0.03). Found: the sample article's picture pointed at the old port 8000; the Wide figure block now writes a path without the address (preview fixed, main: content task) | Pass after fix |
| P3 Phase 6.3 | Small phones (360 × 640, 375 × 667) | Home hero: the chips scrolled sideways on short phones; now they wrap, and the headline block spans the screen (20 px margins) so they wrap two to a row and the buttons stay clear of the torch. Every page at both sizes: nothing runs off the screen except the carousels' side cards (by design), no overlaps (`EK_SIZES=360x640,375x667,390x844`). Found: two labels with an 11 px floor (proof cards, article cards): now 12 px. Footer "Blog" link 43 px wide and the cookie bar's Privacy Policy link 23 px tall: both now 44 px targets | Pass after fix |
| P3 Phase 7 | Feature tests | Admin safety net (every `/cms` page opens), consent on the brief, cookie gating and Consent Mode, skip link, the Finale's footer links, `/blog` from the builder or the built-in blog, and new: `php artisan ekdanta:seed --with-pages` run twice changes no row in any table and adds no file. 465 PHP tests, 28 JS tests | Pass |
| P3 Phase 7 | Screens | Home, Contact, Privacy and Terms at 1440 × 900, 1536 × 735, 1180 × 820, 820 × 1180 and 390 × 844, About and Work at 820 × 1180, every section at its start, a third, two thirds and its end (`EK_CONSENT=necessary node tests/visual/sections.mjs …`; files `tests/visual/shots/sections/p7-*`). Found: the Work client logo wall filled half the widened tablet column (tile positions in CSS used `--u`): now `--ux` | Pass after fix |
| P3 Phase 7 | Keyboard | `node tests/visual/keyboard.mjs`: Tab through all 13 pages at 1440 × 900 and 390 × 844; every stop must be on screen, not transparent, with the orange ring. Found and fixed: (1) the header and full-screen menu had the browser's ring, not the approved one (the ring was scoped to the sections); (2) a focused part inside a pinned stage was scrolled to with `behavior: 'auto'`, which follows Bootstrap's smooth scrolling and lost to the browser's own scroll (Finale card, Work showcase cases): now `instant`; (3) focus scrolled to the end of a part's scroll tracks, including the ones that take it away (hero links on nine pages were focused faded out): now the part is shown between where it has come in and where it starts to leave; (4) Home hero buttons before the beam opened: focus in the hero opens it; (5) a pinned stage left partly below the screen, and sections that aren't pinned skipped: handled. Result: 944 focus stops (544 at 1440 × 900, 400 at 390 × 844), every one on screen, opaque and ringed | Pass after fix |
| Fixes, Nov 2026 | Screen fit gaps (1) | Process Path's step cards above the path were lost on desktop layouts: the fit's translate made the zero-height list of steps their containing block. The engine now gives a wrapper with nothing in flow the frame's box (`data-ek-box`). Legal In Short's four cards split two left, two right on wide screens: a new anchor, D, spreads a row evenly from the left pin to the right one (Legal In Short's cards use it). Checked at 1536 × 735 and 2560 × 1440 with the sections' Extra CSS removed (preview copy); the Extra CSS on the main site was removed after | Pass after fix |
| Fixes, Nov 2026 | Phone menu (2) | The open menu keeps the header pill on top (logo, green WhatsApp, black close button, which takes focus); each link ends in a grey arrow; the header's menu button reads "Close menu" while it is open. Checked at 390 × 844 and 820 × 1180; Esc closes it and returns focus | Pass after fix |
| Fixes, Nov 2026 | Services wording (3, 4, 5) | New optional fields, each falling back to the old one: Service groups → "Services page: description in the deep dive" and "card text on phones and tablets"; Services → "name on its group card" (desktop, phones). Repeaters can now vary by device row by row: Process Path's steps show on the Mobile and Tablet tabs with the desktop words in grey, and only the fields filled there count. `ekdanta:seed` fills the design's wording only where the field is empty and the text it varies is still the design's | Pass |
| Fixes, Nov 2026 | Small phones (6) | 360 × 640 and 375 × 667: Expertise Cards keep their "See in detail" footer (closer lines, measured: 0 px over on every card); While You Wait shows one notebook title at a time (two lines, ellipsis); Team Roll Call's role descriptions wrap to two lines (a role whose title also wraps runs a few px past its pill); Case Hero's buttons stay on one line each and wrap below each other, and the breadcrumb's "Case study 05 of 06" is for screen readers only beside the 05 / 06 switcher | Pass after fix |
| Fixes, Nov 2026 | Previews (7, 9, 10) | One check for a preview (`gsm_previewing()`: ?preview=1 and an editor): /blog?preview=1 previews the Blog page built in the builder, draft or not; every list built from posts (Blog Hero, Featured Article, Article Grid, Keep Reading, the 404 finder) includes draft and scheduled posts in a preview; the 404 finder searches draft pages too. Never on the live site | Pass |
| Fixes, Nov 2026 | Pictures in text (11) | The editors' picture upload returns a path (/uploads/…), not an address, so text keeps its pictures when the site moves host or port | Pass |
| Fixes, Nov 2026 | Article lede (12) | Posts → "Lede": the line under the title on the article page; empty, the excerpt. Filled on the sample article (Blog-Post board) only while empty | Pass |
| Fixes, Nov 2026 | Keyboard and screen readers (13, 14) | After a cookie choice made from the bar, focus goes to the button that opened it, or to the page's main content (not back to the top). 33 decorative inline SVGs in the Ekdanta sections are hidden from screen readers (none named a control) | Pass after fix |
| Fixes, Nov 2026 | Admin (15, 16) | Block Library: menu fields list the menus (the Finale's "Footer: page links"). Menus editor: "Add Item" works again (its fields were not inside their form since the start) | Pass after fix |
| Fixes, Nov 2026 | Motion (17, 18, 19) | Reduced motion: a scroll timeline starts at its finished state, not only after its section's first scroll update (the Client Logo Wall showed nothing for about a second when a page opened at it). "When it scrolls into view": a part plays when the box it has before any transform comes into view, so a part that starts off screen, outside its stage or at zero size still plays. Motion's Tablet tab starts from the phone design, not from the Mobile tab's edits | Pass after fix |
| Fixes, Nov 2026 | Keyboard on phones, again | `keyboard.mjs` at 390 × 844 after Claude in Chrome's phone conversions (sections that play as they scroll into view, not pinned): the Finale's numbers and a part on 11 pages were focused while still invisible, during a smooth focus scroll of up to 2.5 s. Now focus inside a part that has not played yet shows it finished at once, and an off-screen focused element in a section that isn't pinned is brought into view at once. Result: every stop on all 13 pages at 390 × 844 and 1440 × 900 on screen, opaque and ringed | Pass after fix |
| Fixes, Nov 2026 | Current page in the menu (8) | A page below a menu item marks it: case studies mark Work, service pages Services, articles Blog (Home marks only the home page) | Pass |
| Fixes, Nov 2026, round 3 | Case Hero Instagram card (1) | With the case's "Instagram profile link" filled, the profile card is a link to it (new tab, `rel="noopener"`), named "Follow {name} on Instagram" (Case Hero → "Profile card: name read by screen readers…", filled by `ekdanta:seed` where missing); empty, it stays a drawing (no link, no role). The link is the card's outer box, which phones don't scale, so its focus ring keeps 3 px and follows the card's corners | Pass |
| Fixes, Nov 2026, round 3 | Team Roll Call on short phones (2) | Phones: the bands flow in a column, each at least the drawn 62 and as tall as its text plus 5 padding; on screens up to 700 px tall the descriptions use the 12 px caption floor and the gaps close to 6. Measured: 360 × 640 every band holds its text with ≥ 4 px to spare (row 04 grows to 67 px), the last band ends 24 px above the screen's bottom; 375 × 667 57 px; 390 × 844 unchanged except row 04 (+4 px) | Pass after fix |
| Fixes, Nov 2026, round 3 | /favicon.ico (3) | Serves the Settings → Branding icon (PNG, cached a day); 404 only while none is uploaded. The admin layout links the same icon (the login page already did) | Pass after fix |
| Fixes, Nov 2026, round 3 | "When it scrolls into view" in scaled groups (4) | The part's place is now its offset in its offset parent, carried by that parent's on-screen box (stage, screen fit, scale) plus its own fit translate; its own motion transform still doesn't count. Cause on Blog Weekly Tips: the tips sit in a phone drawn at 0.55, so summed offsets put tip 3 far below where it shows. 390 × 844: tip 3 now starts at an on-screen top of about 700 of 844 (was about 240 px of scrolling later). Once a part has played for good it is no longer measured | Pass after fix |
| Fixes, Nov 2026, round 3 | Contact card address (5) | An address in the Indian form "…, City, State PIN" goes into its ADR parts (street; city; region; postcode; India), commas escaped as vCard requires (`\,`); any other form stays whole in the street part, as before | Pass |
| Fixes, Nov 2026, round 4 | Case Studies Scroller, any number of cases (1) | Desktop: the index keeps a box down to 870 of 900 and, when the cases don't fit, the engine scrolls it so the current case sits in its middle (any steps list longer than its box); a wheel over it still scrolls the page; the edges fade what has scrolled past. The "CASE STUDIES · n / N" label sits at least 96 px from the top (was 85 at 1536 × 680, under the pill's 77). Phones: pills keep 48 units, may close to 40 px, then the row scrolls sideways with the same centring; the row reaches into the screen's right gap. Measured with 7 and 8 cases (preview copy, the section's list set and restored) at 1536 × 680, 1366 × 768, 1280 × 720, 1440 × 900, 360 × 640 and 390 × 844: the current tab inside the box at the first and the last case, nothing past the screen; 7 pills fit without scrolling at 360 and 390 | Pass after fix |
| Fixes, Nov 2026, round 4 | Brief Builder phone number (2) | Cause: the field's pattern had unescaped brackets, which browsers (v flag) reject and then ignore; the server took any digits. Now one rule (`FormField::PHONE_PATTERN`) in the field and on the server for every form's phone field: 10 digits, or + and 8–15 digits, spaces, brackets, dots or dashes between. In Chrome: "12" keeps Send disabled with "Add a 10-digit mobile number, or + and your country code." (Brief Builder → new hint field), a 10-digit number enables it; the server answers the same message | Pass after fix |
| Fixes, Nov 2026, round 4 | Work Showcase with "Pause animations" (3) | Not reproduced. Paused by the button after loading, remembered across a reload, and paused from the Finale footer then scrolled back up, on the preview copy and the main site, 1440 × 900 and 390 × 844: the intro shows as the section arrives and through its first 800 design px, then gives way to the first case, as designed. Kept on screen longer it covers the cards (checked). The hidden composition's copy (the desktop one on a phone) stays at 0: it is not displayed | No change |
| Fixes, Nov 2026, round 4 | "When it scrolls into view" without a scroll (4) | While a section is on screen and a part still waits, the engine looks again every 250 ms, so a card that slides in carries its parts in without the next scroll. 390 × 844, stopping at each 211 px for 2.6 s: on the old engine the Brief Builder's walker (on entry, as on the main site) stayed invisible mid-screen; now no part is left invisible on screen on Services or Contact, except in the bottom 80 px (where it waits by design) and Pricing's packs and stamp after they fall away | Pass after fix |
| Fixes, Nov 2026, round 6 | Case studies without results yet (1, blocks launch) | Only what a case has filled in shows. Home Work Showcase and Work Case Studies Scroller: no RESULT row without "Result number (Home)". Case Results: the line, each card with a number, the quote (a missing name or role leaves just the rest); heading, cards and band are one column, so a missing part leaves no gap; without a quote the desktop column is centred; with none of them the section leaves itself out, like Related Work. Checked on the preview copy with four mixes (nothing; line + two cards + quote without a name; cards + line, no quote; quote only) at 1440 × 900, 820 × 1180 and 390 × 844; with everything filled the desktop layout is unchanged and phones put the band 32 units under the quote | Pass after fix |
| Fixes, Nov 2026, round 6 | Links to the six service pages (2) | Service Deep Dive: under each group's text, a link to every service of the group with Has its own page (also those not in the grid: Branding and packaging, Shoots and reels), while the Service template page is published; full names on desktop, short names on phones. The panel's text colour (6.9:1 to 18.7:1), underlined, 44 px targets kept off the layout. Short phones (≤ 700 px tall): the tiles start 38 units lower and are 8 shorter, and the links leave out their arrows, so nothing meets the tiles (360 × 640 to 412 × 732 checked). Keyboard: the engine now moves a stepped stage back to an earlier step too, so Shift+Tab never lands on a link hidden under a later panel (old engine: 5 of 6 hidden, now 0, with and without motion) | Pass after fix |
| Fixes, Nov 2026, round 6 | Sitemap (3) | Lists every published case study and every published service with a page while its template page is published, with each item's "include in sitemap" and noindex, lastmod = the item's last change; /blog once (the page; the posts listing only when no page has that address). Any page, post or item save (and its SEO tab) drops the cached sitemap, so new items show at once | Pass after fix |
| Fixes, Nov 2026, round 6 | 404 hero under the header (4) | Digits, badge, heading, text and buttons are one column, centred between the header and the "?" pin with at least 48 px under the header on desktop (32 phones and tablets) and 16 above the pin; the drawing sits on the screen's bottom edge and, on short desktop screens, shrinks just enough for that (1440 × 900: 5 %). The trail layer stays in the drawing's frame (it was widened to the screen from the left, so on wide short screens the pin drifted under "Search the site"). The "e" now scales with the 4s on upright tablets (it was 1.6× and touched the badge at 768 × 1024). Gap under the header: 48–54 px desktop, 70–86 tablets, 39–61 phones at the nine sizes asked | Pass after fix |
| Fixes, Nov 2026, round 6 | Organization Schema setting (5) | Printed on every page beside the page's own, left out when empty or not valid JSON, and left out where the page's own schema already describes the same business (same @id, url or name: Home's ProfessionalService) | Pass after fix |
| Fixes, Nov 2026, round 6 | Share images (6) | The SEO tab's image, else the post's featured image, else the item's picture (a case study's Instagram grid; services have no picture field, so they use the default), else Settings → SEO's default. og:image:width and :height always (the default is measured), og:image:alt and twitter:image:alt when the image has a description; posts are og:type article | Pass after fix |
| Fixes, Nov 2026, round 6 | Article schema (7) | Every post (template page and the blog's own view) prints BlogPosting: headline, description, image, datePublished, dateModified, author (a name ending in "team", or none: the business as an Organization; anyone else a Person), publisher with the Dark Logo, mainEntityOfPage | Pass after fix |
| Fixes, Nov 2026, round 6 | Designed 404 for missing records (8) | A ModelNotFoundException (firstOrFail) on a GET is handled like any not-found address: the designed 404 page with a 404 status, logged in the 404 manager | Pass after fix |
| Fixes, Nov 2026, round 7 | A section with nothing to show (1, blocks launch) | The section wrapper renders the section's own view first; when it is blank there is no wrapper, motion JSON, pin length, background, overlay or custom code (any type: Case Results without results, Related Work without cards), and the section comes back by itself once it has something. Main site after the placeholders were emptied: no Case Results on the six case pages, no Related Work on Branding and packaging, Website development and CRM and apps (Meta ads keeps its own). Neighbours meet with no gap and every pinned stage sits at the top when its section is reached, at 1440 × 900, 768 × 1024 and 390 × 844, motion on and paused | Pass after fix |
| Fixes, Nov 2026, round 7 | Deep Dive heading on phones (2) | Cause: the head block's line box was the page's 16 px × 1.5 (24 px), not scaled with the drawing, so on phones below 390 × 844 the heading slid into the tagline (−7.6 units at 360 × 640, −3.4 at 360 × 740). Phones: the kicker is its own line, 20 units tall, so the heading sits 104–148 and the tagline stays at 152 at every phone and tablet size (360 × 640 to 412 × 915, 768 × 1024); links and tiles unchanged; desktop unchanged | Pass after fix |
| Fixes, Nov 2026, round 7 | Media changes on cached pages (3) | Updating or deleting a media item drops the cached page renders and the header and footer, so a new description, title or file shows at once (media 70's alt now on / and /about) | Pass after fix |
| Fixes, Nov 2026, round 8 | Top labels under the header on short phones (1) | One rule for every pinned stage on phones: the drawing is at most as big as leaves its first line of text (drawn from 80 units down) 8 px under the header pill (bottom edge 67 px) with the drawing on the screen's bottom edge, and sits no higher than that; fit.js no longer re-centres phone parts (they were always centred, so nothing else changes). Sections in the page flow (article hero) keep their scale. Header to first text, before → after, 360 × 640: Deep Dive −5.8 → 7.5 px (12 px text in its line), Case Studies Scroller −6.3 → 8, Blog hero −6.3 → 8, page heroes −3.3 → 10.9, Reels Carousel −5.8 → 7.4, Proof Carousel −1.8 → 12.4; 375 × 667 all ≥ 7.6; 360 × 740 all ≥ 8; 390 × 844 and up, tablets and desktop unchanged (the scale cap starts below 791 px tall). Deep Dive still fits: text 4 px over the tiles, the tab bar on screen (its 38 px minimum keeps it on the bottom edge, as before) | Pass after fix |
| Fixes, Nov 2026, round 9 | Big Brand Finale footer cut off on phones (1, blocks launch) | Cause: on phones the card and footer had a fixed box (376 units down to 16 above the frame's bottom); text at its minimum size, and the three buttons wrapping onto two rows, made them taller than that, and the stage clipped the rest. Phones now: the heading and the card-and-footer column flow and the stage grows to hold them; it pins as before and at the very end of the page scrolls up by what it grew. Measured at the very end (footer faded in) on /, /services, /contact, /privacy-policy and a post, at 360 × 640, 375 × 667, 360 × 740, 360 × 780, 360 × 800, 375 × 812, 390 × 844, 393 × 873, 412 × 915, 414 × 896 and 430 × 932: every footer line on screen with 12 px or more under it (55 of 55; was up to 76 px past the edge). Same with "Pause animations". Where it already fitted (390 × 844 and up) nothing moved; tablets and desktop unchanged | Pass after fix |
| Fixes, Nov 2026, round 9 | Blog hero card stack over the search box on short phones (2) | Phones: the stack sits where drawn or 26 units under the search form, whichever is lower, so a heading and text at their minimum size push it down. Search box to stack: 19 px at 360 × 640 (was −8), 20 at 375 × 667 (was −4), 23 at 360 × 740, 24 at 360 × 800, 28 at 390 × 844 and more above; the stack stays clear of the topic ticker (79 px or more). 390 × 844, tablets and desktop: the stack where it was | Pass after fix |
| Fixes, Nov 2026, round 10 | Expertise cards centred (1) | The card row is fit C (was L): its middle is 2–4 px from the screen's centre at 1520 × 700, 1366 × 657, 1280 × 600, 1440 × 900, 1920 × 1080 and 1024 × 768 (was −202 at 1520 × 700). Heading L, text R, hint C as before; tablet and phone unchanged | Pass after fix |
| Fixes, Nov 2026, round 10 | Deep Dive tiles on the right (2) | Desktop tiles are placed from the panel's right edge, so the grid's right edge is the right content edge (96 units in) at every desktop size (1448 at 1520 × 700, 1805 at 1920 × 1080); the text keeps the left, open space in the middle. The wipe opens from the tiles, as drawn; what is drawn in the full-screen panels keeps the drawing's frame vertically | Pass after fix |
| Fixes, Nov 2026, round 10 | Service page navigation (3a–3d, 7) | Deep Dive links are pills in the "ALL SERVICES" style (.ek-pills: outline in the panel's text colour, so all four panels read; hover fill; site focus ring; 44 px targets), short names; on phones the tiles start a little lower so the pills never meet them (8 units or more, 360 × 640 to 430 × 932; Digital keeps one row). New section type Ekdanta · Service Pages (not placed: Claude adds it in the CMS). Header: an item with sub-items stays a link to its page; a caret button (aria-expanded) and mouse hover open a white card (Esc, leaving, focus out or a tap outside close it; a fade that reduced motion and Pause animations switch off; never clipped; the header does not move). Phone menu: a 44 px button beside the item shows its sub-items, indented, 44 px rows. Menus → item → Fill with: Service pages / Blog topics build the list from the content; Blog Category links (?category=) filter the Ekdanta grid too | Pass after fix |
| Fixes, Nov 2026, round 10 | Process Path marker on the line (4) | The marker layer is fit C, like the path: marker centre minus line point 0, 0 px at five points of the scroll at 1520 × 700, 1366 × 657, 1280 × 600, 1440 × 900 and 1920 × 1080 (was −193 px at 1520 × 700) | Pass after fix |
| Fixes, Nov 2026, round 10 | Work hero text on the left (5) | The text column and "SCROLL TO EXPLORE" are fit L: the heading starts where Home's does at every desktop size; the collage stays right, clear of the text | Pass after fix |
| Fixes, Nov 2026, round 10 | Blog topic band full width (6) | The band is fit SX: 0 to the screen's width at every desktop size; the marquee's text always reaches past the right edge (2560 wide too) | Pass after fix |
| Fixes, Nov 2026, round 10 | Room under the header on short desktops (8) | Desktop, like round 8's phone rule: the drawing of a pinned stage is at most as big as leaves a line drawn 100 units down 24 px under the header, sitting on the screen's bottom edge; 1440 × 900 and taller unchanged. Screen fit no longer re-centres parts (it only ever did when a drawing was moved). First lines at 1520 × 700, 1366 × 657 and 1280 × 600: 21 px or more (Brand Shelves, drawn at 98) to 60; the Reels Carousel heading moves 16 units lower on desktop (also at 1440 × 900, where it sat 8 px under the header): 22–24 px. Contact: phone, rings and bubble 30 units lower on desktop: 40–78 px under the header, 37 px or more above the bottom edge at every desktop size | Pass after fix |
| Fixes, Nov 2026, round 10 | Paper plane on its trail (9, 10) | The plane is fit C, like its dotted trail: 0–1 px from the trail through the flight on Privacy and Terms at every desktop size, landing 10–11 design px from the tip at all of them (as at 1440 × 900) | Pass after fix |
| Fixes, Nov 2026, round 10 | Service hero positions (11) | Text and the "ALL SERVICES" row fit L (the row's width had centred the whole hero), the art and its glow fit R: the heading starts where Home's does and the art keeps its right inset at every desktop size | Pass after fix |
| Fixes, Nov 2026, round 11 | Expertise Cards link inside the cards (1) | Desktop: the four cards are one grid row, so they grow to the tallest one's text (at its minimum size on short screens) and stay one height; "See it in detail →" keeps the drawn 26 units under it. Screens 700 px tall or less: the row starts a little higher and the space inside is tighter; the hint stays 20 px under the cards. Hint bottom: 596 of 700 (1520 × 700), 576/600, 579/657, 574/646; 1440 × 900 and 1920 × 1080 unchanged; the row stays centred (−2 px). The fan and flip are unchanged | Pass after fix |
| Fixes, Nov 2026, round 11 | Service Pages as cards (2, design) | A card per service page, in the collection order: the service's icon on its hero colours (Services → card icon; empty: the one matching its hero scene), its name, its one-liner (else its promise; two lines at most) and "Explore →" (a section field). Desktop three across, tablets two, phones one compact column (icon left, arrow right). White, 22 px radius, hairline border and a long soft shadow; hover lifts 4 px, deepens the shadow, turns the border green and slides the arrow (no movement with reduced motion or "Pause animations"); site focus ring; the whole card is the link (44 px or more). They rise one after another as they come into view. Cards to "HOW WE WORK": 154 px at 1520 × 700 (was 226), 147 at 1280 × 600, 151 at 1366 × 657, 166 at 1440 × 900; Process Path unchanged | Pass after change |
| Fixes, Nov 2026, round 11 | Deep Dive service buttons (3, design) | Solid buttons with an arrow: ink with white text on the light and green panels, white with ink text on the dark ones; hover green (white on the green panel). A group with one page shows its full name, Digital's three use short names. Desktop: the text, buttons and services list are one column, so the list always follows the buttons; on short screens it widens (13 px text wraps onto fewer lines) and stops short of the tiles. Every panel, every desktop size: text to buttons 20 px or more, buttons 40 px or taller, buttons to list 24 px or more, list to tab bar 25 px or more (1280 × 600: 26 / 26 / 45 / 45). Phones and tablets: no spare height above the tiles, so the drawn pill size (28 units, a 44 px target), solid, one row in every panel, 7 px or more above the tiles (360 × 640 to 820 × 1180) | Pass after change |
| Fixes, Nov 2026, round 11 | Deep Dive tile art inside its tile (4) | Cause: the art is drawn in design units but its text keeps a 12–13 px floor, so at 1280 × 600 (0.625 px a unit) the text was ~90 % bigger than drawn. On desktops 640 px tall or less the art (aria-hidden artwork) is laid out as at 1520 × 700, where it fits, and scaled to its tile. Short phones: the tiles were made shorter in round 8 while their art kept its size; the art now scales with them, so a two-line caption no longer meets it (Conversion optimisation). All 24 tiles at 10 sizes: nothing past a tile's edge or over its caption, except the funnel's dots, drawn falling in from above at every size | Pass after fix |
| Fixes, Nov 2026, round 11 | Menu editor keeps "Fill with" (5) | Cause: the edit button's data left out the fill, so the form opened on "None" and saving switched it off. The item now opens with its fill; the tree shows "Filled automatically: Service pages" and greys sub-items added by hand, with a note that they are not shown. Test: open the editor, send the form back unchanged, the fill stays | Pass after fix |
| Fixes, Nov 2026, round 11 | Esc closes a hovered header dropdown (6) | Esc closes an open dropdown wherever focus is (it was only heard inside the dropdown). With the mouse still over it, it stays shut; it opens again when the mouse comes back, or from the caret. Esc from the caret keeps focus on the caret | Pass after fix |
| Fixes, Nov 2026, round 11 | Checks | /services at 1520 × 700, 1280 × 600, 1366 × 657, 1440 × 900, 1920 × 1080, 1024 × 768, 820 × 1180, 768 × 1024, 390 × 844, 360 × 640: no errors, no overlaps, nothing sideways, page checks clean (the Finale's phone and email links measure 20 px tall at 360 × 640 on every page, as before). Keyboard: every stop visible with the ring (54 at 1520 × 700, 41 at 390 × 844) | Pass |
| Fixes, Nov 2026, round 12 | Deep Dive buttons on phones and tablets (1) | Phones and tablets: the text, its buttons and the tiles are one column down to the dots, so the tiles follow the buttons and share the height that is left (their art scales to the tile, keeping the caption clear). Buttons solid as on desktop (no arrow, short names), 34 px or taller (40 on tablets), at least 13 px text. Every panel: text to buttons / buttons / buttons to tiles, 360 × 640 14 / 34 / 16, 375 × 667 14 / 34 / 16, 360 × 800 14 / 34 / 16, 390 × 844 14 / 34 / 16, 430 × 932 15 / 34 / 18, 768 × 1024 17 / 40 / 19, 820 × 1180 20 / 42 / 22 (was 4 / 21 / 7 at 360 × 640); one row everywhere (on short phones Digital's three may use the drawing's right margin). Tiles end where they did, above the dots; captions and the tab bar unchanged; no tile art past its tile or on its caption at any of the seven sizes. Desktop markup unchanged (apart from an unused variable), every other section untouched. 320 × 568 (not in the list): nothing overlaps any more (the buttons ran 4–24 px into the tiles), but Digital needs two rows there and the art is small | Pass after fix |

### Pre-delivery checklist per page (Phase 6)

Measured on the `--with-pages` preview with `node tests/visual/check.mjs` (finished layouts at 1440 × 900 and 390 × 844, overlaps also at 1280 × 720 and 360 × 640) and the section sweeps above. The same on every page:
- one `<h1>` and no skipped heading level;
- every image has `alt`, and every link, button and field has a name;
- `lang="en"`, with Devanagari words marked `lang="hi"`;
- no id used twice;
- no console errors or failed requests, and no sideways scroll;
- text stays readable with JavaScript off;
- reduced motion shows finished states;
- the focus ring is the approved orange with an ink ring;
- small text uses the approved shades.

| Page | Sections | Page-specific result | Status |
|---|---|---|---|
| Home `/` | 8 | Layout shift 0.002. Found: none. Phone tap targets: "Watch on Instagram" (147 × 21) and "See their stories on Instagram" (198 × 20) are under 24 px tall but stand alone, so they meet WCAG 2.5.8 through its spacing exception | Pass |
| Contact `/contact` | 6 | Layout shift 0.001. Brief Builder chips: the label is the tap target (≥ 24 px); its checkbox is visually hidden | Pass |
| Services `/services` | 7 | Layout shift 0.001 | Pass |
| Thank you `/thank-you` | 5 | Layout shift 0.011 (the visitor's local time replaces "just now") | Pass |
| 404 (any missing address) | 4 | Status 404; layout shift 0.003 | Pass |
| About `/about` | 6 | Layout shift 0.002 | Pass |
| Work `/work` | 5 | Found: Case Studies Scroller has no visible heading, so the case names (h3) followed the page's h1. Fixed: the case names are h2 (same look) | Pass after fix |
| Case study `/work/{slug}` | 6 | Layout shift 0 | Pass |
| Service detail `/services/{slug}` | 7 | Layout shift 0. Related Work's "Read the case study" links (186 × 20) stand alone: spacing exception | Pass |
| Blog `/blog` | 5 | Layout shift 0.011 | Pass |
| Article `/blog/{slug}` | 4 | Layout shift 0. "Meet the team" (135 × 23) stands alone: spacing exception | Pass |

### Known limits (ponytail ledger)

- Fonts load one weight per typography role. The Ekdanta preset spreads its roles to load Poppins 500/600/700/800 and Hind 400/500/600. If an editor changes the Tables role (Poppins 700) or the Testimonials role (Hind 600), that weight stops loading and the browser fakes it. Fix when it matters: an "extra weights" field per family.
- Motion "groups" (sub-timelines with progress 0–1) are not built: track ranges are scroll px only. Add them if a Phase 4 transcription needs them.
- CSS-keyframe presets can't play backwards, so a hover track using one just pauses. Hover and click presets should be Anime.js keyframes (the built-in ones are).
- The design files' CSS `@keyframes` became Motion Library presets section by section in Phase 4 (named after their sections). Presets a section stopped using stay in the library.
- Ekdanta · Article Body is drawn once for every screen size (one id per heading), so it has no `[data-ek-comp]`: its motion moves parts in plain px rather than design units (40 px rises; a few px off on very large screens). Give it a composition wrapper if that ever shows.
- `resources/scss/ekdanta/_case-studies-scroller.scss:34`: the case-in-view rules are generated for 12 cases. Raise the loop if a site shows more.
- `resources/views/frontend/partials/dynamic-form.blade.php:28`: a form with steps shows them all at once outside the Brief Builder. Add a stepper when another site needs one.
- `frontend.scss` still holds rules for 14 classes no template names (`gsm-btn-catalogue`, `-getprice`, `-pill`, `-primary`, `gsm-fade-*`, `gsm-garland-border-legacy`, `gsm-grad-text`, `gsm-header-actions`, `gsm-heading-ornament*`, `gsm-heading-rule-sm`, `gsm-search-panel`, `gsm-toast`). Kept: `gsm-btn-{slug}` classes come from saved button styles, so a grep can't prove them unused. Remove them with a screenshot comparison if the stylesheet's size starts to matter.
- Tablet layouts are the phone templates widened and scaled (`ek_x()`, `--ux`), not a copy of every tablet board: type is close to the boards' (headings a little smaller, body a little larger), the About promises list and Related Work stay one per row, and Service-detail's fanned proof cards are a list. Draw a section's own tablet composition if one of them needs to match a board exactly.
- Screen fit still moves left- and right-anchored parts to the screen's edges after the script runs (laptop sizes): about 0.03 layout shift on Home at 1536 × 735. Only the full-screen layers are placed by CSS from the start. Mark more parts in the markup (`data-ek-fit`) if a page goes over 0.1.
- Text the approved phone boards draw under 12 px, scaled further on short phones (360 × 640, design box at 76 %): Services expertise cards (10.5 / 11.5 px on the board, 8–9 px at 360 × 640), Next Steps labels on Thank you, the 404 eyebrow, the reel labels on Home. Left as drawn: raising them reflows cards that are sized to the board. Give each its own short-phone layout if the 12 px floor must hold everywhere. (The article hero's drawn brochure and reel, 8–9 px, is artwork and now `aria-hidden`.)
- Admin builder buttons use AdminLTE's `btn-xs` (about 22 px tall), as the rest of the builder does. They stay within WCAG 2.5.8 through the spacing exception.

## Content tasks for Claude in Chrome (Prompt 3)

Fill these in the CMS, then run your Steps 2.4 and 3 again:

- Publish Privacy Policy and Terms of Service only after review: until then their links (consent note, cookie bar, footer, WhatsApp Tips) lead to a 404 on the live site.
- Big Brand Finale (Design → Block Library), the footer line is typed by hand. Replace it with the tokens so a change in Settings → Business reaches it: Desktop "Footer line, left" = `© {year} Ekdanta Branding and Marketing, {legal_line} Surat and Ahmedabad.`; Mobile tab "Footer line, left" = `© {year} Ekdanta Branding and Marketing, {legal_line}`. Check the preview shows the same words as before.
- Big Brand Finale: confirm "Footer: page links" is "Ekdanta main menu", and the Privacy and Terms links go to `/privacy-policy` and `/terms-of-service`.
- Settings → Business: check Legal name, Trade name, Constitution and Registered address against the GST certificate.
- Settings → Cookies: read the bar's words; save once.
- Privacy Policy and Terms of Service (drafts): the four legal sections are in place from the approved text. Check each against `Privacy.dc.html` / `Terms.dc.html` at 1440 × 900 and 390 × 844, fill the page SEO's OG image (`ekdanta/og-default`), and leave every `[Add …]` placeholder for the owner.
- Header Builder → Logo → Tablet tab: set Max height to 34 (the tablet boards' logo). Empty, it uses the Mobile value (27).
- Big Brand Finale (Design → Block Library) and the WhatsApp Tips section on the Blog page: their Tablet tabs hold copies of the Mobile words, saved by the old editor. They change nothing today, but they stop tablets from following later Mobile edits. Empty every Tablet field and save (the Finale's saved block updates its synced copies).
- Blog → "SAMPLE – Why your factory needs reels, not just brochures": the picture under "What a brochure can't show" still points at the old address (port 8000), so it shows its alt text. In the editor, delete that picture block, use Insert block → Wide figure again, and save.

## Content tasks for Claude in Chrome (fixes, Nov 2026)

Fill these in the CMS, then run your Steps 2.4 and 3 again:

- The engine now covers the workarounds you added; remove them, or keep any value you chose for its look:
  - Motion, Mobile tab: About Team Roll Call (#gsm-s106) role bands translateX ±48 → ±600; About Who We Work With (#gsm-s107) card fills scaleX 0.02 → 0; Contact Brief Builder (#gsm-s83) walker trigger "On page load" → "When it scrolls into view"; Privacy (#gsm-s137) and Terms (#gsm-s142) Legal In Short cards translateY 80 / 60 → 668 / 460. A part now plays when its untransformed box comes into view.
  - Motion, Tablet tab, on every section you converted: the +1 values (stage length, range ends, keyframes). Tablets now start from the phone design, not from the Mobile tab's edits, so "Reset" on the Tablet tab keeps them as before.
- Services → Process Path, Mobile tab: step 2 reads "We study your brand, competitors and marketing, then decide what to fix first."; the other steps use the desktop words (shown in grey). Check it against M-Services.
- Collections → Service groups: "Services page: description in the deep dive" (Digital) and "card text on phones and tablets" (Branding, Digital, Growth) are filled from the boards; Films keeps its own. Collections → Services: "Website development" (card name) and "Corporate films" (card name on phones). Check the Services page at 1440 × 900 and 390 × 844.
- Blog → "SAMPLE – Why your factory needs reels, not just brochures": the new "Lede" field holds the article page's longer line. Check it at the top of the article.
- Block Library → Big Brand Finale: "Footer: page links" now lists the menus and is set to "Ekdanta main menu" (it was empty). Check the footer links.
- After publishing the pages and posts, check the 404 page's search and the Blog page on the live site (without ?preview=1).

## Fixes, 30 Dec 2026, round 14 — Brand Shelves fits any number of logos

Checked with today's 44 brands and with the 67 Ishan is about to add
(Manufacturing 30, Food and beverage 9, Retail 13, Services 15), at
360 x 640, 368 x 646, 393 x 677, 390 x 844, 430 x 932, 768 x 1024,
820 x 1180, 1280 x 600, 1366 x 657, 1520 x 700, 1440 x 900 and 1920 x 1080.
Re-run any time with `node tests/e2e/brand-shelves.mjs` against a dev server.

| Item | What was checked | Result |
|---|---|---|
| Shelves follow their counts | Each shelf is `ceil(logos / columns)` rows tall; no fixed tops. At 44 brands the layout still reproduces the approved artboards (desktop logos 135 px and shelves on the drawn line at 1440 x 900; phone pitch 29 units) | Pass |
| Logos stay on their shelf | All 67 logos inside their own shelf's width, below its header, at all 12 sizes | Pass |
| Nothing overlaps | No logo on a label, a count, a fill bar, another shelf, the heading, the subtitle, the Instagram link or the stats row; no two shelves overlap; the stats row stays inside the artboard | Pass |
| Counts and bars | Every counter ends at its shelf's real total and every bar fills, at both counts | Pass |
| Logo size | Phones 50.3–59.2 px at 67 brands (54.7–81.6 at 44); desktop 86 px at 1440 x 900 (135 at 44). Short desktops scale with the whole composition: 53.8 px at 1280 x 600, where everything is drawn at 62.5 % | Pass |
| Phone side space | Head, both shelf columns and the stats row on 12.0 px and screen − 12 px, to the pixel, at all five phone sizes | Pass |
| Phone stats row | 43.2–44.0 px at 360–393 wide (was about 76 px); values 16 px, labels 11 px and never over two lines; `mobile_label` used where set | Pass |
| No sideways scroll | 360 px to 1920 px | Pass |
| Round 13 motion kept | Logos settle on their own in about 2 s, scatter on the way back up, settle again, stay settled past the section, and are never left mid-air | Pass |
| Reduced motion and Pause | Settled shelves and final counts within 350 ms, nothing turned, nothing moving | Pass |
| JavaScript off | Logos already on their shelves with the real totals, side space held, nothing over the stats row | Pass |
| Tablet shelf header | The 26-unit header box now applies to tablets too; at their type sizes the name and bar overran it by about a unit and the first logo row sat on the fill bar | Fixed |

Known limit (`shortcut:` note in `BrandShelvesSection::layout()`): three columns of
logos no smaller than the readable floor hold about 39 brands in one industry on
desktop, whose stage is pinned and cannot grow. Past that the shelves run into the
stats row. Upgrade when one industry nears 39.

## Fixes, 30 Dec 2026, round 15 — Brand Shelves on phones: the flip wall

Ishan: "the logo is looking very small and it does not look proper … each logo
should be properly visible and properly readable." On a phone the shelves drew
a logo about 58 x 21 px. Phones now draw industry tabs over a 3 x 3 wall of
logo cards instead, nine brands to a page; tablets and desktop keep the
shelves, so the view draws a tablet composition of its own.

Checked with today's 44 brands and with 67 (Manufacturing 30 — four pages —
Food and beverage 9, Retail 13, Services 15), at 360 x 640, 368 x 646,
375 x 667, 393 x 677, 390 x 844, 412 x 915 and 430 x 932, plus the tablet and
desktop sizes of round 14. Re-run with `node tests/e2e/brand-shelves.mjs`
against a dev server: 323 checks at 44 brands, 324 at 67, all passing.

| Item | What was checked | Result |
|---|---|---|
| Logo size | Logos are 85.3–104.0 px wide across the seven phone sizes, on cards of 106.7–116.7 x 59.4–72.3 px (115 x 64 at 393 wide, as asked). Every logo is contained inside 80 % / 60 % of its card, none cropped, none blown up past its own pixels | Pass |
| Tabs | One line, one tab per industry that has brands, in the Clients order, each with its live count; the row scrolls sideways and never widens the page; 44.0 px tall, text 13.0–14.3 px; `role="tablist"` / `role="tab"` with `aria-selected`, and the panel points at the open tab | Pass |
| Wall | Nine cards a page, three across, three rows tall whatever the count; a part-filled last page shows only what it has and the wall keeps its height | Pass |
| Pager | A dot per page of the open industry plus "1 / N"; the active dot is green and carries `aria-current`; a dot is 8 px drawn and 44 px to tap | Pass |
| Entrance and auto-play | The cards flip in on a diagonal wave (row + column x 70 ms, 600 ms a flip) when the section reaches the middle of the screen, the tab counts run up from 0, and the wall pages itself every 2.5 s through an industry and on to the next tab, looping | Pass |
| Controls | A tab, a dot or a sideways swipe moves the wall and holds the auto-play off for 8 s; a short drag or a downward scroll is not a swipe; the arrow keys walk the tablist; a tap always wins over the auto-play behind it | Pass |
| Stops when unwatched | Nothing plays while the section is off screen or the browser tab is hidden, and it picks up again on return | Pass |
| Nothing stuck mid-flip | Scrolling away during a wave and coming back leaves no card half-turned and none blank | Pass |
| Side space and header | Head, wall and stats on 12.0 px and screen − 12 px, to the pixel, at all seven sizes; the heading clears the 67 px header pill; no sideways scroll | Pass |
| One screen | The section is exactly one screen tall at every phone size, in the page flow, with no pin | Pass |
| Reduced motion and Pause | The settled wall and the real counts, no flips and no auto-play; tabs, dots and swipe still work | Pass |
| JavaScript off | Every brand on the wall with its logo and its tab count. Bootstrap's reboot hides `[hidden]` with `!important`, so the rule that shows the other pages again needs the same weight — without it only the first nine read | Fixed |
| Tablet and desktop unchanged | Both still pinned and scroll-linked, all 67 logos inside their own shelf at every size, nothing on a label or a count | Pass |
| A stalled logo | An image whose `decode()` never settles no longer freezes the wall: the wait is capped at one flip | Fixed |

Tests: `tests/js/flip-wall.test.mjs` (18, the paging and the auto-play against
jsdom), `tests/Feature/BrandShelvesWallTest.php` (6, the markup built from
Collections → Clients), `tests/js/shelves.test.mjs` (now tablet and desktop
only, the phone clock having gone with the shelves).

## Round 17 — Brand Shelves fits any count, on bigger cards (30 Dec 2026)

Desktop and tablets. Ishan: "In desktop and tab view add some margins around
the logo and make it proper and increase the size of the logo a little, as
currently it is looking very small." The shelves were drawn inside the centred
1440-unit artboard, which on his 1520 x 700 laptop left about 150 px empty down
each side and a logo card 100 x 36 px, with 3 px between rows. Checked in
Chromium at 1280 x 600, 1366 x 657, 1520 x 700, 1440 x 900, 1900 x 915,
1920 x 1080, 1024 x 768 (landscape, so the desktop composition), 768 x 1024 and
820 x 1180, with today's 44 brands and with a test set of 67 (Manufacturing 30,
Food and beverage 9, Retail 13, Services 15), and on phones at 360 x 640,
393 x 677 and 430 x 932.

| What | Result | |
|---|---|---|
| Content edges | The shelves block is a `W` part: 72 to 1448 px at 1520 x 700, against the heading's and the stats row's own edges, to the pixel at every size | Pass |
| Bigger cards (44 brands) | 1280 x 600 **113 x 40**, 1366 x 657 **125 x 44**, 1520 x 700 **140 x 50** (was 100 x 36), 1440 x 900 135 x 48 (the drawn size, unchanged), 1900 x 915 **172 x 61**, 1920 x 1080 **167 x 59**, 1024 x 768 94 x 33, tablets 108 x 39 and 114 x 41 | Pass |
| At 67 brands | 79 x 28, 91 x 32, 100 x 36, 108 x 38, 137 x 49, 149 x 53, 77 x 27, tablets 69 x 25 and 82 x 29 — every logo still inside its own shelf | Pass |
| Gaps | At least 8.0 px between two cards, across and down, at every size. A design px is 0.625 px at 1280 x 600, where the drawn 10 came out at 6, so the stylesheet holds the gaps to a screen-px floor and works the card size back from it | Pass |
| Nothing overlaps | No card on a shelf label, a count, a fill bar, another shelf, the heading, the subtitle, the Instagram link or the stats row, at any size or count | Pass |
| Margin inside the card | Every logo `contain` inside 80 % / 64 % of its card, none touching an edge, none cropped or stretched | Pass |
| Trimmed logos | `MediaService` cuts the blank or transparent border off every uploaded image into a 600 px `logo` variant, and `php artisan ekdanta:trim-logos` did the 44 already in the library. A pre-padded 270 x 96 card and Todi Ethnic's raw 1730 x 607 now read at the same size | Pass |
| Sharp | Every logo's file is at least 1.4x the box it is drawn in. The oldest 270 x 96 uploads trim to about 240 px, which is under 2x on the biggest cards — only a bigger re-upload fixes those | Partly |
| Two column plans | 1440 x 900 keeps the drawn 2 x 2 x 2 x 2; from `min-aspect-ratio: 7/4` Manufacturing takes a third column. One plan for both would have dropped 1440 x 900 from 135 to 121 px | Pass |
| Lanes balance | A tablet's next shelf goes under the shorter column, order kept; both lanes share one column count, so their cards line up | Pass |
| Motion | Desktop and tablets still pinned and scroll-linked. The scene now measures the cards the browser laid out and animates against them, so a logo lands exactly on its own card at any size — it used to restate the slots from `data-ek-slots` and a row of CSS lengths | Pass |
| Reduced motion, Pause, no JavaScript | The logos are on their shelves with the real counts and full bars; with no JavaScript the whole thing reads as laid out | Pass |
| Phones unchanged | The round 15 flip wall, now drawing the same trimmed logos in the same 80 % / 64 % box | Pass |
| Capacity | 45 brands in one industry is the most the pinned desktop stage holds (80 on a tablet). Past that the logo is held at the readable floor and the shelves grow past the drawn depth; the stats move down with them, so nothing overlaps, but the bottom would run off a pinned screen | Noted |

Tests: `tests/Feature/BrandShelvesLayoutTest.php` (27, the column plans and the
depth budget), `tests/Feature/LogoTrimTest.php` (7, the trim and the command),
`tests/js/shelves.test.mjs` (7, a logo landing on its own card),
`tests/e2e/brand-shelves.mjs` (the sizes above).

## Round 18 — Brand Shelves holds a hundred brands and more (31 Dec 2026)

Ishan: "Currently I have 69 Brands and I will be adding more brands and make it
till 100 and more than 100 brands with there logo." Measured against the round
17 code on a Manufacturing-heavy split: a 1520 x 700 laptop drew a 113 px logo
at 69 brands, 100 px at 80, 86 px from 90 on, and at 114 brands the shelves
broke out of their one-screen pinned stage altogether. Ishan chose to let the
section grow taller rather than shrink the logos or move desktop to the phones'
tab wall.

What changed: desktop and tablets are no longer pinned. The stage is in the page
flow and as tall as its content, so `layout()` no longer has a height to pay
for. It now keeps the logo above its readable floor first (110 design units on
desktop, 48 on a tablet) and only then the section inside a screen and a half;
past that the section grows. Because a pinned stage is also what made the logos
follow the scroll, the wave moved onto its own clock, the one the phones have
had since round 13.

Checked in Chromium at 1280 x 600, 1280 x 720, 1366 x 657, 1520 x 700,
1440 x 900, 1900 x 915, 1920 x 1080, 1024 x 768, 768 x 1024 and 820 x 1180, at
44, 69, 100, 150 and 200 brands, plus the seven phone sizes of round 15.

| What | Result | |
|---|---|---|
| Bigger logos at 44 brands | 1280 x 600 **125 x 44** (was 113 x 40), 1366 x 657 **139 x 49**, 1520 x 700 **150 x 53** (was 140 x 50), 1440 x 900 **138 x 49**, 1900 x 915 **194 x 69**, 1920 x 1080 **189 x 67**, 1024 x 768 98 x 34, tablets **145 x 51** and **167 x 59** (were 108 x 39 and 114 x 41) | Pass |
| At 100 brands | 1280 x 600 105, 1366 x 657 111, 1520 x 700 **125**, 1440 x 900 121, 1920 x 1080 149, 1024 x 768 86, tablets 108 and 114 px wide — against 86 px on the old one-screen stage | Pass |
| At 200 brands | 74 to 134 px wide, every logo inside its own shelf, nothing overlapping | Pass |
| Section height | 1.08 to 1.34 screens at 44 brands, 1.26 to 1.62 at 100, at most 2.15 at 200 | Pass |
| Not pinned | No `ek-pin-d` or `ek-pin-t` class, no sticky stage, at every desktop and tablet size | Pass |
| Logos settle on their own | Scroll the section half into view and stop: the wave finishes in about 2 s with every counter at its real total. Scroll back above the start and they scatter in 0.7 s; come back and they settle again; scroll on down and they stay settled. A nudge between the two marks never flips it | Pass |
| Readable floor is now a promise | `layout()` refuses a plan whose logo is under the floor, whatever height it would save. Before round 18 it took the shortest plan and let the logo shrink: 73.7 units at a Manufacturing-heavy 170 | Pass |
| Reduced motion, Pause, no JavaScript | Settled shelves, real counts, full bars, nothing moving | Pass |
| Phones unchanged | The round 15 flip wall, untouched | Pass |
| Everything round 17 checked | Content edges, gaps, the margin inside each card, the trimmed `logo` variant, lane balance, one column count per tablet lane — all still pass at every count above | Pass |
| Sharp | Unchanged from round 17: the oldest 270 x 96 uploads trim to about 240 px, and the cards are now bigger, so they are softer than before. Only a bigger re-upload fixes those | Partly |
| Capacity | No ceiling found. A 1440 screen keeps a readable logo at 200 brands by taking a third column; the section is then 2.15 screens tall | Noted |

One piece of data had to move with the code. The Motion tab had saved a patch
over the design default with `stage.pin: true` for tablets, and a patch wins, so
the JSON alone would not have unpinned them —
`2026_12_31_090000_unpin_brand_shelves_tablet_stage` takes the stale stage out
of the saved patch and leaves the rest of it (the track ranges that still drive
the head and the stats) alone.

Tests: `tests/Feature/BrandShelvesLayoutTest.php` (26, rewritten for the new
contract: the readable floor, the height cap, and growing past it),
`tests/js/shelves.test.mjs` (10, the clock: settling on time alone, scattering
on the way up, the hysteresis, and stopping on teardown),
`tests/e2e/brand-shelves.mjs` (the sizes above, plus the not-pinned and
scatter-and-settle-again checks).

## Round 19 — Brand Shelves is pinned to one screen again (31 Dec 2026)

Round 18 let the section grow taller than the screen so the logos could stay
big. Ishan's screen recording showed what that cost: a stage taller than the
screen cannot be pinned, so he met the section with the scattered logos not yet
drawn, the fly-in and the counters ran while the section was already scrolling
away, and the stats row sat below the fold. Measured live with 67 logos: the
stage was 1197 px tall at 1900 x 915 with the stats 1046 px down it, and at
every size the counters only reached their totals after the section top had
passed the top of the screen.

So the pin is back, and this time the card is worked back from the room there
is rather than the other way round. Where even the readable floor leaves more
rows than fit, the shelf keeps its rows and pages through its logos with a
cross-fade and a small "1 / 2" — all of it CSS, no script.

Checked in Chromium at 1280 x 600, 1280 x 720, 1366 x 657, 1440 x 900,
1520 x 700, 1900 x 915, 1920 x 1080, 1024 x 768 (landscape, so the desktop
composition), 768 x 1024 and 820 x 1180, at 44, 69, 120 (Manufacturing 50, Food
and beverage 20, Retail 20, Services 30) and 150 brands, plus the seven phone
sizes of round 15 at every one of those counts.

| What | Result | |
|---|---|---|
| One screen, pinned | The stage is the screen's height to the pixel and sticky at every size and count; the section is 2.00 screens, so the pin lasts exactly one | Pass |
| Scattered on arrival | A fifth of a screen before the pin every drawn logo is at full opacity and away from its card, and every counter still reads 0 | Pass |
| Settled by the middle | At the half-way point of the pin every shown logo is on its own card, every counter is at its real total, every bar is full and the stats row is on the screen | Pass |
| Held to the end | Still settled and fully opaque at 99 % of the pin, counts unchanged | Pass |
| Reverses cleanly | Stepping back up through the whole pin, 50 design px at a time, no logo is ever part-faded and none is left in mid-air; the counters return to 0 and settle again on the way down | Pass |
| Card size (44 brands) | 1280 x 600 **102 x 36**, 1366 x 657 **116 x 41**, 1440 x 900 **135 x 48**, 1520 x 700 **127 x 45**, 1900 x 915 **171 x 61**, 1920 x 1080 **166 x 59**, 1024 x 768 93 x 33, tablets 91 x 32 and 107 x 38 — against the brief's 96 x 38 from 1366 x 657 up and 84 x 32 at 1280 x 600 | Pass |
| Card size (120 brands) | 1280 x 600 92, 1366 x 657 105, 1440 x 900 128, 1520 x 700 115, 1900 x 915 138, 1920 x 1080 134 px wide | Pass |
| Paging | Manufacturing shows "1 / 2" at 69 brands on a 16:10 screen, "1 / 4" at 120, "1 / 5" at 150; every page's logos are inside the row window and nothing off-page is painted or hittable (`elementFromPoint`) | Pass |
| Pages hold everything | For every shelf, pages x columns x rows is at least its logo count, at every size and count | Pass |
| A shelf that fits never pages | At 44 brands no pager is rendered anywhere, and a shelf that pages on one shape of screen does not blink on the other — the animation is scoped per band | Pass |
| Nothing overlaps | No shown card on a shelf label, a count, a fill bar, another shelf, the heading, the subtitle, the Instagram link or the stats row | Pass |
| No sideways scroll | 1280 to 1920 and on the tablets, at every count | Pass |
| Reduced motion, Pause, no JavaScript | Logos on their shelves with the real counts and full bars; the pages stop on page one; with no JavaScript the whole thing reads as laid out | Pass |
| Phones unchanged | The round 15 flip wall passes its own checks at 44, 69, 120 and 150 brands | Pass |
| Accessibility | Alt text on all 44 logos, all lazy, no duplicated `loading`, stats still a `<dl>`, bars and counts `aria-hidden`, the pager `aria-hidden` and not focusable, its type 11 px floor | Pass |
| 120 logos at every size | Only with paging below 1440 x 900. 120 cards at the brief's 96 x 38 plus 8 px gaps need about 1.3 times the area a 1280 x 600 shelf block has, so one screen cannot hold them at that size — the fallback the brief asks for is what carries it | Partly |
| Capacity | No ceiling found: 150 brands draws 70 to 134 px cards with 2 to 5 pages a shelf, still one screen, still nothing overlapping | Noted |

The stale Motion-tab patch cost one more migration.
`2026_12_31_120000_retime_brand_shelves_tablet_tracks` takes the old tablet
track ranges out of it — the stats row was timed at 900 to 1100 against a pin
that is now 844 long, so it would never have arrived.
(`2026_12_31_090000` had already removed the stale pinned stage from the same
patch in round 18.)

Tests: `tests/Feature/BrandShelvesLayoutTest.php` (43, rewritten for the new
contract: the rows fit one screen, the readable floor, and paging past it),
`tests/js/shelves.test.mjs` (11, the scroll timeline: scattered and opaque
before the pin, settled by its middle, held to its end, reversing without a
fade, and two hundred brands landing in the same window),
`tests/e2e/brand-shelves.mjs` (the sizes above, plus the pinned-stage, page
label and painted-only overlap checks).

## Round 20 — Brand Shelves becomes a flip wall everywhere (31 Dec 2026)

Round 19 pinned the stage to one screen, which is right, but a pinned screen
shares its height between every brand: at 67 logos a card was 102 x 36 px and
the artwork inside it 82 x 19. More than 100 brands are coming, so the shelves
could only get smaller. The four shelves are gone on desktop and tablets too;
all three views now draw the phone's flip wall, at the size each screen allows.
A wall **pages instead of shrinking** — the measured card is byte-identical at
44, 67, 120 and 150 brands.

Heading, Instagram link, tabs, wall, pager and stats are one flex column inside
a single `W` part, so no part has a drawn `top`. That is structural, not
cosmetic: the head's height is **not** proportional to `--u` (its type has a
13 px floor), measuring 216 to 307 design px depending on the screen, so no
fixed top can clear it — which is what made the tabs overlap the heading in the
first attempt.

| Size | Grid | Card | Brief's target |
| --- | --- | --- | --- |
| 1280 x 600 | 6 x 3 | 185.0 x 85.7 | 180 x 75 |
| 1280 x 720 | 6 x 3 | 179.5 x 89.7 | — |
| 1366 x 657 | 6 x 3 | 197.0 x 98.5 | — |
| 1440 x 900 | 6 x 3 | 196.3 x 98.2 | — |
| 1520 x 700 | 6 x 3 | 220.6 x 109.6 | 215 x 95 |
| 1590 x 915 | 6 x 3 | 220.6 x 110.3 | — |
| 1900 x 915 | 6 x 3 | 272.3 x 136.1 | — |
| 1920 x 1080 | 6 x 3 | 267.6 x 133.8 | 280 x 125 |
| 2560 x 1440 | 6 x 3 | 356.8 x 178.4 | — |
| 1024 x 768 | 6 x 3 | 169.3 x 84.7 | — |
| 768 x 1024 | 3 x 4 | 226.9 x 113.5 | — |
| 820 x 1180 | 3 x 4 | 239.9 x 119.9 | — |

1024 x 768 landscape is the **desktop** composition, not the tablet one: the
breakpoint is `(max-width: 991.98px)` or a portrait screen.

| Item | What was checked | Result |
| --- | --- | --- |
| Stage is one screen and pins | `position: sticky` and 2.00 screens of section at every size and count | Pass |
| Scatter visible on arrival | At -0.2 of the pin every card is painted, full opacity, tilted and smaller, with the counts at 0/0/0/0 | Pass |
| Settled by mid-pin | 16/8/8/12 and every transform cleared at 0.5; still settled at 0.99; walking 0.8 to -0.3 to 0.5 leaves nothing mid-flight | Pass |
| Counts scrub in step | -0.4:0/0/0/0, 0.1:4/2/2/3, 0.3:11/5/5/8, 0.5:16/8/8/12 | Pass |
| Auto-flip | Reaches industries 0, 1, 2, 3 and loops; stops off screen; a pointer on the wall or focus inside it holds the page | Pass |
| Logos look equally big | A 6.5 wordmark fills 80 % of the card width, a square mark 66 % of its height, a 2.5 medium 64 % / 58 % — one box per logo from its own aspect, so `contain` fills it exactly | Pass |
| Nothing overlaps or is cut off | No card on a tab, a count, the heading, the subtitle, the Instagram link or the stats; nothing under the floating header; no sideways scroll 360 to 1920 | Pass |
| Tap targets | Tabs 48 px (desktop) / 61.5 (tablet) / 44 (phone); pager dots 44 px through their `::after`; the Instagram link 44 px at every size (the padding grows the hit area, negative margins take it back off the layout, so the line does not move) | Pass |
| Every tab reachable | Each tab, scrolled into the strip, owns its own centre — the strip scrolls sideways rather than wrapping, so the last tab starts off its right edge by design | Pass |
| Reduced motion, Pause, no JavaScript | The settled wall with the real counts; tab and page changes swap with a fade; with no JavaScript every brand is in the page | Pass |
| No sideways scroll to 2560 | `scrollWidth` equals the viewport at every size from 360 to 2560, and nothing in the block sticks out past it | Pass |
| Sharpness | Worst upscale 1.22x at 1920 x 1080, 1.09x at 820 x 1180, nothing upscaled at 1520 x 700. At 2560 x 1440 it reaches 1.63x — a 357 px card cannot be filled by a 270 px upload at any size, so the suite records that one instead of asserting it | Partly |

Sharpness is a **source-file limit, not a code limit**. Every logo in the
library came from a 270 x 96 upload, so a square mark's trimmed artwork is only
79 to 111 px wide; on a 268 px card that cannot be sharp. The 600 px `logo`
variant pipeline is ready for larger uploads (Todi Ethnic's 1730 x 607 scales to
exactly 600). Re-uploading the logos larger is the only fix, and it needs no
code change: re-upload, then run `php artisan ekdanta:trim-logos`.

`MediaService::refreshLogo()` used `+` to merge the variants array, which keeps
an existing `logo` key — so re-running the trim command over a logo trimmed by
an older rule changed nothing. It is `array_merge` now, which is what makes the
14 untrimmed logos on the live server fixable: they were uploaded before round
17's upload-time trim shipped, have no `logo` variant at all, and
`logo_src()` falls back to the untrimmed original.

Tests: `tests/Feature/BrandShelvesWallTest.php` (9: three walls with their own
ids, every card carrying its logo's box, the area rule at aspects 0.0, -3.0 and
1e9, and the wall spanning the content edges), `tests/Feature/LogoTrimTest.php`
(5: the trim records `logo_w`/`logo_h`, a re-run replaces a stale variant, the
command covers client logos, an SVG is skipped but still area-sized, an
unknown-size picture falls back to the drawn box), `tests/js/flip-wall.test.mjs`
(26, the one engine for all three views), `tests/e2e/brand-shelves.mjs` (the
sizes above at 44, 67, 120 and 150 brands, plus the interaction and no-motion
blocks). `BrandShelvesLayoutTest.php` and `tests/js/shelves.test.mjs` are
deleted with the code they tested.

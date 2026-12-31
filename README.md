# Concrete Seasons

A cozy, fully-offline life-simulation game set in **Harbor Point**, a fictional East River island neighborhood in New York City. You take over a neglected community farm plot and slowly build a life: growing crops, learning your neighbors' routines, finding hidden events, and adopting a pet.

**Play now: https://kayi8577.github.io/concrete-seasons/** — open it once, add to home screen, then it works fully offline.

## New York Radio · 紐約漫遊

Select **Explore in 3D** on the title screen, or visit New York Radio from the farm menu. Ride the Roosevelt Island Tram, take a ferry across the harbor, and record sounds in eight neighborhoods. Return to the rooftop to grow produce, meet the neighbors and mix your own four-season radio album. The 3D adventure is in Traditional Chinese and requires WebGL 2. Harbor Point remains playable in English without WebGL.

- Explore 20 Roosevelt Island stops on foot or by free Red Bus. Meet Jun, Mina and Theo through three errands. In all eight districts you can walk into three homes, three shops and three restaurants. The island library brings the total to 73 interiors.
- Open **街坊作息** to see each of the 56 residents’ daily plans. Find them walking to work, having lunch, shopping, relaxing outdoors or visiting their shared apartment. Tap the clock to change the time. Use **街區** to walk to a destination or **直達** to enter right away. [See the district guide](nyc/README.md).
- Choose **Solo trip** to explore without using a farm slot. If you later choose a farm with no city progress, **Start with my solo trip** copies that adventure into your farm. The solo trip stays separate.
- A new linked trip starts in the farm's season. Your first farm harvest gives you a tomato to take to the rooftop. The farm clock pauses while you're away.
- Each farm earns **$15 per first neighborhood recording** and **$30 per first seasonal broadcast**. Check Journal → Discoveries for postcards. Replaying a tune or resetting the city keeps your farm's existing rewards.
- Use the return arrow to go back. A farm export includes its city, album and postcards. Use the 3D menu to export the adventure alone.

## Run it

- **Quick:** open `index.html` in a browser (double-click works).
- **Dev server:** any static server, e.g. `python3 -m http.server 8642` then open `http://localhost:8642`.
- **iPhone / offline:** open the site in Safari while connected, choose **Add to Home Screen**, then open the Home Screen app while still connected. Wait for the green **完整遊戲已下載** message. Try closing and reopening it in Airplane Mode before a subway trip. Tap **保護本機存檔** if offered, and export a save periodically. The game files and saves live on the device; iOS may still clear site data under storage pressure.

## Deploy to GitHub Pages

1. Push this repo to GitHub.
2. Settings → Pages → Deploy from branch → `main` / root.
3. Open the Pages URL on your phone → Add to Home Screen.

## Architecture

Harbor Point uses plain JS modules loaded in order under the global namespace `CS`. The checked-in game runs from static files. [New York Radio](nyc/README.md) includes source, build instructions and browser tests for its self-contained 3D chapter. `js/radio.js` connects the two games and owns writes to linked farm slots.

**Content** lives in `js/data/` — one file per domain, load order matters (constants → world → things → people → words):

| File | Responsibility |
|---|---|
| `js/data/core.js` | Namespace, constants, calendar math, palettes, weather tables. |
| `js/data/world.js` | Every map (Harbor Point, interiors, city hubs), named spots, travel destinations. |
| `js/data/economy.js` | Crops, items, shops, thrift & flea stock, recipes, farm upgrades. |
| `js/data/npcs.js` | Every resident: definitions, drawn looks, gift tastes; pets; chemistry pairs. |
| `js/data/schedules.js` | Daily routines for the whole cast, branching on weekday/weather/arc state. |
| `js/data/dialogue.js` | All words: dialogue pools, phone messages, festival/date/married lines. |
| `js/data/festivals.js` | The festival calendar and its flavor lines. |
| `js/data/arcs.js` | Year 2–5 life arcs: dated stages that reshape schedules, dialogue, and the map. |

**Systems** live in `js/`:

| File | Responsibility |
|---|---|
| `js/art.js` | **All visuals**: every sprite, portrait, and icon drawn procedurally with canvas vectors (cozy sage/earth palette, rounded forms, soft upper-left light). No emoji, no PNGs. |
| `js/audio.js` | Procedural sound: WebAudio synthesis only, no audio files. |
| `js/engine.js` | Canvas renderer, camera, BFS pathfinding, tap/keyboard input. |
| `js/game.js` | Simulation: time/calendar, weather, farming, NPC schedules & relationships, arcs, romance/marriage/family, events, pets, economy, save/load, cheats. |
| `js/ui.js` | DOM UI: HUD, dialogue, panels (bag/shop/phone/journal/menu), character creation, save slots. |
| `js/main.js` | Boot + game loop + service-worker & audio hookup. |
| `sw.js` | Offline cache (network-first with `no-cache` revalidation, cache fallback). |

### Design rules baked in

- **Data-driven**: NPCs, schedules, dialogue, events, crops are data with small condition objects — no per-NPC code.
- **Offline-first**: zero network calls in gameplay. All simulation is local.
- **Save-compatible**: saves carry `saveVersion`; migrations go in `game.js → loadSlot`.
- **NPCs live without you**: schedules run whether or not you watch; off-screen NPCs are simulated abstractly.
- **No emoji art**: everything is drawn vector art in `art.js` (single source of truth for the game's look).

## Current build (v0.2 — Phase 2)

Everything from the v0.1 slice, plus:

- **Expanded Harbor Point** (56×42): Lighthouse Park with cherry trees, Harbor House community center, The Anchor bar, Second Life thrift shop, Pier Labs, South Point festival lawn
- **All 16 residents** — the complete 14-strong major cast (Maya, Daniel, Lena, Nico, Sofia, Gabriel, Theo, Avery, Naomi, Arjun, Priya, Jordan, Mei-Lin, Mateo) plus Grace and Malik, each with weekday/weekend/weather schedules and condition-based dialogue
- **Phone / messaging**: numbers get exchanged at Acquaintance, morning texts scale with friendship (Jordan famously barely texts), birthday texts, community announcements, gossip about new couples, daily reply for a small friendship bump
- **Romance**: romantic-preference selection at creation, NPC orientations, flirting, attraction, asking someone out at Friend+; partners text and get their own dialogue
- **NPCs live without you**: compatible pairs build momentum weekly and quietly start dating — you notice because they're suddenly *together* in the evenings, or because a friend texts you about it; rare breakups too
- **Gifts**: loved/liked favorites per NPC, once per day
- **Cooking**: kitchen + recipes; Grace and Nico teach their family recipes at Friend tier
- **Thrifting**: Second Life rotates 4 finds daily (seeded), with rare items worth flipping
- **Seasons matter**: summer crops (tomato, basil, cucumber, sunflower), season-gated market stock, out-of-season outdoor crops wilt at the turn, greenhouse ignores seasons
- **Festivals**: Cherry Blossom Picnic (Spring 15) — everyone on the lawn, warmer first-chats; Night Market (Summer 8) — sell at 1.5× from the Main Street stalls
- **Job**: help Joan with the café morning rush for $45
- Save migration: v1 saves load cleanly onto the new map (`saveVersion` 2)
- New cheats: `SETSEASON, NEXTFESTIVAL, NPCDATE A B, NPCBREAKUP A B, ATTRACT <name>, TEXTME`

### v0.3 (Phase 2.5) additions

- **The city opens up**: tram/subway travel to Astoria (Bellini's — Nico's actual restaurant, with Nonna Rosa holding court) and Chinatown (Mrs. Woo's Jade Pavilion tea shop). Destinations unlock through friendship — Nico and Mei-Lin invite you when you're close enough; Chinatown also opens for everyone in late Winter
- **Dates & hangouts**: take a friend (60+ friendship) or partner to Juniper, The Anchor, the waterfront, or Lighthouse Park — they relocate and wait for you, with venue-specific date dialogue
- **Four more festivals**: Harbor Lights fireworks (Summer 24 — bring a date to the waterfront for the scene of the year), Street Food Festival (Fall 12), Holiday Market (Winter 12), and Lunar New Year on Mott Street (Winter 25, lion dances and lanterns)
- **Hidden seasonal economy**: flowers spike during wedding season and Lunar New Year, basil/tomato run hot all summer — never explained, only visible in the shipping-bin prices ("in demand") and the occasional tip from a friend who'd know
- **Fall crops** (kale, carrot, squash, chrysanthemum) and **winter snow** with drifting-flake weather, a First Snow journal moment, and per-season weather tables

### v0.4 (Phase 3) additions — the years start mattering

- **Story-arc engine**: data-driven Year 2–5 life arcs fire on schedule, change NPC schedules/dialogue, and text you as they unfold
  - **Daniel**: layoff rumors → laid off (his whole week visibly changes) → lands at a startup, back at big tech, or freelance
  - **Maya**: fellowship applications → she stays in the city (always, if you're together) or leaves for Boston
  - **Lena**: defends the PhD → industry in NYC or a Chicago postdoc
  - **Nico**: the succession talk — if you've become a real friend, he finds his way to a partnership; otherwise the coin lands harder
  - **Glasshouse vs Juniper**: Glasshouse opens in Year 2; by Year 4 the market decides — and your own coffee purchases tip the scale. A café can genuinely close, its regulars migrating across the street
  - **Redevelopment**: notice (Y2) → community meeting you can attend and speak at (Y3) → construction fencing on South Point (Y4) → the new waterfront (Y5), shaped by whether the neighborhood showed up
- **Departures & returns**: NPCs who leave stay gone — journal shows where they landed, they text occasionally, and they come home for the Holiday Market
- **Marriage**: seeing → "make it official" (exclusive) → propose with a ring from the market → a wedding under the lighthouse with everyone you know → married life where your spouse keeps their career but wakes up and comes home to your apartment, with its own everyday-intimacy dialogue
- New cheats: `SETYEAR n`, `ARCS` (arc progress readout)

### v0.5 (Phase 4) additions — the world keeps its own calendar

- **NPC weddings**: couples formed by the simulation get engaged after a couple of seasons together, you get the invitation text, everyone gathers under the lighthouse — attend and it enters your journal; miss it and there's cake waiting at the bakery with your name on it. Married NPC couples sometimes start families of their own
- **Children**: married players can talk about the future — try for a baby or adopt. Forty days later a very small resident arrives (you name them); a year after that they're a toddler wobbling around the studio. Spouse dialogue grows baby/toddler lines
- **Ava & Nia**: the island's kids, who actually age — Ava (16) does college apps in Year 2, leaves in Year 3, comes home for Holiday Markets; Nia (12) grows into Ava's old Harbor House shift by Year 5
- **Harbor Pride** (Summer 15): bunting across Main Street, Avery on the megaphone
- **Pet moments**: cats claim laundry, dogs deliver soggy waterfront treasures (actual items), fish patrol their small nation
- **Then & Now** (Year 5): a journal wall of before/after pairs built from *your* world's history — which café survived, what the waterfront became, who left and who came home
- **New Game+** (Year 6): the recipes you learned carry into new saves; everything else is a new timeline

### v0.6 (Phase 5) additions — texture and depth

- **Procedural sound** (`js/audio.js`): no audio files, fully offline — a soft synth pad keyed to time of day, filtered-noise ambience that follows weather (rain hiss, muffled snow) and goes quiet indoors, sparse pentatonic plinks that brighten during festivals. Starts on first tap (mobile-safe), toggle in Menu
- **Farm progression**: buy improvements from Malik — drip irrigation (outdoor plots self-water), compost (raises crop quality), hydroponic racks (requires irrigation; expands the repaired greenhouse to 16 season-proof beds). Late-game farming means less watering, not more
- **Housing**: Year 2 lease offer — stay in the studio or take the one-bedroom ($500 + higher rent): a bigger apartment with two windows and a reading nook, and everyone (spouse, kid, pets) moves with you
- **Difficulty**: Cozy / Standard / Challenging at character creation — starting money, rent, and energy costs scale
- **Three more festivals**: Halloween on Main (Fall 28), Friendsgiving at Harbor House (Fall 26), and New Year's Eve — with a midnight countdown moment on the promenade, different if someone's holding your hand

### v0.7 (Phase 6) additions — a bigger city, a fuller week

- **Two more hubs**: Flushing (Golden Mall food court — the best $10 in the game; Maya's family Sunday dim sum happens here) and Williamsburg (Artists & Fleas — a weekend-only flea market with its own rotating stock, hipster pricing, and flea-exclusive finds like a working neon sign). Unlocked by Maya's and Avery's friendship texts
- **Gig work**: one paid gig per day — Joan's café rush ($45), tutoring Sofia's after-school kids ($50, weekday afternoons at Harbor House), or assisting Theo's weekend photo shoots ($70)
- **Cohabitation**: a partner can move in before marriage (one-bedroom required — the studio can't hold two lives). Live-in partners come home evenings, wake up with you, and get their own domestic small-talk
- **Three more festivals**: Open Streets (Spring 8), Marathon Weekend (Fall 5 — the cheer-station stall sells at 1.4×, runners buy anything cold), Movie Night on the Lawn (Summer 18, with a shoulder-situation moment if you bring a date)
- **Deeper pets**: the unofficial Saturday dog-park hour at Lighthouse Park ({your dog} and Biscuit the corgi, founding members), and aquariums grow to three fish via the Corner Market

### v0.8–0.9 additions — readable farming and a real progression loop

- **Farming UX**: a six-slot hotbar, number-key/touch selection, visible target feedback, action sound/particles, contextual hints, onboarding objectives, bulk buying/selling, calendar crop estimates, and comfort settings for text, motion, and weather effects
- **Gentle economy**: rent never creates debt, arrears, or penalties; if cash is short, community assistance quietly covers the difference
- **Crop quality**: deterministic 1–5 star harvests reflect care, compost, tools, and storm damage; quality survives storage, improves selling price, and carries into cooking
- **Meaningful cook-off**: visible dish quality and cooking skill replace hidden random judging
- **Community greenhouse**: unlocked through a free neighborhood repair after the first harvest, beginning with four beds and expanding to sixteen
- **Seasonal gathering**: trees yield small spring, summer, fall, and winter finds without turning them into mandatory chores
- **Responsible salvage**: optional cleanup at the protected ruin produces reclaimed materials and salvage experience; higher skill reveals better recovery jobs
- **Tool progression**: farming actions build skill, while selected upgrades require both experience and recovered materials
- **Low-pressure chickens**: build a three-hen community rescue coop, name each hen, feed or freely graze the whole flock, collect persistent quality eggs, and cook a garden omelet; skipped care has no illness, affection loss, death, or other penalty

### Release checklist

When changing the 3D chapter, rebuild `nyc/index.html` and run the [browser tests](nyc/README.md). Keep the iframe version in `js/radio.js` in sync with the root asset URLs.

Bump BOTH on every release: `CACHE_VERSION` in `sw.js` **and** the `?v=` query on every asset URL in `index.html` (defeats the browser's heuristic HTTP cache).

## Roadmap

- Remaining niceties: deeper career ladders, remaining festival calendar, more thrift/collection depth, Year 6+ evergreen event variety.
- See the design document for the complete five-year vision.

# Spoofball design

How Spoofball looks and why. The live [style guide](https://klenwell.com/spoofball/style/) shows the current tokens and components. This document records the decisions behind them.

- **Tokens:** `src/design/tokens.ts` is the single source of truth. CSS reads the tokens as custom properties (`--color-mosh`, `--team-blue`, `--space-4`, …), which `installDesignTokens()` generates. Canvas drawing code imports them directly.
- **Epic:** [#16 Design direction](https://github.com/klenwell/spoofball/issues/16).

## Decisions (2026-11-20)

These were chosen by the owner from a set of mockup comparisons.

1. **Feel: light, flat, modern, built from circles** (the owner's decision on #30, 2026-11-21).
   - An off-white page (`--color-background`, `#F5F6F8`), white bars and cards (`--color-surface`), dark text, hairline borders, and geometric shapes. No gradients, and **flat discs with no shadow** (the owner's pick on #30, after comparing both).
   - **Why:** it's clean and easy to read on a phone, and it suits the white court. It's mockup (b) from the first comparison.
   - **History:** on 2026-11-20 the owner first chose (a), dark and minimal, refining the prototype's near-black look. Seeing the app shell (#21), they preferred (b), light, flat, modern. Since the court had already turned white (#17) and the wireframes were light, the switch was mostly a change of tokens (#30).
2. **Arena: a circular court with three scoring zones, and a bench for each team.**
   - The owner set the names, colors and layout on #19 (2026-11-20), keeping the prototype's proportions (`court.py`, `match.js`). The positions are in court units (court radius 130 since #51; the prototype's was 150) in `src/game/court.ts` and `src/game/arena.ts`.

     | Zone      | Radius | Look                                                                                                                                                                                                | Score |
     | --------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- |
     | **Apron** | 80–130 | gray outer ring (`--color-apron`)                                                                                                                                                                   | ×0    |
     | **Mosh**  | 0–80   | white circle (`--color-mosh`) with a red outline                                                                                                                                                    | ×1    |
     | **Crush** | 0–25   | red center spot (`--color-crush`), like a hockey face-off spot, inside a thin red ring whose outer edge is the crush's edge, with a 1-unit white gap between them (as in the prototype; owner, #22) | ×3    |

   - **Diagonals:** two blue lines (`--color-court-line`) cross the whole court and split it into quarters. They're decorative, a sporty touch, and the owner kept them after review (#19).
   - **Benches** curve around the court as in the prototype's arena mockup: the visitor's above, yours (home) below. Each has 5 seats, one per spoof, spaced 17° apart and centered on its side of the court, as in the prototype (#44; the first version had 6).
   - **The arena is taller than wide,** so it suits a phone in portrait.
   - **The apron is lighter than the prototype's `#CCCCCC`** (`#D9DCE1`), so every disc's trim keeps at least 3:1 contrast on it.
   - **A gray edge** (`--color-court-edge`, 3:1 on the page) shows where the court ends, because the apron is close to the light page's color (#30).
   - **The benches are white with a thin outline** (`--color-bench-edge`), and the seats light gray. A light gray bench would drop 5 of the 8 team colors below 3:1 (#30).
   - **History:** on #17 the owner chose a light court over the dark court in the first mockups.
   - **Why it matters:** scoring depends on which zone a spoof is in, so the court's markings are part of the game.

3. **Spoof marks: custom geometric marks, drawn in code,** 16 in all (#74, the owner, 2026-11-24). Every spoof starts with its type's mark, and you can give a spoof of yours any of the 16 when you draft it.
   - **Each type's default** suits the type:
     - king: a crown;
     - queen: a gem;
     - rook: a mallet;
     - bishop: a starburst;
     - knight: a shield;
     - pawn: a dot, whatever its hidden subtype.
   - **Ten more to choose from:** heart, lightning bolt, infinity sign, anchor, light bulb, star, boxing glove, diamond, club and spade.
     - The diamond (♦), club (♣) and spade (♠) were the bishop's, rook's and knight's marks before #74; the king's four-point star and the queen's asterisk were retired.
     - The boxing glove replaced a raised fist, which blurred at 10 px. It's traced from a sample the owner chose, as a right-handed glove leaning right. The line that sets off its thumb is a `cut`: a stroke in the disc's own color.
   - **A free choice, with no block on duplicates.** Any spoof on your team can wear any mark, and two can wear the same one. The game never picks a mark from a spoof's skills, so a mark reveals nothing hidden. Once you change it, it says nothing about the spoof's type either. Computer teams wear their types' marks.
   - **Pawn subtypes are hidden.** There are 8 spoof types but 6 the player can know: basic, noble and angry pawns are all just pawns. A subtype shows only through how the pawn plays in a match (the owner's decision on #18, 2026-11-20). The prototype did the same, sending only "pawn" to the browser. In code, `shownType(type)` gives the type a player can know, and `defaultMark(type)` its mark.
   - **Why geometric marks:** they look the same on every device and stay readable on a 10 px disc. Chess glyphs blur at that size, and emoji vary by device and get muddy. Every mark is checked on the style guide at radius 10, 16 and 24, in both kits, on the mosh, the apron and the crush.
   - **History:** the first marks (#18) were a star, an asterisk, a club, a diamond, a spade and a dot, approved as placeholders. #74 replaced them (and closed #25, the plan to revisit them).
4. **Team colors: 8 named colors, re-tuned for the light court, with home and away kits.**
   - The names come from the prototype: red, orange, gold, green, teal, blue, purple and pink.
   - Each color is just dark enough to stand out on white, so all 8 have similar weight, and pure red against pure green is avoided.
   - **Cost of the white court:** the light colors had to deepen. Gold is now an olive-leaning `#A98921`, because a bright gold is only about 2:1 on white. Refining colors is part of #19.
   - **Home kit:** a disc filled with the team color (`base`), trimmed in its `deep` shade, with a white mark.
   - **Away kit:** a white disc trimmed and marked in the team color's `deep` shade. The trim uses `deep` rather than `base` so it stays clear on the gray apron. On the light court, the trim and a light drop shadow on every disc are what separate it from the court.
   - **In a match, your team is always home and the visitor always wears away** (the owner's decision on #19, 2026-11-20, replacing an earlier "away only when the colors clash" rule).
     - **Why:** you mostly watch a match play itself, so you need one constant rule for telling the teams apart: **solid discs are yours, white discs are theirs.** It works whatever the colors, including two teams of the same color. Many sports do the same, with road teams always in white.
     - **Cost:** the opponent's color shows only in its trim, and white discs on the white mosh are quieter, relying on their trim and shadow.
     - See `matchKits()` in `src/design/kits.ts`.
   - **Why kits:** the owner proposed them on #17, modeled on home and visitor uniforms, because there are only 8 colors and two teams will sometimes share one.
   - **Checked by unit tests:**
     - every disc's trim, in either kit, has at least 3:1 contrast on the mosh, the apron, the benches and the seats;
     - every `base` color has at least 3:1 contrast on the white mosh;
     - every home mark (white) has at least 3:1 contrast on its disc;
     - every away mark (`deep`) has at least 4.5:1 contrast on white;
     - every `base` color has at least 3:1 contrast on the white benches;
     - on the page and on surfaces, text and muted text have at least 4.5:1 contrast, the accent at least 3:1 (it's for graphics), and `--color-accent-text` at least 4.5:1 (for labels and links).

     **The crush is the exception.** The owner's red has about the same brightness as the trims, so a disc on the crush stands out by hue alone, not by brightness. (Until #30 a light shadow helped too; the discs are flat now.) A red home team on the crush is the weakest case (the visitor is always white). **The owner accepted this for now** (#19, 2026-11-20).

     3:1 is the WCAG minimum for meaningful graphics (WCAG 2.1, 1.4.11).
5. **Navigation: a bottom tab bar on phones, a top bar on desktop.**
   - The tabs are **Match · Pharm · Stats** (renamed from Scrum on #20, 2026-11-20, when "match" became the whole contest).
   - **Each tab has its own URL** (`#/match`, `#/pharm`, `#/stats`), so Back, Forward and reload behave as on any website (#21). A missing or unknown hash opens Match. The tabs are links in a `<nav>`, with `aria-current="page"` on the current one, and focus moves to the new screen's heading after a tab change. See `src/ui/tabs.ts`.
   - **Why:** it's the standard phone pattern. It's always visible, reachable with a thumb, and one tap from any screen. The prototype's circular hub was the alternative, but it adds a tap to every move.
6. **Where the design lives:** the live style guide (`/spoofball/style/`) plus this document.
   - **Why:** the owner reviews the design on the real site, where it's rendered exactly as the game renders it.

7. **A spoof's abilities are hidden. Players infer them from how it moves** (the owner's decision on #20, 2026-11-20).
   - No screen shows a spoof's **skills** (11), **comps** (5) or **pawn subtype**: not the draft, not Pharm, not Stats.
   - **This is stricter than the prototype.** The prototype never showed skills, but its Pharm roster showed each spoof's 5 comps as "spangles": a circle per comp, sized and colored from red to green by its value, with an icon (`CompSpangle` in `public/js/app/models/rook.js`). There were no numbers, but you could read them at a glance.
   - Spoof cards and stats show only the mark and **outcomes**: matches and scrums played, points, points per scrum, and +/− per scrum (team points minus opponent points while that spoof played, from the prototype's stats page).
   - **Why:** the game should reward intuition and watching, not number-crunching.
   - **A price is the one number the combine shows** (#72, the owner, 2026-11-23). It's a rough, deliberately noisy hint of a candidate's raw skill total, never of a single skill, and it doesn't reflect which skills a spoof has.
8. **The draft is a combine,** modeled on the NFL Scouting Combine (the owner's idea on #20).
   - **Warm-ups:** every candidate moves on its own in a small round cell, so you can scan the pool like a scout.
   - **Drills:** tap a spoof to open a small drill court with 4 short drills (#73): _sprint_ (dash across and back, again and again), _blow_ (grow from its starting size), _hold_ (stay in the mosh while a dummy pushes) and _teamwork_ (you send it a message, and see whether and how soon it acts on it). Each plays for about 3 seconds, with no numbers.
   - **Some randomness,** like a real combine: a spoof shows its traits, but not a perfectly repeatable test.
   - **The combine reuses the match simulation,** so a spoof behaves in drills exactly as it will in a match. So the Draft (New Team) epic, which builds the combine, depends on the Match epic.
   - **Scouting in Pharm:** you can run drills on your own spoofs before replacing one. Replacing uses a small pool of 3 prospects. The prototype's pharm had this idea, but felt clunky, so the owner wants it **clean and easy to use**.

## Wireframes

Low-fidelity phone sketches (#20), to guide the epics that build each screen. They're gray boxes and labels, not designs. Solid discs are yours (home kit) and hollow discs the visitor's (away kit). Regenerate them with `python3 docs/design/wireframes.py docs/design`.

### Draft (New Team)

![Draft (New Team) wireframes](design/wireframe-draft.svg)

1. **Your team:** a name (up to 16 characters, as in the prototype), one of the 8 colors, and an emoji logo, with a preview.
2. **Combine warm-ups:** a grid of candidate cells, each spoof moving in its own cell, with its name and price. Tap a cell for its drills (#73). Picked cells are outlined, and a strip at the bottom fills to 5, with the budget left (#72). In the strip you can rename a pick, and tap its disc to choose its mark (#74).
3. **Drills:** sprint, blow, hold and teamwork tabs on a small court, with the candidate's name and price (#73). A caption above the court says what to watch for and why it matters, and a timer in its corner counts down the drill. "Draft this spoof" or "Next candidate".

There's no tab bar until the team exists. On desktop, the warm-up grid widens to more columns and the drill court opens beside it.

### Match

![Match wireframes](design/wireframe-match.svg)

1. **Mise:** the scoreboard on top, then the arena. Tap a spoof on your bench (below), then tap the apron to place it.
2. **Scrum in play:** a clock bar under the scoreboard. The spoofs play on their own while you watch, and you can pause.
3. **Result:** the final score, the score by scrum, and each of your spoofs' points.

On desktop, the arena sits in the center with the scoreboard above it.

### Pharm

![Pharm wireframes](design/wireframe-pharm.svg)

1. **Roster:** your team and its record, then 5 rows, each with a moving spoof and its outcomes. "Re-draft the team" runs a full combine (#111).
2. **Spoof card:** the spoof warming up in its cell, its outcomes, then "Scout: run drills" (built as "Run Drills", #112) and "Replace this spoof".
3. **Replace:** 3 prospects, for one draft pick. Tap a cell for drills, then pick one and swap it in. Your picks show as 3 dots.

### Stats

![Stats wireframes](design/wireframe-stats.svg)

1. **Team:** record, matches played, points per match, best score, and a match log.
2. **Spoof lines:** a row per spoof with matches, scrums, points, points per scrum and +/− per scrum. Tap a row to open its card in Pharm.

## Decisions for later epics (2026-11-20)

The owner settled these while reviewing the wireframes on #20. Each epic still refines the details when it's planned.

### Match

- **The mise follows the prototype** (`mise.py`). Each team places 3 spoofs before every scrum, in 6 turns.
  - The **host** places last (turn 6). For now the host is picked at random each match, separately from kits and benches.
  - The other team places on turn 4 or 5, at random. The remaining turns are random, except that a team can't take its last turn while the other team hasn't taken its first. The order is new every scrum.
  - **Placement rule:** of each team's 3, at least 2 go on the apron and at most 1 anywhere on the court.
- **A team has 5 spoofs** (the owner, on #43, 2026-11-21), as in the prototype; the pitch's 6 had carried through by mistake. With 3 on the court each scrum, only 2 can rest, so at least one spoof plays two scrums in a row. Who plays tired, and who gets the full rest from sitting out, is a coaching decision.
- **Fatigue carries across a match's scrums.** Between scrums every spoof recovers part of the way (up to 66%), and a spoof that sat out a scrum can recover fully. Recovery depends on hidden stamina and impact, plus some randomness. Fatigue resets each match.
- **Spoofs move as in the prototype** (the owner, on #46, 2026-11-21). There's no acceleration or friction. A spoof thinks a few times a second, more often with high iq and as the clock runs down, and heads for its goal at its burst speed. It coasts and grows between thoughts, skids on reaching its goal, and tires about 20 times a scrum.
  - **Spoofs only grow during a scrum.** Tiring slows their growth, but nothing shrinks them.
  - **Grace sets how a spoof skids and turns** (burst, constancy and stamina). Mass only matters in collisions, where the heavier spoof is pushed less.
  - Shrinking on hits, and mass in turning, are ideas for later: #47.
- **The spoof AI builds what the prototype meant, not how it played** (the owner, on #37, 2026-11-21). The prototype's AI had bugs: its spoofs mostly drifted toward the nearest group, ignoring the crush, and its charges at opponents never expired, because they timed out by wall-clock time. Here:
  - a spoof surveys the spots within its vision (range from vision, detail from iq), and values each by zone and by the teammates sharing it, the same overlap bonus scoring uses;
  - it prefers nearer spots a little, and misjudges more with low smarts;
  - it holds its spot when nothing it sees is worth more;
  - it charges a spot crowded with 2 or more opponents, until it hits one;
  - each time it thinks, it re-values its current goal on the court as it is now, and keeps it only if nothing it sees is worth more. Only charges expire, after 1.5 seconds of game time, so a spoof doesn't chase a spot it can't reach (the owner, on #48);
  - teammates share goals as in the prototype: sent by leadership, followed by charisma and cooperation. A followed goal keeps the sender's persuasion (charisma × 0.015, up to 1.5) as a weight on its value. A spoof steers for a followed goal at its next thought, as in the prototype, so a quick-thinking spoof acts on advice sooner (the owner, on #48);
  - a spoof re-aims at its goal every time it thinks, as in the prototype, so one knocked off course heads back.
- **How lively scrums are** (the owner, on #49, 2026-11-21, after watching scrums with review-only sliders):
  - **Opponents bounce a little,** at a bounciness of 0.25: they rebound with a quarter of their closing speed, then push. The prototype only shoved, because of a bug (#34).
  - **Spoofs think at 3× the prototype's pace.** The whole iq curve is scaled, so a spoof at iq 99 decides about 12 times a second and one at iq 1 about once a second. Past about 3×, more thinking made spoofs hold good spots more, flattened the skill edge, and cost smart spoofs growth (#50).
  - **A skid keeps at least 10% of a spoof's speed,** so a spoof reaching its goal drifts on rather than stopping dead. Grace still decides the rest.
- **Spoofs attack** (the owner, on #51, 2026-11-22). Watching scrums, the owner found each team settled on its own patch of court. Now spots with opponents on them pull spoofs in, for knocking them off and denying the other team points:
  - **Temperament:** every spoof has a hidden temperament, how keen it is to attack. It's its own trait, **not a skill**: it sits outside the skill budget, so it's a style of play, neither better nor worse. It varies by type: angry pawns run hottest (1.7 on average), then knights (1.4), rooks (1.2), kings and basic pawns (1), queens (0.8), bishops (0.7) and noble pawns (0.5), each spoof within ±0.4. It's never shown on screen.
  - **Appetite = aggression level × 2 × (temperament − 0.7).** Above 0.7 a spoof is drawn to opponents, and a hot one charges even a single opponent. **Below 0.7 it's shy:** it steers around opponents and never charges. Simply scaling by temperament left hot and calm spoofs landing the same hits, so the owner chose shy calm spoofs.
  - **The aggression level is 2** (the owner, on #51, 2026-11-22): it made matches more kinetic.
- **The mosh can be smaller** (the owner, on #51). Only the mosh shrinks: the crush stays at radius 25, and the apron stays a ring 50 wide, room to place a full-size spoof. The court's radius is always the mosh's plus 50. **The owner picked a mosh of 80** (2026-11-22), so the court's radius is 130, down from the prototype's 150. The preset lineups and the style guide's samples were moved onto it with `fitToCourt`, keeping each spoof in the same zone.
- **Hits show a ring burst** (the owner, on #53, 2026-11-22). A contact between opponents usually lasts a single simulated frame, so without a cue the eye reads it as spoofs stopping just short. Each new contact, the same hits counted as dings and dongs, shows a ring bursting outward from the point of contact for **0.25 s**, thinning and fading as it goes. It's drawn in the dark highlight ink, which reads on the white mosh, the gray apron and the red crush. On review-only controls, the owner picked the ring burst over a squash of the two discs or both, and 0.25 s from 0.1–0.4 s. It's purely visual: the simulation, scores and stats are unchanged. With the player's reduced-motion setting, the ring stays one size and only fades.
- **The mise** (#39). Before the scrum, you and the Embers take turns placing 3 spoofs each, in the order the rules above give. A row of 6 dots, one a turn in each team's kit, shows whose turn it is, and the scoreboard counts each team's spoofs left to place.
  - **Your turn: drag a spoof from your bench onto the court,** as in the prototype (the owner, 2026-11-22), **or tap** it and then tap a spot (the owner chose to keep tapping too). While you drag, the spoof shows where it would land: a green halo on a spot it may go, or faint with a dashed ring on one it may not, with the reason in the caption. On a touch screen it's held 30 court units above your finger, so you can see it. When it would use your one spot inside the red line, the red line is drawn heavier and the caption says so. **The red line resists** (the owner, 2026-11-22): dragged from the apron, a spoof stays against the line on the apron side until it's pushed 24 court units past it (the owner tried 12, then 18), even while your spot inside is unused, so it's never used by accident. Once across, it moves freely inside. **Once your spot inside is used, the line stops a dragged spoof altogether:** it slides along the line on the apron side, and lets go there. Taps go where you aim. **A dragged spoof stops against other spoofs** (the owner, #61, 2026-11-22), yours or the Embers', just touching them, and slides around them as you keep dragging; it's never shown over one. Let go on a spot that isn't allowed, or on your bench, and it goes back to its seat.
  - **The nudge:** a spot too close to another spoof, off the edge, or just over the red line when it must go on the apron is moved to the nearest spot that fits, up to 10 court units, about half the smallest spoof's width. Further than that, it's refused.
  - **A grace period of 1 s** (the owner, 2026-11-22; the prototype's was 1.5 s): after you place a spoof, a ring fills around it, in lime green (`graceRing`, the owner, 2026-11-24, on #76; black before). The ring around your picked spoof on the bench is the same lime, on a white track, so it keeps 3:1 on the gray seat; the opponent's placement outline stays black. Until it's full, drag the spoof somewhere else (the ring starts again), or back onto your bench. Picking another bench spoof meanwhile swaps it in. When the ring is full, the spoof locks and the turn passes.
  - **The caption** (what to do now, or why a spot is refused) sits over the Embers' bench, on a white panel 80% opaque (the text fully opaque), so it's on screen whenever the arena is (the owner, 2026-11-22; above the court it scrolled out of view). Presses pass through it. Its type scales with the arena, 12 to 16 px, so the longest caption still fits on the bench on a small phone. During the scrum it says how to pause. The scoreboard shows each team's spoofs left to place, then its points.
  - **The scrum starts by itself** once all 6 spoofs are placed, after a 1-second cue: "Scrum!" over the court (the owner, 2026-11-22).
  - **The Embers' turn:** after a 0.9-second pause, they place a random spoof from their bench at a random valid spot, every point on the court equally likely. So they use their one spot inside the red line in almost every mise (the inside is far bigger than the ring of apron a whole spoof fits in). Each placement is outlined in black, fading out over 1.5 seconds, so you can see where it went and then it gets out of the way (the owner, 2026-11-24, on #76; it stayed until your next move before). The prototype's computer coach only placed on the apron, hugging the mosh.
  - **Keyboard placing** is saved for an accessibility epic (#55).
  - A match's host, turn order, the Embers' moves and the scrum all come from one seed, so with your taps a match can be replayed.
- **A match** (#40) is 3 scrums against another team, each with its own mise. Your team plays a team from the league, drawn for each match (#75); the quick start's Spoofs play the Embers. The scoreboard shows which scrum it is ("Scrum 2/3") and the match score, with this scrum's live score added while it plays.
  - **When a scrum ends, a beat of 1.25 s** (the owner, #59, 2026-11-22): the court stays in view with the spoofs where they settled, and the caption says the scrum is over, before its result appears.
  - **Between scrums, a break,** with the scrum's result over the court (the owner, #58, 2026-11-22): a panel 80% opaque (the text fully opaque) with each team's score in that scrum, the match score so far, and what each spoof of both teams scored, or "sat out". **Next scrum** is on the panel and starts the next mise when you're ready (the owner chose a button over an automatic start), so you can look at the board and choose who rests. On the bench, tired spoofs look tired (see-through, as on the court), the clue to who needs a rest. **Every seat on both benches has a small dark crosshatch in its middle** (the owner, #59, 2026-11-22): a fresh spoof hides it, and the more tired a spoof, the more plainly it shows through, a gauge to read fatigue against without changing the spoof. **A spoof is at its most see-through (30% opaque) at fatigue 70** (the owner's pick on #59; it was 100), so a spoof carrying a typical 20–30 fatigue into a mise is 80–70% opaque, on the bench and on the court.
  - **Recovery follows the prototype** (`recuperate`): each tiring skill (growth, burst, iq) regains a random share of what it lost. The most is set by stamina, with impact counting half (`(stamina + impact × 0.5) ÷ 1.5` percent), capped at 66% at the break; constancy raises the least (that same stamina-and-impact figure × constancy ÷ 100 × 0.5, so always under half of it). Fatigue drops by the share regained. A spoof that sat the scrum out rests first, with a cap of 100%, then takes the break too. Nothing recovers after the last scrum. Recovery restores toward the spoof's form for the match (below), not its own skills.
  - **Skills skew by match and by scrum** (the owner, #62, 2026-11-22), after the prototype's `apply_constancy_skew` and `apply_teammate_impact`. Both are hidden, and both come from the match's seed. Only the prototype's seven skewed skills move: growth, burst, stamina, iq, vision, charisma and cooperation; never size, mass, impact or constancy. See `src/game/skew.ts`.
    - **Its form, once per match.** At the start of each match, every spoof of both teams is skewed into its form for that match, each skill drawn separately: an impact draw, from (impact − 100)% to impact%, × 20, × a share from −(100 − constancy)% to +(100 − constancy)%. The share's random sign makes it as likely to go up as down whatever the impact, so impact only sets how wide the swing is. It's widest at both extremes, impact 90 and impact 10 alike, and least at 50; constancy narrows it. It lasts the whole match.
    - **A nudge from its court-mates, every scrum.** At the start of each scrum, each spoof on the court is nudged by each of its court-mates in that scrum: the same impact draw × 8, summed, × (100 − constancy)% of the spoof's own constancy. That damping has no random sign, so a high-impact court-mate lifts a spoof on average (about +3 per skill at impact 90, before damping) and a low-impact one drags it down. Spoofs on the bench neither get nor give a nudge. **It lasts only that scrum**: in the prototype it built up from scrum to scrum.
    - **Never extreme:** form and nudge together stay within **±10** of a spoof's own skills (the owner's pick), and within 1–99. Over 600 matches of the preset teams, a skill moves about 2 on average and 6 at the 95th percentile, and the cap binds about 1% of the time. Smart teams still win every time. The Embers' higher impact (64 on average, to the Spoofs' 44) lifts them a little: the Spoofs (then the Comets, renamed on #71) won 26% of computer-placed matches, down from 34%.
  - **The match scorecard** (the owner, #60, 2026-11-22) shows over the arena when the match ends, on the same panel as a scrum's result, after the prototype's box score: who won ("You won, 52–38", or lost, or a tie), each team's score in each scrum and in all, and each spoof of both teams, scrum by scrum, with a dot for a scrum it sat out, and its total. It covers the whole arena and scrolls within, with **Play another match** always in view. That starts a new match: the same teams, a new seed and a new host, and fresh spoofs.
  - **A match record** (`matchRecord` in `src/game/match.ts`) holds the teams, the score by scrum, the result, and each spoof's scrums played, points and behavior stats, and the logos. Since #89, your saved team's matches are added to its stats (see [Stats](#stats-1)).
- **The live scoreboard estimates every spoof every frame** (#49). The prototype estimated one spoof a frame, so its live score could end several points off the final score and jump at the whistle. This one ends within about 2. The final score is always the exact one.
- **A scrum lasts 8 seconds.** The prototype simulated 300 frames a scrum. That number isn't fixed: the Match epic picks a frame rate that serves gameplay and performance (the owner, on #27). **It stays at 300 frames** (37.5 a second; #41, 2026-11-22). The tuning above was all done at that rate, drawing is smoothed to the screen's own frame rate, and a scrum simulates in about 18 ms on a CPU slowed 4×, well under the 1-second limit. So neither gameplay nor performance calls for a change.
- **The preset teams aren't equal, and that's fine** (the owner, #62, 2026-11-22). The point of the game is to adjust your team, so an imbalance is expected. With both teams placed by the computer, the Spoofs win about a quarter of matches against the Embers.
- **Match totals stay in the prototype's range,** checked over 60 seeded matches by `src/game/balance.test.ts` (#41). A team's total has a median of about 42 in those matches (46 over 1,000), and over 95% of totals fall between 10 and 100.
- **Ties stand.** A match can end in a tie, and records are win–loss–tie. The prototype had overtime but had turned it off.
- **Scoring follows the prototype** (`scorekeeper.py`). A scrum scores a snapshot of where the spoofs end up: the court area each covers, × 0.002, × the zone multiplier, × **how many teammates cover the same spot**, the spoof itself included. So 2 overlapping teammates score 4× for the team where they overlap, and 3 score 9×: overlapping teammates is part of the game. Opponents on the same spot don't change it. A match usually totals 10–100 points. (Corrected on #34: the first version of this line left out the teammate bonus.)
- **Watching controls: pause only.** Tap to pause and resume. Speed controls and replays wait until after the MVP. Replays are possible because a match can be replayed from its seed.

### Draft (New Team)

- **Spoofs have names** (#28). A name is a playful word and a first name, such as "Dizzy Gus": up to 16 characters, different from every other on its team, ignoring case, and with no word used twice on a team. Every spoof gets one when it's made, computer teams' included, from the same seed as its skills. It shows on the scrum result, the match scorecard and the combine. The word lists are in `src/game/spoof-names.ts`, for the owner's review. You can rename a spoof when you draft it (#72), and later in Pharm.
- **The team logo comes from a curated set of 24 emoji,** shown as a grid (the owner picked them on #77 and #71). Computer teams draw from the same set.
- **The game opens on a splash screen** when there's no saved team (#71): **Create your team**, or a quick start, **Play as Spoofs**, which saves nothing. The **Spoofs** (👻, blue) are the default team, the Comets until v0.2.0. The header shows the team in play and links back to the splash screen to switch.
  - **With a saved team** (the owner, 2026-11-24, on #75), the splash screen offers **Play a match** and **Create a new team**. **Play as Spoofs** is only for a player with no team of their own.
- **The league** (#75): 7 computer teams your team plays, one drawn at random from each match's seed, so a match still replays. They're ordered by the days of the week, weakest first (the owner, 2026-11-24), though the days don't show: a daily challenge may use them later.

  | Day       | Team             | Color  | Logo | Level | Target | Beaten by a typical drafted team |
  | --------- | ---------------- | ------ | ---- | ----- | ------ | -------------------------------- |
  | Monday    | Sacramento Pawns | pink   | 🍕   | 42    | 85%    | 92%                              |
  | Tuesday   | Frisco Bros      | gold   | 🐸   | 44    | 75%    | 78%                              |
  | Wednesday | Middling Talents | teal   | 🐶   | 46    | 65%    | 66%                              |
  | Thursday  | Ohio Streamers   | green  | ☄️   | 48    | 50%    | 53%                              |
  | Friday    | Texas Muskrats   | red    | 🍆   | 50    | 40%    | 37%                              |
  | Saturday  | Drag Queens      | purple | 👑   | 52    | 30%    | 35%                              |
  | Sunday    | Yosemite Goats   | orange | ⭐   | 55    | 15%    | 15%                              |
  - **A team's strength is its spoofs' hidden skills,** drawn from a fixed seed (`src/game/league.ts`). Its level, the skill points a skill its spoofs are drawn near, rises steadily through the week. But a level alone doesn't set a team's strength: two teams with the same total play very differently, depending on which skills their points land on. So each team's seed was searched offline until a typical drafted team beat it near a target (the owner's choice on #86, 2026-11-24).
  - **A typical drafted team** is 5 random affordable picks from a seeded pool, about 48 a skill, with the computer placing for both sides. The last column is from 300 fresh drafted teams and matches the search never saw. Against the Embers, it wins 48%.
  - **No screen shows a league team's strength or its day** (the owner, 2026-11-24): you find out by playing it. **Since #93, the Stats tab shows league standings** built from your results (the owner, 2026-11-25), so a player can infer which teams are tough. It's fine, the owner says: the record hints at it anyway. The day, and the league's own order, still never show.
  - **The scoreboard and the scorecard show each team's logo** with its name. On the scoreboard, a team's kit swatch and logo sit beside its score, so a 16-letter name has its side's full width on a phone.

- **A new team is drafted in the combine** (#72). The create screen's **Next: the combine** opens it, and **Done** saves the team and plays it. If it replaces your saved team, the last check comes at Done. A draft in progress is saved as it changes, so a reload brings back the same pool and picks. Until #72, a new team got 5 generated spoofs, as the prototype's `Team.new` did.
- **The combine has 10 candidates** for your 5 picks (the owner, 2026-11-23, on #69). It was 15 in the first plan, and 18 for a 6-spoof team before #44 made teams 5. Types are drawn with the combine's own odds, out of 100: pawns 50 (basic 23, noble 15, angry 12), rook 13, bishop 13, knight 14, king 5 and queen 5 (the owner, 2026-11-23, in #72 QA). These are the prototype's odds with fewer pawns and more royals: with the prototype's, about 60% of pools had no king or queen. Every pool has at most 6 pawns and at least 1 royal, so a pool has 4.6 pawns and 1.4 royals on average. (The prototype never used its type odds in play: it drew types evenly. See #43.)
- **A price and a budget, instead of roster limits** (the owner, on #69 and #72). The prototype's limits (at most 1 royal, at most 2 of each face type) don't apply.
  - **The budget is 250 coins** for all 5. Every pool's prices add up to twice that, 500, so a pool of average spoofs costs about the budget for 5, and the 5 cheapest always fit.
  - **A price is 1 to 100 coins.** It follows the candidate's raw skill total, never which skills it has, plus a jitter. So two spoofs with the same total cost about the same even if one plays far better: spotting the bargains is your strategy and skill.
  - **Strength is spread wider** than a new team's: each candidate's total is drawn evenly within ±75 of 528 a spoof, within its type's limits.
  - **Prices swing ±20 coins** from 50 across that spread, before jitter (the owner, 2026-11-23, on #72). A first try swung ±45, which left the weakest candidates at a coin or two, though they have 86% of an average spoof's points.
  - **The jitter** is about 12 coins. Over 400 seeded pools, most prices fall between 23 and 77, about 1 in 4,000 is 1, and the cheaper of two candidates has more skill points about a quarter of the time.
  - The pool size, budget, spread, price swing and jitter are each one setting in `src/game/combine.ts`.
- **You can rename a spoof as you draft it,** up to 16 characters, unlike any other name in the pool.
- **You can choose a spoof's mark as you draft it** (#74): tap its disc in your team list, and pick any of the 16. Two of your spoofs can wear the same mark. The mark you chose shows wherever the spoof does, and it's saved with your team.
- **Warm-ups:** each candidate wanders alone in a small round cell, by the match's own movement rules (thinking, dashing, skidding, bouncing). It doesn't tire or grow there.
- **Four drills** (#73): _sprint_ (hints at burst and stamina), _blow_ (growth and size), _hold_ (mass) and _teamwork_ (cooperation and iq). Each plays for about 3 seconds, can be rerun, and varies a little each time. Vision, charisma and constancy show only in matches.
  - **Teamwork** was the owner's addition (2026-11-23, on #69): you tap one of two spots on the drill court, left or right, and the spoof heeds your message, or not, by a match's rules. Its 3 seconds start at the tap, and nothing says when it ignored you: the timer runs out with the spoof still in the middle (the owner, 2026-11-24, on #73). Two fixed spots, not anywhere you tap, so every run covers the same distance and candidates compare fairly. Your message comes from an average sender (charisma 50, burst 50), so it's heeded as often as the spoof's cooperation, as a share, and arrives a quarter of a second after the tap. The spoof acts on it at its next thought, which iq speeds up.
  - **Sprint and blow play sped up** (the owner, 2026-11-24, on #73). Stamina and growth only show over time: at match speed, a 3-second sprint ends before tiring adds up, and a spoof grows only 4% to 21%. So each simulates a whole scrum (8 seconds) and plays it back in 3, about 2.7× speed. Hold and teamwork play at match speed.
  - **Hold hints at mass only** (the owner, 2026-11-24). In a match, constancy only makes a spoof stop more cleanly at its goal and think more often late in a scrum, and neither shows in a short drill: measured over 150 runs, it moved hold's result by less than 2 units.
  - **Iq shows in every drill,** in how quickly a spoof reacts, as it does in a match.
  - **Tap a candidate to open its drills,** and draft it from the drill court (#73). On a phone the drill court takes the screen; on a wide screen it opens beside the warm-ups, and the candidate's cell is highlighted in light yellow, around its white court.
  - **The drill court** (the owner's review, 2026-11-24, on #73): each drill's caption sits above the court, saying what to watch for and why it matters in a match. A timer in the court's corner counts down the drill's seconds in tenths (3.0, 2.9, …) and then says it's done, so a run where little changes still reads as having run. Hold's dummy is dark gray, in neither team's colors. A more compact layout is #84.

### Pharm

- **A draft pick is a prospect** (the owner, 2026-11-27, on #105 and #106), which replaces the prototype's picks (`models/team.py`: start with 3, one back after each loss).
  - A team starts with none. Each loss (not a forfeit) brings one new prospect, up to 3, which you can scout at once. At 3, another loss replaces the oldest. A prospect keeps the strength it was drawn with until then, and has no price: the losses are its only cost, so scouting is the only way to judge it (#105).
  - **You draft only with 3,** between matches: one of the 3 replaces a spoof, and the slate is cleaned. The others go, and the team is back to 0.
  - **Prospects come from the team's level** (the owner, #105; the rules in `src/game/pharm.ts`, #107):
    - **Most fall between its weakest and strongest spoof** by raw skill total, with a soft middle (the mean of two even draws).
    - **About 4% are outliers,** half above the best and half below the worst, by up to 10% of that edge (the owner, 2026-11-28, #112 review; 15% before).
    - **A tight range widens downward,** to at least 10% of the team's average spoof. It never widens upward: an early version did, and in the balance check every draft lifted the top a little, until teams reached the ceiling.
    - **A hard ceiling on the team's total skill:** 60 a skill on average, 3,300 for a team (the owner, 2026-11-27). A prospect never has more than would bring the team to the ceiling in place of its weakest spoof, so no swap can go over it. Near the ceiling, the range is pulled down toward the weakest spoof, and outliers go only below. No combine draft comes near it: a pool's 5 strongest candidates stay under it.
    - **Types:** a prospect's type keeps the team, in place of any spoof, to 1 royal (king or queen) and 2 of each face type (rook, bishop, knight), as in the prototype. Within that, types follow the combine's odds.
    - **Seeded** from the team's roster seed and the prospect's number, so the same team draws the same prospects.
    - **The balance check** (`pharm-balance.test.ts`): 40 drafted teams lose 60 matches each, drafting at every 3rd loss. With a scout who always takes the strongest prospect, the weakest spoof rises from 474 to 583 on average, and the team from 2,609 to 2,976. Most of that comes in the first 30 losses. The best spoof rises only through outliers, from 577 to 610; with outliers off, it never rises.
    - **Settled in the #112 review** (the owner, 2026-11-28): 4% outliers, up to 10% beyond the range, a minimum half-width of 5% of the team's average spoof, and the soft middle.
- **The roster** (#108, wireframe 1): the Pharm tab shows the team, its record, and its draft picks as 3 marks, filled for each held ("Draft picks ● ● ○ · draft at 3", then "ready to draft"). Below is a row for each spoof, moving in its own cell as in the combine, with its mark, name, matches and points per scrum.
  - **The rows' order is the bench order** in the next match, seat 1 first, and the order of the Stats tab's spoof lines (the owner, #105). Drag a row by its handle, or use its ▲ and ▼ buttons, which work by keyboard and screen reader too. Each change is saved at once. Only the handle takes a touch, so the rest of a row still scrolls the page on a phone.
  - **Not during a match:** from the first scrum until the match ends, the order is locked, and the roster says why.
  - The quick start's Spoofs see a note that the Pharm is for a team you create.
- **The spoof card** (#109, wireframe 2), at `#/pharm/<spoof id>`: tap a spoof's row or name on the roster, or its line on the Stats tab. Back, Forward and reload behave as on any website. **‹ Roster** goes back.
  - It shows the spoof warming up in a larger cell, its name, and 4 tiles: matches, scrums, points per scrum and +/− per scrum. **No type on show** (the owner, QA review on #109): the mark is the only thing that identifies a spoof, and you can change it. Screen readers still hear the type after its name, as everywhere a spoof is named.
  - **Run Drills** (the owner's wording, 2026-11-27, on #109; "Scout: run drills" before #112) opens the combine's drill court for it: the same 4 drills, captions and timer, with no price and no Draft or Next.
  - **Name and mark,** with the draft's rules: 1 to 16 characters, and no teammate with that name, ignoring case; any of the 16 marks, even a teammate's. Each change is saved at once, and the spoof keeps its stats. Not during a match: from the first scrum until it ends, they're locked, and the card says why. Scouting still works.
- **Replacing a spoof** (#110, wireframe 3), at `#/pharm/<spoof id>/replace`, from **Replace this spoof** on its card. **The card shows it only when a swap can happen** (the owner, QA review on #110): 3 picks, no match in progress, and a prospect that could take this spoof's place.
- **Scout prospects** (the owner, QA review on #110): with 1 or more picks, the roster's Draft picks box links to your prospects, at `#/pharm/prospects`. They're shown in the same cells, with their drills, and no swapping. With 3, it says to open a spoof's card to swap one in.
  - It shows your prospects, which are your draft picks, each warming up in its cell as in the combine, with no prices. Tap one to pick it and run its drills.
  - **With 3,** **Swap in** asks first, naming both spoofs and saying the other prospects go, with **Keep** focused. Then the prospect takes the spoof's place, so its bench seat too, the slate is cleaned, and the game opens the new spoof's card, where it can be renamed and given a mark. **Cancel** changes nothing.
  - **With fewer,** you scout them from Scout prospects. Opened by its address, the replace screen says you draft at 3, and each loss brings one.
  - **Only between matches:** with a match in progress, the screen says to finish it, and you can only scout.
  - The team, the cleaned slate and the stats are saved in one write. **The replaced spoof retires** (#100): its totals stay, with the name and mark it had when it left, and the day.
- **Retired spoofs** (the owner, 2026-11-28, on #100): a spoof replaced, or the whole team on a re-draft, retires. It keeps its line on the Stats tab, and its card.
  - **A retired spoof's card** is read-only, at the same `#/pharm/<spoof id>`: its name, its mark on a still disc in the middle of its cell, its 4 outcome tiles, and "Retired Nov 28". Its skills aren't saved, so it can't warm up or run drills, and it can't be renamed, re-marked or replaced. The disc is the middle size, so it hints at nothing. **‹ Stats** goes back. Screen readers hear "retired spoof" after its name, since its type isn't saved.
  - **Only a spoof that played retires with a line:** one replaced before playing a scrum has no totals, so nothing shows.
  - **No cap** on how many, for now: a replacement takes 3 losses, so the list grows slowly.
- **Re-drafting** runs a full combine (10 candidates since #72). It keeps the team's name, color, logo and join date (the owner, #105). **After a clear warning, its 5 spoofs retire** (the owner, 2026-11-28, on #100), keeping their lines with the spoofs retired before, and **its record and prospects start over.**
  - **Re-draft the team** (#111) sits at the bottom of the roster. It asks first, in the game's own dialog: you'll pick 5 new spoofs, your 5 retire and keep their Stats lines, your record and draft picks start over, and the team keeps its name, color, logo and join date. **Keep my team** has focus first. Nothing changes until the combine ends.
  - **The combine** is the new team's: 10 candidates, 250 coins, the same warm-ups, drills, renaming and marks. **Back** goes to the roster. **Done** asks nothing more, saves, and opens the roster with the 5 new spoofs (the owner, 2026-11-28).
  - **A re-draft in progress** is saved like a new team's draft, so a reload returns to it. Meanwhile the old team plays on as it was, and the roster shows **Continue the re-draft** and **Discard the re-draft**. Discarding asks nothing, since the team hasn't changed.
  - **Not offered** while a new team's draft is in progress (the game holds one draft at a time), or during a match (the owner, 2026-11-28). Each time, the roster says why; with a new team's draft, the note links back to it in the combine (the owner, #111 QA; built in #112), and during a match **Discard the re-draft** stays. If a match starts while a re-draft waits, Done is refused until the match is over, and the combine says why. Starting a new team from the splash screen replaces a re-draft in progress with the new team's draft.
  - **Spoof ids never repeat** (#111). Every combine numbers its candidates `p1` to `p10`, so a re-drafted spoof whose id a saved spoof has used gets a round number after it (`p3r2`, then `p3r3`), and never takes over a retired spoof's line. The roster keeps its count of prospects drawn, so new prospects' ids (`x4`, `x5`) don't repeat either.
  - **What's saved:** a re-draft's draft is marked `redraft: true`. Finishing it saves the team, its stats and its cleaned roster in one write, and ends the draft. Stats or prospects that can't be read are left as they were.
- **What's saved** (#106, save version 6): beside the team and its stats, its Pharm (`Roster` in `src/game/roster.ts`): up to 3 prospects, oldest first, saved as spoofs are. Their number is the team's draft picks, so there's no separate count. A seed and a count of prospects drawn let #107 draw each new prospect the same way every time. Each spoof's totals also keep the name and mark it had in its latest match, so a spoof that leaves the team can still be shown (#100). Since #100, a retired spoof's totals also keep when it retired: the day, and an order from 1 that puts two on the same day in order. Version 6 hadn't shipped, so the version stays 6. A new team starts with none of it; a version 5 team loads with no prospects, its stats kept.

### Stats

- **The MVP shows outcomes only:** record, matches, scrums, points, points per scrum and +/− per scrum.
- **Only your saved team is recorded** (the owner, #88, 2026-11-25), never the quick start's Spoofs. A match is recorded when its scorecard shows (#89). Your team's stats, saved with it (`src/game/stats.ts`), hold:
  - the day it joined the league. A team saved before #89 has none, rather than a guess;
  - its wins, losses, ties and forfeits, its points and best score (finished matches only), and its record against each opponent;
  - each spoof's matches, scrums, points and +/− (summed over the scrums it played: its team's points minus the opponent's in that scrum), and its behavior stats, never shown;
  - **a log of the last 20 matches** (the owner, #88). Older ones drop off the log, but still count in the totals.
  - Averages are worked out from the totals when shown. Creating a new team starts a fresh record, and the replace dialog says so.
- **Leaving a match unfinished is a forfeit loss** (the owner, #88; built in #90). A match counts as started once its first scrum starts, so leaving during the first mise costs nothing.
  - **Leaving** means reloading, closing the tab or browser, or going to another site. The browser warns first with its own "Leave site?" prompt, whose text can't be changed. Mobile browsers often skip it, but the forfeit is recorded anyway: the match in progress is saved as its first scrum starts and after each scrum's result, and the next load records it.
  - **A forfeit is a loss** in the record and against that league team, logged as **F** with the score so far. Spoofs keep credit for the scrums whose result you saw, and the match counts toward their matches. Points per match and the best score count finished matches only.
  - **Not leaving:** switching tabs, or visiting the start, create or combine screens. The match pauses and waits. **Play a match** on the start screen takes you back to it (the owner, #90).
  - **Creating a new team doesn't forfeit** (the owner, #90): when you finish the combine, the old team's record goes with it, so there's nothing to record a forfeit on.
- **The Stats tab** (#91), after wireframe 1:
  - **Your team:** its color disc, logo and name, and "Joined the league · Nov 2026", left out for a team saved before #89.
  - **Four tiles,** two to a row from 320 px up: the **record** as W–L–T with forfeits counted as losses ("Including 1 forfeit" under it when there are any), **matches** (forfeits included), **points per match** to one decimal place, and the **best** score. The last two count finished matches only, and show "–" before one.
  - **Spoof lines** (#92), under the heading **Team Stats** (the owner, #94), after wireframe 2, between the tiles and the log (the log can run to 20 rows): a row for each of your 5 spoofs in team order, with its mark and name under a **Spoof** heading, then **Mat**, **Scr**, **Pts**, **Pts/scr** and **+/−** (per scrum). Screen readers hear each heading's full name. Averages are to one decimal place, and +/− shows its sign ("+1.9", "−1.0" with a true minus sign, "0.0"). A spoof that hasn't played shows 0 for its counts and "–" for its averages. A footnote says what +/− means. Below 30rem (480 px) the names drop to the numbers' size, 14 px, so a two-word name wraps between its words rather than mid-word at 320 px (#95). Lines are kept by spoof id, so a renamed spoof keeps its line. A spoof's name opens its Pharm card (#109).
  - **Retired spoofs** (#100) follow the team's 5, under a **Retired** heading row in the same table, styled as the column headings, so the columns still line up. The most recently retired comes first. Their discs are faded, and their text keeps full contrast. A retired spoof shows the name and mark it had when it left, and its name opens its read-only card. A spoof that left before its name was saved (#106) takes its newest name in the log, or "Retired spoof", and the dot mark. With no retired spoofs, there's no heading.
  - **League standings** (#93), after the spoof lines: your team, in bold, among the league's 7, each with its W–L–T and win percentage (the owner, 2026-11-25).
    - **Each league team's record is its own,** from its matches with you: your losses, forfeits included, are its wins. Your team's is your overall record. The Embers, who play only the quick start, aren't listed.
    - **Win percentage ignores ties** (the owner): W ÷ (W + L), shown baseball-style (".667", "1.000").
    - **Best first,** then more matches played, then name. A team with only ties shows "–" and sorts after every team with a percentage. Teams with no matches show "Not played" and come last, by name, so the league's own order (weakest first) never shows.
  - **The match log,** newest first, up to 20: the result's letter (W, L, T, or F in muted ink), the opponent's logo and name, and the score with yours first. Scores line up in the numeric font. Screen readers hear "Won against Frisco Bros" rather than a bare letter.
    - **Colored by result** (#95, the owner's choice of piping): a stripe down each row's left edge, and the letter, in green for a win (`resultWon`) and red for a loss (`resultLost`), both 4.5:1 or more on white. A tie's stripe is gray (`resultNeutral`). A forfeit's row is gray (`forfeitRow`), with a muted stripe, setting it apart from a loss. The letter still says the result without color.
    - **When it was played** (#95), under the opponent, small and muted: "Nov 25, 2:41 pm" in local time (the owner's choice). Each logged match saves its local time as `HH:MM` beside its day. A forfeit takes the time its match in progress was last saved. Matches logged before #95 have no time, and show their day alone ("Nov 25").
  - Before your first match it says so, with a link to the Match tab. The quick start's Spoofs see a note that they don't keep stats, with **Create your team**.
  - It reads the saved stats each time it's shown, so it's current after every match.
- **The match scorecard says whether the match was recorded** (#94), between its tables and **Play another match**, which stays the main button: "Recorded. Record 4–2–1 · See stats", with a link to the Stats tab. If the save fails, it says why in plain words, in bold red (the crush's red, darkened a quarter so it reads over the court behind the panel), and never claims it was recorded: "The browser's storage is full, so this match wasn't recorded." (the owner, #94). The quick start's Spoofs see no line.
- **The simulation still records the prototype's behavior stats,** without showing them: imps (decisions), pings and pongs (messages sent and received), heeds and jecks (messages followed and ignored), dings and dongs (hits given and taken), and doves and trees (frames overlapping 1 or 2 teammates). Showing a few, such as dings and dongs as result-screen highlights, is a post-MVP idea. Some of them, like heeds against jecks, would come close to revealing hidden skills.

## Tokens at a glance

| Group       | Tokens                                                                                                                                                                                                                               |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Palette     | `background`, `surface`, `mosh`, `apron`, `court-edge`, `crush`, `mosh-line`, `court-line`, `bench`, `bench-edge`, `seat`, `court-text`, `text`, `text-muted`, `line`, `accent`, `accent-text`, `white`, `highlight`, as `--color-*` |
| Team colors | `red`, `orange`, `gold`, `green`, `teal`, `blue`, `purple`, `pink`, as `--team-*` (base) and `--team-*-deep`                                                                                                                         |
| Type        | `--font-body` (system UI), `--font-numeric` (monospace, for scores). Sizes from `--text-xs` to `--text-display`, on a 1.25 scale                                                                                                     |
| Spacing     | `--space-1` to `--space-12`, on a 4 px grid                                                                                                                                                                                          |
| Radii       | `--radius-sm`, `-md`, `-lg`, `-pill`, `-circle`                                                                                                                                                                                      |

## Glossary

| Term             | Meaning                                                                                                                                                                                                 |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Spoof**        | A player: a 2D disc. A team has 5. (The prototype called them "rooks".)                                                                                                                                 |
| **Spoof type**   | A spoof's archetype. It's fixed when the spoof is created and shapes its skill rolls. The types are king, queen, rook, bishop and knight, plus three pawns: basic, noble and angry                      |
| **Mark**         | The shape on a spoof's disc. Each type has a default (every pawn's is the dot), and you can give a spoof of yours any of the 16 marks                                                                   |
| **Pawn subtype** | Basic, noble or angry. Hidden from the player: it shows only through how the pawn plays in a match                                                                                                      |
| **Match**        | A whole contest against one other team, played over 3 scrums                                                                                                                                            |
| **Scrum**        | One period of a match: the mise, then 8 seconds of the spoofs playing on their own. (The prototype called it a round)                                                                                   |
| **Mise**         | Placing spoofs before a scrum, the teams taking turns. The prototype's term                                                                                                                             |
| **Arena**        | The whole playing area: the court and both benches                                                                                                                                                      |
| **Court**        | The circular playing area, made of the apron, the mosh and the crush. Where a spoof is on the court sets its score                                                                                      |
| **Apron**        | The court's gray outer ring. Scores nothing (×0). Spoofs start each scrum here                                                                                                                          |
| **Mosh**         | The court's large white circle. Scores ×1                                                                                                                                                               |
| **Crush**        | The red spot at the center of the mosh. Scores ×3                                                                                                                                                       |
| **Bench**        | A team's curved row of seats beside the court: the visitor's above, yours below                                                                                                                         |
| **Seat**         | A spot on a bench where a spoof waits before it's placed on the court. Each bench has 5                                                                                                                 |
| **Kit**          | How a team's discs look in a match: **home** (filled with the team color) or **away** (white, trimmed in the team color). Your team always wears home, and the visitor always wears away                |
| **Draft**        | Creating your team: its name, color and emoji logo, then picking its 5 spoofs from a generated pool in the combine. The epic that builds it is Draft (New Team) (#69), named Expansion until 2026-11-23 |
| **Combine**      | How you draft: candidate spoofs show their abilities by moving, in warm-ups and drills, like the NFL Scouting Combine                                                                                   |
| **Warm-up**      | A candidate moving on its own in a small round cell, so you can compare a whole pool at a glance                                                                                                        |
| **Drill**        | A short exercise on a small court (sprint, blow, hold, teamwork) that shows one or two of a spoof's traits, without numbers                                                                             |
| **Temperament**  | A spoof's hidden keenness to attack: hot spoofs go after opponents, calm ones are shy of them. Not a skill; never shown                                                                                 |
| **Pharm**        | Managing your team: your roster, replacing a spoof, re-drafting. From "farm system"                                                                                                                     |
| **Draft pick**   | What replacing a spoof costs. A team holds up to 3 and gets one back after each loss                                                                                                                    |
| **Prospect**     | A candidate to replace a spoof in Pharm. You choose from 3                                                                                                                                              |
| **Host**         | The team that places last in each mise. For now picked at random each match                                                                                                                             |
| **Stats**        | Your team's record and each spoof's numbers across matches                                                                                                                                              |

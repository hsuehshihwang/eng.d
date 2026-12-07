# eng.d — 英文單字影片 (vocab chains)

GitHub Pages site: https://hsuehshihwang.github.io/eng.d/ (served from `master`, repo root).

Hard words (B1 → B2 → C1) explained **only with A1 core words**, one short subtitled video per word (~40 s), chained so the last example sentence of each word brings in the next word. Every sentence on the page is clickable: it jumps to that sentence and (optionally) stops at its end or repeats it.

## Layout

```
index.html                  首頁 Home tab (links to the tabs below)
assets/site.css             shared style (mobile ≤600px, 44px buttons)
.nojekyll                   serve files as-is
vocab/index.html            單字 Vocab tab: list of chains
vocab/chain01/              單字鏈 01：作業與團隊 (10 words)
vocab/chain02/              單字鏈 02：面試 (10 words, same file layout as chain01)
  index.html                player page: video, word list by level, 逐句點播, 三步解釋, mind map, 5W1H
  player.js                 player logic (sentence seek / stop-at-end / repeat / auto-next / #word deep link)
  chain.json                all words + sentence timestamps (start/end, seconds)
  words.md                  readable text of all 10 words
  b1/NN-word.{mp4,vtt,json} B1 words
  b2/NN-word.{mp4,vtt,json} B2 words
  c1/NN-word.{mp4,vtt,json} C1 words
```

Deep link to a word: `vocab/chain01/#criteria`, `vocab/chain02/#resilience`.

## Chain 01 — assignments & teamwork

| # | Word | Level | Source | Chain sentence (→ next word) |
|---|------|-------|--------|------------------------------|
| 1 | deadline | B1 | CEFR-J 1.5 noun B1 | Every assignment needs a deadline. |
| 2 | assignment | B1 | CEFR-J 1.5 noun B1 | Before I start an assignment, I outline my ideas. |
| 3 | outline (v) | B1 | CEFR-J 1.5 verb B1 | When I outline my work, I can see my progress. |
| 4 | progress | B1 | CEFR-J 1.5 noun B1 | When I make good progress, I can submit my work early. |
| 5 | submit | B2 | CEFR-J 1.5 verb B2 | After I submit my work, my teacher gives me feedback. |
| 6 | feedback | B2 | CEFR-J 1.5 noun B2 | Good feedback shows me my first priority. |
| 7 | priority | B2 | CEFR-J 1.5 noun B2 | My first priority is to meet the criteria. |
| 8 | criteria | C1 | Octanove C1/C2 1.0 noun C1 | The criteria say I must elaborate on my ideas. |
| 9 | elaborate (v) | C1 | Octanove C1/C2 1.0 verb C1 | To elaborate on hard ideas, we collaborate as a team. |
| 10 | collaborate | C1 | Octanove C1/C2 1.0 verb C1 | When we collaborate, we can meet the deadline. (→ back to 1) |

## Chain 02 — job interviews

| # | Word | Level | Source | Chain sentence (→ next word) |
|---|------|-------|--------|------------------------------|
| 1 | weakness | B1 | CEFR-J 1.5 noun B1 | I know my weakness, so I learn to adapt. |
| 2 | adapt (v) | B1 | CEFR-J 1.5 verb B1 | When the plan changes, I adapt and resolve the problem. |
| 3 | resolve (v) | B1 | CEFR-J 1.5 verb B1 | When we resolve problems fast, we can deliver on time. |
| 4 | deliver (v) | B1 | CEFR-J 1.5 verb B1 | We deliver good work, so we meet your expectations. |
| 5 | expectation | B2 | CEFR-J 1.5 noun B2 | My teacher has high expectations, and I do more. That shows initiative. |
| 6 | initiative | B2 | CEFR-J 1.5 noun B2 | Her initiative shows her dedication to the work. |
| 7 | dedication | B2 | CEFR-J 1.5 noun B2 | Dedication gives you resilience when the work is hard. |
| 8 | resilience | C1 | Octanove C1/C2 Profile 1.0 noun C1 | With resilience, you learn many jobs and become versatile. |
| 9 | versatile | C1 | Octanove C1/C2 Profile 1.0 adjective C1 | A versatile worker can do many jobs, and her credentials show it. |
| 10 | credential | C1 | Octanove C1/C2 Profile 1.0 noun C1 | My credentials show what I do well, but I know my weakness too. (→ back to 1) |

Framing narration in chain 02 avoids non-core words ("Remember: word. short phrase." / "Now we learn: word.").

## Video format

1280×720, 25 fps, H.264 CRF 28 + AAC mono 64 kbps, `+faststart`. English voice Microsoft `en-US-JennyNeural`, rate −20% (≈0.8×); Chinese shown as text only. Each video: link-in sentence from the previous word → word → ① what it is → ② short phrase → ③ how it works → example 1 → example 2 (chain link) → review → next word. Burned-in subtitles plus a `.vtt` track.

## Adding a chain

Make `vocab/chain03/` with the same files (copy `index.html` + `player.js`, new `chain.json` and level folders) and add a card to `vocab/index.html`. Bump `?v=1` → `?v=2` on changed CSS/JS/JSON/media URLs.

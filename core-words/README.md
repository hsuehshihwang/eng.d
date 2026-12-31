# core-words — 核心單字分層

Pages: `index.html` (layer list), `flashcards.html`, `describe.html`. Checker: `check_layers.py`.

This folder is an installable PWA scoped to `/eng.d/core-words/` (`manifest.webmanifest`, `sw.js`, cache `engd-core-words-v1`). After changing cached files, bump the cache name in `sw.js` and `pwa.js`. The AB player PWA under `abplayer/` is separate. Opening the AB player can clear other caches, including this one; the next online visit to core-words fills the cache again.

## layers.json
- `layers`: the layers (id 0, 1, 2 ...). Add a layer by adding an object here.
- `tags`: tag ids and the layers they apply to (used for the filter chips).
- `entries`: one object per word  
  `word`, `zh`, `layer`, `tags`, `def`, `uses`, `forms`  
  (layer 0 also has `group` and `subgroup`; `def` is empty for layer 0; `alt` is a spelling variant).
  - A definition for layer N may use only words from layers below N (plus -s, -ed, -ing and irregular forms).
  - `uses` = base words the definition uses. `forms` = `{"eats": "eat"}` for each inflected word.  
    You do not have to type these: run `python3 check_layers.py --fix`.
- `candidates`: words that are not in any layer yet (too basic, or cannot be defined well). Each has `reason` and `reason_zh`.

## Common edits
- Move a candidate into layer 0: delete it from `candidates`, add an entry with `"layer": 0`, `"def": ""`, `group`, `subgroup`, `zh`.
- Change a definition: edit `def`, then run `python3 check_layers.py --fix`, then run it again without `--fix`.
- Add layer 2: add `{"id": 2, "name": "第2層", "en": "Layer 2"}` to `layers`, then add entries with `"layer": 2`.
  The page shows the new tab by itself.

## Check
```
cd core-words
python3 check_layers.py          # reads layers.json, exit code 0 = all pass
python3 check_layers.py --fix    # recompute uses / forms first
```

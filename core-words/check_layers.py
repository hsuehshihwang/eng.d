#!/usr/bin/env python3
"""Check layers.json for the layered core-words site.

Rules (general, work for any number of layers):
  * every word appears once (case-insensitive) across all layers;
  * layer 0 entries have no definition; layer N>=1 entries need a definition;
  * every word in a layer-N definition must be a word of a layer BELOW N,
    or a normal inflection of one (-s, -es, -ed, -ing, -ly, irregular forms);
  * a definition must not use the word it defines;
  * `uses`  = the base words the definition uses (checked for equality);
  * `forms` = {surface: base} for inflected words used in the definition (checked);
  * candidates (the "undecided" list) must not also be entries and must have a reason.

Usage:
  python3 check_layers.py [layers.json]          # check, exit 1 on any problem
  python3 check_layers.py [layers.json] --fix    # recompute `uses` and `forms`, then check
"""
import json, re, sys

IRREGULAR = {
    'is':'be','am':'be','are':'be','was':'be','were':'be','been':'be','being':'be',
    'has':'have','had':'have','does':'do','did':'do','done':'do','doing':'do','goes':'go','going':'go',
    'made':'make','went':'go','gone':'go','came':'come','took':'take','taken':'take',
    'gave':'give','given':'give','got':'get','kept':'keep','said':'say','told':'tell',
    'saw':'see','seen':'see','seeing':'see','heard':'hear','felt':'feel','held':'hold','brought':'bring',
    'bought':'buy','sold':'sell','left':'leave','sent':'send','stood':'stand','sat':'sit',
    'lay':'lie','lain':'lie','lying':'lie','laying':'lie','dying':'die','bent':'bend','fell':'fall',
    'found':'find','knew':'know','thought':'think','wore':'wear','worn':'wear','built':'build',
    'broke':'break','broken':'break','ate':'eat','eaten':'eat','drank':'drink','slept':'sleep',
    'woke':'wake','grew':'grow','grown':'grow','ran':'run','threw':'throw','thrown':'throw',
    'children':'child','men':'man','women':'woman','feet':'foot','people':'person','teeth':'tooth','mice':'mouse',
    'better':'good','best':'good','worse':'bad','worst':'bad','cannot':'can',
    'bigger':'big','biggest':'big','hotter':'hot','hottest':'hot','used':'use',
    'began':'begin','begun':'begin','wrote':'write','written':'write','spoke':'speak','spoken':'speak',
    'drew':'draw','flew':'fly','rose':'rise','hit':'hit','cut':'cut','put':'put','let':'let',
}
# Look inflected but are separate words: never reduce them.
NON_INFLECTED = {'news','evening','building','letter','corner','morning','meeting','something',
                 'nothing','anything','everything','sing','thing','king','ring','spring','string','wing'}
VOWELS = 'aeiou'

def candidates(tok):
    t = tok.lower()
    c = {t}
    if t in NON_INFLECTED:
        return c
    if t in IRREGULAR:
        c.add(IRREGULAR[t])
    for suf in ("'s", "s'"):
        if t.endswith(suf):
            c.add(t[:-len(suf)])
    hv = lambda b: any(v in b for v in VOWELS)
    for suf in ('s', 'es', 'ies', 'ed', 'ing', 'ly'):
        if not t.endswith(suf):
            continue
        base = t[:-len(suf)]
        if suf == 's':
            if len(base) >= 3 and hv(base) and not base.endswith(('s', 'x', 'z', 'ch', 'sh')):
                c.add(base)
        elif suf == 'es':
            if len(base) >= 2 and hv(base):
                if base.endswith(('s', 'x', 'z', 'ch', 'sh', 'o')): c.add(base)
                if base.endswith('i'): c.add(base[:-1] + 'y')
        elif suf == 'ies':
            c.add(base + 'y')
        elif suf == 'ed':
            if len(base) >= 3 and hv(base):
                c.add(base); c.add(base + 'e')
                if base[-1] == base[-2] and base[-1] not in VOWELS: c.add(base[:-1])
                if base.endswith('i'): c.add(base[:-1] + 'y')
        elif suf == 'ing':
            if len(base) >= 3 and hv(base):
                if not base.endswith('e') and not t.endswith('thing'): c.add(base)
                c.add(base + 'e')
                if base[-1] == base[-2] and base[-1] not in VOWELS: c.add(base[:-1])
        elif suf == 'ly':
            if len(base) >= 3 and hv(base) and not base.endswith('e'): c.add(base)
    return {x for x in c if x}

TOKEN = re.compile(r"[A-Za-z]+(?:'[A-Za-z]+)?")

def resolve(tok, lower_index):
    """lower_index: {word(lowercase): layer} of allowed words. Return base word or None.
    Prefer the exact surface form, then the lowest layer."""
    t = tok.lower()
    if t in lower_index:
        return t
    cs = [x for x in candidates(tok) if x in lower_index]
    if not cs:
        return None
    return sorted(cs, key=lambda x: (lower_index[x], len(x)))[0]

def analyse(defn, lower_index):
    """Return (uses_in_order, forms, bad_tokens)."""
    uses, forms, bad = [], {}, []
    for tok in TOKEN.findall(defn):
        base = resolve(tok, lower_index)
        if base is None:
            bad.append(tok); continue
        if base not in uses: uses.append(base)
        if tok.lower() != base: forms[tok.lower()] = base
    return uses, forms, bad

def load(path):
    return json.load(open(path, encoding='utf-8'))

def main(argv):
    path = next((a for a in argv if not a.startswith('--')), 'layers.json')
    fix = '--fix' in argv
    data = load(path)
    entries = data['entries']
    errors = []
    seen = {}
    for e in entries:
        w = e['word'].lower()
        if w in seen: errors.append(f"duplicate word: {e['word']}")
        seen[w] = e['layer']
    layer_ids = {l['id'] for l in data['layers']}
    allowed_tags = set(data.get('tags', {}))
    for e in entries:
        if e['layer'] not in layer_ids: errors.append(f"{e['word']}: unknown layer {e['layer']}")
        if not e.get('zh'): errors.append(f"{e['word']}: missing zh")
        for t in e.get('tags', []):
            if allowed_tags and t not in allowed_tags: errors.append(f"{e['word']}: unknown tag {t}")
    n_ok = n_l = 0
    for e in entries:
        w, N = e['word'], e['layer']
        if N == 0:
            if e.get('def'): errors.append(f"{w}: layer-0 words must not have a definition")
            continue
        n_l += 1
        d = e.get('def', '')
        if not d.strip():
            errors.append(f"{w}: layer {N} needs a definition"); continue
        lower = {k: v for k, v in seen.items() if v < N}
        uses, forms, bad = analyse(d, lower)
        problems = []
        if bad:
            above = [b for b in bad if seen.get(resolve(b, seen) or '', -1) >= N]
            problems.append('not in layers below %d: %s' % (N, ', '.join(sorted(set(b.lower() for b in bad)))))
        toks = {t.lower() for t in TOKEN.findall(d)}
        selfset = {w.lower()} | {k for k, v in forms.items() if v == w.lower()}
        if any(w.lower() in candidates(t) for t in toks):
            problems.append('uses its own word')
        if fix and not bad:
            e['uses'], e['forms'] = uses, forms
        else:
            if sorted(e.get('uses', [])) != sorted(uses): problems.append(f"uses mismatch (expected {uses})")
            if e.get('forms', {}) != forms: problems.append(f"forms mismatch (expected {forms})")
        if problems:
            errors.append(f"{w} [layer {N}]: " + '; '.join(problems) + f"\n      def: {d}")
        else:
            n_ok += 1
    cw = set()
    for c in data.get('candidates', []):
        cw.add(c['word'].lower())
        if c['word'].lower() in seen: errors.append(f"candidate {c['word']} is also an entry")
        if not c.get('reason'): errors.append(f"candidate {c['word']}: missing reason")
        if not c.get('zh'): errors.append(f"candidate {c['word']}: missing zh")
    if fix:
        json.dump(data, open(path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    by_layer = {}
    for e in entries: by_layer[e['layer']] = by_layer.get(e['layer'], 0) + 1
    print('entries per layer:', dict(sorted(by_layer.items())), '| candidates:', len(cw))
    print(f'definitions passing: {n_ok}/{n_l}')
    if errors:
        print(f'\n{len(errors)} PROBLEM(S):')
        for x in errors: print(' -', x)
        return 1
    print('ALL PASS')
    return 0

if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))

#!/usr/bin/env python3
"""Check the example sentences in sentences/L0.json ... L<n>.json.

Rule: in a sentence for a word of layer N, every word except the headword
(and its forms) must be a word of layer N or lower, or an inflected form of one.
Function words, numbers and a short list of common names are always allowed.

Also checks: every headword in layers.json has sentences, keys match exactly,
values are lists of plain strings, and reports sentences that do not show the
headword or are outside 5-12 words (warnings only).

Usage:
  python3 check_sentences.py                 # summary + violations
  python3 check_sentences.py -q              # summary only
  python3 check_sentences.py --layer 2       # only one layer
Exit code 0 when the violation rate is under 2% and there are no format errors.
"""
import json, os, re, sys
from check_layers import candidates as base_candidates

HERE = os.path.dirname(os.path.abspath(__file__))

FUNCTION = set("""a an the and or but nor so yet if than as that this these those
i me my mine myself you your yours yourself we us our ours ourselves he him his himself
she her hers herself it its itself they them their theirs themselves one ones
who whom whose what which where when why how there here
to of in on at by for with from up down out off over under into onto about after before
not no yes all any some every each both either neither none many much more most few less
very too also just only still even again ever never always often sometimes
be am is are was were been being do does did done have has had
can could will would shall should may might must
let lets ok okay oh hi hello wow please thanks thank""".split())

NUMBERS = set("""zero one two three four five six seven eight nine ten eleven twelve thirteen
fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty
seventy eighty ninety hundred thousand million first second third fourth fifth""".split())

NAMES = set("""tom amy ben lily sam mia leo anna max kate jack emma lucy nick tina mike
jenny peter mary david grace kevin linda eric mom dad grandma grandpa
taipei taiwan taiwanese chen california mars brazil confucius zealand edison switzerland keelung hsinchu england oxford mozart shakespeare roman hualien kenting yen british egypt halloween christmas macau hong kong thailand linkou tainan taichung kaohsiung english chinese mandarin japan japanese
korea korean china america american europe european asia asian africa african india
france french germany german italy spain canada australia london paris tokyo new york
mr mrs ms dr tv ok pm am""".split())

CONTRACTIONS = {"n't": None, "'s": None, "'re": None, "'ve": None, "'ll": None, "'d": None, "'m": None}
SPECIAL = {"can't": ["can", "not"], "won't": ["will", "not"], "shan't": ["shall", "not"]}

IRREG_EXTRA = {
 'swam':'swim','swum':'swim','sang':'sing','sung':'sing','rang':'ring','rung':'ring','drank':'drink',
 'drunk':'drink','sank':'sink','sunk':'sink','began':'begin','begun':'begin','rode':'ride','ridden':'ride',
 'drove':'drive','driven':'drive','hid':'hide','hidden':'hide','bit':'bite','bitten':'bite','shook':'shake',
 'shaken':'shake','forgot':'forget','forgotten':'forget','got':'get','gotten':'get','chose':'choose',
 'chosen':'choose','froze':'freeze','frozen':'freeze','stole':'steal','stolen':'steal','tore':'tear','torn':'tear',
 'blew':'blow','blown':'blow','knew':'know','known':'know','grew':'grow','grown':'grow','flew':'fly','flown':'fly',
 'drew':'draw','drawn':'draw','threw':'throw','thrown':'throw','caught':'catch','taught':'teach',
 'fought':'fight','sought':'seek','meant':'mean','met':'meet','led':'lead','fed':'feed','fled':'flee',
 'paid':'pay','laid':'lay','lost':'lose','spent':'spend','lent':'lend','built':'build','dealt':'deal',
 'dreamt':'dream','learnt':'learn','burnt':'burn','spelt':'spell','smelt':'smell','spilt':'spill',
 'won':'win','spun':'spin','stuck':'stick','struck':'strike','hung':'hang','swung':'swing','dug':'dig',
 'shot':'shoot','slid':'slide','lit':'light','understood':'understand','became':'become','overcame':'overcome',
 'woke':'wake','woken':'wake','wove':'weave','woven':'weave','swore':'swear','sworn':'swear',
 'bore':'bear','born':'bear','beat':'beat','beaten':'beat','fit':'fit','quit':'quit','set':'set','shut':'shut',
 'hurt':'hurt','cost':'cost','read':'read','spread':'spread','bet':'bet','split':'split','upset':'upset',
 'withdrew':'withdraw','withdrawn':'withdraw','undertook':'undertake','undertaken':'undertake',
 'underwent':'undergo','undergone':'undergo','forgave':'forgive','forgiven':'forgive','sped':'speed',
 'bled':'bleed','bred':'breed','clung':'cling','crept':'creep','knelt':'kneel','leapt':'leap','slept':'sleep',
 'swept':'sweep','wept':'weep','bound':'bind','ground':'grind','wound':'wind','sewn':'sew','sown':'sow',
 'mice':'mouse','geese':'goose','wives':'wife','knives':'knife','lives':'life','leaves':'leaf','wolves':'wolf',
 'shelves':'shelf','halves':'half','thieves':'thief','loaves':'loaf','calves':'calf','selves':'self',
 'potatoes':'potato','tomatoes':'tomato','heroes':'hero','did':'do','mistook':'mistake','mistaken':'mistake',
 'oversaw':'oversee','overseen':'oversee','foresaw':'foresee','arose':'arise','arisen':'arise',
 'strove':'strive','striven':'strive','shrank':'shrink','shrunk':'shrink','stank':'stink','sprang':'spring',
 'fell':'fall','fallen':'fall','felt':'feel','held':'hold','kept':'keep','left':'leave','sent':'send',
 'stood':'stand','sat':'sit','said':'say','told':'tell','sold':'sell','thought':'think','brought':'bring',
 'bought':'buy','made':'make','went':'go','gone':'go','came':'come','took':'take','taken':'take',
 'gave':'give','given':'give','saw':'see','seen':'see','heard':'hear','found':'find','wore':'wear','worn':'wear',
 'broke':'break','broken':'break','ate':'eat','eaten':'eat','ran':'run','wrote':'write','written':'write',
 'spoke':'speak','spoken':'speak','rose':'rise','risen':'rise','lay':'lie','lain':'lie','hit':'hit','had':'have',
 'teeth':'tooth','feet':'foot','men':'man','women':'woman','children':'child','people':'person',
 'better':'good','best':'good','worse':'bad','worst':'bad','further':'far','farther':'far','furthest':'far',
 'elder':'old','eldest':'old','less':'little','least':'little','more':'much','most':'much',
}

def candidates(tok):
    t = tok.lower()
    c = set(base_candidates(t))
    if t in IRREG_EXTRA: c.add(IRREG_EXTRA[t])
    # -ed / -ing / -s with a short base (died, lied, using, ties)
    for suf in ('ed', 'ing', 'd'):
        if t.endswith(suf) and len(t) > len(suf) + 1:
            b = t[:-len(suf)]
            c.update({b, b + 'e'})
            if t.endswith('ying'): c.add(t[:-4] + 'ie')
            if len(b) > 2 and b[-1] == b[-2]: c.add(b[:-1])
            if b.endswith('i'): c.add(b[:-1] + 'y')
            if b.endswith('ck'): c.add(b[:-1])  # picnicked
    if t.endswith('s') and len(t) > 2: c.add(t[:-1])
    if t.endswith('es') and len(t) > 3: c.add(t[:-2])
    # comparatives / superlatives
    for suf in ('er', 'est'):
        if t.endswith(suf) and len(t) > len(suf) + 2:
            b = t[:-len(suf)]
            c.update({b, b + 'e'})
            if b[-1] == b[-2]: c.add(b[:-1])
            if b.endswith('i'): c.add(b[:-1] + 'y')
    # -ly / -ily adverbs and -ies plurals
    if t.endswith('ily'): c.add(t[:-3] + 'y')
    if t.endswith('ly'): c.update({t[:-2], t[:-2] + 'le' if t.endswith('bly') or t.endswith('ply') else t[:-2]})
    if t.endswith('ally'): c.add(t[:-4])
    return {x for x in c if x}

TOKEN = re.compile(r"[A-Za-zÀ-ÿ]+(?:[-'][A-Za-zÀ-ÿ]+)*")

def split_token(tok):
    t = tok.lower().replace('\u2019', "'")
    if t in SPECIAL: return SPECIAL[t]
    out = []
    for part in t.split('-'):
        if "'" in part:
            stem, rest = part.split("'", 1)
            if part.endswith("n't"):
                out.append(part[:-3]); continue
            out.append(stem)  # 's 're 'll 've 'd 'm
        else:
            out.append(part)
    return [p for p in out if p]

def load(here=HERE):
    data = json.load(open(os.path.join(here, 'layers.json'), encoding='utf-8'))
    layer = {}
    for e in data['entries']:
        layer[e['word'].lower()] = e['layer']
    return data, layer

def check_sentence(word, s, N, layer):
    hw = word.lower()
    bad, has_hw = [], False
    for tok in TOKEN.findall(s.replace('\u2019', "'")):
        for p in split_token(tok):
            cs = candidates(p)
            if p in FUNCTION or p in NUMBERS or p in NAMES:
                if p == hw or hw in cs: has_hw = True
                continue
            if hw in cs or p == hw or hw in {x.lower() for x in cs}:
                has_hw = True; continue
            if p in layer:
                # a real headword: use its own layer, or a normal inflection
                # (never the loose -er/-est guesses, so letter is not let + er)
                strict = set(base_candidates(p)) | ({IRREG_EXTRA[p]} if p in IRREG_EXTRA else set())
                if any(x in layer and layer[x] <= N for x in strict):
                    continue
            elif any(x in layer and layer[x] <= N for x in cs):
                continue
            bad.append(p)
    return bad, has_hw

def main(argv):
    quiet = '-q' in argv
    only = None
    if '--layer' in argv: only = int(argv[argv.index('--layer') + 1])
    data, layer = load()
    by_layer = {}
    for e in data['entries']: by_layer.setdefault(e['layer'], []).append(e['word'])
    total = viol = errors = 0
    warn_hw, warn_len, out = 0, 0, []
    for N in sorted(by_layer):
        if only is not None and N != only: continue
        path = os.path.join(HERE, 'sentences', f'L{N}.json')
        if not os.path.exists(path):
            print(f'L{N}: MISSING FILE {path}'); errors += 1; continue
        sents = json.load(open(path, encoding='utf-8'))
        words = set(by_layer[N])
        missing = sorted(words - set(sents)); extra = sorted(set(sents) - words)
        if missing: errors += 1; print(f'L{N}: {len(missing)} headwords without sentences: {" ".join(missing[:50])}')
        if extra: errors += 1; print(f'L{N}: {len(extra)} keys that are not layer-{N} headwords: {" ".join(extra[:50])}')
        n = v = 0
        for w, lst in sents.items():
            if not isinstance(lst, list) or not all(isinstance(x, str) and x.strip() for x in lst) or '<' in ''.join(lst):
                errors += 1; print(f'L{N}: {w}: value must be a list of plain strings'); continue
            for s in lst:
                n += 1
                bad, has = check_sentence(w, s, N, layer)
                k = len(TOKEN.findall(s))
                if not has: warn_hw += 1; out.append(f'  [no headword] L{N} {w}: {s}')
                if k < 5 or k > 12: warn_len += 1; out.append(f'  [length {k}] L{N} {w}: {s}')
                if bad:
                    v += 1; out.append(f'  [above L{N}] L{N} {w}: {s}  -> ' + ', '.join(f'{b}(L{min((layer[x] for x in candidates(b) if x in layer), default="?")})' for b in bad))
        total += n; viol += v
        print(f'L{N}: {len(sents)} words, {n} sentences, {v} with words above the layer ({(100*v/max(n,1)):.1f}%)')
    rate = 100 * viol / max(total, 1)
    print(f'TOTAL: {total} sentences, {viol} violations ({rate:.2f}%), {warn_hw} without the headword, {warn_len} length warnings, {errors} format errors')
    if not quiet:
        for line in out: print(line)
    return 0 if (rate < 2 and errors == 0) else 1

if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))

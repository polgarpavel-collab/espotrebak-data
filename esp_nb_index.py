#!/usr/bin/env python3
"""eSpotřebák – denní generátor indexu baterií a nabíječek k notebookům (vyhledávač /najdi-baterii-a-nabijecku2
a rozcestník /najdi-nahradni-dil).

Účel:    přepis generátoru z prohlížeče (projekt claude/esp-nb-generator.js) do Pythonu, aby běžel každou noc
         na GitHubu spolu s indexem tonerů a inkoustů. Výstup má stejný tvar jako /fotky22220/nb-index-v3.txt.
Web:     espotrebak.cz
Datum:   2026-11-29

Vstup:   feed e-shopu (heureka_cz.xml, soubor nebo URL)
Výstup:  nb-index.json  {v, d, P: [{t, n, u, i, p, b, k?}], M: {značka: [[model, "id.id…"], …]}}
         t = 'b' baterie / 'a' adaptér, n = název, u = adresa bez domény, i = obrázek, p = cena s DPH (jen k řazení),
         b = značky notebooků, k = kódy původních baterií z popisu (ne kódy dodavatele).

Použití: esp_nb_index.py <feed.xml nebo URL> <vystupni-slozka>
"""
import sys, re, json, datetime, io, os, urllib.request
import xml.etree.ElementTree as ET

CATS = ['Napájení notebooků | Baterie pro notebooky', 'Napájení notebooků | Napájecí adaptéry pro notebooky']
# značky v popisech (Avacom: „…P/N DELL:Model, Model“) → jednotný název
BR = [['HP / COMPAQ', 'HP'], ['HP/COMPAQ', 'HP'], ['IBM / LENOVO', 'Lenovo'], ['IBM/LENOVO', 'Lenovo'],
      ['FUJITSU / SIEMENS', 'Fujitsu'], ['FUJITSU-SIEMENS', 'Fujitsu'], ['PACKARD BELL', 'Packard Bell'],
      ['LG ELECTRONICS', 'LG'], ['DELL', 'Dell'], ['LENOVO', 'Lenovo'], ['IBM', 'Lenovo'], ['ACER', 'Acer'],
      ['EMACHINES', 'eMachines'], ['GATEWAY', 'Gateway'], ['ASUS', 'Asus'], ['APPLE', 'Apple'], ['TOSHIBA', 'Toshiba'],
      ['SAMSUNG', 'Samsung'], ['FUJITSU', 'Fujitsu'], ['SONY', 'Sony'], ['MSI', 'MSI'], ['BENQ', 'BenQ'], ['LG', 'LG'],
      ['MEDION', 'Medion'], ['CLEVO', 'Clevo'], ['HUAWEI', 'Huawei'], ['XIAOMI', 'Xiaomi'], ['MICROSOFT', 'Microsoft'],
      ['GIGABYTE', 'Gigabyte'], ['RAZER', 'Razer'], ['COMPAQ', 'HP'], ['HP', 'HP'], ['NEC', 'NEC'],
      ['PANASONIC', 'Panasonic']]
BRN = list(dict.fromkeys(b[1] for b in BR))
NAME_BRAND_RE = re.compile(r'\b(HP|Dell|Lenovo|Asus|Acer|Apple|MacBook|Toshiba|Samsung|Fujitsu|Sony|MSI|Packard Bell|'
                           r'eMachines|Gateway|Medion|Clevo|Huawei|Xiaomi|Microsoft|Surface|IBM|Compaq|LG|Razer|Gigabyte|'
                           r'BenQ|Panasonic|Toughbook)\b', re.I)
ALIAS = {'macbook': 'Apple', 'surface': 'Microsoft', 'ibm': 'Lenovo', 'compaq': 'HP', 'toughbook': 'Panasonic'}
# stejné pořadí jako v JS: delší značky dřív (stabilní řazení)
BR_RE = re.compile('(' + '|'.join(re.escape(k) for k in sorted([b[0] for b in BR], key=lambda s: -len(s))) + ')'
                   r'(?=\s*:|[A-Z][a-z]|\s*:?\s*[A-Z][a-z])')
BR_MAP = {b[0]: b[1] for b in reversed(BR)}   # první výskyt vyhrává jako v JS find()
BR_MAP = {k: next(b[1] for b in BR if b[0] == k) for k in BR_MAP}
PN_RE = re.compile(r'^[A-Z0-9][A-Z0-9\-/.]{2,24}$', re.I)


def log(*a):
    print(*a, file=sys.stderr)


def read_bytes(src):
    if re.match(r'^https?://', src):
        last = None
        for _ in range(3):
            try:
                req = urllib.request.Request(src, headers={'User-Agent': 'espotrebak-index/1'})
                with urllib.request.urlopen(req, timeout=120) as r:
                    return r.read()
            except Exception as e:  # síť na runneru občas zakolísá
                last = e
        raise last
    with open(src, 'rb') as f:
        return f.read()


def feed_items(raw):
    """Položky feedu; u opakovaného prvku platí první výskyt (jako querySelector v prohlížeči)."""
    for _, e in ET.iterparse(io.BytesIO(raw)):
        if e.tag != 'SHOPITEM':
            continue
        it = {}
        for c in e.iter():
            if c is not e and c.tag not in it:
                it[c.tag] = ''.join(c.itertext())
        e.clear()
        yield it


# ---------------------------------------------------------------- pomocné (stejné chování jako JS generátor)
def name_brand(s):
    m = NAME_BRAND_RE.search(s)
    if not m:
        return None
    k = m.group(1).lower()
    return ALIAS.get(k) or next((b for b in BRN if b.lower() == k), None) or m.group(1)


def clean(s):
    s = re.sub(r'\s+', ' ', s)
    return re.sub(r'^[\s:,.\-]+|[\s:,.\-]+$', '', s)


def is_pn(s):
    return bool(PN_RE.match(s)) and bool(re.search(r'\d', s))


def parse(name, d):
    brands, models, pns = {}, {}, {}          # dict jako uspořádaná množina
    dev = re.search(r'following devices\s*:\s*(.*)$', d, re.I)                   # Green Cell
    if dev:
        for x in map(clean, re.split(r',\s*', dev.group(1))):
            if 1 < len(x) < 60 and ':' not in x:
                models[x] = 1
                b = name_brand(x)
                if b:
                    brands[b] = 1
    bm = re.search(r'following battery models\s*:\s*(.*?)(?:Compatible with following devices|$)', d, re.I)
    if bm:
        for x in map(clean, re.split(r',\s*', bm.group(1))):
            if is_pn(x):
                pns[x.upper()] = 1
    if not dev:                                                                    # Avacom
        hits = [(m.start(), m.end(), BR_MAP[m.group(1)]) for m in BR_RE.finditer(d)]
        if hits:
            for s in re.split(r'[,.]\s*', d[:hits[0][0]].split('XXX')[-1]):
                x = clean(s.split(' ')[-1])
                if is_pn(x):
                    pns[x.upper()] = 1
            for k, (pos, end, b) in enumerate(hits):
                brands[b] = 1
                seg = d[end:hits[k + 1][0]] if k + 1 < len(hits) else d[end:]
                seg = re.sub(r'^\s*:', '', seg)
                for x in map(clean, re.split(r',\s*', seg)):
                    if 1 < len(x) < 60:
                        models[b + ' ' + x] = 1
    nb = name_brand(re.sub(r'^(Green Cell|Avacom|HP baterie)', '', name, flags=re.I)) or name_brand(name)
    if nb:
        brands[nb] = 1
    if not models and nb:                                                          # jen z názvu produktu
        m2 = re.search(r'\b' + nb + r'\b\s+(.*?)(?:\s/|,|$)', name, re.I)
        if m2:
            series = ''
            for w in re.split(r'\s+', m2.group(1)):
                if re.match(r'^[A-Za-z]+$', w) and len(w) > 2:
                    series = w
                else:
                    models[(nb + ' ' + (series + ' ' if series else '') + w).strip()] = 1
            if not models and series:
                models[nb + ' ' + series] = 1
    return brands, models, pns


def js_round(x):
    return int(x + 0.5) if x >= 0 else -int(-x + 0.5)


def nat_key(s):
    """Přibližně localeCompare('cs', {numeric:true}) – pořadí modelů v M (vyhledávač si řadí sám)."""
    return [(0, int(t), '') if t.isdigit() else (1, 0, t.casefold()) for t in re.findall(r'\d+|\D+', s)]


# ---------------------------------------------------------------- hlavní běh
def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    feed, out = sys.argv[1], sys.argv[2]
    P, brands_all = [], {}
    for it in feed_items(read_bytes(feed)):
        cat = it.get('CATEGORYTEXT', '')
        if not any(c in cat for c in CATS):
            continue
        name = re.sub(r'\s+', ' ', it.get('PRODUCTNAME', '')).strip()
        if re.search(r'LCD monitory|CCTV', name, re.I) and not re.search(r'notebook', name, re.I):
            continue
        d = re.sub(r'<[^>]+>', ' ', it.get('DESCRIPTION', ''))
        d = re.sub(r'\s+', ' ', d.replace('&nbsp;', ' '))
        brands, models, pns = parse(name, d)
        if re.search(r'panasonic|toughbook', name, re.I) and not models:
            for x in re.findall(r'CF-\w+', name):
                models['Panasonic Toughbook ' + x] = 1
        if re.search(r'USB[\s-]?C', name, re.I):
            brands['USB-C univerzální'] = 1
        if re.search(r'univerz|LCD monitory', name, re.I):
            brands['Univerzální'] = 1
        pid, b = len(P), list(brands)
        try:
            price = js_round(float(it.get('PRICE_VAT') or 0))
        except ValueError:
            price = 0
        o = {'t': 'a' if 'adaptéry' in cat else 'b', 'n': name,
             'u': re.sub(r'^https?://[^/]+/', '', it.get('URL', '')),
             'i': re.sub(r'^https?://www\.espotrebak\.cz/', '', it.get('IMGURL', '')), 'p': price, 'b': b}
        if pns:
            o['k'] = ' '.join(pns)
        P.append(o)
        for full in models:
            br = next((x for x in b if full.lower().startswith(x.lower() + ' ')), None)
            model = full
            if br:
                model = full[len(br) + 1:]
            else:
                br = b[0] if b else 'Ostatní'
            model = re.sub(r'\s+', ' ', model).strip()
            if not model:
                continue
            B = brands_all.setdefault(br, {})
            rec = B.setdefault(model.lower(), {'n': model, 'p': {}})
            rec['p'][pid] = 1
    M = {br: sorted([[x['n'], '.'.join(str(i) for i in x['p'])] for x in ms.values()], key=lambda r: nat_key(r[0]))
         for br, ms in brands_all.items()}
    data = {'v': 1, 'd': datetime.date.today().isoformat(), 'P': P, 'M': M}
    os.makedirs(out, exist_ok=True)
    with open(os.path.join(out, 'nb-index.json'), 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, separators=(',', ':'))
    nm = sum(len(v) for v in M.values())
    rep = f"Index baterií a nabíječek: {len(P)} produktů ({sum(p['t']=='b' for p in P)} baterií, " \
          f"{sum(p['t']=='a' for p in P)} nabíječek), {len(M)} značek, {nm} modelů notebooků."
    log(rep)
    with open(os.path.join(out, 'nb-report.md'), 'w', encoding='utf-8') as f:
        f.write('## ' + rep + '\n')
    if len(P) < 100:                 # pojistka: rozbitý feed nesmí přepsat dobrý index
        sys.exit('Podezřele málo produktů – index se neukládá.')


if __name__ == '__main__':
    main()

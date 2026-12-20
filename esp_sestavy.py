#!/usr/bin/env python3
"""eSpotřebák – aktuální ceny a sklad hotových herních sestav (Herní centrum /herni-zona).

Účel:    Karty „Hotové sestavy“ v popisu kategorie /herni-zona mají součet napsaný pevně. Tento skript každou noc
         po importu přečte sestavy přímo z webu (tlačítka data-esp-sestava="id,id,…" a štítek „do X Kč“),
         dohledá aktuální ceny a dostupnost ve feedu e-shopu a uloží sestavy.json. Ten čte skript konfigurátoru
         na webu a přepíše podle něj ceny a součty na kartách. Ve výstupu jsou jen veřejné prodejní ceny s DPH
         (žádné nákupní ceny ani dodavatel).
Web:     espotrebak.cz
Datum:   2026-12-21

Vstup:   feed e-shopu (heureka_cz.xml, soubor nebo URL), stránka s kartami sestav (URL nebo soubor)
Výstup:  sestavy.json  {v, d, P: {id: [cena, skladem 1/0, adresa]}, S: [{n, l, ids, s, s0, nad, x}]}
         n = název sestavy, l = limit (Kč), ids = produkty, s = aktuální součet, s0 = součet napsaný na kartě,
         nad = o kolik je sestava přes limit (0 = v limitu), x = produkty, které nejsou skladem nebo chybí ve feedu.

Použití: esp_sestavy.py <feed.xml nebo URL> <stránka /herni-zona nebo URL> <vystupni-slozka>
"""
import sys, re, io, json, datetime, html, urllib.request
import xml.etree.ElementTree as ET
from urllib.parse import urlparse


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


def kc(t):
    """„1&nbsp;667&nbsp;Kč“ → 1667"""
    return int(re.sub(r'\D', '', html.unescape(t)) or 0)


def parse_sestavy(page):
    """Najde karty sestav: <div class="esp-sest" …> … štítek „do X Kč“ … tlačítko data-esp-sestava."""
    out = []
    for blok in re.split(r'<div class="esp-sest"', page)[1:]:
        m = re.search(r'data-esp-sestava="([\d,]+)"', blok)
        if not m:
            continue
        konec = blok.find('</button>', m.end())
        blok = blok[:konec if konec > 0 else len(blok)]
        nazev = re.search(r'<span[^>]*>([^<]+)</span>', blok)
        limit = re.search(r'>\s*do\s+([\d\s&nbsp;]+)\s*Kč\s*<', blok)
        soucet = re.findall(r'<b[^>]*>([\d\s&nbsp;;]+Kč)</b>', blok)
        out.append({
            'n': html.unescape(nazev.group(1)).strip() if nazev else '?',
            'l': kc(limit.group(1)) if limit else 0,
            'ids': [int(x) for x in m.group(1).split(',') if x],
            's0': kc(soucet[-1]) if soucet else 0,
        })
    return out


def parse_feed(data):
    """ITEM_ID → [cena s DPH, skladem 1/0, adresa bez domény]"""
    P = {}
    for _, el in ET.iterparse(io.BytesIO(data), events=('end',)):
        if el.tag.split('}')[-1] != 'SHOPITEM':
            continue
        d = {c.tag.split('}')[-1]: (c.text or '').strip() for c in el}
        try:
            iid = int(d.get('ITEM_ID', ''))
            cena = round(float((d.get('PRICE_VAT') or '0').replace(',', '.').replace(' ', '')))
        except ValueError:
            el.clear(); continue
        P[iid] = [cena, 1 if d.get('DELIVERY_DATE', '') == '0' else 0, urlparse(d.get('URL', '')).path]
        el.clear()
    return P


def main():
    if len(sys.argv) < 4:
        log(__doc__); sys.exit(2)
    feed = parse_feed(read_bytes(sys.argv[1]))
    sest = parse_sestavy(read_bytes(sys.argv[2]).decode('utf-8', 'replace'))
    # pojistky: rozbitý feed nebo stránka bez karet → nic neukládat (web pak ukáže součty napsané na kartách)
    if len(feed) < 1000:
        log('Feed má jen %d produktů – sestavy.json se neukládá.' % len(feed)); sys.exit(0)
    if not sest:
        log('Na stránce nejsou žádné karty sestav – sestavy.json se neukládá.'); sys.exit(0)
    P, S = {}, []
    for x in sest:
        s, chyb = 0, []
        for i in x['ids']:
            p = feed.get(i)
            if not p:
                chyb.append(i); continue
            P[str(i)] = p; s += p[0]
            if not p[1]:
                chyb.append(i)
        x.update({'s': s, 'nad': max(0, s - x['l']) if x['l'] else 0, 'x': chyb})
        S.append(x)
    out = {'v': 1, 'd': datetime.date.today().isoformat(), 'P': P, 'S': S}
    with open(sys.argv[3].rstrip('/') + '/sestavy.json', 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False, separators=(',', ':'))
    # souhrn do výpisu běhu (jen veřejné prodejní ceny)
    print('## Hotové herní sestavy (%s)\n' % out['d'])
    for x in S:
        stav = 'přes limit o %d Kč' % x['nad'] if x['nad'] else 'v limitu'
        print('- %s (do %s Kč): %s Kč, na kartě %s Kč – %s%s' % (x['n'], x['l'], x['s'], x['s0'], stav,
              ', není skladem / chybí: ' + ', '.join(map(str, x['x'])) if x['x'] else ''))


if __name__ == '__main__':
    main()

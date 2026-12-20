# espotrebak-data
Denně generovaný index tonerů a inkoustů pro vyhledávač na espotrebak.cz

## Index baterií a nabíječek k notebookům (od 29. 11. 2026)

`esp_nb_index.py` běží ve stejném denním workflow po indexu tonerů a z feedu e-shopu vytváří `nb-index.json` (čte ho vyhledávač /najdi-baterii-a-nabijecku2 a rozcestník /najdi-nahradni-dil). Záloha pro případ výpadku GitHub Pages: `/fotky22220/nb-index-v3.txt` ve Správci souborů. Pojistka: při méně než 100 produktech se index neuloží.

## Ceny hotových herních sestav (od 21. 12. 2026)

`esp_sestavy.py` běží ve stejném denním workflow. Z karet „Hotové sestavy“ na `/herni-zona` (tlačítka `data-esp-sestava`, štítek „do X Kč“) a z feedu e-shopu vytvoří `sestavy.json` s aktuálními prodejními cenami s DPH, dostupností a součtem každé sestavy. Konfigurátor na webu (`/fotky22220/esp-js-herni-konfigurator.txt`) podle něj přepíše ceny a součty na kartách. Překročení limitu nebo vyprodaný kus hlásí ranní e-mail z repa espotrebak-kontrola. Když skript selže, uloží se indexy dál a web ukáže součty napsané na kartách.

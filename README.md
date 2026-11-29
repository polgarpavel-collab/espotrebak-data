# espotrebak-data
Denně generovaný index tonerů a inkoustů pro vyhledávač na espotrebak.cz

## Index baterií a nabíječek k notebookům (od 29. 11. 2026)

`esp_nb_index.py` běží ve stejném denním workflow po indexu tonerů a z feedu e-shopu vytváří `nb-index.json` (čte ho vyhledávač /najdi-baterii-a-nabijecku2 a rozcestník /najdi-nahradni-dil). Záloha pro případ výpadku GitHub Pages: `/fotky22220/nb-index-v3.txt` ve Správci souborů. Pojistka: při méně než 100 produktech se index neuloží.

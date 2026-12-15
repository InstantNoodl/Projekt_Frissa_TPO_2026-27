# Projekt_Frissa_TPO_2026-27
Spletna šahovska platforma z možnostjo večigralske igre in igre proti računalniku - narejena za predmet TPO v študijskem letu 2026/27.

# API
Zaledni del poženemo z `npm run start`. To požene nodemon, tako da se ob vsaki spremembi datoteke API samodejno ponovno zažene. Nastavljen je tudi NGINX obratni posrednik (reverse proxy), ki samodejno preusmeri klice na poddomeni api na port 3000, kjer teče API.

Koren API-ja je:
`https://api.frissa.top`

Dokumentacija API-ja je dostopna na:
`https://api.frissa.top/api-docs/`

Do logov na strežniku dostopamo z ukazom `sudo pm2 logs frissa-api`

# Baza
Baza je instanca MariaDB.
ER diagram baze izgleda tako:
![ER diagram](image.png)

# Šahovska pravila (shared)

Pravila šaha in razred `Game`, skupna koda za FE in BE.

## Namestitev

```bash
cd shared && npm ci && npm run build    # po vsaki spremembi shared (dist ni v gitu), tudi na strežniku
cd ../server && npm install ../shared   # samo enkrat, nato commit package.json; ostali le npm install
```

## Uporaba

```js
const { Game } = require("shared");     // BE (CommonJS)
import { Game } from "shared";          // FE
```

```js
const game = new Game();                   // začetna pozicija (ali new Game(fen))
game.legalMoves("e2");                     // [{ from: "e2", to: "e3" }, { from: "e2", to: "e4" }]
game.makeMove({ from: "e2", to: "e4" });   // true; nelegalna poteza vrne false
game.result();                             // null med igro, sicer { winner, reason }
```

| Metoda | Opis |
|---|---|
| `fen()` | trenutna pozicija (FEN) |
| `turn()` | `"w"` ali `"b"` |
| `board()` | 8 × 8, `board()[0]` je 8. vrsta |
| `legalMoves(from?)` | legalne poteze; po koncu igre `[]` |
| `makeMove(move)` | `true` ali `false`; napačno polje (npr. `"z9"`) vrže napako |
| `isCheck()`, `isCheckmate()`, `isStalemate()`, `isDraw()` | `boolean` |
| `result()` | `null` ali `{ winner: "w" \| "b" \| null, reason }` |

`reason`: `"checkmate"`, `"stalemate"`, `"fifty-move"`, `"repetition"` ali `"insufficient-material"`.

## Pomembno

- Rokada: kralj za dve polji (`e1` → `g1`).
- Promocija: `{ from: "e7", to: "e8", promotion: "q" }`; brez `promotion` je nelegalna.
- BE: vsako potezo preveri z `makeMove`; za eno partijo hrani en `Game`.
- Predajo in odhod nasprotnika določi strežnik, ne `Game`.

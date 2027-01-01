# Projekt_Frissa_TPO_2026-27
Spletna šahovska platforma z možnostjo večigralske igre in igre proti računalniku - narejena za predmet TPO v študijskem letu 2026/27.

# Samodejna namestitev (CI/CD)
Ob vsakem `push`-u na vejo `main` (ali ročnem zagonu v zavihku **Actions → Deploy to GCP VM → Run workflow**) GitHub Actions workflow `.github/workflows/deploy.yml` samodejno posodobi strežnik na Google Cloud VM:
1. Povleče zadnje spremembe v `/frissa` (`git pull --ff-only origin main`).
2. Namesti odvisnosti in zgradi paket `shared` (`npm ci && npm run build`).
3. Namesti produkcijske odvisnosti v `server` (`npm ci --omit=dev`).
4. Ponovno zažene API prek PM2 (`sudo pm2 startOrRestart ecosystem.config.js --update-env`).

Za delovanje workflowa morajo biti v nastavitvah repozitorija (**Settings → Secrets and variables → Actions**) nastavljene naslednje skrivnosti:
- `GCP_VM_HOST` – zunanji IP naslov strežnika (VM)
- `GCP_VM_USER` – uporabniško ime na VM
- `GCP_VM_SSH_KEY` – zasebni SSH ključ (ustrezni javni ključ mora biti dodan pod SSH Keys na GCP VM)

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
game.history();                            // [{ move: { from: "e2", to: "e4" }, san: "e4" }]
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
| `history()` | odigrane poteze, najstarejša prva: `[{ move, san }]`; `san` je zapis za prikaz, npr. `"Nf3"`, `"exd5"`, `"O-O"`, `"e8=Q#"` |
| `toJSON()` | `{ fen, keys, history }`; `new Game(fen, keys, history)` igro obnovi |

`reason`: `"checkmate"`, `"stalemate"`, `"fifty-move"`, `"repetition"` ali `"insufficient-material"`.

## Pomembno

- Rokada: kralj za dve polji (`e1` → `g1`).
- Promocija: `{ from: "e7", to: "e8", promotion: "q" }`; brez `promotion` je nelegalna.
- BE: vsako potezo preveri z `makeMove`; za eno partijo hrani en `Game`.
- Predajo in odhod nasprotnika določi strežnik, ne `Game`.
- FE ob ponovni vključitvi: `new Game(data.game.fen, data.game.keys, data.game.history)`, sicer se zgodovina izgubi. Zadnja poteza za označbo na šahovnici: `game.history().at(-1)?.move`.

## Strežnik

Odjemalec -> strežnik
/**
 * Data format:
 * JSON {
 *     action: create | join | leave
 *     field1: ...
 *     field2: ...
 *     ...
 * }
 */
 Strežnik -> odjemalec
/\*\*
 * Response format:
 * JSON {
 *     for: action # create | join | leave | ...
 *     ok: true | false
 *     field1: ...
 *     field2: ...
 *     error: error_message # when ok == false
 * }
 */

 Inicializacija, ustvarjanje sobe, pridružitev sobi, zapustitev sobe, premiki.


import type { Position } from "./position";
import type { Color } from "./types";

/**
 * Materialne vrednosti posameznih šahovskih figur.
 *
 * Vrednosti so izražene v stotinkah šahovske kmeta:
 * - kmet: 100
 * - konj: 320
 * - lovec: 330
 * - trdnjava: 500
 * - dama: 900
 *
 * Kralj ima vrednost 0, saj ga ne obravnavamo kot figuro,
 * ki bi jo bilo mogoče običajno zamenjati ali izgubiti.
 */
const PIECE_VALUES = {
    p: 100,
    n: 320,
    b: 330,
    r: 500,
    q: 900,
    k: 0,
};

/**
 * Izračuna materialno oceno trenutne šahovske pozicije.
 *
 * Funkcija pregleda vseh 64 polj šahovnice in sešteje
 * materialno vrednost figur izbrane barve. Nato odšteje
 * vrednost figur nasprotne barve.
 *
 * Rezultat je vedno podan z vidika barve perspective:
 * - pozitivna vrednost pomeni materialno prednost izbrane barve;
 * - negativna vrednost pomeni materialno prednost nasprotnika;
 * - vrednost 0 pomeni enako materialno vrednost obeh strani.
 *
 * Pomembno: funkcija ocenjuje samo material. Ne upošteva
 * varnosti kralja, položaja figur, nadzora sredine ali drugih
 * strateških dejavnikov.
 *
 * @param position Trenutna šahovska pozicija, ki jo ocenjujemo.
 * @param perspective Barva igralca, s katerega vidika ocenjujemo.
 * @returns Materialna ocena pozicije.
 */
export function evaluatePosition(
    position: Position,
    perspective: Color
): number {
    let score = 0;

    // Pregledamo vsa polja šahovnice.
    for (const piece of position.board) {

        // Prazna polja ne prispevajo k materialni oceni.
        if (piece === null) {
            continue;
        }

        // Pridobimo materialno vrednost trenutne figure.
        const value = PIECE_VALUES[piece.type];

        // Figure izbrane barve povečajo oceno,
        // figure nasprotne barve pa jo zmanjšajo.
        if (piece.color === perspective) {
            score += value;
        } else {
            score -= value;
        }
    }

    return score;
}

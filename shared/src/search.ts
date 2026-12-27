import type { Position } from "./position";
import type { BoardMove } from "./moves";
import { legalMoves, inCheck } from "./legal";
import { makeMove } from "./makemove";
import { evaluatePosition } from "./evaluation";

/**
 * Možnosti iskanja najboljše poteze.
 */
export interface SearchOptions {
    /**
     * Največja globina iskanja v polpotezah.
     * Ena polpoteza predstavlja potezo enega igralca.
     */
    maxDepth?: number;

    /**
     * Največji dovoljeni čas iskanja v milisekundah.
     */
    timeLimitMs?: number;
}

/**
 * Rezultat iskanja najboljše poteze.
 */
export interface SearchResult {
    /** Najboljša najdena legalna poteza. */
    bestMove: BoardMove | null;

    /**
     * Ocena pozicije z vidika belega igralca.
     * Pozitivna vrednost je ugodna za belega,
     * negativna pa za črnega.
     */
    score: number;

    /** Globina zadnje zaključene iteracije. */
    depth: number;

    /** Število pregledanih pozicij. */
    nodes: number;
}

/**
 * Največja vrednost, uporabljena za ocenjevanje mata.
 *
 * Vrednost mora biti bistveno večja od običajnih
 * materialnih ocen, da ima mat vedno prednost.
 */
const MATE_SCORE = 100_000;

/**
 * Prekinitvena napaka, ki jo uporabimo, ko iskanje preseže
 * dovoljeni čas izvajanja.
 */
class SearchTimeoutError extends Error {
    constructor() {
        super("Iskanje je preseglo časovno omejitev.");
        this.name = "SearchTimeoutError";
    }
}

/**
 * Rekurzivno izvede minimax iskanje z alfa-beta rezanjem.
 *
 * Beli igralec poskuša maksimirati oceno, črni pa jo
 * poskuša minimirati. Ocena je vedno podana z vidika belega.
 *
 * @param position Trenutna pozicija.
 * @param depth Preostala globina iskanja v polpotezah.
 * @param alpha Najboljša doslej zagotovljena ocena za belega.
 * @param beta Najboljša doslej zagotovljena ocena za črnega.
 * @param ply Število polpotez od začetnega vozlišča iskanja.
 * @param deadline Časovni rok, izražen z Date.now().
 * @param nodes Objekt za beleženje števila pregledanih vozlišč.
 * @returns Najboljša dosegljiva ocena pozicije.
 */
function minimax(
    position: Position,
    depth: number,
    alpha: number,
    beta: number,
    ply: number,
    deadline: number,
    nodes: { count: number }
): number {
    // Preverjamo časovno omejitev tudi med rekurzijo.
    if (Date.now() >= deadline) {
        throw new SearchTimeoutError();
    }

    nodes.count++;

    // Legalne poteze generiramo samo enkrat za trenutno pozicijo.
    const moves = legalMoves(position);

    // Če ni legalnih potez, je pozicija mat ali pat.
    if (moves.length === 0) {
        if (inCheck(position)) {
            // Mat je slab za igralca, ki je na potezi.
            return position.turn === "w"
                ? -MATE_SCORE + ply
                : MATE_SCORE - ply;
        }

        // Pat je neodločen izid.
        return 0;
    }

    // Na doseženi globini ocenimo materialno vrednost pozicije.
    if (depth === 0) {
        return evaluatePosition(position, "w");
    }

    if (position.turn === "w") {
        // Beli izbira potezo z najvišjo oceno.
        let bestScore = -Infinity;

        for (const move of moves) {
            const nextPosition = makeMove(position, move);

            const score = minimax(
                nextPosition,
                depth - 1,
                alpha,
                beta,
                ply + 1,
                deadline,
                nodes
            );

            bestScore = Math.max(bestScore, score);
            alpha = Math.max(alpha, bestScore);

            // Preostale poteze lahko izpustimo, če jih črni
            // pri svoji izbiri nikoli ne bi dovolil.
            if (alpha >= beta) {
                break;
            }
        }

        return bestScore;
    }

    // Črni izbira potezo z najnižjo oceno.
    let bestScore = Infinity;

    for (const move of moves) {
        const nextPosition = makeMove(position, move);

        const score = minimax(
            nextPosition,
            depth - 1,
            alpha,
            beta,
            ply + 1,
            deadline,
            nodes
        );

        bestScore = Math.min(bestScore, score);
        beta = Math.min(beta, bestScore);

        // Alfa-beta rezanje: nadaljnje poteze niso potrebne.
        if (alpha >= beta) {
            break;
        }
    }

    return bestScore;
}


/**
 * Poišče najboljšo legalno potezo z iterativnim poglabljanjem.
 *
 * Iskanje se izvaja z vedno večjo globino, od 1 do maxDepth.
 * Po vsaki uspešno zaključeni iteraciji shranimo najboljšo potezo.
 *
 * Če zmanjka časa, vrnemo rezultat zadnje zaključene iteracije.
 * Če se ne zaključi niti prva iteracija, uporabimo prvo legalno potezo.
 *
 * @param position Začetna šahovska pozicija.
 * @param options Nastavitve globine in časovne omejitve.
 * @returns Najdena poteza, ocena, zaključena globina in število vozlišč.
 */
export function findBestMove(
    position: Position,
    options: SearchOptions = {}
): SearchResult {
    const maxDepth = options.maxDepth ?? 5;
    const timeLimitMs = options.timeLimitMs ?? 1000;

    if (!Number.isInteger(maxDepth) || maxDepth < 1) {
        throw new Error("maxDepth mora biti pozitivno celo število.");
    }

    if (!Number.isFinite(timeLimitMs) || timeLimitMs <= 0) {
        throw new Error("timeLimitMs mora biti pozitivno končno število.");
    }

    const deadline = Date.now() + timeLimitMs;
    const nodes = { count: 0 };

    // Najprej preverimo, ali ima igralec sploh legalno potezo.
    const moves = legalMoves(position);

    if (moves.length === 0) {
        const score = inCheck(position)
            ? (position.turn === "w" ? -MATE_SCORE : MATE_SCORE)
            : 0;

        return {
            bestMove: null,
            score,
            depth: 0,
            nodes: 1,
        };
    }

    // Varnostna izbira, če zmanjka časa že med prvo iteracijo.
    let bestMove: BoardMove = moves[0];
    let bestScore = evaluatePosition(position, "w");
    let completedDepth = 0;

    // Iterativno povečujemo globino iskanja.
    for (let depth = 1; depth <= maxDepth; depth++) {
        let iterationBestMove = bestMove;
        let iterationBestScore = position.turn === "w"
            ? -Infinity
            : Infinity;

        try {
            // Za vsako legalno potezo ocenimo nadaljnjo pozicijo.
            for (const move of moves) {
                if (Date.now() >= deadline) {
                    throw new SearchTimeoutError();
                }

                const nextPosition = makeMove(position, move);

                const score = minimax(
                    nextPosition,
                    depth - 1,
                    -Infinity,
                    Infinity,
                    1,
                    deadline,
                    nodes
                );

                // Beli maksimira, črni minimizira.
                if (position.turn === "w") {
                    if (score > iterationBestScore) {
                        iterationBestScore = score;
                        iterationBestMove = move;
                    }
                } else {
                    if (score < iterationBestScore) {
                        iterationBestScore = score;
                        iterationBestMove = move;
                    }
                }
            }

            // Rezultat shranimo šele po zaključeni celotni iteraciji.
            bestMove = iterationBestMove;
            bestScore = iterationBestScore;
            completedDepth = depth;

        } catch (error) {
            if (error instanceof SearchTimeoutError) {
                break;
            }

            throw error;
        }
    }

    return {
        bestMove,
        score: bestScore,
        depth: completedDepth,
        nodes: nodes.count,
    };
}

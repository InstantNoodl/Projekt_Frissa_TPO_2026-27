import type { Position } from "./position";
import { pseudoLegalMoves, type BoardMove } from "./moves";
import { legalMoves, inCheck, isCheckmate, kingAttacked } from "./legal";
import { makeMove } from "./makemove";
import { evaluatePosition } from "./evaluation";
import { isFiftyMoveRule, isInsufficientMaterial } from "./draws";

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

/** Vrednosti figur za razvrščanje potez. */
const ORDER_VALUES = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 10 };

/** Ali poteza vzame figuro (tudi en passant). */
function isCapture(position: Position, move: BoardMove): boolean {
    return position.board[move.to] !== null
        || (move.to === position.enPassant && position.board[move.from]?.type === "p");
}

/**
 * Oceni, kako obetavna je poteza. Najprej jemanja (čim vrednejša žrtev
 * s čim cenejšim napadalcem, MVV-LVA) in promocije. Boljši vrstni red
 * pomeni več alfa-beta rezanja.
 */
function movePriority(position: Position, move: BoardMove): number {
    let priority = 0;

    if (isCapture(position, move)) {
        const victim = position.board[move.to]?.type ?? "p";
        const attacker = position.board[move.from]!.type;
        priority += 100 + 10 * ORDER_VALUES[victim] - ORDER_VALUES[attacker];
    }

    if (move.promotion !== undefined) {
        priority += 100 + 10 * ORDER_VALUES[move.promotion];
    }

    return priority;
}

/** Vrne nov seznam potez, urejen od najbolj do najmanj obetavne. */
function orderMoves(position: Position, moves: BoardMove[]): BoardMove[] {
    return [...moves].sort((a, b) => movePriority(position, b) - movePriority(position, a));
}

/** Ali ima stran na potezi le kralja in kmete. Takrat je pat dovolj verjeten, da ga preverimo. */
function onlyKingAndPawns(position: Position): boolean {
    for (const piece of position.board) {
        if (piece !== null && piece.color === position.turn && piece.type !== "k" && piece.type !== "p") {
            return false;
        }
    }
    return true;
}

/**
 * Mirovno iskanje (quiescence): na največji globini nadaljuje z jemanji in
 * promocijami, da pozicije ne oceni sredi menjave figur (učinek horizonta).
 *
 * Zaradi hitrosti tu ne generiramo vseh legalnih potez: vzamemo psevdo-legalna
 * jemanja in promocije ter legalnost preverimo le zanje. Vse poteze generiramo
 * le v šahu (da najdemo mat) in ko ima stran na potezi le kralja in kmete (pat).
 */
function quiescence(
    position: Position,
    alpha: number,
    beta: number,
    ply: number,
    deadline: number,
    nodes: { count: number }
): number {
    const maximizing = position.turn === "w";
    const check = inCheck(position);
    let bestScore = maximizing ? -Infinity : Infinity;
    let candidates: BoardMove[] = [];

    if (check || onlyKingAndPawns(position)) {
        const moves = legalMoves(position);

        if (moves.length === 0) {
            if (!check) {
                return 0; // pat
            }
            // Mat je slab za igralca, ki je na potezi.
            return maximizing ? -MATE_SCORE + ply : MATE_SCORE - ply;
        }

        // V šahu preverimo vse poteze.
        candidates = moves;
    }

    // Brez šaha lahko igralec tudi ne jemlje, zato je ocena pozicije spodnja meja.
    if (!check) {
        bestScore = evaluatePosition(position, "w");

        if (maximizing) {
            alpha = Math.max(alpha, bestScore);
        } else {
            beta = Math.min(beta, bestScore);
        }

        if (alpha >= beta) {
            return bestScore;
        }

        candidates = pseudoLegalMoves(position).filter(
            (move) => move.promotion !== undefined || isCapture(position, move)
        );
    }

    for (const move of orderMoves(position, candidates)) {
        if (Date.now() >= deadline) {
            throw new SearchTimeoutError();
        }

        const next = makeMove(position, move);

        // Psevdo-legalna poteza, ki pusti lastnega kralja napadenega, ni legalna.
        if (!check && kingAttacked(next, position.turn)) {
            continue;
        }

        nodes.count++;

        const score = quiescence(next, alpha, beta, ply + 1, deadline, nodes);

        if (maximizing) {
            bestScore = Math.max(bestScore, score);
            alpha = Math.max(alpha, bestScore);
        } else {
            bestScore = Math.min(bestScore, score);
            beta = Math.min(beta, bestScore);
        }

        if (alpha >= beta) {
            break;
        }
    }

    return bestScore;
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

    // Na doseženi globini nadaljujemo z mirovnim iskanjem. Vseh legalnih potez
    // tu ne generiramo, ker je to najdražji del iskanja (mat preveri mirovno iskanje).
    if (depth === 0) {
        // Remi po pravilu 50 potez ali zaradi premalo materiala (mat ima prednost).
        if ((isFiftyMoveRule(position) || isInsufficientMaterial(position)) && !isCheckmate(position)) {
            return 0;
        }

        return quiescence(position, alpha, beta, ply, deadline, nodes);
    }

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

    // Remi po pravilu 50 potez ali zaradi premalo materiala (mat ima prednost).
    if (isFiftyMoveRule(position) || isInsufficientMaterial(position)) {
        return 0;
    }

    if (position.turn === "w") {
        // Beli izbira potezo z najvišjo oceno.
        let bestScore = -Infinity;

        for (const move of orderMoves(position, moves)) {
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

    for (const move of orderMoves(position, moves)) {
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
    let bestMove: BoardMove = orderMoves(position, moves)[0];
    let bestScore = evaluatePosition(position, "w");
    let completedDepth = 0;

    // Iterativno povečujemo globino iskanja.
    for (let depth = 1; depth <= maxDepth; depth++) {
        let iterationBestMove = bestMove;
        let iterationBestScore = position.turn === "w"
            ? -Infinity
            : Infinity;

        // Okno alfa-beta se v korenu oži, ko najdemo boljšo potezo.
        let alpha = -Infinity;
        let beta = Infinity;

        // Najprej najboljša poteza prejšnje iteracije, nato ostale po obetavnosti.
        const rootMoves = [
            bestMove,
            ...orderMoves(position, moves).filter((move) => move !== bestMove),
        ];

        try {
            // Za vsako legalno potezo ocenimo nadaljnjo pozicijo.
            for (const move of rootMoves) {
                if (Date.now() >= deadline) {
                    throw new SearchTimeoutError();
                }

                const nextPosition = makeMove(position, move);

                const score = minimax(
                    nextPosition,
                    depth - 1,
                    alpha,
                    beta,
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
                    alpha = Math.max(alpha, iterationBestScore);
                } else {
                    if (score < iterationBestScore) {
                        iterationBestScore = score;
                        iterationBestMove = move;
                    }
                    beta = Math.min(beta, iterationBestScore);
                }
            }

            // Rezultat shranimo šele po zaključeni celotni iteraciji.
            bestMove = iterationBestMove;
            bestScore = iterationBestScore;
            completedDepth = depth;

            // Najden je prisilni mat: globlje iskanje ni potrebno.
            if (Math.abs(bestScore) >= MATE_SCORE - depth) {
                break;
            }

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

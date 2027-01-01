import { describe, expect, it } from "vitest";
import { Game, START_FEN, type Move, type PromotionPiece, type Square } from "../src/index";

// Seznam potez v zapisu UCI, urejen: npr. ["g1f3", "g1h3"].
function uciList(moves: Move[]): string[] {
    return moves.map((m) => m.from + m.to + (m.promotion ?? "")).sort();
}

// Odigra poteze v zapisu UCI ("e2e4", "e7e8q"); vsaka mora biti legalna.
function play(game: Game, ...moves: string[]): void {
    for (const m of moves) {
        const move: Move = { from: m.slice(0, 2) as Square, to: m.slice(2, 4) as Square };
        if (m.length === 5) {
            move.promotion = m[4] as PromotionPiece;
        }
        expect(game.makeMove(move)).toBe(true);
    }
}

const KIWIPETE = "r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1";

describe("Game: osnovno", () => {
    it("brez argumenta začne v začetni poziciji, na potezi je beli", () => {
        const game = new Game();
        expect(game.fen()).toBe(START_FEN);
        expect(game.turn()).toBe("w");
    });

    it("sprejme FEN", () => {
        expect(new Game(KIWIPETE).fen()).toBe(KIWIPETE);
    });

    it("neveljaven FEN vrže napako", () => {
        expect(() => new Game("to ni FEN")).toThrow();
    });

    it("board(): 8 × 8, board()[0] je 8. vrsta", () => {
        const board = new Game().board();
        expect(board).toHaveLength(8);
        expect(board[0]).toHaveLength(8);
        expect(board[0]![0]).toEqual({ color: "b", type: "r" }); // a8
        expect(board[0]![4]).toEqual({ color: "b", type: "k" }); // e8
        expect(board[6]![0]).toEqual({ color: "w", type: "p" }); // a2
        expect(board[7]![4]).toEqual({ color: "w", type: "k" }); // e1
        expect(board[4]![4]).toBeNull(); // e4
    });

    it("board() vrne kopijo: sprememba ne vpliva na igro", () => {
        const game = new Game();
        game.board()[0]![0] = null;
        expect(game.fen()).toBe(START_FEN);
    });
});

describe("Game: legalMoves", () => {
    it("začetna pozicija: 20 potez, polja kot nizi", () => {
        const moves = new Game().legalMoves();
        expect(moves).toHaveLength(20);
        expect(moves).toContainEqual({ from: "e2", to: "e4" });
    });

    it("samo poteze s polja from", () => {
        expect(uciList(new Game().legalMoves("g1"))).toEqual(["g1f3", "g1h3"]);
    });

    it("prazno polje ali nasprotnikova figura: ni potez", () => {
        const game = new Game();
        expect(game.legalMoves("e4")).toEqual([]);
        expect(game.legalMoves("e7")).toEqual([]);
    });

    it("neveljavno polje vrže napako", () => {
        expect(() => new Game().legalMoves("z9" as Square)).toThrow();
    });

    it("promocija: štiri poteze", () => {
        expect(uciList(new Game("k7/4P3/8/8/8/8/8/4K3 w - - 0 1").legalMoves("e7"))).toEqual(["e7e8b", "e7e8n", "e7e8q", "e7e8r"]);
    });
});

describe("Game: makeMove", () => {
    it("legalna poteza: true, pozicija se spremeni", () => {
        const game = new Game();
        expect(game.makeMove({ from: "e2", to: "e4" })).toBe(true);
        expect(game.fen()).toBe("rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1");
        expect(game.turn()).toBe("b");
    });

    it("nelegalna poteza: false, pozicija ostane enaka", () => {
        const game = new Game();
        expect(game.makeMove({ from: "e2", to: "e5" })).toBe(false);
        expect(game.makeMove({ from: "e7", to: "e5" })).toBe(false); // na potezi je beli
        expect(game.fen()).toBe(START_FEN);
    });

    it("napačno oblikovana poteza vrže napako", () => {
        expect(() => new Game().makeMove({ from: "z9", to: "e4" } as unknown as Move)).toThrow();
    });

    it("promocija brez izbrane figure ni legalna", () => {
        const game = new Game("k7/4P3/8/8/8/8/8/4K3 w - - 0 1");
        expect(game.makeMove({ from: "e7", to: "e8" })).toBe(false);
        expect(game.makeMove({ from: "e7", to: "e8", promotion: "n" })).toBe(true);
        expect(game.fen()).toBe("k3N3/8/8/8/8/8/8/4K3 b - - 0 1");
    });

    it("rokada je poteza kralja za dve polji", () => {
        const game = new Game("r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1");
        expect(game.makeMove({ from: "e1", to: "g1" })).toBe(true);
        expect(game.fen()).toBe("r3k2r/8/8/8/8/8/8/R4RK1 b kq - 1 1");
    });
});

describe("Game: konec igre", () => {
    it("med igro: ni šaha, ni konca", () => {
        const game = new Game();
        expect(game.isCheck()).toBe(false);
        expect(game.isCheckmate()).toBe(false);
        expect(game.isStalemate()).toBe(false);
        expect(game.isDraw()).toBe(false);
        expect(game.result()).toBeNull();
    });

    it("šah, ki ni mat", () => {
        const game = new Game("4k3/8/8/8/8/8/8/4R1K1 b - - 0 1");
        expect(game.isCheck()).toBe(true);
        expect(game.isCheckmate()).toBe(false);
        expect(game.result()).toBeNull();
    });

    it("mat: zmaga strani, ki je dala mat; potez ni več", () => {
        const game = new Game();
        play(game, "f2f3", "e7e5", "g2g4", "d8h4");
        expect(game.isCheckmate()).toBe(true);
        expect(game.isDraw()).toBe(false);
        expect(game.result()).toEqual({ winner: "b", reason: "checkmate" });
        expect(game.legalMoves()).toEqual([]);
    });

    it("pat", () => {
        const game = new Game("7k/5Q2/6K1/8/8/8/8/8 b - - 0 1");
        expect(game.isStalemate()).toBe(true);
        expect(game.isDraw()).toBe(true);
        expect(game.result()).toEqual({ winner: null, reason: "stalemate" });
    });

    it("premalo materiala", () => {
        const game = new Game("4k3/8/8/8/8/8/8/2B1K3 w - - 0 1");
        expect(game.isDraw()).toBe(true);
        expect(game.result()).toEqual({ winner: null, reason: "insufficient-material" });
    });

    it("pravilo 50 potez nastopi po 100. polpotezi", () => {
        const game = new Game("4k3/8/8/8/8/8/8/R3K3 w - - 99 80");
        expect(game.result()).toBeNull();
        play(game, "a1a2");
        expect(game.result()).toEqual({ winner: null, reason: "fifty-move" });
    });

    it("mat ima prednost pred pravilom 50 potez", () => {
        const game = new Game("R5k1/5ppp/8/8/8/8/8/6K1 b - - 100 80");
        expect(game.isDraw()).toBe(false);
        expect(game.result()).toEqual({ winner: "w", reason: "checkmate" });
    });

    it("trikratna ponovitev; po koncu igre ni več potez", () => {
        const game = new Game();
        const dance = ["g1f3", "g8f6", "f3g1", "f6g8"];
        play(game, ...dance);
        expect(game.result()).toBeNull();
        play(game, ...dance);
        expect(game.result()).toEqual({ winner: null, reason: "repetition" });
        expect(game.legalMoves()).toEqual([]);
        expect(game.makeMove({ from: "e2", to: "e4" })).toBe(false);
    });
});

describe("Game: zgodovina potez", () => {
    const sans = (game: Game) => game.history().map((h) => h.san);

    it("nova igra nima potez", () => {
        expect(new Game().history()).toEqual([]);
    });

    it("hrani poteze in zapis SAN v vrstnem redu", () => {
        const game = new Game();
        play(game, "e2e4", "e7e5", "g1f3", "b8c6", "f1b5", "a7a6", "b5c6", "d7c6", "e1g1");
        expect(sans(game)).toEqual(["e4", "e5", "Nf3", "Nc6", "Bb5", "a6", "Bxc6", "dxc6", "O-O"]);
        expect(game.history()[0]).toEqual({ move: { from: "e2", to: "e4" }, san: "e4" });
    });

    it("nelegalna poteza ne spremeni zgodovine", () => {
        const game = new Game();
        play(game, "e2e4");
        expect(game.makeMove({ from: "e4", to: "e6" })).toBe(false);
        expect(sans(game)).toEqual(["e4"]);
    });

    it("promocija: poteza hrani promotion, zapis ima =D", () => {
        const game = new Game("8/4P3/8/8/8/8/k7/4K3 w - - 0 1");
        play(game, "e7e8q");
        expect(game.history()).toEqual([{ move: { from: "e7", to: "e8", promotion: "q" }, san: "e8=Q" }]);
    });

    it("mat je označen z #", () => {
        const game = new Game();
        play(game, "f2f3", "e7e5", "g2g4", "d8h4");
        expect(sans(game)).toEqual(["f3", "e5", "g4", "Qh4#"]);
    });

    it("history() vrne kopijo", () => {
        const game = new Game();
        play(game, "e2e4");
        const history = game.history();
        history[0].san = "spremenjeno";
        history[0].move.to = "e3";
        history.push({ move: { from: "d2", to: "d4" }, san: "d4" });
        expect(game.history()).toEqual([{ move: { from: "e2", to: "e4" }, san: "e4" }]);
    });

    it("toJSON vsebuje zgodovino; new Game(fen, keys, history) nadaljuje isto igro", () => {
        const game = new Game();
        play(game, "e2e4", "e7e5", "g1f3");

        // Kot pri strežniku: igra gre prek JSON (ponovna vključitev po osvežitvi strani).
        const data = JSON.parse(JSON.stringify(game));
        const copy = new Game(data.fen, data.keys, data.history);

        expect(copy.fen()).toBe(game.fen());
        expect(copy.history()).toEqual(game.history());
        play(copy, "b8c6");
        expect(sans(copy)).toEqual(["e4", "e5", "Nf3", "Nc6"]);
        expect(sans(game)).toEqual(["e4", "e5", "Nf3"]);
    });

    it("brez history (stara uporaba new Game(fen, keys)) je zgodovina prazna", () => {
        const game = new Game();
        play(game, "e2e4");
        const copy = new Game(game.fen(), game.toJSON().keys);
        expect(copy.history()).toEqual([]);
        play(copy, "e7e5");
        expect(sans(copy)).toEqual(["e5"]);
    });
});

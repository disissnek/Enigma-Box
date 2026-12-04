import { BasePuzzleLock } from "./BasePuzzleLock.js";
import { enigmaLocalize } from "../main.js";

const BOARD = 420;   // размер поля, px
const DIFFICULTY = {
    easy: { size: 3, shuffle: 40 },
    medium: { size: 4, shuffle: 120 },
    hard: { size: 5, shuffle: 260 }
};

export class SlidingTilesPuzzle extends BasePuzzleLock {
    static get APP_ID() { return "sliding-tiles"; }

    get unlockSound() {
        return "modules/enigma-box/sounds/unlock02.ogg";
    }

    static get defaultOptions() {
        return foundry.utils.mergeObject(super.defaultOptions, { width: BOARD + 210 });
    }

    static get formConfiguration() {
        return {
            inputs: [
                { name: "image", label: "ENIGMA.SlidingTilesPuzzle.Image", type: "filepicker", value: "modules/enigma-box/img/petnashka.jpg" },
                {
                    name: "difficulty", label: "ENIGMA.SlidingTilesPuzzle.Difficulty", type: "select", value: "easy",
                    options: [
                        { value: "easy", label: "ENIGMA.SlidingTilesPuzzle.Easy" },
                        { value: "medium", label: "ENIGMA.SlidingTilesPuzzle.Medium" },
                        { value: "hard", label: "ENIGMA.SlidingTilesPuzzle.Hard" }
                    ]
                },
                { name: "showNumbers", label: "ENIGMA.SlidingTilesPuzzle.ShowNumbers", type: "checkbox", value: false },
                { name: "showPreview", label: "ENIGMA.SlidingTilesPuzzle.ShowPreview", type: "checkbox", value: true },
                { name: "slideSound", label: "ENIGMA.SlidingTilesPuzzle.Sound", type: "audiopicker", value: "modules/enigma-box/sounds/stoneslide02.wav", look: true }
            ]
        };
    }

    _settings() {
        const diff = DIFFICULTY[this.config.difficulty] ? this.config.difficulty : "easy";
        return {
            diff,
            ...DIFFICULTY[diff],
            image: this.normalizeAssetPath(String(this.config.image || "modules/enigma-box/img/petnashka.jpg").trim()),
            showNumbers: BasePuzzleLock.toBool(this.config.showNumbers),
            showPreview: this.config.showPreview === undefined ? true : BasePuzzleLock.toBool(this.config.showPreview)
        };
    }

    static neighbours(pos, size) {
        const r = Math.floor(pos / size), c = pos % size;
        return [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]
            .filter(([rr, cc]) => rr >= 0 && cc >= 0 && rr < size && cc < size)
            .map(([rr, cc]) => rr * size + cc);
    }

    /**
     * Перемешиваем настоящими ходами из собранного положения — так поле всегда решаемо
     * (произвольная перестановка «пятнашек» в половине случаев не собирается).
     */
    static generate(s) {
        const n = s.size * s.size;
        const board = Array.from({ length: n }, (_, i) => i);   // board[позиция] = номер плитки; n-1 — пустая
        let empty = n - 1, prev = -1;
        for (let k = 0; k < s.shuffle; k++) {
            const options = SlidingTilesPuzzle.neighbours(empty, s.size).filter(p => p !== prev);
            const p = options[Math.floor(Math.random() * options.length)];
            [board[empty], board[p]] = [board[p], board[empty]];
            prev = empty;
            empty = p;
        }
        if (SlidingTilesPuzzle.isSolved(board)) return SlidingTilesPuzzle.generate(s);
        return { board, moves: 0 };
    }

    static isSolved(board) {
        return board.every((t, i) => t === i);
    }

    async getData() {
        const data = await super.getData();
        const s = this._settings();
        const state = await this.ensureState("tiles", `${s.diff}`, () => SlidingTilesPuzzle.generate(s));
        const t = state.tiles;
        const n = s.size * s.size;
        const cell = BOARD / s.size;
        const solved = SlidingTilesPuzzle.isSolved(t.board);

        data.description = this.config.description || "";
        data.board = BOARD;
        data.image = s.image;
        data.solved = solved;
        data.showNumbers = s.showNumbers;
        data.showPreview = s.showPreview;
        // Плитки рисуем по номеру (чтобы CSS плавно анимировал переезд), позиция — из board.
        data.tiles = Array.from({ length: n }, (_, id) => {
            const pos = t.board.indexOf(id);
            return {
                id,
                empty: id === n - 1,
                x: (pos % s.size) * cell,
                y: Math.floor(pos / s.size) * cell,
                bgX: -(id % s.size) * cell,
                bgY: -Math.floor(id / s.size) * cell,
                size: cell,
                num: id + 1
            };
        });
        data.moves = enigmaLocalize("ENIGMA.SlidingTilesPuzzle.Moves", { n: t.moves || 0 });
        data.t = { hint: enigmaLocalize("ENIGMA.SlidingTilesPuzzle.Hint") };
        return data;
    }

    activateListeners(html) {
        super.activateListeners(html);
        const root = html[0] ?? html;

        root.querySelectorAll(".slide-tile:not(.empty)").forEach(el => {
            el.addEventListener("click", async (ev) => {
                ev.preventDefault();
                if (this._unlocking) return;
                const s = this._settings();
                const state = this.getPuzzleState();
                const t = state.tiles;
                if (!t) return;
                const n = s.size * s.size;
                const pos = t.board.indexOf(Number(el.dataset.id));
                let empty = t.board.indexOf(n - 1);
                const pr = Math.floor(pos / s.size), pc = pos % s.size;
                const er = Math.floor(empty / s.size), ec = empty % s.size;
                // Клик по плитке в одной строке или столбце с пустым местом сдвигает весь ряд.
                if (pr !== er && pc !== ec) return;
                const step = pr === er ? (pc > ec ? 1 : -1) : (pr > er ? s.size : -s.size);
                while (empty !== pos) {
                    const next = empty + step;
                    [t.board[empty], t.board[next]] = [t.board[next], t.board[empty]];
                    empty = next;
                }
                t.moves = (t.moves || 0) + 1;
                this.playSound(this.config.slideSound || "modules/enigma-box/sounds/stoneslide02.wav", 0.5);
                // Сначала двигаем плитки на экране (CSS-анимация), потом сохраняем и перерисовываем.
                const cell = BOARD / s.size;
                root.querySelectorAll(".slide-tile").forEach(tile => {
                    const p = t.board.indexOf(Number(tile.dataset.id));
                    tile.style.left = `${(p % s.size) * cell}px`;
                    tile.style.top = `${Math.floor(p / s.size) * cell}px`;
                });
                this._unlocking = true;
                await new Promise(r => setTimeout(r, 170));
                this._unlocking = false;
                await this.savePuzzleState(state);
                this.render(false);
                if (SlidingTilesPuzzle.isSolved(t.board)) {
                    this._unlocking = true;
                    setTimeout(async () => { this._unlocking = false; await this.onUnlock(); }, 1100);
                }
            });
        });
    }
}

import { BasePuzzleLock } from "./BasePuzzleLock.js";
import { enigmaLocalize } from "../main.js";

const RUNES = ["ᚠ", "ᚢ", "ᚦ", "ᚨ", "ᚱ", "ᚲ", "ᚷ", "ᚹ", "ᚺ", "ᚾ", "ᛁ", "ᛃ", "ᛇ", "ᛈ", "ᛉ", "ᛊ", "ᛏ", "ᛒ", "ᛖ", "ᛗ", "ᛚ", "ᛜ", "ᛞ", "ᛟ", "ᚠ"];

// Какие плиты переключаются вместе с нажатой (смещения строка/столбец).
const PATTERNS = {
    cross: [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]],       // сама и соседи по сторонам
    diagonal: [[0, 0], [-1, -1], [-1, 1], [1, -1], [1, 1]],  // сама и соседи по диагоналям
    row: "row"                                               // вся строка и весь столбец
};

const DIFFICULTY = {
    easy: { size: 3, presses: 3 },
    medium: { size: 4, presses: 5 },
    hard: { size: 5, presses: 8 }
};

export class RunePlatesPuzzle extends BasePuzzleLock {
    static get APP_ID() { return "rune-plates"; }

    get unlockSound() {
        return "modules/enigma-box/sounds/unlock02.ogg";
    }

    static get defaultOptions() {
        return foundry.utils.mergeObject(super.defaultOptions, { width: 520 });
    }

    static get formConfiguration() {
        return { inputs: RunePlatesPuzzle.formInputs({}) };
    }

    /** Если включены свои картинки — по полю на каждую плиту (9, 16 или 25). */
    static formInputs(config) {
        const inputs = [
            {
                name: "difficulty", label: "ENIGMA.RunePlatesPuzzle.Difficulty", type: "select", value: "medium", rerender: true,
                options: [
                    { value: "easy", label: "ENIGMA.RunePlatesPuzzle.Easy" },
                    { value: "medium", label: "ENIGMA.RunePlatesPuzzle.Medium" },
                    { value: "hard", label: "ENIGMA.RunePlatesPuzzle.Hard" }
                ]
            },
            {
                name: "pattern", label: "ENIGMA.RunePlatesPuzzle.Pattern", type: "select", value: "cross",
                options: [
                    { value: "cross", label: "ENIGMA.RunePlatesPuzzle.Cross" },
                    { value: "diagonal", label: "ENIGMA.RunePlatesPuzzle.Diagonal" },
                    { value: "row", label: "ENIGMA.RunePlatesPuzzle.Row" }
                ]
            },
            { name: "showMoves", label: "ENIGMA.RunePlatesPuzzle.ShowMoves", type: "checkbox", value: true },
            { name: "plateSound", label: "ENIGMA.RunePlatesPuzzle.Sound", type: "audiopicker", value: "modules/enigma-box/sounds/stoneslide02.wav", look: true },
            { name: "bgImg", label: "ENIGMA.RunePlatesPuzzle.BgImg", type: "filepicker", value: "", look: true },
            { name: "useImages", label: "ENIGMA.RunePlatesPuzzle.UseImages", type: "checkbox", value: false, rerender: true, hint: "ENIGMA.RunePlatesPuzzle.UseImagesHint" }
        ];
        if (BasePuzzleLock.toBool(config?.useImages)) {
            const size = (DIFFICULTY[config?.difficulty] || DIFFICULTY.medium).size;
            for (let i = 0; i < size * size; i++) {
                inputs.push({
                    name: `plateImg${i}`,
                    label: enigmaLocalize("ENIGMA.RunePlatesPuzzle.PlateImg", { n: i + 1, row: Math.floor(i / size) + 1, col: (i % size) + 1 }),
                    type: "filepicker",
                    value: ""
                });
            }
        }
        return inputs;
    }

    _settings() {
        const diff = DIFFICULTY[this.config.difficulty] ? this.config.difficulty : "medium";
        const pattern = PATTERNS[this.config.pattern] ? this.config.pattern : "cross";
        return { diff, pattern, ...DIFFICULTY[diff] };
    }

    /** Переключить плиты по нажатию на (r, c). */
    static press(lit, size, pattern, r, c) {
        const flip = (rr, cc) => {
            if (rr < 0 || cc < 0 || rr >= size || cc >= size) return;
            lit[rr * size + cc] = !lit[rr * size + cc];
        };
        if (pattern === "row") {
            for (let i = 0; i < size; i++) { flip(r, i); if (i !== r) flip(i, c); }
            return;
        }
        for (const [dr, dc] of PATTERNS[pattern]) flip(r + dr, c + dc);
    }

    /**
     * Начинаем с полностью зажжённого поля и делаем несколько случайных нажатий.
     * Нажатие обратимо (повторное нажатие отменяет его), значит, решение есть всегда.
     */
    static generate(s) {
        const lit = Array(s.size * s.size).fill(true);
        const pressed = new Set();
        while (pressed.size < s.presses) pressed.add(Math.floor(Math.random() * lit.length));
        pressed.forEach(i => RunePlatesPuzzle.press(lit, s.size, s.pattern, Math.floor(i / s.size), i % s.size));
        if (lit.every(Boolean)) RunePlatesPuzzle.press(lit, s.size, s.pattern, 0, 0);
        const runes = [...RUNES].sort(() => Math.random() - 0.5);
        return { lit, start: [...lit], runes: runes.slice(0, lit.length), moves: 0 };
    }

    async getData() {
        const data = await super.getData();
        const s = this._settings();
        const state = await this.ensureState("plates", `${s.diff}|${s.pattern}`, () => RunePlatesPuzzle.generate(s));
        const p = state.plates;

        data.description = this.config.description || "";
        data.bgImg = this.normalizeAssetPath(String(this.config.bgImg || "").trim());
        data.size = s.size;
        data.cell = s.size >= 5 ? 66 : 80;
        data.solved = p.lit.every(Boolean);
        const useImages = BasePuzzleLock.toBool(this.config.useImages);
        data.plates = p.lit.map((on, i) => {
            const img = useImages ? this.normalizeAssetPath(String(this.config[`plateImg${i}`] || "").trim()) : "";
            return { i, on, rune: p.runes[i % p.runes.length], img };
        });
        data.showMoves = this.config.showMoves === undefined ? true : BasePuzzleLock.toBool(this.config.showMoves);
        data.moves = enigmaLocalize("ENIGMA.RunePlatesPuzzle.Moves", { n: p.moves || 0 });
        data.t = {
            reset: enigmaLocalize("ENIGMA.RunePlatesPuzzle.Reset"),
            hint: enigmaLocalize(`ENIGMA.RunePlatesPuzzle.Hint_${s.pattern}`)
        };
        return data;
    }

    activateListeners(html) {
        super.activateListeners(html);
        const root = html[0] ?? html;

        root.querySelectorAll(".rune-plate").forEach(el => {
            el.addEventListener("click", async (ev) => {
                ev.preventDefault();
                if (this._unlocking) return;
                const s = this._settings();
                const state = this.getPuzzleState();
                const p = state.plates;
                if (!p) return;
                const i = Number(el.dataset.i);
                RunePlatesPuzzle.press(p.lit, s.size, s.pattern, Math.floor(i / s.size), i % s.size);
                p.moves = (p.moves || 0) + 1;
                this.playSound(this.config.plateSound || "modules/enigma-box/sounds/stoneslide02.wav", 0.5);
                await this.savePuzzleState(state);
                this.render(false);
                if (p.lit.every(Boolean)) {
                    this._unlocking = true;
                    setTimeout(async () => { this._unlocking = false; await this.onUnlock(); }, 1000);
                }
            });
        });

        // Вернуть поле в исходное положение (то, с которого начали).
        root.querySelector(".rune-reset")?.addEventListener("click", async (ev) => {
            ev.preventDefault();
            if (this._unlocking) return;
            const state = this.getPuzzleState();
            const p = state.plates;
            if (!p) return;
            p.lit = [...p.start];
            p.moves = 0;
            this.playSound("modules/enigma-box/sounds/stoneslide02.wav", 0.6);
            await this.savePuzzleState(state);
            this.render(false);
        });
    }
}

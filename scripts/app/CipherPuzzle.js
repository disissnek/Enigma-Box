import { BasePuzzleLock } from "./BasePuzzleLock.js";
import { enigmaLocalize } from "../main.js";

// Символы для букв, которых нет в таблице шифра (чтобы не показывать саму букву).
const FALLBACK_GLYPHS = ["☉", "☽", "♄", "♃", "♂", "♀", "☿", "⚶", "⚷", "✶", "✷", "✹", "❂", "⌘", "⍟", "⏃", "⏁", "⏚", "⎍", "⟁", "⟟", "⧖", "⧗", "ᚠ", "ᚢ", "ᚦ", "ᚨ", "ᚱ", "ᚲ", "ᚷ", "ᚹ", "ᚺ", "ᚾ", "ᛁ", "ᛃ", "ᛇ", "ᛈ", "ᛉ", "ᛊ", "ᛏ"];

const IS_LETTER = /[\p{L}\p{N}]/u;
// Сравнение без учёта регистра; «ё» считается равной «е».
const norm = (ch) => String(ch || "").toLowerCase().replace("ё", "е");

export class CipherPuzzle extends BasePuzzleLock {
    static get APP_ID() { return "cipher-puzzle"; }

    get unlockSound() {
        return "modules/enigma-box/sounds/typebell.ogg";
    }

    static get defaultOptions() {
        return foundry.utils.mergeObject(super.defaultOptions, { width: 680, resizable: true });
    }

    static get formConfiguration() {
        return { inputs: CipherPuzzle.formInputs({}) };
    }

    /** Ключ поля для буквы: glyph_043a и т.п. (в имени поля нельзя использовать саму букву). */
    static glyphKey(letter) {
        return "glyph_" + Array.from(norm(letter)).map(c => c.codePointAt(0).toString(16).padStart(4, "0")).join("");
    }

    /** Уникальные буквы текста в порядке появления. */
    static lettersOf(text) {
        const seen = [];
        for (const ch of Array.from(String(text || ""))) {
            const k = norm(ch);
            if (IS_LETTER.test(ch) && !seen.includes(k)) seen.push(k);
        }
        return seen;
    }

    /** Поля настроек строятся по тексту: на каждую букву — символ или картинка. */
    static formInputs(config) {
        const text = String(config?.targetText ?? enigmaLocalize("ENIGMA.CipherPuzzle.DefaultText"));
        const inputs = [
            { name: "targetText", label: "ENIGMA.CipherPuzzle.TargetText", type: "text", value: enigmaLocalize("ENIGMA.CipherPuzzle.DefaultText"), rerender: true, hint: "ENIGMA.CipherPuzzle.TextHint" },
            { name: "paperImg", label: "ENIGMA.CipherPuzzle.PaperImg", type: "filepicker", value: "", look: true },
            { name: "glyphSize", label: "ENIGMA.CipherPuzzle.GlyphSize", type: "number", value: 40, min: 20, max: 120, look: true }
        ];
        for (const letter of CipherPuzzle.lettersOf(text)) {
            inputs.push({
                name: CipherPuzzle.glyphKey(letter),
                label: enigmaLocalize("ENIGMA.CipherPuzzle.LetterField", { letter: letter.toUpperCase() }),
                type: "filepicker",
                value: ""
            });
        }
        return inputs;
    }

    _resolveImg(val) {
        const v = String(val || "").trim();
        if (/\.(png|jpe?g|webp|gif|svg)$/i.test(v)) {
            return this.normalizeAssetPath(v.includes("/") ? v : `modules/enigma-box/img/${v}`);
        }
        return "";
    }

    /** "к:☀, о:☾; ш:img/rune.png" → Map(буква → символ). Разделители: запятая, точка с запятой, перенос строки. */
    static parseMap(raw) {
        const map = new Map();
        String(raw || "").split(/[,;\n]/).forEach(pair => {
            const i = pair.indexOf(":");
            if (i === -1) return;
            const key = norm(pair.slice(0, i).trim());
            const val = pair.slice(i + 1).trim();
            if (key && val) map.set(key, val);
        });
        return map;
    }

    _glyphMap(text) {
        const map = CipherPuzzle.parseMap(this.config.cipherMap);
        for (const letter of CipherPuzzle.lettersOf(text)) {
            const v = String(this.config[CipherPuzzle.glyphKey(letter)] ?? "").trim();
            if (v) map.set(letter, v);
        }
        const used = new Set(map.values());
        const pool = FALLBACK_GLYPHS.filter(g => !used.has(g));
        for (const ch of Array.from(text)) {
            const key = norm(ch);
            if (!IS_LETTER.test(ch) || map.has(key)) continue;
            map.set(key, pool.shift() || "?");
        }
        return map;
    }

    _text() {
        return String(this.config.targetText || enigmaLocalize("ENIGMA.CipherPuzzle.DefaultText")).trim();
    }

    static isSolved(text, answers) {
        return Array.from(text).every((ch, i) => !IS_LETTER.test(ch) || norm(answers[i]) === norm(ch));
    }

    async getData() {
        const data = await super.getData();
        const text = this._text();
        const state = await this.ensureState("cipher", text, () => ({ answers: {} }));
        const answers = state.cipher.answers || {};
        const glyphs = this._glyphMap(text);

        // Разбиваем на слова, чтобы перенос строки не рвал слово посередине.
        const words = [];
        let current = [];
        Array.from(text).forEach((ch, index) => {
            if (ch === " ") {
                if (current.length) words.push(current);
                current = [];
                return;
            }
            if (!IS_LETTER.test(ch)) {
                current.push({ index, punct: true, char: ch });
                return;
            }
            const sym = glyphs.get(norm(ch));
            const img = this._resolveImg(sym);
            current.push({ index, punct: false, glyph: img ? "" : sym, glyphImg: img, value: answers[index] || "" });
        });
        if (current.length) words.push(current);

        data.description = this.config.description || "";
        data.paperImg = this.normalizeAssetPath(String(this.config.paperImg || "").trim());
        data.words = words;
        data.glyphSize = BasePuzzleLock.clampInt(this.config.glyphSize, 20, 120, 40);
        return data;
    }

    activateListeners(html) {
        super.activateListeners(html);
        const root = html[0] ?? html;
        const inputs = [...root.querySelectorAll(".cipher-input")];

        // После перерисовки (например, другой игрок ввёл букву) возвращаем курсор на место.
        if (this._focusIndex !== undefined) {
            const el = inputs.find(i => Number(i.dataset.index) === this._focusIndex);
            el?.focus();
        }

        inputs.forEach((input, pos) => {
            input.addEventListener("focus", () => { this._focusIndex = Number(input.dataset.index); input.select(); });
            input.addEventListener("blur", () => { if (this._focusIndex === Number(input.dataset.index)) this._focusIndex = undefined; });

            input.addEventListener("keydown", (ev) => {
                if (ev.key === "Backspace" && !input.value && inputs[pos - 1]) {
                    ev.preventDefault();
                    inputs[pos - 1].focus();
                } else if (ev.key === "ArrowLeft" && inputs[pos - 1]) {
                    inputs[pos - 1].focus();
                } else if (ev.key === "ArrowRight" && inputs[pos + 1]) {
                    inputs[pos + 1].focus();
                }
            });

            input.addEventListener("input", async () => {
                if (this._unlocking) return;
                input.value = Array.from(input.value).slice(-1).join("");
                const index = Number(input.dataset.index);
                const state = this.getPuzzleState();
                state.cipher ??= { answers: {}, sig: this._text() };
                state.cipher.answers ??= {};
                state.cipher.answers[index] = input.value;

                this.playSound("modules/enigma-box/sounds/typeletter.wav", 0.4);
                if (input.value && inputs[pos + 1]) inputs[pos + 1].focus();

                await this.savePuzzleState(state);
                if (CipherPuzzle.isSolved(this._text(), state.cipher.answers)) {
                    this._unlocking = true;
                    setTimeout(async () => { this._unlocking = false; await this.onUnlock(); }, 400);
                }
            });
        });
    }
}

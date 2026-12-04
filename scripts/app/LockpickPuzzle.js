import { BasePuzzleLock } from "./BasePuzzleLock.js";
import { enigmaLocalize } from "../main.js";

// Позиция штифта — число шагов от 0 до MAX_STEP; линия среза — TARGET_STEP.
const MAX_STEP = 8;
const TARGET_STEP = 4;
const STEP_PX = 16;
const MIN_LEN = 44;       // длина штифтов, px (у каждого своя)
const MAX_LEN = 76;
const TOP_PAD = 34 + MAX_LEN / 2;   // место под пружину над самым высоким положением
const TRACK_H = TOP_PAD + MAX_STEP * STEP_PX + MAX_LEN / 2 + 12;
// Стартовая раскладка. Перебором проверено: для 3–7 штифтов и любого набора
// свободных штифтов из неё всегда можно дойти до решения.
const START_STEPS = [1, 7, 2, 6, 1, 7, 3];

export class LockpickPuzzle extends BasePuzzleLock {
    static get APP_ID() { return "lockpick-puzzle"; }

    get unlockSound() {
        return "modules/enigma-box/sounds/lock_small02.wav";
    }

    static get defaultOptions() {
        return foundry.utils.mergeObject(super.defaultOptions, { width: 560 });
    }

    static get formConfiguration() {
        return {
            inputs: [
                { name: "pinCount", label: "ENIGMA.LockpickPuzzle.PinCount", type: "number", value: 5, min: 3, max: 7 },
                { name: "freePins", label: "ENIGMA.LockpickPuzzle.FreePins", type: "number", value: 1, min: 0, max: 6, hint: "ENIGMA.LockpickPuzzle.FreeHint" },
                { name: "showFree", label: "ENIGMA.LockpickPuzzle.ShowFree", type: "checkbox", value: true },
                { name: "pinSound", label: "ENIGMA.LockpickPuzzle.Sound", type: "audiopicker", value: "modules/enigma-box/sounds/metal_move01.wav", look: true },
                { name: "bgImg", label: "ENIGMA.LockpickPuzzle.BgImg", type: "filepicker", value: "modules/enigma-box/img/cilindrifon.png", look: true }
            ]
        };
    }

    _settings() {
        const pinCount = BasePuzzleLock.clampInt(this.config.pinCount, 3, 7, 5);
        const freePins = BasePuzzleLock.clampInt(this.config.freePins, 0, pinCount - 1, 1);
        return { pinCount, freePins };
    }

    static createState({ pinCount, freePins }) {
        const order = Array.from({ length: pinCount }, (_, i) => i);
        for (let i = order.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [order[i], order[j]] = [order[j], order[i]];
        }
        const free = new Set(order.slice(0, freePins));
        return {
            pins: Array.from({ length: pinCount }, (_, i) => ({
                step: START_STEPS[i],
                free: free.has(i),
                len: MIN_LEN + Math.round(Math.random() * (MAX_LEN - MIN_LEN))
            }))
        };
    }

    /** Свободный штифт двигается один. Обычный тянет соседние обычные штифты в противоположную сторону. */
    static move(pins, idx, delta) {
        const clamp = v => Math.max(0, Math.min(MAX_STEP, v));
        const pin = pins[idx];
        pin.step = clamp(pin.step + delta);
        if (pin.free) return;
        for (const n of [idx - 1, idx + 1]) {
            if (pins[n] && !pins[n].free) pins[n].step = clamp(pins[n].step - delta);
        }
    }

    static isSolved(pins) {
        return pins.every(p => p.step === TARGET_STEP);
    }

    async getData() {
        const data = await super.getData();
        const s = this._settings();
        const state = await this.ensureState("lockpick", `${s.pinCount}|${s.freePins}`, () => LockpickPuzzle.createState(s));
        const showFree = this.config.showFree === undefined ? true : BasePuzzleLock.toBool(this.config.showFree);

        data.description = this.config.description || "";
        data.bgImg = this.normalizeAssetPath(String(this.config.bgImg || "modules/enigma-box/img/cilindrifon.png").trim());
        data.trackH = TRACK_H;
        data.lineY = TOP_PAD + TARGET_STEP * STEP_PX;
        data.pins = state.lockpick.pins.map((p, index) => {
            const len = p.len || 60;
            const center = TOP_PAD + p.step * STEP_PX;   // центр штифта (риска)
            const top = center - len / 2;
            return {
                index,
                aligned: p.step === TARGET_STEP,
                free: showFree && p.free,
                top,
                len,
                springH: Math.max(8, top - 4)
            };
        });
        return data;
    }

    activateListeners(html) {
        super.activateListeners(html);
        const root = html[0] ?? html;
        root.querySelectorAll(".lockpick-btn").forEach(btn => {
            btn.addEventListener("click", async (ev) => {
                ev.preventDefault();
                if (this._unlocking) return;
                const idx = Number(btn.dataset.index);
                const delta = btn.dataset.dir === "up" ? -1 : 1;
                const state = this.getPuzzleState();
                const pins = state.lockpick?.pins;
                if (!pins?.[idx]) return;

                LockpickPuzzle.move(pins, idx, delta);
                this.playSound(this.config.pinSound || "modules/enigma-box/sounds/metal_move01.wav", 0.5);
                await this.savePuzzleState(state);
                this.render(false);

                if (LockpickPuzzle.isSolved(pins)) {
                    this._unlocking = true;
                    setTimeout(async () => { this._unlocking = false; await this.onUnlock(); }, 500);
                }
            });
        });
    }
}

import { BasePuzzleLock } from "./BasePuzzleLock.js";
import { enigmaLocalize } from "../main.js";

const BEAM_HALF = 150;   // половина длины коромысла, px
const BEAM_TOP = 46;     // высота коромысла от верха сцены, px

export class ScalePuzzle extends BasePuzzleLock {
    static get APP_ID() { return "scale-puzzle"; }

    get unlockSound() {
        return "modules/enigma-box/sounds/unlock02.ogg";
    }

    static get defaultOptions() {
        return foundry.utils.mergeObject(super.defaultOptions, { width: 560 });
    }

    static get formConfiguration() {
        return {
            inputs: [
                {
                    name: "mode", label: "ENIGMA.ScalePuzzle.Mode", type: "select", value: "target",
                    options: [
                        { value: "target", label: "ENIGMA.ScalePuzzle.ModeTarget" },
                        { value: "balance", label: "ENIGMA.ScalePuzzle.ModeBalance" }
                    ]
                },
                { name: "targetWeight", label: "ENIGMA.ScalePuzzle.TargetWeight", type: "number", value: 10, min: 1, max: 999 },
                { name: "weights", label: "ENIGMA.ScalePuzzle.Weights", type: "text", value: "1,2,3,5,7", hint: "ENIGMA.ScalePuzzle.WeightsHint" },
                { name: "requireAll", label: "ENIGMA.ScalePuzzle.RequireAll", type: "checkbox", value: false },
                { name: "hideValues", label: "ENIGMA.ScalePuzzle.HideValues", type: "checkbox", value: false },
                { name: "maxPerPan", label: "ENIGMA.ScalePuzzle.MaxPerPan", type: "number", value: 0, min: 0, max: 20 },
                { name: "targetLabel", label: "ENIGMA.ScalePuzzle.TargetLabel", type: "text", value: "" },
                { name: "bgImg", label: "ENIGMA.ScalePuzzle.BgImg", type: "filepicker", value: "" }
            ]
        };
    }

    _settings() {
        const cfg = this.config;
        const weights = String(cfg.weights || "1,2,3,5,7")
            .split(/[,;]/)
            .map(s => Number(s.trim()))
            .filter(n => Number.isFinite(n) && n > 0);
        return {
            mode: cfg.mode === "balance" ? "balance" : "target",
            target: Math.max(1, Number(cfg.targetWeight) || 10),
            weights: weights.length ? weights : [1, 2, 3, 5, 7],
            requireAll: BasePuzzleLock.toBool(cfg.requireAll),
            hide: BasePuzzleLock.toBool(cfg.hideValues),
            maxPerPan: BasePuzzleLock.clampInt(cfg.maxPerPan, 0, 20, 0)
        };
    }

    /** Суммы чаш. В режиме «цель» на правой чаше стоит груз-образец весом targetWeight. */
    static sums(s, pans) {
        const sum = (ids) => ids.reduce((acc, id) => acc + (s.weights[id] || 0), 0);
        const left = sum(pans.left);
        const right = sum(pans.right) + (s.mode === "target" ? s.target : 0);
        return { left, right };
    }

    static isSolved(s, pans) {
        const { left, right } = ScalePuzzle.sums(s, pans);
        if (pans.left.length === 0) return false;
        if (s.mode === "balance" && pans.right.length === 0) return false;
        if (left !== right) return false;
        if (s.requireAll && pans.left.length + pans.right.length < s.weights.length) return false;
        return true;
    }

    /** Наклон: всегда заметный (от 6°), но больше при большой разнице. Положительный угол — правая чаша ниже. */
    static tilt(left, right) {
        const diff = right - left;
        if (diff === 0) return 0;
        return Math.sign(diff) * Math.min(16, 6 + Math.abs(diff));
    }

    async getData() {
        const data = await super.getData();
        const s = this._settings();
        const sig = [s.mode, s.weights.join(",")].join("|");
        const state = await this.ensureState("scale", sig, () => ({ left: [], right: [] }));
        const pans = state.scale;
        const { left, right } = ScalePuzzle.sums(s, pans);
        const deg = ScalePuzzle.tilt(left, right);
        const rad = deg * Math.PI / 180;
        const label = (id) => (s.hide ? "?" : String(s.weights[id]));
        const used = new Set([...pans.left, ...pans.right]);
        const full = (side) => s.maxPerPan > 0 && pans[side].length >= s.maxPerPan;

        data.description = this.config.description || "";
        data.bgImg = this.normalizeAssetPath(String(this.config.bgImg || "").trim());
        data.isTarget = s.mode === "target";
        data.hide = s.hide;
        data.deg = deg;
        data.beamHalf = BEAM_HALF;
        data.beamW = BEAM_HALF * 2;
        // Чаши висят вертикально на концах коромысла: сдвигаем их вверх-вниз вслед за наклоном.
        data.leftY = Math.round(BEAM_TOP - BEAM_HALF * Math.sin(rad));
        data.rightY = Math.round(BEAM_TOP + BEAM_HALF * Math.sin(rad));
        data.beamTop = BEAM_TOP;
        data.leftSum = s.hide ? "?" : left;
        data.rightSum = s.hide ? "?" : right;
        data.targetText = String(this.config.targetLabel || "").trim() || (s.hide ? "?" : String(s.target));
        data.left = pans.left.map(id => ({ id, label: label(id) }));
        data.right = pans.right.map(id => ({ id, label: label(id) }));
        data.pool = s.weights.map((w, id) => ({ id, label: label(id) })).filter(w => !used.has(w.id));
        data.t = {
            left: enigmaLocalize("ENIGMA.ScalePuzzle.LeftPan"),
            right: enigmaLocalize("ENIGMA.ScalePuzzle.RightPan"),
            clear: enigmaLocalize("ENIGMA.ScalePuzzle.Clear"),
            toLeft: enigmaLocalize("ENIGMA.ScalePuzzle.ToLeft"),
            toRight: enigmaLocalize("ENIGMA.ScalePuzzle.ToRight")
        };
        data.leftFull = full("left");
        data.rightFull = full("right");
        return data;
    }

    async _update(mutator) {
        if (this._unlocking) return;
        const s = this._settings();
        const state = this.getPuzzleState();
        state.scale ??= { left: [], right: [], sig: [s.mode, s.weights.join(",")].join("|") };
        if (mutator(state.scale, s) === false) return;
        await this.savePuzzleState(state);
        this.render(false);
        if (ScalePuzzle.isSolved(s, state.scale)) {
            this._unlocking = true;
            // Ждём, пока коромысло выровняется.
            setTimeout(async () => { this._unlocking = false; await this.onUnlock(); }, 900);
        }
    }

    activateListeners(html) {
        super.activateListeners(html);
        const root = html[0] ?? html;

        root.querySelectorAll(".scale-put").forEach(btn => {
            btn.addEventListener("click", (ev) => {
                ev.preventDefault();
                const id = Number(btn.dataset.id);
                const side = btn.dataset.side;
                this._update((pans, s) => {
                    if (pans.left.includes(id) || pans.right.includes(id)) return false;
                    if (s.mode === "target" && side === "right") return false;
                    if (s.maxPerPan > 0 && pans[side].length >= s.maxPerPan) return false;
                    pans[side].push(id);
                    this.playSound("modules/enigma-box/sounds/tileputdown.ogg", 0.7);
                });
            });
        });

        root.querySelectorAll(".scale-pan .scale-weight").forEach(el => {
            el.addEventListener("click", (ev) => {
                ev.preventDefault();
                const id = Number(el.dataset.id);
                this._update((pans) => {
                    pans.left = pans.left.filter(x => x !== id);
                    pans.right = pans.right.filter(x => x !== id);
                    this.playSound("modules/enigma-box/sounds/tilepickup.wav", 0.6);
                });
            });
        });

        root.querySelector(".scale-clear")?.addEventListener("click", (ev) => {
            ev.preventDefault();
            this._update((pans) => {
                if (!pans.left.length && !pans.right.length) return false;
                pans.left = [];
                pans.right = [];
                this.playSound("modules/enigma-box/sounds/tilepickup.wav", 0.6);
            });
        });
    }
}

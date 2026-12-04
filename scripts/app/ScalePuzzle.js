import { BasePuzzleLock } from "./BasePuzzleLock.js";
import { enigmaLocalize } from "../main.js";

// ---- Геометрия картинок по умолчанию (ves1–ves4). Координаты — в пикселях исходных файлов. ----
const STAGE_W = 560;
const STAGE_H = 430;
const PIVOT = { x: 280, y: 92 };                 // точка вращения коромысла на сцене

const BEAM = { w: 923, h: 208, px: 462, py: 70, endLx: 45, endRx: 878, endY: 195, show: 400 };
const STAND = { w: 372, h: 735, px: 186, py: 160, show: 300 };   // px/py — центр диска на стойке
const PAN = { w: 538, h: 715, hookX: 270, hookY: 4, floorY: 655, show: 150 };
const WEIGHT_H = 58;     // высота гири на чаше, px (все гири нарисованы на холсте одной высоты)
const POOL_H = 72;       // высота гири в запасе, px

export class ScalePuzzle extends BasePuzzleLock {
    static get APP_ID() { return "scale-puzzle"; }

    get unlockSound() {
        return "modules/enigma-box/sounds/unlock02.ogg";
    }

    static get defaultOptions() {
        return foundry.utils.mergeObject(super.defaultOptions, { width: STAGE_W + 40 });
    }

    static get formConfiguration() {
        return {
            inputs: [
                {
                    name: "targetMode", label: "ENIGMA.ScalePuzzle.Mode", type: "select", value: "balance",
                    options: [
                        { value: "balance", label: "ENIGMA.ScalePuzzle.ModeBalance" },
                        { value: "left", label: "ENIGMA.ScalePuzzle.ModeLeft" },
                        { value: "right", label: "ENIGMA.ScalePuzzle.ModeRight" },
                        { value: "sample", label: "ENIGMA.ScalePuzzle.ModeSample" }
                    ]
                },
                { name: "targetWeight", label: "ENIGMA.ScalePuzzle.TargetWeight", type: "number", value: 10, min: 1, max: 999, showIf: { field: "targetMode", equals: ["left", "right", "sample"] } },
                { name: "weightsConfig", label: "ENIGMA.ScalePuzzle.Weights", type: "text", value: "gruz2:4,gruz3:7,gruz4:3,gruz5:6,gruz6:9,gruz1:5", hint: "ENIGMA.ScalePuzzle.WeightsHint" },
                { name: "maxPerPan", label: "ENIGMA.ScalePuzzle.MaxPerPan", type: "number", value: 3, min: 0, max: 20 },
                { name: "requireAll", label: "ENIGMA.ScalePuzzle.RequireAll", type: "checkbox", value: true },
                { name: "hideValues", label: "ENIGMA.ScalePuzzle.HideValues", type: "checkbox", value: true },
                { name: "sampleImg", label: "ENIGMA.ScalePuzzle.SampleImg", type: "filepicker", value: "", look: true, showIf: { field: "targetMode", equals: "sample" } },
                { name: "bgImg", label: "ENIGMA.ScalePuzzle.BgImg", type: "filepicker", value: "modules/enigma-box/img/backgir.jpg", look: true },
                { name: "standImg", label: "ENIGMA.ScalePuzzle.StandImg", type: "filepicker", value: "modules/enigma-box/img/ves4.png", look: true },
                { name: "beamImg", label: "ENIGMA.ScalePuzzle.BeamImg", type: "filepicker", value: "modules/enigma-box/img/ves3.png", look: true },
                { name: "panBackImg", label: "ENIGMA.ScalePuzzle.PanBackImg", type: "filepicker", value: "modules/enigma-box/img/ves1.png", look: true },
                { name: "panFrontImg", label: "ENIGMA.ScalePuzzle.PanFrontImg", type: "filepicker", value: "modules/enigma-box/img/ves2.png", look: true }
            ]
        };
    }

    // ---------- Настройки ----------

    /** "gruz6:10, gruz1:15, 3" → гири. Слева — картинка (имя файла из img/ или путь), справа — вес. Просто число — гиря без картинки. */
    _parseWeights() {
        const raw = String(this.config.weightsConfig ?? this.config.weights ?? "").trim() || "gruz2:4,gruz3:7,gruz4:3,gruz5:6,gruz6:9,gruz1:5";
        return raw.split(/[,;\n]/).map(s => s.trim()).filter(Boolean).map(part => {
            const i = part.lastIndexOf(":");
            if (i === -1) {
                const w = Number(part);
                return Number.isFinite(w) && w > 0 ? { weight: w, img: "" } : null;
            }
            const name = part.slice(0, i).trim();
            const w = Number(part.slice(i + 1).trim());
            if (!Number.isFinite(w) || w <= 0) return null;
            let img = "";
            if (name) {
                img = name.includes("/") ? name : `modules/enigma-box/img/${name.replace(/\.(png|webp|jpe?g)$/i, "")}.png`;
                if (/\.(png|webp|jpe?g)$/i.test(name) && !name.includes("/")) img = `modules/enigma-box/img/${name}`;
            }
            return { weight: w, img: this.normalizeAssetPath(img) };
        }).filter(Boolean);
    }

    _settings() {
        const cfg = this.config;
        const weights = this._parseWeights();
        let mode = String(cfg.targetMode ?? cfg.mode ?? "balance").trim().toLowerCase();
        if (mode === "target") mode = "sample";   // совместимость с тестовой версией
        if (!["balance", "left", "right", "sample"].includes(mode)) mode = "balance";
        return {
            mode,
            target: Math.max(1, Number(cfg.targetWeight) || 10),
            weights: weights.length ? weights : [{ weight: 1, img: "" }],
            requireAll: cfg.requireAll === undefined ? true : BasePuzzleLock.toBool(cfg.requireAll),
            hide: cfg.hideValues === undefined ? true : BasePuzzleLock.toBool(cfg.hideValues),
            maxPerPan: BasePuzzleLock.clampInt(cfg.maxPerPan, 0, 20, 3)
        };
    }

    // ---------- Логика ----------

    static sums(s, pans) {
        const sum = (ids) => ids.reduce((acc, id) => acc + (s.weights[id]?.weight || 0), 0);
        return {
            left: sum(pans.left),
            right: sum(pans.right) + (s.mode === "sample" ? s.target : 0)
        };
    }

    static isSolved(s, pans) {
        const { left, right } = ScalePuzzle.sums(s, pans);
        const used = pans.left.length + pans.right.length;
        if (s.requireAll && used < s.weights.length) return false;
        if (s.mode === "left") return pans.left.length > 0 && left === s.target;
        if (s.mode === "right") return pans.right.length > 0 && right === s.target;
        if (s.mode === "sample") return pans.left.length > 0 && left === right;
        return pans.left.length > 0 && pans.right.length > 0 && left === right;
    }

    /**
     * Перебираем все раскладки (каждая гиря: в запасе, слева или справа) и считаем решения.
     * Нужно ГМу: сразу видно, если настройки не решаются или решений слишком много.
     */
    static countSolutions(s) {
        const n = s.weights.length;
        if (n > 12) return -1;
        let count = 0;
        const total = 3 ** n;
        for (let m = 0; m < total; m++) {
            const pans = { left: [], right: [] };
            let x = m;
            for (let i = 0; i < n; i++) {
                const d = x % 3; x = Math.floor(x / 3);
                if (d === 1) pans.left.push(i); else if (d === 2) pans.right.push(i);
            }
            if (s.maxPerPan > 0 && (pans.left.length > s.maxPerPan || pans.right.length > s.maxPerPan)) continue;
            if (s.mode === "sample" && pans.right.length) continue;
            if (ScalePuzzle.isSolved(s, pans)) count++;
        }
        // В режиме баланса зеркальная раскладка (левое ↔ правое) — то же самое решение.
        return s.mode === "balance" ? count / 2 : count;
    }

    /** Наклон всегда заметный (от 5°), больше при большой разнице. Положительный — правая чаша ниже. */
    static tilt(left, right) {
        const diff = right - left;
        if (diff === 0) return 0;
        return Math.sign(diff) * Math.min(14, 5 + Math.abs(diff) * 0.8);
    }

    // ---------- Отрисовка ----------

    async getData() {
        const data = await super.getData();
        const s = this._settings();
        const sig = [s.mode, s.weights.map(w => `${w.img}:${w.weight}`).join(",")].join("|");
        const state = await this.ensureState("scale", sig, () => ({ left: [], right: [] }));
        const pans = state.scale;
        const { left, right } = ScalePuzzle.sums(s, pans);
        const deg = ScalePuzzle.tilt(left, right);
        const rad = deg * Math.PI / 180;
        const cfg = this.config;
        const img = (key, def) => this.normalizeAssetPath(String(cfg[key] ?? def).trim());

        // Коромысло
        const sb = BEAM.show / BEAM.w;
        const beam = {
            img: img("beamImg", "modules/enigma-box/img/ves3.png"),
            w: BEAM.show, h: Math.round(BEAM.h * sb),
            x: PIVOT.x - BEAM.px * sb, y: PIVOT.y - BEAM.py * sb,
            ox: BEAM.px * sb, oy: BEAM.py * sb, deg
        };
        // Стойка: центр её диска совпадает с осью коромысла.
        const ss = STAND.show / STAND.h;
        const stand = {
            img: img("standImg", "modules/enigma-box/img/ves4.png"),
            w: Math.round(STAND.w * ss), h: STAND.show,
            x: PIVOT.x - STAND.px * ss, y: PIVOT.y - STAND.py * ss
        };
        // Чаши висят на кольцах коромысла: считаем, куда кольца ушли после поворота.
        const sp = PAN.show / PAN.w;
        const panH = Math.round(PAN.h * sp);
        const endPoint = (ex) => {
            const vx = (ex - BEAM.px) * sb, vy = (BEAM.endY - BEAM.py) * sb;
            return { x: PIVOT.x + vx * Math.cos(rad) - vy * Math.sin(rad), y: PIVOT.y + vx * Math.sin(rad) + vy * Math.cos(rad) };
        };
        const panAt = (ex) => {
            const p = endPoint(ex);
            return { x: Math.round(p.x - PAN.hookX * sp), y: Math.round(p.y - PAN.hookY * sp) };
        };

        const label = (id) => (s.hide ? "?" : String(s.weights[id].weight));
        const weightView = (id, h) => {
            const w = s.weights[id];
            return { id, label: label(id), img: w.img, h, showLabel: !w.img };
        };
        const used = new Set([...pans.left, ...pans.right]);
        const full = (side) => s.maxPerPan > 0 && pans[side].length >= s.maxPerPan;
        const sampleImg = img("sampleImg", "");

        if (game.user.isGM) {
            const solutions = ScalePuzzle.countSolutions(s);
            if (solutions === 0) data.gmWarning = enigmaLocalize("ENIGMA.ScalePuzzle.NoSolution");
            else if (solutions > 0) data.gmInfo = enigmaLocalize("ENIGMA.ScalePuzzle.SolutionCount", { count: solutions });
        }

        data.description = cfg.description || "";
        data.stage = { w: STAGE_W, h: STAGE_H, bg: img("bgImg", "modules/enigma-box/img/backgir.jpg") };
        data.beam = beam;
        data.stand = stand;
        data.pan = {
            w: PAN.show, h: panH,
            back: img("panBackImg", "modules/enigma-box/img/ves1.png"),
            front: img("panFrontImg", "modules/enigma-box/img/ves2.png"),
            floor: Math.round(panH - PAN.floorY * sp)   // отступ гирь от низа картинки чаши
        };
        data.leftPan = { ...panAt(BEAM.endLx), weights: pans.left.map(id => weightView(id, WEIGHT_H)) };
        data.rightPan = { ...panAt(BEAM.endRx), weights: pans.right.map(id => weightView(id, WEIGHT_H)) };
        data.sample = s.mode === "sample" ? { img: sampleImg, label: s.hide ? "?" : String(s.target), h: WEIGHT_H } : null;
        data.pool = s.weights.map((w, id) => weightView(id, POOL_H)).filter(w => !used.has(w.id));
        data.leftSum = s.hide ? "?" : left;
        data.rightSum = s.hide ? "?" : right;
        data.showTarget = s.mode === "left" || s.mode === "right";
        data.target = s.hide ? "?" : s.target;
        data.canLeft = !full("left");
        data.canRight = !full("right") && s.mode !== "sample";
        data.t = {
            left: enigmaLocalize("ENIGMA.ScalePuzzle.LeftPan"),
            right: enigmaLocalize("ENIGMA.ScalePuzzle.RightPan"),
            clear: enigmaLocalize("ENIGMA.ScalePuzzle.Clear"),
            toLeft: enigmaLocalize("ENIGMA.ScalePuzzle.ToLeft"),
            toRight: enigmaLocalize("ENIGMA.ScalePuzzle.ToRight"),
            target: enigmaLocalize("ENIGMA.ScalePuzzle.TargetWeight")
        };
        return data;
    }

    async _update(mutator) {
        if (this._unlocking) return;
        const s = this._settings();
        const state = this.getPuzzleState();
        state.scale ??= { left: [], right: [] };
        if (mutator(state.scale, s) === false) return;
        await this.savePuzzleState(state);
        this.render(false);
        if (ScalePuzzle.isSolved(s, state.scale)) {
            this._unlocking = true;
            setTimeout(async () => { this._unlocking = false; await this.onUnlock(); }, 1000);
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
                    if (s.mode === "sample" && side === "right") return false;
                    if (s.maxPerPan > 0 && pans[side].length >= s.maxPerPan) return false;
                    pans[side].push(id);
                    this.playSound("modules/enigma-box/sounds/tileputdown.ogg", 0.7);
                });
            });
        });

        // Снять гирю с чаши: клик левой или правой кнопкой.
        root.querySelectorAll(".scale-pan .scale-weight[data-id]").forEach(el => {
            const remove = (ev) => {
                ev.preventDefault();
                const id = Number(el.dataset.id);
                this._update((pans) => {
                    pans.left = pans.left.filter(x => x !== id);
                    pans.right = pans.right.filter(x => x !== id);
                    this.playSound("modules/enigma-box/sounds/tilepickup.wav", 0.6);
                });
            };
            el.addEventListener("click", remove);
            el.addEventListener("contextmenu", remove);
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

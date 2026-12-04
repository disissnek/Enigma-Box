import { BasePuzzleLock } from "./BasePuzzleLock.js";
import { enigmaLocalize } from "../main.js";

const SKY_W = 560;
const SKY_H = 380;
const MARGIN = 26;
const MIN_GAP = 30;   // минимальное расстояние между звёздами, px

// Готовые созвездия: точки в квадрате 0..1 и линии между ними (по номерам точек).
const PRESETS = {
    dipper: {
        points: [[0, 0.12], [0.17, 0], [0.33, 0.06], [0.48, 0.14], [0.5, 0.42], [0.83, 0.48], [0.87, 0.16]],
        edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]]
    },
    cassiopeia: {
        points: [[0, 0.2], [0.24, 0.85], [0.5, 0.38], [0.74, 0.95], [1, 0.12]],
        edges: [[0, 1], [1, 2], [2, 3], [3, 4]]
    },
    orion: {
        points: [[0.18, 0], [0.82, 0.06], [0.38, 0.46], [0.5, 0.5], [0.62, 0.54], [0.24, 1], [0.86, 0.94]],
        edges: [[0, 1], [0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6]]
    },
    cygnus: {
        points: [[0.5, 0], [0.5, 0.36], [0.5, 0.68], [0.5, 1], [0.08, 0.44], [0.92, 0.28]],
        edges: [[0, 1], [1, 2], [2, 3], [4, 1], [1, 5]]
    },
    crown: {
        points: [[0, 0.3], [0.12, 0.72], [0.32, 0.96], [0.55, 1], [0.76, 0.84], [0.92, 0.55], [1, 0.18]],
        edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]]
    },
    scorpius: {
        points: [[0.05, 0], [0, 0.22], [0.12, 0.36], [0.3, 0.42], [0.45, 0.55], [0.55, 0.75], [0.7, 0.92], [0.9, 0.95], [1, 0.78]],
        edges: [[0, 2], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8]]
    }
};

const DIFFICULTY = {
    easy: { decoys: 12, scale: [0.55, 0.65], rotate: false },
    medium: { decoys: 24, scale: [0.42, 0.55], rotate: false },
    hard: { decoys: 38, scale: [0.35, 0.5], rotate: true }
};

const rand = (a, b) => a + Math.random() * (b - a);
const edgeKey = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);

export class StarMapPuzzle extends BasePuzzleLock {
    static get APP_ID() { return "star-map"; }

    get unlockSound() {
        return "modules/enigma-box/sounds/typebell.ogg";
    }

    static get defaultOptions() {
        return foundry.utils.mergeObject(super.defaultOptions, { width: SKY_W + 60 });
    }

    static get formConfiguration() {
        return {
            inputs: [
                {
                    name: "constellation", label: "ENIGMA.StarMapPuzzle.Constellation", type: "select", value: "dipper",
                    options: [
                        { value: "dipper", label: "ENIGMA.StarMapPuzzle.Dipper" },
                        { value: "cassiopeia", label: "ENIGMA.StarMapPuzzle.Cassiopeia" },
                        { value: "orion", label: "ENIGMA.StarMapPuzzle.Orion" },
                        { value: "cygnus", label: "ENIGMA.StarMapPuzzle.Cygnus" },
                        { value: "crown", label: "ENIGMA.StarMapPuzzle.Crown" },
                        { value: "scorpius", label: "ENIGMA.StarMapPuzzle.Scorpius" },
                        { value: "custom", label: "ENIGMA.StarMapPuzzle.Custom" }
                    ]
                },
                { name: "customStars", label: "ENIGMA.StarMapPuzzle.CustomStars", type: "textarea", rows: 4, value: "", hint: "ENIGMA.StarMapPuzzle.CustomHint", showIf: { field: "constellation", equals: "custom" } },
                {
                    name: "difficulty", label: "ENIGMA.StarMapPuzzle.Difficulty", type: "select", value: "medium",
                    options: [
                        { value: "easy", label: "ENIGMA.StarMapPuzzle.Easy" },
                        { value: "medium", label: "ENIGMA.StarMapPuzzle.Medium" },
                        { value: "hard", label: "ENIGMA.StarMapPuzzle.Hard" }
                    ]
                },
                { name: "showSketch", label: "ENIGMA.StarMapPuzzle.ShowSketch", type: "checkbox", value: true },
                { name: "sketchName", label: "ENIGMA.StarMapPuzzle.SketchName", type: "text", value: "", showIf: { flag: "showSketch" } },
                { name: "bgImg", label: "ENIGMA.StarMapPuzzle.BgImg", type: "filepicker", value: "", look: true }
            ]
        };
    }

    /**
     * Своё созвездие. Строки вида «x y» (координаты на сетке 0–10), затем строка со связями: «1-2, 2-3, 3-1».
     * Номера звёзд — по порядку строк, с единицы.
     */
    static parseCustom(raw) {
        const points = [];
        const edges = [];
        String(raw || "").split("\n").map(s => s.trim()).filter(Boolean).forEach(line => {
            const pair = line.match(/^(-?\d+(?:[.,]\d+)?)\s*[ ;,]\s*(-?\d+(?:[.,]\d+)?)$/);
            if (pair && !line.includes("-", 1)) {
                points.push([Number(pair[1].replace(",", ".")), Number(pair[2].replace(",", "."))]);
                return;
            }
            for (const m of line.matchAll(/(\d+)\s*[-–—]\s*(\d+)/g)) edges.push([Number(m[1]) - 1, Number(m[2]) - 1]);
        });
        if (points.length < 2) return null;
        const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
        const minX = Math.min(...xs), minY = Math.min(...ys);
        const span = Math.max(Math.max(...xs) - minX, Math.max(...ys) - minY) || 1;
        const norm = points.map(([x, y]) => [(x - minX) / span, (y - minY) / span]);
        const valid = edges.filter(([a, b]) => a >= 0 && b >= 0 && a < norm.length && b < norm.length && a !== b);
        return valid.length ? { points: norm, edges: valid } : null;
    }

    _shape() {
        const key = String(this.config.constellation || "dipper");
        if (key === "custom") return StarMapPuzzle.parseCustom(this.config.customStars) || PRESETS.dipper;
        return PRESETS[key] || PRESETS.dipper;
    }

    _difficulty() {
        const key = String(this.config.difficulty || "medium");
        return DIFFICULTY[key] ? key : "medium";
    }

    /** Ставим созвездие в случайное место неба (с масштабом и, на сложном, поворотом) и рассыпаем ложные звёзды. */
    static generate(shape, diffKey) {
        const d = DIFFICULTY[diffKey];
        const size = Math.min(SKY_W, SKY_H) * rand(d.scale[0], d.scale[1]) * 1.4;
        const angle = d.rotate ? rand(-0.6, 0.6) : 0;
        const cx = 0.5, cy = 0.5;
        let pts = shape.points.map(([x, y]) => {
            const dx = x - cx, dy = y - cy;
            return [dx * Math.cos(angle) - dy * Math.sin(angle), dx * Math.sin(angle) + dy * Math.cos(angle)].map(v => v * size);
        });
        const minX = Math.min(...pts.map(p => p[0])), maxX = Math.max(...pts.map(p => p[0]));
        const minY = Math.min(...pts.map(p => p[1])), maxY = Math.max(...pts.map(p => p[1]));
        const ox = rand(MARGIN - minX, Math.max(MARGIN - minX, SKY_W - MARGIN - maxX));
        const oy = rand(MARGIN - minY, Math.max(MARGIN - minY, SKY_H - MARGIN - maxY));
        pts = pts.map(([x, y]) => [Math.round(x + ox), Math.round(y + oy)]);

        const stars = pts.map(([x, y]) => ({ x, y, r: rand(2.6, 3.8), b: rand(0.8, 1) }));
        const far = (x, y) => stars.every(s => Math.hypot(s.x - x, s.y - y) >= MIN_GAP);
        for (let i = 0, tries = 0; i < d.decoys && tries < 2000; tries++) {
            const x = Math.round(rand(MARGIN, SKY_W - MARGIN)), y = Math.round(rand(MARGIN, SKY_H - MARGIN));
            if (!far(x, y)) continue;
            stars.push({ x, y, r: rand(1.4, 3.6), b: rand(0.45, 1) });
            i++;
        }
        // Перемешиваем порядок, чтобы номера звёзд ничего не подсказывали.
        const order = stars.map((_, i) => i).sort(() => Math.random() - 0.5);
        const newIndex = new Map(order.map((oldI, newI) => [oldI, newI]));
        const shuffled = order.map(i => stars[i]);
        const target = shape.edges.map(([a, b]) => edgeKey(newIndex.get(a), newIndex.get(b)));
        return { stars: shuffled, target, lines: [], selected: null };
    }

    static isSolved(sky) {
        const drawn = new Set(sky.lines);
        return sky.target.length === drawn.size && sky.target.every(k => drawn.has(k));
    }

    async getData() {
        const data = await super.getData();
        const shape = this._shape();
        const diff = this._difficulty();
        const sig = [diff, JSON.stringify(shape.points), JSON.stringify(shape.edges)].join("|");
        const state = await this.ensureState("sky", sig, () => StarMapPuzzle.generate(shape, diff));
        const sky = state.sky;

        data.description = this.config.description || "";
        data.w = SKY_W;
        data.h = SKY_H;
        data.bgImg = this.normalizeAssetPath(String(this.config.bgImg || "").trim());
        data.stars = sky.stars.map((s, i) => ({ ...s, index: i, selected: sky.selected === i, glow: (s.r * 3).toFixed(1) }));
        data.lines = sky.lines.map(k => {
            const [a, b] = k.split("-").map(Number);
            return { key: k, x1: sky.stars[a].x, y1: sky.stars[a].y, x2: sky.stars[b].x, y2: sky.stars[b].y };
        });
        data.solved = StarMapPuzzle.isSolved(sky);

        // Набросок из «книги»: созвездие без поворота, в маленькой рамке.
        const showSketch = this.config.showSketch === undefined ? true : BasePuzzleLock.toBool(this.config.showSketch);
        if (showSketch) {
            const S = 110, P = 12;
            const pt = ([x, y]) => [P + x * (S - 2 * P), P + y * (S - 2 * P)];
            data.sketch = {
                size: S,
                name: String(this.config.sketchName || "").trim(),
                stars: shape.points.map(p => { const [x, y] = pt(p); return { x, y }; }),
                lines: shape.edges.map(([a, b]) => { const [x1, y1] = pt(shape.points[a]); const [x2, y2] = pt(shape.points[b]); return { x1, y1, x2, y2 }; })
            };
        }
        data.t = { clear: enigmaLocalize("ENIGMA.StarMapPuzzle.Clear"), hint: enigmaLocalize("ENIGMA.StarMapPuzzle.Hint") };
        return data;
    }

    async _update(mutator) {
        if (this._unlocking) return;
        const state = this.getPuzzleState();
        if (!state.sky) return;
        if (mutator(state.sky) === false) return;
        await this.savePuzzleState(state);
        this.render(false);
        if (StarMapPuzzle.isSolved(state.sky)) {
            this._unlocking = true;
            setTimeout(async () => { this._unlocking = false; await this.onUnlock(); }, 1200);
        }
    }

    activateListeners(html) {
        super.activateListeners(html);
        const root = html[0] ?? html;

        // Клик по звезде: первая — выделить, вторая — провести (или стереть) линию между ними.
        root.querySelectorAll(".star-hit").forEach(el => {
            el.addEventListener("click", (ev) => {
                ev.preventDefault();
                const i = Number(el.dataset.index);
                this._update(sky => {
                    if (sky.selected === null || sky.selected === undefined) {
                        sky.selected = i;
                        this.playSound("modules/enigma-box/sounds/typeletter.wav", 0.35);
                        return;
                    }
                    if (sky.selected === i) { sky.selected = null; return; }
                    const key = edgeKey(sky.selected, i);
                    if (sky.lines.includes(key)) {
                        sky.lines = sky.lines.filter(k => k !== key);
                        this.playSound("modules/enigma-box/sounds/papernoise_quite02.ogg", 0.4);
                    } else {
                        sky.lines.push(key);
                        this.playSound("modules/enigma-box/sounds/typebell.ogg", 0.3);
                    }
                    // Удобно вести линию дальше: выделение переходит на вторую звезду.
                    sky.selected = i;
                });
            });
            el.addEventListener("contextmenu", (ev) => {
                ev.preventDefault();
                this._update(sky => { sky.selected = null; });
            });
        });

        // Клик по линии стирает её.
        root.querySelectorAll(".star-line-hit").forEach(el => {
            el.addEventListener("click", (ev) => {
                ev.preventDefault();
                const key = el.dataset.key;
                this._update(sky => {
                    sky.lines = sky.lines.filter(k => k !== key);
                    this.playSound("modules/enigma-box/sounds/papernoise_quite02.ogg", 0.4);
                });
            });
        });

        root.querySelector(".star-clear")?.addEventListener("click", (ev) => {
            ev.preventDefault();
            this._update(sky => {
                if (!sky.lines.length && sky.selected === null) return false;
                sky.lines = [];
                sky.selected = null;
            });
        });
    }
}

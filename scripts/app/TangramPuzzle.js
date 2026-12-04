import { BasePuzzleLock } from "./BasePuzzleLock.js";
import { enigmaLocalize } from "../main.js";

const MODULE_ID = "enigma-box";
const UNIT = 32;                 // пикселей в единице
const AREA_W = 22, AREA_H = 11;  // игровой стол в единицах: слева силуэт, справа запас деталей
const MAGNET = 0.35;             // вершина притягивается к ближайшей вершине (соседней детали или силуэта)
const COVER = 0.96;              // какая доля силуэта должна быть закрыта
const SPILL = 0.04;              // допустимая доля деталей за пределами силуэта

// Семь деталей классического танграма в собранном квадрате 4×4.
const PIECES = [
    { id: "L1", kind: "L", pts: [[0, 0], [4, 0], [2, 2]], color: "#b5793a" },
    { id: "L2", kind: "L", pts: [[0, 0], [2, 2], [0, 4]], color: "#a0662c" },
    { id: "M", kind: "M", pts: [[4, 2], [4, 4], [2, 4]], color: "#c58c4a" },
    { id: "Q", kind: "Q", pts: [[2, 2], [3, 1], [4, 2], [3, 3]], color: "#8c5a2b" },
    { id: "S1", kind: "S", pts: [[3, 1], [4, 0], [4, 2]], color: "#d4a061" },
    { id: "S2", kind: "S", pts: [[2, 2], [3, 3], [1, 3]], color: "#cf9752" },
    { id: "P", kind: "P", pts: [[0, 4], [1, 3], [3, 3], [2, 4]], color: "#99602a" }
];
const centroid = (pts) => [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length];
PIECES.forEach(p => {
    p.c = centroid(p.pts);
    p.local = p.pts.map(([x, y]) => [x - p.c[0], y - p.c[1]]);   // вершины относительно центра детали
});

// Готовые фигуры: где стоит каждая деталь (центр, поворот в градусах, отражение).
// Квадрат — сами детали на своих местах.
const PRESETS = {
    square: PIECES.map(p => ({ id: p.id, x: p.c[0], y: p.c[1], rot: 0, flip: false }))
};

export class TangramPuzzle extends BasePuzzleLock {
    static get APP_ID() { return "tangram"; }

    get unlockSound() {
        return "modules/enigma-box/sounds/unlock02.ogg";
    }

    static get defaultOptions() {
        return foundry.utils.mergeObject(super.defaultOptions, { width: AREA_W * UNIT + 50 });
    }

    static get formConfiguration() {
        return {
            inputs: [
                {
                    name: "figure", label: "ENIGMA.TangramPuzzle.Figure", type: "select", value: "square",
                    options: [
                        { value: "square", label: "ENIGMA.TangramPuzzle.Square" },
                        { value: "custom", label: "ENIGMA.TangramPuzzle.Custom" }
                    ],
                    hint: "ENIGMA.TangramPuzzle.FigureHint"
                },
                { name: "figureName", label: "ENIGMA.TangramPuzzle.FigureName", type: "text", value: "" },
                { name: "showOutline", label: "ENIGMA.TangramPuzzle.ShowOutline", type: "checkbox", value: false }
            ]
        };
    }

    // ---------- Геометрия ----------

    static vertices(piece, pl) {
        const base = PIECES.find(p => p.id === piece);
        const a = (pl.rot || 0) * Math.PI / 180;
        const cos = Math.cos(a), sin = Math.sin(a);
        return base.local.map(([x, y]) => {
            const fx = pl.flip ? -x : x;
            return [pl.x + fx * cos - y * sin, pl.y + fx * sin + y * cos];
        });
    }

    static inside([x, y], poly) {
        let inside = false;
        for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
            const [xi, yi] = poly[i], [xj, yj] = poly[j];
            if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
        }
        return inside;
    }

    /**
     * Решено, если детали закрывают силуэт почти целиком, почти не вылезают за него и не лежат друг на друге.
     * Проверяем по сетке точек — так засчитывается ЛЮБОЙ способ сложить фигуру, а не одна «правильная» раскладка.
     */
    static covered(target, pieces) {
        const sil = target.map(t => TangramPuzzle.vertices(t.id, t));
        const pcs = pieces.map(p => TangramPuzzle.vertices(p.id, p));
        const all = sil.flat().concat(pcs.flat());
        const minX = Math.min(...all.map(p => p[0])), maxX = Math.max(...all.map(p => p[0]));
        const minY = Math.min(...all.map(p => p[1])), maxY = Math.max(...all.map(p => p[1]));
        const step = 0.1;
        let silN = 0, silCovered = 0, pieceN = 0, outside = 0, overlap = 0;
        for (let x = minX + step / 2; x < maxX; x += step) {
            for (let y = minY + step / 2; y < maxY; y += step) {
                const inSil = sil.some(poly => TangramPuzzle.inside([x, y], poly));
                const hits = pcs.reduce((n, poly) => n + (TangramPuzzle.inside([x, y], poly) ? 1 : 0), 0);
                if (inSil) { silN++; if (hits) silCovered++; }
                if (hits) { pieceN++; if (!inSil) outside++; if (hits > 1) overlap++; }
            }
        }
        if (!silN || !pieceN) return false;
        return silCovered / silN >= COVER && outside / pieceN <= SPILL && overlap / pieceN <= SPILL;
    }

    /** Фигура-цель: готовая или записанная ГМом. Сдвигаем её в центр левой части стола. */
    _target() {
        const cfg = this.config;
        let places = PRESETS.square;
        if (cfg.figure === "custom" && Array.isArray(cfg.tangramFigure) && cfg.tangramFigure.length === PIECES.length) places = cfg.tangramFigure;
        const all = places.flatMap(pl => TangramPuzzle.vertices(pl.id, pl));
        const minX = Math.min(...all.map(p => p[0])), maxX = Math.max(...all.map(p => p[0]));
        const minY = Math.min(...all.map(p => p[1])), maxY = Math.max(...all.map(p => p[1]));
        const dx = 5 - (minX + maxX) / 2, dy = AREA_H / 2 - (minY + maxY) / 2;
        return places.map(pl => ({ ...pl, x: pl.x + dx, y: pl.y + dy }));
    }

    static scatter() {
        // Запас — справа, по слотам 2 ряда × 4.
        const slots = [];
        for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) slots.push([12.2 + c * 2.6, 2.8 + r * 5]);
        slots.sort(() => Math.random() - 0.5);
        return PIECES.map((p, i) => ({ id: p.id, x: slots[i][0], y: slots[i][1], rot: 45 * Math.floor(Math.random() * 8), flip: false }));
    }

    async getData() {
        const data = await super.getData();
        const target = this._target();
        const sig = target.map(t => `${t.id}:${t.x.toFixed(2)},${t.y.toFixed(2)},${t.rot},${t.flip ? 1 : 0}`).join("|");
        const state = await this.ensureState("tangram", sig, () => ({ pieces: TangramPuzzle.scatter() }));
        const st = state.tangram;
        const pts = (v) => v.map(([x, y]) => `${(x * UNIT).toFixed(1)},${(y * UNIT).toFixed(1)}`).join(" ");

        data.description = this.config.description || "";
        data.w = AREA_W * UNIT;
        data.h = AREA_H * UNIT;
        data.divider = 10.5 * UNIT;
        data.silhouette = target.map(t => ({ points: pts(TangramPuzzle.vertices(t.id, t)) }));
        data.showOutline = BasePuzzleLock.toBool(this.config.showOutline);
        data.solved = !this._recording && TangramPuzzle.covered(target, st.pieces);
        data.pieces = st.pieces.map(pl => {
            const base = PIECES.find(p => p.id === pl.id);
            return { id: pl.id, color: base.color, points: pts(TangramPuzzle.vertices(pl.id, pl)) };
        });
        data.figureName = String(this.config.figureName || "").trim();
        data.isGM = game.user.isGM;
        data.recording = game.user.isGM && this._recording;
        data.t = {
            hint: enigmaLocalize("ENIGMA.TangramPuzzle.Hint"),
            record: enigmaLocalize("ENIGMA.TangramPuzzle.Record"),
            saveFigure: enigmaLocalize("ENIGMA.TangramPuzzle.SaveFigure"),
            recordHint: enigmaLocalize("ENIGMA.TangramPuzzle.RecordHint"),
            reset: enigmaLocalize("ENIGMA.TangramPuzzle.Reset")
        };
        return data;
    }

    /**
     * Магнит: вершина детали притягивается к ближайшей вершине соседней детали или углу силуэта.
     * Это помогает ровно сложить фигуру, но ничего не подсказывает и ничего не фиксирует.
     */
    _magnet(st, pl) {
        const mine = TangramPuzzle.vertices(pl.id, pl);
        const anchors = st.pieces.filter(o => o !== pl).flatMap(o => TangramPuzzle.vertices(o.id, o));
        if (!this._recording) anchors.push(...this._outlineCorners());
        let best = null;
        {
            for (const [u, v] of anchors) {
                for (const [x, y] of mine) {
                    const d = Math.hypot(u - x, v - y);
                    if (d < MAGNET && (!best || d < best.d)) best = { d, dx: u - x, dy: v - y };
                }
            }
        }
        if (best) { pl.x += best.dx; pl.y += best.dy; }
    }

    /** Доля площади детали, которая лежит на других деталях (по сетке точек внутри детали). */
    static overlapShare(st, pl) {
        const mine = TangramPuzzle.vertices(pl.id, pl);
        const others = st.pieces.filter(o => o.id !== pl.id).map(o => TangramPuzzle.vertices(o.id, o));
        const xs = mine.map(p => p[0]), ys = mine.map(p => p[1]);
        const step = 0.08;
        let n = 0, hit = 0;
        for (let x = Math.min(...xs) + step / 2; x < Math.max(...xs); x += step) {
            for (let y = Math.min(...ys) + step / 2; y < Math.max(...ys); y += step) {
                if (!TangramPuzzle.inside([x, y], mine)) continue;
                n++;
                if (others.some(poly => TangramPuzzle.inside([x, y], poly))) hit++;
            }
        }
        return n ? hit / n : 0;
    }

    /** Детали нельзя класть друг на друга: если после хода деталь налезает на другую — ход отменяется. */
    static blocked(st, pl) {
        return TangramPuzzle.overlapShare(st, pl) > 0.015;
    }

    /** Углы силуэта по внешнему контуру (внутренние стыки деталей не выдаём — это была бы подсказка). */
    _outlineCorners() {
        const polys = this._target().map(t => TangramPuzzle.vertices(t.id, t));
        const pts = polys.flat();
        const outer = pts.filter(([x, y]) => {
            for (let k = 0; k < 8; k++) {
                const a = (k / 8) * Math.PI * 2;
                const q = [x + Math.cos(a) * 0.15, y + Math.sin(a) * 0.15];
                if (!polys.some(poly => TangramPuzzle.inside(q, poly))) return true;
            }
            return false;
        });
        return outer;
    }

    async _commit(state) {
        await this.savePuzzleState(state);
        this.render(false);
        if (!this._recording && TangramPuzzle.covered(this._target(), state.tangram.pieces)) {
            this._unlocking = true;
            setTimeout(async () => { this._unlocking = false; await this.onUnlock(); }, 900);
        }
    }

    activateListeners(html) {
        super.activateListeners(html);
        const root = html[0] ?? html;
        const svg = root.querySelector(".tangram-svg");
        if (!svg) return;

        root.querySelectorAll(".tangram-piece").forEach(el => {
            const id = el.dataset.id;

            el.addEventListener("pointerdown", (ev) => {
                if (ev.button !== 0 || this._unlocking) return;
                ev.preventDefault();
                el.parentNode.appendChild(el);   // наверх (до захвата указателя — иначе захват сбрасывается)
                el.setPointerCapture(ev.pointerId);
                const scale = svg.getBoundingClientRect().width / (AREA_W * UNIT);
                const sx = ev.clientX, sy = ev.clientY;
                const move = (e) => { el.setAttribute("transform", `translate(${(e.clientX - sx) / scale} ${(e.clientY - sy) / scale})`); };
                const up = async (e) => {
                    el.removeEventListener("pointermove", move);
                    el.removeEventListener("pointerup", up);
                    if (Math.hypot(e.clientX - sx, e.clientY - sy) < 3) { el.removeAttribute("transform"); return; }
                    const state = this.getPuzzleState();
                    const pl = state.tangram?.pieces.find(p => p.id === id);
                    if (!pl) return;
                    const before = { x: pl.x, y: pl.y };
                    pl.x = Math.max(0.5, Math.min(AREA_W - 0.5, pl.x + (e.clientX - sx) / scale / UNIT));
                    pl.y = Math.max(0.5, Math.min(AREA_H - 0.5, pl.y + (e.clientY - sy) / scale / UNIT));
                    this._magnet(state.tangram, pl);
                    if (TangramPuzzle.blocked(state.tangram, pl)) {
                        // Налезает на другую деталь — возвращаем на прежнее место.
                        Object.assign(pl, before);
                        el.removeAttribute("transform");
                        el.classList.add("bump");
                        setTimeout(() => el.classList.remove("bump"), 400);
                        return;
                    }
                    this.playSound("modules/enigma-box/sounds/tileputdown.ogg", 0.35);
                    await this._commit(state);
                };
                el.addEventListener("pointermove", move);
                el.addEventListener("pointerup", up);
            });

            // Правый клик — повернуть на 45°, Shift + правый клик — перевернуть (нужно параллелограмму).
            el.addEventListener("contextmenu", async (ev) => {
                ev.preventDefault();
                if (this._unlocking) return;
                const state = this.getPuzzleState();
                const pl = state.tangram?.pieces.find(p => p.id === id);
                if (!pl) return;
                const before = { x: pl.x, y: pl.y, rot: pl.rot, flip: pl.flip };
                if (ev.shiftKey) pl.flip = !pl.flip;
                else pl.rot = ((pl.rot || 0) + 45) % 360;
                // Поворот — тихо, без звука. Повёрнутая деталь снова притягивается к соседям.
                this._magnet(state.tangram, pl);
                // Если в повёрнутом виде деталь налезает на соседнюю — поворот не делаем.
                if (TangramPuzzle.blocked(state.tangram, pl)) {
                    el.classList.add("bump");
                    setTimeout(() => el.classList.remove("bump"), 400);
                    return;
                }
                await this._commit(state);
            });
        });

        // ГМ: записать свою фигуру — сложить её из деталей и нажать «Сохранить».
        root.querySelector(".tangram-record")?.addEventListener("click", (ev) => {
            ev.preventDefault();
            this._recording = !this._recording;
            this.render(false);
        });
        root.querySelector(".tangram-save")?.addEventListener("click", async (ev) => {
            ev.preventDefault();
            const st = this.getPuzzleState().tangram;
            const config = foundry.utils.deepClone(this.document.getFlag(MODULE_ID, "config") || {});
            config.tangramFigure = st.pieces.map(p => ({ id: p.id, x: p.x, y: p.y, rot: p.rot || 0, flip: !!p.flip }));
            config.figure = "custom";
            delete config.state;
            this._recording = false;
            await this.document.setFlag(MODULE_ID, "config", config);
            ui.notifications.info(enigmaLocalize("ENIGMA.TangramPuzzle.Saved"));
            this.render(false);
        });
        root.querySelector(".tangram-reset")?.addEventListener("click", async (ev) => {
            ev.preventDefault();
            const state = this.getPuzzleState();
            state.tangram = { ...state.tangram, pieces: TangramPuzzle.scatter() };
            await this.savePuzzleState(state);
            this.render(false);
        });
    }
}

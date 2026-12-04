import { BasePuzzleLock } from "./BasePuzzleLock.js";
import { enigmaLocalize } from "../main.js";

// Настройки «характера» разлома для каждого материала.
//  jitter — насколько сдвигаются узлы сетки (доля размера куска): чем больше, тем неправильнее форма;
//  segments — на сколько отрезков бьётся каждый край; noise — насколько эти отрезки виляют.
const MATERIALS = {
    square: { jitter: 0, segments: 1, noise: 0 },
    glass: { jitter: 0.32, segments: 3, noise: 0.18 },  // острые изломы, почти прямые трещины
    stone: { jitter: 0.22, segments: 4, noise: 0.12 },  // мозаика/камень: грубые сколы
    paper: { jitter: 0.18, segments: 14, noise: 0.06 }  // много мелких рваных зубцов
};

const AREA_W = 680;        // ширина игрового стола в пикселях
const BOARD_MAX_W = 380;   // максимальная ширина собранной картинки
const BOARD_MAX_H = 360;
const SNAP_PX = 18;        // насколько близко нужно поднести кусок, чтобы он «прилип»

const rand = (a, b) => a + Math.random() * (b - a);

export class MosaicNotePuzzle extends BasePuzzleLock {
    static get APP_ID() { return "mosaic-note"; }

    static get defaultOptions() {
        return foundry.utils.mergeObject(super.defaultOptions, { width: AREA_W + 50 });
    }

    static get formConfiguration() {
        return {
            inputs: [
                { name: "sourceImg", label: "ENIGMA.MosaicNotePuzzle.SourceImg", type: "filepicker", value: "modules/enigma-box/img/blankmos.jpg" },
                {
                    name: "material", label: "ENIGMA.MosaicNotePuzzle.Material", type: "select", value: "glass",
                    options: [
                        { value: "glass", label: "ENIGMA.MosaicNotePuzzle.Glass" },
                        { value: "stone", label: "ENIGMA.MosaicNotePuzzle.Stone" },
                        { value: "paper", label: "ENIGMA.MosaicNotePuzzle.Paper" },
                        { value: "square", label: "ENIGMA.MosaicNotePuzzle.Square" }
                    ]
                },
                { name: "rows", label: "ENIGMA.MosaicNotePuzzle.Rows", type: "number", value: 3, min: 2, max: 6 },
                { name: "cols", label: "ENIGMA.MosaicNotePuzzle.Cols", type: "number", value: 3, min: 2, max: 6 },
                { name: "allowRotation", label: "ENIGMA.MosaicNotePuzzle.AllowRotation", type: "checkbox", value: false }
            ]
        };
    }

    _settings() {
        const cfg = this.config;
        let material = String(cfg.material || "").trim().toLowerCase();
        // Совместимость со старыми настройками (gridMode / isPaper).
        if (!MATERIALS[material]) {
            if (BasePuzzleLock.toBool(cfg.isPaper)) material = "paper";
            else if (String(cfg.gridMode || "").toLowerCase() === "square") material = "square";
            else material = "glass";
        }
        return {
            material,
            rows: BasePuzzleLock.clampInt(cfg.rows, 2, 6, 3),
            cols: BasePuzzleLock.clampInt(cfg.cols, 2, 6, 3),
            allowRotation: BasePuzzleLock.toBool(cfg.allowRotation),
            sourceImg: this.normalizeAssetPath(String(cfg.sourceImg || "modules/enigma-box/img/blankmos.jpg").trim())
        };
    }

    static async imageSize(src) {
        MosaicNotePuzzle._sizeCache ??= new Map();
        if (MosaicNotePuzzle._sizeCache.has(src)) return MosaicNotePuzzle._sizeCache.get(src);
        const size = await new Promise(resolve => {
            const img = new Image();
            img.onload = () => resolve({ w: img.naturalWidth || 1, h: img.naturalHeight || 1 });
            img.onerror = () => resolve({ w: 1, h: 1 });
            img.src = src;
        });
        MosaicNotePuzzle._sizeCache.set(src, size);
        return size;
    }

    // ---------- Разлом ----------

    /**
     * Узлы сетки сдвигаются случайно, а каждый край между кусками ломается на зубцы.
     * Соседние куски используют ОДИН И ТОТ ЖЕ край (просто в обратном порядке),
     * поэтому осколки сходятся без щелей, как настоящие.
     */
    static shatter(rows, cols, boardW, boardH, matKey) {
        const mat = MATERIALS[matKey];
        const cw = boardW / cols;
        const ch = boardH / rows;

        const nodes = [];
        for (let i = 0; i <= rows; i++) {
            nodes.push([]);
            for (let j = 0; j <= cols; j++) {
                const inner = i > 0 && i < rows && j > 0 && j < cols;
                const onH = (i === 0 || i === rows) && j > 0 && j < cols; // узел на верхней/нижней кромке
                const onV = (j === 0 || j === cols) && i > 0 && i < rows; // узел на боковой кромке
                let x = j * cw;
                let y = i * ch;
                if (inner || onH) x += rand(-1, 1) * mat.jitter * cw;
                if (inner || onV) y += rand(-1, 1) * mat.jitter * ch;
                nodes[i].push([x, y]);
            }
        }

        // Край между двумя узлами: внутренние края виляют, внешняя рамка остаётся ровной.
        const makeEdge = (a, b, isBorder) => {
            const pts = [a];
            if (!isBorder && mat.segments > 1) {
                const dx = b[0] - a[0], dy = b[1] - a[1];
                const len = Math.hypot(dx, dy) || 1;
                const nx = -dy / len, ny = dx / len;
                for (let s = 1; s < mat.segments; s++) {
                    const t = s / mat.segments + rand(-0.3, 0.3) / mat.segments;
                    const off = rand(-1, 1) * mat.noise * len;
                    pts.push([a[0] + dx * t + nx * off, a[1] + dy * t + ny * off]);
                }
            }
            pts.push(b);
            return pts;
        };

        const hEdges = []; // hEdges[i][j]: от узла (i,j) к (i,j+1)
        for (let i = 0; i <= rows; i++) {
            hEdges.push([]);
            for (let j = 0; j < cols; j++) hEdges[i].push(makeEdge(nodes[i][j], nodes[i][j + 1], i === 0 || i === rows));
        }
        const vEdges = []; // vEdges[i][j]: от узла (i,j) к (i+1,j)
        for (let i = 0; i < rows; i++) {
            vEdges.push([]);
            for (let j = 0; j <= cols; j++) vEdges[i].push(makeEdge(nodes[i][j], nodes[i + 1][j], j === 0 || j === cols));
        }

        const pieces = [];
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const top = hEdges[r][c];
                const right = vEdges[r][c + 1];
                const bottom = [...hEdges[r + 1][c]].reverse();
                const left = [...vEdges[r][c]].reverse();
                const poly = [...top, ...right.slice(1), ...bottom.slice(1), ...left.slice(1, -1)];
                const xs = poly.map(p => p[0]), ys = poly.map(p => p[1]);
                const bx = Math.floor(Math.min(...xs)), by = Math.floor(Math.min(...ys));
                const bw = Math.ceil(Math.max(...xs)) - bx, bh = Math.ceil(Math.max(...ys)) - by;
                pieces.push({
                    bx, by, bw, bh,
                    clip: poly.map(([x, y]) => `${(x - bx).toFixed(1)}px ${(y - by).toFixed(1)}px`).join(", ")
                });
            }
        }
        return pieces;
    }

    static layout(settings, size, maxPieceH) {
        const ratio = size.h / size.w;
        let boardW = BOARD_MAX_W;
        let boardH = Math.round(boardW * ratio);
        if (boardH > BOARD_MAX_H) { boardH = BOARD_MAX_H; boardW = Math.round(boardH / ratio); }
        // Сверху и снизу оставляем полосы под осколки, по бокам место и так есть.
        const band = Math.max(60, Math.min(160, Math.round(maxPieceH * 0.75)));
        return { boardW, boardH, boardX: Math.round((AREA_W - boardW) / 2), boardY: band, areaH: boardH + band * 2 };
    }

    static createState(settings, size) {
        // Сначала узнаём размер доски без полос, чтобы разбить картинку.
        const probe = MosaicNotePuzzle.layout(settings, size, 0);
        const shapes = MosaicNotePuzzle.shatter(settings.rows, settings.cols, probe.boardW, probe.boardH, settings.material);
        const L = MosaicNotePuzzle.layout(settings, size, Math.max(...shapes.map(sh => sh.bh)));

        // Раскладываем осколки вокруг доски: из нескольких случайных мест выбираем то,
        // где кусок меньше всего перекрывает доску и уже разложенные куски.
        const overlap = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
        const boardRect = { x: L.boardX, y: L.boardY, w: L.boardW, h: L.boardH };
        const placed = [];
        const order = shapes.map((_, i) => i).sort(() => Math.random() - 0.5);
        const pieces = new Array(shapes.length);
        order.forEach((i, n) => {
            const shape = shapes[i];
            let best = null;
            for (let t = 0; t < 80; t++) {
                const r = { x: Math.round(rand(0, AREA_W - shape.bw)), y: Math.round(rand(0, L.areaH - shape.bh)), w: shape.bw, h: shape.bh };
                const cost = overlap(r, boardRect) * 3 + placed.reduce((acc, o) => acc + overlap(r, o), 0);
                if (!best || cost < best.cost) best = { ...r, cost };
                if (cost === 0) break;
            }
            placed.push(best);
            const turns = settings.allowRotation ? 1 + Math.floor(Math.random() * 3) : 0;
            pieces[i] = { ...shape, homeX: L.boardX + shape.bx, homeY: L.boardY + shape.by, x: best.x, y: best.y, turns, locked: false, z: n + 1 };
        });
        return { ...L, pieces, z: pieces.length + 1, solved: false };
    }

    // ---------- Отрисовка и управление ----------

    async getData() {
        const data = await super.getData();
        const s = this._settings();
        const size = await MosaicNotePuzzle.imageSize(s.sourceImg);
        const sig = [s.material, s.rows, s.cols, s.allowRotation ? 1 : 0, s.sourceImg].join("|");
        const state = await this.ensureState("mosaic", sig, () => MosaicNotePuzzle.createState(s, size));
        const m = state.mosaic;

        data.description = this.config.description || "";
        data.material = s.material;
        data.sourceImg = s.sourceImg;
        data.areaW = AREA_W;
        data.areaH = m.areaH;
        data.board = { x: m.boardX, y: m.boardY, w: m.boardW, h: m.boardH };
        data.pieces = m.pieces.map((p, i) => ({
            ...p,
            index: i,
            deg: p.turns * 90,
            bgX: -p.bx,
            bgY: -p.by,
            boardW: m.boardW,
            boardH: m.boardH
        }));
        data.allowRotation = s.allowRotation;
        return data;
    }

    _playMove(material) {
        const src = material === "paper"
            ? "modules/enigma-box/sounds/papernoise_quite02.ogg"
            : "modules/enigma-box/sounds/tileputdown.ogg";
        this.playSound(src, 0.6);
    }

    /** Кусок прилипает, если он рядом со своим местом и не повёрнут. */
    _trySnap(piece) {
        if (piece.turns % 4 !== 0) return false;
        if (Math.hypot(piece.x - piece.homeX, piece.y - piece.homeY) > SNAP_PX) return false;
        piece.x = piece.homeX;
        piece.y = piece.homeY;
        piece.locked = true;
        piece.z = 0;
        return true;
    }

    async _commit(state, material) {
        const m = state.mosaic;
        const done = m.pieces.every(p => p.locked);
        if (done) m.solved = true;
        await this.savePuzzleState(state);
        this.render(false);
        if (done) {
            this._unlocking = true;
            setTimeout(async () => { this._unlocking = false; await this.onUnlock(); }, 900);
        }
    }

    activateListeners(html) {
        super.activateListeners(html);
        const root = html[0] ?? html;
        const area = root.querySelector(".mosaic-area");
        if (!area) return;
        const material = area.dataset.material;

        root.querySelectorAll(".mosaic-piece:not(.locked)").forEach(el => {
            const idx = Number(el.dataset.index);

            el.addEventListener("contextmenu", async (ev) => {
                ev.preventDefault();
                if (this._unlocking || el.dataset.rotate !== "true") return;
                const state = this.getPuzzleState();
                const piece = state.mosaic?.pieces?.[idx];
                if (!piece || piece.locked) return;
                piece.turns = (piece.turns + 1) % 4;
                piece.z = state.mosaic.z++;
                this._playMove(material);
                if (this._trySnap(piece)) this.playSound("modules/enigma-box/sounds/lock_small01.ogg", 0.6);
                await this._commit(state, material);
            });

            el.addEventListener("pointerdown", (ev) => {
                if (ev.button !== 0 || this._unlocking) return;
                ev.preventDefault();
                el.setPointerCapture(ev.pointerId);
                const startX = ev.clientX, startY = ev.clientY;
                const origX = parseFloat(el.style.left), origY = parseFloat(el.style.top);
                el.classList.add("dragging");
                el.style.zIndex = 999;

                const maxX = area.clientWidth - el.offsetWidth;
                const maxY = area.clientHeight - el.offsetHeight;
                const move = (e) => {
                    const nx = Math.max(0, Math.min(maxX, origX + e.clientX - startX));
                    const ny = Math.max(0, Math.min(maxY, origY + e.clientY - startY));
                    el.style.left = `${nx}px`;
                    el.style.top = `${ny}px`;
                };
                const up = async () => {
                    el.removeEventListener("pointermove", move);
                    el.removeEventListener("pointerup", up);
                    el.removeEventListener("pointercancel", up);
                    el.classList.remove("dragging");

                    const state = this.getPuzzleState();
                    const piece = state.mosaic?.pieces?.[idx];
                    if (!piece || piece.locked) return;
                    piece.x = Math.round(parseFloat(el.style.left));
                    piece.y = Math.round(parseFloat(el.style.top));
                    piece.z = state.mosaic.z++;
                    if (this._trySnap(piece)) this.playSound("modules/enigma-box/sounds/lock_small01.ogg", 0.6);
                    else this._playMove(material);
                    await this._commit(state, material);
                };
                el.addEventListener("pointermove", move);
                el.addEventListener("pointerup", up);
                el.addEventListener("pointercancel", up);
            });
        });
    }
}

import { BasePuzzleLock } from "./BasePuzzleLock.js";
import { enigmaLocalize } from "../main.js";

// Направления: 0 — вверх, 1 — вправо, 2 — вниз, 3 — влево.
const DR = [-1, 0, 1, 0];
const DC = [0, 1, 0, -1];
const OPPOSITE = [2, 3, 0, 1];

// Какие стороны открыты у детали при повороте 0°. Картинки труб нужно рисовать в этой же ориентации.
const BASE_OPENINGS = {
    start: [2],        // источник: выход вниз
    fin: [0],          // приёмник: вход сверху
    straight: [0, 2],  // прямая: вертикально
    corner: [0, 1],    // угол: вверх и вправо
    tee: [0, 1, 2],    // тройник: вверх, вправо, вниз
    cross: [0, 1, 2, 3]
};

// Размер рабочего поля (без колонок старта и финиша) и доля «злых» деталей среди обманок.
const DIFFICULTY = {
    easy: { rows: 3, cols: 3, teeChance: 0.15, crossChance: 0.0 },
    medium: { rows: 4, cols: 4, teeChance: 0.25, crossChance: 0.05 },
    hard: { rows: 5, cols: 6, teeChance: 0.3, crossChance: 0.08 }
};

const randInt = (n) => Math.floor(Math.random() * n);

export class PipePuzzle extends BasePuzzleLock {
    static get APP_ID() { return "pipe-puzzle"; }

    get unlockSound() {
        return "modules/enigma-box/sounds/unlock02.ogg";
    }

    static get defaultOptions() {
        return foundry.utils.mergeObject(super.defaultOptions, { width: 640 });
    }

    static get formConfiguration() {
        return {
            inputs: [
                {
                    name: "difficulty", label: "ENIGMA.PipePuzzle.Difficulty", type: "select", value: "medium",
                    options: [
                        { value: "easy", label: "ENIGMA.PipePuzzle.Easy" },
                        { value: "medium", label: "ENIGMA.PipePuzzle.Medium" },
                        { value: "hard", label: "ENIGMA.PipePuzzle.Hard" }
                    ]
                },
                { name: "pipeSound", label: "ENIGMA.PipePuzzle.Sound", type: "audiopicker", value: "modules/enigma-box/sounds/metal_move01.wav" },
                { name: "backImg", label: "ENIGMA.PipePuzzle.BackImg", type: "filepicker", value: "modules/enigma-box/img/pipeback.jpg", hint: "ENIGMA.PipePuzzle.ImgHint" },
                { name: "startImg", label: "ENIGMA.PipePuzzle.StartImg", type: "filepicker", value: "modules/enigma-box/img/pipestart.jpg" },
                { name: "finImg", label: "ENIGMA.PipePuzzle.FinImg", type: "filepicker", value: "modules/enigma-box/img/pipefin.jpg" },
                { name: "pipe1Img", label: "ENIGMA.PipePuzzle.Pipe1Img", type: "filepicker", value: "modules/enigma-box/img/pipe1.jpg" },
                {
                    name: "pipe1Dir", label: "ENIGMA.PipePuzzle.DrawnAs", type: "select", value: "1",
                    options: [{ value: "0", label: "ENIGMA.PipePuzzle.StraightV" }, { value: "1", label: "ENIGMA.PipePuzzle.StraightH" }]
                },
                { name: "pipe2Img", label: "ENIGMA.PipePuzzle.Pipe2Img", type: "filepicker", value: "modules/enigma-box/img/pipe2.jpg" },
                {
                    name: "pipe2Dir", label: "ENIGMA.PipePuzzle.DrawnAs", type: "select", value: "2",
                    options: [
                        { value: "0", label: "ENIGMA.PipePuzzle.CornerUR" }, { value: "1", label: "ENIGMA.PipePuzzle.CornerRD" },
                        { value: "2", label: "ENIGMA.PipePuzzle.CornerDL" }, { value: "3", label: "ENIGMA.PipePuzzle.CornerLU" }
                    ]
                },
                { name: "pipe3Img", label: "ENIGMA.PipePuzzle.Pipe3Img", type: "filepicker", value: "modules/enigma-box/img/pipe3.jpg" },
                {
                    name: "pipe3Dir", label: "ENIGMA.PipePuzzle.DrawnAs", type: "select", value: "0",
                    options: [
                        { value: "0", label: "ENIGMA.PipePuzzle.TeeNoLeft" }, { value: "1", label: "ENIGMA.PipePuzzle.TeeNoUp" },
                        { value: "2", label: "ENIGMA.PipePuzzle.TeeNoRight" }, { value: "3", label: "ENIGMA.PipePuzzle.TeeNoDown" }
                    ]
                },
                { name: "pipe4Img", label: "ENIGMA.PipePuzzle.Pipe4Img", type: "filepicker", value: "modules/enigma-box/img/pipe4.jpg" }
            ]
        };
    }

    _difficulty() {
        const key = String(this.config.difficulty || "medium").trim().toLowerCase();
        return DIFFICULTY[key] ? key : "medium";
    }

    // ---------- Генерация поля ----------

    /**
     * Сначала строим лабиринт (случайное остовное дерево) по рабочему полю, берём в нём путь
     * от входа слева до выхода справа и ставим на этот путь подходящие трубы.
     * Так решение существует всегда. Остальные клетки — случайные обманки.
     */
    static generate(diffKey) {
        const d = DIFFICULTY[diffKey];
        const h = d.rows;
        const w = d.cols;
        const id = (r, c) => r * w + c;

        // 1. Лабиринт: рандомизированный обход в глубину.
        const links = Array.from({ length: h * w }, () => new Set());
        const seen = new Set([0]);
        const stack = [[0, 0]];
        while (stack.length) {
            const [r, c] = stack[stack.length - 1];
            const dirs = [0, 1, 2, 3].filter(dir => {
                const nr = r + DR[dir], nc = c + DC[dir];
                return nr >= 0 && nr < h && nc >= 0 && nc < w && !seen.has(id(nr, nc));
            });
            if (!dirs.length) { stack.pop(); continue; }
            const dir = dirs[randInt(dirs.length)];
            const nr = r + DR[dir], nc = c + DC[dir];
            links[id(r, c)].add(dir);
            links[id(nr, nc)].add(OPPOSITE[dir]);
            seen.add(id(nr, nc));
            stack.push([nr, nc]);
        }

        // 2. Вход и выход. Стараемся развести их по разным строкам, чтобы путь был длиннее.
        const startRow = randInt(h);
        let finRow = randInt(h);
        if (h > 1 && finRow === startRow) finRow = (startRow + 1 + randInt(h - 1)) % h;

        // 3. Путь по дереву от (startRow, 0) до (finRow, w-1).
        const from = id(startRow, 0);
        const to = id(finRow, w - 1);
        const prev = new Map([[from, null]]);
        const queue = [from];
        while (queue.length) {
            const cur = queue.shift();
            if (cur === to) break;
            const r = Math.floor(cur / w), c = cur % w;
            for (const dir of links[cur]) {
                const nxt = id(r + DR[dir], c + DC[dir]);
                if (!prev.has(nxt)) { prev.set(nxt, cur); queue.push(nxt); }
            }
        }
        const path = [];
        for (let cur = to; cur !== null; cur = prev.get(cur)) path.unshift(cur);

        // 4. Какие стороны нужны каждой клетке пути.
        const need = new Map(path.map(p => [p, new Set()]));
        need.get(from).add(3); // слева приходит вода от источника
        need.get(to).add(1);   // справа уходит в приёмник
        for (let i = 0; i < path.length - 1; i++) {
            const a = path[i], b = path[i + 1];
            const ar = Math.floor(a / w), ac = a % w, br = Math.floor(b / w), bc = b % w;
            const dir = [0, 1, 2, 3].find(x => ar + DR[x] === br && ac + DC[x] === bc);
            need.get(a).add(dir);
            need.get(b).add(OPPOSITE[dir]);
        }

        // 5. Полная сетка: колонка источника + рабочее поле + колонка приёмника.
        const cols = w + 2;
        const cells = [];
        for (let r = 0; r < h; r++) {
            for (let c = 0; c < cols; c++) {
                if (c === 0) {
                    cells.push(r === startRow ? { type: "start", turns: 3, fixed: true } : { type: "empty", turns: 0, fixed: true });
                    continue;
                }
                if (c === cols - 1) {
                    cells.push(r === finRow ? { type: "fin", turns: 3, fixed: true } : { type: "empty", turns: 0, fixed: true });
                    continue;
                }
                const key = id(r, c - 1);
                let type;
                if (need.has(key)) {
                    const dirs = [...need.get(key)];
                    type = (dirs[0] + 2) % 4 === dirs[1] ? "straight" : "corner";
                } else {
                    const roll = Math.random();
                    if (roll < d.crossChance) type = "cross";
                    else if (roll < d.crossChance + d.teeChance) type = "tee";
                    else type = Math.random() < 0.5 ? "straight" : "corner";
                }
                cells.push({ type, turns: randInt(4), fixed: false });
            }
        }

        const grid = { rows: h, cols, cells };
        // 6. Если случайно получилось уже собранное поле — поворачиваем одну деталь пути.
        if (PipePuzzle.flow(grid).solved) {
            const r = Math.floor(path[0] / w), c = path[0] % w + 1;
            grid.cells[r * cols + c].turns += 1;
        }
        return grid;
    }

    static openings(cell) {
        const base = BASE_OPENINGS[cell.type] || [];
        const steps = ((cell.turns % 4) + 4) % 4;
        return base.map(dir => (dir + steps) % 4);
    }

    /** Пускаем воду от источника. Возвращает, какие клетки мокрые и дошла ли вода до приёмника. */
    static flow(grid) {
        const { rows, cols, cells } = grid;
        const startIdx = cells.findIndex(c => c.type === "start");
        const wet = new Set();
        if (startIdx < 0) return { wet, solved: false };
        wet.add(startIdx);
        const queue = [startIdx];
        let solved = false;
        while (queue.length) {
            const idx = queue.shift();
            const cell = cells[idx];
            if (cell.type === "fin") solved = true;
            const r = Math.floor(idx / cols), c = idx % cols;
            for (const dir of PipePuzzle.openings(cell)) {
                const nr = r + DR[dir], nc = c + DC[dir];
                if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
                const nIdx = nr * cols + nc;
                if (wet.has(nIdx)) continue;
                if (PipePuzzle.openings(cells[nIdx]).includes(OPPOSITE[dir])) {
                    wet.add(nIdx);
                    queue.push(nIdx);
                }
            }
        }
        return { wet, solved };
    }

    // ---------- Отрисовка ----------

    /**
     * На сколько четвертей картинка повёрнута относительно «эталонной» детали.
     * Нужна, чтобы картинка поворачивалась вместе с логикой: что видно — то и соединено.
     */
    _imgOffset(type) {
        const key = { straight: "pipe1Dir", corner: "pipe2Dir", tee: "pipe3Dir" }[type];
        if (!key) return 0;
        const defaults = { pipe1Dir: 1, pipe2Dir: 2, pipe3Dir: 0 };
        const raw = this.config[key];
        const n = parseInt(raw === undefined || raw === "" ? defaults[key] : raw, 10);
        return Number.isFinite(n) ? ((n % 4) + 4) % 4 : 0;
    }

    _imgFor(type) {
        const cfg = this.config;
        const map = { start: cfg.startImg, fin: cfg.finImg, straight: cfg.pipe1Img, corner: cfg.pipe2Img, tee: cfg.pipe3Img, cross: cfg.pipe4Img };
        return this.normalizeAssetPath(String(map[type] || "").trim());
    }

    /** Запасной рисунок трубы, если картинка не задана. Рисуется в ориентации 0°. */
    static svgFor(type) {
        const arms = (BASE_OPENINGS[type] || []).map(dir => {
            const rects = [
                '<rect x="36" y="0" width="28" height="50"/>',
                '<rect x="50" y="36" width="50" height="28"/>',
                '<rect x="36" y="50" width="28" height="50"/>',
                '<rect x="0" y="36" width="50" height="28"/>'
            ];
            return rects[dir];
        }).join("");
        let core = '<circle cx="50" cy="50" r="14"/>';
        if (type === "start") core = '<circle cx="50" cy="50" r="30"/><circle class="pipe-inner" cx="50" cy="50" r="14"/>';
        if (type === "fin") core = '<rect x="18" y="18" width="64" height="64" rx="10"/><rect class="pipe-inner" x="32" y="32" width="36" height="36" rx="6"/>';
        return `<svg viewBox="0 0 100 100" class="pipe-svg"><g class="pipe-body">${arms}${core}</g></svg>`;
    }

    async getData() {
        const data = await super.getData();
        const diff = this._difficulty();
        const state = await this.ensureState("pipes", diff, () => PipePuzzle.generate(diff));
        const grid = state.pipes;
        const { wet } = PipePuzzle.flow(grid);

        const cellSize = Math.min(84, Math.floor(560 / grid.cols));
        const backImg = this.normalizeAssetPath(String(this.config.backImg || "").trim());

        data.description = this.config.description || "";
        data.cellSize = cellSize;
        data.cols = grid.cols;
        data.rows = grid.rows;
        data.backImg = backImg;
        data.cells = grid.cells.map((cell, index) => {
            const img = cell.type === "empty" ? "" : this._imgFor(cell.type);
            // Источник и приёмник не крутятся визуально — это вентиль и решётка, а не трубы.
            let deg = cell.turns * 90;
            if (cell.fixed && img) deg = 0;
            else if (img) deg = (cell.turns - this._imgOffset(cell.type)) * 90;
            return {
                index,
                type: cell.type,
                empty: cell.type === "empty",
                rotatable: !cell.fixed,
                deg,
                wet: wet.has(index),
                // Пустые клетки по краям тоже получают фон, чтобы поле было ровным прямоугольником.
                bg: (cell.type === "start" || cell.type === "fin") ? "" : backImg,
                img,
                svg: !img && cell.type !== "empty" ? PipePuzzle.svgFor(cell.type) : ""
            };
        });
        return data;
    }

    activateListeners(html) {
        super.activateListeners(html);
        const root = html[0] ?? html;
        root.querySelectorAll(".pipe-cell.rotatable").forEach(el => {
            el.addEventListener("click", async (ev) => {
                ev.preventDefault();
                if (this._unlocking) return;
                const idx = Number(el.dataset.index);
                const state = this.getPuzzleState();
                const cell = state.pipes?.cells?.[idx];
                if (!cell || cell.fixed) return;

                cell.turns += 1;
                this.playSound(this.config.pipeSound || "modules/enigma-box/sounds/metal_move01.wav", 0.6);
                await this.savePuzzleState(state);
                this.render(false);

                if (PipePuzzle.flow(state.pipes).solved) {
                    // Даём увидеть, как вода дошла до конца, и только потом открываем.
                    this._unlocking = true;
                    setTimeout(async () => {
                        this._unlocking = false;
                        await this.onUnlock();
                    }, 700);
                }
            });
        });
    }
}

import { BasePuzzleLock } from "./BasePuzzleLock.js";
import { enigmaLocalize } from "../main.js";

// Направления: 0 — вверх, 1 — вправо, 2 — вниз, 3 — влево.
const DR = [-1, 0, 1, 0];
const DC = [0, 1, 0, -1];
const OPPOSITE = [2, 3, 0, 1];

// Открытые стороны детали при повороте 0°.
const BASE_OPENINGS = {
    start: [2],        // вентиль: выход вниз
    fin: [0],          // слив: вход сверху
    cap: [0],          // заглушка: один вход
    straight: [0, 2],
    corner: [0, 1],
    tee: [0, 1, 2],
    cross: [0, 1, 2, 3]
};

/**
 * Уровни сложности. cols × rows — всё поле (вентиль в левом столбце, слив в правом);
 * branches — сколько ответвлений с заглушками нужно провести вместе с основной трубой;
 * decoys — из чего набираются лишние детали.
 */
const DIFFICULTY = {
    easy: { cols: 4, rows: 3, branches: 0, decoys: ["straight", "corner", "corner", "straight"] },
    medium: { cols: 5, rows: 4, branches: 1, decoys: ["straight", "corner", "corner", "tee", "cap"] },
    hard: { cols: 6, rows: 5, branches: 3, decoys: ["straight", "corner", "corner", "tee", "tee", "cap"] }
};

const randInt = (n) => Math.floor(Math.random() * n);
const pick = (arr) => arr[randInt(arr.length)];

export class PipePuzzle extends BasePuzzleLock {
    static get APP_ID() { return "pipe-puzzle"; }

    get unlockSound() {
        return "modules/enigma-box/sounds/unlock02.ogg";
    }

    static get defaultOptions() {
        return foundry.utils.mergeObject(super.defaultOptions, { width: 600 });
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
                { name: "pipeSound", label: "ENIGMA.PipePuzzle.Sound", type: "audiopicker", value: "modules/enigma-box/sounds/metal_move01.wav", look: true }
            ]
        };
    }

    _difficulty() {
        const key = String(this.config.difficulty || "medium").trim().toLowerCase();
        return DIFFICULTY[key] ? key : "medium";
    }

    // ---------- Генерация ----------

    static openingsOf(type, turns) {
        const base = BASE_OPENINGS[type] || [];
        const steps = ((turns % 4) + 4) % 4;
        return base.map(dir => (dir + steps) % 4);
    }

    /** Подбираем деталь и поворот под нужный набор выходов. */
    static pieceFor(dirs, endType = "cap") {
        const want = [...dirs].sort().join(",");
        const types = dirs.length === 1 ? [endType]
            : dirs.length === 2 ? ["straight", "corner"]
                : dirs.length === 3 ? ["tee"] : ["cross"];
        for (const type of types) {
            for (let t = 0; t < 4; t++) {
                if (PipePuzzle.openingsOf(type, t).sort().join(",") === want) return { type, turns: t };
            }
        }
        return { type: "cross", turns: 0 };
    }

    /**
     * 1. Строим случайный лабиринт по всему полю (остовное дерево).
     * 2. Берём в нём путь от вентиля (левый столбец) до слива (правый столбец).
     * 3. Добавляем ответвления: из клетки пути уходим по дереву на 1–3 клетки, в конце — заглушка.
     * 4. Каждой клетке этой «сети» ставим деталь ровно под её соединения — это гарантированное решение без утечек.
     * 5. Остальные клетки — обманки. Потом всё, кроме вентиля и слива, случайно поворачиваем.
     */
    static generate(diffKey) {
        const d = DIFFICULTY[diffKey];
        const W = d.cols, H = d.rows;
        const id = (r, c) => r * W + c;
        const rc = (i) => [Math.floor(i / W), i % W];
        const dirBetween = (a, b) => {
            const [ar, ac] = rc(a), [br, bc] = rc(b);
            return [0, 1, 2, 3].find(x => ar + DR[x] === br && ac + DC[x] === bc);
        };

        // 1. Лабиринт
        const links = Array.from({ length: W * H }, () => new Set());
        const seen = new Set([0]);
        const stack = [0];
        while (stack.length) {
            const cur = stack[stack.length - 1];
            const [r, c] = rc(cur);
            const options = [0, 1, 2, 3]
                .map(dir => [r + DR[dir], c + DC[dir]])
                .filter(([nr, nc]) => nr >= 0 && nr < H && nc >= 0 && nc < W && !seen.has(id(nr, nc)));
            if (!options.length) { stack.pop(); continue; }
            const [nr, nc] = pick(options);
            const nxt = id(nr, nc);
            links[cur].add(nxt);
            links[nxt].add(cur);
            seen.add(nxt);
            stack.push(nxt);
        }

        // 2. Вентиль и слив, путь между ними
        const start = id(randInt(H), 0);
        let fin = id(randInt(H), W - 1);
        const prev = new Map([[start, null]]);
        const queue = [start];
        while (queue.length) {
            const cur = queue.shift();
            if (cur === fin) break;
            for (const n of links[cur]) if (!prev.has(n)) { prev.set(n, cur); queue.push(n); }
        }
        const path = [];
        for (let cur = fin; cur !== null; cur = prev.get(cur)) path.unshift(cur);

        // Сеть: клетка → набор соседей в сети
        const net = new Map();
        const connect = (a, b) => {
            if (!net.has(a)) net.set(a, new Set());
            if (!net.has(b)) net.set(b, new Set());
            net.get(a).add(b);
            net.get(b).add(a);
        };
        for (let i = 0; i < path.length - 1; i++) connect(path[i], path[i + 1]);

        // 3. Ответвления (вентиль и слив остаются концами — к ним не цепляемся)
        let made = 0;
        for (let attempt = 0; made < d.branches && attempt < 40; attempt++) {
            const inner = [...net.keys()].filter(c => c !== start && c !== fin);
            if (!inner.length) break;
            let cur = pick(inner);
            const length = 1 + randInt(3);
            let grown = 0;
            for (let step = 0; step < length; step++) {
                const free = [...links[cur]].filter(n => !net.has(n));
                if (!free.length) break;
                const nxt = pick(free);
                connect(cur, nxt);
                cur = nxt;
                grown++;
            }
            if (grown) made++;
        }

        // 4–5. Детали
        const cells = [];
        for (let i = 0; i < W * H; i++) {
            if (net.has(i)) {
                const dirs = [...net.get(i)].map(n => dirBetween(i, n));
                const endType = i === start ? "start" : i === fin ? "fin" : "cap";
                const piece = PipePuzzle.pieceFor(dirs, endType);
                const fixed = i === start || i === fin;
                cells.push({ type: piece.type, turns: fixed ? piece.turns : randInt(4), fixed });
            } else {
                cells.push({ type: pick(d.decoys), turns: randInt(4), fixed: false });
            }
        }

        const grid = { rows: H, cols: W, cells };
        // Если вдруг поле уже собрано — крутим первую трубу после вентиля.
        if (PipePuzzle.flow(grid).solved) {
            const first = path[1];
            if (first !== undefined && !cells[first].fixed) cells[first].turns += 1;
        }
        return grid;
    }

    /**
     * Пускаем воду от вентиля. Утечка — любой выход мокрой трубы, который смотрит за край
     * поля или в деталь, не открытую навстречу. Решено: вода дошла до слива и нигде не льётся.
     */
    static flow(grid) {
        const { rows, cols, cells } = grid;
        const startIdx = cells.findIndex(c => c.type === "start");
        const wet = new Set();
        const leaks = new Map();   // клетка → направления утечек
        if (startIdx < 0) return { wet, leaks, solved: false };
        wet.add(startIdx);
        const queue = [startIdx];
        let reachedFin = false;
        while (queue.length) {
            const idx = queue.shift();
            const cell = cells[idx];
            if (cell.type === "fin") reachedFin = true;
            const r = Math.floor(idx / cols), c = idx % cols;
            for (const dir of PipePuzzle.openingsOf(cell.type, cell.turns)) {
                const nr = r + DR[dir], nc = c + DC[dir];
                const nIdx = nr * cols + nc;
                const ok = nr >= 0 && nr < rows && nc >= 0 && nc < cols
                    && PipePuzzle.openingsOf(cells[nIdx].type, cells[nIdx].turns).includes(OPPOSITE[dir]);
                if (!ok) {
                    if (!leaks.has(idx)) leaks.set(idx, []);
                    leaks.get(idx).push(dir);
                    continue;
                }
                if (!wet.has(nIdx)) { wet.add(nIdx); queue.push(nIdx); }
            }
        }
        return { wet, leaks, solved: reachedFin && leaks.size === 0 };
    }

    // ---------- Рисунок деталей ----------

    /** Деталь рисуется в ориентации 0°, а поворачивается целиком через CSS. */
    static svgFor(type) {
        const arm = [
            '<rect class="pipe-wall" x="36" y="-1" width="28" height="51"/><rect class="pipe-flange" x="31" y="0" width="38" height="7" rx="2"/><rect class="pipe-water" x="44" y="0" width="12" height="50"/>',
            '<rect class="pipe-wall" x="50" y="36" width="51" height="28"/><rect class="pipe-flange" x="93" y="31" width="7" height="38" rx="2"/><rect class="pipe-water" x="50" y="44" width="50" height="12"/>',
            '<rect class="pipe-wall" x="36" y="50" width="28" height="51"/><rect class="pipe-flange" x="31" y="93" width="38" height="7" rx="2"/><rect class="pipe-water" x="44" y="50" width="12" height="50"/>',
            '<rect class="pipe-wall" x="-1" y="36" width="51" height="28"/><rect class="pipe-flange" x="0" y="31" width="7" height="38" rx="2"/><rect class="pipe-water" x="0" y="44" width="50" height="12"/>'
        ];
        const arms = (BASE_OPENINGS[type] || []).map(dir => arm[dir]).join("");
        let core = '<circle class="pipe-wall" cx="50" cy="50" r="17"/><circle class="pipe-water" cx="50" cy="50" r="7"/>';
        if (type === "cap") {
            core = '<circle class="pipe-wall" cx="50" cy="50" r="19"/><circle class="pipe-cap" cx="50" cy="50" r="13"/><circle class="pipe-bolt" cx="50" cy="50" r="4"/>';
        }
        if (type === "start") {
            core = '<circle class="pipe-wall" cx="50" cy="50" r="26"/><circle class="pipe-valve" cx="50" cy="50" r="21"/>'
                + '<path class="pipe-spoke" d="M50 31 V69 M31 50 H69 M37 37 L63 63 M63 37 L37 63"/><circle class="pipe-bolt" cx="50" cy="50" r="6"/>';
        }
        if (type === "fin") {
            core = '<rect class="pipe-wall" x="22" y="22" width="56" height="56" rx="8"/><rect class="pipe-drain" x="28" y="28" width="44" height="44" rx="5"/>'
                + '<path class="pipe-grate" d="M36 32 V68 M44 32 V68 M52 32 V68 M60 32 V68 M68 32 V68"/>';
        }
        return `<svg viewBox="0 0 100 100" class="pipe-svg">${arms}${core}</svg>`;
    }

    async getData() {
        const data = await super.getData();
        const diff = this._difficulty();
        // «v2» в подписи — чтобы поля старой версии (с колонками по краям) пересоздались.
        const state = await this.ensureState("pipes", `v2|${diff}`, () => PipePuzzle.generate(diff));
        const grid = state.pipes;
        const { wet, leaks, solved } = PipePuzzle.flow(grid);

        const cellSize = Math.min(84, Math.floor(540 / grid.cols));
        const legend = ["up", "right", "down", "left"];

        data.description = this.config.description || "";
        data.cellSize = cellSize;
        data.cols = grid.cols;
        data.solved = solved;
        data.cells = grid.cells.map((cell, index) => ({
            index,
            type: cell.type,
            rotatable: !cell.fixed,
            deg: cell.turns * 90,
            wet: wet.has(index),
            leaks: (leaks.get(index) || []).map(dir => legend[dir]),
            svg: PipePuzzle.svgFor(cell.type)
        }));
        data.hint = enigmaLocalize("ENIGMA.PipePuzzle.Hint");
        return data;
    }

    activateListeners(html) {
        super.activateListeners(html);
        const root = html[0] ?? html;
        root.querySelectorAll(".pipe-cell.rotatable").forEach(el => {
            const turn = async (ev, delta) => {
                ev.preventDefault();
                if (this._unlocking) return;
                const idx = Number(el.dataset.index);
                const state = this.getPuzzleState();
                const cell = state.pipes?.cells?.[idx];
                if (!cell || cell.fixed) return;

                cell.turns += delta;
                this.playSound(this.config.pipeSound || "modules/enigma-box/sounds/metal_move01.wav", 0.6);
                await this.savePuzzleState(state);
                this.render(false);

                if (PipePuzzle.flow(state.pipes).solved) {
                    this._unlocking = true;
                    setTimeout(async () => { this._unlocking = false; await this.onUnlock(); }, 900);
                }
            };
            el.addEventListener("click", (ev) => turn(ev, 1));        // по часовой
            el.addEventListener("contextmenu", (ev) => turn(ev, -1)); // против часовой
        });
    }
}

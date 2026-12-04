import { BasePuzzleLock } from "./BasePuzzleLock.js";
import { enigmaLocalize } from "../main.js";

const UNIT = 26;                       // пикселей в единице
const BOARD_W = 22, BOARD_H = 12;      // доска с осями
const TRAY_H = 5;                      // полка с шестернями под доской
const RADII = { S: 1.1, M: 1.6, L: 2.1 };
const EPS = 0.08;                      // допуск зацепления

const DIFFICULTY = {
    easy: { chain: 2, decoyPegs: 1, decoyGears: 1 },
    medium: { chain: 3, decoyPegs: 2, decoyGears: 2 },
    hard: { chain: 4, decoyPegs: 4, decoyGears: 3 }
};

// Цвета для режима «фаз»: русские и английские названия или #hex.
const COLOR_NAMES = {
    "зелёный": "#4caf50", "зеленый": "#4caf50", "green": "#4caf50",
    "синий": "#3b7dd8", "blue": "#3b7dd8", "голубой": "#5ec8f0", "cyan": "#5ec8f0",
    "красный": "#c0392b", "red": "#c0392b",
    "жёлтый": "#e0b020", "желтый": "#e0b020", "yellow": "#e0b020",
    "фиолетовый": "#8e44ad", "purple": "#8e44ad",
    "оранжевый": "#e67e22", "orange": "#e67e22",
    "белый": "#e8e8e8", "white": "#e8e8e8",
    "чёрный": "#2b2b2b", "черный": "#2b2b2b", "black": "#2b2b2b",
    "медный": "#b87333", "copper": "#b87333", "серебряный": "#c0c4c8", "silver": "#c0c4c8", "золотой": "#d4a94a", "gold": "#d4a94a"
};

const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

export class GearsPuzzle extends BasePuzzleLock {
    static get APP_ID() { return "gears"; }

    get unlockSound() {
        return "modules/enigma-box/sounds/unlock02.ogg";
    }

    static get defaultOptions() {
        return foundry.utils.mergeObject(super.defaultOptions, { width: BOARD_W * UNIT + 50 });
    }

    static get formConfiguration() {
        return {
            inputs: [
                {
                    name: "difficulty", label: "ENIGMA.GearsPuzzle.Difficulty", type: "select", value: "medium",
                    options: [
                        { value: "easy", label: "ENIGMA.GearsPuzzle.Easy" },
                        { value: "medium", label: "ENIGMA.GearsPuzzle.Medium" },
                        { value: "hard", label: "ENIGMA.GearsPuzzle.Hard" }
                    ]
                },
                { name: "colorMode", label: "ENIGMA.GearsPuzzle.ColorMode", type: "checkbox", value: false, hint: "ENIGMA.GearsPuzzle.ColorModeHint" },
                { name: "colorOrder", label: "ENIGMA.GearsPuzzle.ColorOrder", type: "text", value: enigmaLocalize("ENIGMA.GearsPuzzle.DefaultOrder"), hint: "ENIGMA.GearsPuzzle.ColorOrderHint", showIf: { flag: "colorMode" } },
                { name: "gearSound", label: "ENIGMA.GearsPuzzle.Sound", type: "audiopicker", value: "modules/enigma-box/sounds/metal_move01.wav", look: true },
                { name: "bgImg", label: "ENIGMA.GearsPuzzle.BgImg", type: "filepicker", value: "", look: true }
            ]
        };
    }

    /** Порядок фаз: «Зелёный, Синий, #ff00ff» → [{ name, hex }]. Пусто, если режим цветов выключен. */
    _order() {
        if (!BasePuzzleLock.toBool(this.config.colorMode)) return [];
        const raw = String(this.config.colorOrder ?? enigmaLocalize("ENIGMA.GearsPuzzle.DefaultOrder"));
        return raw.split(/[,;]/).map(t => t.trim()).filter(Boolean).slice(0, 6).map(name => {
            const key = name.toLowerCase();
            const hex = /^#[0-9a-f]{6}$/i.test(name) ? name : (COLOR_NAMES[key] || "#9aa0a6");
            return { name, hex };
        });
    }

    // ---------- Генерация ----------

    /**
     * Строим рабочую цепочку от ведущей шестерни (слева) до ведомой (справа): каждая следующая ось
     * стоит ровно на сумме радиусов от предыдущей. Потом добавляем лишние оси и лишние шестерни.
     * Проверяем, что никакие шестерни цепочки не налезают друг на друга.
     */
    static generate(diffKey, order = []) {
        const d = { ...DIFFICULTY[diffKey] };
        // В режиме фаз длина цепочки = числу фаз.
        if (order.length >= 2) d.chain = Math.min(6, order.length);
        for (let attempt = 0; attempt < 400; attempt++) {
            const driver = { x: 2.6, y: rand(3, BOARD_H - 3), r: RADII.M, fixed: "driver" };
            const chain = [driver];
            let ok = true;
            for (let i = 0; i < d.chain; i++) {
                const prev = chain[chain.length - 1];
                const size = pick(["S", "M", "L"]);
                const r = RADII[size];
                // Идём в основном вправо, с отклонением вверх-вниз.
                const ang = rand(-0.9, 0.9);
                const dist = prev.r + r;
                const node = { x: prev.x + Math.cos(ang) * dist, y: prev.y + Math.sin(ang) * dist, r, size };
                if (node.y - r < 0.4 || node.y + r > BOARD_H - 0.4 || node.x + r > BOARD_W - 4.5) { ok = false; break; }
                chain.push(node);
            }
            if (!ok) continue;
            const last = chain[chain.length - 1];
            const ang = rand(-0.8, 0.8);
            const target = { x: last.x + Math.cos(ang) * (last.r + RADII.M), y: last.y + Math.sin(ang) * (last.r + RADII.M), r: RADII.M, fixed: "target" };
            if (target.y - target.r < 0.4 || target.y + target.r > BOARD_H - 0.4 || target.x + target.r > BOARD_W - 0.4) continue;
            chain.push(target);

            // Несоседние шестерни цепочки не должны задевать друг друга.
            const clash = chain.some((a, i) => chain.some((b, j) => j > i + 1 && Math.hypot(a.x - b.x, a.y - b.y) < a.r + b.r + 0.3));
            if (clash) continue;
            // Ведомую нельзя достать напрямую от ведущей.
            if (Math.hypot(driver.x - target.x, driver.y - target.y) < driver.r + target.r + 1) continue;

            // Оси: цепочка + лишние, не слишком близко к остальным.
            const pegs = chain.map((n, i) => ({ id: `p${i}`, x: n.x, y: n.y, fixed: n.fixed || null }));
            for (let k = 0, tries = 0; k < d.decoyPegs && tries < 300; tries++) {
                const x = rand(3, BOARD_W - 1.5), y = rand(1, BOARD_H - 1);
                if (pegs.some(p => Math.hypot(p.x - x, p.y - y) < 1.9)) continue;
                pegs.push({ id: `p${pegs.length}`, x, y, fixed: null });
                k++;
            }
            // Шестерни: нужные для цепочки + лишние, перемешанные.
            // В режиме фаз у каждой нужной шестерни есть «двойник» того же размера, но другого цвета.
            const useColors = order.length >= 2;
            const gears = chain.filter(n => !n.fixed).map((n, i) => ({ size: n.size, color: useColors ? i : null }));
            if (useColors) {
                gears.slice().forEach(g => {
                    const others = order.map((_, i) => i).filter(i => i !== g.color);
                    gears.push({ size: g.size, color: pick(others) });
                });
            }
            for (let k = 0; k < d.decoyGears; k++) gears.push({ size: pick(["S", "M", "L"]), color: useColors ? Math.floor(Math.random() * order.length) : null });
            gears.sort(() => Math.random() - 0.5);
            return {
                pegs: pegs.map(p => ({ ...p, x: +p.x.toFixed(3), y: +p.y.toFixed(3) })),
                gears: gears.map((g, i) => ({ id: `g${i}`, size: g.size, color: g.color, peg: null })),
                phases: useColors ? chain.length - 2 : 0,
                driverR: RADII.M,
                targetR: RADII.M
            };
        }
        return null;
    }

    /**
     * Физика: какие шестерни крутятся. Шестерни зацеплены, если расстояние между осями равно сумме радиусов.
     * Если какие-то две шестерни налезают друг на друга — механизм заклинивает.
     */
    static simulate(g) {
        const pegById = Object.fromEntries(g.pegs.map(p => [p.id, p]));
        const nodes = [];
        g.pegs.forEach(p => {
            if (p.fixed === "driver") nodes.push({ key: "driver", x: p.x, y: p.y, r: g.driverR });
            if (p.fixed === "target") nodes.push({ key: "target", x: p.x, y: p.y, r: g.targetR });
        });
        g.gears.forEach(gear => {
            if (!gear.peg) return;
            const p = pegById[gear.peg];
            if (p) nodes.push({ key: gear.id, x: p.x, y: p.y, r: RADII[gear.size] });
        });
        const jammedPairs = [];
        const links = new Map(nodes.map(n => [n.key, []]));
        nodes.forEach((a, i) => nodes.forEach((b, j) => {
            if (j <= i) return;
            const d = Math.hypot(a.x - b.x, a.y - b.y);
            if (Math.abs(d - (a.r + b.r)) < EPS) { links.get(a.key).push(b.key); links.get(b.key).push(a.key); }
            else if (d < a.r + b.r) jammedPairs.push([a.key, b.key]);
        }));
        // Обход от ведущей: направление чередуется; если две соседние должны крутиться в одну сторону — заклинило.
        const dir = new Map([["driver", 1]]);
        const depth = new Map([["driver", 0]]);
        const queue = ["driver"];
        let jam = false;
        while (queue.length) {
            const k = queue.shift();
            for (const n of links.get(k) || []) {
                if (!dir.has(n)) { dir.set(n, -dir.get(k)); depth.set(n, depth.get(k) + 1); queue.push(n); }
                else if (dir.get(n) === dir.get(k)) jam = true;
            }
        }
        if (jammedPairs.some(([a, b]) => dir.has(a) || dir.has(b))) jam = true;

        // Режим фаз: шестерня на шаге N от ведущей должна быть цвета N-й фазы, иначе механизм встаёт.
        let phaseJam = false;
        if (g.phases) {
            for (const gear of g.gears) {
                if (!dir.has(gear.id)) continue;
                if (gear.color !== depth.get(gear.id) - 1) phaseJam = true;
            }
            if (dir.has("target") && depth.get("target") !== g.phases + 1) phaseJam = true;
        }
        const stopped = jam || phaseJam;
        const rByKey = Object.fromEntries(nodes.map(n => [n.key, n.r]));
        return { spinning: stopped ? new Map() : dir, jam: stopped, phaseJam: phaseJam && !jam, solved: !stopped && dir.has("target"), rByKey };
    }

    // ---------- Рисунок шестерни ----------

    static gearPath(r) {
        const teeth = Math.max(8, Math.round(r * 7));
        const ro = r * UNIT, ri = ro - 0.28 * UNIT;
        const pts = [];
        for (let i = 0; i < teeth; i++) {
            const a0 = (i / teeth) * Math.PI * 2;
            const step = (Math.PI * 2) / teeth;
            [[ri, a0], [ro, a0 + step * 0.15], [ro, a0 + step * 0.45], [ri, a0 + step * 0.6]].forEach(([rr, a]) => pts.push(`${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)}`));
        }
        return `M${pts.join(" L")} Z`;
    }

    async getData() {
        const data = await super.getData();
        const diff = DIFFICULTY[this.config.difficulty] ? this.config.difficulty : "medium";
        const order = this._order();
        const state = await this.ensureState("gears", `${diff}|${order.map(o => o.hex).join(",")}`, () => GearsPuzzle.generate(diff, order));
        const g = state.gears;
        const sim = GearsPuzzle.simulate(g);

        // Шестерни без оси — на полке снизу, в ряд.
        let trayX = 0.8;
        let trayY = BOARD_H + 2.6;
        const gearViews = g.gears.map(gear => {
            const r = RADII[gear.size];
            let x, y;
            if (gear.peg) {
                const p = g.pegs.find(pp => pp.id === gear.peg);
                x = p.x; y = p.y;
            } else {
                if (trayX + r * 2 > BOARD_W - 0.4) { trayX = 0.8; trayY += 4.6; }
                x = trayX + r; y = trayY; trayX += r * 2 + 0.4;
            }
            const spin = sim.spinning.get(gear.id);
            return {
                id: gear.id, placed: !!gear.peg, cx: x * UNIT, cy: y * UNIT, path: GearsPuzzle.gearPath(r),
                hub: 0.35 * UNIT, size: gear.size,
                color: gear.color !== null && gear.color !== undefined && order[gear.color] ? order[gear.color].hex : "",
                spin: spin ? (spin > 0 ? "cw" : "ccw") : "", dur: (r * 1.6).toFixed(2)
            };
        });
        const fixed = g.pegs.filter(p => p.fixed).map(p => {
            const r = p.fixed === "driver" ? g.driverR : g.targetR;
            const spin = sim.spinning.get(p.fixed);
            return {
                kind: p.fixed, cx: p.x * UNIT, cy: p.y * UNIT, path: GearsPuzzle.gearPath(r), hub: 0.35 * UNIT,
                spin: spin ? (spin > 0 ? "cw" : "ccw") : "", dur: (r * 1.6).toFixed(2)
            };
        });

        data.description = this.config.description || "";
        data.bgImg = this.normalizeAssetPath(String(this.config.bgImg || "").trim());
        data.w = BOARD_W * UNIT;
        data.h = Math.max(BOARD_H + TRAY_H, trayY + 2.5) * UNIT;
        data.boardH = BOARD_H * UNIT;
        data.pegs = g.pegs.filter(p => !p.fixed).map(p => ({ id: p.id, cx: p.x * UNIT, cy: p.y * UNIT }));
        data.gears = gearViews;
        data.fixed = fixed;
        data.jam = sim.jam;
        data.solved = sim.solved;
        data.t = {
            hint: enigmaLocalize("ENIGMA.GearsPuzzle.Hint"),
            jam: enigmaLocalize(sim.phaseJam ? "ENIGMA.GearsPuzzle.PhaseJam" : "ENIGMA.GearsPuzzle.Jam"),
            reset: enigmaLocalize("ENIGMA.GearsPuzzle.Reset")
        };
        return data;
    }

    async _commit(state, sound = true) {
        if (sound) this.playSound(this.config.gearSound || "modules/enigma-box/sounds/metal_move01.wav", 0.5);
        await this.savePuzzleState(state);
        this.render(false);
        if (GearsPuzzle.simulate(state.gears).solved) {
            this._unlocking = true;
            setTimeout(async () => { this._unlocking = false; await this.onUnlock(); }, 2200);
        }
    }

    activateListeners(html) {
        super.activateListeners(html);
        const root = html[0] ?? html;
        const svg = root.querySelector(".gears-svg");
        if (!svg) return;

        root.querySelectorAll(".gear.movable").forEach(el => {
            const id = el.dataset.id;
            el.addEventListener("pointerdown", (ev) => {
                if (ev.button !== 0 || this._unlocking) return;
                ev.preventDefault();
                el.parentNode.appendChild(el);   // наверх (до захвата указателя — иначе захват сбрасывается)
                el.setPointerCapture(ev.pointerId);
                const scale = svg.getBoundingClientRect().width / (BOARD_W * UNIT);
                const sx = ev.clientX, sy = ev.clientY;
                const cx = Number(el.dataset.cx), cy = Number(el.dataset.cy);
                const move = (e) => el.setAttribute("transform", `translate(${cx + (e.clientX - sx) / scale} ${cy + (e.clientY - sy) / scale})`);
                const up = async (e) => {
                    el.removeEventListener("pointermove", move);
                    el.removeEventListener("pointerup", up);
                    const x = (cx + (e.clientX - sx) / scale) / UNIT, y = (cy + (e.clientY - sy) / scale) / UNIT;
                    const state = this.getPuzzleState();
                    const g = state.gears;
                    const gear = g?.gears.find(gg => gg.id === id);
                    if (!gear) return;
                    // Ближайшая свободная ось в пределах досягаемости — иначе шестерня возвращается на полку.
                    const free = g.pegs.filter(p => !p.fixed && !g.gears.some(o => o !== gear && o.peg === p.id));
                    const near = free.map(p => ({ p, d: Math.hypot(p.x - x, p.y - y) })).sort((a, b) => a.d - b.d)[0];
                    gear.peg = near && near.d < 1.2 ? near.p.id : null;
                    await this._commit(state);
                };
                el.addEventListener("pointermove", move);
                el.addEventListener("pointerup", up);
            });
            // Правый клик — снять шестерню на полку.
            el.addEventListener("contextmenu", async (ev) => {
                ev.preventDefault();
                if (this._unlocking) return;
                const state = this.getPuzzleState();
                const gear = state.gears?.gears.find(gg => gg.id === id);
                if (!gear?.peg) return;
                gear.peg = null;
                await this._commit(state);
            });
        });

        root.querySelector(".gears-reset")?.addEventListener("click", async (ev) => {
            ev.preventDefault();
            if (this._unlocking) return;
            const state = this.getPuzzleState();
            if (!state.gears) return;
            state.gears.gears.forEach(g => { g.peg = null; });
            await this._commit(state, false);
        });
    }
}

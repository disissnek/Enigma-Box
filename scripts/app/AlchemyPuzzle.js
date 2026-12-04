import { BasePuzzleLock } from "./BasePuzzleLock.js";
import { enigmaLocalize } from "../main.js";

// Слова-действия в рецепте (на любом из языков).
const ACTIONS = {
    stir: ["помешать", "перемешать", "stir"],
    heat: ["нагреть", "подогреть", "heat"],
    grind: ["растолочь", "истолочь", "grind"]
};
const VESSELS = {
    "банка": "jar", "jar": "jar",
    "мешочек": "pouch", "мешок": "pouch", "pouch": "pouch"
};
// Цвета жидкости в готовых бутылях alch_bottle1–8 (если у реагента не указан свой цвет).
const BOTTLE_COLORS = ["#ff8a1f", "#22d3b5", "#3aa0ff", "#e040d0", "#5a4cff", "#7ed321", "#ffd21f", "#ff3d7f"];
const RUINED_COLOR = "#3b3426";
const EMPTY_COLOR = "#2f4a5a";

const norm = (s) => String(s || "").trim().toLowerCase().replace(/ё/g, "е").replace(/\s+/g, " ");

function hexToRgb(hex) {
    const h = String(hex || "").replace("#", "").trim();
    const full = h.length === 3 ? h.split("").map(c => c + c).join("") : h;
    const n = parseInt(full, 16);
    if (!/^[0-9a-f]{6}$/i.test(full) || Number.isNaN(n)) return null;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const rgbToHex = (rgb) => "#" + rgb.map(v => Math.round(v).toString(16).padStart(2, "0")).join("");

export class AlchemyPuzzle extends BasePuzzleLock {
    static get APP_ID() { return "alchemy-puzzle"; }

    get unlockSound() {
        return "modules/enigma-box/sounds/typebell.ogg";
    }

    static get defaultOptions() {
        return foundry.utils.mergeObject(super.defaultOptions, { width: 620 });
    }

    static get formConfiguration() {
        return {
            inputs: [
                {
                    name: "reagents", label: "ENIGMA.AlchemyPuzzle.Reagents", type: "textarea", rows: 6,
                    hint: "ENIGMA.AlchemyPuzzle.ReagentsHint",
                    value: "Лунная роса | бутыль 3\nКровь саламандры | бутыль 8\nКорень мандрагоры | мешочек | #8a6d3b\nПепел феникса | бутыль 1\nСлеза дриады | бутыль 6\nЗвёздная пыль | бутыль 5"
                },
                {
                    name: "recipe", label: "ENIGMA.AlchemyPuzzle.Recipe", type: "textarea", rows: 5,
                    hint: "ENIGMA.AlchemyPuzzle.RecipeHint",
                    value: "Корень мандрагоры\nрастолочь\nЛунная роса\nКровь саламандры x2\nнагреть\nСлеза дриады"
                },
                { name: "orderMatters", label: "ENIGMA.AlchemyPuzzle.OrderMatters", type: "checkbox", value: true },
                { name: "instantFail", label: "ENIGMA.AlchemyPuzzle.InstantFail", type: "checkbox", value: true },
                { name: "showAllActions", label: "ENIGMA.AlchemyPuzzle.ShowAllActions", type: "checkbox", value: false },
                { name: "resultName", label: "ENIGMA.AlchemyPuzzle.ResultName", type: "text", value: "" },
                { name: "resultColor", label: "ENIGMA.AlchemyPuzzle.ResultColor", type: "text", value: "#b06cff" },
                { name: "addSound", label: "ENIGMA.AlchemyPuzzle.AddSound", type: "audiopicker", value: "modules/enigma-box/sounds/tileputdown.ogg" },
                { name: "cauldronImg", label: "ENIGMA.AlchemyPuzzle.CauldronImg", type: "filepicker", value: "modules/enigma-box/img/alch_cauldron.png" },
                { name: "bgImg", label: "ENIGMA.AlchemyPuzzle.BgImg", type: "filepicker", value: "modules/enigma-box/img/backgir.jpg" }
            ]
        };
    }

    // ---------- Разбор настроек ----------

    /** Строка «Название | #цвет | картинка» → реагент. Цвет и картинка необязательны. */
    static parseReagents(raw) {
        const list = [];
        String(raw || "").split(/\n|;/).forEach(line => {
            const parts = line.split("|").map(s => s.trim());
            if (!parts[0]) return;
            const rest = parts.slice(1);
            const n = list.length;
            let img = rest.find(p => /\.(png|jpe?g|webp|svg|gif)$/i.test(p)) || "";
            // Сосуд: бутыль 1–8 (готовые картинки), банка — для сыпучего, мешочек — для трав и порошков.
            let vessel = "bottle";
            let bottle = (n % 8) + 1;
            for (const word of rest.map(norm)) {
                const m = word.match(/^(?:бутыль|бутылка|склянка|колба|bottle|flask)\s*([1-8])?$/);
                if (m) { vessel = "bottle"; if (m[1]) bottle = Number(m[1]); }
                else if (VESSELS[word]) vessel = VESSELS[word];
            }
            if (!img && vessel === "bottle") img = `modules/enigma-box/img/alch_bottle${bottle}.png`;
            const color = rest.find(p => hexToRgb(p)) || (vessel === "bottle" ? BOTTLE_COLORS[bottle - 1] : "#88aa66");
            list.push({ name: parts[0], key: norm(parts[0]), color, img, vessel });
        });
        return list;
    }

    static actionOf(word) {
        const w = norm(word);
        return Object.keys(ACTIONS).find(k => ACTIONS[k].includes(w)) || null;
    }

    /** Рецепт → список шагов вида "r:<ключ реагента>" или "a:<действие>". Поддерживается «x2» / «×2». */
    static parseRecipe(raw, reagents) {
        const keys = new Set(reagents.map(r => r.key));
        const steps = [];
        const unknown = [];
        String(raw || "").split(/\n|;|,/).forEach(line => {
            let text = line.trim();
            if (!text) return;
            let count = 1;
            const m = text.match(/^(.*?)\s*[x×х*]\s*(\d+)$/i);
            if (m) { text = m[1].trim(); count = Math.max(1, Math.min(9, parseInt(m[2], 10))); }
            const action = AlchemyPuzzle.actionOf(text);
            const key = norm(text);
            const step = action ? `a:${action}` : keys.has(key) ? `r:${key}` : null;
            if (!step) { unknown.push(text); return; }
            for (let i = 0; i < count; i++) steps.push(step);
        });
        return { steps, unknown };
    }

    _settings() {
        const cfg = this.config;
        const reagents = AlchemyPuzzle.parseReagents(cfg.reagents);
        const { steps, unknown } = AlchemyPuzzle.parseRecipe(cfg.recipe, reagents);
        return {
            reagents,
            recipe: steps,
            unknown,
            orderMatters: cfg.orderMatters === undefined ? true : BasePuzzleLock.toBool(cfg.orderMatters),
            instantFail: cfg.instantFail === undefined ? true : BasePuzzleLock.toBool(cfg.instantFail),
            usedActions: new Set(steps.filter(s => s.startsWith("a:")).map(s => s.slice(2)))
        };
    }

    // ---------- Проверка ----------

    static countOf(list) {
        const m = new Map();
        list.forEach(x => m.set(x, (m.get(x) || 0) + 1));
        return m;
    }

    /** Можно ли продолжать после этих шагов (true), или зелье уже испорчено (false). */
    static isOnTrack(s, done) {
        if (done.length > s.recipe.length) return false;
        if (s.orderMatters) return done.every((step, i) => step === s.recipe[i]);
        const need = AlchemyPuzzle.countOf(s.recipe);
        const have = AlchemyPuzzle.countOf(done);
        for (const [k, n] of have) if ((need.get(k) || 0) < n) return false;
        return true;
    }

    static isComplete(s, done) {
        return done.length === s.recipe.length && s.recipe.length > 0 && AlchemyPuzzle.isOnTrack(s, done);
    }

    /** Цвет жидкости — среднее цветов добавленных реагентов. */
    static liquidColor(s, done, ruined) {
        if (ruined) return RUINED_COLOR;
        const colors = done.filter(x => x.startsWith("r:"))
            .map(x => s.reagents.find(r => `r:${r.key}` === x)?.color)
            .map(hexToRgb).filter(Boolean);
        if (!colors.length) return EMPTY_COLOR;
        const avg = [0, 1, 2].map(i => colors.reduce((a, c) => a + c[i], 0) / colors.length);
        return rgbToHex(avg);
    }

    // ---------- Отрисовка ----------

    async getData() {
        const data = await super.getData();
        const s = this._settings();
        const sig = s.recipe.join(">") + "|" + s.reagents.map(r => r.key).join(",");
        const state = await this.ensureState("alchemy", sig, () => ({ steps: [], ruined: false, done: false }));
        const st = state.alchemy;

        if (s.unknown.length && game.user.isGM) {
            data.gmWarning = enigmaLocalize("ENIGMA.AlchemyPuzzle.UnknownSteps", { list: s.unknown.join(", ") });
        }

        const label = (step) => {
            if (step.startsWith("a:")) return enigmaLocalize(`ENIGMA.AlchemyPuzzle.Action_${step.slice(2)}`);
            return s.reagents.find(r => `r:${r.key}` === step)?.name || step;
        };

        data.description = this.config.description || "";
        data.bgImg = this.normalizeAssetPath(String(this.config.bgImg ?? "modules/enigma-box/img/backgir.jpg").trim());
        data.reagents = s.reagents.map((r, i) => ({ ...r, index: i, isJar: r.vessel === "jar", isPouch: r.vessel === "pouch", img: r.img ? this.normalizeAssetPath(r.img.includes("/") ? r.img : `modules/enigma-box/img/${r.img}`) : "" }));
        data.cauldronImg = this.normalizeAssetPath(String(this.config.cauldronImg || "modules/enigma-box/img/alch_cauldron.png").trim());
        data.liquid = st.done ? (String(this.config.resultColor || "").trim() || "#b06cff") : AlchemyPuzzle.liquidColor(s, st.steps, st.ruined);
        // Уровень жидкости растёт с каждым реагентом.
        const added = st.steps.filter(x => x.startsWith("r:")).length;
        const totalR = Math.max(1, s.recipe.filter(x => x.startsWith("r:")).length);
        const fill = st.done ? 1 : Math.min(1, 0.25 + 0.75 * added / totalR);
        // Координаты под картинку котла (500×415): горловина и корпус.
        data.bodyY = Math.round(372 - fill * 170);        // уровень, видимый сквозь стенку
        data.surfY = Math.round(58 - fill * 18);           // поверхность в горловине
        data.surfRx = Math.round(150 + fill * 15);
        data.hasLiquid = added > 0 || st.done;
        data.clipId = `enigma-alchemy-${this.document.id}`;
        data.ruined = st.ruined;
        data.done = st.done;
        data.heated = st.steps.includes("a:heat");
        data.stirred = st.steps[st.steps.length - 1] === "a:stir";
        data.log = st.steps.map(label);
        data.actions = ["grind", "stir", "heat"]
            .filter(a => s.usedActions.has(a) || BasePuzzleLock.toBool(this.config.showAllActions))
            .map(a => ({ id: a, label: enigmaLocalize(`ENIGMA.AlchemyPuzzle.Btn_${a}`) }));
        data.resultName = String(this.config.resultName || "").trim();
        data.t = {
            pour: enigmaLocalize("ENIGMA.AlchemyPuzzle.Pour"),
            ruined: enigmaLocalize("ENIGMA.AlchemyPuzzle.RuinedText"),
            empty: enigmaLocalize("ENIGMA.AlchemyPuzzle.EmptyLog")
        };
        return data;
    }

    async _doStep(step) {
        if (this._unlocking) return;
        const s = this._settings();
        const state = this.getPuzzleState();
        state.alchemy ??= { steps: [], ruined: false, done: false };
        const st = state.alchemy;
        if (st.ruined || st.done) return;

        st.steps.push(step);
        const onTrack = AlchemyPuzzle.isOnTrack(s, st.steps);

        if (s.instantFail ? !onTrack : (st.steps.length >= s.recipe.length && !AlchemyPuzzle.isComplete(s, st.steps))) {
            st.ruined = true;
            this.playSound("modules/enigma-box/sounds/stoneslide02.wav", 0.6);
        } else if (AlchemyPuzzle.isComplete(s, st.steps)) {
            st.done = true;
        }

        await this.savePuzzleState(state);
        this.render(false);

        if (st.done) {
            this._unlocking = true;
            setTimeout(async () => { this._unlocking = false; await this.onUnlock(); }, 1400);
        }
    }

    activateListeners(html) {
        super.activateListeners(html);
        const root = html[0] ?? html;

        root.querySelectorAll(".alchemy-reagent").forEach(el => {
            el.addEventListener("click", (ev) => {
                ev.preventDefault();
                const r = this._settings().reagents[Number(el.dataset.index)];
                if (!r) return;
                this.playSound(this.config.addSound || "modules/enigma-box/sounds/tileputdown.ogg", 0.6);
                this._doStep(`r:${r.key}`);
            });
        });

        root.querySelectorAll(".alchemy-action").forEach(el => {
            el.addEventListener("click", (ev) => {
                ev.preventDefault();
                this.playSound("modules/enigma-box/sounds/woodsqueak_a.ogg", 0.5);
                this._doStep(`a:${el.dataset.action}`);
            });
        });

        root.querySelector(".alchemy-pour")?.addEventListener("click", async (ev) => {
            ev.preventDefault();
            if (this._unlocking) return;
            const state = this.getPuzzleState();
            state.alchemy = { ...(state.alchemy || {}), steps: [], ruined: false, done: false };
            this.playSound("modules/enigma-box/sounds/papernoise_quite02.ogg", 0.6);
            await this.savePuzzleState(state);
            this.render(false);
        });
    }
}

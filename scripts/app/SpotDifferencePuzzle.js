import { BasePuzzleLock } from "./BasePuzzleLock.js";
import { enigmaLocalize } from "../main.js";

const MODULE_ID = "enigma-box";
const DEFAULT_RADIUS = 6;   // радиус зоны, % ширины картинки

// Пример «из коробки»: салун и его копия с семью отличиями. Зоны уже отмечены,
// чтобы мастер мог сразу попробовать загадку. Свои картинки — свои зоны.
const DEFAULT_A = "modules/enigma-box/img/saloon.webp";
const DEFAULT_B = "modules/enigma-box/img/saloon_diff.webp";
const DEFAULT_ZONES = {
    differences: [
        { x: 0.1003, y: 0.2176, r: 4.98 },  // пейзаж отражён
        { x: 0.8427, y: 0.2639, r: 3.91 },  // овальный портрет вверх ногами
        { x: 0.7896, y: 0.6338, r: 3.26 },  // пропала бутылка
        { x: 0.7505, y: 0.6343, r: 3.23 },  // зелёная бутылка
        { x: 0.6474, y: 0.6579, r: 2.09 },  // лишний стакан
        { x: 0.2135, y: 0.6074, r: 5.58 },  // тёмная бочка
        { x: 0.6536, y: 0.3426, r: 3.8 }    // бутылки на полке переставлены
    ],
    hidden: [
        { x: 0.2135, y: 0.6074, r: 5.4 },   // бочка
        { x: 0.8422, y: 0.6130, r: 3.6 },   // фонарь
        { x: 0.8646, y: 0.6333, r: 2.4 },   // ваза
        { x: 0.9792, y: 0.5926, r: 5.0 },   // тележное колесо
        { x: 0.3828, y: 0.6574, r: 2.8 },   // пепельница
        { x: 0.8427, y: 0.2639, r: 3.4 }    // овальный портрет
    ]
};

export class SpotDifferencePuzzle extends BasePuzzleLock {
    static get APP_ID() { return "spot-difference"; }

    get unlockSound() {
        return "modules/enigma-box/sounds/typebell.ogg";
    }

    static get defaultOptions() {
        // Картинки должны быть крупными: окно почти во всю ширину экрана, и его можно тянуть за угол.
        const w = Math.round(Math.min(1500, Math.max(760, window.innerWidth * 0.86)));
        return foundry.utils.mergeObject(super.defaultOptions, { width: w, height: "auto", resizable: true });
    }

    static get formConfiguration() {
        return {
            inputs: [
                {
                    name: "mode", label: "ENIGMA.SpotDifferencePuzzle.Mode", type: "select", value: "differences",
                    options: [
                        { value: "differences", label: "ENIGMA.SpotDifferencePuzzle.ModeDifferences" },
                        { value: "hidden", label: "ENIGMA.SpotDifferencePuzzle.ModeHidden" }
                    ]
                },
                { name: "imageA", label: "ENIGMA.SpotDifferencePuzzle.ImageA", type: "filepicker", value: DEFAULT_A },
                { name: "imageB", label: "ENIGMA.SpotDifferencePuzzle.ImageB", type: "filepicker", value: DEFAULT_B, showIf: { field: "mode", equals: "differences" } },
                { name: "items", label: "ENIGMA.SpotDifferencePuzzle.Items", type: "textarea", rows: 4, value: "", hint: "ENIGMA.SpotDifferencePuzzle.ItemsHint", showIf: { field: "mode", equals: "hidden" } },
                { name: "maxMistakes", label: "ENIGMA.SpotDifferencePuzzle.MaxMistakes", type: "number", value: 0, min: 0, max: 50 }
            ]
        };
    }

    _settings() {
        const cfg = this.config;
        const mode = cfg.mode === "hidden" ? "hidden" : "differences";
        const imageA = this.normalizeAssetPath(String(cfg.imageA ?? DEFAULT_A).trim());
        const imageB = this.normalizeAssetPath(String(cfg.imageB ?? DEFAULT_B).trim());
        const isDemo = imageA === DEFAULT_A && (mode === "hidden" || !imageB || imageB === DEFAULT_B);
        let zones = Array.isArray(cfg.zones) ? cfg.zones.filter(z => Number.isFinite(z?.x) && Number.isFinite(z?.y)) : [];
        if (!zones.length && isDemo) zones = DEFAULT_ZONES[mode];
        let items = String(cfg.items || "").split("\n").map(s => s.trim()).filter(Boolean);
        if (!items.length && isDemo && mode === "hidden") {
            items = enigmaLocalize("ENIGMA.SpotDifferencePuzzle.DefaultItems").split("\n").map(s => s.trim()).filter(Boolean);
        }
        return {
            mode,
            zones,
            items,
            imageA,
            imageB,
            maxMistakes: BasePuzzleLock.clampInt(cfg.maxMistakes, 0, 50, 0)
        };
    }

    /** Подпись зоны: в режиме поиска предметов — название из списка, иначе номер. */
    static zoneLabel(s, i) {
        return s.mode === "hidden" ? (s.items[i] || `#${i + 1}`) : `${i + 1}`;
    }

    async getData() {
        const data = await super.getData();
        const s = this._settings();
        const sig = s.mode + "|" + s.zones.map(z => `${z.x.toFixed(3)},${z.y.toFixed(3)}`).join(";");
        const state = await this.ensureState("spot", sig, () => ({ found: [], mistakes: 0 }));
        const st = state.spot;
        const isGM = game.user.isGM;
        const editing = isGM && this._editing;

        data.description = this.config.description || "";
        data.isGM = isGM;
        data.editing = editing;
        data.mode = s.mode;
        data.twoImages = s.mode === "differences";
        data.imageA = s.imageA;
        data.imageB = s.mode === "differences" ? (s.imageB || s.imageA) : "";
        data.noImage = !s.imageA;
        data.zones = s.zones.map((z, i) => ({
            i,
            x: (z.x * 100).toFixed(2),
            y: (z.y * 100).toFixed(2),
            r: (z.r ?? DEFAULT_RADIUS).toFixed(2),
            found: st.found.includes(i),
            label: SpotDifferencePuzzle.zoneLabel(s, i),
            show: editing || st.found.includes(i)
        }));
        data.total = s.zones.length;
        data.foundCount = st.found.length;
        data.counter = enigmaLocalize("ENIGMA.SpotDifferencePuzzle.Counter", { n: st.found.length, total: s.zones.length });
        data.showList = s.mode === "hidden" && s.zones.length > 0;
        data.list = s.zones.map((_, i) => ({ label: SpotDifferencePuzzle.zoneLabel(s, i), found: st.found.includes(i) }));
        data.mistakes = s.maxMistakes > 0 ? enigmaLocalize("ENIGMA.SpotDifferencePuzzle.Mistakes", { n: st.mistakes || 0, max: s.maxMistakes }) : "";
        if (isGM && !s.zones.length) data.gmWarning = enigmaLocalize("ENIGMA.SpotDifferencePuzzle.NoZones");
        if (isGM && s.mode === "hidden" && s.items.length && s.items.length !== s.zones.length) {
            data.gmInfo = enigmaLocalize("ENIGMA.SpotDifferencePuzzle.ItemsMismatch", { items: s.items.length, zones: s.zones.length });
        }
        data.t = {
            edit: enigmaLocalize(editing ? "ENIGMA.SpotDifferencePuzzle.EditDone" : "ENIGMA.SpotDifferencePuzzle.Edit"),
            editHint: enigmaLocalize("ENIGMA.SpotDifferencePuzzle.EditHint"),
            noImage: enigmaLocalize("ENIGMA.SpotDifferencePuzzle.NoImage"),
            reset: enigmaLocalize("ENIGMA.SpotDifferencePuzzle.Reset")
        };
        return data;
    }

    /** Точка клика в долях картинки (0..1). */
    static pointIn(ev, img) {
        const rect = img.getBoundingClientRect();
        return { x: (ev.clientX - rect.left) / rect.width, y: (ev.clientY - rect.top) / rect.height, w: rect.width, h: rect.height };
    }

    async _saveZones(zones) {
        const config = foundry.utils.deepClone(this.document.getFlag(MODULE_ID, "config") || {});
        config.zones = zones;
        await this.document.setFlag(MODULE_ID, "config", config);
        this.render(false);
    }

    activateListeners(html) {
        super.activateListeners(html);
        const root = html[0] ?? html;

        root.querySelector(".spot-edit")?.addEventListener("click", (ev) => {
            ev.preventDefault();
            this._editing = !this._editing;
            this.render(false);
        });

        root.querySelectorAll(".spot-image").forEach(box => {
            const img = box.querySelector("img");
            if (!img) return;

            box.addEventListener("click", async (ev) => {
                ev.preventDefault();
                if (this._unlocking) return;
                const s = this._settings();
                const pt = SpotDifferencePuzzle.pointIn(ev, img);

                // Разметка (только ГМ): клик добавляет зону.
                if (game.user.isGM && this._editing) {
                    if (ev.target.closest(".spot-zone")) return;
                    const zones = [...s.zones, { x: pt.x, y: pt.y, r: DEFAULT_RADIUS }];
                    await this._saveZones(zones);
                    return;
                }

                const state = this.getPuzzleState();
                const st = state.spot;
                if (!st) return;
                if (s.maxMistakes > 0 && (st.mistakes || 0) >= s.maxMistakes) return;

                // Попадание: точка внутри круга зоны (радиус задан в % ширины картинки).
                const hit = s.zones.findIndex((z, i) => {
                    if (st.found.includes(i)) return false;
                    const dx = (pt.x - z.x) * pt.w, dy = (pt.y - z.y) * pt.h;
                    return Math.hypot(dx, dy) <= ((z.r ?? DEFAULT_RADIUS) / 100) * pt.w;
                });

                if (hit === -1) {
                    st.mistakes = (st.mistakes || 0) + 1;
                    this._miss = { box: box.dataset.side, x: pt.x * 100, y: pt.y * 100 };
                    this.playSound("modules/enigma-box/sounds/computergamebeep01.wav", 0.35);
                    if (s.maxMistakes > 0 && st.mistakes >= s.maxMistakes) {
                        // Лимит ошибок исчерпан: найденное сбрасывается, нужно начать заново.
                        st.found = [];
                        st.mistakes = 0;
                        ui.notifications.warn(enigmaLocalize("ENIGMA.SpotDifferencePuzzle.TooMany"));
                    }
                } else {
                    st.found.push(hit);
                    this.playSound("modules/enigma-box/sounds/typeletter.wav", 0.5);
                }
                await this.savePuzzleState(state);
                this.render(false);

                if (s.zones.length && st.found.length === s.zones.length) {
                    this._unlocking = true;
                    setTimeout(async () => { this._unlocking = false; await this.onUnlock(); }, 900);
                }
            });

            // Разметка: правый клик по зоне удаляет её, колесо меняет размер.
            box.addEventListener("contextmenu", async (ev) => {
                if (!(game.user.isGM && this._editing)) return;
                const zoneEl = ev.target.closest(".spot-zone");
                if (!zoneEl) return;
                ev.preventDefault();
                const s = this._settings();
                const i = Number(zoneEl.dataset.i);
                await this._saveZones(s.zones.filter((_, k) => k !== i));
            });
            box.addEventListener("wheel", async (ev) => {
                if (!(game.user.isGM && this._editing)) return;
                const zoneEl = ev.target.closest(".spot-zone");
                if (!zoneEl) return;
                ev.preventDefault();
                const s = this._settings();
                const i = Number(zoneEl.dataset.i);
                const zones = s.zones.map((z, k) => k === i
                    ? { ...z, r: Math.max(1.5, Math.min(30, (z.r ?? DEFAULT_RADIUS) + (ev.deltaY < 0 ? 0.75 : -0.75))) }
                    : z);
                clearTimeout(this._wheelTimer);
                // Плавно: сначала меняем размер на экране, сохраняем чуть позже.
                zoneEl.style.width = `${zones[i].r * 2}%`;
                this._wheelTimer = setTimeout(() => this._saveZones(zones), 350);
            }, { passive: false });
        });

        // Красный крестик на месте промаха.
        if (this._miss) {
            const box = root.querySelector(`.spot-image[data-side="${this._miss.box}"]`);
            if (box) {
                const mark = document.createElement("span");
                mark.className = "spot-miss";
                mark.style.left = `${this._miss.x}%`;
                mark.style.top = `${this._miss.y}%`;
                box.appendChild(mark);
                setTimeout(() => mark.remove(), 700);
            }
            this._miss = null;
        }

        root.querySelector(".spot-reset")?.addEventListener("click", async (ev) => {
            ev.preventDefault();
            const state = this.getPuzzleState();
            if (!state.spot) return;
            state.spot.found = [];
            state.spot.mistakes = 0;
            await this.savePuzzleState(state);
            this.render(false);
        });
    }
}

import { BasePuzzleLock } from "./BasePuzzleLock.js";
import { enigmaLocalize } from "../main.js";

// Пример по умолчанию берётся из языкового файла — у русской и английской версии свой.
const DEFAULT_SLOTS = () => enigmaLocalize("ENIGMA.LogicGridPuzzle.DefaultSlots");
const DEFAULT_CATEGORIES = () => enigmaLocalize("ENIGMA.LogicGridPuzzle.DefaultCategories");
const DEFAULT_CLUES = () => enigmaLocalize("ENIGMA.LogicGridPuzzle.DefaultClues");

const IMG_RE = /\.(png|jpe?g|webp|svg|gif)$/i;

export class LogicGridPuzzle extends BasePuzzleLock {
    static get APP_ID() { return "logic-grid"; }

    get unlockSound() {
        return "modules/enigma-box/sounds/typebell.ogg";
    }

    static get defaultOptions() {
        return foundry.utils.mergeObject(super.defaultOptions, { width: 640 });
    }

    static get formConfiguration() {
        return {
            inputs: [
                { name: "slots", label: "ENIGMA.LogicGridPuzzle.Slots", type: "text", value: DEFAULT_SLOTS(), hint: "ENIGMA.LogicGridPuzzle.SlotsHint" },
                { name: "categories", label: "ENIGMA.LogicGridPuzzle.Categories", type: "textarea", rows: 4, value: DEFAULT_CATEGORIES(), hint: "ENIGMA.LogicGridPuzzle.CategoriesHint" },
                { name: "clues", label: "ENIGMA.LogicGridPuzzle.Clues", type: "textarea", rows: 6, value: DEFAULT_CLUES(), hint: "ENIGMA.LogicGridPuzzle.CluesHint" },
                { name: "showCount", label: "ENIGMA.LogicGridPuzzle.ShowCount", type: "checkbox", value: false },
                { name: "paperImg", label: "ENIGMA.LogicGridPuzzle.PaperImg", type: "filepicker", value: "", look: true }
            ]
        };
    }

    // ---------- Разбор настроек ----------

    /** «Посол = img/posol.png» → { name, img }. Картинка необязательна. */
    _item(raw) {
        const [name, img] = raw.split("=").map(s => s.trim());
        let path = img && IMG_RE.test(img) ? img : "";
        if (path && !path.includes("/")) path = `modules/enigma-box/img/${path}`;
        return { name: name || raw.trim(), img: path ? this.normalizeAssetPath(path) : "" };
    }

    _settings() {
        const cfg = this.config;
        const slots = String(cfg.slots ?? DEFAULT_SLOTS()).split("|").map(s => s.trim()).filter(Boolean);
        const categories = String(cfg.categories ?? DEFAULT_CATEGORIES()).split("\n").map(line => {
            const i = line.indexOf(":");
            if (i === -1) return null;
            const title = line.slice(0, i).trim();
            const items = line.slice(i + 1).split("|").map(s => s.trim()).filter(Boolean).map(s => this._item(s));
            return items.length ? { title, items } : null;
        }).filter(Boolean);
        const clues = String(cfg.clues ?? DEFAULT_CLUES()).split("\n").map(s => s.trim()).filter(Boolean);
        return { slots, categories, clues, showCount: BasePuzzleLock.toBool(cfg.showCount) };
    }

    // ---------- Состояние ----------
    // board[row][col] — номер элемента категории (в порядке настроек) или null.
    // Правильный ответ: элемент с номером col стоит в столбце col (ГМ пишет элементы в порядке мест).

    static createState(s) {
        // Порядок элементов в выпадающем списке перемешан, чтобы порядок настроек не выдавал ответ.
        const orders = s.categories.map(c => c.items.map((_, i) => i).sort(() => Math.random() - 0.5));
        return {
            board: s.categories.map(() => s.slots.map(() => null)),
            orders,
            struck: [],
            checked: null
        };
    }

    static correctCount(s, board) {
        let n = 0;
        board.forEach(row => row.forEach((v, col) => { if (v === col) n++; }));
        return n;
    }

    static isSolved(s, board) {
        return s.categories.length > 0 && board.every(row => row.every((v, col) => v === col));
    }

    async getData() {
        const data = await super.getData();
        const s = this._settings();
        const sig = [s.slots.join("|"), s.categories.map(c => c.title + ":" + c.items.map(i => i.name).join("|")).join("\n")].join("#");
        const state = await this.ensureState("grid", sig, () => LogicGridPuzzle.createState(s));
        const g = state.grid;

        // Проверка настроек для ГМа: в каждой категории элементов должно быть столько же, сколько мест.
        if (game.user.isGM) {
            const bad = s.categories.filter(c => c.items.length !== s.slots.length).map(c => c.title);
            if (bad.length) data.gmWarning = enigmaLocalize("ENIGMA.LogicGridPuzzle.CountMismatch", { list: bad.join(", "), n: s.slots.length });
        }

        data.description = this.config.description || "";
        data.paperImg = this.normalizeAssetPath(String(this.config.paperImg || "").trim());
        data.slots = s.slots;
        data.rows = s.categories.map((cat, r) => ({
            r,
            title: cat.title,
            cells: s.slots.map((_, c) => {
                const v = g.board[r]?.[c];
                const item = v === null || v === undefined ? null : cat.items[v];
                return { r, c, filled: !!item, name: item?.name || "", img: item?.img || "" };
            }),
            options: (g.orders[r] || cat.items.map((_, i) => i)).map(i => ({
                i, name: cat.items[i].name, img: cat.items[i].img,
                used: (g.board[r] || []).includes(i)
            }))
        }));
        data.clues = s.clues.map((text, i) => ({ i, n: i + 1, text, struck: (g.struck || []).includes(i) }));
        data.showCount = s.showCount;
        data.checked = s.showCount && g.checked !== null && g.checked !== undefined
            ? enigmaLocalize("ENIGMA.LogicGridPuzzle.Correct", { n: g.checked, total: s.slots.length * s.categories.length })
            : "";
        data.t = {
            clues: enigmaLocalize("ENIGMA.LogicGridPuzzle.CluesTitle"),
            check: enigmaLocalize("ENIGMA.LogicGridPuzzle.Check"),
            clear: enigmaLocalize("ENIGMA.LogicGridPuzzle.Clear"),
            hint: enigmaLocalize("ENIGMA.LogicGridPuzzle.Hint"),
            clearCell: enigmaLocalize("ENIGMA.LogicGridPuzzle.ClearCell")
        };
        return data;
    }

    async close(options) {
        if (this._outsideHandler) {
            document.removeEventListener("mousedown", this._outsideHandler, true);
            document.removeEventListener("keydown", this._outsideHandler, true);
            this._outsideHandler = null;
        }
        return super.close(options);
    }

    async _update(mutator) {
        if (this._unlocking) return;
        const s = this._settings();
        const state = this.getPuzzleState();
        if (!state.grid) return;
        if (mutator(state.grid, s) === false) return;
        await this.savePuzzleState(state);
        this.render(false);
        if (LogicGridPuzzle.isSolved(s, state.grid.board)) {
            this._unlocking = true;
            setTimeout(async () => { this._unlocking = false; await this.onUnlock(); }, 900);
        }
    }

    activateListeners(html) {
        super.activateListeners(html);
        const root = html[0] ?? html;
        const closePickers = () => root.querySelectorAll(".logic-picker.open").forEach(p => p.classList.remove("open"));

        // Список открывается поверх всего окна (position: fixed): у нижних строк — вверх, если снизу мало места.
        const openPicker = (cell, picker) => {
            picker.classList.add("open");
            picker.style.visibility = "hidden";
            const rect = cell.getBoundingClientRect();
            const h = picker.offsetHeight, w = picker.offsetWidth;
            const below = window.innerHeight - rect.bottom;
            const top = below < h + 12 && rect.top > h + 12 ? rect.top - h - 4 : rect.bottom + 4;
            const left = Math.min(window.innerWidth - w / 2 - 6, Math.max(w / 2 + 6, rect.left + rect.width / 2));
            picker.style.top = `${Math.round(top)}px`;
            picker.style.left = `${Math.round(left)}px`;
            picker.style.visibility = "";
        };

        // Клик по клетке открывает список вариантов этой строки.
        root.querySelectorAll(".logic-cell").forEach(cell => {
            cell.addEventListener("click", (ev) => {
                if (ev.target.closest(".logic-option")) return;
                ev.preventDefault();
                const picker = cell.querySelector(".logic-picker");
                const wasOpen = picker.classList.contains("open");
                closePickers();
                if (!wasOpen) openPicker(cell, picker);
            });
            // Правый клик очищает клетку.
            cell.addEventListener("contextmenu", (ev) => {
                ev.preventDefault();
                closePickers();
                const r = Number(cell.dataset.r), c = Number(cell.dataset.c);
                this._update(g => {
                    if (g.board[r][c] === null) return false;
                    g.board[r][c] = null;
                    g.checked = null;
                    this.playSound("modules/enigma-box/sounds/papernoise_quite02.ogg", 0.4);
                });
            });
        });

        // Закрыть список: клик в любом другом месте, Esc, прокрутка окна.
        if (this._outsideHandler) {
            document.removeEventListener("mousedown", this._outsideHandler, true);
            document.removeEventListener("keydown", this._outsideHandler, true);
        }
        this._outsideHandler = (ev) => {
            if (ev.type === "keydown" && ev.key !== "Escape") return;
            if (ev.type === "mousedown" && ev.target.closest?.(".logic-cell")) return;
            closePickers();
        };
        document.addEventListener("mousedown", this._outsideHandler, true);
        document.addEventListener("keydown", this._outsideHandler, true);
        root.closest(".window-content")?.addEventListener("scroll", closePickers, { passive: true });

        root.querySelectorAll(".logic-option").forEach(opt => {
            opt.addEventListener("click", (ev) => {
                ev.preventDefault();
                ev.stopPropagation();
                const cell = opt.closest(".logic-cell");
                const r = Number(cell.dataset.r), c = Number(cell.dataset.c), i = Number(opt.dataset.i);
                closePickers();
                if (i < 0) {
                    this._update(g => {
                        if (g.board[r][c] === null) return false;
                        g.board[r][c] = null;
                        g.checked = null;
                        this.playSound("modules/enigma-box/sounds/papernoise_quite02.ogg", 0.4);
                    });
                    return;
                }
                this._update(g => {
                    // Элемент может стоять только в одном месте строки: если он уже где-то есть — меняем местами.
                    const prevCol = g.board[r].indexOf(i);
                    if (prevCol !== -1 && prevCol !== c) g.board[r][prevCol] = g.board[r][c];
                    g.board[r][c] = i;
                    g.checked = null;
                    this.playSound("modules/enigma-box/sounds/typeletter.wav", 0.45);
                });
            });
        });

        // Улики можно вычёркивать, чтобы отмечать уже учтённые.
        root.querySelectorAll(".logic-clue").forEach(li => {
            li.addEventListener("click", (ev) => {
                ev.preventDefault();
                const i = Number(li.dataset.i);
                this._update(g => {
                    g.struck = (g.struck || []).includes(i) ? g.struck.filter(x => x !== i) : [...(g.struck || []), i];
                    this.playSound("modules/enigma-box/sounds/papernoise_quite02.ogg", 0.3);
                });
            });
        });

        root.querySelector(".logic-check")?.addEventListener("click", (ev) => {
            ev.preventDefault();
            this._update((g, s) => { g.checked = LogicGridPuzzle.correctCount(s, g.board); });
        });

        root.querySelector(".logic-clear")?.addEventListener("click", (ev) => {
            ev.preventDefault();
            this._update(g => {
                g.board = g.board.map(row => row.map(() => null));
                g.checked = null;
                this.playSound("modules/enigma-box/sounds/papernoise_quite02.ogg", 0.5);
            });
        });

    }
}

import { BasePuzzleLock } from "./BasePuzzleLock.js";
import { enigmaLocalize } from "../main.js";

// Мелодия по умолчанию — народная «Twinkle Twinkle Little Star» (общественное достояние).
const DEFAULT_MELODY = "C C G G A A G - F F E E D D C";
const DEFAULT_SCALE = "C D E F G A B C5";

const SEMITONE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const RU_NOTES = { "до": "C", "ре": "D", "ми": "E", "фа": "F", "соль": "G", "сол": "G", "ля": "A", "си": "B" };
const RU_NAMES = { C: "до", D: "ре", E: "ми", F: "фа", G: "соль", A: "ля", B: "си" };

/** «C», «F#», «Bb4», «ми», «соль5» → { key: "F#4", midi, label }. Пустое/непонятное → null. */
function parseNote(token) {
    let t = String(token || "").trim();
    if (!t) return null;
    const low = t.toLowerCase();
    const ru = Object.keys(RU_NOTES).sort((a, b) => b.length - a.length).find(k => low.startsWith(k));
    if (ru) t = RU_NOTES[ru] + t.slice(ru.length);
    const m = t.match(/^([A-Ga-g])([#♯b♭]?)(\d)?$/);
    if (!m) return null;
    const letter = m[1].toUpperCase();
    const acc = m[2] === "#" || m[2] === "♯" ? 1 : m[2] === "b" || m[2] === "♭" ? -1 : 0;
    const octave = m[3] ? Number(m[3]) : 4;
    const midi = 12 * (octave + 1) + SEMITONE[letter] + acc;
    const accSign = acc === 1 ? "♯" : acc === -1 ? "♭" : "";
    return { key: `${letter}${accSign}${octave}`, midi, letter, label: `${letter}${accSign}${octave !== 4 ? octave : ""}`, ru: `${RU_NAMES[letter]}${accSign}${octave !== 4 ? octave : ""}` };
}

const isRest = (t) => ["-", "—", "_", ".", "пауза", "rest"].includes(String(t).trim().toLowerCase());

export class MusicBoxPuzzle extends BasePuzzleLock {
    static get APP_ID() { return "music-box"; }

    get unlockSound() {
        return "modules/enigma-box/sounds/typebell.ogg";
    }

    static get defaultOptions() {
        return foundry.utils.mergeObject(super.defaultOptions, { width: 660 });
    }

    static get formConfiguration() {
        return {
            inputs: [
                { name: "melody", label: "ENIGMA.MusicBoxPuzzle.Melody", type: "text", value: DEFAULT_MELODY, hint: "ENIGMA.MusicBoxPuzzle.MelodyHint" },
                { name: "scale", label: "ENIGMA.MusicBoxPuzzle.Scale", type: "text", value: DEFAULT_SCALE, hint: "ENIGMA.MusicBoxPuzzle.ScaleHint" },
                { name: "tempo", label: "ENIGMA.MusicBoxPuzzle.Tempo", type: "number", value: 160, min: 60, max: 300 },
                { name: "allowListen", label: "ENIGMA.MusicBoxPuzzle.AllowListen", type: "checkbox", value: true },
                {
                    name: "noteNames", label: "ENIGMA.MusicBoxPuzzle.NoteNames", type: "select", value: MusicBoxPuzzle.defaultNames(),
                    options: [
                        { value: "ru", label: "ENIGMA.MusicBoxPuzzle.NamesRu" },
                        { value: "latin", label: "ENIGMA.MusicBoxPuzzle.NamesLatin" },
                        { value: "none", label: "ENIGMA.MusicBoxPuzzle.NamesNone" }
                    ]
                }
            ]
        };
    }

    /** До-ре-ми для русской версии модуля, C-D-E — для английской. */
    static defaultNames() {
        return enigmaLocalize("ENIGMA.Lang") === "ru" ? "ru" : "latin";
    }

    _settings() {
        const cfg = this.config;
        // Ряды барабана — звукоряд (без повторов, снизу вверх по высоте).
        const rows = [];
        String(cfg.scale || DEFAULT_SCALE).split(/[\s,]+/).map(parseNote).filter(Boolean).forEach(n => {
            if (!rows.some(r => r.midi === n.midi)) rows.push(n);
        });
        rows.sort((a, b) => a.midi - b.midi);

        // Мелодия → номер ряда на каждом шаге (или null — пауза). Ноты не из звукоряда добавляем в него.
        const tokens = String(cfg.melody || DEFAULT_MELODY).split(/[\s,]+/).filter(Boolean);
        const notes = tokens.map(t => (isRest(t) ? null : parseNote(t)));
        notes.forEach(n => {
            if (n && !rows.some(r => r.midi === n.midi)) rows.push(n);
        });
        rows.sort((a, b) => a.midi - b.midi);
        const target = notes.map(n => (n ? rows.findIndex(r => r.midi === n.midi) : null));

        return {
            rows,
            target,
            steps: target.length,
            tempo: BasePuzzleLock.clampInt(cfg.tempo, 60, 300, 160),
            allowListen: cfg.allowListen === undefined ? true : BasePuzzleLock.toBool(cfg.allowListen),
            names: ["ru", "latin", "none"].includes(cfg.noteNames) ? cfg.noteNames : MusicBoxPuzzle.defaultNames()
        };
    }

    // ---------- Звук ----------

    static audio() {
        MusicBoxPuzzle._ctx ??= new (window.AudioContext || window.webkitAudioContext)();
        if (MusicBoxPuzzle._ctx.state === "suspended") MusicBoxPuzzle._ctx.resume();
        return MusicBoxPuzzle._ctx;
    }

    /** Звук язычка музыкальной шкатулки: чистый тон + обертоны, быстрая атака и долгое затухание. */
    static pluck(midi, when = 0) {
        const ctx = MusicBoxPuzzle.audio();
        const t0 = ctx.currentTime + when;
        const freq = 440 * Math.pow(2, (midi - 69) / 12);
        let vol = 0.35;
        try {
            const v = Number(game.settings.get("core", "globalInterfaceVolume"));
            if (Number.isFinite(v)) vol *= v;
        } catch (e) { /* нет настройки — громкость по умолчанию */ }
        const out = ctx.createGain();
        out.gain.setValueAtTime(0.0001, t0);
        out.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + 0.005);
        out.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.6);
        out.connect(ctx.destination);
        [[1, 1], [2, 0.35], [3, 0.12], [4.2, 0.06]].forEach(([mult, amp]) => {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = "sine";
            osc.frequency.value = freq * mult;
            g.gain.value = amp;
            osc.connect(g).connect(out);
            osc.start(t0);
            osc.stop(t0 + 1.7);
        });
    }

    /** Проигрываем последовательность и подсвечиваем текущий шаг. */
    _play(seq, rows, tempo) {
        if (this._playing) return;
        this._playing = true;
        const step = 60 / tempo;
        seq.forEach((r, i) => { if (r !== null && r !== undefined) MusicBoxPuzzle.pluck(rows[r].midi, i * step); });
        const root = this.element?.[0] ?? this.element;
        let i = 0;
        const tick = () => {
            root?.querySelectorAll(".mb-col.playing").forEach(el => el.classList.remove("playing"));
            if (i >= seq.length) { this._playing = false; return; }
            root?.querySelector(`.mb-col[data-step="${i}"]`)?.classList.add("playing");
            i++;
            this._timer = setTimeout(tick, step * 1000);
        };
        tick();
    }

    async close(options) {
        clearTimeout(this._timer);
        this._playing = false;
        return super.close(options);
    }

    // ---------- Отрисовка ----------

    static isSolved(s, pins) {
        return s.target.length > 0 && s.target.every((r, i) => (pins[i] ?? null) === r);
    }

    async getData() {
        const data = await super.getData();
        const s = this._settings();
        const sig = s.rows.map(r => r.midi).join(",") + "|" + s.steps;
        const state = await this.ensureState("musicbox", sig, () => ({ pins: Array(s.steps).fill(null) }));
        const pins = state.musicbox.pins;

        const label = (r) => (s.names === "ru" ? r.ru : s.names === "latin" ? r.label : "");
        data.description = this.config.description || "";
        data.allowListen = s.allowListen;
        // Сверху высокие ноты, снизу низкие — как на нотном стане.
        const order = s.rows.map((_, i) => i).reverse();
        data.tines = order.map(i => ({ label: label(s.rows[i]), len: Math.round(90 - (i / Math.max(1, s.rows.length - 1)) * 50) }));
        data.cols = Array.from({ length: s.steps }, (_, step) => ({
            step,
            cells: order.map(r => ({ r, step, on: pins[step] === r }))
        }));
        data.t = {
            play: enigmaLocalize("ENIGMA.MusicBoxPuzzle.Play"),
            listen: enigmaLocalize("ENIGMA.MusicBoxPuzzle.Listen"),
            clear: enigmaLocalize("ENIGMA.MusicBoxPuzzle.Clear"),
            hint: enigmaLocalize("ENIGMA.MusicBoxPuzzle.Hint")
        };
        return data;
    }

    activateListeners(html) {
        super.activateListeners(html);
        const root = html[0] ?? html;

        // Клик по ячейке ставит штифт (на шаге звучит одна нота) или снимает его.
        root.querySelectorAll(".mb-cell").forEach(el => {
            el.addEventListener("click", async (ev) => {
                ev.preventDefault();
                if (this._unlocking) return;
                const r = Number(el.dataset.r), step = Number(el.dataset.step);
                const s = this._settings();
                const state = this.getPuzzleState();
                if (!state.musicbox) return;
                const pins = state.musicbox.pins;
                pins[step] = pins[step] === r ? null : r;
                if (pins[step] !== null) { try { MusicBoxPuzzle.pluck(s.rows[r].midi); } catch (e) { console.warn(e); } }
                await this.savePuzzleState(state);
                this.render(false);
                if (MusicBoxPuzzle.isSolved(s, pins)) {
                    this._unlocking = true;
                    // Шкатулка сама проигрывает собранную мелодию, затем открывается.
                    setTimeout(() => this._play(pins, s.rows, s.tempo), 300);
                    setTimeout(async () => { this._unlocking = false; await this.onUnlock(); }, 300 + (60 / s.tempo) * pins.length * 1000 + 600);
                }
            });
        });

        root.querySelector(".mb-play")?.addEventListener("click", (ev) => {
            ev.preventDefault();
            const s = this._settings();
            this._play(this.getPuzzleState().musicbox?.pins || [], s.rows, s.tempo);
        });

        root.querySelector(".mb-listen")?.addEventListener("click", (ev) => {
            ev.preventDefault();
            const s = this._settings();
            if (s.allowListen) this._play(s.target, s.rows, s.tempo);
        });

        root.querySelector(".mb-clear")?.addEventListener("click", async (ev) => {
            ev.preventDefault();
            if (this._unlocking) return;
            const state = this.getPuzzleState();
            if (!state.musicbox) return;
            state.musicbox.pins = state.musicbox.pins.map(() => null);
            await this.savePuzzleState(state);
            this.render(false);
        });
    }
}

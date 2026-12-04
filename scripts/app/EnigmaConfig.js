import { enigmaLocalize } from "../main.js";
import { PUZZLE_REGISTRY, PUZZLE_TYPES, normalizeModulePath } from "../registry.js";

const MODULE_ID = "enigma-box";

/** Поля настроек конкретного типа загадки. */
async function inputsForType(type, config) {
    const entry = PUZZLE_REGISTRY[type];
    if (!entry) return [];
    try {
        const mod = await import(`./${entry.file}`);
        const PuzzleClass = mod[entry.className];
        if (typeof PuzzleClass?.formInputs === "function") return PuzzleClass.formInputs(config);
        return PuzzleClass?.formConfiguration?.inputs || [];
    } catch (err) {
        return [];
    }
}

export class EnigmaConfig extends FormApplication {
    constructor(document) {
        super();
        this.document = document;
    }

    static get defaultOptions() {
        return foundry.utils.mergeObject(super.defaultOptions, {
            classes: ["enigma-box-config"],
            template: `modules/${MODULE_ID}/templates/config.hbs`,
            width: 450,
            height: "auto",
            closeOnSubmit: true
        });
    }

    get title() {
        return enigmaLocalize("ENIGMA.ConfigTitle");
    }

    async getData() {
        const config = this.document.getFlag(MODULE_ID, "config") || {
            isActive: false,
            type: "item-lock",
            customTitle: "",
            description: "",
            successTileId: ""
        };

        let inputs = [];
        const entry = PUZZLE_REGISTRY[config.type];

        if (entry) {
            try {
                const mod = await import(`./${entry.file}`);
                const PuzzleClass = mod[entry.className];
                // Загадка может строить поля по текущим настройкам (например, по поле на каждую букву шифра).
                if (typeof PuzzleClass?.formInputs === "function") {
                    inputs = PuzzleClass.formInputs(config);
                } else if (PuzzleClass?.formConfiguration?.inputs) {
                    inputs = PuzzleClass.formConfiguration.inputs;
                }
            } catch (err) {
                console.error(`Enigma Box | Ошибка загрузки настроек из ${entry.file}:`, err);
                ui.notifications.error(`Enigma Box: Не найден или сломан файл ${entry.file}`);
            }
        }

        inputs = inputs.map(i => {
            const rawVal = config[i.name] !== undefined ? config[i.name] : i.value;
            const value = normalizeModulePath(rawVal);
            const out = { ...i, label: enigmaLocalize(i.label), value };
            if (i.type === "select") {
                out.options = (i.options || []).map(o => ({
                    value: o.value,
                    label: enigmaLocalize(o.label),
                    selected: String(o.value) === String(value)
                }));
            }
            if (i.type === "checkbox") {
                out.checked = value === true || value === 1 || value === "1" || value === "true" || value === "on";
            }
            if (i.hint) out.hint = enigmaLocalize(i.hint);
            return out;
        });

        // ---- Показываем только нужные поля ----
        // showIf у поля: { count: "slotCount", index: 2 } — поле есть, только если слотов больше двух;
        //                { flag: "useImages" } — только при включённой галочке;
        //                { field: "mode", equals: ["a", "b"] } — только при нужном значении списка.
        // Можно передать массив условий — тогда должны выполняться все.
        const valueOf = (name) => {
            const found = inputs.find(x => x.name === name);
            return found ? (found.type === "checkbox" ? found.checked : found.value) : config[name];
        };
        const isOn = (v) => v === true || v === 1 || v === "1" || v === "true" || v === "on";
        const check = (c) => {
            if (c.count) return c.index < Number(valueOf(c.count) ?? 0);
            if (c.flag) return isOn(valueOf(c.flag));
            if (c.field) return [].concat(c.equals).map(String).includes(String(valueOf(c.field)));
            return true;
        };
        const controllers = new Set(inputs.flatMap(i => [].concat(i.showIf || []).map(c => c.count || c.flag || c.field)));
        inputs.forEach(i => { if (controllers.has(i.name)) i.rerender = true; });
        const visible = inputs.filter(i => [].concat(i.showIf || []).every(check));

        // Картинки и звуки оформления прячем в сворачиваемый блок — они нужны не всегда.
        const lookInputs = visible.filter(i => i.look);
        inputs = visible.filter(i => !i.look);

        const puzzleTypes = PUZZLE_TYPES.map(t => ({
            value: t,
            label: enigmaLocalize(`ENIGMA.Types.${t}`),
            selected: config.type === t
        }));

        const labels = {
            enable: enigmaLocalize("ENIGMA.ConfigEnable"),
            type: enigmaLocalize("ENIGMA.ConfigType"),
            customTitle: enigmaLocalize("ENIGMA.ConfigCustomTitle"),
            customTitlePlaceholder: enigmaLocalize("ENIGMA.ConfigCustomTitlePlaceholder"),
            description: enigmaLocalize("ENIGMA.ConfigDescription"),
            descriptionPlaceholder: enigmaLocalize("ENIGMA.ConfigDescriptionPlaceholder"),
            successTile: enigmaLocalize("ENIGMA.ConfigSuccessTile"),
            successTilePlaceholder: enigmaLocalize("ENIGMA.ConfigSuccessTilePlaceholder"),
            puzzleSection: enigmaLocalize("ENIGMA.ConfigPuzzleSection"),
            lookSection: enigmaLocalize("ENIGMA.ConfigLookSection"),
            save: enigmaLocalize("ENIGMA.ConfigSave")
        };

        return { config, inputs, lookInputs, lookOpen: !!this._lookOpen, puzzleTypes, labels };
    }

    activateListeners(html) {
        super.activateListeners(html);
        html.find('select[name="type"]').change(async (event) => {
            event.preventDefault();
            const config = foundry.utils.deepClone(this.document.getFlag(MODULE_ID, "config") || {});
            const newType = event.target.value;
            const oldType = config.type;

            // У разных загадок бывают поля с одинаковыми именами (startImg, bgImg…).
            // Поэтому настройки каждого типа храним отдельно и при смене типа подставляем свои.
            config.byType ??= {};
            if (oldType) {
                const saved = {};
                for (const i of await inputsForType(oldType, config)) if (config[i.name] !== undefined) saved[i.name] = config[i.name];
                config.byType[oldType] = saved;
            }
            const restore = config.byType[newType] || {};
            for (const i of await inputsForType(newType, config)) {
                if (restore[i.name] !== undefined) config[i.name] = restore[i.name];
                else delete config[i.name];   // нет своих настроек — берутся значения по умолчанию
            }
            config.type = newType;

            await this.document.unsetFlag(MODULE_ID, "config");
            await this.document.setFlag(MODULE_ID, "config", config);
            this.render(true);
        });

        html.find("details.enigma-look").on("toggle", (ev) => { this._lookOpen = ev.currentTarget.open; });

        // Поля с rerender: после изменения сохраняем форму и перестраиваем её
        // (так появляются поля, которые зависят от введённого значения).
        html.find("[data-rerender]").change(async (event) => {
            event.preventDefault();
            const data = this._getSubmitData();
            const config = this.document.getFlag(MODULE_ID, "config") || {};
            for (const [k, v] of Object.entries(data)) config[k] = normalizeModulePath(v);
            await this.document.setFlag(MODULE_ID, "config", config);
            this.render(true);
        });
    }

    async _updateObject(event, formData) {
        const config = this.document.getFlag(MODULE_ID, "config") || {};
        const wasActive = !!config.isActive;
        for (let [k, v] of Object.entries(formData)) {
            config[k] = normalizeModulePath(v);
        }
        // Запоминаем настройки этого типа отдельно (см. смену типа выше).
        config.byType ??= {};
        const own = {};
        for (const i of await inputsForType(config.type, config)) if (config[i.name] !== undefined) own[i.name] = config[i.name];
        config.byType[config.type] = own;

        // Повторное включение загадки = чистый лист: старый прогресс игроков сбрасывается.
        if (!wasActive && config.isActive) {
            delete config.state;
            this.document.enigmaSolved = false;
        }
        await this.document.setFlag(MODULE_ID, "config", config);
        ui.notifications.success(enigmaLocalize("ENIGMA.ConfigSaved"));
    }
}
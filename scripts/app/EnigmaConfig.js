import { enigmaLocalize } from "../main.js";
import { PUZZLE_REGISTRY, PUZZLE_TYPES, normalizeModulePath } from "../registry.js";

const MODULE_ID = "enigma-box";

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
            save: enigmaLocalize("ENIGMA.ConfigSave")
        };

        return { config, inputs, puzzleTypes, labels };
    }

    activateListeners(html) {
        super.activateListeners(html);
        html.find('select[name="type"]').change(async (event) => {
            event.preventDefault();
            const config = this.document.getFlag(MODULE_ID, "config") || {};
            config.type = event.target.value;
            await this.document.setFlag(MODULE_ID, "config", config);
            this.render(true);
        });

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
        // Повторное включение загадки = чистый лист: старый прогресс игроков сбрасывается.
        if (!wasActive && config.isActive) {
            delete config.state;
            this.document.enigmaSolved = false;
        }
        await this.document.setFlag(MODULE_ID, "config", config);
        ui.notifications.success(enigmaLocalize("ENIGMA.ConfigSaved"));
    }
}
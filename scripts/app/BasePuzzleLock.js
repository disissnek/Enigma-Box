import { enigmaLocalize } from "../main.js";
import { normalizeModulePath } from "../registry.js";

const MODULE_ID = "enigma-box";

export class BasePuzzleLock extends Application {
    constructor(document) {
        super();
        this.document = document;
    }

    static get defaultOptions() {
        return foundry.utils.mergeObject(super.defaultOptions, {
            classes: ["enigma-box-window"],
            width: 500,
            height: "auto",
            resizable: false
        });
    }

    get template() {
        const id = this.constructor.APP_ID || "item-lock";
        return `modules/enigma-box/templates/${id}.hbs`;
    }

    get title() {
        const config = this.document.getFlag(MODULE_ID, "config") || {};
        return config.customTitle || enigmaLocalize("ENIGMA.DefaultWindowTitle", { name: this.document.name || enigmaLocalize("ENIGMA.DefaultPuzzleHeader") });
    }

    get unlockSound() {
        return "modules/enigma-box/sounds/unlock02.ogg";
    }

    normalizeAssetPath(path) {
        return normalizeModulePath(path);
    }

    /** Текущие настройки загадки (флаг документа). */
    get config() {
        return this.document.getFlag(MODULE_ID, "config") || {};
    }

    /** Чекбоксы приходят из формы как true/false, а в старых настройках бывают "1"/1/"on". */
    static toBool(value) {
        return value === true || value === 1 || value === "1" || value === "true" || value === "on";
    }

    static clampInt(value, min, max, fallback) {
        const n = parseInt(value, 10);
        if (!Number.isFinite(n)) return fallback;
        return Math.max(min, Math.min(max, n));
    }

    /**
     * Общее состояние загадки, которое видят все игроки и которое переживает закрытие окна.
     * signature — строка из настроек, от которых зависит поле. Если ГМ поменял настройки,
     * подпись не совпадёт и состояние будет создано заново через factory().
     */
    async ensureState(key, signature, factory) {
        const state = this.getPuzzleState();
        if (!state[key] || state[key].sig !== signature) {
            state[key] = { ...factory(), sig: signature };
            await this.savePuzzleState(state);
        }
        return state;
    }

    playSound(src, volume = 0.7) {
        const normalized = this.normalizeAssetPath(src);
        if (!normalized) return;
        try {
            foundry.audio.AudioHelper.play({ src: normalized, volume, autoplay: true }, true);
        } catch (err) {}
    }

    getPuzzleState() {
        if (this.document._enigmaLocalState) {
            return foundry.utils.deepClone(this.document._enigmaLocalState);
        }
        const config = this.document.getFlag(MODULE_ID, "config") || {};
        return foundry.utils.deepClone(config.state || {});
    }

    async savePuzzleState(newState) {
        const clonedState = foundry.utils.deepClone(newState);
        this.document._enigmaLocalState = clonedState;

        if (game.user.isGM) {
            const config = foundry.utils.deepClone(this.document.getFlag(MODULE_ID, "config") || {});
            config.state = clonedState;
            await this.document.setFlag(MODULE_ID, "config", config);
        } else if (game.socket) {
            game.socket.emit(`module.${MODULE_ID}`, {
                action: "saveState",
                senderId: game.user.id,
                sceneId: this.document.parent?.id || canvas.scene?.id,
                docName: this.document.documentName,
                docId: this.document.id,
                state: clonedState
            });
        }
    }

    activateListeners(html) {
        super.activateListeners(html);
        // Высота окна считается до загрузки картинок, из-за чего появлялся лишний скролл.
        // Когда картинки догрузились — пересчитываем размер окна.
        const root = html[0] ?? html;
        const pending = [...root.querySelectorAll("img")].filter(img => !img.complete);
        if (!pending.length) return;
        let left = pending.length;
        const refit = () => {
            left -= 1;
            if (left <= 0 && this.rendered) this.setPosition({ height: "auto" });
        };
        pending.forEach(img => {
            img.addEventListener("load", refit, { once: true });
            img.addEventListener("error", refit, { once: true });
        });
    }

    async getData() {
        const config = this.document.getFlag(MODULE_ID, "config") || {};
        return { docName: config.customTitle || this.document.name || enigmaLocalize("ENIGMA.DefaultPuzzleHeader") };
    }

    async onUnlock() {
        // Открыть дверь или запустить тайл может только клиент ГМа (ограничение Foundry).
        if (!game.user.isGM && !game.users.activeGM) {
            ui.notifications.warn(enigmaLocalize("ENIGMA.NeedGMNotice"));
            return;
        }
        if (this._unlocking) return;
        this._unlocking = true;

        this.playSound(this.unlockSound, 0.8);
        ui.notifications.success(enigmaLocalize("ENIGMA.UnlockSuccess"));

        const config = foundry.utils.deepClone(this.document.getFlag(MODULE_ID, "config") || {});
        this.document.enigmaSolved = true;

        if (game.user.isGM) {
            try {
                config.isActive = false;
                await this.document.setFlag(MODULE_ID, "config", config);
            } catch (e) {}

            if (this.mattActionId && typeof this.document.resumeActions === "function") {
                this.document.resumeActions(this.mattActionId, { continue: true });
            } else if (this.document.documentName === "Wall") {
                try {
                    await this.document.update({ ds: CONST.WALL_DOOR_STATES.OPEN });
                } catch (e) {}
            } else if (this.document.documentName === "Token") {
                if (this.document.actor && this.document.actor.sheet) this.document.actor.sheet.render(true);
            }

            if (config.successTileId) {
                const targetTile = canvas.tiles.get(config.successTileId);
                if (targetTile && typeof targetTile.document.trigger === "function") {
                    targetTile.document.trigger({ tokens: [], userId: game.user.id, method: "manual" });
                }
            }
        } else {
            if (this.document.documentName === "Token") {
                if (this.document.actor && this.document.actor.sheet) this.document.actor.sheet.render(true);
            }

            const payload = {
                action: "unlock",
                senderId: game.user.id,
                sceneId: this.document.parent?.id || canvas.scene?.id,
                docName: this.document.documentName,
                docId: this.document.id,
                mattActionId: this.mattActionId || null
            };

            game.socket?.emit(`module.${MODULE_ID}`, payload);
        }

        this.close();
    }
}
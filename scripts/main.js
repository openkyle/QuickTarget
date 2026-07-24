const MODULE_ID = "quicktarget";
const LEGACY_MODULE_ID = "full-speed-ahead";
const DISABLED_CARDS = "disabledTargetingCardActors";

const LegacyFormApplication = globalThis.FormApplication ?? class {};

class QuickTargetCardsConfig extends LegacyFormApplication {
    static get defaultOptions() {
        return foundry.utils.mergeObject(super.defaultOptions, {
            id: "quicktarget-cards-config",
            title: "QuickTarget Chat Cards",
            template: `modules/${MODULE_ID}/templates/targeting-cards-settings.hbs`,
            width: 560,
            closeOnSubmit: true
        });
    }

    getData() {
        const disabled = game.settings.get(MODULE_ID, DISABLED_CARDS) ?? {};
        const actors = game.actors
            .filter(actor => actor.type === "vehicle" && actor.hasPlayerOwner)
            .sort((a, b) => a.name.localeCompare(b.name))
            .map(actor => ({
                id: actor.id,
                name: actor.name,
                type: actor.type,
                disabled: Boolean(disabled[actor.id])
            }));
        return { actors, hasActors: actors.length > 0 };
    }

    async _updateObject(_event, formData) {
        const disabled = {};
        for (const actor of game.actors.filter(actor => actor.type === "vehicle" && actor.hasPlayerOwner)) {
            if (Boolean(formData[`disableTargetingCard_${actor.id}`])) disabled[actor.id] = true;
        }
        await game.settings.set(MODULE_ID, DISABLED_CARDS, disabled);
    }
}

Hooks.once("init", () => {
    if (globalThis.FormApplication) {
        game.settings.registerMenu(MODULE_ID, "targetingCardsConfig", {
            name: "QuickTarget Chat Card Options",
            label: "Configure QuickTarget Cards",
            hint: "Disable private attack-option cards for selected player-owned vehicles.",
            icon: "fas fa-comment-slash",
            type: QuickTargetCardsConfig,
            restricted: true
        });
    }

    registerSetting("enabled", "Enable QuickTarget", "Enable vehicle and ship targeting helpers. Requires refresh.", Boolean, true);
    registerSetting("showForGM", "Show QuickTarget for GM", "Add QuickTarget to token controls for GMs.", Boolean, true);
    registerSetting("showForPlayers", "Show QuickTarget for Players", "Add QuickTarget to token controls for players.", Boolean, true);
    registerSetting("replaceDoubleRightClickTargeting", "Replace Double Right-Click", "Use QuickTarget when double right-clicking a target.", Boolean, false);
    registerSetting("autoRemoveTargetingTemplate", "Automatically Clear Overlays", "Clear labels and range templates automatically.", Boolean, true);
    registerSetting("targetingTemplateRemovalSeconds", "Overlay Duration", "Seconds before QuickTarget overlays are cleared.", Number, 10, {
        range: { min: 1, max: 120, step: 1 }
    });
    registerSetting(DISABLED_CARDS, "Disabled Chat Card Vehicles", "Vehicle actor IDs that do not receive attack-option cards.", Object, {}, {
        config: false
    });

    registerSceneControl();
});

Hooks.once("ready", () => {
    if (isFullSpeedAheadActive()) {
        console.info("[QuickTarget] Full Speed Ahead detected. Cooperative mode enabled; duplicate input and UI handlers are suppressed.");
        const module = game.modules.get(MODULE_ID);
        module.api = {
            cooperativeMode: true,
            highlightWeaponRange: (...args) => game.modules.get(LEGACY_MODULE_ID)?.api?.highlightWeaponRange?.(...args)
        };
    }
});

function registerSetting(key, name, hint, type, defaultValue, overrides = {}) {
    game.settings.register(MODULE_ID, key, {
        name,
        hint,
        scope: "world",
        config: true,
        type,
        default: defaultValue,
        ...overrides
    });
}

function registerSceneControl() {
    Hooks.on("getSceneControlButtons", controls => {
        if (!game.settings.get(MODULE_ID, "enabled") || isFullSpeedAheadActive()) return;
        const permitted = game.user.isGM
            ? game.settings.get(MODULE_ID, "showForGM")
            : game.settings.get(MODULE_ID, "showForPlayers");
        if (!permitted) return;

        const tokenControl = Array.isArray(controls)
            ? controls.find(control => control.name === "token")
            : controls?.token ?? Object.values(controls ?? {}).find(control => control.name === "token");
        if (!tokenControl) return;

        const tool = {
            name: "quicktarget",
            title: "Use QuickTarget",
            icon: "fas fa-crosshairs",
            button: true,
            onClick: () => game.modules.get(MODULE_ID)?.api?.highlightWeaponRange?.()
        };
        if (Array.isArray(tokenControl.tools)) {
            tokenControl.tools = tokenControl.tools.filter(existing => existing.name !== tool.name);
            tokenControl.tools.push(tool);
        } else if (tokenControl.tools) {
            tokenControl.tools[tool.name] = tool;
        }
    });
}

function isFullSpeedAheadActive() {
    return Boolean(game.modules.get(LEGACY_MODULE_ID)?.active);
}

export { isFullSpeedAheadActive };

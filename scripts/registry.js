// Единый реестр загадок: порядок здесь = порядок в выпадающем списке настроек.
// Чтобы добавить загадку: класс в scripts/app/, шаблон в templates/<id>.hbs,
// строка здесь и ключ ENIGMA.Types.<id> в lang/*.json.
export const PUZZLE_REGISTRY = {
    "item-lock": { file: "ItemLock.js", className: "ItemLock" },
    "image-wheel": { file: "ImageWheel.js", className: "ImageWheel" },
    "statue-rotator": { file: "StatueRotator.js", className: "StatueRotator" },
    "clock-puzzle": { file: "ClockPuzzle.js", className: "ClockPuzzle" },
    "lever-puzzle": { file: "LeverPuzzle.js", className: "LeverPuzzle" },
    "match-puzzle": { file: "MatchPuzzle.js", className: "MatchPuzzle" },
    "music-puzzle": { file: "MusicPuzzle.js", className: "MusicPuzzle" },
    "cryptex-puzzle": { file: "CryptexPuzzle.js", className: "CryptexPuzzle" },
    "timeline-puzzle": { file: "TimelinePuzzle.js", className: "TimelinePuzzle" },
    "password-puzzle": { file: "PasswordPuzzle.js", className: "PasswordPuzzle" },
    "text-password": { file: "TextPasswordPuzzle.js", className: "TextPasswordPuzzle" },
    "mirror-puzzle": { file: "MirrorPuzzle.js", className: "MirrorPuzzle" },
    "pipe-puzzle": { file: "PipePuzzle.js", className: "PipePuzzle" },
    "mosaic-note": { file: "MosaicNotePuzzle.js", className: "MosaicNotePuzzle" },
    "lockpick-puzzle": { file: "LockpickPuzzle.js", className: "LockpickPuzzle" },
    "cipher-puzzle": { file: "CipherPuzzle.js", className: "CipherPuzzle" },
    "scale-puzzle": { file: "ScalePuzzle.js", className: "ScalePuzzle" },
    "alchemy-puzzle": { file: "AlchemyPuzzle.js", className: "AlchemyPuzzle" },
    "star-map": { file: "StarMapPuzzle.js", className: "StarMapPuzzle" },
    "logic-grid": { file: "LogicGridPuzzle.js", className: "LogicGridPuzzle" },
    "music-box": { file: "MusicBoxPuzzle.js", className: "MusicBoxPuzzle" },
    "rune-plates": { file: "RunePlatesPuzzle.js", className: "RunePlatesPuzzle" },
    "spot-difference": { file: "SpotDifferencePuzzle.js", className: "SpotDifferencePuzzle" },
    "sliding-tiles": { file: "SlidingTilesPuzzle.js", className: "SlidingTilesPuzzle" },
    "tangram": { file: "TangramPuzzle.js", className: "TangramPuzzle" },
    "gears": { file: "GearsPuzzle.js", className: "GearsPuzzle" }
};

export const PUZZLE_TYPES = Object.keys(PUZZLE_REGISTRY);

// Старые пути к файлам, которые были переименованы (регистр, пробелы, кириллица).
// Нужны, чтобы уже настроенные в мирах загадки не потеряли картинки и звуки.
const ASSET_ALIASES = {
    "modules/enigma-box/img/frame (2).png": "modules/enigma-box/img/frame2.png",
    "modules/enigma-box/sounds/tileputdown.wav": "modules/enigma-box/sounds/tileputdown.ogg"
};

export function normalizeModulePath(val) {
    if (typeof val !== "string") return val;
    const trimmed = val.trim();
    if (/^modules\/enigma-box\/(img|sounds)\//i.test(trimmed)) {
        const lower = trimmed.toLowerCase();
        return ASSET_ALIASES[lower] || lower;
    }
    return trimmed;
}

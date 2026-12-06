// Наполнение компендиума «Enigma Box — руководство» из guide/guide.*.json.
// В опубликованном модуле компендиум уже заполнен, и ничего не происходит.
// Для разработки: game.modules.get("enigma-box").api.buildGuide({ force: true }) пересоберёт его.

const PACK_ID = "enigma-box.enigma-guide";
const LANGS = ["ru", "en"];

export async function buildGuide({ force = false } = {}) {
    if (!game.user.isGM) return;
    const pack = game.packs.get(PACK_ID);
    if (!pack) return;
    await pack.getIndex();
    if (pack.index.size && !force) return;

    const wasLocked = pack.locked;
    try {
        if (wasLocked) await pack.configure({ locked: false });
        if (pack.index.size) {
            await JournalEntry.deleteDocuments([...pack.index.keys()], { pack: pack.collection });
        }
        for (const lang of LANGS) {
            const res = await fetch(`modules/enigma-box/guide/guide.${lang}.json`);
            if (!res.ok) continue;
            const data = await res.json();
            await JournalEntry.create(data, { pack: pack.collection });
        }
        console.log("Enigma Box | guide compendium built");
    } catch (err) {
        console.warn("Enigma Box | could not build the guide compendium", err);
    } finally {
        if (wasLocked) await pack.configure({ locked: true });
    }
}

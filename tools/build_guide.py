# -*- coding: utf-8 -*-
"""Собирает README.md, docs/GUIDE.*.md и guide/guide.*.json из tools/guide_source.py."""
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from guide_source import GENERAL, PUZZLES, MANIFEST  # noqa: E402
from guide_changes import CHANGES  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MEDIA_FS = os.path.join(ROOT, "docs", "media")

T = {
    "ru": {
        "guide": "Enigma Box — руководство", "puzzles": "Загадки", "what": "Что это", "play": "Как играть",
        "setup": "Что можно менять", "tip": "Совет", "soon": "Анимация появится позже.", "toc": "Содержание",
        "other": "🇬🇧 English version", "other_file": "GUIDE.en.md", "video": "🔊 Смотреть видео со звуком",
    },
    "en": {
        "guide": "Enigma Box — Guide", "puzzles": "Puzzles", "what": "What it is", "play": "How to play",
        "setup": "What you can change", "tip": "Tip", "soon": "Animation coming soon.", "toc": "Contents",
        "other": "🇷🇺 Русская версия", "other_file": "GUIDE.ru.md", "video": "🔊 Watch the video with sound",
    },
}


def has_media(name):
    return bool(name) and os.path.exists(os.path.join(MEDIA_FS, f"{name}.webp"))


def has_video(name):
    return bool(name) and os.path.exists(os.path.join(MEDIA_FS, f"{name}.mp4"))


def anchor(text):
    a = re.sub(r"[^\w\- ]", "", text.lower(), flags=re.UNICODE).strip().replace(" ", "-")
    return a


# ---------------------------------------------------------------- Markdown
def guide_md(lang):
    t = T[lang]
    out = [f"# {t['guide']}", "", f"[{t['other']}]({t['other_file']})", "", f"## {t['toc']}", ""]
    for ch in GENERAL[lang]:
        out.append(f"- [{ch['title']}](#{anchor(ch['title'])})")
    out.append(f"- [{t['puzzles']}](#{anchor(t['puzzles'])})")
    for i, p in enumerate(PUZZLES, 1):
        name = f"{i}. {p[lang]['name']}"
        out.append(f"  - [{p[lang]['name']}](#{anchor(name)})")
    out.append("")
    for ch in GENERAL[lang]:
        out += [f"## {ch['title']}", ""]
        if has_media(ch["media"]):
            out += [f"![{ch['title']}](media/{ch['media']}.webp)", ""]
        for para in ch["body"]:
            out += [para, ""]
    out += [f"## {t['puzzles']}", ""]
    for i, p in enumerate(PUZZLES, 1):
        d = p[lang]
        out += [f"### {i}. {d['name']}", ""]
        if has_media(p["media"]):
            out += [f"<img src=\"media/{p['media']}.webp\" width=\"420\" alt=\"{d['name']}\">", ""]
            if has_video(p["media"]):
                out += [f"[{t['video']}](media/{p['media']}.mp4)", ""]
        else:
            out += [f"*{t['soon']}*", ""]
        out += [f"**{t['what']}.** {d['what']}", "", f"**{t['play']}.** {d['play']}", "", f"**{t['setup']}:**", ""]
        out += [f"- {s}" for s in CHANGES[p["id"]][lang]["full"]]
        out.append("")
        if d.get("tip"):
            out += [f"> 💡 **{t['tip']}:** {d['tip']}", ""]
    return "\n".join(out).rstrip() + "\n"


# ---------------------------------------------------------------- HTML для журналов Foundry
def inline_html(s):
    s = s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    s = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", s)
    s = re.sub(r"\*(.+?)\*", r"<em>\1</em>", s)
    s = re.sub(r"`(.+?)`", r"<code>\1</code>", s)
    s = re.sub(r"\[(.+?)\]\((.+?)\)", r'<a href="\2">\1</a>', s)
    return s


def paras_html(lines):
    html, ol = [], []
    for line in lines:
        m = re.match(r"^\d+\.\s+(.*)$", line)
        if m:
            ol.append(f"<li>{inline_html(m.group(1))}</li>")
            continue
        if ol:
            html.append("<ol>" + "".join(ol) + "</ol>")
            ol = []
        html.append(f"<p>{inline_html(line)}</p>")
    if ol:
        html.append("<ol>" + "".join(ol) + "</ol>")
    return "".join(html)


def media_html(name, alt):
    if has_video(name):
        return f'<p style="text-align:center"><video src="modules/enigma-box/docs/media/{name}.mp4" controls style="max-width:100%"></video></p>'
    if not has_media(name):
        return ""
    return f'<p style="text-align:center"><img src="modules/enigma-box/docs/media/{name}.webp" alt="{alt}" style="max-width:100%;border:0"></p>'


def journal(lang):
    t = T[lang]
    pages = []
    sort = 100000
    for ch in GENERAL[lang]:
        pages.append({"name": ch["title"], "type": "text", "sort": sort,
                      "title": {"show": True, "level": 1},
                      "text": {"format": 1, "content": media_html(ch["media"], ch["title"]) + paras_html(ch["body"])}})
        sort += 100000
    for i, p in enumerate(PUZZLES, 1):
        d = p[lang]
        body = media_html(p["media"], d["name"]) or f"<p><em>{t['soon']}</em></p>"
        body += f"<p><strong>{t['what']}.</strong> {inline_html(d['what'])}</p>"
        body += f"<p><strong>{t['play']}.</strong> {inline_html(d['play'])}</p>"
        body += f"<p><strong>{t['setup']}:</strong></p><ul>" + "".join(f"<li>{inline_html(x)}</li>" for x in CHANGES[p["id"]][lang]["full"]) + "</ul>"
        if d.get("tip"):
            body += f"<blockquote><p>💡 <strong>{t['tip']}:</strong> {inline_html(d['tip'])}</p></blockquote>"
        pages.append({"name": f"{i}. {d['name']}", "type": "text", "sort": sort,
                      "title": {"show": True, "level": 1}, "text": {"format": 1, "content": body}})
        sort += 100000
    return {"name": t["guide"], "pages": pages}


def stamp(data):
    """Отпечаток содержимого: если текст руководства поменялся, компендиум в Foundry пересоберётся сам."""
    import hashlib
    h = hashlib.sha1(json.dumps(data, ensure_ascii=False, sort_keys=True).encode("utf-8")).hexdigest()[:12]
    data["flags"] = {"enigma-box": {"guideVersion": h}}
    return data


# ---------------------------------------------------------------- README
README_TEXT = {
    "en": {
        "title": "🧩 Enigma Box | Interactive Puzzles for Foundry VTT",
        "intro": "**Enigma Box** turns a lock-picking roll into a real puzzle. Players open a window with a mechanism — a lock, a fresco, scales, an alchemist's cauldron — and solve it together.",
        "features": ["**26 puzzle types** — from combination locks and levers to alchemy, star maps, tangrams and gears.",
                     "**Doors, loot and tiles** — a puzzle can guard a door, a chest or any tile.",
                     "**Works out of the box** — every puzzle ships with a playable example.",
                     "**Fully customizable** — your own images, texts, answers and difficulty.",
                     "**Shared progress** — all players see the same state; it survives closing the window.",
                     "**English and Russian**, switchable independently of Foundry's language."],
        "install_h": "Installation", "install": ["Paste this manifest URL into **Add-on Modules → Install Module**:", "", f"```\n{MANIFEST}\n```", "", "Requires [libWrapper](https://foundryvtt.com/packages/lib-wrapper). Recommended: [Monk's Active Tile Triggers](https://foundryvtt.com/packages/monks-active-tiles)."],
        "where_h": "Where puzzles activate",
        "where": "A puzzle can sit on a door, a token or a tile. Here is where to find its settings in each case.",
        "where_cells": [("setup-door", "🚪 Door", "Double-click a locked door → <b>Enigma Box</b> button in the window header. A player clicks the door and gets the puzzle; once it's solved, the door opens."),
                        ("chest-token", "💰 Token: chest, loot, altar", "Right-click the token → <b>Enigma Box</b> icon in the HUD. Players open the puzzle by double-clicking the token."),
                        ("setup-tile-matt", "🧱 Tile (MATT)", "Right-click the tile → <b>Enigma Box</b>, then add the <i>Run puzzle</i> action in MATT. The rest of the script runs after the solve.")],
        "where_how": "Every puzzle also has a window title, a flavour description and a target tile that fires after the solve.",
        "lang_h": "Module language",
        "lang": "**Game Settings → Enigma Box → Enigma Box Language.** By default the module follows Foundry's language; you can force Russian or English separately — puzzle windows, settings, MATT actions and the built-in examples all switch.",
        "changes": "You can change",
        "gallery_h": "Puzzles", "guide_h": "📖 Full guide", "guide": "Every puzzle, every setting, MATT and tips: **[docs/GUIDE.en.md](docs/GUIDE.en.md)**. The same guide is available inside Foundry as the **Enigma Box — Guide / Руководство** compendium.",
        "video": "🔊 with sound",
        "feedback": "Found a bug or have an idea for a new puzzle? Open an Issue!",
        "switch": "[🇷🇺 Читать на русском](README.ru.md)",
    },
    "ru": {
        "title": "🧩 Enigma Box | Интерактивные загадки для Foundry VTT",
        "intro": "**Enigma Box** превращает бросок на взлом в настоящую загадку. Игроки открывают окно с механизмом — замком, фреской, весами, котлом алхимика — и решают его вместе.",
        "features": ["**26 типов загадок** — от кодовых замков и рычагов до алхимии, звёздных карт, танграма и шестерёнок.",
                     "**Двери, лут и тайлы** — загадка может охранять дверь, сундук или любой тайл.",
                     "**Работает из коробки** — у каждой загадки есть готовый пример.",
                     "**Полностью настраивается** — свои картинки, тексты, ответы и сложность.",
                     "**Общий прогресс** — все игроки видят одно и то же, прогресс не теряется при закрытии окна.",
                     "**Русский и английский**, переключаются независимо от языка Foundry."],
        "install_h": "Установка", "install": ["Вставьте ссылку на манифест в **Add-on Modules → Install Module**:", "", f"```\n{MANIFEST}\n```", "", "Нужен [libWrapper](https://foundryvtt.com/packages/lib-wrapper). Рекомендуется [Monk's Active Tile Triggers](https://foundryvtt.com/packages/monks-active-tiles)."],
        "where_h": "Где активируются загадки",
        "where": "Загадку можно поставить на дверь, токен или тайл. Вот где найти её настройки в каждом случае.",
        "where_cells": [("setup-door", "🚪 Дверь", "Двойной клик по запертой двери → кнопка <b>Enigma Box</b> в заголовке окна. Игрок кликает по двери и получает загадку, после решения дверь открывается."),
                        ("chest-token", "💰 Токен: сундук, лут, алтарь", "Правый клик по токену → иконка <b>Enigma Box</b> в HUD. Игроки открывают загадку двойным кликом по токену."),
                        ("setup-tile-matt", "🧱 Тайл (MATT)", "Правый клик по тайлу → <b>Enigma Box</b>, затем в MATT действие <i>«Запустить загадку»</i>. Остальной сценарий выполнится после решения.")],
        "where_how": "У любой загадки есть ещё заголовок окна, художественное описание и тайл, который сработает после решения.",
        "lang_h": "Язык модуля",
        "lang": "**Настройки игры → Enigma Box → Язык интерфейса Enigma Box.** По умолчанию модуль говорит на языке Foundry, но можно отдельно включить русский или английский — переключатся окна загадок, настройки, действия MATT и готовые примеры.",
        "changes": "Можно менять",
        "gallery_h": "Загадки", "guide_h": "📖 Полное руководство", "guide": "Все загадки, все настройки, MATT и советы: **[docs/GUIDE.ru.md](docs/GUIDE.ru.md)**. То же руководство есть внутри Foundry — компендиум **Enigma Box — Guide / Руководство**.",
        "video": "🔊 со звуком",
        "feedback": "Нашли ошибку или есть идея новой загадки? Откройте Issue!",
        "switch": "[🇬🇧 Read in English](README.md)",
    },
}


def readme(lang):
    r = README_TEXT[lang]
    out = [r["switch"], "", f"# {r['title']}", "", r["intro"], ""]
    out += [f"- {f}" for f in r["features"]]
    out += ["", f"## {r['install_h']}", ""] + r["install"] + [""]
    out += [f"## {r['where_h']}", "", r["where"], "", "<table><tr>"]
    for media, head, text in r["where_cells"]:
        out.append(f"<td align=\"center\" valign=\"top\" width=\"33%\"><img src=\"docs/media/{media}.webp\" width=\"260\" alt=\"{head}\"><br><b>{head}</b><br><sub>{text}</sub></td>")
    out += ["</tr></table>", "", r["where_how"], ""]
    out += [f"### {r['lang_h']}", "", "<img src=\"docs/media/settings-language.webp\" width=\"420\" alt=\"" + r["lang_h"] + "\">", "", r["lang"], ""]
    out += [f"## {r['gallery_h']}", "", "<table>"]
    cells = []
    for i, p in enumerate(PUZZLES, 1):
        d = p[lang]
        img = f"<img src=\"docs/media/{p['media']}.webp\" width=\"320\" alt=\"{d['name']}\"><br>" if has_media(p["media"]) else ""
        vid = f"<a href=\"docs/media/{p['media']}.mp4\">{r['video']}</a><br>" if has_video(p["media"]) else ""
        cells.append(f"<td align=\"center\" valign=\"top\" width=\"50%\">{img}{vid}<b>{i}. {d['name']}</b><br><sub>{d['what']}</sub><br><sub><i>{r['changes']}: {CHANGES[p['id']][lang]['short']}</i></sub></td>")
    for k in range(0, len(cells), 2):
        out.append("<tr>" + "".join(cells[k:k + 2]) + "</tr>")
    out += ["</table>", "", f"## {r['guide_h']}", "", r["guide"], "", "---", "", r["feedback"], ""]
    return "\n".join(out)


def main():
    os.makedirs(os.path.join(ROOT, "guide"), exist_ok=True)
    for lang in ("ru", "en"):
        with open(os.path.join(ROOT, "docs", f"GUIDE.{lang}.md"), "w", encoding="utf-8") as f:
            f.write(guide_md(lang))
        with open(os.path.join(ROOT, "guide", f"guide.{lang}.json"), "w", encoding="utf-8") as f:
            json.dump(stamp(journal(lang)), f, ensure_ascii=False, indent=1)
    with open(os.path.join(ROOT, "README.md"), "w", encoding="utf-8") as f:
        f.write(readme("en"))
    with open(os.path.join(ROOT, "README.ru.md"), "w", encoding="utf-8") as f:
        f.write(readme("ru"))
    missing = [p["id"] for p in PUZZLES if not has_media(p["media"])]
    print("built; puzzles without animation:", ", ".join(missing))


if __name__ == "__main__":
    main()

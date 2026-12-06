# -*- coding: utf-8 -*-
"""
Что ГМ может менять в каждой загадке — сверено с полями настроек в scripts/app/*.js.
  full  — полный список для руководства и компендиума;
  short — одна строка для галереи в README.
Пункты из блока «Картинки и звуки» собраны в последнюю строку списка.
"""

CHANGES = {
    "item-lock": {
        "ru": {"full": ["Количество слотов — от 1 до 5.", "Название нужного предмета для каждого слота."],
               "short": "число слотов, нужные предметы"},
        "en": {"full": ["Number of slots — 1 to 5.", "The name of the required item for each slot."],
               "short": "number of slots, required items"},
    },
    "image-wheel": {
        "ru": {"full": ["Картинка фрески.", "Количество колец — от 2 до 6.", "Шагов на полный оборот — от 2 до 36 (больше шагов — сложнее).", "Нужно ли собрать картинку строго вертикально.", "В «Картинках и звуках»: фон."],
               "short": "картинка, число колец и шагов, вертикаль"},
        "en": {"full": ["Fresco image.", "Number of rings — 2 to 6.", "Steps per full turn — 2 to 36 (more steps, harder).", "Whether the picture must end upright.", "Under Images and sounds: background."],
               "short": "image, rings, steps, upright"},
    },
    "statue-rotator": {
        "ru": {"full": ["Количество статуй — от 1 до 5.", "Правильное положение каждой статуи: 0 — лицом, 1 — вправо, 2 — спиной, 3 — влево.", "В «Картинках и звуках»: четыре картинки каждой статуи (спереди, справа, сзади, слева) и звук поворота."],
               "short": "число статуй, верный поворот, свои статуи"},
        "en": {"full": ["Number of statues — 1 to 5.", "Correct facing for each statue: 0 front, 1 right, 2 back, 3 left.", "Under Images and sounds: four images of each statue (front, right, back, left) and the turn sound."],
               "short": "statues, correct facing, custom statues"},
    },
    "clock-puzzle": {
        "ru": {"full": ["Правильное время: положение часовой и минутной стрелки (1–12).", "В «Картинках и звуках»: циферблат, часовая и минутная стрелки."],
               "short": "правильное время, циферблат и стрелки"},
        "en": {"full": ["The correct time: hour and minute hand positions (1–12).", "Under Images and sounds: dial, hour hand and minute hand."],
               "short": "correct time, dial and hands"},
    },
    "lever-puzzle": {
        "ru": {"full": ["Количество рычагов — от 2 до 6.", "Количество положений у рычага — от 2 до 5.", "Правильное положение каждого рычага.", "В «Картинках и звуках»: ручка рычага."],
               "short": "число рычагов и положений, решение"},
        "en": {"full": ["Number of levers — 2 to 6.", "Positions per lever — 2 to 5.", "Correct position of each lever.", "Under Images and sounds: lever handle."],
               "short": "levers, positions, solution"},
    },
    "match-puzzle": {
        "ru": {"full": ["Количество персонажей — от 2 до 4.", "Количество строк фактов — от 1 до 3.", "Портрет каждого персонажа и факты о нём.", "В «Картинках и звуках»: рамка портрета и каменная плита."],
               "short": "персонажи, портреты, факты"},
        "en": {"full": ["Number of characters — 2 to 4.", "Number of fact rows — 1 to 3.", "Each character's portrait and facts.", "Under Images and sounds: portrait frame and stone slab."],
               "short": "characters, portraits, facts"},
    },
    "music-puzzle": {
        "ru": {"full": ["Количество кнопок — от 2 до 6.", "Правильная последовательность — номера кнопок через запятую.", "В «Картинках и звуках»: звук каждой кнопки."],
               "short": "число кнопок, последовательность, звуки"},
        "en": {"full": ["Number of buttons — 2 to 6.", "The correct sequence — button numbers, comma-separated.", "Under Images and sounds: each button's sound."],
               "short": "buttons, sequence, sounds"},
    },
    "cryptex-puzzle": {
        "ru": {"full": ["Количество цилиндров — от 1 до 6.", "Значения каждого цилиндра — буквы, слова или картинки через запятую.", "Правильное значение каждого цилиндра.", "В «Картинках и звуках»: крепление, фон и звук поворота."],
               "short": "цилиндры, их значения и ответ"},
        "en": {"full": ["Number of cylinders — 1 to 6.", "Each cylinder's values — letters, words or images, comma-separated.", "The correct value of each cylinder.", "Under Images and sounds: bracket, background and turn sound."],
               "short": "cylinders, values, answer"},
    },
    "timeline-puzzle": {
        "ru": {"full": ["Количество книг — от 2 до 12.", "Надпись на корешке каждой книги — в правильном порядке.", "В «Картинках и звуках»: обложка каждой книги и текстуры полки."],
               "short": "число книг, надписи, обложки"},
        "en": {"full": ["Number of books — 2 to 12.", "Each spine's text — in the correct order.", "Under Images and sounds: each book's cover and the shelf textures."],
               "short": "books, spine texts, covers"},
    },
    "password-puzzle": {
        "ru": {"full": ["Правильный код — цифры 0–9 любой длины.", "В «Картинках и звуках»: фон, кнопка и своя иконка для каждой цифры."],
               "short": "код, иконки вместо цифр"},
        "en": {"full": ["The correct code — digits 0–9, any length.", "Under Images and sounds: background, button and a custom icon for each digit."],
               "short": "code, icons instead of digits"},
    },
    "text-password": {
        "ru": {"full": ["Правильный пароль.", "Учитывать ли регистр букв.", "Подсказка внутри поля ввода.", "В «Картинках и звуках»: фон панели."],
               "short": "пароль, регистр, подсказка"},
        "en": {"full": ["The correct password.", "Whether letter case matters.", "Placeholder text inside the field.", "Under Images and sounds: panel background."],
               "short": "password, case, placeholder"},
    },
    "mirror-puzzle": {
        "ru": {"full": ["Строка источника слева и приёмника справа — от 1 до 5.", "Где стоят зеркала: «строка-колонка» через запятую.", "В «Картинках и звуках»: поле, источник, приёмник, зеркало и луч."],
               "short": "источник, приёмник, расстановка зеркал"},
        "en": {"full": ["Source row on the left and receiver row on the right — 1 to 5.", "Where the mirrors stand: “row-column”, comma-separated.", "Under Images and sounds: field, source, receiver, mirror and beam."],
               "short": "source, receiver, mirror layout"},
    },
    "pipe-puzzle": {
        "ru": {"full": ["Сложность: лёгкая (4×3), средняя (5×4, одно ответвление), сложная (6×5, несколько ответвлений).", "Поле каждый раз собирается заново и всегда решаемо.", "В «Картинках и звуках»: звук поворота трубы."],
               "short": "сложность (поле всегда новое)"},
        "en": {"full": ["Difficulty: easy (4×3), medium (5×4, one branch), hard (6×5, several branches).", "The field is generated anew each time and is always solvable.", "Under Images and sounds: pipe turn sound."],
               "short": "difficulty (new field every time)"},
    },
    "mosaic-note": {
        "ru": {"full": ["Картинка, которую нужно собрать.", "Материал: стекло, камень, бумага или ровные квадраты — от него зависит форма осколков.", "Число строк и столбцов — от 2 до 6.", "Повёрнуты ли куски (тогда их нужно ещё и вращать)."],
               "short": "картинка, материал осколков, размер, поворот"},
        "en": {"full": ["The image to assemble.", "Material: glass, stone, paper or plain squares — it sets the shape of the shards.", "Rows and columns — 2 to 6.", "Whether pieces are rotated (then they must be turned too)."],
               "short": "image, shard material, size, rotation"},
    },
    "lockpick-puzzle": {
        "ru": {"full": ["Количество штифтов — от 3 до 7.", "Сколько штифтов «свободные» (их двигает только отмычка, без соседей).", "Подсвечивать ли свободные штифты.", "В «Картинках и звуках»: фон и звук штифта."],
               "short": "число штифтов, свободные штифты"},
        "en": {"full": ["Number of pins — 3 to 7.", "How many pins are “free” (they move alone, without neighbours).", "Whether free pins are highlighted.", "Under Images and sounds: background and pin sound."],
               "short": "pins, free pins"},
    },
    "cipher-puzzle": {
        "ru": {"full": ["Фраза, которую нужно расшифровать.", "Для каждой буквы — свой символ или своя картинка (поля появляются сами, когда вы меняете фразу).", "В «Картинках и звуках»: фон бумаги и размер символов."],
               "short": "фраза, символ или картинка для каждой буквы"},
        "en": {"full": ["The phrase to decode.", "A symbol or an image for each letter (the fields appear by themselves when you change the phrase).", "Under Images and sounds: paper background and symbol size."],
               "short": "phrase, a symbol or image per letter"},
    },
    "scale-puzzle": {
        "ru": {"full": ["Режим: уравновесить чаши, набрать вес на левой или правой чаше, уравновесить груз-образец.", "Целевой вес (для режимов с весом).", "Гири: «картинка:вес» через запятую — вес не обязан совпадать с размером гири.", "Нужно ли положить все гири, сколько гирь помещается на чашу, скрыть ли веса.", "В «Картинках и звуках»: фон, стойка, коромысло, чаши и картинка груза-образца."],
               "short": "режим, целевой вес, гири и их вес"},
        "en": {"full": ["Mode: balance the pans, reach a weight on the left or right pan, balance a sample weight.", "Target weight (for weight modes).", "Weights: “image:weight”, comma-separated — the weight doesn't have to match the size.", "Whether all weights must be used, how many fit on a pan, whether values are hidden.", "Under Images and sounds: background, stand, beam, pans and the sample weight image."],
               "short": "mode, target weight, weights"},
    },
    "alchemy-puzzle": {
        "ru": {"full": ["Реагенты: «Название | бутыль 1–8 (или банка, мешочек) | #цвет», по одному в строке.", "Рецепт: по шагу в строке, повтор — x2.", "Важен ли порядок шагов, видна ли ошибка сразу или только в конце, показывать ли лишние действия.", "Название и цвет готового зелья.", "В «Картинках и звуках»: котёл, фон стола, звук добавления."],
               "short": "реагенты, рецепт, порядок, готовое зелье"},
        "en": {"full": ["Reagents: “Name | bottle 1–8 (or jar, pouch) | #colour”, one per line.", "Recipe: one step per line, repeats as x2.", "Whether order matters, whether a mistake shows at once or only at the end, whether extra actions are shown.", "Name and colour of the finished potion.", "Under Images and sounds: cauldron, table background, pour sound."],
               "short": "reagents, recipe, order, result"},
    },
    "star-map": {
        "ru": {"full": ["Созвездие: Большой Ковш, Кассиопея, Орион, Лебедь, Северная Корона, Скорпион или своё (координаты звёзд и связи).", "Сложность: число лишних звёзд и поворот созвездия.", "Показывать ли набросок-подсказку и подпись к нему.", "В «Картинках и звуках»: фон неба."],
               "short": "созвездие (6 готовых или своё), сложность, набросок"},
        "en": {"full": ["Constellation: Big Dipper, Cassiopeia, Orion, Cygnus, Corona Borealis, Scorpius or a custom one (star coordinates and links).", "Difficulty: number of decoy stars and rotation.", "Whether to show the sketch hint and its caption.", "Under Images and sounds: sky background."],
               "short": "constellation (6 built-in or custom), difficulty, sketch"},
    },
    "logic-grid": {
        "ru": {"full": ["Места — через «|» (например: Слева | В центре | Справа).", "Категории: «Название: элемент | элемент…» — элементы в правильном порядке мест.", "Улики — по одной в строке.", "Кнопка «Проверить», которая показывает число верных клеток.", "В «Картинках и звуках»: фон листа с уликами."],
               "short": "места, категории, улики"},
        "en": {"full": ["Places — separated by “|” (e.g. Left | Middle | Right).", "Categories: “Name: item | item…” — items in the correct order of places.", "Clues — one per line.", "A Check button that shows how many cells are right.", "Under Images and sounds: clue sheet background."],
               "short": "places, categories, clues"},
    },
    "music-box": {
        "ru": {"full": ["Мелодия: ноты через пробел (C D E или до ре ми, диезы, октавы, пауза «-»).", "Звукоряд — какие ноты есть на гребёнке (лишние усложняют).", "Темп.", "Может ли игрок «напеть» оригинал.", "Подписи нот: до-ре-ми, C-D-E или без подписей."],
               "short": "мелодия, звукоряд, темп, подписи нот"},
        "en": {"full": ["Melody: notes separated by spaces (C D E, sharps, octaves, rest “-”).", "Scale — which notes the comb has (extra ones make it harder).", "Tempo.", "Whether players can hum the original.", "Note labels: do-re-mi, C-D-E or none."],
               "short": "melody, scale, tempo, note labels"},
    },
    "spot-difference": {
        "ru": {"full": ["Режим: найти отличия (две картинки) или найти предметы (одна картинка и список).", "Картинки и список предметов.", "Зоны ГМ отмечает прямо в окне загадки кнопкой «Разметить».", "Лимит промахов."],
               "short": "режим, свои картинки, зоны, лимит промахов"},
        "en": {"full": ["Mode: spot the differences (two images) or find objects (one image and a list).", "Images and the object list.", "The GM marks zones right in the puzzle window with Mark zones.", "Miss limit."],
               "short": "mode, own images, zones, miss limit"},
    },
    "rune-plates": {
        "ru": {"full": ["Размер: 3×3, 4×4 или 5×5.", "Какие плиты переключаются: соседи по сторонам, по диагонали или вся строка и столбец.", "Показывать ли счётчик ходов.", "Свои картинки вместо рун — для каждой плиты.", "В «Картинках и звуках»: фон пола и звук плиты."],
               "short": "размер, правило переключения, свои руны"},
        "en": {"full": ["Size: 3×3, 4×4 or 5×5.", "Which plates toggle: side neighbours, diagonals, or the whole row and column.", "Whether to show the move counter.", "Custom images instead of runes — for each plate.", "Under Images and sounds: floor background and plate sound."],
               "short": "size, toggle rule, custom runes"},
    },
    "sliding-tiles": {
        "ru": {"full": ["Картинка.", "Размер: 3×3, 4×4 или 5×5.", "Номера на плитках и образец в углу.", "В «Картинках и звуках»: звук сдвига."],
               "short": "картинка, размер, номера, образец"},
        "en": {"full": ["Image.", "Size: 3×3, 4×4 or 5×5.", "Numbers on tiles and a reference picture.", "Under Images and sounds: slide sound."],
               "short": "image, size, numbers, reference"},
    },
    "tangram": {
        "ru": {"full": ["Фигура: квадрат или своя — ГМ складывает её прямо в окне загадки («Записать фигуру» → «Сохранить фигуру»).", "Подпись к силуэту.", "Контуры деталей внутри силуэта — для облегчения."],
               "short": "фигура (своя — прямо в окне), подпись, контуры"},
        "en": {"full": ["Figure: a square or a custom one — the GM builds it right in the puzzle window (Record figure → Save figure).", "Silhouette caption.", "Piece outlines inside the silhouette — to make it easier."],
               "short": "figure (custom right in the window), caption, outlines"},
    },
    "gears": {
        "ru": {"full": ["Сложность: 2, 3 или 4 шестерни в цепочке и число лишних осей и шестерён.", "Режим фаз: цветные шестерни нужно ставить в тайном порядке, порядок цветов задаёт ГМ.", "В «Картинках и звуках»: фон и звук шестерни."],
               "short": "сложность, режим фаз с порядком цветов"},
        "en": {"full": ["Difficulty: 2, 3 or 4 gears in the chain plus the number of decoy axles and gears.", "Phase mode: coloured gears must go in a secret order; the GM sets the colour order.", "Under Images and sounds: background and gear sound."],
               "short": "difficulty, phase mode with colour order"},
    },
}

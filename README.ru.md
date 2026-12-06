[🇬🇧 Read in English](README.md)

# 🧩 Enigma Box | Интерактивные загадки для Foundry VTT

**Enigma Box** превращает бросок на взлом в настоящую загадку. Игроки открывают окно с механизмом — замком, фреской, весами, котлом алхимика — и решают его вместе.

- **26 типов загадок** — от кодовых замков и рычагов до алхимии, звёздных карт, танграма и шестерёнок.
- **Двери, лут и тайлы** — загадка может охранять дверь, сундук или любой тайл.
- **Работает из коробки** — у каждой загадки есть готовый пример.
- **Полностью настраивается** — свои картинки, тексты, ответы и сложность.
- **Общий прогресс** — все игроки видят одно и то же, прогресс не теряется при закрытии окна.
- **Русский и английский**, переключаются независимо от языка Foundry.

## Установка

Вставьте ссылку на манифест в **Add-on Modules → Install Module**:

```
https://github.com/disissnek/Enigma-Box/releases/latest/download/module.json
```

Нужен [libWrapper](https://foundryvtt.com/packages/lib-wrapper). Рекомендуется [Monk's Active Tile Triggers](https://foundryvtt.com/packages/monks-active-tiles).

## Где активируются загадки

Загадку можно поставить на дверь, токен или тайл. Вот где найти её настройки в каждом случае.

<table><tr>
<td align="center" valign="top" width="33%"><img src="docs/media/setup-door.webp" width="260" alt="🚪 Дверь"><br><b>🚪 Дверь</b><br><sub>Двойной клик по запертой двери → кнопка <b>Enigma Box</b> в заголовке окна. Игрок кликает по двери и получает загадку, после решения дверь открывается.</sub></td>
<td align="center" valign="top" width="33%"><img src="docs/media/chest-token.webp" width="260" alt="💰 Токен: сундук, лут, алтарь"><br><b>💰 Токен: сундук, лут, алтарь</b><br><sub>Правый клик по токену → иконка <b>Enigma Box</b> в HUD. Игроки открывают загадку двойным кликом по токену.</sub></td>
<td align="center" valign="top" width="33%"><img src="docs/media/setup-tile-matt.webp" width="260" alt="🧱 Тайл (MATT)"><br><b>🧱 Тайл (MATT)</b><br><sub>Правый клик по тайлу → <b>Enigma Box</b>, затем в MATT действие <i>«Запустить загадку»</i>. Остальной сценарий выполнится после решения.</sub></td>
</tr></table>

У любой загадки есть ещё заголовок окна, художественное описание и тайл, который сработает после решения.

### Язык модуля

<img src="docs/media/settings-language.webp" width="420" alt="Язык модуля">

**Настройки игры → Enigma Box → Язык интерфейса Enigma Box.** По умолчанию модуль говорит на языке Foundry, но можно отдельно включить русский или английский — переключатся окна загадок, настройки, действия MATT и готовые примеры.

## Загадки

<table>
<tr><td align="center" valign="top" width="50%"><img src="docs/media/item-lock.webp" width="320" alt="Предметные слоты"><br><b>1. Предметные слоты</b><br><sub>Замок открывается, если положить в слоты нужные предметы.</sub><br><sub><i>Можно менять: число слотов, нужные предметы</i></sub></td><td align="center" valign="top" width="50%"><img src="docs/media/image-wheel.webp" width="320" alt="Фреска (вращающиеся кольца)"><br><b>2. Фреска (вращающиеся кольца)</b><br><sub>Картинка разрезана на концентрические кольца, повёрнутые в разные стороны.</sub><br><sub><i>Можно менять: картинка, число колец и шагов, вертикаль</i></sub></td></tr>
<tr><td align="center" valign="top" width="50%"><img src="docs/media/statues.webp" width="320" alt="Статуи"><br><b>3. Статуи</b><br><sub>Несколько статуй нужно развернуть в правильные стороны.</sub><br><sub><i>Можно менять: число статуй, верный поворот, свои статуи</i></sub></td><td align="center" valign="top" width="50%"><img src="docs/media/clock.webp" width="320" alt="Старинные часы"><br><b>4. Старинные часы</b><br><sub>Нужно выставить на часах нужное время.</sub><br><sub><i>Можно менять: правильное время, циферблат и стрелки</i></sub></td></tr>
<tr><td align="center" valign="top" width="50%"><img src="docs/media/levers.webp" width="320" alt="Рычаги"><br><b>5. Рычаги</b><br><sub>Панель рычагов, каждый с несколькими положениями.</sub><br><sub><i>Можно менять: число рычагов и положений, решение</i></sub></td><td align="center" valign="top" width="50%"><img src="docs/media/match.webp" width="320" alt="Сопоставление фактов"><br><b>6. Сопоставление фактов</b><br><sub>Портреты персонажей и таблички с фактами о них.</sub><br><sub><i>Можно менять: персонажи, портреты, факты</i></sub></td></tr>
<tr><td align="center" valign="top" width="50%"><img src="docs/media/music-puzzle.webp" width="320" alt="Музыкальная последовательность"><br><a href="docs/media/music-puzzle.mp4">🔊 со звуком</a><br><b>7. Музыкальная последовательность</b><br><sub>Кнопки, каждая со своим звуком.</sub><br><sub><i>Можно менять: число кнопок, последовательность, звуки</i></sub></td><td align="center" valign="top" width="50%"><img src="docs/media/cryptex.webp" width="320" alt="Криптекс"><br><b>8. Криптекс</b><br><sub>Кодовый замок из вращающихся цилиндров.</sub><br><sub><i>Можно менять: цилиндры, их значения и ответ</i></sub></td></tr>
<tr><td align="center" valign="top" width="50%"><img src="docs/media/timeline.webp" width="320" alt="Книжная полка"><br><b>9. Книжная полка</b><br><sub>Книги нужно расставить в правильном порядке.</sub><br><sub><i>Можно менять: число книг, надписи, обложки</i></sub></td><td align="center" valign="top" width="50%"><img src="docs/media/keypad.webp" width="320" alt="Цифровая панель"><br><b>10. Цифровая панель</b><br><sub>Кнопочная панель с экраном.</sub><br><sub><i>Можно менять: код, иконки вместо цифр</i></sub></td></tr>
<tr><td align="center" valign="top" width="50%"><img src="docs/media/text-password.webp" width="320" alt="Парольная панель"><br><b>11. Парольная панель</b><br><sub>Поле для ввода слова-пароля.</sub><br><sub><i>Можно менять: пароль, регистр, подсказка</i></sub></td><td align="center" valign="top" width="50%"><img src="docs/media/mirrors.webp" width="320" alt="Световые зеркала"><br><b>12. Световые зеркала</b><br><sub>Поле 5×5 с зеркалами, источником света и кристаллом-приёмником.</sub><br><sub><i>Можно менять: источник, приёмник, расстановка зеркал</i></sub></td></tr>
<tr><td align="center" valign="top" width="50%"><img src="docs/media/pipe-puzzle.webp" width="320" alt="Трубы"><br><b>13. Трубы</b><br><sub>Поле из труб между вентилем и сливом.</sub><br><sub><i>Можно менять: сложность (поле всегда новое)</i></sub></td><td align="center" valign="top" width="50%"><img src="docs/media/mosaic-note.webp" width="320" alt="Мозаика / осколки / рваная записка"><br><b>14. Мозаика / осколки / рваная записка</b><br><sub>Разбитая картинка: стекло, камень, бумага или ровные квадраты.</sub><br><sub><i>Можно менять: картинка, материал осколков, размер, поворот</i></sub></td></tr>
<tr><td align="center" valign="top" width="50%"><img src="docs/media/lockpick-puzzle.webp" width="320" alt="Взлом замка"><br><b>15. Взлом замка</b><br><sub>Подпружиненные штифты разной длины.</sub><br><sub><i>Можно менять: число штифтов, свободные штифты</i></sub></td><td align="center" valign="top" width="50%"><img src="docs/media/cipher-puzzle.webp" width="320" alt="Дешифровка"><br><b>16. Дешифровка</b><br><sub>Фраза, где каждая буква заменена символом или картинкой.</sub><br><sub><i>Можно менять: фраза, символ или картинка для каждой буквы</i></sub></td></tr>
<tr><td align="center" valign="top" width="50%"><img src="docs/media/scale-puzzle.webp" width="320" alt="Весы"><br><b>17. Весы</b><br><sub>Весы и набор гирь. Надписи на гирях не всегда говорят правду.</sub><br><sub><i>Можно менять: режим, целевой вес, гири и их вес</i></sub></td><td align="center" valign="top" width="50%"><img src="docs/media/alchemy-puzzle.webp" width="320" alt="Алхимия"><br><b>18. Алхимия</b><br><sub>Котёл и полка с реагентами.</sub><br><sub><i>Можно менять: реагенты, рецепт, порядок, готовое зелье</i></sub></td></tr>
<tr><td align="center" valign="top" width="50%"><img src="docs/media/star-map.webp" width="320" alt="Звёздная карта"><br><b>19. Звёздная карта</b><br><sub>Ночное небо, где среди ложных звёзд спрятано созвездие.</sub><br><sub><i>Можно менять: созвездие (6 готовых или своё), сложность, набросок</i></sub></td><td align="center" valign="top" width="50%"><img src="docs/media/logic-grid.webp" width="320" alt="Логическая таблица"><br><b>20. Логическая таблица</b><br><sub>Таблица мест и категорий плюс лист улик.</sub><br><sub><i>Можно менять: места, категории, улики</i></sub></td></tr>
<tr><td align="center" valign="top" width="50%"><img src="docs/media/music-box.webp" width="320" alt="Музыкальная шкатулка"><br><a href="docs/media/music-box.mp4">🔊 со звуком</a><br><b>21. Музыкальная шкатулка</b><br><sub>Латунный барабан со штифтами и гребёнка нот.</sub><br><sub><i>Можно менять: мелодия, звукоряд, темп, подписи нот</i></sub></td><td align="center" valign="top" width="50%"><img src="docs/media/spot-difference.webp" width="320" alt="Портреты с изъяном"><br><b>22. Портреты с изъяном</b><br><sub>Найти отличия между двумя картинами или найти предметы на одной.</sub><br><sub><i>Можно менять: режим, свои картинки, зоны, лимит промахов</i></sub></td></tr>
<tr><td align="center" valign="top" width="50%"><img src="docs/media/rune-plates.webp" width="320" alt="Рунические плиты"><br><b>23. Рунические плиты</b><br><sub>Плиты с рунами: каждая переключает себя и соседей.</sub><br><sub><i>Можно менять: размер, правило переключения, свои руны</i></sub></td><td align="center" valign="top" width="50%"><img src="docs/media/sliding-tiles.webp" width="320" alt="Сдвижные плитки"><br><b>24. Сдвижные плитки</b><br><sub>Классические «пятнашки» с картинкой.</sub><br><sub><i>Можно менять: картинка, размер, номера, образец</i></sub></td></tr>
<tr><td align="center" valign="top" width="50%"><img src="docs/media/tangram.webp" width="320" alt="Танграм"><br><b>25. Танграм</b><br><sub>Силуэт, который нужно сложить из семи деталей.</sub><br><sub><i>Можно менять: фигура (своя — прямо в окне), подпись, контуры</i></sub></td><td align="center" valign="top" width="50%"><img src="docs/media/gears.webp" width="320" alt="Шестерёнки"><br><b>26. Шестерёнки</b><br><sub>Оси, ведущая шестерня с рукоятью и ведомая со стрелкой.</sub><br><sub><i>Можно менять: сложность, режим фаз с порядком цветов</i></sub></td></tr>
</table>

## 📖 Полное руководство

Все загадки, все настройки, MATT и советы: **[docs/GUIDE.ru.md](docs/GUIDE.ru.md)**. То же руководство есть внутри Foundry — компендиум **Enigma Box — Guide / Руководство**.

---

Нашли ошибку или есть идея новой загадки? Откройте Issue!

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

## Двери, лут и тайлы

Enigma Box работает с тремя видами объектов — загадку можно поставить туда, где она нужна по сюжету.

<table><tr>
<td align="center" valign="top" width="33%"><img src="docs/media/setup-door.webp" width="260" alt="🚪 Двери"><br><b>🚪 Двери</b><br><sub>Запертая дверь откроется, только когда загадку решат.</sub></td>
<td align="center" valign="top" width="33%"><img src="docs/media/chest-token.webp" width="260" alt="💰 Лут и сундуки"><br><b>💰 Лут и сундуки</b><br><sub>Двойной клик по токену — сундуку, шкатулке, алтарю — открывает его загадку.</sub></td>
<td align="center" valign="top" width="33%"><img src="docs/media/setup-tile-matt.webp" width="260" alt="🧱 Тайлы (MATT)"><br><b>🧱 Тайлы (MATT)</b><br><sub>Сценарий тайла ждёт решения, а потом открывает тайник, телепортирует или выдаёт предмет.</sub></td>
</tr></table>

Настройка занимает минуту: настройки объекта → **Enigma Box** → включить загадку, выбрать тип, настроить, сохранить.

## Загадки

<table>
<tr><td align="center" valign="top" width="50%"><img src="docs/media/item-lock.webp" width="320" alt="Предметные слоты"><br><b>1. Предметные слоты</b><br><sub>Замок открывается, если положить в слоты нужные предметы.</sub></td><td align="center" valign="top" width="50%"><img src="docs/media/image-wheel.webp" width="320" alt="Фреска (вращающиеся кольца)"><br><b>2. Фреска (вращающиеся кольца)</b><br><sub>Картинка разрезана на концентрические кольца, повёрнутые в разные стороны.</sub></td></tr>
<tr><td align="center" valign="top" width="50%"><img src="docs/media/statues.webp" width="320" alt="Статуи"><br><b>3. Статуи</b><br><sub>Несколько статуй нужно развернуть в правильные стороны.</sub></td><td align="center" valign="top" width="50%"><img src="docs/media/clock.webp" width="320" alt="Старинные часы"><br><b>4. Старинные часы</b><br><sub>Нужно выставить на часах нужное время.</sub></td></tr>
<tr><td align="center" valign="top" width="50%"><img src="docs/media/levers.webp" width="320" alt="Рычаги"><br><b>5. Рычаги</b><br><sub>Панель рычагов, каждый с несколькими положениями.</sub></td><td align="center" valign="top" width="50%"><img src="docs/media/match.webp" width="320" alt="Сопоставление фактов"><br><b>6. Сопоставление фактов</b><br><sub>Портреты персонажей и таблички с фактами о них.</sub></td></tr>
<tr><td align="center" valign="top" width="50%"><img src="docs/media/music-puzzle.webp" width="320" alt="Музыкальная последовательность"><br><a href="docs/media/music-puzzle.mp4">🔊 со звуком</a><br><b>7. Музыкальная последовательность</b><br><sub>Кнопки, каждая со своим звуком.</sub></td><td align="center" valign="top" width="50%"><img src="docs/media/cryptex.webp" width="320" alt="Криптекс"><br><b>8. Криптекс</b><br><sub>Кодовый замок из вращающихся цилиндров.</sub></td></tr>
<tr><td align="center" valign="top" width="50%"><img src="docs/media/timeline.webp" width="320" alt="Книжная полка"><br><b>9. Книжная полка</b><br><sub>Книги нужно расставить в правильном порядке.</sub></td><td align="center" valign="top" width="50%"><img src="docs/media/keypad.webp" width="320" alt="Цифровая панель"><br><b>10. Цифровая панель</b><br><sub>Кнопочная панель с экраном.</sub></td></tr>
<tr><td align="center" valign="top" width="50%"><img src="docs/media/text-password.webp" width="320" alt="Парольная панель"><br><b>11. Парольная панель</b><br><sub>Поле для ввода слова-пароля.</sub></td><td align="center" valign="top" width="50%"><img src="docs/media/mirrors.webp" width="320" alt="Световые зеркала"><br><b>12. Световые зеркала</b><br><sub>Поле 5×5 с зеркалами, источником света и кристаллом-приёмником.</sub></td></tr>
<tr><td align="center" valign="top" width="50%"><b>13. Трубы</b><br><sub>Поле из труб между вентилем и сливом.</sub></td><td align="center" valign="top" width="50%"><b>14. Мозаика / осколки / рваная записка</b><br><sub>Разбитая картинка: стекло, камень, бумага или ровные квадраты.</sub></td></tr>
<tr><td align="center" valign="top" width="50%"><b>15. Взлом замка</b><br><sub>Подпружиненные штифты разной длины.</sub></td><td align="center" valign="top" width="50%"><b>16. Дешифровка</b><br><sub>Фраза, где каждая буква заменена символом или картинкой.</sub></td></tr>
<tr><td align="center" valign="top" width="50%"><b>17. Весы</b><br><sub>Весы и набор гирь. Надписи на гирях не всегда говорят правду.</sub></td><td align="center" valign="top" width="50%"><b>18. Алхимия</b><br><sub>Котёл и полка с реагентами.</sub></td></tr>
<tr><td align="center" valign="top" width="50%"><b>19. Звёздная карта</b><br><sub>Ночное небо, где среди ложных звёзд спрятано созвездие.</sub></td><td align="center" valign="top" width="50%"><b>20. Логическая таблица</b><br><sub>Таблица мест и категорий плюс лист улик.</sub></td></tr>
<tr><td align="center" valign="top" width="50%"><b>21. Музыкальная шкатулка</b><br><sub>Латунный барабан со штифтами и гребёнка нот.</sub></td><td align="center" valign="top" width="50%"><b>22. Портреты с изъяном</b><br><sub>Найти отличия между двумя картинами или найти предметы на одной.</sub></td></tr>
<tr><td align="center" valign="top" width="50%"><b>23. Рунические плиты</b><br><sub>Плиты с рунами: каждая переключает себя и соседей.</sub></td><td align="center" valign="top" width="50%"><b>24. Сдвижные плитки</b><br><sub>Классические «пятнашки» с картинкой.</sub></td></tr>
<tr><td align="center" valign="top" width="50%"><b>25. Танграм</b><br><sub>Силуэт, который нужно сложить из семи деталей.</sub></td><td align="center" valign="top" width="50%"><b>26. Шестерёнки</b><br><sub>Оси, ведущая шестерня с рукоятью и ведомая со стрелкой.</sub></td></tr>
</table>

## 📖 Полное руководство

Все загадки, все настройки, MATT и советы: **[docs/GUIDE.ru.md](docs/GUIDE.ru.md)**. То же руководство есть внутри Foundry — компендиум **Enigma Box — Guide / Руководство**.

---

Нашли ошибку или есть идея новой загадки? Откройте Issue!

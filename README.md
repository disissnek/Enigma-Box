[🇷🇺 Читать на русском](README.ru.md)

# 🧩 Enigma Box | Interactive Puzzles for Foundry VTT

**Enigma Box** turns a lock-picking roll into a real puzzle. Players open a window with a mechanism — a lock, a fresco, scales, an alchemist's cauldron — and solve it together.

- **26 puzzle types** — from combination locks and levers to alchemy, star maps, tangrams and gears.
- **Doors, loot and tiles** — a puzzle can guard a door, a chest or any tile.
- **Works out of the box** — every puzzle ships with a playable example.
- **Fully customizable** — your own images, texts, answers and difficulty.
- **Shared progress** — all players see the same state; it survives closing the window.
- **English and Russian**, switchable independently of Foundry's language.

## Installation

Paste this manifest URL into **Add-on Modules → Install Module**:

```
https://github.com/disissnek/Enigma-Box/releases/latest/download/module.json
```

Requires [libWrapper](https://foundryvtt.com/packages/lib-wrapper). Recommended: [Monk's Active Tile Triggers](https://foundryvtt.com/packages/monks-active-tiles).

## Doors, loot and tiles

Enigma Box works with three kinds of objects — put a puzzle wherever the story needs it.

<table><tr>
<td align="center" valign="top" width="33%"><img src="docs/media/setup-door.webp" width="260" alt="🚪 Doors"><br><b>🚪 Doors</b><br><sub>A locked door opens only when the puzzle is solved.</sub></td>
<td align="center" valign="top" width="33%"><img src="docs/media/chest-token.webp" width="260" alt="💰 Loot and chests"><br><b>💰 Loot and chests</b><br><sub>Double-click a token — a chest, a casket, an altar — to open its puzzle.</sub></td>
<td align="center" valign="top" width="33%"><img src="docs/media/setup-tile-matt.webp" width="260" alt="🧱 Tiles (MATT)"><br><b>🧱 Tiles (MATT)</b><br><sub>The tile's script waits for the solve, then opens a secret wall, teleports or gives an item.</sub></td>
</tr></table>

Setup takes a minute: open the object's settings → **Enigma Box** → enable the puzzle, pick a type, configure it, save.

## Puzzles

<table>
<tr><td align="center" valign="top" width="50%"><img src="docs/media/item-lock.webp" width="320" alt="Item Slots"><br><b>1. Item Slots</b><br><sub>The lock opens when the right items are placed in its slots.</sub></td><td align="center" valign="top" width="50%"><img src="docs/media/image-wheel.webp" width="320" alt="Fresco (Rotating Rings)"><br><b>2. Fresco (Rotating Rings)</b><br><sub>An image cut into concentric rings, each turned a different way.</sub></td></tr>
<tr><td align="center" valign="top" width="50%"><img src="docs/media/statues.webp" width="320" alt="Statues"><br><b>3. Statues</b><br><sub>Several statues must be turned to face the right directions.</sub></td><td align="center" valign="top" width="50%"><img src="docs/media/clock.webp" width="320" alt="Antique Clock"><br><b>4. Antique Clock</b><br><sub>Set the clock to the right time.</sub></td></tr>
<tr><td align="center" valign="top" width="50%"><img src="docs/media/levers.webp" width="320" alt="Lever Panel"><br><b>5. Lever Panel</b><br><sub>A panel of levers, each with several positions.</sub></td><td align="center" valign="top" width="50%"><img src="docs/media/match.webp" width="320" alt="Fact Matching"><br><b>6. Fact Matching</b><br><sub>Character portraits and plaques with facts about them.</sub></td></tr>
<tr><td align="center" valign="top" width="50%"><img src="docs/media/music-puzzle.webp" width="320" alt="Musical Sequence"><br><a href="docs/media/music-puzzle.mp4">🔊 with sound</a><br><b>7. Musical Sequence</b><br><sub>Buttons, each with its own sound.</sub></td><td align="center" valign="top" width="50%"><img src="docs/media/cryptex.webp" width="320" alt="Cryptex"><br><b>8. Cryptex</b><br><sub>A combination lock of rotating cylinders.</sub></td></tr>
<tr><td align="center" valign="top" width="50%"><img src="docs/media/timeline.webp" width="320" alt="Bookshelf Timeline"><br><b>9. Bookshelf Timeline</b><br><sub>Books must be arranged in the right order.</sub></td><td align="center" valign="top" width="50%"><img src="docs/media/keypad.webp" width="320" alt="Numeric Keypad"><br><b>10. Numeric Keypad</b><br><sub>A button panel with a display.</sub></td></tr>
<tr><td align="center" valign="top" width="50%"><img src="docs/media/text-password.webp" width="320" alt="Password Panel"><br><b>11. Password Panel</b><br><sub>A field for a password word.</sub></td><td align="center" valign="top" width="50%"><img src="docs/media/mirrors.webp" width="320" alt="Light Mirrors"><br><b>12. Light Mirrors</b><br><sub>A 5×5 field with mirrors, a light source and a crystal receiver.</sub></td></tr>
<tr><td align="center" valign="top" width="50%"><b>13. Pipes</b><br><sub>A field of pipes between a valve and a drain.</sub></td><td align="center" valign="top" width="50%"><b>14. Mosaic / Shards / Torn Note</b><br><sub>A broken picture: glass, stone, paper or even squares.</sub></td></tr>
<tr><td align="center" valign="top" width="50%"><b>15. Lockpicking</b><br><sub>Spring-loaded pins of different lengths.</sub></td><td align="center" valign="top" width="50%"><b>16. Cipher</b><br><sub>A phrase where every letter is replaced by a symbol or an image.</sub></td></tr>
<tr><td align="center" valign="top" width="50%"><b>17. Scales</b><br><sub>Scales and a set of weights. The markings on the weights don't always tell the truth.</sub></td><td align="center" valign="top" width="50%"><b>18. Alchemy</b><br><sub>A cauldron and a shelf of reagents.</sub></td></tr>
<tr><td align="center" valign="top" width="50%"><b>19. Star Map</b><br><sub>A night sky with a constellation hidden among false stars.</sub></td><td align="center" valign="top" width="50%"><b>20. Logic Grid</b><br><sub>A table of places and categories plus a sheet of clues.</sub></td></tr>
<tr><td align="center" valign="top" width="50%"><b>21. Music Box</b><br><sub>A brass drum with pins and a comb of notes.</sub></td><td align="center" valign="top" width="50%"><b>22. Flawed Portraits</b><br><sub>Spot the differences between two pictures or find objects in one.</sub></td></tr>
<tr><td align="center" valign="top" width="50%"><b>23. Rune Plates</b><br><sub>Plates with runes; each toggles itself and its neighbours.</sub></td><td align="center" valign="top" width="50%"><b>24. Sliding Tiles</b><br><sub>The classic 15-puzzle with a picture.</sub></td></tr>
<tr><td align="center" valign="top" width="50%"><b>25. Tangram</b><br><sub>A silhouette to be built from seven pieces.</sub></td><td align="center" valign="top" width="50%"><b>26. Gears</b><br><sub>Axles, a driver gear with a crank and a target gear with an arrow.</sub></td></tr>
</table>

## 📖 Full guide

Every puzzle, every setting, MATT and tips: **[docs/GUIDE.en.md](docs/GUIDE.en.md)**. The same guide is available inside Foundry as the **Enigma Box — Guide / Руководство** compendium.

---

Found a bug or have an idea for a new puzzle? Open an Issue!

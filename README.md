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

## Where puzzles activate

A puzzle can sit on a door, a token or a tile. Here is where to find its settings in each case.

<table><tr>
<td align="center" valign="top" width="33%"><img src="docs/media/setup-door.webp" width="260" alt="🚪 Door"><br><b>🚪 Door</b><br><sub>Double-click a locked door → <b>Enigma Box</b> button in the window header. A player clicks the door and gets the puzzle; once it's solved, the door opens.</sub></td>
<td align="center" valign="top" width="33%"><img src="docs/media/chest-token.webp" width="260" alt="💰 Token: chest, loot, altar"><br><b>💰 Token: chest, loot, altar</b><br><sub>Right-click the token → <b>Enigma Box</b> icon in the HUD. Players open the puzzle by double-clicking the token.</sub></td>
<td align="center" valign="top" width="33%"><img src="docs/media/setup-tile-matt.webp" width="260" alt="🧱 Tile (MATT)"><br><b>🧱 Tile (MATT)</b><br><sub>Right-click the tile → <b>Enigma Box</b>, then add the <i>Run puzzle</i> action in MATT. The rest of the script runs after the solve.</sub></td>
</tr></table>

Every puzzle also has a window title, a flavour description and a target tile that fires after the solve.

### Module language

<img src="docs/media/settings-language.webp" width="420" alt="Module language">

**Game Settings → Enigma Box → Enigma Box Language.** By default the module follows Foundry's language; you can force Russian or English separately — puzzle windows, settings, MATT actions and the built-in examples all switch.

## Puzzles

<table>
<tr><td align="center" valign="top" width="50%"><img src="docs/media/item-lock.webp" width="320" alt="Item Slots"><br><b>1. Item Slots</b><br><sub>The lock opens when the right items are placed in its slots.</sub><br><sub><i>You can change: number of slots, required items</i></sub></td><td align="center" valign="top" width="50%"><img src="docs/media/image-wheel.webp" width="320" alt="Fresco (Rotating Rings)"><br><b>2. Fresco (Rotating Rings)</b><br><sub>An image cut into concentric rings, each turned a different way.</sub><br><sub><i>You can change: image, rings, steps, upright</i></sub></td></tr>
<tr><td align="center" valign="top" width="50%"><img src="docs/media/statues.webp" width="320" alt="Statues"><br><b>3. Statues</b><br><sub>Several statues must be turned to face the right directions.</sub><br><sub><i>You can change: statues, correct facing, custom statues</i></sub></td><td align="center" valign="top" width="50%"><img src="docs/media/clock.webp" width="320" alt="Antique Clock"><br><b>4. Antique Clock</b><br><sub>Set the clock to the right time.</sub><br><sub><i>You can change: correct time, dial and hands</i></sub></td></tr>
<tr><td align="center" valign="top" width="50%"><img src="docs/media/levers.webp" width="320" alt="Lever Panel"><br><b>5. Lever Panel</b><br><sub>A panel of levers, each with several positions.</sub><br><sub><i>You can change: levers, positions, solution</i></sub></td><td align="center" valign="top" width="50%"><img src="docs/media/match.webp" width="320" alt="Fact Matching"><br><b>6. Fact Matching</b><br><sub>Character portraits and plaques with facts about them.</sub><br><sub><i>You can change: characters, portraits, facts</i></sub></td></tr>
<tr><td align="center" valign="top" width="50%"><img src="docs/media/music-puzzle.webp" width="320" alt="Musical Sequence"><br><a href="docs/media/music-puzzle.mp4">🔊 with sound</a><br><b>7. Musical Sequence</b><br><sub>Buttons, each with its own sound.</sub><br><sub><i>You can change: buttons, sequence, sounds</i></sub></td><td align="center" valign="top" width="50%"><img src="docs/media/cryptex.webp" width="320" alt="Cryptex"><br><b>8. Cryptex</b><br><sub>A combination lock of rotating cylinders.</sub><br><sub><i>You can change: cylinders, values, answer</i></sub></td></tr>
<tr><td align="center" valign="top" width="50%"><img src="docs/media/timeline.webp" width="320" alt="Bookshelf Timeline"><br><b>9. Bookshelf Timeline</b><br><sub>Books must be arranged in the right order.</sub><br><sub><i>You can change: books, spine texts, covers</i></sub></td><td align="center" valign="top" width="50%"><img src="docs/media/keypad.webp" width="320" alt="Numeric Keypad"><br><b>10. Numeric Keypad</b><br><sub>A button panel with a display.</sub><br><sub><i>You can change: code, icons instead of digits</i></sub></td></tr>
<tr><td align="center" valign="top" width="50%"><img src="docs/media/text-password.webp" width="320" alt="Password Panel"><br><b>11. Password Panel</b><br><sub>A field for a password word.</sub><br><sub><i>You can change: password, case, placeholder</i></sub></td><td align="center" valign="top" width="50%"><img src="docs/media/mirrors.webp" width="320" alt="Light Mirrors"><br><b>12. Light Mirrors</b><br><sub>A 5×5 field with mirrors, a light source and a crystal receiver.</sub><br><sub><i>You can change: source, receiver, mirror layout</i></sub></td></tr>
<tr><td align="center" valign="top" width="50%"><img src="docs/media/pipe-puzzle.webp" width="320" alt="Pipes"><br><b>13. Pipes</b><br><sub>A field of pipes between a valve and a drain.</sub><br><sub><i>You can change: difficulty (new field every time)</i></sub></td><td align="center" valign="top" width="50%"><img src="docs/media/mosaic-note.webp" width="320" alt="Mosaic / Shards / Torn Note"><br><b>14. Mosaic / Shards / Torn Note</b><br><sub>A broken picture: glass, stone, paper or even squares.</sub><br><sub><i>You can change: image, shard material, size, rotation</i></sub></td></tr>
<tr><td align="center" valign="top" width="50%"><img src="docs/media/lockpick-puzzle.webp" width="320" alt="Lockpicking"><br><b>15. Lockpicking</b><br><sub>Spring-loaded pins of different lengths.</sub><br><sub><i>You can change: pins, free pins</i></sub></td><td align="center" valign="top" width="50%"><img src="docs/media/cipher-puzzle.webp" width="320" alt="Cipher"><br><b>16. Cipher</b><br><sub>A phrase where every letter is replaced by a symbol or an image.</sub><br><sub><i>You can change: phrase, a symbol or image per letter</i></sub></td></tr>
<tr><td align="center" valign="top" width="50%"><img src="docs/media/scale-puzzle.webp" width="320" alt="Scales"><br><b>17. Scales</b><br><sub>Scales and a set of weights. The markings on the weights don't always tell the truth.</sub><br><sub><i>You can change: mode, target weight, weights</i></sub></td><td align="center" valign="top" width="50%"><img src="docs/media/alchemy-puzzle.webp" width="320" alt="Alchemy"><br><b>18. Alchemy</b><br><sub>A cauldron and a shelf of reagents.</sub><br><sub><i>You can change: reagents, recipe, order, result</i></sub></td></tr>
<tr><td align="center" valign="top" width="50%"><img src="docs/media/star-map.webp" width="320" alt="Star Map"><br><b>19. Star Map</b><br><sub>A night sky with a constellation hidden among false stars.</sub><br><sub><i>You can change: constellation (6 built-in or custom), difficulty, sketch</i></sub></td><td align="center" valign="top" width="50%"><img src="docs/media/logic-grid.webp" width="320" alt="Logic Grid"><br><b>20. Logic Grid</b><br><sub>A table of places and categories plus a sheet of clues.</sub><br><sub><i>You can change: places, categories, clues</i></sub></td></tr>
<tr><td align="center" valign="top" width="50%"><img src="docs/media/music-box.webp" width="320" alt="Music Box"><br><a href="docs/media/music-box.mp4">🔊 with sound</a><br><b>21. Music Box</b><br><sub>A brass drum with pins and a comb of notes.</sub><br><sub><i>You can change: melody, scale, tempo, note labels</i></sub></td><td align="center" valign="top" width="50%"><img src="docs/media/spot-difference.webp" width="320" alt="Flawed Portraits"><br><b>22. Flawed Portraits</b><br><sub>Spot the differences between two pictures or find objects in one.</sub><br><sub><i>You can change: mode, own images, zones, miss limit</i></sub></td></tr>
<tr><td align="center" valign="top" width="50%"><img src="docs/media/rune-plates.webp" width="320" alt="Rune Plates"><br><b>23. Rune Plates</b><br><sub>Plates with runes; each toggles itself and its neighbours.</sub><br><sub><i>You can change: size, toggle rule, custom runes</i></sub></td><td align="center" valign="top" width="50%"><img src="docs/media/sliding-tiles.webp" width="320" alt="Sliding Tiles"><br><b>24. Sliding Tiles</b><br><sub>The classic 15-puzzle with a picture.</sub><br><sub><i>You can change: image, size, numbers, reference</i></sub></td></tr>
<tr><td align="center" valign="top" width="50%"><img src="docs/media/tangram.webp" width="320" alt="Tangram"><br><b>25. Tangram</b><br><sub>A silhouette to be built from seven pieces.</sub><br><sub><i>You can change: figure (custom right in the window), caption, outlines</i></sub></td><td align="center" valign="top" width="50%"><img src="docs/media/gears.webp" width="320" alt="Gears"><br><b>26. Gears</b><br><sub>Axles, a driver gear with a crank and a target gear with an arrow.</sub><br><sub><i>You can change: difficulty, phase mode with colour order</i></sub></td></tr>
</table>

## 📖 Full guide

Every puzzle, every setting, MATT and tips: **[docs/GUIDE.en.md](docs/GUIDE.en.md)**. The same guide is available inside Foundry as the **Enigma Box — Guide / Руководство** compendium.

---

Found a bug or have an idea for a new puzzle? Open an Issue!

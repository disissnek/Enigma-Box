# Enigma Box — Guide

[🇷🇺 Русская версия](GUIDE.ru.md)

## Contents

- [What is Enigma Box](#what-is-enigma-box)
- [Installation](#installation)
- [Where it activates: a door](#where-it-activates-a-door)
- [Where it activates: a token (chest, loot)](#where-it-activates-a-token-chest-loot)
- [Where it activates: a tile (MATT)](#where-it-activates-a-tile-matt)
- [Settings every puzzle has](#settings-every-puzzle-has)
- [Module language](#module-language)
- [Good to know](#good-to-know)
- [Puzzles](#puzzles)
  - [Item Slots](#1-item-slots)
  - [Fresco (Rotating Rings)](#2-fresco-rotating-rings)
  - [Statues](#3-statues)
  - [Antique Clock](#4-antique-clock)
  - [Lever Panel](#5-lever-panel)
  - [Fact Matching](#6-fact-matching)
  - [Musical Sequence](#7-musical-sequence)
  - [Cryptex](#8-cryptex)
  - [Bookshelf Timeline](#9-bookshelf-timeline)
  - [Numeric Keypad](#10-numeric-keypad)
  - [Password Panel](#11-password-panel)
  - [Light Mirrors](#12-light-mirrors)
  - [Pipes](#13-pipes)
  - [Mosaic / Shards / Torn Note](#14-mosaic--shards--torn-note)
  - [Lockpicking](#15-lockpicking)
  - [Cipher](#16-cipher)
  - [Scales](#17-scales)
  - [Alchemy](#18-alchemy)
  - [Star Map](#19-star-map)
  - [Logic Grid](#20-logic-grid)
  - [Music Box](#21-music-box)
  - [Flawed Portraits](#22-flawed-portraits)
  - [Rune Plates](#23-rune-plates)
  - [Sliding Tiles](#24-sliding-tiles)
  - [Tangram](#25-tangram)
  - [Gears](#26-gears)

## What is Enigma Box

Enigma Box adds visual puzzles to Foundry VTT. Instead of rolling to pick a lock, players open a window with a mechanism — a lock, a fresco, scales, an alchemist's cauldron — and solve it themselves.

A puzzle can be placed on a **door** (wall), a **token** (a chest, for example) or launched from a **tile** with Monk's Active Tile Triggers.

The module has 26 puzzle types. Almost everything is customizable: images, texts, answers, difficulty. Every puzzle ships with a working example, so you can try it without any setup.

## Installation

1. In Foundry open **Add-on Modules → Install Module**.

2. Paste `https://github.com/disissnek/Enigma-Box/releases/latest/download/module.json` into the *Manifest URL* field and click **Install**.

3. Enable the module in your world.

**Required:** [libWrapper](https://foundryvtt.com/packages/lib-wrapper). **Recommended:** [Monk's Active Tile Triggers](https://foundryvtt.com/packages/monks-active-tiles) — for tile puzzles and multi-step quests.

## Where it activates: a door

![Where it activates: a door](media/setup-door.webp)

1. Open the door wall's settings (double-click the wall in wall mode).

2. Press the **Enigma Box** button in the window header.

3. Tick **Enable puzzle**, choose a type, optionally add a window title and a flavour description.

4. Configure the puzzle and press **Save**.

The door must be **locked**. When a player clicks it, the puzzle opens instead of "The door is locked". Once solved, the door opens by itself.

## Where it activates: a token (chest, loot)

![Where it activates: a token (chest, loot)](media/chest-token.webp)

Good for chests, caskets, altars — any token on the scene.

1. Right-click the token → a golden **Enigma Box** icon appears in the HUD.

2. Enable and configure the puzzle the same way as for a door.

Players open the puzzle by **double-clicking** the token.

## Where it activates: a tile (MATT)

![Where it activates: a tile (MATT)](media/setup-tile-matt.webp)

Tiles need Monk's Active Tile Triggers.

1. Configure the puzzle on the tile: right-click → **Enigma Box** icon in the HUD.

2. In the tile settings open **Triggers → Actions** and add **Run Puzzle (Enigma Box)** — it is in the *Enigma Box* group.

3. Put this action **first**. Below it, add everything that should happen after the solve: open a wall, give an item, teleport.

MATT opens the puzzle and **pauses the script**. The remaining actions run only after the puzzle is solved.

**Success tile.** Every puzzle's common settings have a *Target tile ID (MATT)* field. Put another tile's ID there and it fires automatically after the solve — a puzzle on a pedestal can open a secret wall in another room.

## Settings every puzzle has

These fields exist on every puzzle, wherever it is placed:

1. **Enable puzzle** — while unchecked, the door, chest or tile works as usual. Turning a puzzle off and on again resets the players' progress.

2. **Puzzle type** — 26 options. Each type keeps its own settings: switch away and back and nothing is lost.

3. **Window title** — e.g. “Door to the tomb”.

4. **Flavour description** — text above the puzzle: context, a hint, a bit of lore.

5. **Target tile ID (MATT)** — a tile that fires by itself once the puzzle is solved.

Everything specific to a puzzle is listed in its section under **What you can change**. Decorative images and sounds are folded into the **Images and sounds** block at the bottom of the settings window.

## Module language

![Module language](media/settings-language.webp)

**Game Settings → Enigma Box → Enigma Box Language.**

By default the module follows Foundry's language. You can force Russian or English separately: this switches puzzle windows, settings, MATT actions and the built-in examples.

## Good to know

**Shared progress.** All players see the same puzzle state, and it persists when the window is closed. Disabling and re-enabling a puzzle resets it.

**The GM must be online.** Only the GM's client can open a door or fire a tile — a Foundry restriction. Without a GM the player sees a message and can try again later.

**The GM doesn't solve their own puzzles.** The GM opens doors as usual. Hold **ALT** while clicking to open a chest's settings instead of its puzzle.

**Tidy settings.** Only relevant fields are shown — e.g. exactly as many statue fields as there are statues. Fields appear and disappear by themselves as you change counts or modes.

## Puzzles

### 1. Item Slots

<img src="media/item-lock.webp" width="420" alt="Item Slots">

**What it is.** The lock opens when the right items are placed in its slots.

**How to play.** Players drag an item into a slot — from a character sheet or the items directory. Clicking a filled slot clears it.

**What you can change:**

- Number of slots — 1 to 5.
- The name of the required item for each slot.

> 💡 **Tip:** A great quest finale: the key found in another room literally fits the lock.

### 2. Fresco (Rotating Rings)

<img src="media/image-wheel.webp" width="420" alt="Fresco (Rotating Rings)">

**What it is.** An image cut into concentric rings, each turned a different way.

**How to play.** Clicking a ring rotates it. Restore the whole picture.

**What you can change:**

- Fresco image.
- Number of rings — 2 to 6.
- Steps per full turn — 2 to 36 (more steps, harder).
- Whether the picture must end upright.
- Under Images and sounds: background.

> 💡 **Tip:** More steps per turn means a harder puzzle.

### 3. Statues

<img src="media/statues.webp" width="420" alt="Statues">

**What it is.** Several statues must be turned to face the right directions.

**How to play.** Clicking a statue turns it a quarter turn.

**What you can change:**

- Number of statues — 1 to 5.
- Correct facing for each statue: 0 front, 1 right, 2 back, 3 left.
- Under Images and sounds: four images of each statue (front, right, back, left) and the turn sound.

> 💡 **Tip:** Hide the clue in the scene: "The knight faces the sunrise, the archer faces the one who betrayed her".

### 4. Antique Clock

<img src="media/clock.webp" width="420" alt="Antique Clock">

**What it is.** Set the clock to the right time.

**How to play.** Clicking a hand moves it one division.

**What you can change:**

- The correct time: hour and minute hand positions (1–12).
- Under Images and sounds: dial, hour hand and minute hand.

> 💡 **Tip:** Hide the time in a diary, on a gravestone, in a bard's song.

### 5. Lever Panel

<img src="media/levers.webp" width="420" alt="Lever Panel">

**What it is.** A panel of levers, each with several positions.

**How to play.** Clicking moves a lever to its next position. Find the right combination.

**What you can change:**

- Number of levers — 2 to 6.
- Positions per lever — 2 to 5.
- Correct position of each lever.
- Under Images and sounds: lever handle.

### 6. Fact Matching

<img src="media/match.webp" width="420" alt="Fact Matching">

**What it is.** Character portraits and plaques with facts about them.

**How to play.** Click one plaque, then another — they swap. Arrange the facts under the right portraits.

**What you can change:**

- Number of characters — 2 to 4.
- Number of fact rows — 1 to 3.
- Each character's portrait and facts.
- Under Images and sounds: portrait frame and stone slab.

> 💡 **Tip:** Works well after interrogating witnesses.

### 7. Musical Sequence

<img src="media/music-puzzle.webp" width="420" alt="Musical Sequence">

[🔊 Watch the video with sound](media/music-puzzle.mp4)

**What it is.** Buttons, each with its own sound.

**How to play.** Players listen to a melody and repeat it by pressing the buttons in order.

**What you can change:**

- Number of buttons — 2 to 6.
- The correct sequence — button numbers, comma-separated.
- Under Images and sounds: each button's sound.

### 8. Cryptex

<img src="media/cryptex.webp" width="420" alt="Cryptex">

**What it is.** A combination lock of rotating cylinders.

**How to play.** Clicking a cylinder turns it. Set the code word.

**What you can change:**

- Number of cylinders — 1 to 6.
- Each cylinder's values — letters, words or images, comma-separated.
- The correct value of each cylinder.
- Under Images and sounds: bracket, background and turn sound.

> 💡 **Tip:** Cylinders can show runes or symbols — then the key has to be found in a book.

### 9. Bookshelf Timeline

<img src="media/timeline.webp" width="420" alt="Bookshelf Timeline">

**What it is.** Books must be arranged in the right order.

**How to play.** Click one book, then another — they swap places.

**What you can change:**

- Number of books — 2 to 12.
- Each spine's text — in the correct order.
- Under Images and sounds: each book's cover and the shelf textures.

> 💡 **Tip:** Great for chronology: eras, dynasties, events.

### 10. Numeric Keypad

<img src="media/keypad.webp" width="420" alt="Numeric Keypad">

**What it is.** A button panel with a display.

**How to play.** Players enter a numeric code.

**What you can change:**

- The correct code — digits 0–9, any length.
- Under Images and sounds: background, button and a custom icon for each digit.

> 💡 **Tip:** Icons instead of digits turn the code into a riddle: "sun, moon, star".

### 11. Password Panel

<img src="media/text-password.webp" width="420" alt="Password Panel">

**What it is.** A field for a password word.

**How to play.** Players type the password and press the check button.

**What you can change:**

- The correct password.
- Whether letter case matters.
- Placeholder text inside the field.
- Under Images and sounds: panel background.

### 12. Light Mirrors

<img src="media/mirrors.webp" width="420" alt="Light Mirrors">

**What it is.** A 5×5 field with mirrors, a light source and a crystal receiver.

**How to play.** Clicking rotates a mirror. Guide the beam from the source to the crystal.

**What you can change:**

- Source row on the left and receiver row on the right — 1 to 5.
- Where the mirrors stand: “row-column”, comma-separated.
- Under Images and sounds: field, source, receiver, mirror and beam.

### 13. Pipes

<img src="media/pipe-puzzle.webp" width="420" alt="Pipes">

**What it is.** A field of pipes between a valve and a drain.

**How to play.** Click to rotate a pipe clockwise, right-click to rotate back. The water must reach the drain **without leaking anywhere**: every branch must end in a cap. Leaks show as drops.

**What you can change:**

- Difficulty: easy (4×3), medium (5×4, one branch), hard (6×5, several branches).
- The field is generated anew each time and is always solvable.
- Under Images and sounds: pipe turn sound.

> 💡 **Tip:** A new field is generated every time, and it is always solvable.

### 14. Mosaic / Shards / Torn Note

<img src="media/mosaic-note.webp" width="420" alt="Mosaic / Shards / Torn Note">

**What it is.** A broken picture: glass, stone, paper or even squares.

**How to play.** Drag pieces with the mouse; a piece snaps when brought to its place. With rotation enabled, right-click rotates a piece.

**What you can change:**

- The image to assemble.
- Material: glass, stone, paper or plain squares — it sets the shape of the shards.
- Rows and columns — 2 to 6.
- Whether pieces are rotated (then they must be turned too).

> 💡 **Tip:** A torn note with a clue to the next puzzle is a classic.

### 15. Lockpicking

<img src="media/lockpick-puzzle.webp" width="420" alt="Lockpicking">

**What it is.** Spring-loaded pins of different lengths.

**How to play.** Arrows move a pin up or down. Bring every pin's mark to the golden line. A regular pin pushes neighbouring regular pins the other way; a free (golden) pin moves on its own.

**What you can change:**

- Number of pins — 3 to 7.
- How many pins are “free” (they move alone, without neighbours).
- Whether free pins are highlighted.
- Under Images and sounds: background and pin sound.

> 💡 **Tip:** Solvable with any settings.

### 16. Cipher

<img src="media/cipher-puzzle.webp" width="420" alt="Cipher">

**What it is.** A phrase where every letter is replaced by a symbol or an image.

**How to play.** Players type letters under the symbols. The cursor moves on by itself.

**What you can change:**

- The phrase to decode.
- A symbol or an image for each letter (the fields appear by themselves when you change the phrase).
- Under Images and sounds: paper background and symbol size.

> 💡 **Tip:** Hide the cipher table in the game in pieces.

### 17. Scales

<img src="media/scale-puzzle.webp" width="420" alt="Scales">

**What it is.** Scales and a set of weights. The markings on the weights don't always tell the truth.

**How to play.** Arrows put a weight on the left or right pan; clicking a weight on a pan removes it. By default all six weights must be placed so the scales balance.

**What you can change:**

- Mode: balance the pans, reach a weight on the left or right pan, balance a sample weight.
- Target weight (for weight modes).
- Weights: “image:weight”, comma-separated — the weight doesn't have to match the size.
- Whether all weights must be used, how many fit on a pan, whether values are hidden.
- Under Images and sounds: background, stand, beam, pans and the sample weight image.

> 💡 **Tip:** The GM sees how many solutions the puzzle has — if zero, fix the settings.

### 18. Alchemy

<img src="media/alchemy-puzzle.webp" width="420" alt="Alchemy">

**What it is.** A cauldron and a shelf of reagents.

**How to play.** Clicking a bottle adds a reagent; Grind, Stir and Heat are actions. The liquid changes colour, bubbles, and smokes on a mistake. A ruined potion must be poured out.

**What you can change:**

- Reagents: “Name | bottle 1–8 (or jar, pouch) | #colour”, one per line.
- Recipe: one step per line, repeats as x2.
- Whether order matters, whether a mistake shows at once or only at the end, whether extra actions are shown.
- Name and colour of the finished potion.
- Under Images and sounds: cauldron, table background, pour sound.

> 💡 **Tip:** The recipe can be assembled from scraps found in different places.

### 19. Star Map

<img src="media/star-map.webp" width="420" alt="Star Map">

**What it is.** A night sky with a constellation hidden among false stars.

**How to play.** Click a star, then another to draw a line. Click a line to erase it.

**What you can change:**

- Constellation: Big Dipper, Cassiopeia, Orion, Cygnus, Corona Borealis, Scorpius or a custom one (star coordinates and links).
- Difficulty: number of decoy stars and rotation.
- Whether to show the sketch hint and its caption.
- Under Images and sounds: sky background.

> 💡 **Tip:** A custom constellation is a great way to weave the puzzle into your world's mythology.

### 20. Logic Grid

<img src="media/logic-grid.webp" width="420" alt="Logic Grid">

**What it is.** A table of places and categories plus a sheet of clues.

**How to play.** Clicking a cell opens a list of options. Clues can be struck out. Solved when the whole table is correct.

**What you can change:**

- Places — separated by “|” (e.g. Left | Middle | Right).
- Categories: “Name: item | item…” — items in the correct order of places.
- Clues — one per line.
- A Check button that shows how many cells are right.
- Under Images and sounds: clue sheet background.

> 💡 **Tip:** Make sure the clues lead to exactly one answer.

### 21. Music Box

<img src="media/music-box.webp" width="420" alt="Music Box">

[🔊 Watch the video with sound](media/music-box.mp4)

**What it is.** A brass drum with pins and a comb of notes.

**How to play.** Click to place a pin. Wind up plays what you have; Hum the melody plays the original (if the GM allows).

**What you can change:**

- Melody: notes separated by spaces (C D E, sharps, octaves, rest “-”).
- Scale — which notes the comb has (extra ones make it harder).
- Tempo.
- Whether players can hum the original.
- Note labels: do-re-mi, C-D-E or none.

> 💡 **Tip:** Turn off Hum the melody if players should hear the tune in the game.

### 22. Flawed Portraits

<img src="media/spot-difference.webp" width="420" alt="Flawed Portraits">

**What it is.** Spot the differences between two pictures or find objects in one.

**How to play.** Clicking a difference circles it. A miss shows a cross.

**What you can change:**

- Mode: spot the differences (two images) or find objects (one image and a list).
- Images and the object list.
- The GM marks zones right in the puzzle window with Mark zones.
- Miss limit.

> 💡 **Tip:** A ready example ships with the module — a saloon with seven differences.

### 23. Rune Plates

<img src="media/rune-plates.webp" width="420" alt="Rune Plates">

**What it is.** Plates with runes; each toggles itself and its neighbours.

**How to play.** Press plates until every rune is lit.

**What you can change:**

- Size: 3×3, 4×4 or 5×5.
- Which plates toggle: side neighbours, diagonals, or the whole row and column.
- Whether to show the move counter.
- Custom images instead of runes — for each plate.
- Under Images and sounds: floor background and plate sound.

> 💡 **Tip:** Always solvable.

### 24. Sliding Tiles

<img src="media/sliding-tiles.webp" width="420" alt="Sliding Tiles">

**What it is.** The classic 15-puzzle with a picture.

**How to play.** Click a tile next to the gap to slide it; click a tile in the same row or column to slide the whole line.

**What you can change:**

- Image.
- Size: 3×3, 4×4 or 5×5.
- Numbers on tiles and a reference picture.
- Under Images and sounds: slide sound.

### 25. Tangram

<img src="media/tangram.webp" width="420" alt="Tangram">

**What it is.** A silhouette to be built from seven pieces.

**How to play.** Drag pieces with the mouse; right-click rotates, Shift + right-click flips. Corners snap to each other and pieces can't overlap. Any valid arrangement counts.

**What you can change:**

- Figure: a square or a custom one — the GM builds it right in the puzzle window (Record figure → Save figure).
- Silhouette caption.
- Piece outlines inside the silhouette — to make it easier.

### 26. Gears

<img src="media/gears.webp" width="420" alt="Gears">

**What it is.** Axles, a driver gear with a crank and a target gear with an arrow.

**How to play.** Drag gears from the tray onto axles; right-click removes one. Meshed gears spin; overlapping gears jam the mechanism.

**What you can change:**

- Difficulty: 2, 3 or 4 gears in the chain plus the number of decoy axles and gears.
- Phase mode: coloured gears must go in a secret order; the GM sets the colour order.
- Under Images and sounds: background and gear sound.

> 💡 **Tip:** Hide the phase order in an engineer's book.

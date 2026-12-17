# Cyberdeck — Handing In Your Game
STEAM · Grade 8 · Special Project

**Name:** _________________________ **Game title:** _________________________

You hand in **one folder** with your game in it. The Cyberdeck reads three files from that folder to show your game in its library: the game, its cover picture and its info.

---

## 1. Make the folder

1. In microStudio, open your project and choose **Export → HTML5**. A `.zip` file downloads.
2. Unzip it. Rename the folder **your game's name, then your first name**: all lowercase, hyphens, no spaces.
   - ✔ `space-dodge-jordan` ✘ `Space Dodge (Jordan)` ✘ `my_game final2`
3. Open the folder. `index.html` must be right inside it, not in another folder.

```
space-dodge-jordan/
  index.html     <- your game (from the export)
  cover.png      <- you add this: the picture in the library
  game.json      <- you add this: the title and info
  ...            <- everything else from the export: leave it alone
```

## 2. Add a cover picture

- Name it exactly `cover.png` (`.jpg` also works).
- Make it **wide**: 4:3 or 16:9, at least **320 pixels** wide. A screenshot of your game or your title screen works well.
- No cover means the library shows **NO SIGNAL** for your game.

## 3. Add your game's info

Make a plain text file called `game.json` (not `game.json.txt`). Copy this and change the words in quotes:

```
{
  "title": "SPACE DODGE",
  "author": "Jordan",
  "year": "2026",
  "about": "Dodge the rocks with the arrow keys. Z fires. Enter pauses."
}
```

| Line | What to write | Longest |
|---|---|---|
| `title` | Your game's name, in capitals | 60 letters |
| `author` | Your first name only | 60 letters |
| `year` | This year | 4 digits |
| `about` | What you do in the game, and its keys | 2 sentences |

Keep every quote mark, colon and comma exactly as shown, with **no comma after the last line**. One missing quote and the deck ignores the whole file.

## 4. Check your controls

Every game on the deck uses the same keys. **Esc always quits to the library**, so your game can't use it.

| Move | Main action | Second action | Start / pause | Back |
|---|---|---|---|---|
| Arrow keys | Z | X | Enter | Backspace |

---

## Before you hand it in

- [ ] Folder name: lowercase, hyphens, my first name at the end
- [ ] `index.html` is right inside the folder
- [ ] `cover.png` is there and is wide, not tall
- [ ] `game.json` has my title, first name, year and a short "about" with the keys
- [ ] My game doesn't use Esc

**Hand in the whole folder** the way your teacher tells you (USB stick or class drive).

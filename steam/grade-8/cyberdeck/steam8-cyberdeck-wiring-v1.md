# Cyberdeck — Wiring, Setup and Games
STEAM · Grade 8 · Special Project

> ⚠️ **PROTOTYPE DRAFT:** These settings and pin numbers have not been tested on the finished build. Your teacher may change them.

> ⚠️ **SAFETY:** unplug the Pi and disconnect the battery before you add or move any wire.

---

## Pin table

"GPIO" is the pin's name in code. "Header pin" is its position on the board. They are **not** the same number.

| Job | GPIO | Header pin |
|---|---|---|
| Sound: BCK | 18 | 12 |
| Sound: LCK | 19 | 35 |
| Sound: DIN | 21 | 40 |
| Data (SDA): power board and card reader | 2 | 3 |
| Clock (SCL): power board and card reader | 3 | 5 |

**Check yourself:** your friend wires "GPIO 18" to header pin 18. What goes wrong, and which pin should they use?

_______________________________________________

---

## Keyboard

The keyboard plugs into one of the Pi's USB ports with the short cable inside the deck. No pins and no soldering.

---

## Cartridge reader

```
Pi 3.3 V (pin 1)  ──── VCC   PN532
Pi GND   (pin 9)  ──── GND
Pi GPIO 2 (pin 3) ──── SDA
Pi GPIO 3 (pin 5) ──── SCL
```

- Set the reader's two switches to **I2C**.
- Use **3.3 V**, not 5 V.
- Keep the wires under 20 cm and the reader away from metal.

The reader and the power board share SDA and SCL. Each has its own **address** (the reader is 24, the power board 5c), so the Pi can tell them apart.

**Explain:** why can two parts share the same two wires without mixing up their messages?

_______________________________________________

---

## Sound

```
Pi (GPIO 18, 19, 21) ──> sound board (DAC) ──> switched headphone jack
                                                  │              │
                                          no plug │              │ plug in
                                                  v              v
                                              amplifier      headphones
                                                  │
                                               speaker
```

| Sound board pin | Goes to |
|---|---|
| VIN | 5 V |
| GND | GND |
| BCK | GPIO 18 |
| LCK | GPIO 19 |
| DIN | GPIO 21 |
| SCK | GND, or bridge the SCK solder pad |

Many sound boards have solder pads that must be bridged. With your teacher: front **SCK** pad to GND; if the back has pads 1–4, set 1 to L, 2 to L, 3 to H and 4 to L.

---

## Power

```
USB-C charger (32 W or more) ──> power board <── battery pack
                                      │      └── power button
                                     5 V
                              ┌───────┴───────┐
                              v               v
                         Raspberry Pi      amplifier
                              │
                           screen (powered by the Pi)
```

Press the button to turn on. Hold it 2 seconds to shut down safely. Holding it more than 5 seconds cuts the power at once, so only do that if it has frozen. Battery time is estimated at about 1 hour.

---

## Pi settings

Add these lines to `/boot/firmware/config.txt`, then restart:

```
dtparam=audio=off
dtoverlay=hifiberry-dac
dtparam=i2c_arm=on
```

The first two lines send sound to your sound board. The third turns on the two wires the card reader and power board use.

For the card reader, install:

```
sudo apt install i2c-tools
sudo pip3 install --break-system-packages
  adafruit-blinka adafruit-circuitpython-pn532
```

Type the last command on one line. The launcher and cartridge programs are still being written. Your teacher gives you the current versions.

---

## How cartridges work

The games stay on the console's microSD card. A cartridge only holds an **NFC tag** with one line of text, such as `game:space-dodge`. The reader reads it through the plastic, and the console starts the game in the folder with that name. Pull the cartridge out and you're back at the game list. With no cartridge, pick a game with the arrow keys and Enter.

- Write a tag with a phone app such as NFC Tools (Write → Add a record → Text). Ask your teacher first.
- Don't "lock" the tag, so it can be reused.
- A cartridge only works on a console that has the same game folder.

---

## Make a game

Games are made in **microStudio** (microstudio.dev) using **Python**. Ask your teacher before making an account.

1. Make a new project and set its language to **Python**.
2. Build one small thing first: a shape that moves with the arrow keys.
3. Add a goal and a way to win or lose.
4. Choose **Export → HTML5** and unzip the file.
5. Name the folder with lowercase letters and hyphens, like `space-dodge`.
6. Check that `index.html` is right inside that folder.
7. Copy it to `GAMES/games/` on the microSD.

**Rules that will save you time:**
- Don't use `time.sleep()`: it doesn't work in a browser. Count frames inside `update()`.
- Keep your code in microStudio's own files. Importing your own modules can fail.
- Don't use microStudio's networking: the console runs games offline.

---

## Controls

Read keys in microStudio with `keyboard.UP`, `keyboard.Z` and so on. Use these so every class game feels the same.

| Job | Key |
|---|---|
| Move | Arrow keys |
| Main action | Z |
| Second action | X |
| Extra actions | A, S |
| Start or pause | Enter |
| Back | Esc |

You can use other keys too. **Esc + Enter** together will quit to the game list, so don't use that pair in your game.

---

## Play on a TV (planned)

The plan: plug an HDMI cable from the deck into a TV, and the game moves to the TV while the keyboard stays your controller. This needs an extra part (a panel-mount micro-HDMI to HDMI extension) and has not been tested yet. Keep the charger plugged in while using a TV.

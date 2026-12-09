# Cyberdeck — Wiring, Setup and Games
STEAM · Grade 8 · Special Project

> ⚠️ **PROTOTYPE DRAFT:** These settings and pin numbers have not been tested on the finished build. Your teacher may change them.

> ⚠️ **SAFETY:** unplug the Pi and disconnect the battery before you add or move any wire.

---

## Pin table

"GPIO" is the pin's name in code. "Header pin" is its position on the board. They are **not** the same number.

| Job | GPIO | Header pin |
|---|---|---|
| D-pad Up | 5 | 29 |
| D-pad Down | 6 | 31 |
| D-pad Left | 13 | 33 |
| D-pad Right | 26 | 37 |
| A | 16 | 36 |
| B | 12 | 32 |
| X | 25 | 22 |
| Y | 24 | 18 |
| Start | 23 | 16 |
| Select | 22 | 15 |
| Sound: BCK | 18 | 12 |
| Sound: LCK | 19 | 35 |
| Sound: DIN | 21 | 40 |
| Power board data: SDA | 2 | 3 |
| Power board clock: SCL | 3 | 5 |

**Check yourself:** your friend wires "GPIO 5" to header pin 5. What goes wrong, and which pin should they use?

_______________________________________________

---

## Buttons

Each button connects its GPIO pin to ground (GND). The Pi holds the pin **high**. Pressing the button pulls it **low**, and the Pi reads that change. No resistors are needed.

```
GPIO pin ──── [ button ] ──── GND
```

**Explain:** all five buttons on one grip can share one ground wire. Why can't they share one signal wire?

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

Press the button to turn on. Hold it 2 seconds to shut down safely. Holding it more than 5 seconds cuts the power at once, so only do that if it has frozen. Battery time is estimated at a little over 1 hour.

---

## Pi settings

Add these lines to `/boot/firmware/config.txt`, then restart:

```
dtparam=audio=off
dtoverlay=hifiberry-dac
dtparam=i2c_arm=on
```

The first two lines send sound to your sound board. The third lets the Pi read the battery level from the power board.

The button, launcher and test programs are still being written. Your teacher gives you the current versions.

---

## Make a game

Games are made in **microStudio** (microstudio.dev) using **Python**. Ask your teacher before making an account.

1. Make a new project and set its language to **Python**.
2. Build one small thing first: a shape that moves with the D-pad.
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

| Button | In microStudio | Keyboard key |
|---|---|---|
| D-pad | `gamepad.UP`, `DOWN`, `LEFT`, `RIGHT` | Arrow keys |
| A | `gamepad.A` | Z |
| B | `gamepad.B` | X |
| X | `gamepad.X` | A |
| Y | `gamepad.Y` | S |
| Start | `gamepad.START` | Enter |
| Select | `gamepad.SELECT` | Esc |

Select + Start together will quit to the game list, so don't use that pair in your game.

---

## Play on a TV (planned)

The plan: plug an HDMI cable from the console into a TV, and the game moves to the TV while the console becomes the controller. This needs an extra part (a panel-mount micro-HDMI to HDMI extension) and has not been tested yet. Keep the charger plugged in while using a TV.

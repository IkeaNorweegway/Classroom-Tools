# Cyberdeck — Build Guide
STEAM · Grade 8 · Special Project

**Name:** _________________________ **Date:** _____________ **Team:** _____________

> ⚠️ **PROTOTYPE DRAFT:** Nobody has finished this build yet. Sizes, wiring and software are still being tested. Check each step with your teacher before you do it.

---

## What you're building

A **cyberdeck**: a game console built into a keyboard deck, running on a **Raspberry Pi 5**. A small keyboard sits across the front and is your controller. A 5-inch screen stands on a raised block at the back, next to a slot for **game cartridges**. It has a speaker, a headphone jack and a rechargeable battery, and it plays games you write in **Python**. The 3D-printed deck will be about 310 mm wide and 145 mm deep.

![Early concept drawing of the keyboard deck: a backlit keyboard across the front, a vented block at the back left and the screen on a riser at the back right](concept-keyboard-deck.svg)

*Early concept drawing, made before game cartridges were added. The finished deck will look different: the cartridge slot goes at the back left, as in the sketch below.*

```
Top view (a sketch, not to scale)

 +---------------------------------------------+
 |  [cartridge slot]            [   screen   ] |
 |   card reader                [ Pi 5 below ] |
 |         battery and power board             |
 | +-----------------------------------------+ |
 | |                keyboard                 | |
 | +-----------------------------------------+ |
 +---------------------------------------------+
                  (you sit here)
```

**How to use this guide:** do the steps in order. Don't start a step until the last **Check it works** has passed and your teacher has initialled it.

---

## Before we start

*No notes. Write your first thinking.*

1. Draw a circuit with a battery, a switch and something that uses power. Show what has to be true for it to work.

_______________________________________________

_______________________________________________

2. A game cartridge doesn't need to hold the game to start it. How could that work?

_______________________________________________

---

## Team roles

Teams of 3–4. Change roles at every step.

| Role | Job |
|---|---|
| Builder | Handles the parts and tools |
| Wiring checker | Compares every wire with the table before power goes on |
| Tester | Runs the Check it works test |
| Recorder | Writes the build log (with 3 people, the checker also records) |

---

## Safety rules

> ⚠️ **SAFETY: soldering iron.** It is hot enough to burn instantly. Wear safety glasses, work with ventilation, put the iron back in its stand every time, and never reach across it.

> ⚠️ **SAFETY: lithium-ion battery.** Never puncture, bend, short or reverse it. **Your teacher handles the cells and checks which side is + before anyone connects them.** Don't use a pack that is dented, swollen or warm. Never leave it charging with nobody there.

> ⚠️ **SAFETY: hot printer and glue.** The nozzle, bed and hot glue all burn. Let prints cool before you take them off.

> ⚠️ **SAFETY: cutting tools.** Cut away from your hands and wear glasses when snipping wire.

**Power rule:** unplug the Pi and disconnect the battery before you add, move or solder any wire. A 5 V wire that touches a GPIO pin can destroy that pin.

---

## Parts check

Tick each part before you start.

| ✓ | Part | How many |
|---|---|---|
| ☐ | Raspberry Pi 5 (4 GB) with official active cooler | 1 each |
| ☐ | microSD card, 32 GB or more (A1 or A2) | 1 |
| ☐ | Waveshare 5-inch DSI LCD (D) screen | 1 |
| ☐ | Display ribbon cable that fits the Pi 5 (22-pin end) | 1 |
| ☐ | 60% wired USB keyboard with a detachable cable (red or silent switches) | 1 |
| ☐ | Short USB-C to USB-A cable, 25–30 cm | 1 |
| ☐ | PN532 NFC reader board | 1 |
| ☐ | NTAG215 NFC tags, 25 mm | 1 per cartridge |
| ☐ | PCM5102A sound board (DAC) | 1 |
| ☐ | PAM8403 amplifier board | 1 |
| ☐ | Speaker, 28 mm, 8 Ω, 1–2 W | 1 |
| ☐ | Headphone jack, 3.5 mm, switched (PJ-307 or similar) | 1 |
| ☐ | Perfboard, 50 × 70 mm (for the sound parts) | 1 |
| ☐ | SunFounder PiPower 5 power board with its battery pack | 1 |
| ☐ | Momentary push button (power) | 1 |
| ☐ | USB-C charger, 32 W or more | 1 |
| ☐ | M2.5 and M3 screws, standoffs and heat-set inserts | 1 set |
| ☐ | 26 AWG wire, small connectors, heat-shrink | |

**Bench tools:** breadboard, jumper wires, soldering iron and stand, solder, wire strippers, screwdrivers, multimeter, calipers, safety glasses.

---

## Step 1 — Print the deck

**Parts:** class print files (from your teacher), MakerBot Sketch, PLA.

The deck is too big to print in one piece. The tray prints as three parts (left, centre, right), with separate prints for the screen frame, the blocks and the cartridges. Printing takes a long time, so start early and do Steps 2 and 3 while you wait.

1. Check with your teacher which print files are the current ones.
2. Print the fit test pieces first.
3. Hold the real parts against the test pieces. Report anything that doesn't fit.
4. Print the three tray parts.
5. Print the screen frame and the two blocks.
6. Print one cartridge shell for each game.

**Check it works:** the three tray parts meet with no gap, and the keyboard drops into its well. Teacher: ______

---

## Step 2 — Set up the Raspberry Pi

**Parts:** Pi 5, cooler, microSD, charger, monitor, keyboard.

1. Fit the active cooler to the Pi.
2. Use Raspberry Pi Imager to put **Raspberry Pi OS (64-bit), desktop** on the microSD.
3. In the Imager settings, give the Pi the name `cyberdeck` and make a user.
4. Put the card in the Pi, then plug in the monitor and keyboard.
5. Plug in power and finish the first start-up.
6. Add the settings from the **Wiring, Setup and Games** sheet.

**Check it works:** the desktop appears and the Pi restarts without errors. Teacher: ______

---

## Step 3 — Test the screen, keyboard and sound

**Parts:** Pi 5, screen and ribbon, keyboard and short cable, sound board, amplifier, speaker, breadboard, jumpers.

Test **before** you solder. A wrong wire on a breadboard takes seconds to fix.

1. With power off, connect the ribbon from the screen to the Pi port marked **CAM/DISP 1**. Open the latch gently, slide the ribbon in, close the latch.
2. Power on. The screen starts sideways (portrait): set it to landscape in **Preferences → Screen Configuration**.
3. Plug the keyboard into the Pi with the short cable.
4. Run `sudo evtest`, pick the keyboard, and press the arrows, Z, X, A, S, Enter and Esc.
5. Hold Left + Up + Z together. All three must show as held.
6. Power off. Wire the sound board, amplifier and speaker using the sound diagram.
7. Turn the volume low, take headphones off your ears, and run the sound test.

**Check it works:** every game key shows one press and one release. Headphones in the sound board's jack play "front left" then "front right"; the speaker plays only "front left", because it uses one channel. Teacher: ______

**Explain:** why must three keys register at once in a game?

_______________________________________________

---

## Step 4 — Add the cartridge reader

**Parts:** PN532 reader, 4 jumper wires, 1 NFC tag.

**Predict first:** how much printed plastic can the reader read a tag through? My prediction: ______ mm because _______________________________________________

1. With power off, set the reader's two small switches to **I2C** (a table is printed on the board).
2. If the header pins aren't soldered on, solder them with your teacher.
3. Wire VCC to **3.3 V** (pin 1), GND to GND, SDA to GPIO 2 and SCL to GPIO 3.
4. Power on and run `i2cdetect -y 1`.
5. Write `game:test` on one tag and run the tag test from your teacher.
6. Try the tag behind 2 mm and then 3 mm of printed plastic, and beside the battery pack.

**Check it works:** `24` shows in the grid, and the tag reads `game:test` every time through 3 mm of plastic. Teacher: ______

**Explain:** what did the battery pack do to the range, and what does that mean for where the slot goes?

_______________________________________________

---

## Step 5 — Build the sound

**Parts:** sound board (DAC), switched jack, amplifier, speaker, perfboard, soldering gear.

1. Practise one solder joint on scrap before touching a real board.
2. Find the jack's switch pins with the multimeter: they beep with no plug and stop when a plug goes in.
3. Solder the sound board, jack and amplifier to the perfboard.
4. Wire the jack's switch pins to the amplifier input.
5. Connect the speaker to **one** amplifier channel, **L+ and L−**.
6. **Never** connect a speaker wire to ground.
7. Cover every bare joint with heat-shrink.

**Check it works:** sound comes from the speaker, and moves to the headphones when you plug them in. Teacher: ______

---

## Step 6 — Mount the screen

**Parts:** screen frame, screen block, screen, ribbon, Pi, standoffs, M2.5 screws.

1. Screw the Pi to the back of the screen on its standoffs, chips facing away from the screen.
2. Connect the ribbon and check it isn't creased or pinched.
3. Set the screen into its frame.
4. Lower the Pi into the block at the back right, and run the ribbon inside.
5. Check that you can still reach the microSD card from the side.

**Check it works:** the picture fills the window and the ribbon sits flat. Teacher: ______

---

## Step 7 — Add the power

> ⚠️ **SAFETY:** teacher-supervised step. The teacher connects the battery.

**Parts:** PiPower 5, battery pack, power button, wire.

*How the power board joins the Pi is still being confirmed. Use only the connection your teacher gives you.*

1. With the battery disconnected, put the **SDSIG jumper** on **PI3V3**.
2. Connect the power board to the Pi as your teacher shows.
3. Move the amplifier's power wires to the power board's 5 V output.
4. Connect the power button.
5. Have your teacher check polarity, then connect the battery.
6. Press the button to start. Set **raspi-config → Advanced → Shutdown Behaviour → Full power off**.

**Check it works:** it starts from the battery, charges from USB-C, and holding the button for 2 seconds shuts it down safely. Teacher: ______

---

## Step 8 — Close the deck

**Parts:** all printed parts, screws, inserts, keyboard.

1. Disconnect the battery.
2. Your teacher sets the heat-set inserts.
3. Join the three tray parts with M3 screws.
4. Fix the reader flat against the back wall of the cartridge slot, at least 10 mm from any metal.
5. Fit the battery and power board along the back, then the two blocks.
6. Route the wires so none are pinched or crossing a screw hole.
7. Plug in the short cable and drop the keyboard into its well.

**Check it works:** nothing rattles, the keyboard sits flat, a cartridge slides into the slot, and nothing gets hot. Teacher: ______

---

## Step 9 — Make your cartridge

1. Make or finish your game in microStudio (see **Wiring, Setup and Games**).
2. Export it as HTML5 and unzip it into its own folder.
3. Shut the console down, take out the microSD and copy the folder into `GAMES/games/`.
4. Write `game:` and your folder name on a tag, for example `game:space-dodge`.
5. Stick the tag in the cartridge shell's pocket and close the shell.
6. Add your label, put the card back and switch on.

**Check it works:** pushing your cartridge in starts your game with Wi-Fi off, and pulling it out goes back to the game list. Teacher: ______

---

## When it doesn't work

Change **one** thing at a time, then test again.

| Problem | Try this |
|---|---|
| Screen stays black | Power off and reseat the ribbon. Check the latch and the port. |
| Picture is sideways | Set the orientation to landscape and restart. |
| Three keys at once don't all show | Try other keys, then ask your teacher about the keyboard. |
| Reader doesn't show in `i2cdetect` | Check the two switches say I2C, then check the four wires. |
| Tag reads in your hand but not in the slot | Move the reader away from metal and check the wall thickness. |
| No sound at all | Check the sound board's solder pads and the three sound wires. |
| Headphones work, speaker doesn't | Check the jack's switch pins and the amplifier power. |
| Cartridge says the game isn't on this console | Check the folder name on the tag matches the folder on the card. |

---

## Build log

| Step | What went wrong | What we changed | How we knew it was fixed |
|---|---|---|---|
| | | | |
| | | | |
| | | | |

---

## Look back

1. Go back to your two answers in **Before we start**. What would you change, and why?

_______________________________________________

2. Pick one fault your team fixed. Explain how you worked out where the problem was.

_______________________________________________

3. I could wire the cartridge reader without the guide: ☐ yes ☐ not yet

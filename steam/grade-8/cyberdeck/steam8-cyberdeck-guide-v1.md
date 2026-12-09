# Cyberdeck — Build Guide
STEAM · Grade 8 · Special Project

**Name:** _________________________ **Date:** _____________ **Team:** _____________

> ⚠️ **PROTOTYPE DRAFT:** Nobody has finished this build yet. Sizes, wiring and software are still being tested. Check each step with your teacher before you do it.

---

## What you're building

A handheld game console that runs on a **Raspberry Pi 5** and plays games you write in **Python**. It has a 5-inch screen, a D-pad, A/B/X/Y, Start and Select, a speaker, a headphone jack, a rechargeable battery and a 3D-printed shell (about 258 × 114 × 36 mm).

![Draft 3D model of the finished shell, front view](assembled-front.png)

![Draft 3D model pulled apart: shell pieces, button caps, and green blocks standing in for the electronics](exploded.png)

**How to use this guide:** do the steps in order. Don't start a step until the last **Check it works** has passed and your teacher has initialled it.

---

## Before we start

*No notes. Write your first thinking.*

1. Draw a circuit with a battery, a switch and something that uses power. Show what has to be true for it to work.

_______________________________________________

_______________________________________________

2. A button is not a keyboard. How do you think a computer knows you pressed it?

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
| ☐ | Tactile switches, 12 × 12 mm, with caps | 10 |
| ☐ | Perfboard, 50 × 70 mm | 2 |
| ☐ | PCM5102A sound board (DAC) | 1 |
| ☐ | PAM8403 amplifier board | 1 |
| ☐ | Speaker, 28 mm, 8 Ω, 1–2 W | 1 |
| ☐ | Headphone jack, 3.5 mm, switched (PJ-307 or similar) | 1 |
| ☐ | SunFounder PiPower 5 power board with its battery pack | 1 |
| ☐ | Momentary push button (power) | 1 |
| ☐ | USB-C charger, 32 W or more | 1 |
| ☐ | M2.5 and M3 screws, standoffs and heat-set inserts | 1 set |
| ☐ | 26 AWG wire, small connectors, heat-shrink | |

**Bench tools:** breadboard, jumper wires, soldering iron and stand, solder, wire strippers, screwdrivers, multimeter, calipers, safety glasses.

---

## Step 1 — Print the shell

**Parts:** class print files (from your teacher), MakerBot Sketch, PLA.

The shell is six pieces (centre, left grip and right grip, each with a front and a back) plus the button caps. Printing takes a long time, so start early and do Steps 2 and 3 while you wait.

1. Check with your teacher which print files are the current ones.
2. Print the fit test pieces first (screen corner and button group).
3. Hold the real parts against the test pieces. Report anything that doesn't fit.
4. Print the front halves face down.
5. Print the back halves with the inside facing up.
6. Print the button caps with the flange down.

**Check it works:** each front half meets its back half with no gap. Teacher: ______

---

## Step 2 — Set up the Raspberry Pi

**Parts:** Pi 5, cooler, microSD, charger, monitor, keyboard.

1. Fit the active cooler to the Pi.
2. Use Raspberry Pi Imager to put **Raspberry Pi OS (64-bit), desktop** on the microSD.
3. In the Imager settings, give the Pi the name `handheld` and make a user.
4. Put the card in the Pi, then plug in the monitor and keyboard.
5. Plug in power and finish the first start-up.
6. Add the settings from the **Wiring, Setup and Games** sheet.

**Check it works:** the desktop appears and the Pi restarts without errors. Teacher: ______

---

## Step 3 — Test everything on the breadboard

**Parts:** Pi 5, screen and ribbon, 10 switches, sound board, amplifier, speaker, breadboard, jumpers, class test scripts.

Test **before** you solder. A wrong wire on a breadboard takes seconds to fix.

1. With power off, connect the ribbon from the screen to the Pi port marked **CAM/DISP 1**. Open the latch gently, slide the ribbon in, close the latch.
2. Power on. The screen starts sideways (portrait): set it to landscape in **Preferences → Screen Configuration**.
3. Power off. Put the 10 switches on the breadboard, each across the centre gap.
4. Wire one corner leg of each switch to **GND** and the opposite corner leg to its GPIO pin.
5. Run the button test script from your teacher and press all 10.
6. Power off. Wire the sound board, amplifier and speaker using the sound diagram.
7. Turn the volume low, take headphones off your ears, and run the sound test.

**Check it works:** all 10 buttons register once per press. Headphones in the sound board's jack play "front left" then "front right"; the speaker plays only "front left", because it uses one channel. Teacher: ______

**Explain:** why do we test on a breadboard before soldering?

_______________________________________________

---

## Step 4 — Solder the buttons

**Parts:** 2 perfboards, 10 switches, wire, soldering gear.

**Predict first:** each grip board has 5 buttons. How many wires go from one board back to the Pi? My prediction: ______ because _______________________________________________

1. Practise one solder joint on scrap before touching the real board.
2. Place Up, Down, Left, Right and Select on the left board.
3. Place A, B, X, Y and Start on the right board.
4. Solder the switches in place.
5. On each board, join one leg of every switch to a shared ground wire.
6. Add one signal wire per button and label it with the button name.
7. With power off, test each button with the multimeter on beep (continuity).

**Check it works:** each button beeps only while pressed. Connect to the Pi and run the button test again. Teacher: ______

---

## Step 5 — Build the sound

**Parts:** sound board (DAC), switched jack, amplifier, speaker.

1. Find the jack's switch pins with the multimeter: they beep with no plug and stop when a plug goes in.
2. Solder the sound board to the jack.
3. Wire the jack's switch pins to the amplifier input.
4. Connect the speaker to **one** amplifier channel, **L+ and L−**.
5. **Never** connect a speaker wire to ground.
6. Cover every bare joint with heat-shrink.

**Check it works:** sound comes from the speaker, and moves to the headphones when you plug them in. Teacher: ______

---

## Step 6 — Mount the screen

**Parts:** centre front, screen, ribbon, Pi, standoffs, M2.5 screws.

1. Screw the Pi to the back of the screen on its standoffs, chips facing away from the screen.
2. Connect the ribbon and check it isn't creased or pinched.
3. Set the screen into the pocket in the centre front.
4. Check that you can still reach the microSD card.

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

## Step 8 — Close the shell

**Parts:** all shell pieces, caps, screws, inserts.

1. Disconnect the battery.
2. Your teacher sets the heat-set inserts.
3. Drop the button caps into the front halves.
4. Screw the button boards to the grip fronts.
5. Route the wires so none are pinched or crossing a screw hole.
6. Bolt each grip back to the centre back.
7. Screw each front half to its back half.

![Draft 3D model with the front removed, showing where the parts sit](inside-front-removed.png)

**Check it works:** nothing rattles, every button clicks and springs back, and nothing gets hot. Teacher: ______

---

## Step 9 — Load your game

1. Make or finish your game in microStudio (see **Wiring, Setup and Games**).
2. Export it as HTML5 and unzip it into its own folder.
3. Shut the console down and take out the microSD.
4. Copy the folder into `GAMES/games/`.
5. Put the card back and switch on.

**Check it works:** your game is in the list, runs with Wi-Fi off, and every button you use responds. Teacher: ______

---

## When it doesn't work

Change **one** thing at a time, then test again.

| Problem | Try this |
|---|---|
| Screen stays black | Power off and reseat the ribbon. Check the latch and the port. |
| Picture is sideways | Set the orientation to landscape and restart. |
| One button never works | Check its GPIO pin. Use two opposite corner legs. |
| No sound at all | Check the sound board's solder pads and the three sound wires. |
| Headphones work, speaker doesn't | Check the jack's switch pins and the amplifier power. |
| Game is silent or pictures are missing | Open it from the console's game list, not by double-clicking the file. |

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

3. I could wire a button to a Pi without the guide: ☐ yes ☐ not yet

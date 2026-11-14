-- Realm v2: draw Hesper, Pell and Orrin as native 32×32 pixel art in Aseprite (no 3D render), with the standard
-- layers (Shadow, Outline, Body, Guide hidden) and tags (idle_s idle_n idle_e walk_s walk_n walk_e, 8 frames each,
-- 125 ms). Colours are the Realm palette (art/realm2/palette.gpl).
--   aseprite -b --script scripts/aseprite/draw_characters.lua            # refuses to replace existing sprites
--   aseprite -b --script-param force=1 --script scripts/aseprite/draw_characters.lua
-- Re-export with scripts/aseprite/export_sprites.sh.

local P = app.params
local force = P.force == "1"
local root = P.root or "art/realm2"
local DIRS = { "s", "n", "e" }
local PEOPLE = { "hesper", "pell", "orrin" }

local pal = Palette{ fromFile = root .. "/palette.gpl" }
if not pal then error("no palette at " .. root .. "/palette.gpl") end
local COLS = {}
for i = 0, #pal - 1 do
  local c = pal:getColor(i)
  COLS[string.format("%02x%02x%02x", c.red, c.green, c.blue)] = c
end
local function C(hex)
  local c = COLS[hex]
  if not c then error("palette has no colour " .. hex) end
  return c
end

-- Palette names used by the drawings.
local INK, BROWN = "2b2821", "624c3c"
local SKIN, CREAM = "d9ac8b", "e3cfb4"
local BLUE, SLATE, TEAL = "243d5c", "5d7275", "5c8b93"
local TAN, RED = "b1a58d", "b03a48"
local ORANGE, GOLD, GREEN = "d4804d", "e0c872", "3e6958"

local W, H = 32, 32
local function newgrid() return {} end
local function put(g, x, y, c)
  if x >= 0 and x < W and y >= 0 and y < H then g[y * W + x] = c end
end
local function box(g, x0, y0, x1, y1, c)
  for y = y0, y1 do for x = x0, x1 do put(g, x, y, c) end end
end
local function taper(g, y0, y1, w0, w1, c, cx)
  for y = y0, y1 do
    local t = (y1 == y0) and 0 or (y - y0) / (y1 - y0)
    local w = math.floor(w0 + (w1 - w0) * t + 0.5)
    local x0 = cx - math.floor(w / 2)
    for x = x0, x0 + w - 1 do put(g, x, y, c) end
  end
end
local function ellipse(g, cx, cy, rx, ry, c)
  for y = cy - ry, cy + ry do
    for x = cx - rx, cx + rx do
      local dx, dy = (x - cx) / rx, (y - cy) / ry
      if dx * dx + dy * dy <= 1.0 then put(g, x, y, c) end
    end
  end
end
local function line(g, x0, y0, x1, y1, c)
  local dx, dy = math.abs(x1 - x0), math.abs(y1 - y0)
  local sx, sy = x0 < x1 and 1 or -1, y0 < y1 and 1 or -1
  local err = dx - dy
  while true do
    put(g, x0, y0, c)
    if x0 == x1 and y0 == y1 then break end
    local e2 = 2 * err
    if e2 > -dy then err = err - dy; x0 = x0 + sx end
    if e2 < dx then err = err + dx; y0 = y0 + sy end
  end
end

-- A rounded 8 × 8 head with the face left for the caller.
local function head8(g, cx, top, skin)
  for y = 0, 7 do
    local inset = (y == 0 or y == 7) and 1 or 0
    for x = cx - 4 + inset, cx + 3 - inset do put(g, x, top + y, skin) end
  end
end

-- ── Hesper: moss robe, cream apron, rust shawl, slouch hat, grey bun ──
local function hesper_body(g, bx, dir, ax)
  if dir == "e" then
    -- side: narrower robe, apron on the front (right), one arm
    taper(g, 16, 20, 9, 8, GREEN, 16 + bx)
    taper(g, 20, 29, 8, 13, GREEN, 16 + bx)
    box(g, 9 + bx, 29, 22 + bx, 29, SLATE)
    taper(g, 20, 29, 3, 4, CREAM, 19 + bx)             -- apron edge, front
    box(g, 12 + bx, 16, 21 + bx, 16, RED)
    box(g, 12 + bx, 17, 21 + bx, 17, RED)
    box(g, 13 + (ax or 0) + bx, 17, 17 + (ax or 0) + bx, 24, SLATE)  -- near sleeve
    box(g, 13 + (ax or 0) + bx, 25, 16 + (ax or 0) + bx, 26, SKIN)   -- hand
    box(g, 11 + bx, 18, 11 + bx, 25, GREEN)
  else
    taper(g, 16, 20, 11, 10, GREEN, 16 + bx)
    taper(g, 20, 29, 10, 15, GREEN, 16 + bx)
    box(g, 9 + bx, 29, 23 + bx, 29, SLATE)
    taper(g, 18, 29, 5, 7, CREAM, 16 + bx)             -- apron
    box(g, 8 + bx, 17, 9 + bx, 24, SLATE)              -- sleeves
    box(g, 23 + bx, 17, 24 + bx, 24, SLATE)
    box(g, 8 + bx, 25, 9 + bx, 26, SKIN)               -- hands
    box(g, 23 + bx, 25, 24 + bx, 26, SKIN)
    box(g, 10 + bx, 16, 22 + bx, 16, RED)              -- shawl
    box(g, 10 + bx, 17, 13 + bx, 17, RED)
    box(g, 19 + bx, 17, 22 + bx, 17, RED)
    box(g, 10 + bx, 18, 12 + bx, 18, RED)
    box(g, 20 + bx, 18, 22 + bx, 18, RED)
    if dir == "n" then
      box(g, 13 + bx, 18, 14 + bx, 20, CREAM)          -- apron ties at the back
      box(g, 18 + bx, 18, 19 + bx, 20, CREAM)
    end
  end
end

local function hesper_head(g, hx, hy, dir)
  local cx, top = 16 + hx, 7 + hy
  -- brim first, then the crown over it
  box(g, 8 + hx, 4 + hy, 23 + hx, 5 + hy, BROWN)
  box(g, 8 + hx, 6 + hy, 10 + hx, 6 + hy, BROWN)
  box(g, 21 + hx, 6 + hy, 23 + hx, 6 + hy, BROWN)
  taper(g, 1 + hy, 4 + hy, 6, 10, BROWN, cx)
  box(g, 11 + hx, 4 + hy, 20 + hx, 4 + hy, SLATE)      -- hat band
  box(g, 21 + hx, 3 + hy, 22 + hx, 3 + hy, RED)        -- rosehip sprig
  head8(g, cx, top, SKIN)
  put(g, cx - 5, top + 3, SKIN); put(g, cx - 5, top + 4, SKIN)
  put(g, cx + 4, top + 3, SKIN); put(g, cx + 4, top + 4, SKIN)
  box(g, cx - 4, top, cx + 3, top, TAN)                -- fringe under the brim
  if dir == "n" then
    box(g, cx - 4, top, cx + 3, top + 6, TAN)          -- the back of the head
    ellipse(g, cx, top + 7, 3, 2, TAN)                 -- the bun
    box(g, cx - 3, top + 7, cx + 2, top + 7, TAN)
  else
    box(g, cx - 5, top + 1, cx - 4, top + 5, TAN)      -- hair at the sides
    box(g, cx + 4, top + 1, cx + 5, top + 5, TAN)
    if dir == "e" then
      put(g, cx + 2, top + 3, INK)                     -- one eye, profile
      box(g, cx + 4, top + 3, cx + 5, top + 3, SKIN)   -- nose
      box(g, cx + 4, top + 4, cx + 4, top + 4, SKIN)
      box(g, cx + 2, top + 6, cx + 4, top + 6, INK)    -- mouth
      box(g, cx - 5, top + 2, cx - 4, top + 5, TAN)    -- hair at the back
      ellipse(g, cx - 5, top + 6, 2, 2, TAN)           -- bun
    else
      put(g, cx - 2, top + 3, INK); put(g, cx + 2, top + 3, INK)
      box(g, cx - 1, top + 6, cx + 1, top + 6, INK)
      put(g, cx - 2, top + 6, SKIN); put(g, cx + 2, top + 6, SKIN)
    end
  end
end

-- ── Pell: mustard tunic, red scarf, curly dark hair, satchel, shorter ──
local function pell_body(g, bx, dir, pose)
  if dir == "e" then
    taper(g, 15, 20, 9, 8, ORANGE, 16 + bx)
    taper(g, 20, 24, 8, 11, ORANGE, 16 + bx)
    box(g, 10 + bx, 24, 21 + bx, 24, GOLD)
    box(g, 11 + bx, 15, 19 + bx, 15, RED)              -- scarf
    box(g, 11 + bx, 16, 13 + bx, 17, RED)
    box(g, 17 + bx, 16, 18 + bx, 17, RED)
    box(g, 11 + bx, 17, 13 + bx, 20, RED)              -- scarf tail at the back
    box(g, 13 + (pose.arm or 0) + bx, 17, 16 + (pose.arm or 0) + bx, 22, ORANGE)  -- near sleeve
    box(g, 13 + (pose.arm or 0) + bx, 23, 16 + (pose.arm or 0) + bx, 24, SKIN)   -- hand
    ellipse(g, 11 + bx, 22, 2, 2, BROWN)               -- satchel at the back hip
    line(g, 13 + bx, 16, 11 + bx, 21, BROWN)
  else
    taper(g, 15, 20, 11, 10, ORANGE, 16 + bx)
    taper(g, 20, 24, 10, 13, ORANGE, 16 + bx)
    box(g, 9 + bx, 24, 22 + bx, 24, GOLD)
    box(g, 8 + bx, 16, 9 + bx, 22, ORANGE)             -- sleeves
    box(g, 23 + bx, 16, 24 + bx, 22, ORANGE)
    box(g, 8 + bx, 23, 9 + bx, 24, SKIN)               -- hands
    box(g, 23 + bx, 23, 24 + bx, 24, SKIN)
    box(g, 12 + bx, 15, 19 + bx, 15, RED)              -- scarf
    box(g, 12 + bx, 16, 19 + bx, 16, RED)
    box(g, 18 + bx, 17, 20 + bx, 20, RED)              -- scarf tail, front right
    -- satchel strap and bag
    local bagx = 19
    line(g, 12 + bx, 16, bagx + 1 + bx, 23, BROWN)
    box(g, bagx + bx, 21, bagx + 3 + bx, 25, BROWN)
    box(g, bagx + 1 + bx, 21, bagx + 2 + bx, 21, GOLD)
  end
end

local function pell_head(g, hx, hy, dir)
  local cx, top = 16 + hx, 8 + hy
  ellipse(g, cx, top + 1, 5, 3, BROWN)                 -- curly hair
  put(g, cx - 4, top - 1, BROWN); put(g, cx + 3, top - 1, BROWN)
  put(g, cx - 2, top - 2, BROWN); put(g, cx + 1, top - 2, BROWN)
  put(g, cx - 4, top + 2, INK); put(g, cx + 4, top + 2, INK)
  head8(g, cx, top, SKIN)
  box(g, cx - 4, top, cx + 3, top, BROWN)              -- fringe
  box(g, cx - 5, top + 1, cx - 4, top + 4, BROWN)
  box(g, cx + 4, top + 1, cx + 5, top + 4, BROWN)
  if dir == "n" then
    box(g, cx - 4, top, cx + 3, top + 6, BROWN)
    ellipse(g, cx, top + 5, 4, 2, BROWN)
  elseif dir == "e" then
    put(g, cx + 2, top + 3, INK)
    box(g, cx + 4, top + 3, cx + 5, top + 3, SKIN)     -- nose
    box(g, cx + 4, top + 4, cx + 4, top + 4, SKIN)
    box(g, cx + 2, top + 6, cx + 4, top + 6, INK)      -- mouth
    box(g, cx - 5, top + 1, cx - 3, top + 4, BROWN)
  else
    put(g, cx - 2, top + 3, INK); put(g, cx + 2, top + 3, INK)
    box(g, cx - 1, top + 6, cx + 1, top + 6, INK)
    put(g, cx - 2, top + 6, SKIN); put(g, cx + 2, top + 6, SKIN)
  end
end

-- ── Orrin: tall blue hat, white beard, blue robe with gold trim, staff ──
local function orrin_body(g, bx, dir, ax)
  if dir == "e" then
    taper(g, 16, 20, 9, 8, BLUE, 16 + bx)
    taper(g, 20, 29, 8, 13, BLUE, 16 + bx)
    box(g, 9 + bx, 29, 22 + bx, 29, GOLD)
    box(g, 12 + bx, 16, 21 + bx, 16, GOLD)             -- collar
    box(g, 13 + (ax or 0) + bx, 17, 17 + (ax or 0) + bx, 24, BLUE)   -- near sleeve
    box(g, 13 + (ax or 0) + bx, 25, 16 + (ax or 0) + bx, 26, SKIN)
    box(g, 18 + bx, 17, 18 + bx, 27, GOLD)             -- front trim
    -- staff in front: brown shaft with a gold head
    box(g, 23 + bx, 6, 23 + bx, 31, BROWN)
    box(g, 22 + bx, 3, 24 + bx, 5, GOLD)
    put(g, 23 + bx, 2, GOLD)
  else
    taper(g, 16, 20, 11, 10, BLUE, 16 + bx)
    taper(g, 20, 29, 10, 15, BLUE, 16 + bx)
    box(g, 9 + bx, 29, 23 + bx, 29, GOLD)              -- hem
    box(g, 11 + bx, 19, 21 + bx, 19, GOLD)             -- belt
    box(g, 11 + bx, 16, 21 + bx, 16, GOLD)             -- collar
    box(g, 13 + bx, 17, 14 + bx, 18, GOLD)             -- V of the collar
    box(g, 18 + bx, 17, 19 + bx, 18, GOLD)
    box(g, 8 + bx, 17, 9 + bx, 24, BLUE)               -- sleeves
    box(g, 23 + bx, 17, 24 + bx, 24, BLUE)
    box(g, 8 + bx, 25, 9 + bx, 26, SKIN)
    box(g, 23 + bx, 25, 24 + bx, 26, SKIN)
    -- staff at the character's right hand (screen left in front and back views)
    box(g, 7 + bx, 6, 7 + bx, 31, BROWN)
    box(g, 6 + bx, 3, 8 + bx, 5, GOLD)
    put(g, 7 + bx, 2, GOLD)
  end
end

local function orrin_head(g, hx, hy, dir)
  local cx, top = 16 + hx, 8 + hy
  -- tall hat: a narrow cone on a wide brim, with a gold band
  box(g, 8 + hx, 7 + hy, 23 + hx, 7 + hy, BLUE)
  box(g, 8 + hx, 8 + hy, 10 + hx, 8 + hy, BLUE)
  box(g, 21 + hx, 8 + hy, 23 + hx, 8 + hy, BLUE)
  taper(g, 1 + hy, 7 + hy, 1, 10, BLUE, cx)
  box(g, 12 + hx, 6 + hy, 19 + hx, 6 + hy, GOLD)
  head8(g, cx, top, SKIN)
  put(g, cx - 5, top + 3, SKIN); put(g, cx - 5, top + 4, SKIN)
  put(g, cx + 4, top + 3, SKIN); put(g, cx + 4, top + 4, SKIN)
  box(g, cx - 5, top, cx - 4, top + 5, CREAM)          -- long white hair
  box(g, cx + 4, top, cx + 5, top + 5, CREAM)
  -- beard and moustache
  box(g, cx - 3, top + 4, cx + 2, top + 6, CREAM)
  box(g, cx - 2, top + 7, cx + 1, top + 8, CREAM)
  box(g, cx - 1, top + 9, cx, top + 9, CREAM)
  if dir == "n" then
    box(g, cx - 4, top, cx + 3, top + 8, CREAM)        -- hair down the back
    box(g, cx - 5, top + 2, cx - 4, top + 7, CREAM)
    box(g, cx + 4, top + 2, cx + 5, top + 7, CREAM)
  elseif dir == "e" then
    put(g, cx + 2, top + 3, INK)
    box(g, cx + 4, top + 3, cx + 5, top + 3, SKIN)     -- nose
    box(g, cx + 4, top + 4, cx + 4, top + 4, SKIN)
    box(g, cx + 1, top + 5, cx + 4, top + 7, CREAM)    -- beard in profile
    box(g, cx - 5, top + 1, cx - 3, top + 7, CREAM)
  else
    put(g, cx - 2, top + 3, INK); put(g, cx + 2, top + 3, INK)
  end
end

-- ── animation poses ──
local IDLE = {
  { bx = 0, hy = 0 }, { bx = 0, hy = 0 }, { bx = 0, hy = 1 }, { bx = 0, hy = 1 },
  { bx = 0, hy = 0 }, { bx = 0, hy = 0 }, { bx = 0, hy = 1 }, { bx = 0, hy = 1 },
}
local WALK = {
  { bx = 0, hy = 0, arm = 2, stepL = 1, stepR = -1, liftL = 0, liftR = 0 },
  { bx = 0, hy = 1, arm = 1, stepL = 1, stepR = -1, liftL = 0, liftR = 0 },
  { bx = 0, hy = 0, arm = 0, stepL = 0, stepR = 0, liftL = 1, liftR = 0 },
  { bx = 0, hy = 0, arm = -1, stepL = -1, stepR = 1, liftL = 0, liftR = 0 },
  { bx = 0, hy = 0, arm = -2, stepL = -1, stepR = 1, liftL = 0, liftR = 0 },
  { bx = 0, hy = 1, arm = -1, stepL = -1, stepR = 1, liftL = 0, liftR = 0 },
  { bx = 0, hy = 0, arm = 0, stepL = 0, stepR = 0, liftL = 0, liftR = 1 },
  { bx = 0, hy = 0, arm = 1, stepL = 1, stepR = -1, liftL = 0, liftR = 0 },
}

local function draw_legs(g, who, dir, pose)
  local sL, sR = pose.stepL or 0, pose.stepR or 0
  local lL, lR = pose.liftL or 0, pose.liftR or 0
  if dir == "e" then
    sL, sR = sL * 2, sR * 2
  end
  if who == "pell" then
    -- brown legs and boots, with room for the outline between them
    box(g, 12 + sL, 25 - lL, 14 + sL, 28 - lL, BROWN)
    box(g, 18 + sR, 25 - lR, 20 + sR, 28 - lR, BROWN)
    box(g, 11 + sL, 29 - lL, 14 + sL, 31 - lL, BROWN)
    box(g, 18 + sR, 29 - lR, 21 + sR, 31 - lR, BROWN)
  else
    -- boots only; the robe hides the legs
    local bob = (dir == "e") and 2 or 1
    box(g, 12 + sL * bob, 30 - lL, 14 + sL * bob, 31 - lL, BROWN)
    box(g, 18 + sR * bob, 30 - lR, 20 + sR * bob, 31 - lR, BROWN)
  end
end

local function draw_body(g, who, dir, pose)
  local ax = (dir == "e") and (pose.arm or 0) or 0
  if who == "hesper" then
    hesper_body(g, pose.bx or 0, dir, ax)
  elseif who == "pell" then
    pell_body(g, pose.bx or 0, dir, pose)
  else
    orrin_body(g, pose.bx or 0, dir, ax)
  end
end

local function draw_head(g, who, dir, pose)
  local hx, hy = (pose.bx or 0) + (pose.hx or 0), pose.hy or 0
  if who == "hesper" then
    hesper_head(g, hx, hy, dir)
  elseif who == "pell" then
    pell_head(g, hx, hy, dir)
  else
    orrin_head(g, hx, hy, dir)
  end
end

local function neck(g, bx, hy, dir)
  box(g, 14 + bx, 15, 17 + bx, 15, SKIN)
end

local TAGS = {
  { "idle_s", "idle", "s", IDLE }, { "idle_n", "idle", "n", IDLE }, { "idle_e", "idle", "e", IDLE },
  { "walk_s", "walk", "s", WALK }, { "walk_n", "walk", "n", WALK }, { "walk_e", "walk", "e", WALK },
}

local function render_person(name)
  local out = root .. "/sprites/" .. name .. ".aseprite"
  if app.fs.isFile(out) and not force then
    error("refusing to overwrite " .. out .. " (pass force=1 to replace it)")
  end
  -- one file per person, six tags in the standard order
  local spr = Sprite(W, H, ColorMode.RGB)
  spr:setPalette(pal)
  local body = spr.layers[1]; body.name = "Body"
  local outline = spr:newLayer(); outline.name = "Outline"
  local shadow = spr:newLayer(); shadow.name = "Shadow"
  local guide = spr:newLayer(); guide.name = "Guide"; guide.isVisible = false
  shadow.stackIndex = 1
  outline.stackIndex = 2
  guide.stackIndex = 4
  local total = #TAGS * 8
  for _ = 2, total do spr:newEmptyFrame() end
  for i = 1, total do spr.frames[i].duration = 0.125 end

  local f = 1
  for _, t in ipairs(TAGS) do
    local tagName, dir, poses = t[1], t[3], t[4]
    local tag = spr:newTag(f, f + 7); tag.name = tagName
    for k, pose in ipairs(poses) do
      local g = newgrid()
      draw_legs(g, name, dir, pose)
      draw_body(g, name, dir, pose)
      neck(g, pose.bx or 0, pose.hy or 0, dir)
      draw_head(g, name, dir, pose)
      local bcel = spr:newCel(body, f)
      local bimg, ox, oy = bcel.image, bcel.position.x, bcel.position.y
      for y = 0, H - 1 do
        for x = 0, W - 1 do
          local c = g[y * W + x]
          if c then bimg:drawPixel(x - ox, y - oy, C(c)) end
        end
      end
      local ocel = spr:newCel(outline, f)
      local oimg, oox, ooy = ocel.image, ocel.position.x, ocel.position.y
      for y = 0, H - 1 do
        for x = 0, W - 1 do
          if not g[y * W + x] then
            local n = (x > 0 and g[y * W + x - 1]) or (x < W - 1 and g[y * W + x + 1])
                   or (y > 0 and g[(y - 1) * W + x]) or (y < H - 1 and g[(y + 1) * W + x])
            if n then oimg:drawPixel(x - oox, y - ooy, C(INK)) end
          end
        end
      end
      local scel = spr:newCel(shadow, f)
      local simg, sox, soy = scel.image, scel.position.x, scel.position.y
      for y = 30, 31 do
        for x = 10, 21 do
          simg:drawPixel(x - sox, y - soy, C(INK))
        end
      end
      f = f + 1
    end
  end
  spr:saveAs(out)
  print("made " .. out .. " (" .. total .. " frames, " .. #TAGS .. " tags)")
end

for _, name in ipairs(PEOPLE) do
  render_person(name)
end

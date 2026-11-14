-- Realm v2: make a starter .aseprite file with the Realm palette (art/realm2/palette.gpl), the standard layers and the standard tags,
-- so every sprite exports the same way. Run by scripts/aseprite/new_sprite.sh (or by hand):
--   aseprite -b --script-param name=hero --script-param kind=person --script scripts/aseprite/new_sprite.lua
-- kinds:
--   person  32×32 frames; tags idle_s idle_n idle_e walk_s walk_n walk_e (west = east flipped in Godot)
--   prop    32×32, one frame, tag idle
--   tiles   one 128×128 frame on a 16 px grid (8×8 tiles), no tags
-- The placeholder drawing is grey blocks only: replace it by hand. The pivot (feet) is the bottom-centre pixel.

local P = app.params
local name = P.name or "sprite"
local kind = P.kind or "person"
local root = P.root or "art/realm2"

-- Palette: art/realm2/palette.gpl (Japanese Woodblock, 12 colours). Swap the file to change every new sprite.
local PALFILE = root .. "/palette.gpl"
local pal = Palette{ fromFile = PALFILE }
if not pal then error("no palette at " .. PALFILE) end

-- The placeholder drawing asks for a colour by role and gets the nearest palette colour, so any palette works.
local function nearest(rgb)
  local r, g, b = (rgb >> 16) & 255, (rgb >> 8) & 255, rgb & 255
  local best, bd = pal:getColor(0), 1e9
  for i = 0, #pal - 1 do
    local c = pal:getColor(i)
    local d = (c.red - r) ^ 2 + (c.green - g) ^ 2 + (c.blue - b) ^ 2
    if d < bd then best, bd = c, d end
  end
  return best
end
local ROLE = {
  shadow = nearest(0x2b2821), cloth = nearest(0x243d5c), skin = nearest(0xd9ac8b), hair = nearest(0x624c3c),
  wood = nearest(0xd4804d), grass = nearest(0x3e6958), grass2 = nearest(0x5d7275),
}

local w, h, frames, tags = 32, 32, 1, {}
if kind == "person" then
  tags = { {"idle_s", 2}, {"idle_n", 2}, {"idle_e", 2}, {"walk_s", 4}, {"walk_n", 4}, {"walk_e", 4} }
  frames = 0
  for _, t in ipairs(tags) do frames = frames + t[2] end
elseif kind == "prop" then
  tags = { {"idle", 1} }
elseif kind == "tiles" then
  w, h = 128, 128
else
  error("kind must be person, prop or tiles")
end

local spr = Sprite(w, h, ColorMode.RGB)
spr:setPalette(pal)
spr.gridBounds = Rectangle(0, 0, 16, 16)

-- Layers: Shadow (bottom), Body, Detail. "Guide" layers are hidden and never exported.
local body = spr.layers[1]
body.name = "Body"
local shadow = spr:newLayer(); shadow.name = "Shadow"; shadow.stackIndex = 1
local detail = spr:newLayer(); detail.name = "Detail"
local guide = spr:newLayer(); guide.name = "Guide"; guide.isVisible = false

for _ = 2, frames do spr:newEmptyFrame() end
for i = 1, frames do spr.frames[i].duration = 0.15 end

-- Placeholder drawing so the file exports and tests see something.
local function rect(layer, frame, x0, y0, x1, y1, c)
  local cel = layer:cel(frame) or spr:newCel(layer, frame)
  local img = cel.image
  local col = c
  local ox, oy = cel.position.x, cel.position.y
  for y = y0, y1 do for x = x0, x1 do img:drawPixel(x - ox, y - oy, col) end end
end

if kind == "person" or kind == "prop" then
  local f = 1
  for ti, t in ipairs(tags) do
    local tag = spr:newTag(f, f + t[2] - 1)
    tag.name = t[1]
    for k = 0, t[2] - 1 do
      local bob = (t[1]:sub(1, 4) == "walk" and k % 2 == 1) and 1 or 0
      rect(shadow, f + k, 10, 29, 21, 30, ROLE.shadow)
      if kind == "person" then
        rect(body, f + k, 11, 12 + bob, 20, 28, ROLE.cloth)   -- tunic
        rect(body, f + k, 12, 4 + bob, 19, 11 + bob, ROLE.skin) -- head
        rect(detail, f + k, 12, 4 + bob, 19, 5 + bob, ROLE.hair) -- hair
      else
        rect(body, f + k, 9, 14, 22, 28, ROLE.wood)
      end
    end
    f = f + t[2]
  end
else
  -- tiles: a checker so each 16 px cell is visible
  for ty = 0, 7 do for tx = 0, 7 do
    local c = ((tx + ty) % 2 == 0) and ROLE.grass or ROLE.grass2
    rect(body, 1, tx * 16, ty * 16, tx * 16 + 15, ty * 16 + 15, c)
  end end
  spr:deleteLayer(shadow)
end

local dir = root .. "/" .. ((kind == "tiles") and "tiles" or "sprites")
spr:saveAs(dir .. "/" .. name .. ".aseprite")
print("made " .. dir .. "/" .. name .. ".aseprite (" .. kind .. ", " .. frames .. " frames)")

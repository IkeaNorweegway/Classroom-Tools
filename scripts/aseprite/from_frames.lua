-- Realm v2: build a 32×32 person sprite from the PNG frames rendered by scripts/blender/sprite_render.py.
-- Each frame is snapped to the Realm palette (art/realm2/palette.gpl), given a 1 px ink outline and a soft shadow,
-- and tagged idle_s idle_n idle_e walk_s walk_n walk_e (8 frames each, 125 ms). West is not made: Godot mirrors east.
-- Run by scripts/aseprite/sprites_from_blender.sh, or by hand:
--   aseprite -b --script-param frames=/abs/out/hesper --script-param name=hesper --script scripts/aseprite/from_frames.lua
-- An existing art/realm2/sprites/<name>.aseprite is never overwritten unless force=1, so hand touch-ups survive.

local P = app.params
local name, framesDir, force = P.name, P.frames, P.force == "1"
if not name or not framesDir then error("from_frames.lua needs name= and frames=") end
local root = P.root or "art/realm2"
local out = root .. "/sprites/" .. name .. ".aseprite"
if app.fs.isFile(out) and not force then
  error("refusing to overwrite " .. out .. " (it may have been touched up by hand; pass force=1 to replace it)")
end

local PALFILE = root .. "/palette.gpl"
local pal = Palette{ fromFile = PALFILE }
if not pal then error("no palette at " .. PALFILE) end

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

local W, H = 32, 32
local INK = nearest(0x2b2821)          -- outline and shadow: the palette's darkest colour
local TAGS = {                          -- tag, clip folder, camera side
  { "idle_s", "idle", "s" }, { "idle_n", "idle", "n" }, { "idle_e", "idle", "e" },
  { "walk_s", "walk", "s" }, { "walk_n", "walk", "n" }, { "walk_e", "walk", "e" },
}

local spr = Sprite(W, H, ColorMode.RGB)
spr:setPalette(pal)

-- Layers, bottom to top: Shadow, Outline, Body, Guide (hidden, empty).
local body = spr.layers[1]
body.name = "Body"
local outline = spr:newLayer(); outline.name = "Outline"
local shadow = spr:newLayer(); shadow.name = "Shadow"
local guide = spr:newLayer(); guide.name = "Guide"; guide.isVisible = false
shadow.stackIndex = 1
outline.stackIndex = 2
guide.stackIndex = 4

local total = #TAGS * 8
for _ = 2, total do spr:newEmptyFrame() end
for i = 1, total do spr.frames[i].duration = 0.125 end

local function cel(layer, frame)
  local c = spr:newCel(layer, frame)
  return c, c.image, c.position.x, c.position.y
end

local f = 1
for _, t in ipairs(TAGS) do
  local tagName, clip, side = t[1], t[2], t[3]
  local tag = spr:newTag(f, f + 7)
  tag.name = tagName
  for k = 0, 7 do
    local path = framesDir .. "/" .. clip .. "_" .. side .. "_" .. k .. ".png"
    local src = Image{ fromFile = path }
    if not src then error("no frame image at " .. path) end
    if src.width ~= W or src.height ~= H then
      error(path .. " is " .. src.width .. "×" .. src.height .. ", expected " .. W .. "×" .. H)
    end

    local opaque = {}
    local _, img, ox, oy = cel(body, f)
    for y = 0, H - 1 do
      for x = 0, W - 1 do
        local p = src:getPixel(x, y)
        if app.pixelColor.rgbaA(p) >= 128 then
          local rgb = app.pixelColor.rgbaR(p) * 65536 + app.pixelColor.rgbaG(p) * 256 + app.pixelColor.rgbaB(p)
          img:drawPixel(x - ox, y - oy, nearest(rgb))
          opaque[y * W + x] = true
        end
      end
    end

    -- 1 px ink outline on every transparent pixel that touches an opaque Body pixel (4-neighbour).
    local _, oimg, oox, ooy = cel(outline, f)
    for y = 0, H - 1 do
      for x = 0, W - 1 do
        if not opaque[y * W + x] and
           ((y > 0 and opaque[(y - 1) * W + x]) or (y < H - 1 and opaque[(y + 1) * W + x]) or
            (x > 0 and opaque[y * W + x - 1]) or (x < W - 1 and opaque[y * W + x + 1])) then
          oimg:drawPixel(x - oox, y - ooy, INK)
        end
      end
    end

    -- A 12 × 2 ellipse of shadow under the feet (rows 30–31).
    local _, simg, sox, soy = cel(shadow, f)
    for y = 30, 31 do
      for x = 10, 21 do
        simg:drawPixel(x - sox, y - soy, INK)
      end
    end
    f = f + 1
  end
end

spr:saveAs(out)
print("made " .. out .. " (" .. total .. " frames, tags " .. #TAGS .. ")")

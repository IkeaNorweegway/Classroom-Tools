# One cutscene still, from an external rigged .blend plus the Emberdale set: renders at 6x, box-downsamples
# to a 320 x 136 master, snaps every pixel to the 24-colour cutscene palette in OKLab, and writes the master,
# a 4x game upscale and a 6x promo upscale.
#   BLEND=/abs/hero.blend scripts/blender/render_still.sh bridge_fall
#   flatpak run --env=BLEND=/abs/hero.blend org.blender.Blender -b --python scripts/blender/still_render.py -- shot=bridge_fall [out=DIR] [game_copy=PATH] [raw=PATH]
#
# The shot manifest scripts/blender/stills/<shot>.json owns every position, light and colour. A video block may
# add `set` entries staged for the clip only, `hide` top-level models, a collapsing `bridge`, vertical `cliff` walls, plus
# `sky` (a dusk gradient) and `fog` (mist mixed to a colour).
# Coordinates are
# Blender's: x right, y north, z up; models face -Y. `repeat` is [count, dx, dy]: count copies, the i-th
# offset by (i*dx, i*dy, 0) from `at`. `raw=PATH` also keeps the 6x render for checking the look.
#
# The .blend is opened read-only in memory and is never saved. Its character armature must be named by the
# manifest; the manifest action must exist as an NLA track or an action. If either is missing the script lists
# what is there and exits nonzero. The look is owned here, not by the .blend's compositor.
import sys, os, json, math, struct, zlib, shutil, tempfile, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, mathutils
from bpy_extras.object_utils import world_to_camera_view
import numpy as np
import kit

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))


def die(msg):
    print("ERROR:", msg)
    sys.stdout.flush()
    sys.stderr.flush()
    os._exit(1)


def resolve(path):
    return path if os.path.isabs(path) else os.path.join(ROOT, path)


def hex_rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4))


def srgb_to_linear(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def linear3(h):
    return tuple(srgb_to_linear(c) for c in hex_rgb(h))


def load_palette(path):
    cols = []
    with open(path, "r", encoding="utf-8") as f:
        for line in f:
            p = line.split()
            if len(p) >= 3 and p[0].isdigit() and p[1].isdigit() and p[2].isdigit():
                cols.append((int(p[0]), int(p[1]), int(p[2])))
    if not cols:
        die("no colours in palette: " + path)
    return cols


def read_png(path):
    data = open(path, "rb").read()
    if data[:8] != b"\x89PNG\r\n\x1a\n":
        die("not a PNG: " + path)
    pos, idat = 8, b""
    w = h = bit = ct = None
    while pos < len(data):
        ln = struct.unpack(">I", data[pos:pos + 4])[0]
        typ = data[pos + 4:pos + 8]
        chunk = data[pos + 8:pos + 8 + ln]
        pos += 12 + ln
        if typ == b"IHDR":
            w, h, bit, ct, comp, filt, inter = struct.unpack(">IIBBBBB", chunk)
            if bit != 8 or inter != 0:
                die("unsupported PNG (bit %s, interlace %s)" % (bit, inter))
        elif typ == b"IDAT":
            idat += chunk
        elif typ == b"IEND":
            break
    ch = {6: 4, 2: 3, 0: 1}.get(ct)
    if ch is None:
        die("unsupported PNG colour type %s" % ct)
    raw = zlib.decompress(idat)
    stride = w * ch
    out = bytearray(h * stride)
    prev = bytearray(stride)
    p = 0
    for y in range(h):
        ft = raw[p]
        p += 1
        line = bytearray(raw[p:p + stride])
        p += stride
        if ft == 1:
            for i in range(ch, stride):
                line[i] = (line[i] + line[i - ch]) & 255
        elif ft == 2:
            for i in range(stride):
                line[i] = (line[i] + prev[i]) & 255
        elif ft == 3:
            for i in range(stride):
                a = line[i - ch] if i >= ch else 0
                line[i] = (line[i] + ((a + prev[i]) >> 1)) & 255
        elif ft == 4:
            for i in range(stride):
                a = line[i - ch] if i >= ch else 0
                b = prev[i]
                c = prev[i - ch] if i >= ch else 0
                pp = a + b - c
                pa, pb, pc = abs(pp - a), abs(pp - b), abs(pp - c)
                pr = a if (pa <= pb and pa <= pc) else (b if pb <= pc else c)
                line[i] = (line[i] + pr) & 255
        elif ft != 0:
            die("unsupported PNG filter %s" % ft)
        out[y * stride:(y + 1) * stride] = line
        prev = line
    return w, h, ch, bytes(out)


def write_png(path, w, h, rgba):
    raw = bytearray()
    stride = w * 4
    for y in range(h):
        raw.append(0)
        raw += rgba[y * stride:(y + 1) * stride]

    def chunk(t, d):
        return struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d) & 0xFFFFFFFF)

    png = b"\x89PNG\r\n\x1a\n"
    png += chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 6, 0, 0, 0))
    png += chunk(b"IDAT", zlib.compress(bytes(raw), 9))
    png += chunk(b"IEND", b"")
    with open(path, "wb") as f:
        f.write(png)


def srgb_to_linear_arr(a):
    return np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)


def oklab(rgb):
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b
    m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b
    s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b
    l_, m_, s_ = np.cbrt(l), np.cbrt(m), np.cbrt(s)
    L = 0.2104542553 * l_ + 0.7936177850 * m_ - 0.0040720468 * s_
    A = 1.9779984951 * l_ - 2.4285922050 * m_ + 0.4505937099 * s_
    B = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.8086757660 * s_
    return np.stack([L, A, B], -1)


def snap(pix, palette):
    """pix: H x W x 3 sRGB uint8 -> nearest palette colour in OKLab."""
    pal = np.array(palette, dtype=np.float64) / 255.0
    pal_lab = oklab(srgb_to_linear_arr(pal))
    flat = pix.reshape(-1, 3).astype(np.float64) / 255.0
    lab = oklab(srgb_to_linear_arr(flat))
    d = ((lab[:, None, :] - pal_lab[None, :, :]) ** 2).sum(-1)
    return np.array(palette, dtype=np.uint8)[d.argmin(1)].reshape(pix.shape)


def eevee_engine():
    items = [i.identifier for i in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items]
    for want in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT"):
        if want in items:
            return want
    for i in items:
        if "EEVEE" in i:
            return i
    die("no EEVEE engine found; engines: " + ", ".join(items))


def look_at(ob, point):
    d = mathutils.Vector(point) - ob.location
    ob.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


def descendants(ob):
    out = {ob}
    for c in ob.children_recursive:
        out.add(c)
    return out


def mesh_bbox(objs):
    dg = bpy.context.evaluated_depsgraph_get()
    lo = [float("inf")] * 3
    hi = [float("-inf")] * 3
    for ob in objs:
        if ob.type != "MESH":
            continue
        ev = ob.evaluated_get(dg)
        me = ev.to_mesh()
        mw = ev.matrix_world
        for v in me.vertices:
            p = mw @ v.co
            for i in range(3):
                lo[i] = min(lo[i], p[i])
                hi[i] = max(hi[i], p[i])
        ev.to_mesh_clear()
    if lo[0] == float("inf"):
        die("no meshes in the character")
    return lo, hi


def vertex_material():
    """The set GLBs carry colours in a Color attribute and no materials; draw them flat from that attribute."""
    mat = bpy.data.materials.get("still_vertex_colour")
    if mat is None:
        mat = bpy.data.materials.new("still_vertex_colour")
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = next((n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"), None)
    if bsdf is None:
        return mat
    vc = nt.nodes.new("ShaderNodeVertexColor")
    vc.layer_name = "Color"
    nt.links.new(vc.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 1.0
    return mat


def action_names(rig):
    ad = rig.animation_data
    if ad is None:
        return [], []
    return ([a.name for a in bpy.data.actions], [t.name for t in ad.nla_tracks])


def select_action(rig, want):
    """Unmute the NLA track named want, else set the action named want; list what exists and stop otherwise."""
    ad = rig.animation_data or rig.animation_data_create()
    track = next((t for t in ad.nla_tracks if t.name == want), None)
    if track is not None:
        for t in ad.nla_tracks:
            t.mute = t != track
        ad.action = None
        return
    act = bpy.data.actions.get(want)
    if act is None:
        print("armature:", rig.name)
        print("actions:", [x.name for x in bpy.data.actions])
        print("nla tracks:", [t.name for t in ad.nla_tracks])
        die("action %r not found; see the lists above" % want)
    for t in ad.nla_tracks:
        t.mute = True
    ad.action = act


def wood_material():
    mat = bpy.data.materials.new("__bridge_wood")
    mat.use_nodes = True
    bsdf = next((n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
    if bsdf is not None:
        bsdf.inputs["Base Color"].default_value = (*linear3("#7a4a2e"), 1.0)
        bsdf.inputs["Roughness"].default_value = 1.0
    return mat


def stone_material(color="#6a5a4e"):
    mat = bpy.data.materials.new("__canyon_stone")
    mat.use_nodes = True
    bsdf = next((n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
    if bsdf is not None:
        bsdf.inputs["Base Color"].default_value = (*linear3(color), 1.0)
        bsdf.inputs["Roughness"].default_value = 1.0
    return mat


def water_material(color="#bcd6e0"):
    mat = bpy.data.materials.new("__fall_water")
    mat.use_nodes = True
    bsdf = next((n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
    if bsdf is not None:
        bsdf.inputs["Base Color"].default_value = (*linear3(color), 1.0)
        bsdf.inputs["Roughness"].default_value = 0.2
    return mat


def add_box(name, loc, scale, mat, parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, scale=scale)
    ob = bpy.context.active_object
    ob.name = name
    ob.data.materials.append(mat)
    if parent is not None:
        ob.parent = parent
        ob.matrix_parent_inverse = parent.matrix_world.inverted()
    return ob


def add_child_box(name, loc, scale, mat, parent):
    """A box at a local offset under parent, so it moves and turns with it."""
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0.0, 0.0, 0.0), scale=scale)
    ob = bpy.context.active_object
    ob.name = name
    ob.data.materials.append(mat)
    ob.parent = parent
    ob.location = loc
    return ob


def build_cliff(sc, cfg, mat):
    """Two vertical rock faces inside the gorge, down to the river below."""
    y0 = float(cfg.get("y0", -4.0))
    y1 = float(cfg.get("y1", 8.0))
    top = float(cfg.get("top", 0.05))
    bottom = float(cfg.get("bottom", -3.9))
    thick = float(cfg.get("thick", 0.5))
    for x in cfg.get("walls", [-1.0, 1.0]):
        add_box("__cliff_%+.0f" % x, (float(x), (y0 + y1) / 2.0, (top + bottom) / 2.0),
                (thick, y1 - y0, top - bottom), mat)


def build_waterfall(sc, cfg, water, stone):
    """A tall sheet of falling water with rocky edges at the lawn lip."""
    ax, ay = (float(cfg.get("at", [0.0, 6.0])[0]), float(cfg.get("at", [0.0, 6.0])[1]))
    width = float(cfg.get("width", 3.0))
    top = float(cfg.get("top", 1.2))
    bottom = float(cfg.get("bottom", -4.6))
    thick = float(cfg.get("thick", 0.15))
    add_box("__water_sheet", (ax, ay, (top + bottom) / 2.0), (width, thick, top - bottom), water)
    for rx in cfg.get("rocks", [-1.6, 1.6]):
        add_box("__water_rock_%+.1f" % rx, (float(rx), ay, 0.05), (0.7, 0.5, 0.75), stone)


def build_bridge(sc, cfg, wood):
    """A continuous deck with side rails, plus two end towers that stay after the fall."""
    from_x = float(cfg.get("from_x", -3.0))
    to_x = float(cfg.get("to_x", 3.0))
    nplanks = max(2, int(cfg.get("planks", 22)))
    sag = float(cfg.get("sag", 0.22))
    span = to_x - from_x
    pw = span / nplanks

    towers = []
    for ex in (from_x, to_x):
        for side in (-1, 1):
            towers.append(add_box("__tower_post_%+.0f_%d" % (ex, side),
                                  (ex, side * 0.5, 0.7), (0.12, 0.12, 1.4), wood))
        towers.append(add_box("__tower_cross_%+.0f" % ex,
                              (ex, 0.0, 1.4), (0.16, 1.15, 0.12), wood))

    planks = []
    for i in range(nplanks):
        x = from_x + (i + 0.5) * pw
        z = -sag * math.sin(math.pi * (x - from_x) / span)
        ob = add_box("__bridge_plank_%02d" % i, (x, 0.0, z), (pw * 0.9, 1.6, 0.12), wood)
        for side in (-1, 1):
            add_child_box("__bridge_post_%02d_%d" % (i, side),
                          (0.0, side * 0.72, 0.32), (0.08, 0.08, 0.64), wood, ob)
            add_child_box("__bridge_rail_%02d_%d" % (i, side),
                          (0.0, side * 0.72, 0.64), (pw * 0.9, 0.06, 0.06), wood, ob)
        planks.append((ob, x, z, i))
    return planks, towers


def import_glb(path):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=path)
    return [o for o in bpy.data.objects if o not in before]


def stage_set(entries, assets, vmat):
    """Import each set entry at its place; `repeat` lays copies along (dx, dy). Returns model -> objects."""
    staged = {}
    for entry in entries:
        model = str(entry["model"])
        path = os.path.join(assets, model + ".glb")
        if not os.path.isfile(path):
            die("set model not found: " + path)
        count, dx, dy = entry.get("repeat", [1, 0, 0])
        for i in range(int(count)):
            new = import_glb(path)
            staged.setdefault(model, []).extend(new)
            tops = [o for o in new if o.parent is None or o.parent not in new]
            for o in tops:
                o.location = mathutils.Vector((float(entry.get("at", [0, 0, 0])[0]) + i * float(dx),
                                               float(entry.get("at", [0, 0, 0])[1]) + i * float(dy),
                                               float(entry.get("at", [0, 0, 0])[2])))
                o.rotation_euler[2] += math.radians(float(entry.get("yaw", 0.0)))
            for o in new:
                if o.type == "MESH":
                    o.data.materials.clear()
                    o.data.materials.append(vmat)
    return staged


def sky_world(sc, cfg):
    """A vertical dusk gradient instead of a flat void: window Y drives a two-stop ramp."""
    bg = next((n for n in sc.world.node_tree.nodes if n.type == "BACKGROUND"), None)
    if bg is None:
        return
    nt = sc.world.node_tree
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    nt.links.new(tc.outputs["Window"], sep.inputs["Vector"])
    nt.links.new(sep.outputs["Y"], ramp.inputs["Fac"])
    ramp.color_ramp.elements[0].position = float(cfg.get("bottom_at", 0.0))
    ramp.color_ramp.elements[0].color = (*linear3(cfg.get("bottom", "#41566b")), 1.0)
    ramp.color_ramp.elements[1].position = 1.0
    ramp.color_ramp.elements[1].color = (*linear3(cfg.get("top", "#0e1620")), 1.0)
    nt.links.new(ramp.outputs["Color"], bg.inputs[0])


def fog_compositor(sc, vl, cfg):
    """Mist pass mixed to a fog colour, so distance reads as air rather than empty space."""
    ws = sc.world.mist_settings
    ws.use_mist = True
    ws.start = float(cfg.get("start", 5.0))
    ws.depth = float(cfg.get("depth", 35.0))
    ws.falloff = str(cfg.get("falloff", "QUADRATIC"))
    vl.use_pass_mist = True
    vl.update()

    ng = bpy.data.node_groups.new("__cutscene_fog", "CompositorNodeTree")
    ng.interface.new_socket(name="Image", in_out="OUTPUT", socket_type="NodeSocketColor")
    sc.compositing_node_group = ng
    rl = ng.nodes.new("CompositorNodeRLayers")
    mix = ng.nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    mix.blend_type = "MIX"
    out = ng.nodes.new("NodeGroupOutput")
    fac = next(i for i in mix.inputs if i.identifier == "Factor_Float")
    a = next(i for i in mix.inputs if i.identifier == "A_Color")
    b = next(i for i in mix.inputs if i.identifier == "B_Color")
    res = next(o for o in mix.outputs if o.identifier == "Result_Color")
    ng.links.new(rl.outputs["Image"], a)
    ng.links.new(rl.outputs["Mist"], fac)
    b.default_value = (*linear3(cfg.get("color", "#3b4f63")), 1.0)
    ng.links.new(res, out.inputs["Image"])


def lerp3(a, b, u):
    return [float(a[i]) + (float(b[i]) - float(a[i])) * u for i in range(3)]


def camera_at(keys, t, fallback):
    if not keys:
        return fallback
    if t <= float(keys[0].get("t", 0.0)):
        k = keys[0]
        return k.get("at"), k.get("look"), k.get("lens", 30)
    if t >= float(keys[-1].get("t", 0.0)):
        k = keys[-1]
        return k.get("at"), k.get("look"), k.get("lens", 30)
    for i in range(len(keys) - 1):
        a, b = keys[i], keys[i + 1]
        t0, t1 = float(a.get("t", 0.0)), float(b.get("t", 0.0))
        if t0 <= t <= t1:
            u = (t - t0) / max(t1 - t0, 1e-6)
            u = u * u * (3.0 - 2.0 * u)
            la, lb = float(a.get("lens", 30)), float(b.get("lens", 30))
            return lerp3(a.get("at"), b.get("at"), u), lerp3(a.get("look"), b.get("look"), u), la + (lb - la) * u
    k = keys[-1]
    return k.get("at"), k.get("look"), k.get("lens", 30)


# ── manifest and source ──
a = kit.args()
shot = a.get("shot", "")
if not shot:
    die("usage: -- shot=NAME  (manifest scripts/blender/stills/NAME.json)")
manifest_path = os.path.join(ROOT, "scripts", "blender", "stills", shot + ".json")
if not os.path.isfile(manifest_path):
    die("no manifest: " + manifest_path)
manifest = json.load(open(manifest_path, "r", encoding="utf-8"))

blend = os.environ.get("BLEND", "")
if not blend:
    die("BLEND is not set: pass BLEND=/absolute/path/to/hero.blend")
blend = resolve(blend)
if not os.path.isfile(blend):
    die("BLEND is not a file: " + blend)
bpy.ops.wm.open_mainfile(filepath=blend)

sc = bpy.context.scene
char = manifest["character"]
rig = bpy.data.objects.get(char["object"])
if rig is None or rig.type != "ARMATURE":
    acts, tracks = action_names(rig) if rig else ([a.name for a in bpy.data.actions], [])
    print("armatures:", [o.name for o in bpy.data.objects if o.type == "ARMATURE"])
    print("actions:", acts)
    print("nla tracks:", tracks)
    die("armature %r not found" % char["object"])

# Keep the character's whole hierarchy (or its armature-modified meshes) and drop everything else.
top = rig
while top.parent:
    top = top.parent
char_objs = descendants(top)
for ob in bpy.data.objects:
    if ob.type == "MESH" and any(m.type == "ARMATURE" and m.object == rig for m in ob.modifiers):
        char_objs |= descendants(ob)
for ob in list(bpy.data.objects):
    if ob not in char_objs:
        bpy.data.objects.remove(ob, do_unlink=True)

# Make sure the character is in the render scene.
seen = {x.name for x in sc.collection.all_objects}
for ob in char_objs:
    if ob.name not in seen:
        try:
            sc.collection.objects.link(ob)
        except RuntimeError:
            pass

# Select the action: the video block can ask for a different one (idle) than the still (walk).
vid = manifest.get("video")
vc = (vid or {}).get("character", {})
want = str(vc.get("action", char.get("action", "walk")))
select_action(rig, want)
frame = int(vc.get("frame", char.get("frame", 1)))
sc.frame_set(frame)
bpy.context.view_layer.update()

# Scale the character to the manifest height, feet at z = 0, then place and turn it.
root = bpy.data.objects.new("__character_root", None)
sc.collection.objects.link(root)
for ob in list(char_objs):
    if ob.parent is None:
        ob.parent = root
        ob.matrix_parent_inverse = root.matrix_world.inverted()
root.rotation_euler = (0.0, 0.0, math.radians(float(char.get("yaw", 0.0))))
bpy.context.view_layer.update()

lo, hi = mesh_bbox(char_objs)
height = hi[2] - lo[2]
if height <= 1e-6:
    die("character has no height")
factor = float(char["height"]) / height
root.scale = (factor, factor, factor)
bpy.context.view_layer.update()
lo, hi = mesh_bbox(char_objs)
at = char.get("at", [0, 0, 0])
root.location += mathutils.Vector((float(at[0]) - (lo[0] + hi[0]) / 2.0,
                                   float(at[1]) - (lo[1] + hi[1]) / 2.0,
                                   float(at[2]) - lo[2]))
bpy.context.view_layer.update()
lo, hi = mesh_bbox(char_objs)
print("character: %s, action %s frame %d, height %.3f -> %.3f, feet z %.3f"
      % (char["object"], want, frame, height, hi[2] - lo[2], lo[2]))

# ── stage the map (optional "map" block) ──
#   "map": { "file": "/abs/brindle.json", "hide": ["forest_4"], "tint": {"Rune_glow": "#f2c84b"} }
# The map is assembled from the game's own export via map_stage (import once, place many). `hide` removes the
# named instances; `tint` recolours named *_glow parts. Composes with the hand-written `set` below.
_map = manifest.get("map")
if _map:
    _mp = _map.get("file")
    if not _mp:
        die("map block needs a 'file' (path to a tools/export_maps.gd JSON)")
    if not os.path.isabs(_mp):
        _mp = os.path.join(ROOT, _mp)
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import map_stage
    _map_res = map_stage.stage(_mp)
    for s in _map_res["skipped"]:
        print("map skipped kind=%s at (%s, %s)" % (s["reason"], s["x"], s["y"]))
    for _h in _map.get("hide", []):
        for ob in list(sc.collection.all_objects):
            if ob.type == "EMPTY" and ob.instance_type == "COLLECTION" and ob.name.split("@")[0] == _h:
                bpy.data.objects.remove(ob, do_unlink=True)
    if _map.get("tint"):
        print("note: map 'tint' in still_render is applied by map_stage from the map JSON's own tint; "
              "placeholder tint keys here are ignored")

# ── stage the Emberdale set ──
assets = os.path.join(ROOT, "godot", "story-engine", "assets", "realm", "emberdale")
vmat = vertex_material()
main_staged = stage_set(manifest.get("set", []), assets, vmat)
if vid:
    stage_set(vid.get("set", []), assets, vmat)
    for model in vid.get("hide", []):
        for ob in main_staged.get(str(model), []):
            for d in list(descendants(ob)):
                if d.name in bpy.data.objects:
                    bpy.data.objects.remove(d, do_unlink=True)

# ── camera, lights, world ──
cam = manifest["camera"]
cam_d = bpy.data.cameras.new("still_cam")
cam_o = bpy.data.objects.new("still_cam", cam_d)
sc.collection.objects.link(cam_o)
cam_o.location = mathutils.Vector(cam.get("at", [0, -9, 0]))
look = cam.get("look", [0, 0, 0])
look_at(cam_o, look)
cam_d.lens = float(cam.get("lens", 50))
cam_d.clip_start = 0.01
cam_d.clip_end = 1000.0
sc.camera = cam_o
bpy.context.view_layer.update()

for i, l in enumerate(manifest.get("lights", [])):
    kind = str(l.get("type", "area")).upper()
    ld = bpy.data.lights.new("still_light_%d" % i, type=kind)
    ld.energy = float(l.get("energy", 100))
    ld.color = linear3(l.get("color", "#ffffff"))
    if hasattr(ld, "shape"):
        ld.shape = "SQUARE"
    if hasattr(ld, "size"):
        ld.size = float(l.get("size", 1.0))
    lo_o = bpy.data.objects.new(ld.name, ld)
    sc.collection.objects.link(lo_o)
    lo_o.location = mathutils.Vector(l.get("at", [0, 0, 0]))
    look_at(lo_o, look)

world = bpy.data.worlds.new("still_world")
sc.world = world
world.use_nodes = True
bg = next((n for n in world.node_tree.nodes if n.type == "BACKGROUND"), None)
if bg is not None:
    bg.inputs[0].default_value = (*linear3(manifest.get("world", "#1b2430")), 1.0)
    bg.inputs[1].default_value = 1.0

# ── render settings and Freestyle ink ──
mw, mh = (int(v) for v in manifest["master"])
scale = int(manifest.get("render_scale", 6))
sc.render.engine = eevee_engine()
sc.render.resolution_x = mw * scale
sc.render.resolution_y = mh * scale
sc.render.resolution_percentage = 100
sc.render.film_transparent = False
sc.render.image_settings.file_format = "PNG"
sc.render.image_settings.color_mode = "RGBA"
sc.render.image_settings.color_depth = "8"
sc.view_settings.view_transform = "Standard"
sc.view_settings.look = "None"
sc.view_settings.exposure = 0.0
sc.view_settings.gamma = 1.0
if hasattr(sc, "eevee"):
    sc.eevee.taa_render_samples = 16

_cx, _cy = (lo[0] + hi[0]) / 2.0, (lo[1] + hi[1]) / 2.0
_p0 = world_to_camera_view(sc, cam_o, mathutils.Vector((_cx, _cy, lo[2])))
_p1 = world_to_camera_view(sc, cam_o, mathutils.Vector((_cx, _cy, hi[2])))
hero_px = abs(_p1[1] - _p0[1]) * mh

ink = float(manifest.get("ink_px", 6))
sc.render.use_freestyle = True
sc.render.line_thickness_mode = "ABSOLUTE"
sc.render.line_thickness = ink
vl = bpy.context.view_layer
vl.use_freestyle = True
fs = vl.freestyle_settings
for ls in list(fs.linesets):
    fs.linesets.remove(ls)
ls = fs.linesets.new("ink")
ls.select_silhouette = True
ls.select_border = True
ls.select_crease = True
ls.select_contour = False
ls.select_external_contour = False
ls.select_material_boundary = False
ls.linestyle.color = linear3(manifest.get("ink", "#2b2821"))
ls.linestyle.thickness = 1.0

# ── video: a Blender-animated cutscene, no palette snap ──
if vid:
    if a.get("size"):
        vw, vh = (int(x) for x in str(a["size"]).split("x"))
    else:
        vw, vh = (int(x) for x in vid.get("size", [1280, 544]))
    fps = int(a.get("fps", vid.get("fps", 24)))
    seconds = float(a.get("seconds", vid.get("seconds", 8.0)))
    nframes = max(1, int(round(seconds * fps)))
    sc.render.resolution_x = vw
    sc.render.resolution_y = vh
    if hasattr(sc, "eevee"):
        sc.eevee.taa_render_samples = int(vid.get("samples", 32))
    vink = float(vid.get("ink_px", manifest.get("ink_px", 2)))
    sc.render.line_thickness = vink
    ls.linestyle.thickness = 1.0
    if vid.get("sky"):
        sky_world(sc, vid["sky"])
    if vid.get("fog"):
        fog_compositor(sc, bpy.context.view_layer, vid["fog"])

    cliff_cfg = vid.get("cliff")
    if cliff_cfg:
        build_cliff(sc, cliff_cfg, stone_material(str(cliff_cfg.get("color", "#6a5a4e"))))

    wf_cfg = vid.get("waterfall")
    if wf_cfg:
        build_waterfall(sc, wf_cfg, water_material(str(wf_cfg.get("color", "#bcd6e0"))),
                        stone_material(str(wf_cfg.get("rock", "#6a5a4e"))))

    bridge_cfg = vid.get("bridge")
    planks = []
    towers = []
    if bridge_cfg:
        planks, towers = build_bridge(sc, bridge_cfg, wood_material())

    pcfg = vid.get("pell")
    if pcfg:
        ppath = os.path.join(ROOT, "godot", "story-engine", "assets", "realm",
                             str(pcfg.get("model", "people/pell")) + ".glb")
        if os.path.isfile(ppath):
            pnew = import_glb(ppath)
            prig = next((o for o in pnew if o.type == "ARMATURE"), None)
            if prig:
                select_action(prig, str(pcfg.get("action", "cheer")))
                for o in pnew:
                    if o.type == "MESH":
                        o.data.materials.clear()
                        o.data.materials.append(vmat)
                proot = bpy.data.objects.new("__pell_root", None)
                sc.collection.objects.link(proot)
                for o in pnew:
                    if o.parent is None:
                        o.parent = proot
                        o.matrix_parent_inverse = proot.matrix_world.inverted()
                bpy.context.view_layer.update()
                plo, phi = mesh_bbox(pnew)
                pheight = phi[2] - plo[2]
                if pheight > 1e-6:
                    pf = float(pcfg.get("height", 0.85)) / pheight
                    proot.scale = (pf, pf, pf)
                    bpy.context.view_layer.update()
                    plo, phi = mesh_bbox(pnew)
                pat = pcfg.get("at", [2.0, 0.3, 0.0])
                proot.rotation_euler = (0.0, 0.0, math.radians(float(pcfg.get("yaw", 0.0))))
                proot.location = (float(pat[0]) - (plo[0] + phi[0]) / 2.0,
                                  float(pat[1]) - (plo[1] + phi[1]) / 2.0,
                                  float(pat[2]) - plo[2])
                print("pell: %s at %s, height %.3f" % (pcfg.get("model"), pat, phi[2] - plo[2]))
        else:
            print("warning: pell model not found: " + ppath)

    keys = sorted(vid.get("camera", []), key=lambda k: float(k.get("t", 0.0)))
    frames_dir = tempfile.mkdtemp(prefix="cutscene_")
    print("video: %s, %dx%d, %d fps, %.1fs (%d frames)" % (shot, vw, vh, fps, seconds, nframes))
    for i in range(nframes):
        t = i / float(fps)
        cat, clook, clens = camera_at(keys, t, (cam.get("at"), cam.get("look"), cam.get("lens", 30)))
        cam_o.location = mathutils.Vector(cat)
        look_at(cam_o, clook)
        cam_d.lens = float(clens)
        if bridge_cfg and planks:
            fall_at = float(bridge_cfg.get("fall_at", 3.0))
            fall_secs = max(1e-6, float(bridge_cfg.get("fall_secs", 2.2)))
            depth = float(bridge_cfg.get("fall_depth", 4.6))
            anchor = max(0, int(bridge_cfg.get("anchor_planks", 2)))
            nplanks = len(planks)
            cx = (float(bridge_cfg.get("from_x", -3.0)) + float(bridge_cfg.get("to_x", 3.0))) / 2.0
            half = max(1e-6, (float(bridge_cfg.get("to_x", 3.0)) - float(bridge_cfg.get("from_x", -3.0))) / 2.0)
            for ob, x0, z0, k in planks:
                dleft = k
                dright = nplanks - 1 - k
                if min(dleft, dright) < anchor:
                    # stays on the tower, a piece dangling into the gorge
                    u = min(1.0, max(0.0, (t - fall_at) / fall_secs))
                    free_dir = 1.0 if dleft < dright else -1.0
                    ob.rotation_euler = (0.0, math.radians(65.0) * free_dir * u, 0.0)
                    ob.location = (x0 - free_dir * 0.12 * u, 0.0, z0 - 0.35 * u)
                else:
                    delay = 0.35 * abs(x0 - cx) / half
                    tau = max(0.0, t - fall_at - delay)
                    u = min(1.0, tau / fall_secs)
                    ob.location = (x0 + 0.18 * math.sin(k * 1.3) * u,
                                   0.12 * math.cos(k * 1.7) * u,
                                   z0 - depth * u * u)
                    ob.rotation_euler = (math.radians(35.0 * math.sin(k * 2.1)) * u,
                                         math.radians(25.0 * math.cos(k * 1.4)) * u,
                                         math.radians(15.0 * math.sin(k * 0.7)) * u)
        bpy.context.view_layer.update()
        sc.render.filepath = os.path.join(frames_dir, "frame_%04d.png" % i)
        bpy.ops.render.render(write_still=True)
        if i % max(1, nframes // 8) == 0 or i == nframes - 1:
            print("  frame %d/%d" % (i + 1, nframes))

    out_dir_v = resolve(a.get("out", manifest["out"]))
    os.makedirs(out_dir_v, exist_ok=True)
    vpath = os.path.join(out_dir_v, vid.get("out", shot + ".ogv"))
    if a.get("noencode"):
        print("frames kept in", frames_dir)
    else:
        ffmpeg = shutil.which("ffmpeg")
        if not ffmpeg:
            die("ffmpeg is needed to encode the Ogg Theora video")
        cmd = [ffmpeg, "-y", "-framerate", str(fps), "-i", os.path.join(frames_dir, "frame_%04d.png"),
               "-c:v", "libtheora", "-q:v", "8", "-an", vpath]
        r = subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
        if r.returncode != 0:
            die("ffmpeg failed: " + r.stderr.decode("utf-8", "replace")[-400:])
        poster_i = nframes - 1
        if bridge_cfg:
            poster_i = min(nframes - 1, int(round(
                (float(bridge_cfg.get("fall_at", 0)) + float(bridge_cfg.get("fall_secs", 0))) * fps)))
        poster = os.path.join(out_dir_v, vid.get("poster", "poster_%dx%d.png" % (vw, vh)))
        shutil.copyfile(os.path.join(frames_dir, "frame_%04d.png" % poster_i), poster)
        game_copy_v = resolve(a.get("video_copy", vid.get("game_copy", manifest["game_copy"])))
        os.makedirs(os.path.dirname(game_copy_v), exist_ok=True)
        if os.path.abspath(vpath) != os.path.abspath(game_copy_v):
            shutil.copyfile(vpath, game_copy_v)
        if not a.get("keep_frames"):
            shutil.rmtree(frames_dir)
        print("wrote %s" % vpath)
        print("poster %s" % poster)
        print("copied video to %s" % game_copy_v)
    print("ok")
    sys.stdout.flush()
    sys.stderr.flush()
    os._exit(0)

# ── render ──
fd, tmp_png = tempfile.mkstemp(suffix=".png")
os.close(fd)
sc.render.filepath = tmp_png
bpy.ops.render.render(write_still=True)
if not os.path.isfile(tmp_png) or os.path.getsize(tmp_png) == 0:
    die("render wrote nothing: " + tmp_png)
if a.get("raw"):
    raw_path = resolve(a["raw"])
    raw_dir = os.path.dirname(raw_path)
    if raw_dir:
        os.makedirs(raw_dir, exist_ok=True)
    shutil.copyfile(tmp_png, raw_path)

# ── pixelate, snap, write ──
w, h, ch, raw = read_png(tmp_png)
if (w, h) != (mw * scale, mh * scale):
    die("render is %dx%d, expected %dx%d" % (w, h, mw * scale, mh * scale))
pix = np.frombuffer(raw, dtype=np.uint8).reshape(h, w, ch)[:, :, :3].astype(np.float32)
box = pix.reshape(mh, scale, mw, scale, 3).mean(axis=(1, 3))
palette_list = load_palette(os.path.join(ROOT, "art", "realm2", "palette-cutscene.gpl"))
palette = np.array(palette_list, dtype=np.uint8)
master = snap(np.rint(box).clip(0, 255).astype(np.uint8), palette_list)

off = int((master[:, :, None, :] != palette[None, None, :, :]).any(-1).all(-1).sum())
if off:
    die("%d master pixels are off-palette" % off)
used = len({tuple(p) for p in master.reshape(-1, 3)})

out_dir = resolve(a.get("out", manifest["out"]))
game_copy = resolve(a.get("game_copy", manifest["game_copy"]))
os.makedirs(out_dir, exist_ok=True)
os.makedirs(os.path.dirname(game_copy), exist_ok=True)

master_path = os.path.join(out_dir, "master_%dx%d.png" % (mw, mh))
game_path = os.path.join(out_dir, "game_%dx%d.png" % (mw * 4, mh * 4))
promo_path = os.path.join(out_dir, "promo_%dx%d.png" % (mw * scale, mh * scale))


def rgba_of(arr):
    out = np.empty((arr.shape[0], arr.shape[1], 4), dtype=np.uint8)
    out[:, :, :3] = arr
    out[:, :, 3] = 255
    return out.tobytes()


write_png(master_path, mw, mh, rgba_of(master))
write_png(game_path, mw * 4, mh * 4, rgba_of(np.repeat(np.repeat(master, 4, axis=0), 4, axis=1)))
write_png(promo_path, mw * scale, mh * scale,
          rgba_of(np.repeat(np.repeat(master, scale, axis=0), scale, axis=1)))
shutil.copyfile(master_path, game_copy)

# ── checks: sizes, palette, alpha, exact nearest upscales ──
for path, want in ((master_path, (mw, mh)), (game_path, (mw * 4, mh * 4)),
                   (promo_path, (mw * scale, mh * scale)), (game_copy, (mw, mh))):
    gw, gh, gch, graw = read_png(path)
    if (gw, gh) != want:
        die("%s is %dx%d, expected %dx%d" % (path, gw, gh, want[0], want[1]))
    if gch not in (3, 4):
        die("%s has no colour channels" % path)
    arr = np.frombuffer(graw, dtype=np.uint8).reshape(gh, gw, gch)
    if gch == 4 and int((arr[:, :, 3] != 255).sum()):
        die("%s has pixels with alpha other than 255" % path)
    rgb = arr[:, :, :3]
    if int((rgb[:, :, None, :] != palette[None, None, :, :]).any(-1).all(-1).sum()):
        die("%s has off-palette pixels" % path)
    if os.path.normpath(path) == os.path.normpath(game_path):
        if not np.array_equal(rgb, np.repeat(np.repeat(master, 4, axis=0), 4, axis=1)):
            die("4x upscale is not an exact nearest-neighbour copy")
    if os.path.normpath(path) == os.path.normpath(promo_path):
        if not np.array_equal(rgb, np.repeat(np.repeat(master, scale, axis=0), scale, axis=1)):
            die("%dx upscale is not an exact nearest-neighbour copy" % scale)
with open(master_path, "rb") as f1, open(game_copy, "rb") as f2:
    if f1.read() != f2.read():
        die("game copy is not byte-identical to the master")

os.remove(tmp_png)
print("still: %s" % shot)
print("master: %dx%d, %d of %d palette colours used" % (mw, mh, used, len(palette)))
print("hero: %.1f px tall in the master" % hero_px)
print("wrote %s (%dx%d)" % (master_path, mw, mh))
print("wrote %s (%dx%d)" % (game_path, mw * 4, mh * 4))
print("wrote %s (%dx%d)" % (promo_path, mw * scale, mh * scale))
print("copied master to %s" % game_copy)
print("ok")

# Turn a Realm map JSON (made by tools/export_maps.gd) into placed Blender instances, reusing the Emberdale
# and people pack .glb files. Each unique model is imported once and placed as Collection Instances, so a whole
# 60 x 46 map (hundreds of placements) stays editable in Blender.
#
#   flatpak run org.blender.Blender -b --python scripts/blender/map_stage.py -- map=/abs/brindle.json [out=/abs/stage.blend]
#
# Placement is the same transform the game uses, ported verbatim:
#   Godot  tile (x, y), footprint (w, h)  ->  world centre (x + w/2, 0, y + h/2), yaw about Godot +Y
#   kit.G   (x, y_up, z)                  ->  Blender (x, -z, y)
#   so      Blender position = (x + w/2, -(y + h/2), 0),  Blender rotation about +Z = yaw (same sign).
#   Door +z -> Blender -Y (models face -Y).  See engine/world3d/world3d.gd tile_pos and pack.gd Pack.place.
#
# Three materials by object name (the authored convention, same as pack.gd): *_water -> transparent,
# *_glow -> unlit/emissive, anything else -> vertex Colour -> Base Color (the approved stills look).
# A "tint" dict on a placement recolours the named *_glow parts with a flat colour (Pack.tint).
import sys, os, json, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
ASSETS = os.path.join(ROOT, "godot", "story-engine", "assets")

_templates = {}       # (pack, model, tint_sig) -> template Collection
_glow_flat = {}       # colour tuple -> flat-emission material
_built = set()        # material names already wired


def die(msg):
    print("ERROR:", msg)
    sys.stdout.flush()
    sys.stderr.flush()
    os._exit(1)


def hex_rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4))


def srgb_to_linear(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def linear3(h):
    return tuple(srgb_to_linear(c) for c in hex_rgb(h))


def to_blender(x, y, w, h, yaw, ox=0.0, oz=0.0, y3=0.0):
    """Tile rect + yaw + the game's ox/oz/y3 offsets -> (Blender position, rotation about Z in radians)."""
    return (float(x) + float(w) / 2.0 + float(ox), -(float(y) + float(h) / 2.0 + float(oz)), float(y3)), math.radians(float(yaw))


# ── materials ──

def _mat(name):
    mat = bpy.data.materials.get(name)
    if mat is None:
        mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    return mat


def _vc(nt):
    vc = nt.nodes.new("ShaderNodeVertexColor")
    vc.layer_name = "Color"
    return vc


def _out(nt):
    return next((n for n in nt.nodes if n.type == "OUTPUT_MATERIAL"), None)


def mat_main():
    mat = _mat("__map_main")
    if mat.name in _built:
        return mat
    _built.add(mat.name)
    nt = mat.node_tree
    bsdf = next((n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"), None)
    if bsdf is None:
        return mat
    nt.links.new(_vc(nt).outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 1.0
    return mat


def mat_glow_vc():
    mat = _mat("__map_glow")
    if mat.name in _built:
        return mat
    _built.add(mat.name)
    nt = mat.node_tree
    em = nt.nodes.new("ShaderNodeEmission")
    nt.links.new(_vc(nt).outputs["Color"], em.inputs["Color"])
    out = _out(nt)
    if out is not None:
        nt.links.new(em.outputs["Emission"], out.inputs["Surface"])
    return mat


def mat_glow_flat(color):
    key = tuple(round(c, 6) for c in color)
    if key in _glow_flat:
        return _glow_flat[key]
    mat = bpy.data.materials.new("__map_glow_flat")
    mat.use_nodes = True
    nt = mat.node_tree
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = (*color, 1.0)
    out = _out(nt)
    if out is not None:
        nt.links.new(em.outputs["Emission"], out.inputs["Surface"])
    _glow_flat[key] = mat
    return mat


def mat_water():
    mat = _mat("__map_water")
    if mat.name in _built:
        return mat
    _built.add(mat.name)
    mat.blend_method = "BLEND"
    mat.use_backface_culling = False
    nt = mat.node_tree
    bsdf = next((n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"), None)
    if bsdf is None:
        return mat
    nt.links.new(_vc(nt).outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 1.0
    if "Alpha" in bsdf.inputs:
        bsdf.inputs["Alpha"].default_value = 0.85
    return mat


def apply_material(obj, tint):
    nm = obj.name.lower()
    if tint and obj.name in tint:
        obj.data.materials.clear()
        obj.data.materials.append(mat_glow_flat(linear3(tint[obj.name])))
    elif "_water" in nm:
        obj.data.materials.clear()
        obj.data.materials.append(mat_water())
    elif "_glow" in nm:
        obj.data.materials.clear()
        obj.data.materials.append(mat_glow_vc())
    else:
        obj.data.materials.clear()
        obj.data.materials.append(mat_main())


# ── import once, place many ──

def import_template(pack, model, tint):
    sig = json.dumps(tint, sort_keys=True) if tint else ""
    key = (pack, model, sig)
    if key in _templates:
        return _templates[key]
    path = os.path.join(ASSETS, pack, model + ".glb")
    if not os.path.isfile(path):
        die("model not found: " + path)
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=path)
    new = [o for o in bpy.data.objects if o not in before]
    if not new:
        die("glTF import produced nothing: " + path)
    coll = bpy.data.collections.new("LIB_" + pack.replace("/", "_") + "__" + model + ("__tint" if tint else ""))
    for o in new:
        if o.type == "MESH":
            apply_material(o, tint)
    for o in new:
        for c in list(o.users_collection):
            c.objects.unlink(o)
        coll.objects.link(o)
    _templates[key] = coll
    return coll


def place(coll, x, y, w, h, yaw, name, ox=0.0, oz=0.0, y3=0.0):
    (px, py, pz), rz = to_blender(x, y, w, h, yaw, ox, oz, y3)
    inst = bpy.data.objects.new(name, None)
    inst.instance_type = "COLLECTION"
    inst.instance_collection = coll
    inst.location = (px, py, pz)
    inst.rotation_euler = (0.0, 0.0, rz)
    bpy.context.scene.collection.objects.link(inst)
    return inst


# ── stage a map ──

def stage(map_path):
    if not os.path.isfile(map_path):
        die("no map file: " + map_path)
    d = json.load(open(map_path, "r", encoding="utf-8"))
    placements = 0
    skipped = []
    for key in ("draws", "buildings", "props"):
        for e in d.get(key, []):
            if not isinstance(e, dict) or not e.get("model"):
                skipped.append({"reason": e.get("kind", e.get("k", "none")), "x": e.get("x"), "y": e.get("y"),
                                "w": e.get("w"), "h": e.get("h")})
                continue
            tint = e.get("tint") or None
            coll = import_template(e["pack"], e["model"], tint)
            place(coll, e.get("x", 0), e.get("y", 0), e.get("w", 1), e.get("h", 1),
                  e.get("yaw", 0.0), "%s@%s_%s" % (e["model"], e.get("x"), e.get("y")),
                  e.get("ox", 0.0), e.get("oz", 0.0), e.get("y3", 0.0))
            placements += 1
    return {"placements": placements, "collections": len(_templates), "skipped": skipped}


def self_test():
    ok = True
    p, r = to_blender(30, 14, 6, 4, 0)
    if (round(p[0], 6), round(p[1], 6), round(p[2], 6)) != (33.0, -16.0, 0.0) or r != 0.0:
        print("self_test: FAIL mill ->", p, r)
        ok = False
    else:
        print("self_test: mill -> (33.0, -16.0, 0.0), rot 0  OK")
    p2, r2 = to_blender(0, 0, 1, 1, 90)
    if round(r2, 6) != round(math.pi / 2.0, 6):
        print("self_test: FAIL yaw 90 ->", r2)
        ok = False
    else:
        print("self_test: yaw 90 -> rotation z %.6f (pi/2)  OK" % r2)
    return ok


def clear_startup():
    for name in ("Cube", "Camera", "Light"):
        ob = bpy.data.objects.get(name)
        if ob is not None:
            bpy.data.objects.remove(ob, do_unlink=True)


if __name__ == "__main__":
    args = {}
    for a in sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []:
        kv = a.split("=", 1)
        args[kv[0]] = kv[1] if len(kv) > 1 else "1"

    if not self_test():
        die("self_test failed")

    if "map" not in args:
        die("usage: -- map=/abs/brindle.json [out=/abs/stage.blend]")

    clear_startup()
    result = stage(args["map"])
    print("map=%s placements=%d collections=%d skipped=%d" %
          (os.path.basename(args["map"]), result["placements"], result["collections"], len(result["skipped"])))
    for s in result["skipped"]:
        print("  skipped kind=%s at (%s, %s) %sx%s" % (s["reason"], s["x"], s["y"], s["w"], s["h"]))

    if "out" in args:
        bpy.ops.wm.save_as_mainfile(filepath=args["out"])
        print("wrote", args["out"])

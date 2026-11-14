# Verify an assembled Realm map against the game's own placement formula, and render a review frame.
#   flatpak run org.blender.Blender -b --python scripts/blender/map_check.py -- map=/abs/brindle.json [shot=/abs/check.png]
#
# The placement formula is re-derived here independently of map_stage.to_blender, straight from the game source:
#   art3d.gd  draw_extra/prop/_pack_building  ->  centre = (x + w/2 + ox,  y3,  y + h/2 + oz)  in Godot (x, y_up, z_south)
#   pack.gd   Pack.place                      ->  rotation.y = yaw
#   kit.py    G(x, y, z)                      ->  Blender (x, -z, y)
# so Blender position = (x + w/2 + ox,  -(y + h/2 + oz),  y3), rotation about +Z = yaw (same sign).
# Every placement is asserted against that formula; exit nonzero on any mismatch. The optional shot= renders
# the game's own outdoor camera (fov 30, due south, zoom 0.45, hero at the Realm start tile) for a human check.
import sys, os, json, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, mathutils
import map_stage


def die(msg):
    print("ERROR:", msg)
    sys.exit(1)


def expected(e):
    gx = float(e.get("x", 0)) + float(e.get("w", 1)) / 2.0 + float(e.get("ox", 0.0))
    gy = float(e.get("y3", 0.0))
    gz = float(e.get("y", 0)) + float(e.get("h", 1)) / 2.0 + float(e.get("oz", 0.0))
    return (gx, -gz, gy), math.radians(float(e.get("yaw", 0.0)))


def verify(map_path):
    d = json.load(open(map_path, "r", encoding="utf-8"))
    map_stage.clear_startup()
    result = map_stage.stage(map_path)
    by_name = {}
    for o in bpy.context.scene.collection.all_objects:
        if o.type == "EMPTY" and o.instance_type == "COLLECTION":
            by_name[o.name] = o
    ok = 0
    bad = 0
    for key in ("draws", "buildings", "props"):
        for e in d.get(key, []):
            if not isinstance(e, dict) or not e.get("model"):
                continue
            name = "%s@%s_%s" % (e["model"], e.get("x"), e.get("y"))
            inst = by_name.get(name)
            if inst is None:
                print("MISSING", name)
                bad += 1
                continue
            (ex, ey, ez), er = expected(e)
            pos = inst.location
            rot = inst.rotation_euler
            if abs(pos.x - ex) > 1e-3 or abs(pos.y - ey) > 1e-3 or abs(pos.z - ez) > 1e-3 or abs(rot.z - er) > 1e-4:
                print("MISMATCH %-22s got (%.3f, %.3f, %.3f) rot %.4f  want (%.3f, %.3f, %.3f) rot %.4f"
                      % (name, pos.x, pos.y, pos.z, rot.z, ex, ey, ez, er))
                bad += 1
            else:
                ok += 1
    print("map_check: %d placements verified, %d mismatches, %d skipped" % (ok, bad, len(result["skipped"])))
    return bad == 0


def game_camera(sc):
    # hero at the Realm start tile (12, 27); target = tile_pos + (0, 0.6, 0); off lerped to zoom 0.45 (world3d.gd:631-632).
    target_g = (12.5, 0.05 + 0.6, 27.5)
    off_g = (-0.6 + 0.45 * (-1.0), 9.4 + 0.45 * 12.6, 6.4 + 0.45 * 8.6)   # = (-1.05, 15.07, 10.27)
    cam_g = (target_g[0] + off_g[0], target_g[1] + off_g[1], target_g[2] + off_g[2])
    cam_bl = mathutils.Vector((cam_g[0], -cam_g[2], cam_g[1]))
    look_bl = mathutils.Vector((target_g[0], -target_g[2], target_g[1]))
    cam_d = bpy.data.cameras.new("check_cam")
    cam_d.lens = cam_d.sensor_height / (2.0 * math.tan(math.radians(30.0) / 2.0))   # vertical fov 30
    cam_d.clip_start = 0.5
    cam_d.clip_end = 160.0
    cam = bpy.data.objects.new("check_cam", cam_d)
    sc.collection.objects.link(cam)
    cam.location = cam_bl
    cam.rotation_euler = (look_bl - cam_bl).to_track_quat("-Z", "Y").to_euler()
    sc.camera = cam
    sc.render.resolution_x = 683
    sc.render.resolution_y = 384
    engines = [i.identifier for i in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items]
    sc.render.engine = next((e for e in engines if "EEVEE" in e.upper()), engines[0])
    if hasattr(sc, "eevee"):
        sc.eevee.taa_render_samples = 8
    try:
        sc.view_settings.view_transform = "Standard"
        sc.view_settings.look = "None"
    except Exception:
        pass
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGB"


if __name__ == "__main__":
    args = {}
    for a in sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []:
        kv = a.split("=", 1)
        args[kv[0]] = kv[1] if len(kv) > 1 else "1"
    if "map" not in args:
        die("usage: -- map=/abs/brindle.json [shot=/abs/check.png]")

    good = verify(args["map"])

    if "shot" in args:
        d = json.load(open(args["map"], "r", encoding="utf-8"))
        sun_d = bpy.data.lights.new("check_sun", type="SUN")
        sun_d.energy = 0.95
        sun_d.color = (1.0, 0.902, 0.776)
        sun = bpy.data.objects.new("check_sun", sun_d)
        bpy.context.scene.collection.objects.link(sun)
        sun.rotation_euler = (math.radians(-42.0), math.radians(-38.0), 0.0)
        game_camera(bpy.context.scene)
        bpy.context.scene.render.filepath = args["shot"]
        bpy.ops.render.render(write_still=True)
        print("wrote shot", args["shot"])

    sys.exit(0 if good else 1)

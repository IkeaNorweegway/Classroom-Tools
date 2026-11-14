# Build a whole Realm map as a Blender file from map_stage, and smoke-render one establishing frame.
#   flatpak run org.blender.Blender -b --python scripts/blender/world_build.py -- map=/abs/brindle.json [out=/abs/brindle_ford.blend] [shot=/abs/frame.png]
# Thin CLI over map_stage: no placement, materials, lights/camera presets or characters live here.
import sys, os, json, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import map_stage


def die(msg):
    print("ERROR:", msg)
    sys.exit(1)


def eevee_engine():
    items = [i.identifier for i in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items]
    for want in ("BLENDER_EEVEE_NEXT", "BLENDER_EEVEE"):
        if want in items:
            return want
    for i in items:
        if "EEVEE" in i:
            return i
    return items[0]


def setup_render():
    sc = bpy.context.scene
    sc.render.engine = eevee_engine()
    try:
        sc.view_settings.view_transform = "Standard"
        sc.view_settings.look = "None"
    except Exception:
        pass
    sc.render.film_transparent = False
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGB"
    if hasattr(sc, "eevee"):
        sc.eevee.taa_render_samples = 16


def smoke_shot(d, out_path):
    sc = bpy.context.scene
    w = int(d.get("w", 60))
    h = int(d.get("h", 46))
    sun_d = bpy.data.lights.new("map_sun", type="SUN")
    sun_d.energy = 3.0
    sun = bpy.data.objects.new("map_sun", sun_d)
    sc.collection.objects.link(sun)
    sun.rotation_euler = (math.radians(-40.0), math.radians(25.0), 0.0)
    cam_d = bpy.data.cameras.new("map_cam")
    cam_d.type = "ORTHO"
    cam_d.ortho_scale = max(w, h) * 1.05
    cam = bpy.data.objects.new("map_cam", cam_d)
    sc.collection.objects.link(cam)
    cam.location = (w / 2.0, -h / 2.0, max(w, h))
    cam.rotation_euler = (0.0, 0.0, 0.0)
    sc.camera = cam
    sc.render.resolution_x = 1200
    sc.render.resolution_y = max(1, int(round(1200.0 * h / max(w, 1))))
    sc.render.filepath = out_path
    bpy.ops.render.render(write_still=True)


def main():
    args = {}
    for a in sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []:
        kv = a.split("=", 1)
        args[kv[0]] = kv[1] if len(kv) > 1 else "1"
    if "map" not in args:
        die("usage: -- map=/abs/brindle.json [out=/abs/x.blend] [shot=/abs/frame.png]")
    if not os.path.isfile(args["map"]):
        die("no map file: " + args["map"])
    d = json.load(open(args["map"], "r", encoding="utf-8"))
    map_stage.clear_startup()
    result = map_stage.stage(args["map"])
    print("map=%s placements=%d collections=%d skipped=%d" %
          (d.get("name", os.path.basename(args["map"])), result["placements"],
           result["collections"], len(result["skipped"])))
    if "out" in args:
        bpy.ops.wm.save_as_mainfile(filepath=args["out"])
        print("wrote", args["out"])
    if "shot" in args:
        setup_render()
        smoke_shot(d, args["shot"])
        print("wrote shot", args["shot"])


if __name__ == "__main__":
    main()

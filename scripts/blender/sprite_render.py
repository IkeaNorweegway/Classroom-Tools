# 32 px sprite frames from the rigged Realm people pack: flat Workbench renders (no light, no shadows, no
# anti-aliasing) of one clip at a time, from the south (face), north (back) and east (walking right) sides.
#   flatpak run org.blender.Blender -b --python scripts/blender/sprite_render.py -- dir=/abs/out only=hesper [size=32] [clips=idle,walk] [dirs=s,n,e]
# Writes dir/<name>/<clip>_<dir>_<k>.png for k = 0–7, eight poses evenly spaced over the looping clip.
# The camera is orthographic, 30° above the horizon, the same ortho_scale for everyone, feet on the bottom-centre pixel.
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, mathutils
import kit, realm_people

a = kit.args()
out = a["dir"]
size = int(a.get("size", 32))
only = set(a["only"].split(",")) if "only" in a else None
clips = a.get("clips", "idle,walk").split(",")
dirs = a.get("dirs", "s,n,e").split(",")

# Eight poses a clip, evenly spaced over the loop and leaving out the last key (it repeats the first).
FRAMES = {"idle": (1, 7, 13, 19, 25, 31, 37, 43), "walk": (1, 4, 7, 10, 13, 16, 19, 22)}
# Direction -> which side of the model the camera sits on (Blender x, y). The models face −Y.
SIDE = {"s": (0, -1), "n": (0, 1), "e": (-1, 0)}
ELEVATION = math.radians(30)
ORTHO = 1.45      # world units across a 32 px frame: the tallest model (Orrin, ~43 px at 1.05) fits whole

sc = bpy.context.scene
sc.render.engine = "BLENDER_WORKBENCH"
sc.render.resolution_x = sc.render.resolution_y = size
sc.render.resolution_percentage = 100
sc.render.film_transparent = True
sc.render.image_settings.file_format = "PNG"
sc.render.image_settings.color_mode = "RGBA"
sc.render.image_settings.color_depth = "8"
sc.display.render_aa = "OFF"
sh = sc.display.shading
sh.light = "FLAT"
sh.color_type = "VERTEX"
sh.show_shadows = False
sh.show_cavity = False
sh.show_object_outline = False
sc.view_settings.view_transform = "Standard"
sc.view_settings.look = "None"
sc.view_settings.exposure = 0.0
sc.view_settings.gamma = 1.0


def camera(direction):
    """An ortho camera 30° up on the given side, shifted so the model's feet are the bottom-centre pixel."""
    hx, hy = SIDE[direction]
    back = mathutils.Vector((hx * math.cos(ELEVATION), hy * math.cos(ELEVATION), math.sin(ELEVATION)))
    cam_d = bpy.data.cameras.new("sprite_cam")
    cam_d.type = "ORTHO"
    cam_d.ortho_scale = ORTHO
    cam_d.clip_start = 0.01
    cam_d.clip_end = 100.0
    cam = bpy.data.objects.new("sprite_cam", cam_d)
    sc.collection.objects.link(cam)
    cam.location = back * 4.0
    cam.rotation_euler = (-back).to_track_quat("-Z", "Y").to_euler()
    bpy.context.view_layer.update()
    m = cam.matrix_world.to_3x3()
    right, up = m.col[0], m.col[1]
    col, row = size // 2, size - 1
    u = ((col + 0.5) / size - 0.5) * ORTHO     # where the feet should land
    v = (0.5 - (row + 0.5) / size) * ORTHO
    u_now, v_now = -cam.location.dot(right), -cam.location.dot(up)
    cam.location = cam.location + (u_now - u) * right + (v_now - v) * up
    sc.camera = cam
    return cam


for name, model in realm_people.MODELS.items():
    if only and name not in only:
        continue
    kit.clear()
    model["fn"]()
    rig = next(ob for ob in bpy.data.objects if ob.type == "ARMATURE")
    os.makedirs(os.path.join(out, name), exist_ok=True)
    for clip in clips:
        if clip not in FRAMES:
            continue
        for tr in rig.animation_data.nla_tracks:
            tr.mute = tr.name != clip
        for direction in dirs:
            camera(direction)
            for k, f in enumerate(FRAMES[clip]):
                sc.frame_set(f)
                sc.render.filepath = os.path.join(out, name, "%s_%s_%d.png" % (clip, direction, k))
                bpy.ops.render.render(write_still=True)
                print("rendered %s %s %s %d" % (name, clip, direction, k))

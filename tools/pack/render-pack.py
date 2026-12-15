"""
The sealed pack and its tear (follow-up slice G1, owner 2026-12-14), rendered by Blender.

A One Piece pack has a small notch near the top of its right side, and it is opened by pulling a
strip down that side (the owner: "you pull down the right side versus a typical card pack that you
rip the top off of"). This script models the pack as a soft pillow with crimped seals, cuts the
notch, and renders the strip folding down from the notch, frame by frame, with a transparent
background. The frames are stitched into one sprite sheet that the browser plays with CSS steps.

Run (from the repository root):
  /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup \
    -P tools/pack/render-pack.py -- <skin> <out-dir> [<art.webp>]

<skin> is "plain" (our own drawing, safe to commit) or "op18" (the official pack art, shipped only
with the owner's approval; CLAUDE.md lists the exceptions). Writes <out-dir>/<skin>-sheet.png
(every frame side by side) and <out-dir>/<skin>-closed.png (frame 0).
"""
import math
import os
import sys

import bpy
import numpy as np

argv = sys.argv[sys.argv.index("--") + 1 :]
SKIN = argv[0]
OUT = os.path.abspath(argv[1])
ART = os.path.abspath(argv[2]) if len(argv) > 2 else None
os.makedirs(OUT, exist_ok=True)

FRAMES = 18  # the tear, after frame 0 (closed): about 0.75 s at 24 a second
RES = (560, 760)

# ------------------------------------------------------------------------------------------------
# The front texture
# ------------------------------------------------------------------------------------------------


def crop_art(path):
    """The pack out of the product photo: everything that is not the flat background."""
    img = bpy.data.images.load(path)
    w, h = img.size
    px = np.array(img.pixels[:], dtype=np.float32).reshape(h, w, 4)
    bg = px[2, 2, :3]
    diff = np.abs(px[:, :, :3] - bg).sum(axis=2) > 0.06
    ys, xs = np.nonzero(diff)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    crop = px[y0:y1, x0:x1].copy()
    crop[:, :, 3] = 1.0
    out = bpy.data.images.new("front", x1 - x0, y1 - y0, alpha=True)
    out.pixels[:] = crop.ravel()
    return out, (x1 - x0) / (y1 - y0)


def plain_art():
    """Our own pack: deep navy, a straw-yellow band, a ring like the app's mark, silver seals."""
    w, h = 400, 660
    v, u = np.mgrid[0:h, 0:w].astype(np.float32)
    u /= w
    v /= h
    navy = np.array([0.030, 0.075, 0.24])
    deep = np.array([0.010, 0.025, 0.09])
    col = navy * (1 - v[..., None]) + deep * v[..., None]
    # The straw band, on a slant.
    band = np.abs((v - 0.36) - (u - 0.5) * 0.35) < 0.055
    col[band] = [0.95, 0.70, 0.05]
    # A ring and its cross, low on the pack.
    r = np.hypot((u - 0.5) * w / h, v - 0.66)
    ring = (np.abs(r - 0.14) < 0.012) | (np.abs(r - 0.10) < 0.004)
    cross = ((np.abs(u - 0.5) < 0.004) | (np.abs(v - 0.66) < 0.0025)) & (r < 0.14)
    col[ring | cross] = [0.95, 0.70, 0.05]
    # Silver crimp seals at the top and bottom.
    seal = (v < 0.06) | (v > 0.94)
    col[seal] = [0.55, 0.58, 0.64]
    px = np.concatenate([col, np.ones((h, w, 1))], axis=2).astype(np.float32)
    out = bpy.data.images.new("front", w, h, alpha=True)
    out.pixels[:] = px.ravel()
    return out, w / h


bpy.ops.wm.read_factory_settings(use_empty=True)
front_img, aspect = crop_art(ART) if SKIN == "op18" and ART else plain_art()

W = 1.0
H = W / aspect
TEAR_X = W * 0.905  # the strip that is pulled down: the right 9.5%
SEAL = 0.06  # the crimped seals, as a share of the height
NOTCH_Y = H * (1 - SEAL - 0.025)  # just under the top seal
NOTCH = 0.035
BULGE = 0.045

# ------------------------------------------------------------------------------------------------
# Materials
# ------------------------------------------------------------------------------------------------


def material(name, front=True):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    face = nt.nodes.new("ShaderNodeBsdfPrincipled")
    face.inputs["Roughness"].default_value = 0.42
    face.inputs["Coat Weight"].default_value = 0.25
    face.inputs["Coat Roughness"].default_value = 0.08
    uv = nt.nodes.new("ShaderNodeTexCoord")
    if front:
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.image = front_img
        tex.extension = "EXTEND"
        nt.links.new(uv.outputs["UV"], tex.inputs["Vector"])
        nt.links.new(tex.outputs["Color"], face.inputs["Base Color"])
    else:
        face.inputs["Base Color"].default_value = (0.82, 0.83, 0.86, 1)
    # The crimp: fine ridges across the seals, by bump.
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(uv.outputs["UV"], sep.inputs["Vector"])
    wave = nt.nodes.new("ShaderNodeTexWave")
    wave.wave_type = "BANDS"
    wave.bands_direction = "X"
    wave.inputs["Scale"].default_value = 30
    nt.links.new(uv.outputs["UV"], wave.inputs["Vector"])
    lo = nt.nodes.new("ShaderNodeMath")
    lo.operation = "LESS_THAN"
    lo.inputs[1].default_value = SEAL
    hi = nt.nodes.new("ShaderNodeMath")
    hi.operation = "GREATER_THAN"
    hi.inputs[1].default_value = 1 - SEAL
    nt.links.new(sep.outputs["Y"], lo.inputs[0])
    nt.links.new(sep.outputs["Y"], hi.inputs[0])
    mask = nt.nodes.new("ShaderNodeMath")
    mask.operation = "ADD"
    nt.links.new(lo.outputs[0], mask.inputs[0])
    nt.links.new(hi.outputs[0], mask.inputs[1])
    amt = nt.nodes.new("ShaderNodeMath")
    amt.operation = "MULTIPLY"
    nt.links.new(mask.outputs[0], amt.inputs[0])
    nt.links.new(wave.outputs["Fac"], amt.inputs[1])
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.0  # the print carries its own crimp
    nt.links.new(amt.outputs[0], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], face.inputs["Normal"])
    # The inside of the wrapper is bare foil.
    foil = nt.nodes.new("ShaderNodeBsdfPrincipled")
    foil.inputs["Base Color"].default_value = (0.78, 0.80, 0.84, 1)
    foil.inputs["Metallic"].default_value = 1.0
    foil.inputs["Roughness"].default_value = 0.22
    geo = nt.nodes.new("ShaderNodeNewGeometry")
    mix = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(geo.outputs["Backfacing"], mix.inputs["Fac"])
    nt.links.new(face.outputs["BSDF"], mix.inputs[1])
    nt.links.new(foil.outputs["BSDF"], mix.inputs[2])
    nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])
    return m


FRONT = material("front", True)
BACK = material("back", False)

# ------------------------------------------------------------------------------------------------
# The wrapper: a front and a back sheet that meet at the edges, puffed in the middle
# ------------------------------------------------------------------------------------------------


def puff(x, y):
    """How far the sheet stands off the middle plane: flat at the seals and the side seams."""
    u = x / W
    v = y / H
    if v < SEAL or v > 1 - SEAL:
        return 0.0
    vv = (v - SEAL) / (1 - 2 * SEAL)

    def edge(t, w):
        t = max(0.0, min(1.0, t / w))
        return t * t * (3 - 2 * t)

    # Gentle at the seams, so the print on the front is not squeezed at the sides.
    return BULGE * edge(u, 0.16) * edge(1 - u, 0.16) * edge(vv, 0.1) * edge(1 - vv, 0.1)


def in_notch(x, y):
    """The V cut into the right edge, under the top seal."""
    return x > W - NOTCH * (1 - abs(y - NOTCH_Y) / NOTCH) and abs(y - NOTCH_Y) < NOTCH


def sheet(name, x0, x1, nx, ny, side, mat):
    """A grid from x0 to x1 over the whole height; side +1 is the front, -1 the back."""
    verts, faces, uvs, rest = [], [], [], []
    for j in range(ny + 1):
        for i in range(nx + 1):
            x = x0 + (x1 - x0) * i / nx
            y = H * j / ny
            # A hair apart where both are flat, so the two sheets never fight for the same pixels.
            z = side * (puff(x, y) + 0.0025)
            verts.append((x - W / 2, y - H / 2, z))
            rest.append((x, y, z))
    for j in range(ny):
        for i in range(nx):
            a = j * (nx + 1) + i
            cx = x0 + (x1 - x0) * (i + 0.5) / nx
            cy = H * (j + 0.5) / ny
            if in_notch(cx, cy):
                continue
            f = (a, a + 1, a + nx + 2, a + nx + 1)
            faces.append(f if side > 0 else f[::-1])
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    uvl = me.uv_layers.new()
    for poly in me.polygons:
        for li in poly.loop_indices:
            x, y, _ = rest[me.loops[li].vertex_index]
            uvl.data[li].uv = (x / W if side > 0 else 1 - x / W, y / H)
    for p in me.polygons:
        p.use_smooth = True
    me.materials.append(mat)
    ob = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(ob)
    return ob, rest


pack = bpy.data.objects.new("pack", None)
bpy.context.collection.objects.link(pack)
NY = 120
body_f, _ = sheet("body-front", 0, TEAR_X, 54, NY, +1, FRONT)
body_b, _ = sheet("body-back", 0, TEAR_X, 54, NY, -1, BACK)
strip_f, strip_f_rest = sheet("strip-front", TEAR_X, W, 6, NY, +1, FRONT)
strip_b, strip_b_rest = sheet("strip-back", TEAR_X, W, 6, NY, -1, BACK)
for ob in (body_f, body_b, strip_f, strip_b):
    ob.parent = pack

# The cards inside, seen through the opened side: a stack with white edges.
bpy.ops.mesh.primitive_cube_add(size=1)
cards = bpy.context.active_object
cards.scale = (W * 0.62, H * 0.62, BULGE * 0.6)
cards.location = (-W * 0.02, 0, 0)
cm = bpy.data.materials.new("cards")
cm.use_nodes = True
cm.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.9, 0.9, 0.88, 1)
cards.data.materials.append(cm)
cards.parent = pack

# ------------------------------------------------------------------------------------------------
# The strip, pulled down from the notch
# ------------------------------------------------------------------------------------------------

TOP = H
END = H * 0.10  # where the pull stops: the strip hangs from here


def ease(t):
    return 1 - (1 - t) ** 3


TEAR_END = 0.72  # the share of the frames spent tearing; the rest, the strip falling away


def pose_strip(t):
    """t from 0 (closed) to 1 (open). First the tear front runs down the side from the notch and
    the part above it bows out to the right, print side up, hinged at the front and curling a
    little more the further it is from the hinge. Then the strip comes away and drops."""
    tt = min(1.0, t / TEAR_END)
    ft = max(0.0, (t - TEAR_END) / (1 - TEAR_END))
    yf = TOP - (TOP - END) * ease(tt)
    phi = math.radians(22) * ease(tt)
    for ob, rest, side in ((strip_f, strip_f_rest, 1), (strip_b, strip_b_rest, -1)):
        me = ob.data
        for k, (x, y, z) in enumerate(rest):
            if t == 0 or (y <= yf and ft == 0):
                me.vertices[k].co = (x - W / 2, y - H / 2, z)
                continue
            d = max(0.0, y - yf)
            a = phi + d * 0.35 * ease(tt) + ft * math.radians(35)
            dx, dy = x - TEAR_X, y - yf
            nx = TEAR_X + dx * math.cos(a) + dy * math.sin(a)
            ny = yf - dx * math.sin(a) + dy * math.cos(a)
            nz = z + 0.08 * math.sin(a) * min(1.0, d * 3) + 0.003 * side
            # Off, and down out of the picture.
            nx += ft * 0.25
            ny -= (ft**2) * 1.9 * H
            me.vertices[k].co = (nx - W / 2, ny - H / 2, nz)
        me.update()


# ------------------------------------------------------------------------------------------------
# Light, camera, render
# ------------------------------------------------------------------------------------------------

scene = bpy.context.scene
scene.render.engine = "BLENDER_EEVEE"
scene.render.resolution_x, scene.render.resolution_y = RES
scene.render.film_transparent = True
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.view_settings.view_transform = "Standard"
world = bpy.data.worlds.new("w")
world.use_nodes = True
world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.05, 0.06, 0.09, 1)
world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.9
scene.world = world


def light(name, loc, energy, size, color=(1, 1, 1)):
    ld = bpy.data.lights.new(name, "AREA")
    ld.energy = energy
    ld.size = size
    ld.color = color
    ob = bpy.data.objects.new(name, ld)
    ob.location = loc
    bpy.context.collection.objects.link(ob)
    direction = -ob.location
    ob.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


light("key", (-1.4, 1.6, 2.6), 55, 2.2)
light("fill", (1.8, -0.4, 2.0), 22, 2.4, (0.85, 0.9, 1.0))
light("rim", (1.2, 1.8, -1.0), 30, 1.0)

cam_d = bpy.data.cameras.new("cam")
cam_d.lens = 66
cam = bpy.data.objects.new("cam", cam_d)
cam.location = (0.0, 0.0, 4.6)
bpy.context.collection.objects.link(cam)
scene.camera = cam
# A small turn, so the depth of the pull reads: the right side a little toward the viewer.
pack.rotation_euler = (math.radians(-4), math.radians(-9), math.radians(0))

frames = []
for f in range(FRAMES + 1):
    pose_strip(f / FRAMES)
    path = os.path.join(OUT, f"_{SKIN}-{f:02d}.png")
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
    frames.append(path)

# Stitch the frames side by side.
w, h = RES
sheet_px = np.zeros((h, w * len(frames), 4), dtype=np.float32)
for i, p in enumerate(frames):
    im = bpy.data.images.load(p)
    sheet_px[:, i * w : (i + 1) * w] = np.array(im.pixels[:], dtype=np.float32).reshape(h, w, 4)
    if i == 0:
        closed = bpy.data.images.new("closed", w, h, alpha=True)
        closed.pixels[:] = im.pixels[:]
        closed.filepath_raw = os.path.join(OUT, f"{SKIN}-closed.png")
        closed.file_format = "PNG"
        closed.save()
    bpy.data.images.remove(im)
    os.remove(p)
out = bpy.data.images.new("sheet", w * len(frames), h, alpha=True)
out.pixels[:] = sheet_px.ravel()
out.filepath_raw = os.path.join(OUT, f"{SKIN}-sheet.png")
out.file_format = "PNG"
out.save()
print("WROTE", out.filepath_raw, len(frames), "frames")

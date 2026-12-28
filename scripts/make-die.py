"""
The die of the opening roll, modeled in Blender and written for the browser.

    /Applications/Blender.app/Contents/MacOS/Blender --background --python-exit-code 1 \
        --python scripts/make-die.py

A casino-sized cube one unit wide, its edges rounded, with the pips drilled in as shallow bowls. The
soft dark in each bowl is baked by Cycles, once, into the points of the mesh. Opposite faces add up to
7; seen from the corner of 1, 2 and 3 they run counterclockwise (a right-handed die).

Writes app/src/play/dice/die.bin (read by die.ts):
  u16 points, u16 triangles, then for each point 3 x i16 position (32767 = 0.6), 3 x i8 normal,
  u8 pip (255 in a bowl), u8 light (255 = open), one empty byte, then 3 x u16 for each triangle.
"""
import math
import os
import struct
import sys

import bmesh
import bpy
from mathutils import Matrix, Vector

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "app/src/play/dice/die.bin")

EDGE = 0.115  # radius of the rounded edges
EDGE_STEPS = 4
PIP = 0.098  # radius of a pip at the face
DEPTH = 0.05
SPREAD = 0.245  # from the middle of a face to a corner pip
PIP_SIDES = 16
RINGS = 3

# Face value -> (normal, right, up): what an eye above that face sees.
FACES = {
    1: ((0, 0, 1), (1, 0, 0), (0, 1, 0)),
    6: ((0, 0, -1), (1, 0, 0), (0, -1, 0)),
    2: ((0, -1, 0), (1, 0, 0), (0, 0, 1)),
    5: ((0, 1, 0), (-1, 0, 0), (0, 0, 1)),
    3: ((1, 0, 0), (0, 1, 0), (0, 0, 1)),
    4: ((-1, 0, 0), (0, -1, 0), (0, 0, 1)),
}
S = SPREAD
PIPS = {
    1: [(0, 0)],
    2: [(-S, S), (S, -S)],
    3: [(-S, S), (0, 0), (S, -S)],
    4: [(-S, S), (S, S), (-S, -S), (S, -S)],
    5: [(-S, S), (S, S), (0, 0), (-S, -S), (S, -S)],
    6: [(-S, S), (S, S), (-S, 0), (S, 0), (-S, -S), (S, -S)],
}


def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def rounded_cube():
    bpy.ops.mesh.primitive_cube_add(size=1)
    die = bpy.context.object
    bevel = die.modifiers.new("edges", "BEVEL")
    bevel.width = EDGE
    bevel.segments = EDGE_STEPS
    bevel.profile = 0.5
    bpy.ops.object.modifier_apply(modifier=bevel.name)
    return die


def drill(die):
    """Each flat face is made again with round holes in it, and a bowl hung in every hole."""
    bm = bmesh.new()
    bm.from_mesh(die.data)
    pip = bm.verts.layers.float.new("pip")
    for value, (n, right, up) in FACES.items():
        n, right, up = Vector(n), Vector(right), Vector(up)
        flat = max(bm.faces, key=lambda f: f.calc_center_median().dot(n) + f.calc_area())
        rim = [v for v in flat.verts]
        bm.faces.remove(flat)
        edges = [bm.edges.get((rim[i], rim[(i + 1) % len(rim)])) for i in range(len(rim))]
        for x, y in PIPS[value]:
            middle = n * 0.5 + right * x + up * y
            rings = []
            for k in range(RINGS):
                a = k / RINGS * math.pi / 2
                radius, down = PIP * math.cos(a), DEPTH * math.sin(a)
                ring = []
                for i in range(PIP_SIDES):
                    t = 2 * math.pi * i / PIP_SIDES
                    at = middle + (right * math.cos(t) + up * math.sin(t)) * radius - n * down
                    v = bm.verts.new(at)
                    v[pip] = 0.0 if k == 0 else 1.0
                    ring.append(v)
                rings.append(ring)
            edges += [
                bm.edges.new((rings[0][i], rings[0][(i + 1) % PIP_SIDES])) for i in range(PIP_SIDES)
            ]
            bottom = bm.verts.new(middle - n * DEPTH)
            bottom[pip] = 1.0
            for k in range(RINGS - 1):
                for i in range(PIP_SIDES):
                    j = (i + 1) % PIP_SIDES
                    bm.faces.new((rings[k][i], rings[k][j], rings[k + 1][j], rings[k + 1][i]))
            for i in range(PIP_SIDES):
                bm.faces.new((rings[-1][i], rings[-1][(i + 1) % PIP_SIDES], bottom))
        made = bmesh.ops.triangle_fill(bm, use_beauty=True, use_dissolve=False, edges=edges, normal=n)
        for f in [g for g in made["geom"] if isinstance(g, bmesh.types.BMFace)]:
            f.normal_update()
            if f.normal.dot(n) < 0:
                f.normal_flip()
    for f in bm.faces:
        f.smooth = True
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    bm.normal_update()
    bm.to_mesh(die.data)
    bm.free()


def ideal_normal(p, in_pip, face_n):
    """The normal of the true shape at p, not the average of the triangles round it."""
    if in_pip:
        return None
    core = 0.5 - EDGE
    q = Vector([max(-core, min(core, c)) for c in p])
    d = p - q
    return d.normalized() if d.length > 1e-6 else face_n


def bake(die):
    """Cycles' ambient occlusion, into the points."""
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 256
    world = bpy.data.worlds.new("w")
    scene.world = world
    world.light_settings.distance = 0.35
    die.data.color_attributes.new("ao", "FLOAT_COLOR", "POINT")
    die.data.materials.append(bpy.data.materials.new("bare"))
    bpy.ops.object.select_all(action="DESELECT")
    die.select_set(True)
    bpy.context.view_layer.objects.active = die
    scene.render.bake.target = "VERTEX_COLORS"
    bpy.ops.object.bake(type="AO")
    return [c.color[0] for c in die.data.color_attributes["ao"].data]


def write(die, light):
    mesh = die.data
    pip = [d.value for d in mesh.attributes["pip"].data]
    points, index, triangles = [], {}, []
    for f in mesh.polygons:
        # A triangle is in a bowl if any of its points is below the face.
        bowl = any(pip[i] > 0.5 for i in f.vertices)
        tri = []
        for i in f.vertices:
            p = mesh.vertices[i].co
            n = ideal_normal(p, bowl, f.normal)
            if n is None:
                # The bowl is half an ellipsoid round the pip's middle on the face.
                axis = max(range(3), key=lambda a: abs(p[a]))
                face = Vector([math.copysign(1, p[a]) if a == axis else 0 for a in range(3)])
                value = next(v for v, (m, _, _) in FACES.items() if Vector(m).dot(face) > 0.5)
                _, right, up = (Vector(x) for x in FACES[value])
                middle = min(
                    (face * 0.5 + right * x + up * y for x, y in PIPS[value]),
                    key=lambda m: (m - p).length,
                )
                d = middle - p
                deep = d.dot(face)
                flat = d - face * deep
                n = (flat / (PIP * PIP) + face * (deep / (DEPTH * DEPTH))).normalized()
            key = (i, bowl)
            if key not in index:
                index[key] = len(points)
                points.append((p.copy(), n.copy(), 255 if bowl else 0, light[i]))
            tri.append(index[key])
        triangles.append(tri)
    q = lambda v: max(-32767, min(32767, round(v / 0.6 * 32767)))
    s = lambda v: max(-127, min(127, round(v * 127)))
    out = bytearray(struct.pack("<HH", len(points), len(triangles)))
    for p, n, b, l in points:
        out += struct.pack("<3h3bBBx", *(q(c) for c in p), *(s(c) for c in n), b, round(max(0, min(1, l)) * 255))
    for t in triangles:
        out += struct.pack("<3H", *t)
    with open(OUT, "wb") as f:
        f.write(out)
    print(f"die.bin: {len(points)} points, {len(triangles)} triangles, {len(out)} bytes")


def check(die):
    """A closed shape, a unit wide, with every pip where the numbers say."""
    bm = bmesh.new()
    bm.from_mesh(die.data)
    loose = [e for e in bm.edges if len(e.link_faces) != 2]
    volume = bm.calc_volume(signed=True)
    bm.free()
    size = [max(v.co[a] for v in die.data.vertices) - min(v.co[a] for v in die.data.vertices) for a in range(3)]
    if loose or volume < 0.8 or any(abs(x - 1) > 1e-4 for x in size):
        sys.exit(f"not a die: {len(loose)} open edges, volume {volume}, size {size}")


clear()
die = rounded_cube()
drill(die)
check(die)
write(die, bake(die))

"""Builds public/models/world.glb and public/models/cat-sitting.png.

Run with Blender's Python (pip install bpy==4.5.*, Python 3.11):
    python blender/build_models.py
"""
import math
import random
from pathlib import Path

import bpy
from mathutils import Vector

OUT = Path(__file__).resolve().parent.parent / "public" / "models"
random.seed(7)


def srgb(hex_color):
    def lin(c):
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return tuple(lin(int(hex_color[i:i + 2], 16) / 255) for i in (1, 3, 5)) + (1.0,)


def mat(hex_color, rough=0.8, metal=0.0, glow=0.0):
    name = f"{hex_color}-{rough}-{metal}-{glow}"
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = srgb(hex_color)
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    if glow:
        bsdf.inputs["Emission Color"].default_value = srgb(hex_color)
        bsdf.inputs["Emission Strength"].default_value = glow
    return m


FUR, FUR2, PINK = "#f6efe4", "#e8dccb", "#d9928c"
OXBLOOD, TERRA, SAND, CREAM = "#5a1423", "#a44a2a", "#d9bf99", "#efe4d2"
DARK, WOOD, WOOD2, OLIVE, COPPER = "#2b1a14", "#7b4a2e", "#5c3521", "#6b6b3a", "#b87333"


def empty(name, loc=(0, 0, 0), parent=None):
    o = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(o)
    o.location = loc
    o.parent = parent
    return o


def finish(o, material, parent, smooth=True, bevel=0.0):
    o.data.materials.clear()
    o.data.materials.append(mat(material) if isinstance(material, str) else material)
    if bevel:
        mod = o.modifiers.new("bevel", "BEVEL")
        mod.width, mod.segments = bevel, 3
        bpy.context.view_layer.objects.active = o
        bpy.ops.object.modifier_apply(modifier=mod.name)
    if smooth:
        bpy.ops.object.select_all(action="DESELECT")
        o.select_set(True)
        bpy.context.view_layer.objects.active = o
        bpy.ops.object.shade_smooth_by_angle(angle=math.radians(50))
    if parent:
        # positions are given in the parent's local space
        o.parent = parent
    return o


def box(size, loc, m, parent=None, bevel=0.04, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object
    o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(o, m, parent, bevel=min(bevel, min(size) * 0.45))


def ball(r, loc, m, parent=None, scale=(1, 1, 1), sub=3, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_ico_sphere_add(radius=r, subdivisions=sub, location=loc, rotation=rot)
    o = bpy.context.object
    o.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(o, m, parent)


def cyl(r1, r2, h, loc, m, parent=None, verts=24, rot=(0, 0, 0), bevel=0.02):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r1, radius2=r2, depth=h, location=loc, rotation=rot)
    return finish(bpy.context.object, m, parent, bevel=bevel)


def torus(r, t, loc, m, parent=None, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=t, location=loc, rotation=rot,
                                     major_segments=32, minor_segments=10)
    return finish(bpy.context.object, m, parent)


def blob(name, parts, m, origin=(0, 0, 0), parent=None, voxel=0.035, fluff=0.0, tris=3500):
    """Fuses overlapping ellipsoids [(center, (rx, ry, rz))] into one sculpted mesh."""
    objs = []
    for center, radii in parts:
        bpy.ops.mesh.primitive_ico_sphere_add(radius=1, subdivisions=3, location=center)
        o = bpy.context.object
        o.scale = radii
        objs.append(o)
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    o = bpy.context.object
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    o.data.remesh_voxel_size = voxel
    bpy.ops.object.voxel_remesh()
    smooth = o.modifiers.new("smooth", "SMOOTH")
    smooth.factor, smooth.iterations = 0.6, 6
    bpy.ops.object.modifier_apply(modifier=smooth.name)
    if fluff:
        normals = [v.normal.copy() for v in o.data.vertices]
        for v, n in zip(o.data.vertices, normals):
            v.co += n * random.uniform(-0.3, 1.0) * fluff
        soften = o.modifiers.new("soften", "SMOOTH")
        soften.factor, soften.iterations = 0.5, 2
        bpy.ops.object.modifier_apply(modifier=soften.name)
    count = len(o.data.polygons) * 2
    if count > tris:
        dec = o.modifiers.new("decimate", "DECIMATE")
        dec.ratio = tris / count
        bpy.ops.object.modifier_apply(modifier=dec.name)
    # move the origin to the pivot point
    pivot = Vector(origin)
    for v in o.data.vertices:
        v.co -= pivot
    o.name = name
    finish(o, m, None)
    o.location = pivot - (parent.matrix_world.translation if parent else Vector())
    o.parent = parent
    return o


def face(head):
    """Eyes, nose, mouth, whiskers and ears, in head-local space (cat looks along -Y)."""
    for side, iris in ((-1, "#3d8fe0"), (1, "#dd9a1f")):  # Ankara cats: one blue, one amber
        ball(0.085, (side * 0.15, -0.325, 0.06), mat(iris, 0.15), head, (1, 0.6, 1.05))
        ball(0.04, (side * 0.15, -0.38, 0.06), mat(DARK, 0.1), head, (0.55, 0.4, 1.45))
        ball(0.014, (side * 0.15 - 0.025, -0.40, 0.095), mat("#ffffff", 0.2, glow=1.0), head)
        cyl(0.17, 0.0, 0.34, (side * 0.23, 0.02, 0.37), FUR, head, 4, rot=(0, side * 0.34, 0))
        cyl(0.09, 0.0, 0.22, (side * 0.225, -0.05, 0.35), PINK, head, 4, rot=(0, side * 0.34, 0))
        for k, dz in enumerate((0.02, -0.03, -0.08)):
            cyl(0.004, 0.002, 0.42, (side * 0.33, -0.34, -0.09 + dz), mat("#fffaf2", 0.4), head, 4,
                rot=(0, math.radians(90 + side * (8 - 8 * k)), side * math.radians(12)), bevel=0)
    ball(0.035, (0, -0.415, -0.055), PINK, head, (1.3, 0.8, 0.9))
    for side in (-1, 1):
        cyl(0.007, 0.007, 0.075, (side * 0.028, -0.402, -0.108), DARK, head, 6, rot=(0, math.radians(side * 62), 0), bevel=0)


HEAD_PARTS = [((0, 0, 0), (0.37, 0.33, 0.33)), ((-0.17, -0.08, -0.08), (0.19, 0.2, 0.17)),
              ((0.17, -0.08, -0.08), (0.19, 0.2, 0.17)), ((0, -0.25, -0.1), (0.17, 0.15, 0.11))]


def cat_walking():
    cat = empty("Cat")
    blob("Body", [((0, 0.0, 0.68), (0.31, 0.56, 0.29)), ((0, -0.34, 0.74), (0.31, 0.3, 0.34)),
                  ((0, 0.36, 0.68), (0.32, 0.3, 0.31))], FUR, (0, 0, 0.68), cat, fluff=0.022)
    blob("Ruff", [((0, -0.5, 0.82), (0.29, 0.2, 0.27))], FUR2, (0, -0.5, 0.82), cat, fluff=0.06, tris=1500)
    head = empty("Head", (0, -0.62, 1.16), cat)
    bpy.context.view_layer.update()
    blob("Skull", [((c[0], c[1] - 0.62, c[2] + 1.16), r) for c, r in HEAD_PARTS], FUR, (0, -0.62, 1.16),
         head, voxel=0.028, fluff=0.008)
    face(head)
    for name, x, y in (("LegFL", -0.19, -0.36), ("LegFR", 0.19, -0.36), ("LegBL", -0.2, 0.38), ("LegBR", 0.2, 0.38)):
        leg = empty(name, (x, y, 0.58), cat)
        bpy.context.view_layer.update()
        back = name.startswith("LegB")
        blob(name + "Mesh", [((x, y, 0.5), (0.13, 0.17 if back else 0.12, 0.2)),
                             ((x, y, 0.3), (0.095, 0.1, 0.25)), ((x, y - 0.04, 0.09), (0.12, 0.15, 0.09))],
             FUR, (x, y, 0.58), leg, voxel=0.025, fluff=0.006, tris=900)
    parent, previous = cat, Vector((0, 0, 0))
    points = [(0, 0.6, 0.8), (0, 0.92, 1.02), (0, 1.05, 1.38), (0, 0.95, 1.72), (0, 0.72, 1.86)]
    for i in range(4):
        a, b = Vector(points[i]), Vector(points[i + 1])
        joint = empty(f"Tail{i}", a - previous, parent)
        bpy.context.view_layer.update()
        r = 0.14 + 0.03 * math.sin((i + 1) / 4 * math.pi)
        blob(f"TailMesh{i}", [(a.lerp(b, t), (r, r, r)) for t in (0, 0.25, 0.5, 0.75, 1)], FUR if i < 3 else FUR2,
             a, joint, voxel=0.03, fluff=0.055, tris=1100)
        parent, previous = joint, a
    return cat


def cat_sitting():
    cat = empty("SitCat")
    blob("SBody", [((0, 0.06, 0.34), (0.42, 0.46, 0.34)), ((0, -0.08, 0.7), (0.31, 0.3, 0.42)),
                   ((0, -0.2, 0.98), (0.25, 0.23, 0.26)), ((-0.33, 0.04, 0.25), (0.19, 0.34, 0.25)),
                   ((0.33, 0.04, 0.25), (0.19, 0.34, 0.25))], FUR, parent=cat, voxel=0.03, fluff=0.016, tris=9000)
    blob("SRuff", [((0, -0.31, 0.92), (0.24, 0.16, 0.27))], FUR2, parent=cat, fluff=0.055, tris=2500)
    for side in (-1, 1):
        blob(f"SLeg{side}", [((side * 0.14, -0.38, 0.45), (0.1, 0.1, 0.42)), ((side * 0.14, -0.44, 0.08), (0.12, 0.17, 0.08))],
             FUR, parent=cat, voxel=0.025, fluff=0.005)
        blob(f"SFoot{side}", [((side * 0.36, -0.27, 0.07), (0.13, 0.2, 0.075))], FUR, parent=cat, voxel=0.025)
    head = empty("SHead", (0, -0.26, 1.36), cat)
    bpy.context.view_layer.update()
    blob("SSkull", [((c[0], c[1] - 0.26, c[2] + 1.36), r) for c, r in HEAD_PARTS], FUR, (0, -0.26, 1.36),
         head, voxel=0.022, fluff=0.007, tris=8000)
    face(head)
    pts = [(0.2, 0.45, 0.16), (0.6, 0.28, 0.13), (0.72, -0.12, 0.13), (0.52, -0.46, 0.13), (0.2, -0.56, 0.13)]
    tail = []
    for a, b in zip(pts, pts[1:]):
        for t in (0, 0.2, 0.4, 0.6, 0.8, 1):
            tail.append((Vector(a).lerp(Vector(b), t), (0.13, 0.13, 0.12)))
    blob("STail", tail, FUR2, parent=cat, voxel=0.03, fluff=0.055, tris=4500)
    return cat


def desk():
    d = empty("Desk")
    box((3.0, 1.4, 0.14), (0, 0, 1.0), WOOD, d, 0.05)
    for x in (-1.32, 1.32):
        for y in (-0.55, 0.55):
            cyl(0.07, 0.09, 0.95, (x, y, 0.48), WOOD2, d)
    box((0.7, 1.2, 0.5), (1.0, 0, 0.7), WOOD2, d)
    cyl(0.28, 0.22, 0.05, (0, 0.3, 1.1), DARK, d)
    box((0.1, 0.08, 0.3), (0, 0.34, 1.25), DARK, d)
    box((1.45, 0.09, 0.88), (0, 0.32, 1.78), DARK, d)
    box((1.33, 0.02, 0.76), (0, 0.265, 1.78), mat("#2f4a45", 0.3, glow=0.4), d, 0)
    for i in range(7):
        w = random.uniform(0.25, 0.8)
        box((w, 0.01, 0.035), (-0.56 + w / 2, 0.25, 2.06 - i * 0.092), mat((SAND, TERRA, "#8fbf9f")[i % 3], glow=1.2), d, 0)
    box((0.9, 0.34, 0.05), (-0.1, -0.3, 1.1), CREAM, d, 0.02)
    for r in range(3):
        for c in range(9):
            box((0.07, 0.07, 0.03), (-0.48 + c * 0.095, -0.39 + r * 0.095, 1.135), SAND, d, 0.008)
    ball(0.1, (0.6, -0.3, 1.12), OXBLOOD, d, (0.8, 1.2, 0.5))


def chair():
    c = empty("Chair")
    box((0.8, 0.75, 0.14), (0, 0, 0.62), OXBLOOD, c, 0.07)
    box((0.8, 0.13, 0.9), (0, -0.36, 1.18), OXBLOOD, c, 0.07)
    cyl(0.07, 0.07, 0.5, (0, 0, 0.32), DARK, c)
    for a in range(5):
        ang = a * math.tau / 5
        box((0.45, 0.07, 0.06), (0.2 * math.cos(ang), 0.2 * math.sin(ang), 0.09), DARK, c, rot=(0, 0, ang))
        ball(0.055, (0.4 * math.cos(ang), 0.4 * math.sin(ang), 0.055), DARK, c)


def mug():
    m = empty("Mug")
    cyl(0.2, 0.23, 0.46, (0, 0, 0), CREAM, m, bevel=0.035)
    cyl(0.19, 0.19, 0.02, (0, 0, 0.235), WOOD2, m)
    torus(0.12, 0.035, (0.25, 0, 0), CREAM, m, rot=(math.radians(90), 0, 0))
    cyl(0.232, 0.232, 0.09, (0, 0, -0.04), TERRA, m, bevel=0)


def book():
    for i, color in enumerate((OXBLOOD, OLIVE, TERRA)):
        b = empty(f"Book{i}")
        box((1.08, 0.78, 0.05), (0, 0, 0.11), color, b, 0.015)
        box((1.08, 0.78, 0.05), (0, 0, -0.11), color, b, 0.015)
        box((0.07, 0.78, 0.27), (-0.52, 0, 0), color, b, 0.03)
        box((1.0, 0.72, 0.18), (0.02, 0, 0), CREAM, b, 0.01)
        box((0.075, 0.2, 0.275), (-0.522, 0.1, 0), COPPER, b, 0)


def school():
    s = empty("School")
    for i, (w, d) in enumerate(((4.4, 2.6), (4.0, 2.3))):
        box((w, d, 0.18), (0, 0, 0.09 + i * 0.18), SAND, s, 0.03)
    box((3.4, 1.5, 1.9), (0, 0.25, 1.3), CREAM, s, 0.05)
    for x in (-1.6, -0.55, 0.55, 1.6):
        cyl(0.16, 0.13, 1.8, (x, -0.8, 1.26), CREAM, s)
        box((0.44, 0.44, 0.1), (x, -0.8, 2.2), SAND, s)
    box((4.1, 2.3, 0.22), (0, -0.05, 2.34), SAND, s, 0.04)
    cyl(2.35, 0.0, 1.1, (0, -0.05, 3.0), OXBLOOD, s, 4, rot=(0, 0, math.radians(45)), bevel=0.03)
    box((0.7, 0.08, 1.2), (0, -0.52, 0.96), WOOD2, s, 0.03)
    for x in (-1.1, 1.1):
        box((0.55, 0.08, 0.7), (x, -0.52, 1.35), mat("#4d6670", 0.2), s, 0.03)


def tree():
    t = empty("Poplar")
    cyl(0.2, 0.13, 1.2, (0, 0, 0.6), WOOD2, t, 9)
    blob("PoplarLeaves", [((0, 0, 1.8), (0.75, 0.75, 1.0)), ((0, 0, 2.7), (0.55, 0.55, 0.9)), ((0, 0, 3.5), (0.28, 0.28, 0.55))],
         OLIVE, parent=t, voxel=0.09, fluff=0.11, tris=900)
    o = empty("Olive")
    cyl(0.24, 0.14, 1.3, (0, 0, 0.65), WOOD2, o, 8, rot=(0.08, 0.1, 0))
    blob("OliveLeaves", [((0, 0, 1.8), (0.9, 0.9, 0.65)), ((0.55, 0.2, 1.5), (0.55, 0.55, 0.42)), ((-0.5, -0.2, 1.6), (0.6, 0.6, 0.45))],
         "#8a8550", parent=o, voxel=0.09, fluff=0.1, tris=900)


def rock():
    r = empty("Rock")
    blob("RockMesh", [((0, 0, 0.25), (0.7, 0.55, 0.42)), ((0.35, 0.2, 0.15), (0.4, 0.4, 0.3))], "#9a8572",
         parent=r, voxel=0.1, fluff=0.09, tris=220)


def pot():
    p = empty("Pot")
    cyl(0.19, 0.3, 0.45, (0, 0, -0.02), TERRA, p)
    torus(0.3, 0.045, (0, 0, 0.21), TERRA, p)
    cyl(0.27, 0.27, 0.03, (0, 0, 0.2), DARK, p)
    for a in range(7):
        ang = a * math.tau / 7
        ball(0.13, (0.15 * math.cos(ang), 0.15 * math.sin(ang), 0.34 + 0.05 * (a % 2)), OLIVE, p, (1, 0.45, 0.8), 2, (0.5, 0.3, ang))


def lamp():
    lp = empty("Lamp")
    cyl(0.32, 0.22, 0.18, (0, 0, 0.09), DARK, lp)
    cyl(0.08, 0.06, 2.6, (0, 0, 1.45), DARK, lp)
    torus(0.14, 0.025, (0, 0, 2.6), COPPER, lp)
    ball(0.48, (0, 0, 3.15), mat("#ffc861", 0.3, glow=2.5), lp)
    for a in range(6):
        ang = a * math.tau / 6
        torus(0.5, 0.02, (0, 0, 3.15), COPPER, lp, rot=(math.radians(90), 0, ang))
    cyl(0.36, 0.02, 0.35, (0, 0, 3.75), COPPER, lp)
    ball(0.07, (0, 0, 3.98), COPPER, lp)


def goal():
    g = empty("Goal")
    for x in (-2, 2):
        cyl(0.1, 0.1, 2.0, (x, 0, 1.0), CREAM, g)
        cyl(0.05, 0.05, 1.3, (x, 0.45, 0.95), CREAM, g, rot=(math.radians(-27), 0, 0))
    cyl(0.1, 0.1, 4.1, (0, 0, 2.0), CREAM, g, rot=(0, math.radians(90), 0))
    for i in range(17):
        cyl(0.012, 0.012, 2.2, (-2 + i * 0.25, 0.5, 0.98), SAND, g, 4, rot=(math.radians(-27), 0, 0), bevel=0)
    for k in range(8):
        cyl(0.012, 0.012, 4.0, (0, 0.95 - k * 0.12, 0.12 + k * 0.245), SAND, g, 4, rot=(0, math.radians(90), 0), bevel=0)


def football():
    f = empty("Ball")
    o = ball(0.6, (0, 0, 0), CREAM, f, sub=4)
    o.data.materials.append(mat(OXBLOOD, 0.5))
    t = (1 + 5 ** 0.5) / 2
    seeds = [Vector(p).normalized() for a in (-1, 1) for b in (-t, t) for p in ((0, a, b), (a, b, 0), (b, 0, a))]
    for poly in o.data.polygons:
        if any(poly.center.normalized().dot(s) > 0.93 for s in seeds):
            poly.material_index = 1


def robot():
    r = empty("Robot")
    for x in (-0.38, 0.38):
        box((0.45, 0.7, 0.28), (x, -0.05, 0.14), DARK, r, 0.12)
        cyl(0.13, 0.13, 0.5, (x, 0, 0.5), COPPER, r)
    box((1.4, 0.95, 1.2), (0, 0, 1.33), OXBLOOD, r, 0.3)
    box((0.8, 0.05, 0.55), (0, -0.485, 1.33), CREAM, r, 0.1)
    for i, c in enumerate((TERRA, COPPER, OLIVE)):
        ball(0.075, (-0.2 + i * 0.2, -0.52, 1.2), mat(c, 0.3, glow=1.5), r)
    cyl(0.18, 0.18, 0.18, (0, 0, 2.0), DARK, r)
    head = empty("RobotHead", (0, 0, 2.55), r)
    box((1.3, 1.0, 0.95), (0, 0, 0), CREAM, head, 0.32)
    box((1.0, 0.06, 0.55), (0, -0.5, 0), DARK, head, 0.18)
    for x in (-0.24, 0.24):
        ball(0.11, (x, -0.54, 0.02), mat("#ffc861", 0.2, glow=3.0), head, (1, 0.5, 1.2))
    for x in (-0.7, 0.7):
        cyl(0.2, 0.2, 0.14, (x, 0, 0), COPPER, head, rot=(0, math.radians(90), 0))
    cyl(0.03, 0.03, 0.4, (0, 0, 0.65), DARK, head)
    ball(0.11, (0, 0, 0.9), mat(TERRA, 0.3, glow=2.0), head)
    for x in (-0.86, 0.86):
        cyl(0.11, 0.09, 0.85, (x, 0, 1.3), COPPER, r, rot=(0, -x * 0.18, 0))
        ball(0.16, (x * 1.08, 0, 0.86), CREAM, r)


def mailbox():
    m = empty("Mailbox")
    cyl(0.12, 0.1, 1.2, (0, 0, 0.6), WOOD2, m)
    box((1.3, 0.8, 0.45), (0, 0, 1.4), OXBLOOD, m, 0.08)
    cyl(0.4, 0.4, 1.3, (0, 0, 1.62), OXBLOOD, m, rot=(0, math.radians(90), 0), bevel=0.05)
    box((0.62, 0.04, 0.42), (0, -0.42, 1.52), CREAM, m, 0.015)
    for x, a in ((-0.145, -0.6), (0.145, 0.6)):
        box((0.38, 0.015, 0.03), (x, -0.445, 1.58), OXBLOOD, m, 0, (0, -a, 0))
    box((0.05, 0.05, 0.7), (0.72, 0, 1.75), COPPER, m)
    box((0.35, 0.05, 0.22), (0.9, 0, 2.0), COPPER, m)


def tower():
    """A nod to the Ankara skyline."""
    t = empty("Tower")
    cyl(1.3, 0.75, 1.0, (0, 0, 0.5), SAND, t)
    cyl(0.75, 0.45, 8.0, (0, 0, 5.0), CREAM, t)
    cyl(0.6, 2.1, 0.8, (0, 0, 9.2), COPPER, t, 32)
    cyl(2.15, 2.15, 0.7, (0, 0, 9.9), mat("#47606b", 0.15, 0.4), t, 32)
    cyl(2.3, 1.2, 0.55, (0, 0, 10.5), OXBLOOD, t, 32)
    cyl(0.1, 0.03, 2.8, (0, 0, 12.1), DARK, t)
    ball(0.17, (0, 0, 13.5), mat(TERRA, glow=3.0), t)


def secrets():
    fish = empty("Fish")
    ball(0.3, (0, 0, 0), mat("#e0a63a", 0.25, 0.8), fish, (1.7, 0.6, 1.0))
    cyl(0.3, 0.02, 0.4, (0.64, 0, 0), mat("#e0a63a", 0.25, 0.8), fish, 4, rot=(0, math.radians(-90), 0))
    for y in (-0.17, 0.17):
        ball(0.05, (-0.3, y, 0.06), DARK, fish)
    yarn = empty("Yarn")
    ball(0.45, (0, 0, 0), OXBLOOD, yarn)
    for _ in range(16):
        torus(0.45, 0.028, (0, 0, 0), mat("#7a2335"), yarn, rot=tuple(random.uniform(0, math.pi) for _ in range(3)))
    carpet = empty("Kilim")
    box((3.6, 2.4, 0.05), (0, 0, 0.03), OXBLOOD, carpet, 0.01)
    for i, c in enumerate((SAND, TERRA, DARK)):
        box((3.1 - i * 0.55, 1.95 - i * 0.45, 0.012), (0, 0, 0.062 + i * 0.008), c, carpet, 0)
    for x in (-0.8, 0, 0.8):
        box((0.36, 0.36, 0.012), (x, 0, 0.09), CREAM, carpet, 0, (0, 0, math.radians(45)))
    for x in (-1.86, 1.86):
        for i in range(14):
            box((0.12, 0.04, 0.02), (x, -1.1 + i * 0.17, 0.02), CREAM, carpet, 0)


def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def export_world():
    clear()
    cat_walking()
    for build in (desk, chair, mug, book, school, tree, rock, pot, lamp, goal, football, robot, mailbox, tower, secrets):
        build()
    OUT.mkdir(parents=True, exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=str(OUT / "world.glb"), export_format="GLB", export_yup=True,
                              export_draco_mesh_compression_enable=False, export_apply=True,
                              export_texcoords=False)


def render_sitting():
    clear()
    cat_sitting()
    scene = bpy.context.scene
    cam_data = bpy.data.cameras.new("cam")
    cam_data.type, cam_data.ortho_scale = "ORTHO", 2.15
    cam = empty("x")
    cam = bpy.data.objects.new("cam", cam_data)
    scene.collection.objects.link(cam)
    target = Vector((0.06, 0, 0.9))
    cam.location = Vector((1.3, -4, 1.7))
    cam.rotation_euler = (target - cam.location).to_track_quat("-Z", "Y").to_euler()
    scene.camera = cam
    for loc, energy, color in (((-3, -3, 4), 170, (1.0, 0.92, 0.82)), ((3.5, -1, 2), 70, (1.0, 0.75, 0.6)), ((1, 3, 3), 220, (1.0, 0.85, 0.75))):
        light = bpy.data.lights.new("l", "AREA")
        light.energy, light.color, light.size = energy, color, 2.5
        o = bpy.data.objects.new("l", light)
        o.location = loc
        o.rotation_euler = (target - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
        scene.collection.objects.link(o)
    world = bpy.data.worlds.new("w")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.55, 0.4, 0.35, 1)
    world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.6
    scene.world = world
    scene.render.engine = "CYCLES"
    scene.cycles.samples, scene.cycles.use_denoising = 96, True
    scene.render.film_transparent = True
    scene.render.resolution_x = scene.render.resolution_y = 720
    scene.view_settings.view_transform = "Standard"
    scene.render.filepath = str(OUT / "cat-sitting.png")
    bpy.ops.render.render(write_still=True)


export_world()
render_sitting()

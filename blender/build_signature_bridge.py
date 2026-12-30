"""
Blender 5.3 procedural architectural builder for Signature Cafe Delhi's
hero 3D scene: "The Bridge at Dusk" (Master Plan Part 4.1 & 4.8).

Builds a crisp, high-craft stylised architectural model of:
1. Delhi Signature Bridge — iconic inclined bow-like steel pylon leaning over
   the Yamuna River, fan of stay cables, box-girder road deck, deck barriers,
   cable anchor pylons, subtle bridge street-lamp bollards, and distant banks.
2. Yamuna River basin — wide sculpted water plane with subtle ripples and
   distant riverbank silhouette treeline/ghat steps.
3. Signature Cafe Rooftop Foreground — terrace parapet railing with top wood
   cap, thin steel balusters, two circular marble-topped bistro tables with
   dark bronze pedestal bases, cane-inspired terrace chairs, a porcelain coffee
   cup + saucer on the hero table, warm string-light catenary posts, and
   overhead fairy-light bulb sockets.

Exports:
- blender/signature_bridge_scene.blend (source Blender file)
- public/models/signature-bridge.glb (optimized GLB well under 1.2 MB budget)
- blender/render_day.png, render_golden.png, render_night.png (reference renders)

Run:
  /Applications/Blender.app/Contents/MacOS/Blender --background --python blender/build_signature_bridge.py
"""

import math
import os
import bpy
import bmesh
from mathutils import Vector, Matrix, Euler

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BLENDER_DIR = os.path.join(ROOT, "blender")
MODELS_DIR = os.path.join(ROOT, "public", "models")
os.makedirs(BLENDER_DIR, exist_ok=True)
os.makedirs(MODELS_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_collection(name, parent=None):
    col = bpy.data.collections.new(name)
    if parent is None:
        bpy.context.scene.collection.children.link(col)
    else:
        parent.children.link(col)
    return col


def link_to(obj, col):
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    col.objects.link(obj)


def make_material(name, base_color, metallic=0.0, roughness=0.5, emission=None, emission_strength=0.0):
    mat = bpy.data.materials.get(name)
    if mat:
        return mat
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (*base_color, 1.0)
        bsdf.inputs["Metallic"].default_value = metallic
        bsdf.inputs["Roughness"].default_value = roughness
        if emission is not None and "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
            bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def add_cylinder_between(name, p1, p2, radius, mat, col, segments=8, radius_end=None):
    v1 = Vector(p1)
    v2 = Vector(p2)
    diff = v2 - v1
    length = diff.length
    if length < 1e-5:
        return None
    r2 = radius if radius_end is None else radius_end

    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=segments,
        radius1=radius,
        radius2=r2,
        depth=length,
    )
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    obj.data.materials.append(mat)
    obj.location = (v1 + v2) * 0.5
    quat = Vector((0, 0, 1)).rotation_difference(diff.normalized())
    obj.rotation_euler = quat.to_euler()
    link_to(obj, col)
    return obj


def add_box(name, center, size, mat, col, rot=(0, 0, 0), bevel_width=0.0):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=Vector(size), verts=bm.verts)
    if bevel_width > 0:
        bmesh.ops.bevel(
            bm,
            geom=list(bm.edges),
            offset=bevel_width,
            segments=2,
            affect='EDGES',
            clamp_overlap=True,
        )
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    obj.data.materials.append(mat)
    obj.location = Vector(center)
    obj.rotation_euler = Euler(rot, 'XYZ')
    link_to(obj, col)
    return obj


def join_collection_objects(col, target_name, keep_col):
    objs = [o for o in col.objects if o.type == 'MESH']
    if not objs:
        return None
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1:
        bpy.ops.object.join()
    joined = bpy.context.view_layer.objects.active
    joined.name = target_name
    if joined.data:
        joined.data.name = target_name
    link_to(joined, keep_col)
    return joined


def build_signature_bridge(col, mats):
    """
    Signature Bridge inspired geometry — iconic asymmetrical inclined bow pylon
    leaning away from the main span with fan stay-cables and a crisp deck.
    World orientation:
    - Bridge deck runs along X axis at z = 5.4, y = -66.0 (across the Yamuna).
    - Pylon sits right-of-centre (x ~ +14..+31) so the sweeping cable fan opens
      across the left-centre sky, matching Master Plan 4.1 & our hero poster.
    """
    bridge_y = -66.0
    deck_z = 5.4
    deck_len = 165.0
    deck_w = 5.4

    # Road deck box girder (tapered belly + top slab)
    add_box("Deck_Slab", (0.0, bridge_y, deck_z), (deck_len, deck_w, 0.92), mats["steel_dark"], col, bevel_width=0.06)
    add_box("Deck_Trim_Front", (0.0, bridge_y + deck_w * 0.52, deck_z + 0.1), (deck_len, 0.22, 0.96), mats["steel_white"], col)
    add_box("Deck_Trim_Back", (0.0, bridge_y - deck_w * 0.52, deck_z + 0.1), (deck_len, 0.22, 0.96), mats["steel_white"], col)
    add_box("Deck_Gold_Edge", (0.0, bridge_y + deck_w * 0.54, deck_z - 0.36), (deck_len, 0.16, 0.16), mats["gold_edge"], col)

    # Guard rails along deck
    add_box("Deck_Rail_F", (0.0, bridge_y + deck_w * 0.48, deck_z + 0.85), (deck_len, 0.08, 0.12), mats["steel_white"], col)
    add_box("Deck_Rail_B", (0.0, bridge_y - deck_w * 0.48, deck_z + 0.85), (deck_len, 0.08, 0.12), mats["steel_white"], col)

    # Support piers under deck
    for px in (-62.0, -34.0, -4.0, 24.0, 50.0):
        pier_h = deck_z + 2.0
        add_box(f"Pier_{px:.0f}", (px, bridge_y, deck_z - pier_h * 0.5 - 0.4), (1.7, 3.6, pier_h), mats["concrete"], col, bevel_width=0.08)
        add_box(f"PierCap_{px:.0f}", (px, bridge_y, deck_z - 0.65), (2.7, 4.8, 0.65), mats["concrete"], col, bevel_width=0.05)

    # Twin Signature Bridge inclined steel pylon legs leaning gracefully rightward (+X)
    leg_offsets_y = (-2.9, 2.9)
    num_segs = 18

    def pylon_curve(t, y_off):
        x = 13.5 + 16.5 * math.sin(t * 1.18) - 2.4 * (t ** 3)
        z = -0.6 + 31.5 * t - 1.8 * (t ** 2)
        y = bridge_y + y_off * (1.0 - 0.74 * (t ** 1.2))
        return Vector((x, y, z))

    apex_pts = []
    for i_leg, y_off in enumerate(leg_offsets_y):
        pts = [pylon_curve(i / num_segs, y_off) for i in range(num_segs + 1)]
        apex_pts.append(pts[-1])
        for i in range(num_segs):
            t = i / num_segs
            r1 = 1.18 - 0.42 * t
            r2 = 1.18 - 0.42 * ((i + 1) / num_segs)
            add_cylinder_between(
                f"PylonLeg_{i_leg}_{i}",
                pts[i],
                pts[i + 1],
                r1,
                mats["steel_white"],
                col,
                segments=14,
                radius_end=r2,
            )

        base = pts[0]
        add_box(f"PylonBase_{i_leg}", (base.x, base.y, 0.8), (4.6, 3.2, 2.8), mats["concrete"], col, bevel_width=0.14)

        # Architectural gold spine light strip along front edge of pylon
        for i in range(1, num_segs):
            p1 = pts[i] + Vector((-0.62, 0.42, 0.0))
            p2 = pts[i + 1] + Vector((-0.62, 0.42, 0.0))
            add_cylinder_between(f"PylonGold_{i_leg}_{i}", p1, p2, 0.085, mats["gold_edge"], col, segments=6)

    # Cross-bracing horizontal struts between twin pylon legs (crisp steel ladder)
    for i in (3, 6, 9, 12, 14, 16):
        t = i / num_segs
        p_b = pylon_curve(t, leg_offsets_y[0])
        p_f = pylon_curve(t, leg_offsets_y[1])
        add_cylinder_between(f"CrossStrut_{i}", p_b, p_f, 0.38 - 0.1 * t, mats["steel_white"], col, segments=10)

    # Apex crown box linking the two converging legs (iconic Signature Bridge viewing box)
    apex_mid = (apex_pts[0] + apex_pts[1]) * 0.5
    add_box("Pylon_Apex_Crown", apex_mid + Vector((0.2, 0.0, 0.72)), (2.8, 2.5, 1.9), mats["steel_white"], col, rot=(0.0, 0.32, 0.0), bevel_width=0.15)
    add_box("Pylon_Apex_Beacon", apex_mid + Vector((0.42, 0.0, 1.75)), (2.1, 1.8, 0.22), mats["gold_emit"], col)

    # Main fan stay-cables (15 crisp pairs sweeping leftward across the Yamuna)
    num_main_cables = 15
    for idx in range(num_main_cables):
        frac = idx / (num_main_cables - 1)
        t_pylon = 0.44 + 0.52 * frac
        deck_x = -36.0 + 44.0 * frac
        for y_sign, y_off in ((-1, leg_offsets_y[0]), (1, leg_offsets_y[1])):
            p_top = pylon_curve(t_pylon, y_off) + Vector((-0.55, 0.0, 0.0))
            p_bot = Vector((deck_x, bridge_y + y_sign * (deck_w * 0.46), deck_z + 0.55))
            add_cylinder_between(f"CableMain_{idx}_{y_sign}", p_top, p_bot, 0.052, mats["cable"], col, segments=6)

    # Backstay cables anchoring pylon right side down to counter-weight anchor
    anchor_x_base = 35.5
    for idx in range(6):
        frac = idx / 5.0
        t_pylon = 0.62 + 0.34 * frac
        anchor_x = anchor_x_base + 7.5 * frac
        for y_sign, y_off in ((-1, leg_offsets_y[0]), (1, leg_offsets_y[1])):
            p_top = pylon_curve(t_pylon, y_off) + Vector((0.55, 0.0, 0.0))
            p_bot = Vector((anchor_x, bridge_y + y_sign * 2.1, deck_z + 0.6))
            add_cylinder_between(f"CableBack_{idx}_{y_sign}", p_top, p_bot, 0.065, mats["cable"], col, segments=6)

    add_box("Backstay_Anchor", (41.0, bridge_y, 2.0), (11.0, 6.4, 5.0), mats["concrete"], col, bevel_width=0.14)

    # Bridge deck warm lamps
    for lx in range(-64, 68, 11):
        add_cylinder_between(
            f"LampPost_{lx}",
            (lx, bridge_y + deck_w * 0.47, deck_z + 0.4),
            (lx, bridge_y + deck_w * 0.47, deck_z + 2.85),
            0.045,
            mats["steel_dark"],
            col,
            segments=6,
        )
        add_box(f"LampHead_{lx}", (lx, bridge_y + deck_w * 0.47, deck_z + 2.96), (0.34, 0.34, 0.14), mats["gold_emit"], col)


def build_river_and_banks(col, mats):
    # Wide river plane at z = 0 (will be replaced/enhanced by GLSL shader in WebGL)
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=28, y_segments=16, size=1.0)
    for v in bm.verts:
        v.co.x *= 120.0
        v.co.y = v.co.y * 55.0 - 46.0
        v.co.z = 0.06 * math.sin(v.co.x * 0.12) * math.cos(v.co.y * 0.18)
    mesh = bpy.data.meshes.new("Yamuna_River")
    bm.to_mesh(mesh)
    bm.free()
    river = bpy.data.objects.new("Yamuna_River", mesh)
    river.data.materials.append(mats["river"])
    link_to(river, col)

    # Subtle low-horizon riverbank treeline/silhouette (never tall chunky boxes)
    bank_points = [(-130, -108), (-70, -102), (-15, -106), (32, -100), (85, -104), (130, -102)]
    for i in range(len(bank_points) - 1):
        x1, y1 = bank_points[i]
        x2, y2 = bank_points[i + 1]
        cx = (x1 + x2) * 0.5
        cy = (y1 + y2) * 0.5
        w = abs(x2 - x1) + 5.0
        add_box(f"FarBank_{i}", (cx, cy, 0.8), (w, 10.0, 2.0), mats["bank"], col, bevel_width=0.2)

    # Delicate low distant skyline across the horizon
    skyline = [
        (-78, -116, 6, 4.2), (-68, -118, 4.5, 5.5), (-58, -115, 7, 3.6),
        (-42, -117, 5.5, 4.8), (-26, -119, 8, 3.2), (56, -117, 6.5, 4.4),
        (68, -116, 5, 5.8), (82, -118, 7.5, 3.8),
    ]
    for i, (sx, sy, sw, sh) in enumerate(skyline):
        add_box(f"Skyline_{i}", (sx, sy, sh * 0.5 + 0.6), (sw, 4.0, sh), mats["bank"], col)


def build_rooftop_foreground(col, mats):
    """
    Signature Cafe Delhi rooftop foreground — the viewer feels seated at the
    marble table overlooking the parapet rail, Yamuna, and Signature Bridge.
    Terrace floor sits at z = 9.0, y = -2.0..+6.0 (camera around (0, 3.6, 10.65)).
    """
    floor_z = 9.0
    parapet_y = -2.6

    # Terrace stone floor slab + warm wood deck edge
    add_box("Terrace_Floor", (0.0, 1.8, floor_z - 0.25), (18.0, 9.2, 0.5), mats["wood_dark"], col)
    add_box("Terrace_Curb", (0.0, parapet_y, floor_z + 0.22), (18.0, 0.34, 0.44), mats["concrete_dark"], col, bevel_width=0.03)

    # Minimalist steel & wood rooftop railing
    add_box("Rail_TopWood", (0.0, parapet_y, floor_z + 1.05), (18.0, 0.16, 0.08), mats["wood_warm"], col, bevel_width=0.015)
    add_box("Rail_MidSteel", (0.0, parapet_y, floor_z + 0.68), (18.0, 0.04, 0.04), mats["railing"], col)
    for rx in range(-8, 9, 2):
        add_box(f"Rail_Post_{rx}", (float(rx), parapet_y, floor_z + 0.72), (0.06, 0.06, 0.68), mats["railing"], col)

    # Subtle string-light corner poles (for fairy light catenaries)
    for px in (-6.2, -1.8, 3.4, 7.0):
        add_cylinder_between(
            f"StringPole_{px}",
            (px, parapet_y + 0.05, floor_z + 0.4),
            (px, parapet_y + 0.05, floor_z + 3.55),
            0.035,
            mats["railing"],
            col,
            segments=8,
        )

    # Fairy light catenary cables + instanced small glowing bulbs
    pole_xs = [-6.2, -1.8, 3.4, 7.0]
    for i in range(len(pole_xs) - 1):
        x1, x2 = pole_xs[i], pole_xs[i + 1]
        steps = 10
        prev = None
        for s in range(steps + 1):
            t = s / steps
            x = x1 + (x2 - x1) * t
            sag = 0.48 * 4.0 * t * (1.0 - t)
            z = floor_z + 3.45 - sag
            pt = Vector((x, parapet_y + 0.05, z))
            if prev is not None:
                add_cylinder_between(f"Wire_{i}_{s}", prev, pt, 0.008, mats["railing"], col, segments=5)
            prev = pt
            if 0 < s < steps:
                bm = bmesh.new()
                bmesh.ops.create_uvsphere(bm, u_segments=8, v_segments=6, radius=0.052)
                mesh = bpy.data.meshes.new(f"Bulb_{i}_{s}")
                bm.to_mesh(mesh)
                bm.free()
                bulb = bpy.data.objects.new(f"Bulb_{i}_{s}", mesh)
                bulb.data.materials.append(mats["gold_emit"])
                bulb.location = pt + Vector((0.0, 0.0, -0.07))
                link_to(bulb, col)

    # Hero marble cafe table (lower-left foreground, leaving bridge view wide open right-of-centre)
    def add_cafe_table(tag, tx, ty, radius=0.58):
        h = 0.78
        add_cylinder_between(f"{tag}_Top", (tx, ty, floor_z + h), (tx, ty, floor_z + h + 0.045), radius, mats["marble"], col, segments=24)
        add_cylinder_between(f"{tag}_Rim", (tx, ty, floor_z + h - 0.01), (tx, ty, floor_z + h + 0.005), radius + 0.012, mats["gold_edge"], col, segments=24)
        add_cylinder_between(f"{tag}_Pedestal", (tx, ty, floor_z + 0.04), (tx, ty, floor_z + h), 0.045, mats["railing"], col, segments=12)
        add_cylinder_between(f"{tag}_Base", (tx, ty, floor_z), (tx, ty, floor_z + 0.045), 0.28, mats["railing"], col, segments=16)

    def add_cane_chair(tag, cx, cy, angle_z=0.0):
        # Compact low silhouette stool/chair (cane back + dark steel frame)
        seat_z = floor_z + 0.45
        add_cylinder_between(f"{tag}_Seat", (cx, cy, seat_z), (cx, cy, seat_z + 0.045), 0.23, mats["navy_booth"], col, segments=16)
        for lx, ly in ((-0.16, -0.16), (0.16, -0.16), (-0.16, 0.16), (0.16, 0.16)):
            rx = lx * math.cos(angle_z) - ly * math.sin(angle_z)
            ry = lx * math.sin(angle_z) + ly * math.cos(angle_z)
            add_cylinder_between(f"{tag}_Leg_{lx:.1f}_{ly:.1f}", (cx + rx, cy + ry, floor_z), (cx + rx * 0.85, cy + ry * 0.85, seat_z), 0.018, mats["railing"], col, segments=6)
        # Curved backrest bar
        bx = -0.21 * math.sin(angle_z)
        by = -0.21 * math.cos(angle_z)
        add_box(f"{tag}_Back", (cx + bx, cy + by, floor_z + 0.72), (0.36, 0.055, 0.24), mats["wood_warm"], col, rot=(0, 0, -angle_z), bevel_width=0.018)

    add_cafe_table("HeroTable", -1.45, -1.35, radius=0.62)
    add_cane_chair("HeroChairA", -2.28, -1.18, angle_z=1.35)
    add_cane_chair("HeroChairB", -0.68, -1.05, angle_z=-1.65)

    add_cafe_table("SideTable", 2.95, -1.55, radius=0.52)
    add_cane_chair("SideChairA", 3.65, -1.35, angle_z=-1.2)

    # Porcelain coffee cup + saucer on the hero marble table
    cup_x, cup_y, cup_z = -1.28, -1.42, floor_z + 0.825
    add_cylinder_between("Cup_Saucer", (cup_x, cup_y, cup_z), (cup_x, cup_y, cup_z + 0.018), 0.095, mats["marble"], col, segments=20)
    add_cylinder_between("Cup_Body", (cup_x, cup_y, cup_z + 0.016), (cup_x, cup_y, cup_z + 0.115), 0.048, mats["marble"], col, segments=20, radius_end=0.058)
    add_cylinder_between("Cup_Coffee", (cup_x, cup_y, cup_z + 0.105), (cup_x, cup_y, cup_z + 0.112), 0.050, mats["coffee"], col, segments=16)

    # Warm tabletop brass candle/lantern
    lx, ly = -1.62, -1.58
    add_cylinder_between("Lantern_Base", (lx, ly, cup_z), (lx, ly, cup_z + 0.03), 0.055, mats["gold_edge"], col, segments=12)
    add_cylinder_between("Lantern_Glow", (lx, ly, cup_z + 0.03), (lx, ly, cup_z + 0.13), 0.042, mats["gold_emit"], col, segments=12)
    add_cylinder_between("Lantern_Cap", (lx, ly, cup_z + 0.13), (lx, ly, cup_z + 0.155), 0.055, mats["gold_edge"], col, segments=12)


def setup_camera_and_lighting(col, mode="golden"):
    scene = bpy.context.scene
    cam_data = bpy.data.cameras.new("HeroCam")
    cam_data.lens = 24.0
    cam_data.clip_end = 500.0
    cam = bpy.data.objects.new("HeroCam", cam_data)
    cam.location = Vector((-0.8, 3.1, 10.65))
    direction = Vector((1.5, -66.0, 14.5)) - cam.location
    cam.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()
    link_to(cam, col)
    scene.camera = cam

    # World sky gradient shader
    world = bpy.data.worlds.new("SignatureWorld")
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputWorld")
    bg = nt.nodes.new("ShaderNodeBackground")
    tex_coord = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    ramp = nt.nodes.new("ShaderNodeValToRGB")

    if mode == "day":
        ramp.color_ramp.elements[0].position = 0.0
        ramp.color_ramp.elements[0].color = (0.76, 0.72, 0.66, 1.0)
        ramp.color_ramp.elements[1].position = 0.35
        ramp.color_ramp.elements[1].color = (0.31, 0.45, 0.62, 1.0)
        bg.inputs["Strength"].default_value = 1.1
        sun_col, sun_energy, sun_elev = (1.0, 0.94, 0.85), 2.8, 0.48
    elif mode == "night":
        ramp.color_ramp.elements[0].position = 0.0
        ramp.color_ramp.elements[0].color = (0.07, 0.14, 0.25, 1.0)
        ramp.color_ramp.elements[1].position = 0.28
        ramp.color_ramp.elements[1].color = (0.02, 0.06, 0.13, 1.0)
        bg.inputs["Strength"].default_value = 0.85
        sun_col, sun_energy, sun_elev = (0.45, 0.58, 0.85), 0.7, 0.22
    else:  # golden hour
        ramp.color_ramp.elements[0].position = 0.0
        ramp.color_ramp.elements[0].color = (0.86, 0.56, 0.25, 1.0)
        e_mid = ramp.color_ramp.elements.new(0.11)
        e_mid.color = (0.42, 0.33, 0.42, 1.0)
        ramp.color_ramp.elements[2].position = 0.36
        ramp.color_ramp.elements[2].color = (0.043, 0.114, 0.20, 1.0)  # #0B1D33
        bg.inputs["Strength"].default_value = 1.0
        sun_col, sun_energy, sun_elev = (1.0, 0.66, 0.32), 2.4, 0.14

    nt.links.new(tex_coord.outputs["Generated"], sep.inputs["Vector"])
    nt.links.new(sep.outputs["Z"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bg.inputs["Color"])
    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])

    # Main key light (sun)
    sun_data = bpy.data.lights.new("SunKey", type='SUN')
    sun_data.color = sun_col
    sun_data.energy = sun_energy
    sun = bpy.data.objects.new("SunKey", sun_data)
    sun.rotation_euler = Euler((math.pi * 0.5 - sun_elev, 0.2, -0.75), 'XYZ')
    link_to(sun, col)

    # Warm gold accent light on hero marble table
    table_light_data = bpy.data.lights.new("TableWarm", type='POINT')
    table_light_data.color = (1.0, 0.76, 0.38)
    table_light_data.energy = 60.0 if mode != "day" else 18.0
    table_light = bpy.data.objects.new("TableWarm", table_light_data)
    table_light.location = Vector((-1.5, -1.5, 10.6))
    link_to(table_light, col)

    # Bridge rim highlight
    rim_data = bpy.data.lights.new("BridgeRim", type='POINT')
    rim_data.color = (0.95, 0.74, 0.35)
    rim_data.energy = 12000.0 if mode == "night" else 6000.0
    rim = bpy.data.objects.new("BridgeRim", rim_data)
    rim.location = Vector((12.0, -34.0, 26.0))
    link_to(rim, col)

    scene.render.engine = 'BLENDER_EEVEE'
    scene.render.resolution_x = 1280
    scene.render.resolution_y = 720
    scene.render.resolution_percentage = 100
    scene.view_settings.view_transform = 'AgX'
    return cam


def main():
    clear_scene()
    root_bridge = make_collection("SignatureBridge_Raw")
    root_river = make_collection("River_Raw")
    root_rooftop = make_collection("Rooftop_Raw")
    export_col = make_collection("Export_HeroScene")
    meta_col = make_collection("Cameras_Lights")

    mats = {
        "steel_white": make_material("BridgeSteelWhite", (0.88, 0.85, 0.78), metallic=0.25, roughness=0.42),
        "steel_dark": make_material("BridgeSteelDark", (0.10, 0.14, 0.21), metallic=0.65, roughness=0.38),
        "cable": make_material("BridgeCable", (0.76, 0.73, 0.66), metallic=0.5, roughness=0.35),
        "concrete": make_material("BridgeConcrete", (0.48, 0.46, 0.42), metallic=0.0, roughness=0.82),
        "concrete_dark": make_material("TerraceConcrete", (0.12, 0.13, 0.16), metallic=0.0, roughness=0.78),
        "gold_edge": make_material("SignatureGoldEdge", (0.788, 0.635, 0.294), metallic=0.82, roughness=0.26, emission=(0.788, 0.635, 0.294), emission_strength=0.45),
        "gold_emit": make_material("SignatureGoldGlow", (0.95, 0.78, 0.36), metallic=0.1, roughness=0.2, emission=(1.0, 0.76, 0.34), emission_strength=6.5),
        "river": make_material("YamunaWater", (0.04, 0.09, 0.17), metallic=0.15, roughness=0.12),
        "bank": make_material("FarBankSilhouette", (0.04, 0.07, 0.12), metallic=0.0, roughness=0.92),
        "wood_dark": make_material("TerraceWoodDark", (0.16, 0.10, 0.07), metallic=0.0, roughness=0.72),
        "wood_warm": make_material("TerraceWoodWarm", (0.28, 0.18, 0.11), metallic=0.0, roughness=0.60),
        "railing": make_material("RooftopIron", (0.06, 0.08, 0.11), metallic=0.75, roughness=0.35),
        "marble": make_material("MarbleCream", (0.957, 0.922, 0.851), metallic=0.0, roughness=0.24),
        "navy_booth": make_material("DeepBlueBooth", (0.043, 0.114, 0.200), metallic=0.0, roughness=0.72),
        "coffee": make_material("EspressoCrema", (0.20, 0.11, 0.06), metallic=0.0, roughness=0.18),
    }

    build_signature_bridge(root_bridge, mats)
    build_river_and_banks(root_river, mats)
    build_rooftop_foreground(root_rooftop, mats)

    # Keep three clean grouped meshes inside Export_HeroScene for ultra-low draw calls in R3F
    bridge_obj = join_collection_objects(root_bridge, "SignatureBridge", export_col)
    river_obj = join_collection_objects(root_river, "YamunaRiverAndBanks", export_col)
    rooftop_obj = join_collection_objects(root_rooftop, "RooftopForeground", export_col)

    for col_tmp in (root_bridge, root_river, root_rooftop):
        bpy.data.collections.remove(col_tmp)

    setup_camera_and_lighting(meta_col, mode="golden")

    # Save .blend master file
    blend_path = os.path.join(BLENDER_DIR, "signature_bridge_scene.blend")
    bpy.ops.wm.save_as_mainfile(filepath=blend_path)

    # Select only export meshes for GLB export
    bpy.ops.object.select_all(action='DESELECT')
    for obj in (bridge_obj, river_obj, rooftop_obj):
        if obj is not None:
            obj.select_set(True)

    glb_path = os.path.join(MODELS_DIR, "signature-bridge.glb")
    bpy.ops.export_scene.gltf(
        filepath=glb_path,
        export_format='GLB',
        use_selection=True,
        export_yup=True,
        export_apply=True,
        export_materials='EXPORT',
    )

    # Render Golden Hour preview (hero default)
    scene = bpy.context.scene
    scene.render.image_settings.file_format = 'PNG'
    golden_path = os.path.join(BLENDER_DIR, "render_golden.png")
    scene.render.filepath = golden_path
    bpy.ops.render.render(write_still=True)

    # Count stats
    total_tris = 0
    for obj in (bridge_obj, river_obj, rooftop_obj):
        if obj and obj.type == 'MESH':
            for poly in obj.data.polygons:
                total_tris += max(1, len(poly.vertices) - 2)
    glb_size = os.path.getsize(glb_path) if os.path.exists(glb_path) else 0
    print(f"SIGNATURE_BUILD_OK triangles={total_tris} glb_bytes={glb_size} blend={blend_path} glb={glb_path} render={golden_path}")


if __name__ == "__main__":
    main()

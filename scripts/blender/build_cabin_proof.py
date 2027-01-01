"""Fern-grade Blender 4.2 LTS Cycles 3D Proof Scene: Surgeon's Cabin aboard HMCS Cayuga (1951).

Designed for clean headless CPU chunked rendering on GitHub Actions (ubuntu-latest):
  - Riveted slate-blue battleship steel bulkheads, structural ribs, ceiling conduits, oak deck planks
  - Bolted brass porthole looking onto glowing cool autumn sea fog (warm-brass vs cool-fog contrast!)
  - Articulated brass banker desk lamp with real volumetric tungsten spotlight cone
  - Open thick grey clothbound surgery textbook (Taylor's Principles) with crisp medical plate textures
  - Chrome medical tray, amber glass penicillin vial, vintage syringe/fountain pen, ship's clock
  - Subtle ocean roll (entire cabin rig) + smooth curved 50mm Steadicam dolly-in + f/2.8 DOF
  - AgX Filmic Medium High Contrast + OpenImageDenoise (RGB_ALBEDO_NORMAL)
"""
from __future__ import annotations

import argparse
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector


def parse_args() -> argparse.Namespace:
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    ap = argparse.ArgumentParser()
    ap.add_argument("--start-frame", type=int, default=1)
    ap.add_argument("--end-frame", type=int, default=125)
    ap.add_argument("--total-frames", type=int, default=125)
    ap.add_argument("--width", type=int, default=1280)
    ap.add_argument("--height", type=int, default=640)
    ap.add_argument("--fps", type=int, default=25)
    ap.add_argument("--samples", type=int, default=28)
    ap.add_argument("--tex-dir", type=str, required=True)
    ap.add_argument("--out-dir", type=str, required=True)
    ap.add_argument("--device", type=str, default="CPU", choices=["CPU", "GPU"])
    ap.add_argument("--skip-existing", action="store_true")
    ap.add_argument("--preview-only", action="store_true")
    return ap.parse_args(argv)


def configure_cycles_device(scene, device_mode: str) -> str:
    scene.render.engine = "CYCLES"
    if device_mode.upper() != "GPU":
        scene.cycles.device = "CPU"
        print("Cycles device: CPU", flush=True)
        return "CPU"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    for backend in ("OPTIX", "CUDA"):
        try:
            prefs.compute_device_type = backend
            prefs.refresh_devices()
            gpus = [d for d in prefs.devices if d.type == backend]
            if gpus:
                for d in prefs.devices:
                    d.use = (d.type == backend)
                scene.cycles.device = "GPU"
                print(f"Cycles GPU enabled via {backend}: {[d.name for d in gpus]}", flush=True)
                return backend
        except Exception as exc:
            print(f"Cycles backend {backend} unavailable: {exc}", flush=True)
    print("WARNING: No CUDA/OPTIX GPU detected; falling back to CPU.", flush=True)
    scene.cycles.device = "CPU"
    return "CPU"


def clear_scene() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)


def set_bsdf(bsdf, name: str, value) -> None:
    if name in bsdf.inputs:
        bsdf.inputs[name].default_value = value


def make_pbr_mat(
    name: str,
    base_color,
    roughness: float = 0.6,
    metallic: float = 0.0,
    noise_scale: float = 14.0,
    bump_strength: float = 0.08,
    color_var: float = 0.08,
    transmission: float = 0.0,
    ior: float = 1.48,
    coat: float = 0.0,
    scale_vec=(1.0, 1.0, 1.0),
):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    set_bsdf(bsdf, "Metallic", metallic)
    set_bsdf(bsdf, "IOR", ior)
    set_bsdf(bsdf, "Coat Weight", coat)
    set_bsdf(bsdf, "Transmission Weight", transmission)
    set_bsdf(bsdf, "Specular IOR Level", 0.5)

    texcoord = nt.nodes.new("ShaderNodeTexCoord")
    mapping = nt.nodes.new("ShaderNodeMapping")
    mapping.inputs["Scale"].default_value = scale_vec
    nt.links.new(texcoord.outputs["Object"], mapping.inputs["Vector"])

    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = noise_scale
    noise.inputs["Detail"].default_value = 6.0
    noise.inputs["Roughness"].default_value = 0.62
    nt.links.new(mapping.outputs["Vector"], noise.inputs["Vector"])

    # Base color slight mottling
    mix_col = nt.nodes.new("ShaderNodeMix")
    mix_col.data_type = "RGBA"
    c1 = (
        max(0.0, base_color[0] * (1.0 - color_var)),
        max(0.0, base_color[1] * (1.0 - color_var)),
        max(0.0, base_color[2] * (1.0 - color_var)),
        1.0,
    )
    c2 = (
        min(1.0, base_color[0] * (1.0 + color_var)),
        min(1.0, base_color[1] * (1.0 + color_var)),
        min(1.0, base_color[2] * (1.0 + color_var)),
        1.0,
    )
    mix_col.inputs["A"].default_value = c1
    mix_col.inputs["B"].default_value = c2
    nt.links.new(noise.outputs["Fac"], mix_col.inputs["Factor"])
    nt.links.new(mix_col.outputs["Result"], bsdf.inputs["Base Color"])

    # Roughness variation
    rmap = nt.nodes.new("ShaderNodeMapRange")
    rmap.inputs["To Min"].default_value = max(0.04, roughness - 0.10)
    rmap.inputs["To Max"].default_value = min(0.98, roughness + 0.10)
    nt.links.new(noise.outputs["Fac"], rmap.inputs["Value"])
    nt.links.new(rmap.outputs["Result"], bsdf.inputs["Roughness"])

    if bump_strength > 0.0:
        bump = nt.nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = bump_strength
        bump.inputs["Distance"].default_value = 0.015
        nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
        nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])

    return mat


def make_image_mat(name: str, img_path: Path, roughness: float = 0.86, bump_strength: float = 0.03):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    set_bsdf(bsdf, "Roughness", roughness)
    set_bsdf(bsdf, "Specular IOR Level", 0.25)
    img_node = nt.nodes.new("ShaderNodeTexImage")
    img_node.image = bpy.data.images.load(str(img_path))
    img_node.image.pack()
    nt.links.new(img_node.outputs["Color"], bsdf.inputs["Base Color"])
    if bump_strength > 0:
        texcoord = nt.nodes.new("ShaderNodeTexCoord")
        noise = nt.nodes.new("ShaderNodeTexNoise")
        noise.inputs["Scale"].default_value = 90.0
        noise.inputs["Detail"].default_value = 4.0
        bump = nt.nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = bump_strength
        bump.inputs["Distance"].default_value = 0.004
        nt.links.new(texcoord.outputs["UV"], noise.inputs["Vector"])
        nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
        nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def make_emission_mat(name: str, color, strength: float):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = (color[0], color[1], color[2], 1.0)
    em.inputs["Strength"].default_value = strength
    nt.links.new(em.outputs["Emission"], out.inputs["Surface"])
    return mat


def add_box(name: str, size, loc, mat, parent=None, rot=(0, 0, 0), bevel: float = 0.0):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel > 0.0:
        mod = obj.modifiers.new("Bevel", "BEVEL")
        mod.width = bevel
        mod.segments = 2
        mod.limit_method = "ANGLE"
    obj.data.materials.append(mat)
    if parent:
        obj.parent = parent
    return obj


def add_cyl(name: str, radius: float, depth: float, loc, mat, parent=None, rot=(0, 0, 0), verts: int = 32):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    bpy.ops.object.shade_smooth()
    obj.data.materials.append(mat)
    if parent:
        obj.parent = parent
    return obj


def add_uv_plane(name: str, w: float, h: float, loc, mat, parent=None, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_plane_add(size=1.0, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = (w, h, 1.0)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(mat)
    if parent:
        obj.parent = parent
    return obj


def build_rivet_strip(name: str, start: Vector, end: Vector, count: int, radius: float, mat, parent):
    # Single combined mesh for ultra-fast Cycles BVH!
    bm_verts, bm_faces = [], []
    segs = 8
    for i in range(count):
        t = i / max(1, count - 1)
        p = start.lerp(end, t)
        base_idx = len(bm_verts)
        for s in range(segs):
            a = 2.0 * math.pi * s / segs
            bm_verts.append((p.x + math.cos(a) * radius, p.y - 0.004, p.z + math.sin(a) * radius))
        for s in range(segs):
            a = 2.0 * math.pi * s / segs
            bm_verts.append((p.x + math.cos(a) * radius * 0.65, p.y - 0.011, p.z + math.sin(a) * radius * 0.65))
        for s in range(segs):
            sn = (s + 1) % segs
            bm_faces.append((base_idx + s, base_idx + sn, base_idx + segs + sn, base_idx + segs + s))
        bm_faces.append(tuple(base_idx + segs + s for s in range(segs)))
    me = bpy.data.meshes.new(name)
    me.from_pydata(bm_verts, [], bm_faces)
    me.update()
    for poly in me.polygons:
        poly.use_smooth = True
    obj = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat)
    obj.parent = parent
    return obj


def build_scene(args: argparse.Namespace) -> None:
    clear_scene()
    scene = bpy.context.scene
    active_dev = configure_cycles_device(scene, args.device)
    scene.cycles.samples = args.samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.025 if active_dev != "CPU" else 0.04
    scene.cycles.use_denoising = True
    scene.cycles.denoiser = "OPENIMAGEDENOISE"
    scene.cycles.denoising_input_passes = "RGB_ALBEDO_NORMAL"
    if hasattr(scene.cycles, "denoising_use_gpu"):
        scene.cycles.denoising_use_gpu = False
    scene.cycles.max_bounces = 6
    scene.cycles.diffuse_bounces = 3
    scene.cycles.glossy_bounces = 3
    scene.cycles.transmission_bounces = 4
    scene.cycles.volume_bounces = 0
    scene.cycles.volume_step_rate = 3.0 if active_dev != "CPU" else 5.0
    scene.cycles.volume_max_steps = 64
    scene.cycles.transparent_max_bounces = 4
    scene.cycles.sample_clamp_indirect = 6.0
    scene.render.use_persistent_data = True

    scene.render.resolution_x = args.width
    scene.render.resolution_y = args.height
    scene.render.resolution_percentage = 100
    scene.render.fps = args.fps
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"

    # AgX Filmic cinema color grading (Fern moody twilight interior — deep contrast, crisp readable paper!)
    scene.view_settings.view_transform = "AgX"
    try:
        scene.view_settings.look = "AgX - Medium High Contrast"
    except Exception:
        scene.view_settings.look = "None"
    scene.view_settings.exposure = -1.15

    # Low ambient world so shadowed steel bulkheads stay moody teal-slate without crushing black!
    world = bpy.data.worlds.new("CabinWorld")
    scene.world = world
    world.use_nodes = True
    wnt = world.node_tree
    bg = wnt.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (0.025, 0.044, 0.068, 1.0)
        bg.inputs["Strength"].default_value = 0.14

    # Cabin Root Empty (receives gentle Yellow Sea swell roll!)
    cabin = bpy.data.objects.new("CabinRoot", None)
    bpy.context.collection.objects.link(cabin)

    tex_dir = Path(args.tex_dir)
    mat_steel = make_pbr_mat("HullSteel", (0.055, 0.088, 0.125), roughness=0.52, metallic=0.45, noise_scale=16.0, bump_strength=0.14, color_var=0.22)
    mat_steel_dark = make_pbr_mat("SteelRib", (0.032, 0.052, 0.078), roughness=0.46, metallic=0.58, noise_scale=22.0, bump_strength=0.11, color_var=0.16)
    mat_floor = make_pbr_mat("OakFloor", (0.085, 0.050, 0.028), roughness=0.48, metallic=0.0, noise_scale=10.0, bump_strength=0.16, color_var=0.24, scale_vec=(1.2, 8.0, 1.0))
    mat_oak = make_pbr_mat("DeskOak", (0.095, 0.052, 0.024), roughness=0.33, metallic=0.0, noise_scale=10.0, bump_strength=0.14, color_var=0.22, coat=0.35, scale_vec=(1.4, 14.0, 1.0))
    mat_brass = make_pbr_mat("AgedBrass", (0.64, 0.44, 0.16), roughness=0.26, metallic=0.94, noise_scale=28.0, bump_strength=0.05, color_var=0.14)
    mat_chrome = make_pbr_mat("SurgicalChrome", (0.76, 0.80, 0.84), roughness=0.16, metallic=0.97, noise_scale=30.0, bump_strength=0.02, color_var=0.05)
    mat_amber_glass = make_pbr_mat("AmberVial", (0.56, 0.24, 0.04), roughness=0.06, metallic=0.0, bump_strength=0.0, transmission=0.92, ior=1.52)
    mat_clear_glass = make_pbr_mat("ClearGlass", (0.88, 0.93, 0.96), roughness=0.05, metallic=0.0, bump_strength=0.0, transmission=0.94, ior=1.50)
    mat_cloth_grey = make_pbr_mat("BookClothGrey", (0.14, 0.16, 0.18), roughness=0.88, metallic=0.0, noise_scale=95.0, bump_strength=0.18, color_var=0.14)
    mat_cloth_navy = make_pbr_mat("BookClothNavy", (0.07, 0.09, 0.13), roughness=0.86, metallic=0.0, noise_scale=95.0, bump_strength=0.16, color_var=0.14)
    mat_paper_edge = make_pbr_mat("PaperBlock", (0.72, 0.66, 0.54), roughness=0.88, metallic=0.0, noise_scale=60.0, bump_strength=0.10, color_var=0.09, scale_vec=(1.0, 1.0, 30.0))
    mat_crimson = make_pbr_mat("CrimsonSilk", (0.46, 0.05, 0.045), roughness=0.62, metallic=0.0, noise_scale=40.0, bump_strength=0.06)
    mat_olive = make_pbr_mat("WoolOlive", (0.085, 0.11, 0.075), roughness=0.94, metallic=0.0, noise_scale=52.0, bump_strength=0.20)
    mat_pillow = make_pbr_mat("CottonCream", (0.58, 0.55, 0.49), roughness=0.90, metallic=0.0, noise_scale=55.0, bump_strength=0.12)
    mat_cork = make_pbr_mat("Cork", (0.36, 0.23, 0.12), roughness=0.90, metallic=0.0, noise_scale=70.0, bump_strength=0.24)
    mat_bulb = make_emission_mat("TungstenBulb", (1.0, 0.78, 0.42), 18.0)
    # Overcast moody Yellow Sea twilight sky gradient through porthole (no flat white nuke!)
    mat_fog_sky = bpy.data.materials.new("FogPorthole")
    mat_fog_sky.use_nodes = True
    fnt = mat_fog_sky.node_tree
    fnt.nodes.clear()
    fout = fnt.nodes.new("ShaderNodeOutputMaterial")
    fem = fnt.nodes.new("ShaderNodeEmission")
    ftc = fnt.nodes.new("ShaderNodeTexCoord")
    fsep = fnt.nodes.new("ShaderNodeSeparateXYZ")
    framp = fnt.nodes.new("ShaderNodeValToRGB")
    framp.color_ramp.elements[0].position = 0.25
    framp.color_ramp.elements[0].color = (0.08, 0.14, 0.21, 1.0)  # Dark autumn sea horizon
    framp.color_ramp.elements[1].position = 0.78
    framp.color_ramp.elements[1].color = (0.42, 0.58, 0.74, 1.0)  # Overcast steel fog sky
    fnt.links.new(ftc.outputs["Generated"], fsep.inputs["Vector"])
    fnt.links.new(fsep.outputs["Y"], framp.inputs["Fac"])
    fnt.links.new(framp.outputs["Color"], fem.inputs["Color"])
    fem.inputs["Strength"].default_value = 2.6
    fnt.links.new(fem.outputs["Emission"], fout.inputs["Surface"])
    mat_page_l = make_image_mat("PageLeft", tex_dir / "textbook_left.png")
    mat_page_r = make_image_mat("PageRight", tex_dir / "textbook_right.png")
    mat_clock = make_image_mat("ShipClock", tex_dir / "clock_face.png", roughness=0.35, bump_strength=0.0)

    # ---- ROOM SHELL (W=4.2, D=3.8, H=2.55) ----
    add_box("Floor", (4.2, 4.0, 0.08), (0.0, 0.0, -0.04), mat_floor, cabin)
    add_box("Ceiling", (4.2, 4.0, 0.08), (0.0, 0.0, 2.59), mat_steel_dark, cabin)
    # Back wall with opening for porthole at (-0.42, 1.90, 1.48)
    add_box("BackWall", (4.2, 0.12, 2.55), (0.0, 1.94, 1.275), mat_steel, cabin)
    add_box("LeftWall", (0.12, 4.0, 2.55), (-2.12, 0.0, 1.275), mat_steel, cabin)
    add_box("RightWall", (0.12, 4.0, 2.55), (2.12, 0.0, 1.275), mat_steel, cabin)
    add_box("FrontWall", (4.2, 0.12, 2.55), (0.0, -2.02, 1.275), mat_steel, cabin)
    # Baseboards
    add_box("BaseBack", (4.2, 0.05, 0.14), (0.0, 1.86, 0.07), mat_steel_dark, cabin, bevel=0.008)
    # Vertical structural hull ribs + rivet strips
    for rx in (-1.65, -0.95, 0.15, 0.95, 1.65):
        add_box(f"Rib_{rx:.2f}", (0.085, 0.09, 2.55), (rx, 1.84, 1.275), mat_steel_dark, cabin, bevel=0.01)
        build_rivet_strip(f"Rivets_{rx:.2f}", Vector((rx + 0.065, 1.88, 0.25)), Vector((rx + 0.065, 1.88, 2.38)), 14, 0.011, mat_steel_dark, cabin)
    # Horizontal hull seam & rivets
    add_box("BackSeam", (4.1, 0.035, 0.05), (0.0, 1.865, 1.05), mat_steel_dark, cabin, bevel=0.006)
    build_rivet_strip("HorizRivets", Vector((-1.95, 1.88, 1.05)), Vector((1.95, 1.88, 1.05)), 28, 0.010, mat_steel_dark, cabin)
    # Overhead steel pipes/conduits for shipboard authenticity
    for pz, py in ((2.38, 1.56), (2.28, 1.68)):
        add_cyl(f"Pipe_{pz:.2f}", 0.028, 4.1, (0.0, py, pz), mat_steel_dark, cabin, rot=(0, math.pi / 2, 0), verts=16)

    # ---- BOLTED BRASS PORTHOLE (cool autumn sea fog glowing outside!) ----
    ph_x, ph_y, ph_z = -0.35, 1.875, 1.48
    bpy.ops.mesh.primitive_torus_add(
        major_radius=0.30, minor_radius=0.052, major_segments=40, minor_segments=16,
        location=(ph_x, ph_y - 0.03, ph_z), rotation=(math.pi / 2, 0, 0),
    )
    ph_ring = bpy.context.active_object
    ph_ring.name = "PortholeBrassRing"
    bpy.ops.object.shade_smooth()
    ph_ring.data.materials.append(mat_brass)
    ph_ring.parent = cabin
    # 12 brass bolts around porthole flange
    for bi in range(12):
        ang = 2.0 * math.pi * bi / 12.0
        add_cyl(
            f"Bolt_{bi}", 0.014, 0.03,
            (ph_x + math.cos(ang) * 0.315, ph_y - 0.072, ph_z + math.sin(ang) * 0.315),
            mat_brass, cabin, rot=(math.pi / 2, 0, 0), verts=6,
        )
    # Emissive sea-fog disc inside porthole!
    add_cyl("PortholeFogGlass", 0.275, 0.02, (ph_x, ph_y - 0.015, ph_z), mat_fog_sky, cabin, rot=(math.pi / 2, 0, 0), verts=36)

    # ---- FRAMED SHIP CLOCK beside porthole ----
    cl_x, cl_y, cl_z = 0.56, 1.855, 1.50
    bpy.ops.mesh.primitive_torus_add(
        major_radius=0.145, minor_radius=0.022, major_segments=32, minor_segments=12,
        location=(cl_x, cl_y - 0.01, cl_z), rotation=(math.pi / 2, 0, 0),
    )
    clk_ring = bpy.context.active_object
    bpy.ops.object.shade_smooth()
    clk_ring.data.materials.append(mat_brass)
    clk_ring.parent = cabin
    # Round UV disc flush inside brass clock bezel (zero square corners!)
    bpy.ops.mesh.primitive_circle_add(
        vertices=48, radius=0.144, fill_type="NGON",
        location=(cl_x, cl_y - 0.008, cl_z), rotation=(math.pi / 2, 0, 0),
    )
    clk_face = bpy.context.active_object
    clk_face.name = "ClockFace"
    me_clk = clk_face.data
    uv_layer = me_clk.uv_layers.new(name="UVMap")
    for poly in me_clk.polygons:
        for li in poly.loop_indices:
            co = me_clk.vertices[me_clk.loops[li].vertex_index].co
            uv_layer.data[li].uv = (co.x / 0.288 + 0.5, co.y / 0.288 + 0.5)
    clk_face.data.materials.append(mat_clock)
    clk_face.parent = cabin
    # Hour & minute hands
    add_box("ClkHour", (0.012, 0.006, 0.075), (cl_x - 0.02, cl_y - 0.018, cl_z + 0.022), mat_steel_dark, cabin, rot=(0, math.radians(-38), 0))
    add_box("ClkMin", (0.009, 0.006, 0.105), (cl_x + 0.032, cl_y - 0.022, cl_z + 0.025), mat_steel_dark, cabin, rot=(0, math.radians(56), 0))

    # ---- STEEL CABIN DOOR (left bulkhead) ----
    add_box("DoorFrame", (0.10, 0.92, 2.08), (-2.04, 0.65, 1.04), mat_steel_dark, cabin, bevel=0.012)
    add_box("DoorLatchPlate", (0.03, 0.09, 0.22), (-1.98, 0.30, 1.00), mat_brass, cabin, bevel=0.006)
    add_cyl("DoorBolt", 0.018, 0.14, (-1.96, 0.34, 1.04), mat_brass, cabin, rot=(math.pi / 2, 0, 0), verts=14)

    # ---- NAVAL BUNK (background right, soft DOF bokeh!) ----
    add_box("BunkFrame", (0.85, 1.92, 0.10), (1.62, 0.92, 0.56), mat_steel_dark, cabin, bevel=0.01)
    add_box("BunkMattress", (0.78, 1.84, 0.14), (1.62, 0.92, 0.68), mat_olive, cabin, bevel=0.03)
    pillow = add_box("BunkPillow", (0.56, 0.36, 0.115), (1.62, 1.62, 0.78), mat_pillow, cabin, bevel=0.045)
    sub_p = pillow.modifiers.new("Subsurf", "SUBSURF")
    sub_p.levels = 2
    sub_p.render_levels = 2
    bpy.ops.object.shade_smooth()

    # ---- HERO OAK WRITING DESK (exact top surface at z = 0.760) ----
    desk_y = 1.25
    add_box("DeskTop", (1.48, 0.76, 0.048), (0.0, desk_y, 0.736), mat_oak, cabin, bevel=0.010)
    add_box("DeskApron", (1.34, 0.64, 0.115), (0.0, desk_y, 0.655), mat_oak, cabin, bevel=0.006)
    for lx in (-0.64, 0.64):
        for ly in (desk_y - 0.28, desk_y + 0.28):
            add_box(f"Leg_{lx:.2f}_{ly:.2f}", (0.068, 0.068, 0.68), (lx, ly, 0.37), mat_oak, cabin, bevel=0.006)
            add_cyl(f"Ferrule_{lx:.2f}_{ly:.2f}", 0.038, 0.065, (lx, ly, 0.0325), mat_brass, cabin, verts=16)
    # Drawer face + brass cup pull
    add_box("DrawerFront", (0.48, 0.025, 0.088), (0.0, desk_y - 0.33, 0.655), mat_oak, cabin, bevel=0.005)
    add_box("DrawerPull", (0.11, 0.028, 0.030), (0.0, desk_y - 0.35, 0.655), mat_brass, cabin, bevel=0.008)

    # ---- HERO OPEN GREY HARDCOVER TEXTBOOK ("Taylor's Principles", resting z = 0.760) ----
    bk_x, bk_y, bk_z = -0.06, desk_y - 0.05, 0.760
    bk_rot_z = math.radians(-8.0)
    book_grp = bpy.data.objects.new("HeroBook", None)
    bpy.context.collection.objects.link(book_grp)
    book_grp.location = (bk_x, bk_y, bk_z)
    book_grp.rotation_euler = (0.0, 0.0, bk_rot_z)
    book_grp.parent = cabin

    # Grey cloth cover boards + spine
    add_box("BookCoverL", (0.235, 0.315, 0.012), (-0.122, 0.0, 0.006), mat_cloth_grey, book_grp, bevel=0.002)
    add_box("BookCoverR", (0.235, 0.315, 0.012), (0.122, 0.0, 0.006), mat_cloth_grey, book_grp, bevel=0.002)
    add_cyl("BookSpine", 0.014, 0.315, (0.0, 0.0, 0.008), mat_cloth_grey, book_grp, rot=(math.pi / 2, 0, 0), verts=16)
    # Thick paper blocks
    add_box("PageBlockL", (0.215, 0.296, 0.028), (-0.112, 0.0, 0.026), mat_paper_edge, book_grp, rot=(0, math.radians(-2.2), 0), bevel=0.003)
    add_box("PageBlockR", (0.215, 0.296, 0.028), (0.112, 0.0, 0.026), mat_paper_edge, book_grp, rot=(0, math.radians(2.2), 0), bevel=0.003)
    # Printed UV open pages (Plate 42 Heart + text!)
    add_uv_plane("PageL_Art", 0.214, 0.294, (-0.112, 0.0, 0.0415), mat_page_l, book_grp, rot=(0, math.radians(-2.2), 0))
    add_uv_plane("PageR_Art", 0.214, 0.294, (0.112, 0.0, 0.0415), mat_page_r, book_grp, rot=(0, math.radians(2.2), 0))
    # Crimson silk bookmark ribbon resting flat along gutter
    add_box("Ribbon", (0.011, 0.135, 0.0025), (0.008, -0.105, 0.0428), mat_crimson, book_grp, rot=(0.0, 0.0, math.radians(6.0)))

    # Second stacked closed grey reference book on left edge (covers + spine + cream page block!)
    cb_grp = bpy.data.objects.new("ClosedBook2", None)
    bpy.context.collection.objects.link(cb_grp)
    cb_grp.location = (-0.49, desk_y + 0.08, 0.760)
    cb_grp.rotation_euler = (0.0, 0.0, math.radians(14.0))
    cb_grp.parent = cabin
    add_box("CB2Bot", (0.22, 0.29, 0.008), (0.0, 0.0, 0.004), mat_cloth_navy, cb_grp, bevel=0.002)
    add_box("CB2Pages", (0.205, 0.274, 0.042), (0.008, 0.0, 0.029), mat_paper_edge, cb_grp, bevel=0.002)
    add_box("CB2Top", (0.22, 0.29, 0.008), (0.0, 0.0, 0.054), mat_cloth_navy, cb_grp, bevel=0.002)
    add_box("CB2Spine", (0.012, 0.29, 0.058), (-0.106, 0.0, 0.029), mat_cloth_navy, cb_grp, bevel=0.003)
    for gy in (-0.085, 0.085):
        add_box(f"CB2GoldBand_{gy:.2f}", (0.014, 0.010, 0.059), (-0.107, gy, 0.029), mat_brass, cb_grp)

    # ---- ARTICULATED BRASS BANKER LAMP (HERO WARM PRACTICAL, right side of desk!) ----
    lamp_piv = bpy.data.objects.new("LampPivot", None)
    bpy.context.collection.objects.link(lamp_piv)
    lamp_piv.location = (0.39, desk_y + 0.10, 0.760)
    lamp_piv.parent = cabin
    add_cyl("LampBase", 0.095, 0.022, (0.0, 0.0, 0.011), mat_brass, lamp_piv, verts=32)
    add_cyl("LampStem", 0.013, 0.34, (0.0, 0.0, 0.18), mat_brass, lamp_piv, verts=20)
    # Vector-aligned arm connecting stem top seamlessly to shade top cap
    p_start = Vector((0.0, 0.0, 0.345))
    p_end = Vector((-0.17, -0.062, 0.415))
    arm_vec = p_end - p_start
    arm_mid = (p_start + p_end) * 0.5
    arm_rot = arm_vec.to_track_quat("Z", "Y").to_euler()
    add_cyl("LampArm", 0.010, arm_vec.length, arm_mid, mat_brass, lamp_piv, rot=arm_rot, verts=16)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.018, location=p_start)
    joint = bpy.context.active_object
    joint.name = "LampJoint"
    bpy.ops.object.shade_smooth()
    joint.data.materials.append(mat_brass)
    joint.parent = lamp_piv
    # Hollow conical brass shade pointed onto open textbook (open bottom!)
    bpy.ops.mesh.primitive_cone_add(
        vertices=40, radius1=0.118, radius2=0.036, depth=0.105,
        end_fill_type="NOTHING",
        location=(-0.19, -0.07, 0.365), rotation=(math.radians(10), math.radians(24), 0),
    )
    shade = bpy.context.active_object
    shade.name = "LampShade"
    bpy.ops.object.shade_smooth()
    sol = shade.modifiers.new("Solidify", "SOLIDIFY")
    sol.thickness = 0.004
    shade.data.materials.append(mat_brass)
    shade.parent = lamp_piv
    # Brass socket cap sealing top of hollow cone
    add_cyl("LampCap", 0.038, 0.022, p_end, mat_brass, lamp_piv, rot=(math.radians(10), math.radians(24), 0), verts=24)
    # Glowing filament bulb tucked inside hollow shade (shadow-free so light spills cleanly!)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.028, location=(-0.19, -0.07, 0.340))
    bulb = bpy.context.active_object
    bulb.name = "LampBulb"
    bulb.visible_shadow = False
    bulb.data.materials.append(mat_bulb)
    bulb.parent = lamp_piv
    # Subtle warm bulb fill inside shade so inner brass rim gleams realistically
    bulb_pt = bpy.data.lights.new("BulbGlow", type="POINT")
    bulb_pt.energy = 3.2
    bulb_pt.color = (1.0, 0.78, 0.45)
    bulb_pt.shadow_soft_size = 0.025
    bulb_pt_obj = bpy.data.objects.new("BulbGlow", bulb_pt)
    bpy.context.collection.objects.link(bulb_pt_obj)
    bulb_pt_obj.location = (-0.19, -0.07, 0.335)
    bulb_pt_obj.parent = lamp_piv

    # ---- CHROME MEDICAL TRAY + AMBER PENICILLIN VIAL + SYRINGE + FOUNTAIN PEN ----
    tr_x, tr_y = 0.34, desk_y - 0.16
    add_box("MedTray", (0.24, 0.15, 0.010), (tr_x, tr_y, 0.765), mat_chrome, cabin, rot=(0, 0, math.radians(-12)), bevel=0.004)
    # Amber penicillin vial with cork stopper
    add_cyl("AmberVialBody", 0.024, 0.078, (tr_x + 0.045, tr_y + 0.02, 0.809), mat_amber_glass, cabin, verts=28)
    add_cyl("AmberVialNeck", 0.013, 0.020, (tr_x + 0.045, tr_y + 0.02, 0.858), mat_amber_glass, cabin, verts=20)
    add_cyl("AmberVialCork", 0.012, 0.016, (tr_x + 0.045, tr_y + 0.02, 0.874), mat_cork, cabin, verts=16)
    # Vintage glass syringe assembled in local group so barrel & plunger are strictly coaxial!
    syr_grp = bpy.data.objects.new("SyringeGroup", None)
    bpy.context.collection.objects.link(syr_grp)
    syr_grp.location = (tr_x - 0.038, tr_y - 0.01, 0.779)
    syr_grp.rotation_euler = (0.0, 0.0, math.radians(24.0))
    syr_grp.parent = cabin
    add_cyl("SyringeBarrel", 0.0095, 0.105, (0.0, 0.0, 0.0), mat_clear_glass, syr_grp, rot=(math.pi / 2, 0, 0), verts=20)
    add_cyl("SyringeCollar", 0.013, 0.005, (0.0, -0.053, 0.0), mat_chrome, syr_grp, rot=(math.pi / 2, 0, 0), verts=20)
    add_cyl("SyringePlunger", 0.0038, 0.072, (0.0, -0.068, 0.0), mat_chrome, syr_grp, rot=(math.pi / 2, 0, 0), verts=14)
    add_cyl("SyringeThumb", 0.010, 0.004, (0.0, -0.104, 0.0), mat_chrome, syr_grp, rot=(math.pi / 2, 0, 0), verts=18)
    add_cyl("SyringeTip", 0.0028, 0.018, (0.0, 0.061, 0.0), mat_chrome, syr_grp, rot=(math.pi / 2, 0, 0), verts=12)
    # Folded white gauze pad
    add_box("GauzePad", (0.065, 0.065, 0.014), (tr_x + 0.045, tr_y - 0.04, 0.777), mat_pillow, cabin, rot=(0, 0, math.radians(8)), bevel=0.004)
    # Brass fountain pen beside textbook
    add_cyl("FountainPen", 0.006, 0.14, (0.14, desk_y - 0.24, 0.766), mat_brass, cabin, rot=(math.pi / 2, 0, math.radians(58)), verts=14)

    # ---- LIGHTING: 3-POINT FERN CONTRAST (Moody Tungsten Pool vs Cool Porthole Sea Fog!) ----
    # 1. Warm desk banker spotlight (key — dialed carefully so white paper + Plate 42 read razor-crisp!)
    spot_data = bpy.data.lights.new("DeskSpot", type="SPOT")
    spot_data.energy = 24.0
    spot_data.color = (1.0, 0.76, 0.44)
    spot_data.spot_size = math.radians(78.0)
    spot_data.spot_blend = 0.62
    spot_data.shadow_soft_size = 0.045
    spot_obj = bpy.data.objects.new("DeskSpot", spot_data)
    bpy.context.collection.objects.link(spot_obj)
    spot_obj.location = (-0.19, -0.07, 0.302)
    spot_obj.rotation_euler = (math.radians(8.0), math.radians(24.0), 0.0)
    spot_obj.parent = lamp_piv

    # 2. Cool misty porthole area rim light (aimed INTO cabin -Y and slightly right +X onto desk!)
    port_data = bpy.data.lights.new("PortholeArea", type="AREA")
    port_data.energy = 42.0
    port_data.color = (0.56, 0.76, 0.94)
    port_data.size = 0.54
    port_obj = bpy.data.objects.new("PortholeArea", port_data)
    bpy.context.collection.objects.link(port_obj)
    port_obj.location = (ph_x, ph_y - 0.14, ph_z)
    port_obj.rotation_euler = (math.radians(-78.0), 0.0, math.radians(16.0))
    port_obj.parent = cabin

    # 3. Very subtle cool ceiling bounce fill (holds hull detail in dark corners without washing shadows!)
    fill_data = bpy.data.lights.new("CeilingFill", type="AREA")
    fill_data.energy = 8.0
    fill_data.color = (0.64, 0.76, 0.90)
    fill_data.size = 2.6
    fill_obj = bpy.data.objects.new("CeilingFill", fill_data)
    bpy.context.collection.objects.link(fill_obj)
    fill_obj.location = (-0.15, 0.45, 2.38)
    fill_obj.rotation_euler = (0.0, 0.0, 0.0)
    fill_obj.parent = cabin

    # Subtle bounded volumetric haze cube inside cabin (real golden tungsten beam cone!)
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.4, 1.3))
    vol_box = bpy.context.active_object
    vol_box.name = "CabinHazeVolume"
    vol_box.scale = (3.8, 3.3, 2.3)
    bpy.ops.object.transform_apply(scale=True)
    vol_mat = bpy.data.materials.new("DustHaze")
    vol_mat.use_nodes = True
    vnt = vol_mat.node_tree
    vnt.nodes.clear()
    vout = vnt.nodes.new("ShaderNodeOutputMaterial")
    pv = vnt.nodes.new("ShaderNodeVolumePrincipled")
    pv.inputs["Color"].default_value = (0.85, 0.87, 0.90, 1.0)
    pv.inputs["Density"].default_value = 0.015
    pv.inputs["Anisotropy"].default_value = 0.68
    vnt.links.new(pv.outputs["Volume"], vout.inputs["Volume"])
    vol_box.data.materials.append(vol_mat)
    vol_box.parent = cabin

    # ---- CAMERA: Smooth 38mm Steadicam dolly-in + gentle arc + f/2.8 shallow DOF ----
    cam_data = bpy.data.cameras.new("MainCam")
    cam_data.lens = 38.0
    cam_data.sensor_width = 36.0
    cam_data.dof.use_dof = True
    cam_data.dof.aperture_fstop = 2.8
    cam_obj = bpy.data.objects.new("MainCam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    target = bpy.data.objects.new("CamTarget", None)
    bpy.context.collection.objects.link(target)
    target.parent = cabin
    cam_data.dof.focus_object = target

    track = cam_obj.constraints.new("TRACK_TO")
    track.target = target
    track.track_axis = "TRACK_NEGATIVE_Z"
    track.up_axis = "UP_Y"

    # Keyframe smooth deterministic animation across 1..total_frames
    scene.frame_start = 1
    scene.frame_end = args.total_frames
    for f in range(1, args.total_frames + 1):
        t = (f - 1) / max(1, args.total_frames - 1)
        # Smooth cinema ease (cubic blend — zero robotic linear stop-start!)
        e = t * t * (3.0 - 2.0 * t)
        # Ocean swell gentle cabin roll (±1.05°)
        roll = math.radians(1.05 * math.sin(2.0 * math.pi * t * 1.15))
        pitch = math.radians(0.35 * math.cos(2.0 * math.pi * t * 0.90))
        cabin.rotation_euler = (pitch, roll, 0.0)
        cabin.keyframe_insert(data_path="rotation_euler", frame=f)

        # Gentle lamp shade sway lagging ocean roll slightly
        lamp_piv.rotation_euler = (0.0, math.radians(-1.2 * math.sin(2.0 * math.pi * t * 1.15 - 0.5)), 0.0)
        lamp_piv.keyframe_insert(data_path="rotation_euler", frame=f)

        # Camera glides steadily forward & slightly rightward from wide cabin establish -> open Plate 42!
        cam_x = -0.92 + 0.82 * e
        cam_y = -0.95 + 1.48 * e
        cam_z = 1.48 - 0.18 * e
        cam_obj.location = (cam_x, cam_y, cam_z)
        cam_obj.keyframe_insert(data_path="location", frame=f)

        # Focus glides smoothly from porthole/clock/desk overview -> exact open heart Plate 42 + amber vial!
        target.location = (-0.05 + 0.13 * e, desk_y - 0.02, 1.16 - 0.34 * e)
        target.keyframe_insert(data_path="location", frame=f)

    # Set linear/smooth interpolation
    for obj in (cabin, lamp_piv, cam_obj, target):
        if obj.animation_data and obj.animation_data.action:
            for fc in obj.animation_data.action.fcurves:
                for kp in fc.keyframe_points:
                    kp.interpolation = "LINEAR"


def main() -> None:
    args = parse_args()
    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    build_scene(args)

    scene = bpy.context.scene
    if args.preview_only:
        mid_f = (args.total_frames + 1) // 2
        scene.frame_set(mid_f)
        scene.render.filepath = str(out_dir / f"preview_f{mid_f:04d}.png")
        bpy.ops.render.render(write_still=True)
        print(f"PREVIEW DONE -> {scene.render.filepath}")
        return

    for f in range(args.start_frame, args.end_frame + 1):
        out_path = out_dir / f"frame_{f:04d}.png"
        if args.skip_existing and out_path.is_file() and out_path.stat().st_size > 10_000:
            if (f - args.start_frame) % 10 == 0 or f == args.end_frame:
                print(f"Skipped existing frame {f}/{args.end_frame}", flush=True)
            continue
        scene.frame_set(f)
        scene.render.filepath = str(out_path)
        bpy.ops.render.render(write_still=True)
        if (f - args.start_frame) % 5 == 0 or f == args.end_frame:
            print(f"Rendered frame {f}/{args.end_frame}", flush=True)


if __name__ == "__main__":
    main()

"""Build the review corner. Run with Blender --background --python this_file."""
import argparse
import json
import math
from pathlib import Path
import sys

import bpy
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

ROOT = Path(__file__).resolve().parent
PUBLIC = ROOT / 'public'
PUBLIC.mkdir(exist_ok=True)
ASSETS = ROOT / 'source-assets'
parser = argparse.ArgumentParser()
parser.add_argument('--mode', choices=['draft', 'render', 'bake'], default='draft')
parser.add_argument('--ambience', choices=['day', 'night'], default='day')
parser.add_argument('--rebake', action='append', help='Rebake named atlases; repeat or separate names with commas')
args = parser.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else [])
night = args.ambience == 'night'
output_stem = 'office-corner-night' if night else 'office-corner'

bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 32 if args.mode == 'render' else 24
scene.cycles.use_denoising = True
scene.cycles.use_auto_tile = False
scene.cycles.max_bounces = 6
scene.cycles.diffuse_bounces = 3
scene.render.resolution_x = 3840
scene.render.resolution_y = 2160
scene.render.resolution_percentage = 100 if args.mode == 'render' else 25
scene.render.image_settings.file_format = 'PNG'
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
scene.view_settings.exposure = 0.25
scene.render.film_transparent = False
world = bpy.data.worlds.new('Office daylight')
scene.world = world
world.use_nodes = True
environment = world.node_tree.nodes.new('ShaderNodeTexEnvironment')
environment.image = bpy.data.images.load(str(ASSETS / 'poly_haven_studio_1k.hdr'))
world.node_tree.links.new(environment.outputs['Color'], world.node_tree.nodes['Background'].inputs['Color'])
world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.22


def material(name, color, roughness=0.6, metallic=0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = (*color, 1)
    shader.inputs['Roughness'].default_value = roughness
    shader.inputs['Metallic'].default_value = metallic
    return mat


def surface(name, stem, scale, normal_strength):
    mat = material(name, (0.7, 0.65, 0.55))
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    shader = nodes.get('Principled BSDF')
    coords = nodes.new('ShaderNodeTexCoord')
    mapping = nodes.new('ShaderNodeVectorMath')
    mapping.operation = 'SCALE'
    mapping.inputs[3].default_value = scale
    links.new(coords.outputs['UV'], mapping.inputs[0])
    for suffix, socket in [('diff', 'Base Color'), ('rough', 'Roughness'), ('nor_gl', None)]:
        tex = nodes.new('ShaderNodeTexImage')
        tex.image = bpy.data.images.load(str(ASSETS / f'{stem}_{suffix}_2k.jpg'), check_existing=True)
        links.new(mapping.outputs[0], tex.inputs['Vector'])
        if suffix != 'diff':
            tex.image.colorspace_settings.name = 'Non-Color'
        if socket:
            links.new(tex.outputs['Color'], shader.inputs[socket])
        else:
            normal = nodes.new('ShaderNodeNormalMap')
            normal.inputs['Strength'].default_value = normal_strength
            links.new(tex.outputs['Color'], normal.inputs['Color'])
            links.new(normal.outputs['Normal'], shader.inputs['Normal'])
    return mat


def box(name, location, size, mat, bevel=0.012):
    bpy.ops.mesh.primitive_cube_add(size=1, location=location)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(mat)
    if bevel:
        mod = obj.modifiers.new('Soft manufactured edges', 'BEVEL')
        mod.width = bevel
        mod.segments = 3
        obj.modifiers.new('Weighted corner normals', 'WEIGHTED_NORMAL')
    return obj


def text(name, body, location, size, mat, rotation=(math.pi / 2, 0, 0)):
    curve = bpy.data.curves.new(name, 'FONT')
    curve.body = body
    curve.size = size
    curve.extrude = 0.0003
    obj = bpy.data.objects.new(name, curve)
    scene.collection.objects.link(obj)
    obj.location = location
    obj.rotation_euler = rotation
    obj.data.materials.append(mat)
    return obj


def fitted_text(name, body, location, size, mat, width):
    """Fit catalog titles inside their existing physical label boundaries."""
    obj = text(name, body, location, size, mat)
    bpy.context.view_layer.update()
    if obj.dimensions.x > width:
        obj.data.size *= width / obj.dimensions.x
    return obj


def window_wall(mat):
    ys = [-2.2, -1.55, 1.65, 2.60]
    zs = [0, 0.9, 2.7, 4.8]
    vertices = [(-3.12, y, z) for y in ys for z in zs]
    faces = []
    for row in range(3):
        for column in range(3):
            if row == 1 and column == 1:
                continue
            a = row * 4 + column
            faces.append((a, a + 4, a + 5, a + 1))
    mesh = bpy.data.meshes.new('Continuous plaster around window')
    mesh.from_pydata(vertices, [], faces)
    mesh.materials.append(mat)
    obj = bpy.data.objects.new('Left continuous plaster wall', mesh)
    scene.collection.objects.link(obj)
    uv = mesh.uv_layers.new(name='UVMap')
    for polygon in mesh.polygons:
        for loop in polygon.loop_indices:
            vertex = mesh.vertices[mesh.loops[loop].vertex_index].co
            uv.data[loop].uv = ((vertex.y + 2.2) / 4.80, vertex.z / 4.8)
    return obj


def area(name, position, target, energy, size, color):
    data = bpy.data.lights.new(name, 'AREA')
    data.energy = energy
    data.shape = 'DISK'
    data.size = size
    data.color = color
    obj = bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    obj.location = position
    obj.rotation_euler = (Vector(target) - obj.location).to_track_quat('-Z', 'Y').to_euler()


plaster = surface('Poly Haven painted plaster', 'painted_plaster_wall', 1.8, 0.12)
plaster_shader = plaster.node_tree.nodes.get('Principled BSDF')
plaster_color = plaster_shader.inputs['Base Color'].links[0].from_socket
paint = plaster.node_tree.nodes.new('ShaderNodeMixRGB')
paint.inputs[0].default_value = 0.16
paint.inputs[1].default_value = (0.72, 0.70, 0.65, 1)
plaster.node_tree.links.new(plaster_color, paint.inputs[2])
plaster.node_tree.links.new(paint.outputs[0], plaster_shader.inputs['Base Color'])
floor = surface('Poly Haven oak floor', 'wood_floor', 3.4, 0.32)
ivory = material('Warm painted trim', (0.72, 0.70, 0.64))
charcoal = material('Graphite powder coat', (0.025, 0.033, 0.031), 0.4, 0.35)
paper = material('Warm archival paper', (0.82, 0.79, 0.70), 0.8)
ink = material('Graphite ink', (0.025, 0.035, 0.03), 0.8)
brass = material('Satin brass', (0.36, 0.23, 0.09), 0.34, 0.8)
book_green = material('Forest linen book', (0.035, 0.09, 0.067), 0.9)
wood = material('Desk smoked oak', (0.16, 0.095, 0.048), 0.44)

# The window remains a true opening so the sunlight and shadows share one cause.
box('Oak floor', (0, 0, -0.06), (6.8, 8, 0.12), floor, 0)
box('Back plaster wall', (0, 2.6, 2.4), (6.8, 0.18, 4.8), plaster, 0)
window_wall(plaster)
for y in [-1.52, 0.05, 1.63]:
    box('Window upright', (-3.12, y, 1.79), (0.10, 0.055, 1.85), charcoal)
for z in [0.89, 2.70]:
    box('Window cross rail', (-3.12, 0.055, z), (0.10, 3.2, 0.065), charcoal)
box('Deep window sill', (-3.05, 0.05, 0.86), (0.38, 3.32, 0.065), ivory)
box('Back skirting', (0, 2.47, 0.065), (6.6, 0.045, 0.13), ivory)
box('Left skirting', (-3.08, 0, 0.065), (0.045, 5, 0.13), ivory)
frosted = material('Diffuse view through window', (0.8, 0.86, 0.91), 0.9)
frosted_shader = frosted.node_tree.nodes.get('Principled BSDF')
frosted_shader.inputs['Emission Color'].default_value = (0.8, 0.86, 0.91, 1)
frosted_shader.inputs['Emission Strength'].default_value = 1.5
window = box('Frosted daylight window', (-3.24, 0.05, 1.80), (0.015, 3.12, 1.77), frosted, 0)
window.visible_shadow = False
window.visible_diffuse = False

veneer = surface('Oak veneer furniture', 'oak_veneer_01', 0.85, 0.16)
nickel = material('Brushed nickel pulls', (0.48, 0.50, 0.47), 0.30, 0.88)
projects = [
    ('karhutla-pulse', 'Karhutla', 'KARHUTLA', 'LINGKUNGAN / NLP', -1.90, (0.39, 0.14, 0.075)),
    ('salifort-motors', 'Salifort', 'SALIFORT', 'PEOPLE ANALYTICS', -0.88, (0.055, 0.17, 0.11)),
    ('rupiah-index', 'Rupiah', 'RUPIAH', 'MATA UANG / PASAR', 0.14, (0.07, 0.13, 0.26))
]
catalog = json.loads((ROOT.parent / 'content/office-drawers.json').read_text(encoding='utf-8'))
category_by_lead = {drawer['slug']: drawer['title'] for drawer in catalog['drawers']}
if set(category_by_lead) != {project[0] for project in projects}:
    raise ValueError('Office categories must match the three existing physical cabinet leads')
category_titles = {}
for slug, title in category_by_lead.items():
    if not isinstance(title, str) or len(title.split(' & ')) != 2:
        raise ValueError(f'Category {slug} must have two title parts separated by " & "')
    first, second = title.upper().split(' & ')
    category_titles[slug] = (first, '& ' + second)
archive_front = material('Aubergine archive front', (.046,.019,.041), .76)
archive_label = material('Champagne archive label', (.79,.60,.38), .8)
for slug, tag, label, topic, x, color in projects:
    category_title = category_by_lead[slug]
    first_line, second_line = category_titles[slug]
    accent = material(f'{tag} file cloth', color, 0.8)
    case_parts = []
    for side in [-1, 1]:
        case_parts.append(box(f'{tag} side', (x + side * 0.325, 1.98, 0.64), (0.026, 0.52, 1.16), veneer, 0.007))
    case_parts.append(box(f'{tag} top', (x, 1.98, 1.24), (0.69, 0.55, 0.038), veneer, 0.010))
    case_parts.append(box(f'{tag} bottom', (x, 1.98, 0.075), (0.66, 0.51, 0.035), veneer, 0.006))
    case_parts.append(box(f'{tag} back', (x, 2.23, 0.65), (0.63, 0.018, 1.14), veneer, 0.003))
    case_parts.append(box(f'{tag} header', (x, 1.713, 1.121), (0.63, 0.026, 0.22), veneer, 0.004))
    case_parts.append(box(f'{tag} plinth', (x, 1.713, 0.11), (0.63, 0.026, 0.055), veneer, 0.004))
    case_parts.append(fitted_text(f'{tag} name', first_line, (x - 0.24, 1.694, 1.145), 0.045, ink, 0.48))
    case_parts.append(fitted_text(f'{tag} topic', second_line, (x - 0.24, 1.694, 1.085), 0.035, ink, 0.48))
    for leg_x in [-0.26, 0.26]:
        for leg_y in [1.79, 2.17]:
            case_parts.append(box(f'{tag} foot', (x + leg_x, leg_y, 0.035), (0.038, 0.038, 0.07), charcoal, 0.006))
    for z in [0.13, 0.35, 0.57, 0.79, 1.01]:
        case_parts.append(box(f'{tag} runner', (x, 1.99, z), (0.62, 0.46, 0.017), veneer, 0.003))
    for row, z in enumerate([0.24, 0.46, 0.68, 0.90]):
        parts = [box(f'{tag} drawer face {row}', (x, 1.69, z), (0.625, 0.032, 0.214), (archive_front if tag=='Salifort' else accent) if row == 2 else veneer, 0.006)]
        parts.append(box(f'{tag} pull {row}', (x, 1.658, z + 0.01), (0.14, 0.045, 0.028), nickel, 0.013))
        if row == 2:
            parts.append(box(f'{tag} label plate', (x,1.668,.724), (.50,.004,.0625), archive_label if tag=='Salifort' else paper, .002))
            parts.append(fitted_text(f'{tag} label title', category_title, (x-.23,1.664,.713), .029, ink, .46))
            parts.append(box(f'{tag} linen tab', (x + 0.205, 1.645, z + 0.099), (0.16, 0.028, 0.046), archive_front if tag=='Salifort' else accent, 0.004))
            parts.extend([
                box(f'{tag} tray floor', (x, 1.91, z - 0.083), (0.58, 0.43, 0.016), veneer, 0.003),
                box(f'{tag} tray left', (x - 0.284, 1.91, z), (0.016, 0.43, 0.17), veneer, 0.003),
                box(f'{tag} tray right', (x + 0.284, 1.91, z), (0.016, 0.43, 0.17), veneer, 0.003),
                box(f'{tag} tray rear', (x, 2.12, z), (0.58, 0.016, 0.17), veneer, 0.003),
                box(f'{tag} dossier', (x, 1.89, z - 0.068), (0.43, 0.30, 0.008), accent, 0.004),
                box(f'{tag} research page', (x, 1.88, z - 0.061), (0.39, 0.27, 0.003), paper, 0.002),
                text(f'{tag} file title', label, (x - 0.16, 1.84, z - 0.058), 0.034, ink, (0, 0, 0))
            ])
            for part in parts:
                if any(word in part.name for word in ('dossier', 'research page', 'file title')):
                    part['file_group'] = f'File{tag}'
                part['drawer_group'] = f'Drawer{tag}'
        else:
            case_parts.extend(parts)
    for part in case_parts:
        part['case_group'] = f'Cabinet{tag}'

    box('Archive print frame', (x, 2.42, 1.94), (0.57, 0.035, 0.68), charcoal, 0.006)
    box('Archive print mount', (x, 2.397, 1.94), (0.54, 0.009, 0.65), paper, 0)
    fitted_text('Print category first line', first_line, (x - 0.23, 2.387, 2.13), 0.058, ink, .46)
    fitted_text('Print category second line', second_line, (x - 0.23, 2.387, 2.045), 0.058, ink, .46)
    box('Archive category signature', (x, 2.381, 1.995), (.46, .008, .009), accent, 0)
    # Original index-folder motif: one outlined folder and two neutral index lines.
    # It describes navigation, never a research finding or a membership count.
    box('Archive index folder tab', (x - .08, 2.381, 1.913), (.12, .008, .028), accent, .003)
    box('Archive index folder outline', (x, 2.381, 1.82), (.32, .008, .18), accent, .004)
    box('Archive index folder inset', (x, 2.375, 1.82), (.298, .003, .158), paper, .002)
    for z, width in [(1.85, .20), (1.80, .14)]:
        box('Archive index rule', (x - .10 + width / 2, 2.371, z), (width, .003, .005), accent, 0)
    fitted_text('Print category instruction', 'BUKA LACI · PILIH MAP', (x - .23, 2.377, 1.65), .020, ink, .46)

# Shared cap unifies the three individually serviceable cabinet modules.
box('Continuous oak cabinet crown', (-0.72, 1.965, 1.276), (3.13, 0.61, 0.075), veneer, 0.018)
text('Wall brand', 'THE ARICH', (0.58, 2.39, 1.86), 0.13, ink)
text('Wall brand second line', 'RESEARCH', (0.58, 2.39, 1.67), 0.13, ink)
text('Wall note', 'Riset, analisis data, dan dashboard.', (0.59, 2.39, 1.50), 0.033, ink)

# A small work surface gives the cabinet a believable human scale.
box('Worktop', (1.89, 1.1, 0.77), (1.45, 0.76, 0.055), wood)
for x in [1.27, 2.51]:
    for y in [0.82, 1.38]:
        box('Desk leg', (x, y, 0.38), (0.035, 0.035, 0.76), charcoal, 0.006)
box('Linen notebook cover', (1.55, 0.98, 0.814), (0.25, 0.32, 0.027), book_green, 0.005)
box('Notebook paper edge', (1.55, 0.98, 0.816), (0.235, 0.30, 0.017), paper, 0.002)
box('Notebook upper cover', (1.55, 0.98, 0.829), (0.25, 0.32, 0.004), book_green, 0.003)
box('Monitor base', (2.1, 1.29, 0.811), (0.29, 0.20, 0.02), charcoal)
box('Monitor stem', (2.1, 1.33, 0.96), (0.035, 0.04, 0.30), charcoal)
box('Monitor chassis', (2.1, 1.34, 1.17), (0.57, 0.035, 0.35), charcoal)
box('Monitor screen', (2.1, 1.318, 1.17), (0.54, 0.006, 0.32), material('Unlit dark monitor', (0.017, 0.025, 0.025), 0.25), 0.005)
box('Keyboard', (2.10, 0.94, 0.81), (0.38, 0.12, 0.018), charcoal, 0.006)
for row in range(4):
    for col in range(13):
        box('Keyboard key', (1.927 + col * 0.027, 0.90 + row * 0.027, 0.823), (0.021, 0.020, 0.006), ivory, 0.002)
lamp_path = ASSETS / 'desk-lamp/desk_lamp_arm_01_1k.gltf'
if lamp_path.exists():
    bpy.ops.import_scene.gltf(filepath=str(lamp_path))
    lamp_objects = list(bpy.context.selected_objects)
    lamp_root = bpy.data.objects.new('Poly Haven desk lamp', None)
    scene.collection.objects.link(lamp_root)
    for obj in lamp_objects:
        if obj.parent is None:
            obj.parent = lamp_root
        obj.animation_data_clear()
    lamp_root.location = (1.32, 1.33, 0.80)
    lamp_root.rotation_euler.z = math.radians(-35)
area('Window soft light', (-3.8, -0.2, 2.7), (-0.5, 1.5, 0.6), 480, 3.0, (1.0, 0.93, 0.80))
area('Room bounce', (2.0, -1.8, 2.8), (0, 1.4, 1.0), 95, 3.0, (0.83, 0.90, 1.0))
sun_data = bpy.data.lights.new('Morning sun', 'SUN')
sun_data.energy = 1.4
sun_data.angle = math.radians(3)
sun = bpy.data.objects.new('Morning sun', sun_data)
scene.collection.objects.link(sun)
sun.rotation_euler = Vector((1.0, 0.65, -0.65)).to_track_quat('-Z', 'Y').to_euler()

if night:
    world.node_tree.nodes['Background'].inputs['Strength'].default_value = .012
    frosted_shader.inputs['Base Color'].default_value = (.012, .024, .055, 1)
    frosted_shader.inputs['Emission Color'].default_value = (.012, .024, .055, 1)
    frosted_shader.inputs['Emission Strength'].default_value = .25
    sun_data.energy = 0
    bpy.data.lights['Window soft light'].energy = 12
    bpy.data.lights['Window soft light'].color = (.35, .48, 1.0)
    bpy.data.lights['Room bounce'].energy = 65
    bpy.data.lights['Room bounce'].color = (.65, .72, 1.0)
    area('Desk lamp warm pool', (1.5, 1.10, 1.55), (1.85, .94, .78), 95, .55, (1.0, .60, .29))
    area('Evening reflected lamp', (1.45, .5, 2.2), (-.5, 2.25, 1.2), 55, 2.4, (1.0, .70, .43))

camera_data = bpy.data.cameras.new('Office review camera')
camera = bpy.data.objects.new('Office review camera', camera_data)
scene.collection.objects.link(camera)
camera.location = (2.15, -4.85, 1.57)
target = Vector((-0.45, 1.88, 1.15))
camera.rotation_euler = (target - camera.location).to_track_quat('-Z', 'Y').to_euler()
camera_data.lens = 42
scene.camera = camera
portrait_data = bpy.data.cameras.new('Office portrait camera')
portrait = bpy.data.objects.new('Office portrait camera', portrait_data)
scene.collection.objects.link(portrait)
portrait.location = (1.20, -5.45, 1.18)
portrait_target = Vector((-0.70, 1.91, 1.05))
portrait.rotation_euler = (portrait_target - portrait.location).to_track_quat('-Z', 'Y').to_euler()
portrait_data.lens = 58
metadata = {'camera': list(camera.location), 'target': list(target), 'lensMm': camera_data.lens, 'sensorWidthMm': camera_data.sensor_width, 'resolution': [3840, 2160], 'portraitCamera': {'location': list(portrait.location), 'target': list(portrait_target), 'lensMm': portrait_data.lens}, 'cabinetCount': 3, 'version': 8, 'projects': [{'slug': p[0], 'body': f'Cabinet{p[1]}', 'drawer': f'Drawer{p[1]}', 'cabinetX': p[4]} for p in projects]}
def camera_quad(camera_obj, points):
    out = [world_to_camera_view(scene, camera_obj, Vector(point)) for point in points]
    return [[round(p.x, 7), round(1-p.y, 7)] for p in out]
bpy.context.view_layer.update()
regions = {}
for slug, tag, label, topic, x, color in projects:
    regions[slug] = {
        'drawer': camera_quad(camera, [(x-.3125,1.674,.573),(x+.3125,1.674,.573),(x+.3125,1.674,.787),(x-.3125,1.674,.787)]),
        'print': camera_quad(camera, [(x-.265,2.392,2.265),(x+.265,2.392,2.265),(x+.265,2.392,1.615),(x-.265,2.392,1.615)])
    }
object_points = {
    'monitor': [(1.83,1.314,1.33),(2.37,1.314,1.33),(2.37,1.314,1.01),(1.83,1.314,1.01)],
    'methods': [(1.425,1.14,.833),(1.675,1.14,.833),(1.675,.82,.833),(1.425,.82,.833)]
}
room_objects = {key: {'region': camera_quad(camera, points), 'world': [[x,z,-y] for x,y,z in points]} for key,points in object_points.items()}
if not night:
    (PUBLIC / 'room-objects.json').write_text(json.dumps(room_objects, indent=2))
    (PUBLIC / 'room-regions.json').write_text(json.dumps(regions, indent=2))
    (PUBLIC / 'scene.json').write_text(json.dumps(metadata, indent=2))
bpy.context.preferences.filepaths.save_version = 0
scene.render.resolution_percentage = 100
scene.cycles.samples = 32
if args.mode != 'bake':
    bpy.ops.wm.save_as_mainfile(filepath=str(ROOT / (output_stem + '.blend')))

if args.mode != 'bake':
    if args.mode == 'draft':
        scene.render.resolution_percentage = 25
    scene.render.filepath = str(PUBLIC / (output_stem + ('-4k.png' if args.mode == 'render' else '-draft.png')))
    bpy.ops.render.render(write_still=True)
else:
    exec(compile((ROOT / 'bake_corner.py').read_text(), str(ROOT / 'bake_corner.py'), 'exec'))

"""Bake static office groups while preserving three independently moving drawers."""
import bmesh

def group_name(obj):
    if obj.get('file_group'):
        return obj['file_group']
    if obj.get('drawer_group'):
        return obj['drawer_group']
    if obj.get('case_group'):
        return obj['case_group']
    name = obj.name
    if name == 'Oak floor':
        return 'Floor'
    if name.startswith(('Archive', 'Print', 'Distribution', 'Wall brand', 'Wall note')):
        return 'Prints'
    if name.startswith(('Back plaster', 'Left continuous', 'Window', 'Deep window', 'Back skirting', 'Left skirting', 'Frosted')):
        return 'Room'
    return 'Workstation'

groups = {}
for obj in list(scene.objects):
    if obj.type in {'MESH', 'FONT'}:
        groups.setdefault(group_name(obj), []).append(obj)

objects = {}
for name, members in groups.items():
    bpy.ops.object.select_all(action='DESELECT')
    for obj in members:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = members[0]
    bpy.ops.object.convert(target='MESH')
    if len(members) > 1:
        bpy.ops.object.join()
    obj = bpy.context.object
    obj.name = name
    if name == 'Prints':
        # Keep the legacy group transform even when category text moves.
        # Changing an origin leaves all world-space frame geometry untouched.
        scene.cursor.location = (projects[0][4] - .23, 2.387, 2.16)
        bpy.ops.object.origin_set(type='ORIGIN_CURSOR', center='MEDIAN')
    objects[name] = obj
    if name.startswith(('Drawer', 'File')):
        continue
    if name == 'Floor':
        mesh = bmesh.new()
        mesh.from_mesh(obj.data)
        bmesh.ops.delete(mesh, geom=[face for face in mesh.faces if face.normal.z < 0.9], context='FACES')
        mesh.to_mesh(obj.data)
        mesh.free()
    original_uv_name = obj.data.uv_layers.active.name if obj.data.uv_layers.active else 'UVMap'
    for slot in obj.material_slots:
        if not slot.material:
            continue
        slot.material = slot.material.copy()
        nodes, links = slot.material.node_tree.nodes, slot.material.node_tree.links
        source_uv = nodes.new('ShaderNodeUVMap')
        source_uv.uv_map = original_uv_name
        for node in list(nodes):
            if node.type == 'TEX_IMAGE' and not node.inputs['Vector'].is_linked:
                links.new(source_uv.outputs['UV'], node.inputs['Vector'])
            if node.type == 'TEX_COORD':
                for link in list(node.outputs['UV'].links):
                    links.new(source_uv.outputs['UV'], link.to_socket)
            if node.type == 'NORMAL_MAP':
                node.uv_map = original_uv_name
    obj.data.uv_layers.new(name='Lightmap')
    obj.data.uv_layers.active_index = len(obj.data.uv_layers) - 1
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(80), island_margin=0.018)
    bpy.ops.object.mode_set(mode='OBJECT')

drawers = [obj for name,obj in objects.items() if name.startswith(('Drawer', 'File'))]
for drawer in drawers:
    drawer.hide_render = True
atlases = {}
rebake_groups = {name.strip() for group in (args.rebake or []) for name in group.split(',') if name.strip()}
static_groups = {name for name in objects if not name.startswith(('Drawer', 'File'))}
if rebake_groups - static_groups:
    raise ValueError(f'Unknown rebake groups: {sorted(rebake_groups - static_groups)}')
scene.cycles.max_bounces = 4
scene.cycles.diffuse_bounces = 2
scene.render.bake.margin = 24
scene.render.bake.margin_type = 'EXTEND'
for name, obj in objects.items():
    if name.startswith(('Drawer', 'File')):
        continue
    resolution = 4096 if name == 'Floor' else 2048
    path = ROOT / f'{name.lower()}-lightmap{"-night" if night else ""}.png'
    if args.rebake is not None and name not in rebake_groups:
        if not path.is_file():
            raise FileNotFoundError(f'Cannot reuse missing atlas: {path}')
        atlases[name] = bpy.data.images.load(str(path))
        continue
    scene.cycles.samples = 12 if name == 'Floor' else 20
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    image = bpy.data.images.new(f'{name} light', width=resolution, height=resolution, float_buffer=True)
    for mat in obj.data.materials:
        node = mat.node_tree.nodes.new('ShaderNodeTexImage')
        node.image = image
        mat.node_tree.nodes.active = node
    print('BAKE_START', name, resolution, flush=True)
    bpy.ops.object.bake(type='COMBINED', uv_layer='Lightmap')
    image.save_render(str(path), scene=scene)
    bpy.data.images.remove(image)
    atlases[name] = bpy.data.images.load(str(path))
    print('BAKE_DONE', name, flush=True)

for drawer in drawers:
    drawer.hide_render = False
for name,image in atlases.items():
    obj = objects[name]
    mat = bpy.data.materials.new(f'{name} baked {"night" if night else "daylight"}')
    mat.use_nodes = True
    nodes,links = mat.node_tree.nodes,mat.node_tree.links
    nodes.clear()
    output = nodes.new('ShaderNodeOutputMaterial')
    emission = nodes.new('ShaderNodeEmission')
    tex = nodes.new('ShaderNodeTexImage')
    tex.image = image
    uv = nodes.new('ShaderNodeUVMap')
    uv.uv_map = 'Lightmap'
    links.new(uv.outputs['UV'],tex.inputs['Vector'])
    links.new(tex.outputs['Color'],emission.inputs['Color'])
    links.new(emission.outputs[0],output.inputs['Surface'])
    obj.data.materials.clear()
    obj.data.materials.append(mat)
    for poly in obj.data.polygons:
        poly.material_index = 0

bpy.ops.object.select_all(action='DESELECT')
for obj in objects.values():
    obj.select_set(True)
camera.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(PUBLIC / (output_stem + '.glb')),export_format='GLB',use_selection=True,export_animations=False,export_cameras=True,export_image_format='JPEG',export_jpeg_quality=98)
(PUBLIC/('atlas-night-manifest.json' if night else 'atlas-manifest.json')).write_text(json.dumps({name:{'width':image.size[0],'height':image.size[1]} for name,image in atlases.items()},indent=2))
print('OFFICE_EXPORT_COMPLETE',flush=True)

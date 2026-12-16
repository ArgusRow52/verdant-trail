import bpy, math, pathlib
from mathutils import Vector
root=pathlib.Path(__file__).parent
out=root/'sprites'
out.mkdir(exist_ok=True)
for name,folder,pattern in [('gengar','gengar-pokemon','gengar.fbx'),('mimikyu','mimikyu','Texturized.fbx'),('pikachu','pikachu','PikachuM.FBX'),('sylveon','sylveon','Sylveon.FBX')]:
 try:
  bpy.ops.wm.read_factory_settings(use_empty=True)
  path=next((root/'models'/folder).rglob(pattern))
  bpy.ops.wm.fbx_import(filepath=str(path))
  meshes=[o for o in bpy.context.scene.objects if o.type=='MESH' and len(o.data.vertices)>0]
  print(name,[(o.name,len(o.data.vertices)) for o in meshes],flush=True)
  textures=list((root/'models'/folder).rglob('*.png'))
  for im in bpy.data.images:
   if im.packed_file: continue
   basename=pathlib.PureWindowsPath(im.filepath).name
   match=next((t for t in textures if t.name.lower()==basename.lower() and 'images_shiny' not in str(t)),None)
   if match:
    im.filepath=str(match)
    im.reload()
  for m in bpy.data.materials:
   if not m.use_nodes: continue
   for n in m.node_tree.nodes:
    if n.type=='BSDF_PRINCIPLED':
     n.inputs['Roughness'].default_value=.9
  bpy.context.view_layer.update()
  points=[o.matrix_world@Vector(c) for o in meshes for c in o.bound_box]
  lo=Vector(tuple(min(v[i] for v in points) for i in range(3)))
  hi=Vector(tuple(max(v[i] for v in points) for i in range(3)))
  center=(lo+hi)/2; size=max(hi-lo)
  scene=bpy.context.scene
  scene.render.engine='CYCLES';scene.cycles.samples=12
  scene.render.resolution_x=128;scene.render.resolution_y=128;scene.render.resolution_percentage=100
  scene.render.film_transparent=True
  scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA'
  scene.world=bpy.data.worlds.new('World');scene.world.use_nodes=True
  scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.55,.55,.55,1)
  scene.world.node_tree.nodes['Background'].inputs[1].default_value=.55
  scene.view_settings.view_transform='Standard'
  for loc,power in [((-.8,-1.4,2),18),((1,1,1),9)]:
   bpy.ops.object.light_add(type='AREA',location=center+Vector(loc)*size)
   l=bpy.context.object;l.data.energy=power*size*size;l.data.shape='DISK';l.data.size=size*2
   l.rotation_euler=(center-l.location).to_track_quat('-Z','Y').to_euler()
  bpy.ops.object.camera_add();cam=bpy.context.object;scene.camera=cam
  cam.data.type='ORTHO';cam.data.ortho_scale=size*1.45;cam.data.clip_end=max(1000,size*20)
  for view,loc in [('front',(1,-3,1.15)),('back',(-1,3,1.15))]:
   cam.location=center+Vector(loc)*size
   cam.rotation_euler=(center-cam.location).to_track_quat('-Z','Y').to_euler()
   scene.render.filepath=str(out/(name+'-'+view+'.png'))
   bpy.ops.render.render(write_still=True)
 except Exception as e: print('ERROR',name,repr(e),flush=True)



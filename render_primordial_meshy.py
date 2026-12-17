
import bpy, math, pathlib, os, zipfile, shutil
from mathutils import Vector
root=pathlib.Path.cwd()
tmp=pathlib.Path(os.environ['TEMP'])/'verdant-mimikyu-meshy'
tmp.mkdir(exist_ok=True)
stem='Meshy_AI_Primordial_Eclipse_Mimikyu_20261217_texture'
def source(i):
 d=tmp/str(i);d.mkdir(exist_ok=True)
 suffix='' if i==0 else f' ({i})'
 with zipfile.ZipFile(pathlib.Path.home()/'Downloads'/f'{stem}{suffix}.zip') as z:
  for member in z.infolist():
   name=pathlib.PurePosixPath(member.filename).name
   if member.is_dir() or '\\' in name or ':' in name or not name.startswith(stem) or pathlib.Path(name).suffix not in {'.fbx','.png'}:continue
   with z.open(member) as a,(d/name).open('wb') as b:shutil.copyfileobj(a,b)
 return d
def imported(i):
 d=source(i)
 bpy.ops.wm.read_factory_settings(use_empty=True)
 bpy.ops.wm.fbx_import(filepath=str(d/f'{stem}.fbx'))
 meshes=[o for o in bpy.context.scene.objects if o.type=='MESH' and len(o.data.vertices)]
 if not meshes:raise RuntimeError('No imported mesh')
 print('FORM',i,'ADDONS',[(o.type,o.name) for o in bpy.context.scene.objects],'VERTS',sum(len(o.data.vertices) for o in meshes),flush=True)
 materials=set(m for o in meshes for m in o.data.materials if m)
 for m in materials:
  m.use_nodes=True
  t=m.node_tree
  p=next((n for n in t.nodes if n.type=='BSDF_PRINCIPLED'),None)
  if not p:continue
  for socket,suffix in [('Base Color',''),('Metallic','_metallic'),('Roughness','_roughness'),('Normal','_normal')]:
   im=bpy.data.images.load(str(d/f'{stem}{suffix}.png'),check_existing=True)
   if suffix:im.colorspace_settings.name='Non-Color'
   n=t.nodes.new('ShaderNodeTexImage');n.image=im;n.label=socket
   if socket=='Normal':
    normal=t.nodes.new('ShaderNodeNormalMap');normal.inputs['Strength'].default_value=.65
    t.links.new(n.outputs['Color'],normal.inputs['Color']);t.links.new(normal.outputs['Normal'],p.inputs[socket])
   else:t.links.new(n.outputs['Color'],p.inputs[socket])
 bpy.context.view_layer.update()
 points=[o.matrix_world@Vector(c) for o in meshes for c in o.bound_box]
 lo=Vector(tuple(min(v[i] for v in points) for i in range(3)));hi=Vector(tuple(max(v[i] for v in points) for i in range(3)))
 return meshes,lo,hi
def light_camera(lo,hi,px):
 center=(lo+hi)*.5
 size=max(hi-lo)
 scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=4
 scene.cycles.use_denoising=True;scene.render.threads_mode='FIXED';scene.render.threads=4
 scene.render.resolution_x=px;scene.render.resolution_y=px;scene.render.resolution_percentage=100
 scene.render.film_transparent=True;scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA'
 scene.world=bpy.data.worlds.new('Soft ambient');scene.world.use_nodes=True
 bg=scene.world.node_tree.nodes.get('Background');bg.inputs[0].default_value=(.40,.43,.49,1);bg.inputs[1].default_value=.65
 scene.view_settings.view_transform='Standard'
 for loc,power,color in [((-.8,-1.3,2),34,(1,.85,.69)),((1,.8,1.5),26,(.55,.70,1)),((.2,.1,2.6),22,(1,.94,.85)),((-.9,1,1.2),16,(1,.65,.43))]:
  bpy.ops.object.light_add(type='AREA',location=center+Vector(loc)*size)
  l=bpy.context.object;l.data.energy=power*size*size;l.data.color=color;l.data.shape='DISK';l.data.size=size*2
  l.rotation_euler=(center-l.location).to_track_quat('-Z','Y').to_euler()
 bpy.ops.object.camera_add();cam=bpy.context.object;scene.camera=cam
 cam.data.type='ORTHO';cam.data.ortho_scale=size*1.39;cam.data.clip_end=max(1000,size*20)
 return scene,cam,center,size
def turn(cam,center,size,angle):
 ang=math.radians(angle)
 cam.location=center+Vector((math.sin(ang)*3,-math.cos(ang)*3,1))*size
 cam.rotation_euler=(center-cam.location).to_track_quat('-Z','Y').to_euler()

import numpy as np
from mathutils import Matrix
import sys

clips={'idle':4,'cast':4,'dash':4,'hurt':3,'charge':4,'pounce':4,'sweep':4}
def rig_meshes(meshes,lo,hi):
 center=(lo+hi)/2
 h=hi.z-lo.z; width=hi.x-lo.x
 arm=bpy.data.armatures.new('Primordial silhouette rig')
 rig=bpy.data.objects.new('Primordial • Root / Cloak / Hood / Tendrils',arm)
 bpy.context.collection.objects.link(rig)
 bpy.ops.object.select_all(action='DESELECT')
 rig.select_set(True);bpy.context.view_layer.objects.active=rig
 x,y,z=center.x,center.y,lo.z
 bpy.ops.object.mode_set(mode='EDIT')
 bones={}
 for name,a,b,parent in [
  ('Root',(x,y,z),(x,y,z+.13*h),None),
  ('Cloak',(x,y,z+.12*h),(x,y,z+.49*h),'Root'),
  ('Hood',(x,y,z+.48*h),(x,y,z+.86*h),'Cloak'),
  ('Tendril.L',(x+.15*width,y,z+.27*h),(x+.42*width,y,z+.46*h),'Cloak'),
  ('Tendril.R',(x-.15*width,y,z+.27*h),(x-.42*width,y,z+.46*h),'Cloak')]:
  b0=arm.edit_bones.new(name);b0.head=a;b0.tail=b
  if parent:b0.parent=bones[parent]
  bones[name]=b0
 bpy.ops.object.mode_set(mode='OBJECT')
 rig.show_in_front=True
 for o in meshes:
  o.data.transform(o.matrix_world);o.matrix_world=Matrix.Identity(4);o.parent=rig
  m=o.modifiers.new('Primordial cloak rig','ARMATURE');m.object=rig;m.use_deform_preserve_volume=True
  groups={b.name:o.vertex_groups.new(name=b.name) for b in arm.bones}
  n=len(o.data.vertices);coords=np.empty(n*3,dtype=np.float32)
  o.data.vertices.foreach_get('co',coords);coords=coords.reshape((-1,3))
  z0=(coords[:,2]-z)/max(h,1e-6)
  x0=(coords[:,0]-x)/max(width*.5,1e-6)
  hood=np.clip((z0-.40)/.31,0,1)
  hood=hood*hood*(3-2*hood)
  edge=np.clip((np.abs(x0)-.38)/.53,0,1)*np.clip(z0/.21,0,1)*(1-hood)*.82
  cloak=np.clip(z0/.30,0,1)*(1-hood-edge)
  columns=[np.maximum(0,1-hood-cloak-edge),cloak,hood,edge*(x0>=0),edge*(x0<0)]
  for name,col in zip(('Root','Cloak','Hood','Tendril.L','Tendril.R'),columns):
   bins=np.round(col*100).astype(np.int8)
   for weight in np.unique(bins):
    if weight:groups[name].add(np.flatnonzero(bins==weight).tolist(),float(weight)/100,'REPLACE')
 return rig

def pose(rig,kind,u,h):
 pulse=math.sin(math.pi*u);wave=math.sin(math.tau*u)
 bias={'idle':0,'cast':-.20,'charge':-.24,'dash':.24,'pounce':.32,'sweep':.20,'hurt':-.19}[kind]
 rig.pose.bones['Root'].location=(0,0,0)
 rig.pose.bones['Root'].scale=(1,1,1)
 rig.pose.bones['Cloak'].rotation_mode='XYZ'
 rig.pose.bones['Cloak'].rotation_euler=(bias*pulse,.045*wave if kind=='idle' else .06*wave,.13*pulse if kind=='sweep' else .026*wave)
 rig.pose.bones['Hood'].rotation_mode='XYZ'
 rig.pose.bones['Hood'].rotation_euler=(.045*wave-bias*.63*pulse,.06*wave,.025*wave)
 for j,name in enumerate(('Tendril.L','Tendril.R')):
  b=rig.pose.bones[name];b.rotation_mode='XYZ'
  b.rotation_euler=(.09*wave*(1-2*j),(.08*wave+.16*pulse*(kind!='idle'))*(1-2*j),.06*wave)
 bpy.context.view_layer.update()

def save_actions(rig,h):
 scene=bpy.context.scene;scene.render.fps=24;scene.frame_start=1;scene.frame_end=25
 rig.animation_data_create()
 for kind in clips:
  action=bpy.data.actions.new(kind.title());action.use_fake_user=True;rig.animation_data.action=action
  for k in range(9):
   frame=1+k*3
   pose(rig,kind,k/8,h)
   for b in rig.pose.bones:
    b.keyframe_insert(data_path='rotation_euler',frame=frame,group=b.name)
  rig.animation_data.action=None
 rig.animation_data.action=bpy.data.actions['Idle'];scene.frame_set(1)

def export_forms(indices):
 out=root/'sprites'/'primordial-meshy';out.mkdir(exist_ok=True)
 for i in indices:
  meshes,lo,hi=imported(i)
  rig=rig_meshes(meshes,lo,hi);size=max(hi-lo)
  scene,cam,center,size=light_camera(lo,hi,160)
  scene.render.image_settings.compression=35
  save_actions(rig,hi.z-lo.z)
  turn(cam,center,size,10)
  bpy.ops.file.pack_all()
  bpy.ops.wm.save_as_mainfile(filepath=str(root/'blender'/f'primordial-meshy-stage-{i}.blend'),compress=True)
  rig.animation_data.action=None
  for view,angle in [('front',10),('back',190)]:
   turn(cam,center,size,angle)
   for kind,n in clips.items():
    for k in range(n):
     pose(rig,kind,k/(n if kind=='idle' else n-1),hi.z-lo.z)
     scene.render.filepath=str(out/f'{i}-{view}-{kind}-{k}.png')
     bpy.ops.render.render(write_still=True)
   print('SPRITES READY',i,view,flush=True)
  print('FORM COMPLETE',i,flush=True)
if __name__=='__main__':
 args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
 export_forms([int(a) for a in args] if args else range(3))

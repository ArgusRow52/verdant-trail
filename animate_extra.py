import bpy, math, pathlib
from mathutils import Vector,Quaternion
root=pathlib.Path(__file__).parent
out=root/'sprites';out.mkdir(exist_ok=True)
for name,folder,pattern in [('gengar','gengar-pokemon','gengar.fbx'),('mimikyu','mimikyu','Texturized.fbx'),('pikachu','pikachu','PikachuM.FBX'),('sylveon','sylveon','Sylveon.FBX')]:
 try:
  bpy.ops.wm.read_factory_settings(use_empty=True)
  bpy.ops.wm.fbx_import(filepath=str(next((root/'models'/folder).rglob(pattern))))
  meshes=[o for o in bpy.context.scene.objects if o.type=='MESH' and len(o.data.vertices)>0]
  rigs=[o for o in bpy.context.scene.objects if o.type=='ARMATURE']
  for o in bpy.context.scene.objects:
   if o.animation_data: o.animation_data_clear()
  textures=list((root/'models'/folder).rglob('*.png'))
  for im in bpy.data.images:
   if im.packed_file: continue
   match=next((t for t in textures if t.name.lower()==pathlib.PureWindowsPath(im.filepath).name.lower() and 'images_shiny' not in str(t)),None)
   if match: im.filepath=str(match);im.reload()
  for m in bpy.data.materials:
   if not m.node_tree: continue
   for n in list(m.node_tree.nodes):
    if n.type=='BSDF_PRINCIPLED':
     n.inputs['Roughness'].default_value=.95
    if n.type=='TEX_IMAGE' and n.image and not n.image.packed_file and not pathlib.Path(n.image.filepath).exists():
     m.node_tree.nodes.remove(n)
  bpy.context.view_layer.update()
  points=[o.matrix_world@Vector(c) for o in meshes for c in o.bound_box]
  lo=Vector(tuple(min(v[i] for v in points) for i in range(3)));hi=Vector(tuple(max(v[i] for v in points) for i in range(3)))
  center=(lo+hi)/2;size=max(hi-lo)
  originals=[(o,[v.co.copy() for v in o.data.vertices],o.matrix_world.copy()) for o in meshes]
  scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=6
  scene.render.resolution_x=128;scene.render.resolution_y=128;scene.render.resolution_percentage=100
  scene.render.film_transparent=True;scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA'
  scene.world=bpy.data.worlds.new('World');scene.world.use_nodes=True
  scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.55,.55,.55,1)
  scene.world.node_tree.nodes['Background'].inputs[1].default_value=.7
  scene.view_settings.view_transform='Standard'
  for loc,power in [((-.8,-1.4,2),24),((1,1,1),12)]:
   bpy.ops.object.light_add(type='AREA',location=center+Vector(loc)*size)
   l=bpy.context.object;l.data.energy=power*size*size;l.data.shape='DISK';l.data.size=size*2
   l.rotation_euler=(center-l.location).to_track_quat('-Z','Y').to_euler()
  bpy.ops.object.camera_add();cam=bpy.context.object;scene.camera=cam
  cam.data.type='ORTHO';cam.data.ortho_scale=size*1.6;cam.data.clip_end=max(1000,size*20)
  def rot(b,axis,angle):
   local=b.bone.matrix_local.to_quaternion().inverted()@Vector(axis)
   b.rotation_quaternion=b.rotation_quaternion@Quaternion(local,angle)
  def pose(kind,t):
   extra=kind;kind={'charge':'cast','pounce':'dash','sweep':'dash'}.get(kind,kind)
   wave=math.sin(t*math.tau);pulse=math.sin(t*math.pi);charge=math.sin(min(1,t*2)*math.pi/2);release=math.sin(max(0,t-.35)/.65*math.pi)
   if rigs:
    for rig in rigs:
     for b in rig.pose.bones:
      b.rotation_mode='QUATERNION';b.rotation_quaternion=Quaternion();b.location=(0,0,0);b.scale=(1,1,1)
      n=b.name
      if name=='sylveon' and ('FeelerH' in n or 'FeelerB' in n or 'FeelerC' in n) and not n.startswith('End'):
       side=1 if n.startswith('L') else -1
       if 'FeelerC' in n:side=-side
       rot(b,(0,0,1),-side*(.42+.09*wave+(.12*charge if kind=='cast' else 0)))
       rot(b,(0,1,0),.08*wave)
      if n=='Head':rot(b,(1,0,0),(.07*wave if kind=='idle' else -.27*charge+.38*release if kind=='cast' else .25*pulse if kind=='dash' else -.23*pulse))
      if n.startswith(('LEar','REar')) and not n.startswith('End'):rot(b,(0,0,1),(.07*wave+.12*pulse)*(1 if n.startswith('L') else -1))
      if n.startswith('Tail'):rot(b,(0,1,0),.12*wave+(.17*pulse if kind=='cast' else 0))
      if n in ('Spine1','Spine2'):rot(b,(1,0,0),.035*wave if kind=='idle' else -.12*charge+.19*release if kind=='cast' else .17*pulse if kind=='dash' else -.1*pulse)
      if n in ('LArm','RArm','LForeArm','RForeArm'):
       side=1 if n.startswith('L') else -1
       rot(b,(1,0,0),.08*wave if kind=='idle' else -.55*pulse if kind=='cast' and name=='pikachu' else side*.25*wave if kind=='dash' else 0)
      if n in ('LThigh','RThigh','LLeg','RLeg') and kind=='dash':rot(b,(1,0,0),(.32 if n.startswith('L') else -.32)*wave)
      if extra=='charge':
       if n=='Head':rot(b,(1,0,0),-.18*charge+.22*release)
       if n in ('Spine1','Spine2'):rot(b,(1,0,0),-.14*pulse)
       if n.startswith('Tail'):rot(b,(0,1,0),.28*wave)
       if 'Feeler' in n and not n.startswith('End'):rot(b,(0,1,0),.10*wave)
      if extra=='pounce':
       if n in ('LThigh','RThigh','LLeg','RLeg'):rot(b,(1,0,0),-.35*pulse)
       if n in ('Spine1','Spine2','Head'):rot(b,(1,0,0),.17*pulse)
       if n in ('LArm','RArm','LForeArm','RForeArm'):rot(b,(1,0,0),-.30*pulse)
      if extra=='sweep':
       if n in ('Spine1','Spine2','Head'):rot(b,(0,1,0),.24*wave)
       if n.startswith('Tail'):rot(b,(0,1,0),.48*wave)
       if n in ('LArm','LForeArm','RArm','RForeArm'):rot(b,(0,0,1),.5*wave)
   else:
    for o,verts,matrix in originals:
     inv=matrix.inverted()
     for v,orig in zip(o.data.vertices,verts):
      q=matrix@orig;z=(q.z-lo.z)/max(hi.z-lo.z,.0001);x=(q.x-center.x)/size
      if kind=='idle': q.z=lo.z+(q.z-lo.z)*(1+.045*wave);q.x+=size*.025*wave*z*z
      elif kind=='cast':q.z=lo.z+(q.z-lo.z)*(1-.17*charge+.22*release);q.x=center.x+(q.x-center.x)*(1+.14*charge);q.y-=size*.14*release*z
      elif kind=='dash':q.y-=size*.21*pulse*z;q.z=lo.z+(q.z-lo.z)*(1-.16*pulse);q.x+=size*.05*wave*z
      else:q.x+=size*.12*pulse*z;q.z=lo.z+(q.z-lo.z)*(1-.12*pulse)
      if extra=='charge':
       q.z=lo.z+(q.z-lo.z)*(1-.12*pulse);q.x+=size*.04*math.sin(t*math.tau*2)*z
      if extra=='pounce':
       q.y-=size*.12*pulse*z;q.z+=size*.09*pulse*z
      if extra=='sweep':
       angle=.48*wave*z;xx=q.x-center.x;yy=q.y-center.y
       q.x=center.x+xx*math.cos(angle)-yy*math.sin(angle)
       q.y=center.y+xx*math.sin(angle)+yy*math.cos(angle)
      v.co=inv@q
     o.data.update()
   bpy.context.view_layer.update()
  for view,loc in [('front',(1,-3,1.15)),('back',(-1,3,1.15))]:
   cam.location=center+Vector(loc)*size;cam.rotation_euler=(center-cam.location).to_track_quat('-Z','Y').to_euler()
   for kind,count in [('charge',8),('pounce',8),('sweep',8)]:
    for i in range(count):
     u=i/(count-1)
     pose(kind,u)
     scene.render.filepath=str(out/f'{name}-{view}-{kind}-{i}.png')
     bpy.ops.render.render(write_still=True)
  print('COMPLETE',name,flush=True)
 except Exception as e: print('ERROR',name,repr(e),flush=True)

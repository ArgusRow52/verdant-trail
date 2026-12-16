import bpy, pathlib, math
from mathutils import Vector,Matrix
root=pathlib.Path(__file__).parent
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.wm.fbx_import(filepath=str(root/'models/pokeball/source/PokeBall.fbx'))
o=next(o for o in bpy.context.scene.objects if o.type=='MESH')
bpy.context.view_layer.objects.active=o;o.select_set(True)
bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
lo=Vector(tuple(min(v.co[i] for v in o.data.vertices) for i in range(3)));hi=Vector(tuple(max(v.co[i] for v in o.data.vertices) for i in range(3)))
center=(hi+lo)/2;size=max(hi-lo)
for v in o.data.vertices:v.co=(v.co-center)/size*2
mat=bpy.data.materials.new('PokeBall supplied texture');mat.use_nodes=True
nodes=mat.node_tree.nodes;bs=nodes.get('Principled BSDF')
bs.inputs['Roughness'].default_value=.34
tex=nodes.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(str(root/'models/pokeball/textures/PokeBall_A.png'))
mat.node_tree.links.new(tex.outputs['Color'],bs.inputs['Base Color'])
o.data.materials.clear();o.data.materials.append(mat)
for f in o.data.polygons:f.use_smooth=True
scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=20
scene.render.resolution_x=128;scene.render.resolution_y=128;scene.render.resolution_percentage=100
scene.render.film_transparent=True;scene.render.image_settings.color_mode='RGBA'
scene.world=bpy.data.worlds.new('World');scene.world.use_nodes=True;scene.world.node_tree.nodes['Background'].inputs[1].default_value=.65
scene.view_settings.view_transform='Standard'
for loc,power in [((-3,-4,5),125),((3,2,3),80)]:
 bpy.ops.object.light_add(type='AREA',location=loc);l=bpy.context.object;l.data.energy=power;l.data.size=4;l.rotation_euler=(-l.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add();cam=bpy.context.object;scene.camera=cam;cam.data.type='ORTHO';cam.data.ortho_scale=3.4
for i in range(8):
 a=i*math.pi/4;cam.location=(math.sin(a)*5,-math.cos(a)*5,1.2);cam.rotation_euler=(-cam.location).to_track_quat('-Z','Y').to_euler()
 scene.render.filepath=str(root/'sprites'/f'pokeball-view-{i}.png');bpy.ops.render.render(write_still=True)
print('UV layers',len(o.data.uv_layers),'vertices',len(o.data.vertices))
# Split a copy of the supplied mesh at the equator for the opening animation.
import bmesh
parts=[]
for top in (False,True):
 obj=o.copy();obj.data=o.data.copy();scene.collection.objects.link(obj)
 bm=bmesh.new();bm.from_mesh(obj.data)
 bad=[f for f in bm.faces if (f.calc_center_median().z>0)!=top]
 bmesh.ops.delete(bm,geom=bad,context='FACES')
 bm.to_mesh(obj.data);bm.free();parts.append(obj)
o.hide_render=True
cam.location=(0,-5,1.2);cam.rotation_euler=(-cam.location).to_track_quat('-Z','Y').to_euler()
pivot=Vector((0,.85,0))
for i in range(5):
 angle=math.radians(-100*i/4)
 parts[1].matrix_world=Matrix.Translation(pivot)@Matrix.Rotation(angle,4,'X')@Matrix.Translation(-pivot)
 scene.render.filepath=str(root/'sprites'/f'pokeball-open-{i}.png');bpy.ops.render.render(write_still=True)

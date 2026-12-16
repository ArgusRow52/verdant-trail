from pathlib import Path
p=Path(__file__).resolve().parent
s=(p/'animate_models.py').read_text(encoding='utf-8-sig')
i=s.index("  for view,loc in [('front'")
s=s[:i]+'''  pose('idle',0)
  cam.location=center+Vector((1,-3,1.15))*size
  cam.rotation_euler=(center-cam.location).to_track_quat('-Z','Y').to_euler()
  scene.render.filepath='//../sprites/'+name+'-front.png'
  # Pack only readable images; missing source textures are already removed.
  for im in bpy.data.images:
   if im.source=='FILE' and not im.packed_file:
    try: im.pack()
    except Exception as err: print('UNPACKED',im.name,str(err))
  bpy.ops.wm.save_as_mainfile(filepath=str(root/'blender'/f'{name}.blend'),compress=True)
  print('SAVED',name,flush=True)
 except Exception as e: print('ERROR',name,repr(e),flush=True)
'''
# Create a temporary script beside the originals so all paths remain portable.
(p/'blender').mkdir(exist_ok=True)
(p/'_export_blender_temp.py').write_text(s,encoding='utf-8')
s=(p/'render_ball.py').read_text(encoding='utf-8-sig')
i=s.index('for i in range(8):')
s=s[:i]+'''cam.location=(0,-5,1.2)
cam.rotation_euler=(-cam.location).to_track_quat('-Z','Y').to_euler()
scene.render.filepath='//../sprites/pokeball-view-0.png'
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(root/'blender'/'pokeball.blend'),compress=True)
print('SAVED pokeball',flush=True)
'''
(p/'_export_ball_temp.py').write_text(s,encoding='utf-8')
print('Prepared five editable Blender scene exports.')

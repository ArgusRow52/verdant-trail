from pathlib import Path
p=Path(__file__).parent
s=(p/'animate_models.py').read_text(encoding='utf-8-sig')
s=s.replace("scene.cycles.samples=8","scene.cycles.samples=6")
s=s.replace("def pose(kind,t):","def pose(kind,t):\n   extra=kind;kind={'charge':'cast','pounce':'dash','sweep':'dash'}.get(kind,kind)")
s=s.replace("   else:\n    for o,verts,matrix in originals:", """      if extra=='charge':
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
    for o,verts,matrix in originals:""")
s=s.replace("      v.co=inv@q","""      if extra=='charge':
       q.z=lo.z+(q.z-lo.z)*(1-.12*pulse);q.x+=size*.04*math.sin(t*math.tau*2)*z
      if extra=='pounce':
       q.y-=size*.12*pulse*z;q.z+=size*.09*pulse*z
      if extra=='sweep':
       angle=.48*wave*z;xx=q.x-center.x;yy=q.y-center.y
       q.x=center.x+xx*math.cos(angle)-yy*math.sin(angle)
       q.y=center.y+xx*math.sin(angle)+yy*math.cos(angle)
      v.co=inv@q""")
s=s.replace("[('idle',6),('cast',8),('dash',8),('hurt',5)]","[('charge',8),('pounce',8),('sweep',8)]")
s=s.replace("     pose(kind,i/(count if kind=='idle' else count-1))","""     u=i/(count-1)
     pose(kind,u)""")
(p/'animate_extra.py').write_text(s,encoding='utf-8')
print('Prepared 192 additional 3D model animation frames')

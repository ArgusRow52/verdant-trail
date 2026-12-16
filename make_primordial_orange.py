from pathlib import Path
from PIL import Image, ImageFilter
import math
root=Path(__file__).parent/'sprites'
for src in root.glob('mimikyu-*.png'):
 im=Image.open(src).convert('RGBA')
 alpha=im.getchannel('A')
 box=alpha.getbbox()
 if not box:continue
 x0,y0,x1,y1=box;w=max(1,x1-x0);h=max(1,y1-y0)
 edge=alpha.filter(ImageFilter.MinFilter(3))
 body=Image.new('RGBA',im.size); glow=Image.new('L',im.size)
 pix=im.load(); dst=body.load(); em=glow.load(); ed=edge.load()
 front='-front' in src.name
 for y in range(y0,y1):
  for x in range(x0,x1):
   r,g,b,a=pix[x,y]
   if not a:continue
   l=(r*.30+g*.59+b*.11)/255
   u=(x-x0)/w;v=(y-y0)/h
   # Neutral charcoal cloth, preserve baked geometry and folds.
   rr=int(6+48*l);gg=int(6+45*l);bb=int(7+43*l)
   face=front and .15<u<.65 and .36<v<.62 and (l<.25 or (r>g*1.22 and r>b*1.25))
   rim=ed[x,y]<110 and a>110 and (v>.77 or v<.17)
   # A broken, luminous seam at the hem, tracking every animated silhouette.
   hem=v>.79 and abs((v-.85)+.037*math.sin(u*27))<.023 and (int(u*13)%3!=1) and l>.18
   if face or rim or hem:
    power=1 if face else .64 if hem else .48
    rr=int(255*power+105*(1-power));gg=int((182+34*l)*power+68*(1-power));bb=int((87+35*l)*power+20*(1-power))
    em[x,y]=int(a*(.95 if face else .75 if hem else .6))
   dst[x,y]=(rr,gg,bb,a)
 # Warm emission bloom sits both outside and over the mesh, without destroying its silhouette.
 halo=Image.new('RGBA',im.size,(255,133,37,0));halo.putalpha(glow.filter(ImageFilter.GaussianBlur(2.6)).point(lambda v:min(155,int(v*1.6))))
 core=Image.new('RGBA',im.size,(255,190,91,0));core.putalpha(glow.filter(ImageFilter.GaussianBlur(.85)).point(lambda v:int(v*.45)))
 out=Image.alpha_composite(Image.alpha_composite(halo,body),core)
 out.save(root/src.name.replace('mimikyu-','primordial-mimikyu-',1))
print('Recolored',len(list(root.glob('primordial-mimikyu-*.png'))),'animated frames with warm emission')

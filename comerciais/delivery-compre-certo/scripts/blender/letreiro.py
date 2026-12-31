import sys; sys.path.insert(0,'/home/user/work/bl')
from base import *
modo=sys.argv[1]
s=reset(spp=20 if modo=='test' else 14); sun(); cam(); ground()
F=bpy.data.fonts.load(sys.argv[2])
def txt(t,size,loc,cor,lado,ext):
    c=bpy.data.curves.new(t,'FONT'); c.body=t; c.font=F; c.size=size; c.align_x='CENTER'; c.extrude=ext; c.bevel_depth=.018; c.bevel_resolution=3; c.resolution_u=16; c.space_character=1.02
    o=bpy.data.objects.new(t,c); o.rotation_euler=(math.pi/2,0,0); o.location=loc; bpy.context.collection.objects.link(o)
    c.materials.append(mat(t+'f',lin(cor),.28,0,0,.6)); return o
D=5.0
bpy.ops.mesh.primitive_cube_add(size=1,location=(0,D,.33)); p=bpy.context.object; p.scale=(2.5,.9,.62); bpy.ops.object.transform_apply(location=False,scale=True)
b=p.modifiers.new('b','BEVEL'); b.width=.03; b.segments=4; p.data.materials.append(mat('base',lin('#1438B0'),.35,0,0,.5))
B=txt('12',2.95,(0,D,.66),'#8DC63F','',.26)
A=txt('DE JANEIRO',.5,(0,D-.47,.17),'#FFFFFF','',.035); A.data.bevel_depth=.008
E=bpy.data.objects.new('E',None); bpy.context.collection.objects.link(E)
for o in(p,A,B): o.parent=E
import os
if modo=='test': s.render.resolution_percentage=40; s.render.filepath='/home/user/work/bl/t/L.png'; bpy.ops.render.render(write_still=True); raise SystemExit
os.makedirs('/home/user/work/bl/letq',exist_ok=True)
K=[(4.6,-5,3),(3.0,-4,2.4),(1.35,-2.5,1.5),(0,0,0),(.0,1.6,-.6),(.0,2.2,-.9),(0,1.2,-.4),(0,0,0),(0,-.6,.2),(0,0,0)]
for i,(z,rx,ry) in enumerate(K):
    E.location.z=z; E.location.y=0; E.rotation_euler=(0,math.radians(ry),math.radians(rx*.3)); 
    if i==len(K)-1: s.render.resolution_percentage=140
    s.render.filepath=f'/home/user/work/bl/letq/{i:03d}.png'; bpy.ops.render.render(write_still=True); print(i,flush=True)

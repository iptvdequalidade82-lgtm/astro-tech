import sys; sys.path.insert(0,'/home/user/work/bl')
from base import *
import bmesh,random
s=reset(900,1100,spp=24 if sys.argv[1]=='t' else 32); s.world.node_tree.nodes['Background'].inputs[1].default_value=.55
sun((math.radians(-58),0,math.radians(25)),2.2)
def area(loc,rot,e,sz,c):
    l=bpy.data.lights.new('a','AREA'); l.energy=e; l.size=sz; l.color=c; o=bpy.data.objects.new('a',l); o.location=loc; o.rotation_euler=rot; bpy.context.collection.objects.link(o)
area((-1.2,-2.6,1.8),(math.radians(62),0,math.radians(-22)),55,1.6,(1,.93,.84))
c=cam(.75,30,.5); c.location=(0,-4.2,.95); c.rotation_euler=(math.radians(85),0,0); ground()
W,Dp,H=1.04,.56,1.28; nx,nz=24,30
def mt(n,img=None):
    m=mat(n,(.93,.92,.89),.75); 
    b=m.node_tree.nodes['Principled BSDF']; b.inputs['Transmission Weight'].default_value=0
    if img: t=m.node_tree.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(img); m.node_tree.links.new(t.outputs[0],b.inputs['Base Color'])
    n1=m.node_tree.nodes.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value=5; bp=m.node_tree.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.12; m.node_tree.links.new(n1.outputs[0],bp.inputs['Height']); m.node_tree.links.new(bp.outputs[0],b.inputs['Normal']); return m
R=bpy.data.objects.new('R',None); bpy.context.collection.objects.link(R); R.rotation_euler=(0,0,math.radians(-20))
def painel(fn,m,n):
    me=bpy.data.meshes.new(n); o=bpy.data.objects.new(n,me); bm=bmesh.new(); uv=bm.loops.layers.uv.new()
    g=[[bm.verts.new(fn(i/nx,j/nz)) for i in range(nx+1)] for j in range(nz+1)]
    for j in range(nz):
        for i in range(nx):
            f=bm.faces.new((g[j][i],g[j][i+1],g[j+1][i+1],g[j+1][i])); f.smooth=True
            for l,(a,b) in zip(f.loops,((i,j),(i+1,j),(i+1,j+1),(i,j+1))): l[uv].uv=(a/nx,b/nz)
    bm.to_mesh(me); bpy.context.collection.objects.link(o); o.parent=R; me.materials.append(m); sd=o.modifiers.new('s','SOLIDIFY'); sd.thickness=.006; return o
bj=lambda u,v:.02*math.sin(math.pi*u)*math.sin(math.pi*v)
painel(lambda u,v:((u-.5)*W,-Dp/2-bj(u,v),v*H),mt('f','/home/user/work/bl/sacola.png'),'f')
painel(lambda u,v:((.5-u)*W,Dp/2,v*H),mt('t'),'t')
q=lambda u,v:.075*(1-abs(2*u-1))*v**1.2   # vinco lateral para dentro
painel(lambda u,v:(W/2-q(u,v),(u-.5)*Dp,v*H),mt('d'),'d'); painel(lambda u,v:(-W/2+q(u,v),(.5-u)*Dp,v*H),mt('e'),'e')
az=mat('az',lin('#1438B0'),.6)
for y in(-Dp/2+.02,Dp/2-.02):
    cu=bpy.data.curves.new('h','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.016; cu.bevel_resolution=4; sp=cu.splines.new('BEZIER'); sp.bezier_points.add(2)
    for p,(x,z) in zip(sp.bezier_points,((-.2,H-.12),(0,H+.3),(.2,H-.12))): p.co=(x,y,z); p.handle_left_type=p.handle_right_type='AUTO'
    o=bpy.data.objects.new('h',cu); o.parent=R; bpy.context.collection.objects.link(o); cu.materials.append(az)
s.render.resolution_percentage=40 if sys.argv[1]=='t' else 100
s.render.filepath='/home/user/work/bl/'+('t/s.png' if sys.argv[1]=='t' else 'sacola_r.png'); bpy.ops.render.render(write_still=True)

# folhinha gigante: 9,10,11 saem e fica o 12
import sys; sys.path.insert(0,'/home/user/work/bl')
from base import *
import bmesh,os
modo=sys.argv[1]; s=reset(1080,1500,spp=16 if modo=='t' else 14); sun((math.radians(50),0,math.radians(28)),3.6); 
c=cam(1.45,34,.5); c.location=(0,-5.9,1.35); c.rotation_euler=(math.radians(89),0,0); g=ground()
W,H=1.9,2.1; Z0=.22
bpy.context.scene.world.node_tree.nodes['Background'].inputs[1].default_value=.9
R=bpy.data.objects.new('R',None); bpy.context.collection.objects.link(R); R.rotation_euler=(math.radians(-7),0,math.radians(9))
def box(n,sc,loc,m,bev=.03):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc); o=bpy.context.object; o.scale=sc; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=5; o.data.materials.append(m); o.parent=R; return o
az=mat('az',lin('#0A2A9C'),.35,0,0,.5); vd=mat('vd',lin('#85C02E'),.35,0,0,.5); pp=mat('miolo',(.86,.85,.82),.8)
box('costas',(W+.2,.1,H+.55),(0,.16,Z0+H/2+.03),az,.05); box('base',(W+.35,.7,.2),(0,.05,.1),az,.05)
box('miolo',(W,.1,H-.02),(0,.06,Z0+H/2),pp,.006)
box('topo',(W+.2,.2,.24),(0,.03,Z0+H+.1),vd,.05)
s.cycles.denoising_quality='FAST'; s.cycles.max_bounces=3
def pag(n,y):
    me=bpy.data.meshes.new(str(n)); o=bpy.data.objects.new(str(n),me); bm=bmesh.new(); uv=bm.loops.layers.uv.new(); N=48
    vs=[[bm.verts.new((x*W/2,0,-H*i/N)) for x in(-1,1)] for i in range(N+1)]
    for i in range(N):
        f=bm.faces.new((vs[i][0],vs[i+1][0],vs[i+1][1],vs[i][1])); f.smooth=True
        for l,u in zip(f.loops,((0,1-i/N),(0,1-(i+1)/N),(1,1-(i+1)/N),(1,1-i/N))): l[uv].uv=u
    bm.to_mesh(me); bpy.context.collection.objects.link(o); o.parent=R; o.location=(0,y,Z0+H)
    m=mat('p'+str(n),(1,1,1),.7); t=m.node_tree.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(f'/home/user/work/bl/cal/{n}.png'); m.node_tree.links.new(t.outputs[0],m.node_tree.nodes['Principled BSDF'].inputs['Base Color']); me.materials.append(m); return o
P={n:pag(n,-.002-.004*(12-n)) for n in(12,11,10,9)}
def curva(o,p):  # p 0..1: a folha enrola de baixo para cima e sai por cima
    N=48; a_tot=p*math.radians(205); y=z=0; ds=H/N; co=[(0,0)]
    for i in range(N):
        u=(i+.5)/N; loc=min(1,max(0,(p*1.9-(1-u)*.9)))   # a ponta começa antes
        a=a_tot*(.35+.65*u)*loc; y-=math.sin(a)*ds; z-=math.cos(a)*ds; co.append((y,z))
    for i,(yy,zz) in enumerate(co):
        for k in(0,1): v=o.data.vertices[i*2+k].co; v.y=yy; v.z=zz
    o.data.update(); o.location.z=Z0+H+max(0,p-.62)*5.5; o.location.y=o.location.y
os.makedirs('/home/user/work/bl/calq',exist_ok=True)
def rend(nm): s.render.filepath=f'/home/user/work/bl/calq/{nm}.png'; bpy.ops.render.render(write_still=True); print(nm,flush=True)
if modo=='t':
    s.render.resolution_percentage=40; curva(P[9],.45); rend('t1'); 
    for n in(9,10,11): P[n].hide_render=True
    rend('t2')
else:
    k=0
    for n in(9,10,11):
        for i in range(9):
            curva(P[n],(i/8)**1.25); rend(f'{k:03d}'); k+=1
        P[n].hide_render=True
    s.render.resolution_percentage=140; rend('final')
    from bpy_extras.object_utils import world_to_camera_view as w2c
    for x,z in((-1,0),(1,0),(1,-1),(-1,-1)):
        q=w2c(s,s.camera,P[12].matrix_world@Vector((x*W/2,0,z*H))); print('canto',round(q.x*1080,1),round((1-q.y)*1500,1))

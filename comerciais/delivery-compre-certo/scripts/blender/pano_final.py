import sys; sys.path.insert(0,'/home/user/work/bl')
from base import *
modo=sys.argv[1]  # test | A-B
s=reset(spp=24 if modo!='test' else 16); sun(); cam(); g=ground()
D=5.2
# celular
bpy.ops.mesh.primitive_cube_add(size=1,location=(0,D,1.5)); ph=bpy.context.object; ph.scale=(1.42,.16,2.96); bpy.ops.object.transform_apply(location=False,scale=True)
b=ph.modifiers.new('b','BEVEL'); b.width=.075; b.segments=6
ph.data.materials.append(mat('ph',(.02,.02,.025),.25,.9)); ph.rotation_euler=(math.radians(-3),0,math.radians(-10)); 
bpy.ops.mesh.primitive_cube_add(size=1,location=(0,D,1.52)); px=bpy.context.object; px.scale=(1.5,.3,3.04); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); px.rotation_euler=ph.rotation_euler
bb=px.modifiers.new('b','BEVEL'); bb.width=.09; bb.segments=4; px.modifiers.new('c','COLLISION'); px.collision.thickness_outer=.03; px.collision.cloth_friction=12; px.hide_render=True
gc=g.modifiers.new('c','COLLISION'); g.collision.thickness_outer=.02; g.collision.cloth_friction=30
# pano
bpy.ops.mesh.primitive_grid_add(x_subdivisions=110,y_subdivisions=130,size=1,location=(0,D,3.1)); cl=bpy.context.object; cl.scale=(2.7,6.2,1); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
cl.rotation_euler=(0,0,math.radians(-10))
q=cl.modifiers.new('cl','CLOTH'); k=q.settings; k.quality=6; k.mass=.35; k.tension_stiffness=18; k.compression_stiffness=18; k.shear_stiffness=8; k.bending_stiffness=.25; k.air_damping=1.4
vg=cl.vertex_groups.new(name='pin'); vg.add([v.index for v in cl.data.vertices if abs(v.co.x)<.62 and abs(v.co.y)<.04],1,'REPLACE'); k.vertex_group_mass='pin'
for f,v in((1,50),(74,50),(76,0)): k.pin_stiffness=v; k.keyframe_insert('pin_stiffness',frame=f)
q.collision_settings.collision_quality=3; q.collision_settings.distance_min=.012; q.collision_settings.use_self_collision=True; q.collision_settings.self_distance_min=.01
q.point_cache.frame_start=1; q.point_cache.frame_end=130
sm=cl.modifiers.new('s','SUBSURF'); sm.levels=1; sm.render_levels=1
bpy.ops.object.shade_smooth()
m=mat('pano',lin('#0A2A9C'),.42,0,.25); cl.data.materials.append(m)
k.pin_stiffness=50
for f,g3 in((1,(0,0,-9.8)),(70,(0,0,-9.8)),(75,(26,-9,5)),(130,(30,-9,4))): s.gravity=g3; s.keyframe_insert('gravity',frame=f)
s.frame_start=1; s.frame_end=130
import time,os; t=time.time()
os.makedirs('/home/user/work/bl/pano',exist_ok=True)
s.cycles.samples=10; s.cycles.denoising_quality='FAST'; s.render.use_border=True; s.render.border_min_x=.1; s.render.border_max_x=1; s.render.border_min_y=.38; s.render.border_max_y=1; s.cycles.max_bounces=2; s.cycles.use_adaptive_sampling=True; s.cycles.adaptive_threshold=.06; s.cycles.denoising_prefilter='FAST'
# cantos da tela, em px de 1080x1920
from bpy_extras.object_utils import world_to_camera_view as w2c
from mathutils import Vector
for x,z in((-1,1),(1,1),(1,-1),(-1,-1)):
    p=ph.matrix_world@Vector((x*.71,-.08,z*1.48)); c=w2c(s,s.camera,p); print('canto',round(c.x*1080,1),round((1-c.y)*1920,1),flush=True)
cl.hide_render=False; ph.is_holdout=True; s.render.resolution_percentage=80
for f in range(1,107):
    s.frame_set(f)
    if f>=60 or f in(56,58): s.render.filepath=f'/home/user/work/bl/pano/{f:04d}.png'; bpy.ops.render.render(write_still=True); print(f,round(time.time()-t),flush=True)

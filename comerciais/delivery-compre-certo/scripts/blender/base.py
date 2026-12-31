import bpy,math,sys
from mathutils import Vector
def reset(w=1080,h=1920,spp=32):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=spp
    s.cycles.use_denoising=True; s.cycles.denoiser='OPENIMAGEDENOISE'; s.cycles.max_bounces=5
    s.render.resolution_x=w; s.render.resolution_y=h; s.render.film_transparent=True
    s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'
    s.render.fps=30; s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Punchy' if 'AgX - Punchy' in [l.name for l in bpy.types.ColorManagedViewSettings.bl_rna.properties['look'].enum_items] else 'None'
    s.render.use_persistent_data=True
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; nt=w.node_tree
    bg=nt.nodes['Background']; tc=nt.nodes.new('ShaderNodeTexCoord'); sep=nt.nodes.new('ShaderNodeSeparateXYZ'); r=nt.nodes.new('ShaderNodeValToRGB')
    nt.links.new(tc.outputs['Generated'],sep.inputs[0]); nt.links.new(sep.outputs['Z'],r.inputs[0]); nt.links.new(r.outputs[0],bg.inputs[0])
    e=r.color_ramp.elements; e[0].position=.0; e[0].color=(.33,.31,.29,1); e[1].position=1; e[1].color=(.05,.14,.42,1)
    for p,c in((.02,(.75,.82,.9,1)),(.35,(.2,.38,.75,1))): x=e.new(p); x.color=c
    bg.inputs[1].default_value=1.0
    return s
def sun(rot=(math.radians(48),0,math.radians(-52)),e=4.2):
    l=bpy.data.lights.new('s','SUN'); l.energy=e; l.angle=.009; l.color=(1,.95,.87); o=bpy.data.objects.new('s',l); o.rotation_euler=rot; bpy.context.collection.objects.link(o)
def cam(h=.4,vfov=60,horizon=.5):
    c=bpy.data.cameras.new('c'); c.sensor_fit='VERTICAL'; c.angle=math.radians(vfov); o=bpy.data.objects.new('c',c); o.location=(0,0,h); o.rotation_euler=(math.pi/2,0,0)
    c.shift_y=(horizon-.5); bpy.context.collection.objects.link(o); bpy.context.scene.camera=o; return o
def ground():
    bpy.ops.mesh.primitive_plane_add(size=80,location=(0,20,0)); o=bpy.context.object; o.is_shadow_catcher=True; o.data.materials.append(mat('g',(.3,.3,.3),.9)); return o
def mat(n,c,rough=.5,metal=0,sheen=0,coat=0):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    b.inputs['Sheen Weight'].default_value=sheen; b.inputs['Coat Weight'].default_value=coat; return m
def lin(h):
    h=h.lstrip('#'); f=lambda v:(v/12.92 if v<=.04045 else((v+.055)/1.055)**2.4); return tuple(f(int(h[i:i+2],16)/255) for i in(0,2,4))

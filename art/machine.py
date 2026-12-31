# Builds the adding machine on the Bilkira home page.
# blender -b -P art/machine.py -- <font.ttf> <out folder> [preview.png]
import bpy, bmesh, math, os, sys
from mathutils import Matrix, Vector

font_path, out = sys.argv[sys.argv.index('--') + 1:][:2]
preview = (sys.argv[sys.argv.index('--') + 1:] + [None])[2]
bpy.ops.wm.read_factory_settings(use_empty=True)
C, D = bpy.context, bpy.data
MATS = {}


def mat(name, color, rough=.45, metal=0):
    if name not in MATS:
        m = D.materials.new(name); m.use_nodes = True
        b = m.node_tree.nodes['Principled BSDF']
        b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
        MATS[name] = m
    return MATS[name]


cream, dark, jade, steel, ink, roll_m, glass = (mat('shell', (.86, .80, .68)), mat('dark', (.02, .025, .022), .6), mat('jade', (.01, .19, .12), .35),
    mat('steel', (.7, .7, .7), .3, 1), mat('ink', (.03, .04, .035), .6), mat('paper', (.92, .91, .87), .85), mat('lcd', (.55, .62, .42), .25))


def obj(name, me, m):
    o = D.objects.new(name, me); C.collection.objects.link(o); me.materials.append(m); return o


def bevel(o, w, seg=5, angle=35):
    b = o.modifiers.new('b', 'BEVEL'); b.width = w; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(angle); b.harden_normals = True
    for p in o.data.polygons: p.use_smooth = True


def prism(name, pts, width, m, w=.08, seg=6):
    """Extrudes a side profile (y, z) across x."""
    bm = bmesh.new(); vs = [bm.verts.new((-width / 2, y, z)) for y, z in pts]; f = bm.faces.new(vs)
    r = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, vec=(width, 0, 0), verts=[v for v in r['geom'] if isinstance(v, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = D.meshes.new(name); bm.to_mesh(me); bm.free()
    o = obj(name, me, m); bevel(o, w, seg); return o


def box(name, size, m, w=.03, seg=4, corner=None):
    """A box; corner rounds the four upright edges more than the rest."""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    if corner:
        up = [e for e in bm.edges if abs((e.verts[0].co - e.verts[1].co).normalized().z) > .9]
        bmesh.ops.bevel(bm, geom=up, offset=corner, segments=8, profile=.5, affect='EDGES')
    me = D.meshes.new(name); bm.to_mesh(me); bm.free(); o = obj(name, me, m); bevel(o, w, seg, 50); return o


def cut(o, c):
    b = o.modifiers.new('cut', 'BOOLEAN'); b.object = c; b.solver = 'EXACT'; c.hide_render = True; c.hide_set(True); CUTS.append(c)
    o.modifiers.move(len(o.modifiers) - 1, 0)


CUTS = []
W = 2.7
# Side profile: low front, long sloped panel, flat top with the paper slot, cradle for the roll behind.
A, B = Vector((0, -1.42, .40)), Vector((0, .06, .94))
body = prism('body', [(-1.42, .04), (-1.42, .40), (.06, .94), (.50, .94), (.50, .46), (1.42, .46), (1.42, .04)], W, cream, .085, 7)
slope = (B - A).normalized(); ang = math.atan2(slope.z, slope.y); normal = Vector((0, -slope.z, slope.y))
P = Matrix.Translation(A) @ Matrix.Rotation(ang, 4, 'X')  # panel space: x across, y up the slope, z out


def on(o, x, y, z=0): o.matrix_world = P @ Matrix.Translation((x, y, z)); return o


base = box('base', (W + .10, 2.96, .16), jade, .045, 5, .10); base.location = (0, 0, .05)
lcd_hole = box('h1', (2.16, .34, .16), dark, .02, 3, .05); on(lcd_hole, 0, 1.27); cut(body, lcd_hole)
well = box('h2', (1.56, .84, .10), dark, .02, 3, .06); on(well, -.30, .56); cut(body, well)
well2 = box('h3', (.54, .84, .10), dark, .02, 3, .06); on(well2, .81, .56); cut(body, well2)
slot = box('h4', (1.52, .10, .4), dark, .01, 2); slot.location = (0, .28, .94); cut(body, slot)
trough = box('slotfill', (1.50, .09, .05), dark, .01, 2); trough.location = (0, .28, .80)
lcd_bed = box('lcdbed', (2.13, .31, .02), dark, .008, 2, .045); on(lcd_bed, 0, 1.27, -.062)
wellbed = box('wellbed', (1.54, .82, .02), ink, .005, 2, .05); on(wellbed, -.30, .56, -.042)
wellbed2 = box('wellbed2', (.52, .82, .02), ink, .005, 2, .05); on(wellbed2, .81, .56, -.042)

# The display is a plain sheet with 0..1 UVs, so the page can draw on it.
me = D.meshes.new('lcd'); w2, h2 = 1.02, .125
me.from_pydata([(-w2, -h2, 0), (w2, -h2, 0), (w2, h2, 0), (-w2, h2, 0)], [], [(0, 1, 2, 3)]); uv = me.uv_layers.new(name='UVMap')
for i, c in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]): uv.data[i].uv = c
on(obj('lcd', me, glass), 0, 1.27, -.048)

FONT = D.fonts.load(font_path)


def text(name, s, size, m, parent=None):
    cu = D.curves.new(name, 'FONT'); cu.body = s; cu.font = FONT; cu.size = size; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.resolution_u = 4; cu.extrude = .0012
    o = D.objects.new(name, cu); C.collection.objects.link(o); C.view_layer.update()
    me = D.meshes.new_from_object(o.evaluated_get(C.evaluated_depsgraph_get())); D.objects.remove(o)
    xs, ys = [v.co.x for v in me.vertices], [v.co.y for v in me.vertices]; cx, cy = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2
    for v in me.vertices: v.co.x -= cx; v.co.y -= cy
    return obj(name, me, m)


def key(name, label, x, y, w, h, m, lm, size=.105, tall=.085):
    k = box(name, (w, h, tall), m, .026, 4, .035); on(k, x, y, tall / 2 - .018)
    t = text(name + '_t', label, size, lm); t.parent = k; t.matrix_parent_inverse = Matrix(); t.location = (0, 0, tall / 2 + .0005)
    return k


white = mat('legend', (.93, .90, .82), .6)
rows = ['789C%', '456-x', '1230.']
for r, line in enumerate(rows):
    for c, ch in enumerate(line):
        fn = ch in 'C%-x'
        key('key_' + {'%': 'pct', '-': 'minus', 'x': 'times', '.': 'dot'}.get(ch, ch), {'x': '\u00d7', '-': '\u2212'}.get(ch, ch), -.30 + (c - 2) * .295, .56 - (r - 1) * .262, .245, .212, jade if fn else mat('keycap', (.93, .90, .82), .42), white if fn else ink)
key('key_go', '=', .81, .56, .45, .735, mat('go', (.93, .13, .025), .38), white, .30, .11)

# Tear bar with real teeth.
n = 58; pts = [(-.77, 0)] + [p for i in range(n) for p in ((-.75 + 1.5 * i / n, .052), (-.75 + 1.5 * (i + .5) / n, .078))] + [(.75, .052), (.77, 0)]
bm = bmesh.new(); f = bm.faces.new([bm.verts.new((x, 0, z)) for x, z in pts]); r = bmesh.ops.extrude_face_region(bm, geom=[f])
bmesh.ops.translate(bm, vec=(0, .016, 0), verts=[v for v in r['geom'] if isinstance(v, bmesh.types.BMVert)]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
me = D.meshes.new('teeth'); bm.to_mesh(me); bm.free(); teeth = obj('teeth', me, steel); teeth.location = (0, .195, .935)
rail = box('rail', (1.62, .075, .05), steel, .014, 3); rail.location = (0, .175, .945)

# Roll, axle and the two cheeks that hold it.
def cyl(name, r, w, m, bev=.01, hole=0, seg=96):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r, depth=w); bmesh.ops.rotate(bm, matrix=Matrix.Rotation(math.pi / 2, 3, 'Y'), verts=bm.verts)
    me = D.meshes.new(name); bm.to_mesh(me); bm.free(); o = obj(name, me, m); bevel(o, bev, 3, 50); return o


rc = (0, .98, .93)
roll = cyl('roll', .44, 1.40, roll_m); roll.location = rc
core = cyl('core', .12, 1.44, mat('core', (.32, .2, .1), .8)); core.location = rc
axle = cyl('axle', .055, 1.92, steel); axle.location = rc
for sx in (-1, 1):
    ck = box('cheek', (.11, .58, .72), cream, .03, 5); ck.location = (sx * .86, .98, .72)
    cap = cyl('cap', .13, .05, jade, .015); cap.location = (sx * .94, .98, .93)
label = text('label', 'BILKIRA', .115, ink); label.matrix_world = Matrix.Translation((-.86, -1.4205, .235)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
dotm = cyl('lamp', .032, .02, mat('lamp', (1, .25, .05), .3), .006, 0, 32); dotm.matrix_world = Matrix.Translation((1.12, -1.425, .235)) @ Matrix.Rotation(math.pi / 2, 4, 'Z')

# Apply modifiers.
C.view_layer.update(); dg = C.evaluated_depsgraph_get()
for o in [o for o in D.objects if o.type == 'MESH' and o not in CUTS and o.modifiers]:
    me = D.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = me
for c in CUTS: D.objects.remove(c)

# Soft contact shading, baked once with everything in place.
s = C.scene; s.render.engine = 'CYCLES'
try:
    pr = C.preferences.addons['cycles'].preferences; pr.compute_device_type = 'OPTIX'; pr.get_devices()
    for d in pr.devices: d.use = d.type != 'CPU'
    s.cycles.device = 'GPU'
except Exception as e: print('CPU', e)
for name in ('body', 'base'):
    o = D.objects[name]; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); C.view_layer.objects.active = o
    if not o.data.uv_layers: o.data.uv_layers.new(name='UVMap')
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(50), island_margin=.012); bpy.ops.object.mode_set(mode='OBJECT')
    img = D.images.new('ao_' + name, 1024, 1024); nt = o.data.materials[0]
    for m in {x for x in o.data.materials if x}:
        t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = img; m.node_tree.nodes.active = t
    s.cycles.samples = 128; s.world = s.world or D.worlds.new('w'); s.world.light_settings.distance = .7
    bpy.ops.object.bake(type='AO', margin=8); img.filepath_raw = os.path.join(out, f'ao_{name}.png'); img.file_format = 'PNG'; img.save()

if preview:
    s.world.use_nodes = True; s.world.node_tree.nodes['Background'].inputs[0].default_value = (.5, .5, .5, 1)
    cam = D.objects.new('cam', D.cameras.new('cam')); C.collection.objects.link(cam); cam.location = (3.4, -6.2, 4.4); cam.rotation_euler = (Vector((0, 0, .6)) - cam.location).to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = 58; s.camera = cam
    li = D.objects.new('l', D.lights.new('l', 'AREA')); C.collection.objects.link(li); li.location = (-3, -2, 5); li.data.energy = 420; li.data.size = 3; li.rotation_euler = (Vector() - li.location).to_track_quat('-Z', 'Y').to_euler()
    s.render.resolution_x, s.render.resolution_y = 1200, 900; s.cycles.samples = 48; s.cycles.use_denoising = True; s.render.filepath = preview; bpy.ops.render.render(write_still=True)
    D.objects.remove(cam); D.objects.remove(li)

for m in D.materials:
    for t in [t for t in m.node_tree.nodes if t.type == 'TEX_IMAGE']: m.node_tree.nodes.remove(t)
bpy.ops.export_scene.gltf(filepath=os.path.join(out, 'machine.glb'), export_format='GLB', export_apply=True, export_yup=True, export_materials='EXPORT')
print('DONE', sum(len(o.data.polygons) for o in D.objects if o.type == 'MESH'), 'faces')

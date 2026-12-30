import bpy,bmesh,math,random,sys,os,json
from mathutils import Vector,Matrix,noise
from mathutils.geometry import tessellate_polygon
R=random.Random(7)
P=[]   # every paper part
T=.014 # card thickness
def hexc(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in(0,2,4)]
    return tuple(((x+.055)/1.055)**2.4 if x>.04045 else x/12.92 for x in c)
C=dict(sky='#8cc7ea',sky2='#b9def2',deep='#1f5c8f',navy='#17406b',leaf='#3f9a4a',leaf2='#6bb84f',dark='#1f6a3d',lime='#a9cf58',
 red='#d9412f',brick='#c4482f',rose='#ee7f92',pink='#f6b3bd',white='#f7f5ef',cream='#f3e6c8',sun='#f6b928',orange='#ee8426',
 kraft='#c79a63',brown='#7d4f31',bark='#5d3b28',black='#25302f',slate='#2f5a4d',grey='#b9bdb9',steel='#cfd6d8',teal='#2a9a97',saff='#f08a2c',indg='#138a3e')
def col(c): return hexc(C.get(c,c))
# ---- outlines
def rect(x,y,w,h): return [(x,y),(x+w,y),(x+w,y+h),(x,y+h)]
def arc(cx,cy,r,a,b,n=14,ry=None):
    ry=ry or r; return [(cx+r*math.cos(math.radians(a+(b-a)*i/n)),cy+ry*math.sin(math.radians(a+(b-a)*i/n))) for i in range(n+1)]
def circle(cx,cy,r,n=30,ry=None): return arc(cx,cy,r,0,360,n,ry)[:-1]
def arch(x,y,w,h,n=12): r=w/2; return [(x,y),(x+w,y)]+arc(x+r,y+h-r,r,0,180,n)
def rrect(x,y,w,h,r,n=5):
    return arc(x+w-r,y+r,r,-90,0,n)+arc(x+w-r,y+h-r,r,0,90,n)+arc(x+r,y+h-r,r,90,180,n)+arc(x+r,y+r,r,180,270,n)
def scallop(x,y,w,n,r,h):  # strip with a scalloped lower edge
    s=w/n; o=[]
    for i in range(n): o+=arc(x+s*(i+.5),y,s/2,180,360,6,r)[(1 if i else 0):]
    return o+[(x+w,y+h),(x,y+h)]
def zig(x,y,w,n,h,H): 
    s=w/n; o=[]
    for i in range(n): o+=[(x+s*i,y),(x+s*(i+.5),y-h)]
    return o+[(x+w,y),(x+w,y+H),(x,y+H)]
def cloud(x,y,w,h):
    cs=[(.86,.13),(.64,.24),(.36,.21),(.13,.12)]; o=[]; n=44
    for i in range(n+1):
        u=1-i/n; t=max([.02]+[math.sqrt(max(0,r*r-(u-c)**2))+r*.35 for c,r in cs if abs(u-c)<r]); o.append((x+u*w,y+t*w*.95))
    return [(x,y),(x+w,y)]+o
def leaf(s=1.):  # kachnar: two lobes, like a camel's foot
    L=arc(-.24,.62,.27,200,40,8,.36); Rr=[(-a,b) for a,b in reversed(L)]
    o=[(0,0),(-.2,.05),(-.42,.24)]+L+[(-.02,.62),(.02,.62)]+Rr+[(.42,.24),(.2,.05)]
    return [(a*s,b*s) for a,b in o]
def petal(s=1.): return [(a*s,b*s) for a,b in [(0,0),(-.13,.2),(-.25,.52),(-.2,.82),(-.05,1),(.08,.98),(.22,.8),(.24,.5),(.12,.2)]]
# ---- cutting
def area(p): return sum(p[i-1][0]*p[i][1]-p[i][0]*p[i-1][1] for i in range(len(p)))/2
def dens(p,d,j):
    o=[]
    for i in range(len(p)):
        a,b=p[i],p[(i+1)%len(p)]; l=math.dist(a,b); n=max(1,int(l/d))
        for k in range(n):
            t=k/n; x,y=a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t
            if j: x+=j*noise.noise((x*5,y*5,3.1+len(P))); y+=j*noise.noise((x*5,y*5,9.7+len(P)))
            o.append((x,y))
    return o
def cut(outer,holes=(),t=T,jit=.008,d=.16,bend=None,grid=None,back=False):
    """a flat piece in XZ, face towards -Y. returns verts, faces, kind(0 face 1 edge 2 back), flat coords"""
    outer=dens(outer,d,jit); holes=[dens(h,d,jit) for h in holes]
    if area(outer)<0: outer.reverse()
    hs=[]
    for h in holes:
        if area(h)>0: h=h[::-1]
        hs.append(h)
    loops=[outer]+hs; flat=[p for l in loops for p in l]
    tri=tessellate_polygon([[Vector((x,y,0)) for x,y in l] for l in loops])
    bm=bmesh.new(); vs=[bm.verts.new((x,0,z)) for x,z in flat]
    for a,b,c in tri:
        p,q,r=flat[a],flat[b],flat[c]
        s=(q[0]-p[0])*(r[1]-p[1])-(r[0]-p[0])*(q[1]-p[1])
        if abs(s)<1e-9: continue
        try: bm.faces.new((vs[a],vs[b],vs[c]) if s>0 else (vs[a],vs[c],vs[b]))
        except ValueError: pass
    if bend or grid:
        g=grid or .22; xs=[p[0] for p in flat]; zs=[p[1] for p in flat]
        for ax,lo,hi in((0,min(xs),max(xs)),(2,min(zs),max(zs))):
            k=lo+g
            while k<hi-.01:
                co=[0,0,0]; no=[0,0,0]; co[ax]=k; no[ax]=1
                bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=co,plane_no=no); k+=g
    bm.verts.index_update(); V=[tuple(v.co) for v in bm.verts]; F=[tuple(v.index for v in f.verts) for f in bm.faces]; E=[tuple(v.index for v in e.verts) for e in bm.edges if len(e.link_faces)==1]
    # direct edges along their face so sides point outwards
    own={}
    for f in F:
        for i in range(len(f)): own[(f[i-1],f[i])]=1
    bm.free(); B=bend or (lambda x,z:0)
    flat=[(x,z) for x,_,z in V]; n=len(V); v=[(x,B(x,z)-t/2,z) for x,z in flat]+[(x,B(x,z)+t/2,z) for x,z in flat]
    f=[]; k=[]
    for q in F: f.append(q); k.append(0)
    for a,b in E:
        if (a,b) not in own: a,b=b,a
        f.append((b,a,a+n,b+n)); k.append(1)
    if back:
        for q in F: f.append(tuple(i+n for i in reversed(q))); k.append(2)
    return v,f,k,flat+flat
def curl(a=.03,s=1.,seed=None):
    q=R.random()*50 if seed is None else seed
    return lambda x,z: a*noise.noise((x*.55*s+q,z*.55*s,q))*2
def add(shape,color,at=(0,0,0),rot=(0,0,0),hinge=None,edge='white',tag='',scale=1.,mat=None,**k):
    """at: where the piece's (0,0) goes. hinge: name of the fold it belongs to"""
    v,f,kd,uv=cut(shape,**k) if not isinstance(shape,tuple) else shape
    M=mat or Matrix.Translation(at)@(Matrix.Rotation(rot[2],4,'Z')@Matrix.Rotation(rot[0],4,'X')@Matrix.Rotation(rot[1],4,'Y'))
    if scale!=1.: M=M@Matrix.Scale(scale,4)
    j=R.uniform(.955,1.03); c=tuple(min(1,x*j) for x in col(color))
    P.append(dict(v=[tuple(M@Vector(p)) for p in v],f=f,k=kd,uv=uv,c=c,e=col(edge),h=hinge,tag=tag)); return P[-1]
H={}
def hinge(name,p,d=(1,0,0),a=90,t0=0,t1=1,mode='back'):
    """lies flat (a degrees back) when closed. t0..t1: when it moves inside the opening"""
    H[name]=dict(p=p,d=d,a=a,t0=t0,t1=t1); return name
def tube(p,q,r,color,n=10,hinge=None,edge='white'):
    p,q=Vector(p),Vector(q); z=(q-p).normalized(); x=z.orthogonal().normalized(); y=z.cross(x); v=[];f=[];k=[];uv=[]
    for i in range(n+1):
        a=2*math.pi*i/n; o=(x*math.cos(a)+y*math.sin(a))*r; v+=[tuple(p+o),tuple(q+o)]; uv+=[(i*r*.6,0),(i*r*.6,(q-p).length)]
    for i in range(n): f.append((2*i,2*i+2,2*i+3,2*i+1)); k.append(0)
    P.append(dict(v=v,f=f,k=k,uv=uv,c=col(color),e=col(edge),h=hinge,tag=''))
def strip(path,w0,w1,color,hinge=None,both=True):
    """a bent ribbon through 3D points, from width edge a to edge b. path: list of (a,b) point pairs"""
    v=[];uv=[];f=[];k=[];l=0
    for i,(a,b) in enumerate(path):
        if i: l+=math.dist(a,path[i-1][0])
        v+=[a,b]; uv+=[(l,0),(l,math.dist(a,b))]
    for i in range(len(path)-1): f.append((2*i,2*i+2,2*i+3,2*i+1)); k.append(0)
    P.append(dict(v=v,f=f,k=k,uv=uv,c=col(color),e=col('white'),h=hinge,tag=''))
def fan(cx,y,cz,r,color,n=26,depth=.07,a0=0,a1=360,hinge=None,color2=None):
    """accordion rosette"""
    for i in range(n):
        A=math.radians(a0+(a1-a0)*i/n); B=math.radians(a0+(a1-a0)*(i+.5)/n); D=math.radians(a0+(a1-a0)*(i+1)/n)
        c=Vector((cx,y,cz)); pa=c+Vector((r*math.cos(A),0,r*math.sin(A))); pb=c+Vector((r*math.cos(B),-depth,r*math.sin(B))); pd=c+Vector((r*math.cos(D),0,r*math.sin(D)))
        P.append(dict(v=[tuple(c),tuple(pa),tuple(pb),tuple(pd)],f=[(0,1,2),(0,2,3)],k=[0,0],uv=[(0,0),(r,0),(r,r*.1),(r,r*.2)],c=col(color if not color2 or i%2 else color2),e=col('white'),h=hinge,tag=''))
def bilobed(at,s,yaw,pitch,roll,color,hinge=None,fold=.35):
    """a creased kachnar leaf: two halves meeting in a fold"""
    o=leaf(1); L=[p for p in o if p[0]<=0]; Rr=[p for p in o if p[0]>=0]
    M=Matrix.Translation(at)@Matrix.Rotation(yaw,4,'Z')@Matrix.Rotation(pitch,4,'X')@Matrix.Rotation(roll,4,'Y')@Matrix.Scale(s,4)
    half=[(0,0),(-.2,.05),(-.42,.24)]+arc(-.24,.62,.27,200,40,5,.36)+[(0,.62)]
    v=[];f=[];uv=[]
    for sg in(1,-1):
        b=len(v)
        for x,z in half: v.append(tuple(M@Vector((sg*x,-abs(x)*fold,z)))); uv.append((x*s*sg,z*s))
        n=len(half); f.append(tuple(range(b,b+n)) if sg<0 else tuple(reversed(range(b,b+n))))
    j=R.uniform(.82,1.12)
    P.append(dict(v=v,f=f,k=[0,0],uv=uv,c=tuple(min(1,q*j) for q in col(color)),e=col('white'),h=hinge,tag=''))
def flower(at,s,yaw,pitch,color='rose',hinge=None):
    M0=Matrix.Translation(at)@Matrix.Rotation(yaw,4,'Z')@Matrix.Rotation(pitch,4,'X')
    for i in range(5):
        M=M0@Matrix.Rotation(math.radians(72*i+R.uniform(-8,8)),4,'Y')@Matrix.Rotation(R.uniform(.25,.6),4,'X')@Matrix.Scale(s,4)
        pt=petal(1); v=[tuple(M@Vector((x,.12*abs(x)-.18*z*z,z))) for x,z in pt]
        P.append(dict(v=v,f=[tuple(range(len(v)))],k=[0],uv=[(x*s,z*s) for x,z in pt],c=tuple(min(1,q*R.uniform(.9,1.08)) for q in col(color if i else 'pink')),e=col('white'),h=hinge,tag=''))
def build():
    """join the pieces into one object with colour, fold and flat-coordinate layers"""
    V=[];F=[];cols=[];uv=[];hid=[];names=list(H)
    for p in P:
        b=len(V); V+=p['v']; uvb=p['uv']
        for q,k in zip(p['f'],p['k']):
            F.append(tuple(i+b for i in q)); cols.append((p['e'] if k==1 else p['c'],k)); uv.append([uvb[i] for i in q]); hid.append(names.index(p['h'])+1 if p['h'] else 0)
    me=bpy.data.meshes.new('paper'); me.from_pydata(V,[],F); me.update()
    ca=me.color_attributes.new('Col','FLOAT_COLOR','CORNER'); u=me.uv_layers.new(name='flat'); ha=me.attributes.new('hinge','INT','FACE'); kd=me.attributes.new('kind','INT','FACE')
    li=0
    for i,pl in enumerate(me.polygons):
        ha.data[i].value=hid[i]; kd.data[i].value=cols[i][1]
        for j,l in enumerate(pl.loop_indices): ca.data[l].color=(*cols[i][0],1); u.data[l].uv=uv[i][j]
    ob=bpy.data.objects.new('paper',me); bpy.context.scene.collection.objects.link(ob); return ob
def material():
    m=bpy.data.materials.new('paper'); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; n.clear()
    o=n.new('ShaderNodeOutputMaterial'); d=n.new('ShaderNodeBsdfDiffuse'); t=n.new('ShaderNodeBsdfTranslucent'); mx=n.new('ShaderNodeMixShader'); mx.inputs[0].default_value=.14
    a=n.new('ShaderNodeVertexColor'); a.layer_name='Col'; uv=n.new('ShaderNodeUVMap'); uv.uv_map='flat'
    n1=n.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value=2.2; n1.inputs['Detail'].default_value=5; n2=n.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=90; n2.inputs['Detail'].default_value=4
    r1=n.new('ShaderNodeMapRange'); r1.inputs[1].default_value=.3; r1.inputs[2].default_value=.7; r1.inputs[3].default_value=.93; r1.inputs[4].default_value=1.05
    mu=n.new('ShaderNodeVectorMath'); mu.operation='SCALE'; b=n.new('ShaderNodeBump'); b.inputs['Strength'].default_value=GRAIN; b.inputs['Distance'].default_value=.006
    for q in(n1,n2): l.new(uv.outputs[0],q.inputs['Vector'])
    l.new(n1.outputs[0],r1.inputs[0]); l.new(a.outputs[0],mu.inputs[0]); l.new(r1.outputs[0],mu.inputs['Scale']); l.new(n2.outputs[0],b.inputs['Height'])
    for q in(d,t): l.new(mu.outputs[0],q.inputs['Color']); l.new(b.outputs[0],q.inputs['Normal'])
    l.new(d.outputs[0],mx.inputs[1]); l.new(t.outputs[0],mx.inputs[2]); l.new(mx.outputs[0],o.inputs[0]); return m
GRAIN=.5
def area_light(at,to,size,power,color,sy=None):
    L=bpy.data.lights.new('l','AREA'); L.energy=power; L.color=color; L.size=size
    if sy: L.shape='RECTANGLE'; L.size_y=sy
    o=bpy.data.objects.new('l',L); o.location=at; o.rotation_euler=(Vector(to)-Vector(at)).to_track_quat('-Z','Y').to_euler(); bpy.context.scene.collection.objects.link(o); return o
def camera(at,to,lens,f=None):
    c=bpy.data.cameras.new('c'); c.lens=lens; o=bpy.data.objects.new('c',c); o.location=at; o.rotation_euler=(Vector(to)-Vector(at)).to_track_quat('-Z','Y').to_euler()
    bpy.context.scene.collection.objects.link(o); bpy.context.scene.camera=o
    if f: c.dof.use_dof=True; c.dof.aperture_fstop=f; c.dof.focus_distance=(Vector(to)-Vector(at)).length
    return o
def start(gpu=True,spp=64):
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=spp; s.cycles.use_denoising=True; s.cycles.max_bounces=6; s.cycles.diffuse_bounces=5
    if gpu:
        p=bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type='OPTIX'; p.get_devices()
        for d in p.devices: d.use=d.type=='OPTIX'
        s.cycles.device='GPU'
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.62,.78,1,1); w.node_tree.nodes['Background'].inputs[1].default_value=.32
    s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'; s.view_settings.exposure=.35
    return s

A={}   # places where words or fingers go: four corners, world space, clockwise from top left
def anchor(name,x,z,w,h,y,mat=None):
    q=[(x,y,z+h),(x+w,y,z+h),(x+w,y,z),(x,y,z)]
    A[name]=[tuple((mat@Vector(p)) if mat else p) for p in q]
def fig(x,y,z,h,skin,girl,hn=None,back=True,seed=0,arm=0,top='white',bot='navy',lean=0):
    """a paper doll, h tall, with no face. seen from behind unless back is False"""
    r=random.Random(seed*13+5); s=h; at=lambda dy:dict(mat=Matrix.Translation((x,y+dy,z))@Matrix.Rotation(lean,4,'Y'),hinge=hn,jit=.004*s)
    sk=['#8a5637','#a56b45','#6e4129','#b98055'][skin%4]; hair=['#241a17','#2f211b','#1d1716'][seed%3]
    for q in(-1,1): add(rect(q*.055*s-.028*s,.0,.056*s,.3*s),sk if girl else bot,**at(.012)); add(rrect(q*.06*s-.045*s,-.005,.09*s,.05*s,.018*s),'black',**at(-.004)); add(rect(q*.055*s-.03*s,.05*s,.06*s,.07*s),'white',**at(.0))
    if girl: add([(-.13*s,.2*s),(.13*s,.2*s),(.085*s,.46*s),(-.085*s,.46*s)],bot,**at(-.012)); [add([(i*.05*s-.004*s,.205*s),(i*.05*s+.004*s,.205*s),(i*.034*s+.002*s,.45*s),(i*.034*s-.002*s,.45*s)],'deep',t=.006,**{**at(-.022),'jit':0}) for i in(-2,-1,0,1,2)]
    else: add([(-.09*s,.2*s),(.09*s,.2*s),(.085*s,.46*s),(-.085*s,.46*s)],bot,**at(-.008))
    for q in(-1,1):
        up=arm and q>0; M=Matrix.Translation((x+q*.095*s,y+.006,z+.69*s))@Matrix.Rotation(lean+(math.radians(158) if up else math.radians(180-q*12))*1,4,'Y')
        add(rrect(-.026*s,0,.052*s,.27*s,.024*s),sk,mat=M,hinge=hn,jit=.002); add([(-.036*s,-.01*s),(.036*s,-.01*s),(.04*s,.13*s),(-.04*s,.13*s)],top,mat=M@Matrix.Translation((0,-.012,0)),hinge=hn,jit=.002)
    add([(-.1*s,.44*s),(.1*s,.44*s),(.115*s,.68*s),(.05*s,.73*s),(-.05*s,.73*s),(-.115*s,.68*s)],top,**at(-.02))
    if not back: add([(-.014*s,.7*s),(.014*s,.7*s),(.024*s,.52*s),(0,.49*s),(-.024*s,.52*s)],'red',**at(-.04))
    add(rect(-.025*s,.7*s,.05*s,.07*s),sk,**at(-.01)); add(circle(0,.85*s,.105*s,22,.115*s),sk,**at(-.03))
    if back: add(circle(0,.865*s,.115*s,22,.115*s),hair,**at(-.045))
    else: add([(-.115*s,.83*s)]+arc(0,.86*s,.118*s,190,-10,14,.12*s)+[(.115*s,.83*s),(.07*s,.9*s),(-.02*s,.915*s),(-.075*s,.895*s)],hair,**at(-.045))
    if girl:
        for q in(-1,1):
            for i in range(4): add(circle(q*(.1+.012*i)*s,(.79-.05*i)*s,(.03-.003*i)*s,10,.032*s),hair,**at(-.055 if back else -.02))
            for w in(-1,1): add([(q*.142*s,.6*s),(q*.142*s+w*.05*s,.63*s),(q*.142*s+w*.05*s,.57*s)],'red',**at(-.065 if back else -.03))
    if back and seed%2==0:
        c=['sun','teal','orange','red','leaf'][seed//2%5]; add(rrect(-.1*s,.42*s,.2*s,.26*s,.05*s),c,**at(-.075)); add(rrect(-.07*s,.44*s,.14*s,.1*s,.03*s),'white',**at(-.09)); add(rect(-.1*s,.6*s,.2*s,.012*s),'white',**at(-.092))
def box(x,y,z,w,d,h,color,hn=None,top=None,side=None,yaw=0,lid=True):
    """a folded box: front, sides and top"""
    M=Matrix.Translation((x,y,z))@Matrix.Rotation(yaw,4,'Z')
    add(rect(-w/2,0,w,h),color,mat=M@Matrix.Translation((0,-d/2,0)),hinge=hn,jit=.003)
    for s in(-1,1): add(rect(-d/2,0,d,h),side or color,mat=M@Matrix.Translation((s*w/2,0,0))@Matrix.Rotation(s*math.pi/2,4,'Z'),hinge=hn,jit=.003)
    if lid: add(rect(-w/2,0,w,d),top or color,mat=M@Matrix.Translation((0,-d/2,h))@Matrix.Rotation(-math.pi/2,4,'X'),hinge=hn,jit=.003)
def flat(shape,color,x,y,z,yaw=0,hn=None,**k): add(shape,color,mat=Matrix.Translation((x,y,z))@Matrix.Rotation(yaw,4,'Z')@Matrix.Rotation(-math.pi/2,4,'X'),hinge=hn,**k)
def bunting(x0,z0,x1,z1,y,n,sag,hn=None):
    pts=[(x0+(x1-x0)*i/n,z0+(z1-z0)*i/n-sag*4*(i/n)*(1-i/n)) for i in range(n+1)]
    for a,b in zip(pts,pts[1:]): tube((a[0],y,a[1]),(b[0],y,b[1]),.008,'white',5,hn)
    for i,(x,z) in enumerate(pts[:-1]):
        x+= (x1-x0)/n/2; add([(-.11,0),(.11,0),(0,-.24)][::-1],['red','sun','teal','leaf','orange'][i%5],at=(x,y-.01,(z+pts[i+1][1])/2),rot=(R.uniform(-.15,.25),0,R.uniform(-.2,.2)),hinge=hn,jit=.003)

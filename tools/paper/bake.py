"""Bakes the light of one paper scene and writes the scene for the website. args: scene size samples gpu outdir"""
import sys,os,json,array,time,gzip
D=os.path.dirname(os.path.abspath(__file__)); a=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]
KD=os.path.join(D,'kach') if os.path.isdir(os.path.join(D,'kach')) else D
for f in('kit.py','s0.py','world.py'): exec(open(os.path.join(KD,f),encoding='utf8').read())
import numpy as np
names=a[0].split(','); SZ,SPP,GPU,OUT=int(a[1]),int(a[2]),a[3]=='1',a[4]; os.makedirs(OUT,exist_ok=True)
def pack(ps,size):
    pad=3; bb=[]
    for p in ps:
        used={i for f,k in zip(p['f'],p['k']) if k==0 for i in f}; u=[p['uv'][i] for i in used]; x0=min(q[0] for q in u); y0=min(q[1] for q in u); w=max(q[0] for q in u)-x0; h=max(q[1] for q in u)-y0
        k={'ground':.3,'sky':.16}.get(p['tag'],1.); bb.append((x0,y0,w*k,h*k,k))
    def tr(d):
        o=[None]*len(ps); x=y=row=0
        for i in sorted(range(len(ps)),key=lambda i:-min(bb[i][2],bb[i][3])):
            w,h=bb[i][2]*d,bb[i][3]*d; rot=h>w; 
            if rot: w,h=h,w
            w=int(w)+1+2*pad; h=int(h)+1+2*pad
            if w>size: return None
            if x+w>size: x=0; y+=row; row=0
            if y+h>size: return None
            o[i]=(x+pad,y+pad,rot); x+=w; row=max(row,h)
        return o
    lo,hi=5.,900.
    for _ in range(22):
        m=(lo+hi)/2
        if tr(m): lo=m
        else: hi=m
    return bb,tr(lo),lo
for n in names:
    P.clear(); H.clear(); A.clear(); R.seed(7); t0=time.time()
    s=start(GPU,SPP); globals()['scene'+n](); world(n); bb,o,d=pack(P,SZ); print(n,'parts',len(P),'texels per unit',round(d,1),flush=True)
    L=[]
    for p,b,q in zip(P,bb,o):
        l=[]
        for u,v in p['uv']:
            x,y=(u-b[0])*b[4]*d,(v-b[1])*b[4]*d
            if q[2]: x,y=y,x
            l.append(((q[0]+x+.5)/SZ,(q[1]+y+.5)/SZ))
        L.append(l)
    ob=build(); me=ob.data; me.materials.append(material()); lu=me.uv_layers.new(name='light'); me.uv_layers.active=lu; lu.active_render=False
    fi=0
    for p,l in zip(P,L):
        for f,k in zip(p['f'],p['k']):
            for li,vi in zip(me.polygons[fi].loop_indices,f): lu.data[li].uv=l[vi] if k==0 else (0,0)
            fi+=1
    gh=me.attributes.new('ghost','FLOAT','FACE'); gv=[]
    for p in P: gv+=[1. if str(p['h']).find('blk')>=0 else 0.]*len(p['f'])
    print(n,'ghost faces',int(sum(gv)),flush=True)
    if sum(gv):
        gh.data.foreach_set('value',gv); gt=me.materials[0].node_tree; no=gt.nodes; lk=gt.links; out=[x for x in no if x.type=='OUTPUT_MATERIAL'][0]; old=out.inputs[0].links[0].from_socket
        at=no.new('ShaderNodeAttribute'); at.attribute_name='ghost'; lp=no.new('ShaderNodeLightPath'); ad=no.new('ShaderNodeMath'); ad.operation='MAXIMUM'; mu=no.new('ShaderNodeMath'); mu.operation='MULTIPLY'; tr2=no.new('ShaderNodeBsdfTransparent'); mx=no.new('ShaderNodeMixShader')
        lk.new(lp.outputs['Is Shadow Ray'],ad.inputs[0]); lk.new(lp.outputs['Is Diffuse Ray'],ad.inputs[1]); lk.new(ad.outputs[0],mu.inputs[0]); lk.new(at.outputs['Fac'],mu.inputs[1]); lk.new(mu.outputs[0],mx.inputs[0]); lk.new(old,mx.inputs[1]); lk.new(tr2.outputs[0],mx.inputs[2]); lk.new(mx.outputs[0],out.inputs[0])
    img=bpy.data.images.new('b',SZ,SZ,float_buffer=True,alpha=True); img.colorspace_settings.name='Non-Color'; nt=me.materials[0].node_tree; tn=nt.nodes.new('ShaderNodeTexImage'); tn.image=img; nt.nodes.active=tn; tn.select=True
    bpy.context.view_layer.objects.active=ob; ob.select_set(True); bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},margin=4,margin_type='EXTEND',use_clear=True,uv_layer='light')
    px=np.empty(SZ*SZ*4,np.float32); img.pixels.foreach_get(px); px=px.reshape(SZ,SZ,4)[...,:3]; np.savez_compressed(os.path.join(OUT,f'l{n}.npz'),l=px.astype(np.float16))
    # the scene itself, one row per different corner
    me.calc_loop_triangles(); hn=list(H); rows={}; idx=[]; dat=[]
    for p,l in zip(P,L):
        h=hn.index(p['h'])+1 if p['h'] else 0; T0={'ground':3,'sky':4,'tint':5}.get(p['tag'],0)
        for f,k in zip(p['f'],p['k']):
            v=[Vector(p['v'][i]) for i in f]; nn=Vector((0,0,0))
            for i in range(len(v)): nn+=v[i-1].cross(v[i])
            nn=nn.normalized() if nn.length>0 else Vector((0,-1,0)); c=p['e'] if k==1 else p['c']; ids=[]
            for i in f:
                key=(*[round(x*3000) for x in p['v'][i]],round(l[i][0]*65535),round(l[i][1]*65535),*[max(-32767,min(32767,round(x*2000))) for x in p['uv'][i]],*[round(x*127) for x in nn],*[round(max(0,min(1,x))**.5*255) for x in c],h,1 if k==1 else T0)
                if key not in rows: rows[key]=len(dat); dat.append(key)
                ids.append(rows[key])
            tri=[(0,1,2)] if len(f)==3 else [tuple(t) for t in tessellate_polygon([v])] if len(f)>4 else [(0,1,2),(0,2,3)]
            for t in tri:
                x,y,z=(v[q] for q in t)
                if (y-x).cross(z-x).dot(nn)<0: t=t[::-1]
                idx+=[ids[q] for q in t]
    M=np.array(dat,np.int64); I=np.array(idx,np.int64); assert len(M)<65536,len(M)
    dl=lambda x,t:np.diff(x,prepend=0).astype(t).tobytes()
    b=b''.join([dl(M[:,i],np.int16) for i in range(3)]+[dl(M[:,i],np.uint16) for i in(3,4)]+[dl(M[:,i],np.int16) for i in(5,6)]+[dl(M[:,i],np.uint8) for i in range(7,15)]+[dl(I,np.int16)])
    open(os.path.join(OUT,f's{n}.bin'),'wb').write(gzip.compress(b,9))
    json.dump(dict(n=len(M),i=len(I),joints=[dict(name=k,**v) for k,v in H.items()],at=A),open(os.path.join(OUT,f's{n}.json'),'w')); print(n,'done',len(M),len(I)//3,round(time.time()-t0),'s',flush=True)

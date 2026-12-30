import numpy as np,cv2,sys,json,glob,os,shutil
src=sys.argv[1]; D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..',''); out={}
p=D+'src/data/scenes.json'
if os.path.exists(p): out=json.load(open(p))
for f in sorted(glob.glob(src+'/l*.npz')):
    n=os.path.basename(f)[1:-4]; L=np.load(f)['l'].astype(np.float32)
    lum=L.mean(2); m=lum>1e-4; hi=float(np.percentile(lum[m],99.7)); M=hi*1.12; print(n,L.shape,'max',round(M,2),'med',round(float(np.median(lum[m])),2))
    # fill the gaps between pieces so small pictures do not bleed black
    v=np.clip(L/M,0,1); mask=(~m).astype(np.uint8)
    s=v.copy(); w=m.astype(np.float32)
    for k in(3,7,15,31): 
        b=cv2.blur(s*w[...,None],(k,k)); c=cv2.blur(w,(k,k)); g=(w==0)&(c>0); s[g]=(b/np.maximum(c,1e-6)[...,None])[g]; w=np.maximum(w,g.astype(np.float32))
    s=cv2.GaussianBlur(s,(0,0),.7); e=(np.sqrt(s)*255+.5).astype(np.uint8)[::-1]   # first row is the top
    os.makedirs(D+'public/day',exist_ok=True); cv2.imwrite(D+f'public/day/l{n}.webp',cv2.cvtColor(e,cv2.COLOR_RGB2BGR),[cv2.IMWRITE_WEBP_QUALITY,int(sys.argv[2]) if len(sys.argv)>2 else 80])
    cv2.imwrite(D+f'public/day/l{n}-s.webp',cv2.cvtColor(cv2.resize(e,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA),cv2.COLOR_RGB2BGR),[cv2.IMWRITE_WEBP_QUALITY,78])
    shutil.copy(f'{src}/s{n}.bin',D+f'public/day/s{n}.bin'); j=json.load(open(f'{src}/s{n}.json')); j['max']=round(M,4)
    # light on open ground and sky with nothing in the way
    import gzip
    b=gzip.decompress(open(f'{src}/s{n}.bin','rb').read()); N=j['n']; o=0; cols=[]
    for t,k in(('i2',3),('u2',2),('i2',2),('u1',8)):
        for _ in range(k): a=np.frombuffer(b,t,N,o); o+=a.nbytes; cols.append(np.cumsum(a,dtype=a.dtype))
    for key,kind in(('ground',3),('sky',4)):
        q=cols[14]==kind; x=cols[3][q]/65535*2048; y=cols[4][q]/65535*2048; R=L[int(y.min())+3:int(y.max())-2,int(x.min())+3:int(x.max())-2]; l=R.mean(2); j[key]=[round(float(v),4) for v in np.median(R[l>np.percentile(l,70)],0)]
    print(n,'ground',j['ground'],'sky',j['sky'])
    for q in j['joints']: q.update({k:[round(x,4) for x in q[k]] for k in('p','d')})
    j['at']={k:[[round(x,3) for x in q] for q in v] for k,v in j['at'].items()}; out[n]=j
    print(n,os.path.getsize(D+f'public/day/l{n}.webp')//1024,'KB small',os.path.getsize(D+f'public/day/l{n}-s.webp')//1024,'KB mesh',os.path.getsize(D+f'public/day/s{n}.bin')//1024)
json.dump(out,open(p,'w'),separators=(',',':'))
# pivots that make the moves in the browser simpler
s=json.load(open(p))
for j in s.get('1',{}).get('joints',[]):
    if j['name']=='kid': j['p']=[1.85,.7,0]
json.dump(s,open(p,'w'),separators=(',',':'))

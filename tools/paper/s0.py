def tree(x,y,z,h,h0,seed,n=230,spread=1.15,flowers=34):
    r=random.Random(seed); hn=h0
    trunk=[(-.11,0),(.12,0),(.07,h*.35),(.2,h*.62),(.13,h*.66),(.03,h*.5),(.02,h*.72),(-.05,h*.72),(-.05,h*.5),(-.2,h*.68),(-.26,h*.63),(-.07,h*.36)]
    add(trunk,'bark',at=(x,y,z),hinge=hn,bend=curl(.03),grid=.2); add([(a*.8,b*.98) for a,b in trunk],'brown',at=(x+.02,y-.05,z),hinge=hn,bend=curl(.03),grid=.2)
    for i in range(n):
        a=r.uniform(0,2*math.pi); q=r.random()**.55; bx=x+spread*q*math.cos(a)*1.05; bz=z+h*.88+spread*.72*q*math.sin(a); by=y+r.uniform(-.34,.3)*(1.15-q)
        bilobed((bx,by,bz),r.uniform(.17,.29),r.uniform(-.7,.7),r.uniform(-.7,.35),r.uniform(-2.6,2.6),r.choice(['leaf','leaf','leaf2','dark','leaf2']),hn)
    for i in range(flowers):
        a=r.uniform(0,2*math.pi); q=r.random()**.6; flower((x+spread*q*math.cos(a),y-.36*(1.1-q)-.08,z+h*.88+spread*.7*q*math.sin(a)),r.uniform(.1,.15),r.uniform(-.5,.5),r.uniform(-.4,.3),r.choice(['rose','rose','pink']),hn)
def window(x,z,w,h,y,hn,sh='deep',op=.9):
    """shutters stand open on their own creases"""
    add(rect(-.03,-.03,w+.06,h+.06) ,'white',at=(x,y-.02,z),hinge=hn,holes=[rect(.03,.03,w/2-.045,h-.06),rect(w/2+.015,.03,w/2-.045,h-.06)],jit=.003)
    for s in(-1,1):
        M=Matrix.Translation((x+(0 if s<0 else w),y-.04,z))@Matrix.Rotation(-s*(math.pi-op) if s<0 else (math.pi-op)*-1,4,'Z')
        M=Matrix.Translation((x+(0 if s<0 else w),y-.04,z))@Matrix.Rotation(op*(1 if s<0 else -1),4,'Z')
        pw=w*.46; o=-pw if s<0 else 0
        add(rect(o,0,pw,h),sh,mat=M,hinge=hn,jit=.003); add(rect(o+.035,.04,pw-.07,h*.42),'sky',mat=M@Matrix.Translation((0,-.014,0)),hinge=hn,jit=.003,t=.008); add(rect(o+.035,h*.54,pw-.07,h*.38),'sky',mat=M@Matrix.Translation((0,-.014,0)),hinge=hn,jit=.003,t=.008)
def school(X=0):
    b=hinge('back',(X,2.6,0),t0=.0,t1=.45); m=hinge('main',(X,.9,0),t0=.12,t1=.62); c=hinge('mid',(X,.55,0),t0=.24,t1=.72); g=hinge('gate',(X,-1.05,0),t0=.42,t1=.9); t1=hinge('tree1',(X-3.1,-.15,0),t0=.34,t1=.86); t2=hinge('tree2',(X+3.25,.2,0),t0=.4,t1=.94); hl=hinge('hill',(X,1.9,0),t0=.05,t1=.5); hd=hinge('hedge',(X,-.6,0),t0=.5,t1=.95)
    # hills and far trees
    add([(-6.5,0),(6.5,0),(6.5,1.15)]+[(6.5-13*i/40,1.15+.42*math.sin(i*.33)+.2*math.sin(i*.8+1)) for i in range(41)],'leaf2',at=(X,2.35,0),hinge=b,bend=curl(.05),grid=.5)
    add([(-6.5,0),(6.5,0),(6.5,.8)]+[(6.5-13*i/40,.78+.32*math.sin(i*.41+2)+.14*math.sin(i*1.1)) for i in range(41)],'leaf',at=(X,1.95,0),hinge=hl,bend=curl(.05),grid=.5)
    for i,x in enumerate((-5.3,-4.5,-3.9,3.7,4.6,5.4)):
        s=.42+.13*(i%3); add([(-.03,-.5),(.03,-.5),(.03,0)]+[(p[0]*s,p[1]*s*1.25+s) for p in circle(0,0,1,18)][-5:]+[(p[0]*s,p[1]*s*1.25+s) for p in circle(0,0,1,18)][:14]+[(-.03,0)],['dark','leaf','dark'][i%3],at=(X+x,1.75,.5),hinge=hl,bend=curl(.04))
    # ---- the building, in layers
    W=5.0; y=.9
    ar=[arch(-2.32+i*.62,0,.44,.82) for i in range(3)]+[arch(.86+i*.62+.02,0,.44,.82) for i in range(3)]; wi=[rect(-2.26+i*.62,1.2,.34,.46) for i in range(3)]+[rect(.94+i*.62,1.2,.34,.46) for i in range(3)]
    add(rect(-2.5,0,W,1.98),'red',at=(X,y,0),hinge=m,holes=ar+wi,bend=curl(.03),grid=.4)
    add(rect(-2.46,0,W-.08,1.9),'sun',at=(X,y+.42,0),hinge=m,jit=0); add(rect(-2.46,1.12,W-.08,.7),'navy',at=(X,y+.16,0),hinge=m,jit=0)
    for i in range(6):   # doors along the corridor
        x=[-2.23,-1.61,-.99,.95,1.57,2.19][i]; add(rect(-.02,0,.3,.6),['teal','deep'][i%2],at=(X+x,y+.38,0),hinge=m,jit=.003)
    for a in ar:
        x0=a[0][0]; add([(x0-.05,0),(x0,0)]+arc(x0+.22,.6,.22,180,0,12)+[(x0+.44,0),(x0+.49,0)]+arc(x0+.22,.6,.285,0,180,14),'white',at=(X,y-.025,0),hinge=m,jit=.003)
    for a in wi: window(X+a[0][0],a[0][1],.34,.46,y,m,op=R.uniform(.55,1.15))
    add(rect(-2.56,.98,W+.12,.1),'white',at=(X,y-.05,0),hinge=m,jit=.004); add(scallop(-2.56,.99,W+.12,34,.05,.03),'cream',at=(X,y-.07,0),hinge=m,jit=.002)
    # roof: folded strips
    n=46
    for i in range(n):
        x=-2.62+5.24*i/n; w=5.24/n; v=[(X+x,y-.18,1.93),(X+x+w/2,y-.215,1.955),(X+x+w,y-.18,1.93),(X+x+w,y+.5,2.32),(X+x+w/2,y+.465,2.345),(X+x,y+.5,2.32)]
        P.append(dict(v=v,f=[(0,1,4,5),(1,2,3,4)],k=[0,0],uv=[(0,0),(.05,0),(.1,0),(.1,.8),(.05,.8),(0,.8)],c=col('brick'),e=col('white'),h=m,tag=''))
    # middle block with the bell
    y=.55; gb=[(-.82,0),(.82,0),(.82,2.12),(.98,2.12),(.98,2.22),(.5,2.52),(.42,2.52),(.42,2.95)]+arc(0,2.95,.42,0,180,14,.4)+[(-.42,2.52),(-.5,2.52),(-.98,2.22),(-.98,2.12),(-.82,2.12)]
    add(gb,'white',at=(X,y,0),hinge=c,holes=[arch(-.36,0,.72,1.12),arch(-.23,2.6,.46,.56),circle(0,1.92,.235,26)],bend=curl(.02),grid=.4)
    add(rect(-.8,0,1.6,2.1),'cream',at=(X,y+.3,0),hinge=c,jit=0); add(arch(-.44,0,.88,1.22),'red',at=(X,y-.03,0),hinge=c,holes=[arch(-.35,0,.7,1.12)],jit=.003)
    for s in(-1,1):
        M=Matrix.Translation((X+s*.35,y+.02,0))@Matrix.Rotation(s*-.95+ (0),4,'Z'); o=0 if s<0 else -.34
        add(rect(o,0,.34,1.0),'deep',mat=M,hinge=c,jit=.003); add(rect(o+.05,.1,.24,.32),'sky',mat=M@Matrix.Translation((0,-.015,0)),hinge=c,jit=.002,t=.008); add(rect(o+.05,.52,.24,.4),'sky',mat=M@Matrix.Translation((0,-.015,0)),hinge=c,jit=.002,t=.008)
    add(circle(0,1.92,.27,30),'sun',at=(X,y-.03,0),hinge=c,holes=[circle(0,1.92,.215,30)],jit=.002); add(circle(0,1.92,.225,30),'white',at=(X,y-.012,0),hinge=c,jit=.002)
    for a,l,w in((28,.15,.02),(-62,.11,.026)): add([(-w/2,-.03),(w/2,-.03),(w/3,l),(-w/3,l)],'black',mat=Matrix.Translation((X,y-.045,1.92))@Matrix.Rotation(math.radians(a),4,'Y'),hinge=c,jit=0,t=.006)
    for i in range(12): a=math.radians(30*i); add(circle(.18*math.sin(a),1.92+.18*math.cos(a),.011,7),'red',at=(X,y-.03,0),hinge=c,jit=0,t=.006)
    bell=[(-.15,0),(.15,0),(.13,.05),(.1,.1),(.085,.22)]+arc(0,.24,.075,0,180,8)+[(-.085,.22),(-.1,.1),(-.13,.05)]
    add(bell,'sun',at=(X,y+.05,2.68),hinge=c,jit=.002); add(circle(0,-.02,.035,10),'orange',at=(X,y+.03,2.68),hinge=c,jit=0)
    add([(-.92,1.42),(.92,1.42),(.92,1.63),(-.92,1.63)],'deep',at=(X,y-.06,0),hinge=c,jit=.004,tag='name'); 
    for s in(-1,1): add(rect(s*.68-.08,0,.16,1.4),'cream',at=(X,y-.03,0),hinge=c,jit=.004); add(rect(s*.68-.11,1.3,.22,.08),'red',at=(X,y-.05,0),hinge=c,jit=.004); add(rect(s*.68-.11,0,.22,.1),'red',at=(X,y-.05,0),hinge=c,jit=.004)
    for i in range(3): add(rect(-.62+.05*i,0,1.24-.1*i,.075*(i+1)),['grey','steel','white'][i],at=(X,y-.42+.13*i,0),hinge=c,jit=.003)
    # flag
    tube((X+1.62,.1,0),(X+1.62,.1,3.1),.022,'white',hinge=c)
    for i,q in enumerate(('saff','white','indg')):
        z=2.98-.15*i; add(rect(0,-.15,.68,.15),q,at=(X+1.645,.1,z),hinge=c,jit=.002,bend=lambda x,zz:.05*math.sin(x*9),grid=.07)
    add(circle(.34,2.755,.056,24),'navy',at=(X+1.645,.082,0),hinge=c,holes=[circle(.34,2.755,.046,24)],jit=0,t=.004,bend=lambda x,zz:.05*math.sin(x*9),grid=.03)
    for i in range(12): add([(-.003,.006),(.003,.006),(.003,.05),(-.003,.05)],'navy',mat=Matrix.Translation((X+1.985,.076+.05*math.sin(3.06),2.755))@Matrix.Rotation(math.radians(30*i),4,'Y'),hinge=c,jit=0,t=.004)
    # hedge, gate, path
    for a,b in((-4.2,-.95),(.95,4.2)):
        n=int((b-a)/.26); add(scallop(0,0,b-a,n,-.13,-.34)[::-1],'dark',at=(X+a,-.6,.34),hinge=hd,bend=curl(.04),grid=.3); add([(p[0]+.1,p[1]*.72) for p in scallop(0,0,b-a-.2,n-1,-.13,-.34)[::-1]],'leaf',at=(X+a,-.72,.24),hinge=hd,bend=curl(.04),grid=.3)
    for s in(-1,1):
        add(rect(-.17,0,.34,1.02),'red',at=(X+s*.92,-1.05,0),hinge=g,jit=.004); add(rect(-.22,1.0,.44,.09),'white',at=(X+s*.92,-1.08,0),hinge=g,jit=.004); add(circle(0,1.18,.1,20),'sun',at=(X+s*.92,-1.05,0),hinge=g,jit=.003); add(rect(-.11,.12,.22,.72),'white',at=(X+s*.92,-1.075,0),hinge=g,holes=[rect(-.08,.15,.16,.66)],jit=.002)
        M=Matrix.Translation((X+s*.75,-1.05,0))@Matrix.Rotation(-s*1.05,4,'Z'); gx=-.7 if s>0 else 0
        add([(gx,.05),(gx+.7,.05),(gx+.7,.78 if s<0 else .6)]+arc(gx+.35,.66,.35,0,180,10,.16)[1:-1]+[(gx,.6)],'deep',mat=M,hinge=g,holes=[rect(gx+.05+.092*i,.12,.045,.46) for i in range(7)],jit=.002)
    tree(X-3.1,-.15,0,2.35,t1,3); tree(X+3.25,.2,0,2.05,t2,8,n=190,spread=1.0,flowers=24)
    for i in range(26): # fallen flowers and leaves
        x=R.uniform(-4.4,4.4); y=R.uniform(-2.3,-.9)
        if abs(x)<.9: continue
        (bilobed((X+x,y,.02),R.uniform(.12,.18),R.uniform(0,6),-1.35,0,R.choice(['leaf','leaf2','lime'])) if i%3 else flower((X+x,y,.03),.1,R.uniform(0,6),-1.4))

def scene0():
    school(0); anchor('name',-.92,1.42,1.84,.21,.48); anchor('gate',-1.3,0,2.6,1.3,-1.1)
    fan(-2.55,3.2,3.9,.78,'sun',30,.1,color2='orange',hinge=hinge('sun',(-2.55,3.3,3.0),a=90,t0=.2,t1=.7)); add(circle(0,0,.36,30),'sun',at=(-2.55,3.05,3.9),hinge='sun')
    clouds([(-4.2,3.15,1.7,.0),(.9,4.35,1.8,.3),(3.4,3.45,1.5,.1)])
def clouds(l):
    for i,(x,z,cw,q) in enumerate(l):
        n=hinge('cloud%d'%i,(x,3-q,8),a=0,t0=.1,t1=.8,mode='drop'); add(cloud(-cw/2,0,cw,cw*.5),'white',at=(x,3.0-q,z),bend=curl(.05),grid=.3,hinge=n); tube((x,3.0-q,z+.3),(x,3.0-q,9),.006,'white',6,n)
CL=['Nursery','LKG','UKG']+[str(i) for i in range(1,13)]
def wall(hn,lower,upper,z=1.45,trim='white',top=5.2,y=2.2,x0=-5,x1=5,holes=()):
    add(rect(x0,z,x1-x0,top-z),upper,at=(0,y,0),hinge=hn,jit=0,holes=[h for h in holes],bend=curl(.03),grid=.6); add(rect(x0,0,x1-x0,z+.02),lower,at=(0,y-.03,0),hinge=hn,jit=0,bend=curl(.02),grid=.6); add(rect(x0,z-.03,x1-x0,.09),trim,at=(0,y-.06,0),hinge=hn,jit=.004); add(rect(x0,0,x1-x0,.16),trim,at=(0,y-.06,0),hinge=hn,jit=.004)
def scene1():   # the wall by the door: how tall is your child
    w=hinge('wall',(0,2.2,0),t0=0,t1=.5); r=hinge('ruler',(0,1.9,0),t0=.3,t1=.8); d=hinge('door',(2.6,2,0),t0=.25,t1=.75); b=hinge('bags',(-2.6,1.9,0),t0=.4,t1=.95); k=hinge('kid',(1.02,.6,0),a=90,t0=.55,t1=1)
    wall(w,'sky','cream',1.5,holes=[])
    # the height strip: a stem that puts out a leaf for every class
    add(rrect(-.36,.0,.72,4.5,.1),'white',at=(0,2.06,0),hinge=r,jit=.006,bend=curl(.03),grid=.4)
    for i in range(43): add(rect(-.36,.2+.1*i,.2 if i%5==0 else .1,.014),'red',at=(0,2.035,0),hinge=r,jit=0,t=.006)
    add([(.12,0),(.2,0),(.185,4.25),(.155,4.25)],'leaf',at=(-.05,2.03,0),hinge=r,bend=curl(.02,2))
    for i in range(15):
        z=.62+.255*i; s=-1 if i%2 else 1; c=['sun','orange','rose','teal','leaf2'][i%5]
        q=[(0,-.115),(.92,-.115),(1.03,0),(.92,.115),(0,.115)]; q=q if s>0 else [(-a,e) for a,e in reversed(q)]
        add(q,c,at=(s*.3,1.99,z),hinge=r,jit=.004,rot=(0,R.uniform(-.02,.02),-s*.1)); bilobed((.11,1.98,z-.03),.17,0,-.3,s*1.1,'leaf2',r)
        M=Matrix.Translation((s*.3,1.98,z))@Matrix.Rotation(-s*.1,4,'Z'); anchor('c%d'%i,0 if s>0 else -.98,-.12,.98,.24,0,M)
    for i in range(7): flower((R.uniform(-.2,.3),1.95,4.35+R.uniform(-.1,.25)),.15,R.uniform(-.5,.5),-.1,'rose',r)
    # the child, cut from the same paper
    fig(1.85,.7,0,1.9,1,False,k,back=False,seed=3)
    # door
    add(rect(2.55,0,1.75,3.35),'brown',at=(0,2.08,0),hinge=d,holes=[rect(2.68,.0,1.49,3.2)]); add(rect(2.66,0,1.53,3.22),'navy',at=(0,2.14,0),hinge=d,jit=0)
    M=Matrix.Translation((4.17,2.03,0))@Matrix.Rotation(.75,4,'Z'); add(rect(-1.46,.03,1.46,3.14),'red',mat=M,hinge=d); [add(rect(-1.3,.2+1.02*i,1.14,.84),'brick',mat=M@Matrix.Translation((0,-.02,0)),hinge=d,holes=[rect(-1.22,.28+1.02*i,.98,.68)] if i<2 else []) for i in range(3)]; add(circle(-1.32,1.6,.055,14),'sun',mat=M@Matrix.Translation((0,-.04,0)),hinge=d)
    add(rect(2.75,3.5,1.35,.36),'deep',at=(0,2.05,0),hinge=d,tag='sign'); anchor('sign',2.75,3.5,1.35,.36,2.02)
    # bags on hooks and shoes below
    add(rect(-4.6,2.55,3.1,.2),'brown',at=(0,2.06,0),hinge=b)
    for i,c in enumerate(('sun','teal','red','leaf')):
        x=-4.2+.76*i; tube((x,2.04,2.66),(x,1.86,2.7),.025,'white',8,b); add(rrect(x-.27,1.5,.54,.82,.13),c,at=(0,1.9,0),hinge=b,bend=curl(.04)); add(rrect(x-.2,1.56,.4,.32,.07),'white' if i%2 else 'cream',at=(0,1.86,0),hinge=b); add(rrect(x-.27,2.0,.54,.3,.12),c,at=(0,1.84,0),hinge=b); add(rect(x-.03,1.88,.06,.2),'brown',at=(0,1.81,0),hinge=b); add(arc(x,2.3,.12,0,180,10,.4)+arc(x,2.3,.08,180,0,10,.35),'brown',at=(0,1.88,0),hinge=b)
    for i in range(7):
        x=-4.45+.46*i; 
        for s in(0,.16): add([(0,0),(.13,0),(.13,.1),(.08,.12),(.06,.2),(0,.2)],['black','brown','black','white'][i%4],at=(x+s,1.55-.1*(i%2),.0),hinge=b,jit=.003)
def scene2():   # assembly
    b=hinge('back',(0,2.6,0),t0=0,t1=.45); g=hinge('stage',(0,1.5,0),t0=.15,t1=.6); m=hinge('mast',(0,1.2,0),t0=.3,t1=.75)
    add([(-5,0),(5,0),(5,1.9)]+[(5-10*i/30,1.9+.3*math.sin(i*.45)) for i in range(31)],'leaf2',at=(0,2.75,0),hinge=b,bend=curl(.05),grid=.5)
    add(rect(-5,0,10,1.35),'red',at=(0,2.4,0),hinge=b,holes=[arch(-4.7+i*.86,0,.62,1.05) for i in range(11)],bend=curl(.03),grid=.5); add(rect(-5,0,10,1.3),'sun',at=(0,2.62,0),hinge=b,jit=0); add(rect(-5,1.3,10,.12),'white',at=(0,2.36,0),hinge=b)
    # stage with steps
    box(0,1.3,0,3.4,.9,.42,'deep',g,top='cream',side='navy'); add(scallop(-1.7,.36,3.4,17,.1,.07),'white',at=(0,.82,0),hinge=g)
    add(rect(-1.9,.4,3.8,2.5),'white',at=(0,1.72,0),hinge=g,jit=.006,bend=curl(.03),grid=.4); add(rect(-1.78,.52,3.56,2.26),'sky2',at=(0,1.69,0),hinge=g,jit=.004); anchor('banner',-1.7,1.78,3.4,.95,1.66)
    fan(0,1.6,2.95,.5,'orange',22,.07,0,180,g,'sun'); bunting(-4.6,3.3,-1.85,2.95,1.6,9,.28,g); bunting(1.85,2.95,4.6,3.3,1.6,9,.28,g)
    fig(-1.15,1.1,.42,1.05,2,True,g,back=False,seed=1,top='orange',bot='leaf'); fig(1.15,1.1,.42,1.1,1,False,g,back=False,seed=4,top='white',bot='brown'); 
    tube((-.78,1.0,.42),(-.78,1.0,1.18),.014,'black',7,g); add(circle(0,0,.05,12),'black',at=(-.78,.98,1.22),hinge=g)
    tube((3.1,1.2,0),(3.1,1.2,4.5),.03,'white',10,m)
    for i,q in enumerate(('saff','white','indg')): add(rect(0,-.2,.92,.2),q,at=(3.13,1.2,4.35-.2*i),hinge=m,jit=.002,bend=lambda x,zz:.06*math.sin(x*7),grid=.08)
    add(circle(.46,4.05,.075,24),'navy',at=(3.13,1.178,0),hinge=m,holes=[circle(.46,4.05,.062,24)],jit=0,t=.005,bend=lambda x,zz:.06*math.sin(x*7),grid=.04)
    for i in range(12): add([(-.004,.008),(.004,.008),(.004,.066),(-.004,.066)],'navy',mat=Matrix.Translation((3.59,1.172+.06*math.sin(3.22),4.05))@Matrix.Rotation(math.radians(30*i),4,'Y'),hinge=m,jit=0,t=.004)
    # rows of children, seen from behind, three with boards
    n=0
    for r,(y,h,cnt,dx) in enumerate(((.25,.86,9,.62),(-.55,.94,8,.66),(-1.4,1.02,7,.74))):
        hr=hinge('row%d'%r,(0,y,0),t0=.45+.14*r,t1=.75+.12*r)
        for i in range(cnt):
            x=(i-(cnt-1)/2)*dx+R.uniform(-.04,.04); fig(x,y+R.uniform(-.05,.05),0,h*R.uniform(.95,1.05),n*7%4,(i+r)%2==0,hr,True,seed=n); n+=1
    hb=hinge('boards',(0,-1.9,0),t0=.75,t1=1)
    for i,(x,c) in enumerate(((-1.42,'sun'),(0,'white'),(1.42,'rose'))):
        z=[1.12,1.0,1.12][i]; tube((x,-1.9,.0),(x,-1.9,z+.1),.022,'brown',8,hb); add(rrect(x-.6,z,1.2,.66,.06),c,at=(0,-1.95,0),hinge=hb); anchor('b%d'%i,x-.57,z+.03,1.14,.6,-1.97)
    clouds([(-3.4,4.2,1.5,.1)])
def scene3():   # classroom, from a child's seat
    w=hinge('wall',(0,2.2,0),t0=0,t1=.5); bb=hinge('board',(0,2,0),t0=.2,t1=.65); t=hinge('teacher',(0,1.2,0),t0=.35,t1=.8); d=hinge('desk',(0,-1.7,0),t0=.5,t1=.95)
    wall(w,'teal','cream',1.25,holes=[rect(-4.75,1.9,1.5,1.7),rect(3.25,1.9,1.5,1.7)])
    for x in(-4.0,4.0):
        add(rect(x-.8,1.85,1.6,1.8),'sky2',at=(0,2.5,0),hinge=w,jit=0); add(circle(x+.2,2.1,.55,20),'leaf',at=(0,2.42,0),hinge=w); add(circle(x-.5,1.95,.4,20),'leaf2',at=(0,2.38,0),hinge=w); add(rect(x-.83,1.82,1.66,1.86),'white',at=(0,2.12,0),hinge=w,holes=[rect(x-.73,1.92,.68,1.66),rect(x+.05,1.92,.68,1.66)])
    add(rect(-2.35,1.5,4.7,2.35),'brown',at=(0,2.1,0),hinge=bb); add(rect(-2.24,1.61,4.48,2.13),'slate',at=(0,2.06,0),hinge=bb,jit=.002); anchor('board',-2.12,1.7,4.24,1.95,2.04); add(rect(-2.35,1.42,4.7,.1),'kraft',at=(0,1.94,0),hinge=bb)
    for i,c in enumerate(('white','sun','rose')): add(rect(-1.6+.2*i,1.52,.15,.045),c,at=(0,1.92,0),hinge=bb,jit=.002)
    add(rect(1.4,1.52,.42,.14),'brown',at=(0,1.9,0),hinge=bb); add(rect(1.4,1.5,.42,.05),'grey',at=(0,1.89,0),hinge=bb)
    bunting(-4.9,4.25,4.9,4.25,1.95,17,.32,w)
    # letters along the wall
    for i,c in enumerate(('red','sun','leaf','orange','deep')): add(rrect(-.25,-.21,.5,.42,.05),c,at=(-1.5+.75*i,2.08,4.12),hinge=bb,rot=(0,R.uniform(-.09,.09),0)); anchor('l%d'%i,-1.75+.75*i,3.91,.5,.42,2.05)
    teacher(2.75,1.2,0,2.35,t); box(-2.9,1.2,0,1.5,.6,.95,'kraft',t,top='brown',side='brown'); 
    add(circle(-3.1,1.42,.3,26),'sky',at=(0,.95,0),hinge=t); [add(o,'leaf2',at=(0,.93,0),hinge=t) for o in(cloud(-3.32,1.36,.3,.2),cloud(-3.08,1.2,.24,.2),cloud(-3.15,1.52,.26,.15))]; add(arc(-3.1,1.42,.35,-70,110,16)+arc(-3.1,1.42,.32,110,-70,16),'sun',at=(0,.92,0),hinge=t); add([(-3.3,.95),(-2.9,.95),(-3.05,1.1),(-3.15,1.1)],'sun',at=(0,.93,0),hinge=t)
    for i,c in enumerate(('red','deep','sun','leaf')): add(rect(-2.72,.95+.085*i,.6-.04*i,.085),c,at=(0,.94,0),hinge=t)
    # our own desk, close
    dz=.78; flat(rect(-2.6,0,5.2,1.35),'kraft',0,-2.5,dz,0,d,grid=.6,bend=curl(.015)); add(rect(-2.6,dz-.3,5.2,.3),'brown',at=(0,-2.5,0),hinge=d)
    for x in(-2.4,2.3): add(rect(x,0,.14,dz-.2),'brown',at=(0,-2.4,0),hinge=d)
    # three things on the desk: book, register, chalk box
    for i,(x,c,cc) in enumerate(((-1.65,'red','sun'),(0,'deep','white'),(1.65,'leaf','cream'))):
        o=hinge('thing%d'%i,(x,-1.55,dz),a=62,t0=.62+.1*i,t1=.9+.05*i)
        if i==0:
            for s in(-1,1): M=Matrix.Translation((x,-1.55,dz+.03))@Matrix.Rotation(s*.45,4,'Z')@Matrix.Rotation(-.35,4,'X'); add(rrect(0 if s>0 else -.62,0,.62,.86,.03),c,mat=M@Matrix.Translation((0,.03,0)),hinge=o); add(rect(.02 if s>0 else -.58,.04,.56,.78),'white',mat=M,hinge=o); [add(rect(.09 if s>0 else -.5,.6-.13*j,.4,.03),'grey',mat=M@Matrix.Translation((0,-.012,0)),hinge=o,jit=0,t=.005) for j in range(4)]
        if i==1:
            M=Matrix.Translation((x,-1.55,dz+.03))@Matrix.Rotation(-.4,4,'X'); add(rrect(-.5,0,1,.92,.04),c,mat=M,hinge=o); add(rrect(-.36,.5,.72,.27,.03),cc,mat=M@Matrix.Translation((0,-.02,0)),hinge=o); add(rect(-.5,0,.1,.92),'navy',mat=M@Matrix.Translation((0,-.02,0)),hinge=o); [add(circle(-.24+.16*j,.28,.05,12),['sun','red','leaf','white'][j],mat=M@Matrix.Translation((0,-.02,0)),hinge=o) for j in range(4)]
        if i==2:
            box(x,-1.5,dz,.86,.4,.34,'white',o,lid=False,side='cream'); add(rrect(x-.3,dz+.08,.6,.18,.03),'leaf',at=(0,-1.72,0),hinge=o); [tube((x-.34+.098*j,-1.5+.05*(j%2),dz+.1),(x-.34+.098*j+R.uniform(-.03,.03),-1.5+.05*(j%2),dz+.62+R.uniform(-.1,.08)),.036,['white','sun','rose','sky','white'][j%5],9,o) for j in range(8)]
        anchor('t%d'%i,x-.62,dz-.02,1.24,1.0,-1.75)

def teacher(x,y,z,s,hn,top='rose',sari='red'):
    at=lambda dy:dict(at=(x,y+dy,z),hinge=hn,jit=.004*s); sk='#a56b45'
    add([(-.13*s,0),(.13*s,0),(.1*s,.3*s),(.085*s,.5*s),(-.085*s,.5*s),(-.1*s,.3*s)],sari,**at(0)); [add([((i*.045-.006)*s,.01*s),((i*.045+.006)*s,.01*s),((i*.03+.004)*s,.46*s),((i*.03-.004)*s,.46*s)],'brick',**at(-.018)) for i in(-2,-1,0,1,2)]
    for q in(-1,1): M=Matrix.Translation((x+q*.1*s,y+.006,z+.71*s))@Matrix.Rotation(math.radians(180-q*14),4,'Y'); add(rrect(-.024*s,0,.048*s,.29*s,.022*s),sk,mat=M,hinge=hn); add(rect(-.034*s,-.01*s,.068*s,.13*s),top,mat=M@Matrix.Translation((0,-.012,0)),hinge=hn)
    add([(-.09*s,.46*s),(.09*s,.46*s),(.115*s,.7*s),(.05*s,.745*s),(-.05*s,.745*s),(-.115*s,.7*s)],top,**at(-.02)); add([(-.095*s,.44*s),(.0*s,.44*s),(.12*s,.7*s),(.07*s,.735*s),(-.04*s,.6*s)],sari,**at(-.045)); add([(-.095*s,.44*s),(-.06*s,.44*s),(.1*s,.72*s),(.07*s,.735*s)],'sun',**at(-.058))
    add(rect(-.025*s,.7*s,.05*s,.08*s),sk,**at(-.01)); add(circle(0,.99*s,.055*s,18),'black',**at(.02)); add(circle(0,.89*s,.115*s,24,.12*s),'black',**at(.0)); add(circle(0,.865*s,.098*s,24,.108*s),sk,**at(-.03)); add(arc(0,.875*s,.103*s,185,-5,16,.108*s)+arc(0,.97*s,.1*s,-25,-155,10,.045*s),'black',**at(-.045)); add(circle(0,.905*s,.011*s,10),'red',**at(-.06))
def scene4a():   # toy corner
    w=hinge('wall',(0,2.2,0),t0=0,t1=.5); f=hinge('shelf',(0,1.9,0),t0=.2,t1=.65); r=hinge('rug',(0,0,0),t0=.3,t1=.6,a=0); t=hinge('toys',(0,-.2,0),t0=.45,t1=.95)
    wall(w,'sun','cream',1.3,holes=[rect(-4.5,1.86,1.9,1.48)]); add(rect(-4.6,1.75,2.1,1.7),'white',at=(0,2.1,0),hinge=w,holes=[rect(-4.48,1.87,.9,1.46),rect(-3.46,1.87,.84,1.46)]); add(rect(-4.55,1.8,2,1.6),'sky2',at=(0,2.4,0),hinge=w,jit=0); fan(-3.2,2.35,2.9,.3,'orange',18,.05,color2='sun',hinge=w)
    bunting(-4.8,4.3,4.8,4.3,1.95,17,.35,w)
    add(rect(1.2,.0,3.2,2.9),'white',at=(0,1.95,0),hinge=f,holes=[rect(1.32+i*1.02,.12+j*.93,.92,.8) for i in range(3) for j in range(3)]); add(rect(1.25,.05,3.1,2.8),'teal',at=(0,2.14,0),hinge=f,jit=0)
    for j in range(3):
        for i in range(3):
            x=1.78+i*1.02; z=.14+j*.93; k=(i*2+j)%5
            if k==0: [add(rect(x-.3+.15*q,z,.12,.5+.05*(q%2)),['red','sun','deep','leaf'][q],at=(0,2.0,0),hinge=f) for q in range(4)]
            elif k==1: add(circle(x,z+.27,.27,24),'red',at=(0,2,0),hinge=f); add(arc(x,z+.27,.27,-30,210,16,.09)+arc(x,z+.27,.27,210,-30,16,.02),'white',at=(0,1.97,0),hinge=f)
            elif k==2: [add([(x-.28+.05*q,z+.12*q),(x+.28-.05*q,z+.12*q),(x+.24-.05*q,z+.12*q+.11),(x-.24+.05*q,z+.12*q+.11)],['red','orange','sun','leaf','deep'][q],at=(0,2,0),hinge=f) for q in range(5)]
            elif k==3: add(rect(x-.3,z+.1,.6,.25),'deep',at=(0,2,0),hinge=f); add(rect(x-.05,z+.3,.32,.22),'red',at=(0,1.99,0),hinge=f); [add(circle(x+q,z+.09,.09,14),'black',at=(0,1.97,0),hinge=f) for q in(-.18,.18)]
            else: add(rrect(x-.22,z,.44,.42,.12),'kraft',at=(0,2,0),hinge=f); add(circle(x,z+.5,.18,18),'kraft',at=(0,1.98,0),hinge=f); [add(circle(x+q,z+.65,.07,12),'brown',at=(0,2.0,0),hinge=f) for q in(-.14,.14)]
    flat(circle(0,0,2.5,48,1.3),'red',0,-.2,.012,hn=r); flat(circle(0,0,2.15,48,1.1),'cream',0,-.2,.028,hn=r); flat(circle(0,0,1.8,48,.92),'teal',0,-.2,.044,hn=r)
    # blocks: a tower the visitor builds
    for i,(c,cc) in enumerate((('red','white'),('sun','red'),('deep','sun'),('leaf','white'),('orange','cream'))):
        o=hinge('blk%d'%i,(0,-.5,0),a=0,t0=.9,t1=1,mode='free'); x=[.0,.03,-.04,.02,-.01][i]; z=.05+.62*i; box(x,-.45,z,.6,.6,.6,c,o,yaw=[.18,-.12,.1,-.2,.14][i]); M=Matrix.Translation((x,-.45,z))@Matrix.Rotation([.18,-.12,.1,-.2,.14][i],4,'Z')@Matrix.Translation((0,-.315,0)); add(rect(-.22,.08,.44,.44),cc,mat=M,hinge=o,jit=.003); anchor('k%d'%i,-.22,.08,.44,.44,-.01,M)
    fig(-1.75,-.1,0,1.25,1,True,t,back=False,seed=1); fig(1.8,-.2,0,1.2,3,False,t,back=False,seed=4,arm=1)
def scene4b():   # library
    w=hinge('wall',(0,2.2,0),t0=0,t1=.5); f=hinge('shelf',(0,1.9,0),t0=.2,t1=.7); t=hinge('front',(0,-.4,0),t0=.45,t1=.95); wall(w,'leaf','cream',1.2)
    add(rect(-3.6,0,7.2,4.0),'brown',at=(0,1.9,0),hinge=f,holes=[rect(-3.45+i*2.33,.15+j*.95,2.2,.82) for i in range(3) for j in range(4)]); add(rect(-3.5,.05,7,3.9),'navy',at=(0,2.14,0),hinge=f,jit=0); add(rect(-3.75,3.95,7.5,.14),'bark',at=(0,1.85,0),hinge=f); anchor('banner',-2.1,4.12,4.2,.75,1.85)
    r=random.Random(4); star={(1,1):0,(0,2):1,(2,2):2,(1,3):3,(2,1):4}
    for i in range(3):
        for j in range(4):
            x=-3.4+i*2.33; z=.16+j*.95; e=x+2.1; sp=x+.95 if (i,j) in star else None; done=False
            while x<e-.1:
                if sp and not done and x>=sp:
                    q=star[(i,j)]; o=hinge('book%d'%q,(x+.13,1.9,z),a=0,t0=.9,t1=1,mode='free'); add(rect(0,0,.27,.76),['red','sun','sky','orange','rose'][q],at=(x,1.82,z),hinge=o,jit=.002); add(rect(.03,.55,.21,.1),'white',at=(x,1.8,z),hinge=o,jit=0); add(circle(.135,.2,.07,14),'white',at=(x,1.8,z),hinge=o,jit=0); anchor('k%d'%q,x-.09,z-.02,.45,.82,1.78); x+=.3; done=True; continue
                bw=r.uniform(.09,.17); h=r.uniform(.5,.74); add(rect(0,0,bw,h),r.choice(['red','deep','teal','leaf','brick','kraft','orange','dark','cream','navy','sun']),at=(x,1.98+r.uniform(-.03,.05),z),hinge=f,jit=.002,rot=(0,r.uniform(0,.05) if r.random()<.2 else 0,0)); 
                if r.random()<.6: add(rect(.01,h*.7,bw-.02,.05),'white',at=(x,1.94,z),hinge=f,jit=0,t=.006)
                x+=bw+.012
    box(-1.9,-.3,0,2.0,.8,.62,'kraft',t,top='sun',side='brown'); [flat(rect(-.3,-.2,.6,.4),c,-2.2+.03*i,-.3,.65+.075*i,.1*i,t,t=.07) for i,c in enumerate(('red','teal','deep'))]
    fig(2.1,-.2,0,1.75,2,True,t,back=True,seed=2)
    for s in(-1,1): tube((1.05+s*.3,.9,0),(1.05+s*.22,1.6,2.9),.035,'sun',8,t)
    for i in range(6): tube((1.05-.28,.98+.11*i,.38+.42*i),(1.05+.28,.98+.11*i,.38+.42*i),.03,'orange',8,t)
def scene4c():   # science room
    w=hinge('wall',(0,2.2,0),t0=0,t1=.5); f=hinge('shelf',(0,1.95,0),t0=.2,t1=.65); d=hinge('desk',(0,-1.2,0),t0=.35,t1=.85); wall(w,'deep','sky2',1.2)
    add(rect(-1.75,2.2,3.5,1.75),'white',at=(0,2.08,0),hinge=f); anchor('banner',-1.65,2.3,3.3,1.55,2.05)
    for s in(-1,1):
        for j in(0,1):
            z=1.9+1.05*j; add(rect(s*3.2-1.05,z,2.1,.09),'brown',at=(0,1.9,0),hinge=f); 
            for i in range(4):
                x=s*3.2-.8+.53*i; c=['red','sun','leaf','orange','teal','rose'][(i+j*3+s)%6]
                if (i+j)%2: add([(x-.2,z+.1),(x+.2,z+.1),(x+.06,z+.42),(x+.06,z+.66),(x-.06,z+.66),(x-.06,z+.42)],'white',at=(0,1.92,0),hinge=f); add([(x-.17,z+.12),(x+.17,z+.12),(x+.1,z+.3),(x-.1,z+.3)],c,at=(0,1.89,0),hinge=f)
                else: add(rrect(x-.14,z+.1,.28,.46,.04),'white',at=(0,1.92,0),hinge=f); add(rect(x-.11,z+.13,.22,.24),c,at=(0,1.89,0),hinge=f); add(rect(x-.15,z+.55,.3,.07),'grey',at=(0,1.9,0),hinge=f)
    # planets on threads
    for x,z,r0,c in((-3.6,4.35,.2,'orange'),(-2.4,4.5,.32,'sun'),(2.3,4.5,.26,'teal'),(3.5,4.35,.18,'red')): add(circle(x,z,r0,24),c,at=(0,1.4,0),hinge=f); tube((x,1.4,z+r0),(x,1.4,9),.006,'white',5,f)
    add([(x*.5-2.4,z*.12+4.5) for x,z in circle(0,0,1,30)],'cream',at=(0,1.36,0),hinge=f,holes=[[(x*.4-2.4,z*.075+4.52) for x,z in circle(0,0,1,30)]])
    dz=1.0; flat(rect(-3.1,0,6.2,1.5),'white',0,-1.75,dz,0,d,grid=.6,bend=curl(.01)); add(rect(-3.1,0,6.2,dz),'teal',at=(0,-1.72,0),hinge=d,bend=curl(.02),grid=.5); [add(rect(-2.95+1.52*i,.14,1.36,.68),'deep',at=(0,-1.75,0),hinge=d) for i in range(4)]; [add(rect(-2.4+1.52*i,.6,.26,.06),'white',at=(0,-1.78,0),hinge=d) for i in range(4)]
    # three jars of colour and one empty flask in the middle
    for i,(x,c) in enumerate(((-2.15,'red'),(-1.15,'sun'),(1.35,'sky'))):
        o=hinge('jar%d'%i,(x,-1.1,dz+.9),d=(0,1,0),a=0,t0=.9,t1=1,mode='free'); add([(x-.27,dz),(x+.27,dz),(x+.27,dz+.68),(x+.34,dz+.76),(x-.3,dz+.76),(x-.27,dz+.7)],'white',at=(0,-1.08,0),hinge=o); add([(x-.22,dz+.04),(x+.22,dz+.04),(x+.22,dz+.5),(x+.07,dz+.53),(x-.08,dz+.49),(x-.22,dz+.51)],c,at=(0,-1.12,0),hinge=o); anchor('k%d'%i,x-.36,dz-.04,.72,.9,-1.14)
    o=hinge('flask',(.1,-1.1,dz),a=62,t0=.6,t1=1); add([(-.42,0),(.42,0),(.46,.06),(.13,.72),(.13,1.05),(.18,1.1),(-.18,1.1),(-.13,1.05),(-.13,.72),(-.46,.06)],'white',at=(.1,-1.05,dz),hinge=o); add([(-.37,.05),(.37,.05),(.17,.45),(.04,.49),(-.08,.44),(-.17,.46)],'grey',at=(.1,-1.09,dz),hinge=o); P[-1]['tag']='tint'
    fig(2.5,-.4,0,2.05,0,False,d,back=False,seed=3,top='white'); add(rect(-.18,1.72,.36,.12),'sky',at=(2.5,-.55,0),hinge=d)
def scene5():   # lunch: the tiffin and the diary
    w=hinge('back',(0,2.4,0),t0=0,t1=.45); f=hinge('trees',(0,1.4,0),t0=.15,t1=.6); m=hinge('mat',(0,0,0),a=0,t0=.3,t1=.6)
    add([(-5,0),(5,0),(5,1.7)]+[(5-10*i/30,1.7+.35*math.sin(i*.4+1)) for i in range(31)],'leaf2',at=(0,2.6,0),hinge=w,bend=curl(.05),grid=.5); add([(-5,0),(5,0),(5,1.0)]+[(5-10*i/30,1.05+.25*math.sin(i*.55)) for i in range(31)],'leaf',at=(0,2.2,0),hinge=w,bend=curl(.05),grid=.5)
    tree(-2.7,1.3,0,3.0,f,11,n=250,spread=1.5,flowers=34)
    # bench and children eating far back
    for i,x in enumerate((3.15,3.85)): fig(x,.9,0,1.75,i+1,i%2==1,f,back=False,seed=i+1)
    flat(rect(-2.9,-1.6,5.8,2.6),'red',0,-.6,.012,.0,m,bend=curl(.02),grid=.5); [flat(rect(-2.9+.6*i,-1.6,.12,2.6),'white',0,-.6,.03,0,m,jit=0) for i in range(1,10)]; [flat(rect(-2.9,-1.6+.5*j,5.8,.1),'white',0,-.6,.034,0,m,jit=0) for j in range(1,5)]
    # tiffin: three tiers that lift apart
    X=-1.25; Y=-.9; r0=.62
    def ring(z,h,c,o,food=None):
        n=22; v=[];uv=[];fs=[]
        for i in range(n+1): a=2*math.pi*i/n; v+=[(X+r0*math.cos(a),Y+r0*math.sin(a),z),(X+r0*math.cos(a),Y+r0*math.sin(a),z+h)]; uv+=[(i*r0*2*math.pi/n,0),(i*r0*2*math.pi/n,h)]
        for i in range(n): fs.append((2*i,2*i+2,2*i+3,2*i+1))
        P.append(dict(v=v,f=fs,k=[0]*n,uv=uv,c=col(c),e=col('white'),h=o,tag='')); 
        for q in(.05,h-.07): P.append(dict(v=[((x-X)*1.02+X,(y-Y)*1.02+Y,z+(q if (i%2==0) else q+.03)) for i,(x,y,_) in enumerate(v)],f=fs,k=[0]*n,uv=uv,c=col('white'),e=col('white'),h=o,tag=''))
        flat(circle(0,0,r0-.01,30),food or c,X,Y,z+h-.07,0,o)
    foods=[('sun','leaf'),('orange','red'),('cream','white')]
    for i in range(3):
        o=hinge('tier%d'%i,(X,Y,.06+.4*i),a=0,t0=.5+.1*i,t1=.8+.08*i,mode='free'); z=.06+.4*i; ring(z,.36,'steel',o,'cream'); r=random.Random(i)
        if i==0: [flat(circle(0,0,.44-.02*q,24),'kraft',X+.03*q,Y,z+.31+.025*q,0,o) for q in range(4)]; [flat(circle(0,0,.05,8),'brown',X+r.uniform(-.3,.3),Y+r.uniform(-.3,.3),z+.42,0,o,t=.006) for q in range(9)]
        if i==1: [flat(circle(0,0,.09,10),r.choice(['orange','leaf','sun','red']),X+r.uniform(-.38,.38),Y+r.uniform(-.38,.38),z+.31+r.uniform(0,.06),r.uniform(0,3),o) for q in range(34)]
        if i==2: flat(circle(0,0,.5,26),'white',X,Y,z+.33,0,o); [flat([(0,0),(.24,.06),(.26,.16),(.04,.12)],r.choice(['orange','leaf2','rose']),X+r.uniform(-.35,.2),Y+r.uniform(-.35,.25),z+.36,r.uniform(0,6),o) for q in range(12)]
    o=hinge('lid',(X,Y,1.26),a=0,t0=.8,t1=1,mode='free'); ring(1.26,.14,'steel',o,'steel'); add(arc(X,1.4,.3,0,180,12,.34)+arc(X,1.4,.23,180,0,12,.26),'grey',at=(0,Y,0),hinge=o); anchor('tiffin',X-.7,.05,1.4,1.65,Y-.65)
    # clips on the sides
    # diary
    o=hinge('diary',(1.35,-1.0,.05),a=60,t0=.6,t1=1); M=Matrix.Translation((1.35,-1.0,.08))@Matrix.Rotation(-.5,4,'X')
    for s in(-1,1): add(rrect(0 if s>0 else -1.12,0,1.12,1.62,.05),'deep',mat=M@Matrix.Rotation(s*.12,4,'Z')@Matrix.Translation((0,.04,0)),hinge=o); add(rect(.02 if s>0 else -1.05,.05,1.03,1.5),'white',mat=M@Matrix.Rotation(s*.12,4,'Z'),hinge=o)
    anchor('left',-1.03,.07,1.0,1.46,-.01,M@Matrix.Rotation(-.12,4,'Z')); anchor('right',.03,.07,1.0,1.46,-.01,M@Matrix.Rotation(.12,4,'Z')); tube(tuple(M@Vector((.5,-.16,.1))),tuple(M@Vector((1.25,-.2,.45))),.035,'red',8,o)
    clouds([(2.6,3.7,1.7,.1),(-.2,4.3,1.3,.3)])
def bus(x,y,z,c,o,n):
    s=1.0; add(rrect(x-1.15,z+.2,2.3,.98,.16),c,at=(0,y-.3,0),hinge=o,holes=[rrect(x-1.0+.42*i,z+.66,.36,.36,.05) for i in range(4)]+[rrect(x+.72,z+.36,.32,.68,.05)],jit=.003); add(rrect(x-1.12,z+.22,2.24,.92,.14),'sky2',at=(0,y-.24,0),hinge=o,jit=0); add(rrect(x-1.15,z+.2,2.3,.98,.16),c,at=(0,y+.3,0),hinge=o)
    add(rect(x-1.15,z+.5,1.8,.06),'white',at=(0,y-.32,0),hinge=o,jit=.002); flat(rrect(x-1.13,-.3,2.26,.6,.1),'white',0,y,z+1.17,0,o); add(rect(-.3,0,.6,.9),c,mat=Matrix.Translation((x+1.15,y,z+.22))@Matrix.Rotation(math.pi/2,4,'Z'),hinge=o); add(rect(x+.74,z+.38,.28,.64),'white',at=(0,y-.27,0),hinge=o,holes=[rect(x+.79,z+.62,.18,.34)])
    for q in(-.68,.62):
        for dy in(-.33,.3): add(circle(x+q,z+.2,.2,24),'black',at=(0,y+dy,0),hinge=o,jit=.002); add(circle(x+q,z+.2,.1,16),'white',at=(0,y+dy-.02,0),hinge=o,jit=.002)
    for i in range(3): add(circle(x-.82+.42*i,z+.8,.1,14),['#8a5637','#a56b45','#6e4129'][i],at=(0,y-.262,0),hinge=o); add(arc(x-.82+.42*i,z+.82,.105,0,180,10),'black',at=(0,y-.27,0),hinge=o)
def scene6():   # the last bell: buses
    w=hinge('back',(0,2.5,0),t0=0,t1=.45); h=hinge('houses',(0,1.6,0),t0=.15,t1=.65); g=hinge('sign',(2.35,-1.7,0),t0=.55,t1=1); hr=hinge('road',(0,0,0),a=0,t0=.2,t1=.5)
    add([(-5,0),(5,0),(5,1.5)]+[(5-10*i/30,1.55+.4*math.sin(i*.37)) for i in range(31)],'leaf',at=(0,2.7,0),hinge=w,bend=curl(.05),grid=.5)
    r=random.Random(6); x=-4.9; i=0
    while x<4.5:
        W=r.uniform(1.05,1.5); H=r.uniform(1.5,2.7); c=['rose','sun','sky2','cream','teal','orange','white'][i%7]; W=min(W,4.95-x); y=1.7+.18*(i%2); k=max(2,int(W/.45)); rows=max(1,int((H-.7)/.6)); hol=[rect(x+(W-k*.4)/2+.06+j*.4,.85+.58*q,.27,.34) for j in range(k) for q in range(rows) if .85+.58*q+.4<H]
        add(rect(x,0,W-.06,H),c,at=(0,y,0),hinge=h,holes=hol); add(rect(x+.03,.6,W-.12,H-.7),'navy',at=(0,y+.12,0),hinge=h,jit=0); add(rect(x-.04,H,W+.02,.1),'white',at=(0,y-.03,0),hinge=h)
        if i%3==0: add([(x-.05,H+.1),(x+W,H+.1),(x+W/2,H+.62)],'brick',at=(0,y-.01,0),hinge=h)
        elif i%3==1: add(rrect(x+W*.5,H+.1,.4,.42,.06),'black',at=(0,y+.05,0),hinge=h)
        else: tube((x+.25,y,H+.1),(x+.25,y,H+.75),.012,'black',6,h); add(rect(x+.12,H+.66,.26,.02),'black',at=(0,y,0),hinge=h)
        add(rect(x+W*.35,0,.32,.55),['deep','red','brown'][i%3],at=(0,y-.02,0),hinge=h); add(scallop(x+W*.35-.1,.64,.52,4,.06,.1),['red','teal','leaf'][i%3],at=(0,y-.08,0),hinge=h); x+=W; i+=1
    flat(rect(-5,-1.75,10,3.05),'slate',0,0,.012,0,hr,jit=0); [flat(rect(-4.9+1.0*i,-.05,.55,.09),'white',0,-.32,.03,0,hr) for i in range(10)]; [flat(rect(-5,y0,10,.1),'white',0,0,.03,0,hr,jit=0) for y0 in(-1.7,1.2)]
    o=hinge('bus',(-1.2,-.5,0),a=0,t0=.6,t1=1,mode='free'); k=len(P); bus(-1.2,-.5,.02,'sun',o,0); anchor('bus',-2.25,.26,1.68,.27,-.83)
    for p in P[k:]:
        if max(abs(p['c'][q]/col('sun')[q]-1) for q in range(3))<.12: p['tag']='tint'
    tube((2.35,-1.75,0),(2.35,-1.75,2.35),.04,'white',10,g); add(rrect(1.45,2.0,1.8,1.35,.1),'white',at=(0,-1.82,0),hinge=g); add(rrect(1.53,2.08,1.64,1.19,.07),'deep',at=(0,-1.85,0),hinge=g); anchor('stop',1.58,2.12,1.54,1.1,-1.87)
    fig(1.35,-1.9,0,1.15,1,True,g,back=True,seed=2); fig(3.2,-1.9,0,1.2,2,False,g,back=True,seed=4)
    clouds([(-2.9,3.9,1.7,.1),(.6,4.5,1.3,.3)])
def scene7():   # the school bag
    w=hinge('wall',(0,2.2,0),t0=0,t1=.5); d=hinge('desk',(0,.2,0),t0=.15,t1=.6); b=hinge('bag',(0,.1,.02),t0=.3,t1=.85); wall(w,'rose','cream',1.35,holes=[rect(2.5,2.06,1.7,1.52)]); add(rect(2.4,1.95,1.9,1.75),'white',at=(0,2.1,0),hinge=w,holes=[rect(2.52,2.07,.78,1.5),rect(3.4,2.07,.78,1.5)]); add(rect(2.45,2,1.8,1.65),'orange',at=(0,2.42,0),hinge=w,jit=0); fan(3.1,2.36,2.35,.42,'sun',20,.05,hinge=w); add(circle(3.9,2.0,.5,20),'dark',at=(0,2.32,0),hinge=w)
    add(circle(-3.35,3.0,.52,32),'red',at=(0,2.08,0),hinge=w); add(circle(-3.35,3.0,.43,32),'white',at=(0,2.05,0),hinge=w); [add([(-.02,-.04),(.02,-.04),(.012,l),(-.012,l)],'black',mat=Matrix.Translation((-3.35,2.02,3.0))@Matrix.Rotation(math.radians(a),4,'Y'),hinge=w,jit=0) for a,l in((58,.22),(-20,.33))]
    flat(rect(-3.6,-1.7,7.2,3.0),'leaf2',0,.2,.012,0,d); flat(rect(-3.4,-1.5,6.8,2.6),'cream',0,.2,.03,0,d)
    # the bag, open at the top
    add(rrect(-1.42,.0,2.84,3.0,.55),'brick',at=(0,.42,0),hinge=b,bend=curl(.03),grid=.3); add(arc(0,2.9,.42,0,180,16,.62)+arc(0,2.9,.3,180,0,16,.48),'brown',at=(0,.46,0),hinge=b)
    # three papers waiting inside
    for i,(c,x,y,z,a) in enumerate((('white',-.72,.28,1.28,-.09),('sun',.02,.2,1.5,.02),('sky2',.72,.12,1.22,.1))):
        o=hinge('slip%d'%i,(x,y,0),a=0,t0=.8,t1=1,mode='free'); M=Matrix.Translation((x,y,z))@Matrix.Rotation(a,4,'Y'); add(rect(-.5,-.75,1.0,2.15),c,mat=M,hinge=o,bend=curl(.02)); add(rect(-.4,1.12,.8,.12),['red','deep','leaf'][i],mat=M@Matrix.Translation((0,-.018,0)),hinge=o); [add(rect(-.4,.98-.13*j,.8-.18*(j%3),.03),'grey',mat=M@Matrix.Translation((0,-.018,0)),hinge=o,jit=0,t=.005) for j in range(8)]; anchor('s%d'%i,-.5,.25,1.0,1.15,-.03,M)
    add(rrect(-1.5,0,3.0,2.05,.5),'red',at=(0,-.12,0),hinge=b,bend=lambda x,z:-.16*math.cos(x*1.0)+.05*noise.noise((x,z,2)),grid=.25); add(rrect(-1.05,.18,2.1,1.12,.28),'brick',at=(0,-.36,0),hinge=b,bend=lambda x,z:-.06*math.cos(x*1.4),grid=.25); add(rrect(-.98,.98,1.96,.42,.2),'red',at=(0,-.47,0),hinge=b,bend=lambda x,z:-.05*math.cos(x*1.4),grid=.25)
    for s in(-1,1): add(rect(s*.55-.07,.75,.14,.42),'brown',at=(0,-.56,0),hinge=b); add(rrect(s*.55-.1,.7,.2,.18,.03),'sun',at=(0,-.59,0),hinge=b); add(rrect(s*1.56-.22,.1,.44,1.1,.18),'brick',at=(0,.1,0),hinge=b)
    add(rrect(-.42,1.5,.84,.36,.05),'white',at=(0,-.33,0),hinge=b); anchor('tag',-.4,1.51,.8,.34,-.35); bilobed((1.02,-.42,1.62),.34,0,-.1,.4,'leaf',b); flower((1.22,-.46,1.7),.17,0,-.1,'rose',b)
    o=hinge('stuff',(2.4,-.6,0),t0=.5,t1=1); [tube((2.1+.14*i,-.6,.3),(2.02+.18*i,-.6,1.25+.1*(i%2)),.045,['sun','red','deep','leaf'][i],9,o) for i in range(4)]; add(rrect(1.98,0,.78,.72,.08),'teal',at=(0,-.72,0),hinge=o); [add(rect(-2.95+.04*i,.17*i,1.2-.08*i,.17),c,at=(0,-.7,0),hinge=o) for i,c in enumerate(('deep','sun','red','white'))]; add(circle(-2.4,.98,.27,24),'red',at=(0,-.72,0),hinge=o); add([(-2.42,1.2),(-2.37,1.2),(-2.33,1.4),(-2.38,1.41)],'brown',at=(0,-.74,0),hinge=o); bilobed((-2.36,-.76,1.26),.16,0,0,1.2,'leaf',o)

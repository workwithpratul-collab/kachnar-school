VIEW={'0':(8.2,4.6,1.95,1.35),'1':(6.6,5.2,2.3,1.7),'2':(6.6,5.0,2.05,1.5),'3':(6.2,4.7,2.15,1.9),'4a':(6.4,4.6,2.1,1.2),'4b':(6.6,5,2.4,1.7),'4c':(6.6,4.9,2.35,2.0),'5':(6.4,4.6,2.0,1.9),'6':(7.0,4.7,2.1,1.6),'7':(6.6,4.7,2.05,1.7)}
SUN={'0':((-38,-38),(1,.86,.68),4.6),'1':((-34,-30),(1,.9,.76),4.2),'2':((-26,-34),(1,.93,.82),4.6),'3':((-24,-30),(1,.95,.88),4.2),'4a':((-18,-36),(1,.95,.88),4.3),'4b':((-14,-38),(1,.95,.88),4.3),'4c':((-14,-38),(1,.96,.9),4.3),'5':((12,-46),(1,.95,.86),4.6),'6':((38,-32),(1,.82,.6),4.8),'7':((40,-28),(1,.8,.6),4.6)}
def world(n):
    flat(rect(-5,-9.5,10,13),'white',0,0,0,jit=0); P[-1]['tag']='ground'
    prof=[(3.35+.6*math.sin(math.pi/2*i/8),.6-.6*math.cos(math.pi/2*i/8)) for i in range(9)]+[(3.95,9)]
    strip([((5,y,z),(-5,y,z)) for y,z in prof],0,0,'sky'); P[-1]['tag']='sky'
    (ax,ay),c,e=SUN.get(n,SUN['0']); L=bpy.data.lights.new('s','SUN'); L.energy=e; L.color=c; L.angle=math.radians(7); o=bpy.data.objects.new('s',L)
    d=Vector((-math.sin(math.radians(ax)),1*math.cos(math.radians(ax)),-math.tan(math.radians(-ay)))) ; o.rotation_euler=d.to_track_quat('-Z','Y').to_euler(); bpy.context.scene.collection.objects.link(o)

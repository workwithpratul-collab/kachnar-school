import sys,os
D=os.path.dirname(os.path.abspath(__file__)); exec(open(D+'/kit.py').read())
s=start(False,96); s.render.film_transparent=True
B=[(-.95,0),(.95,0),(1.02,.1),(.8,.42),(.66,.95),(.6,1.42)]+arc(0,1.42,.6,0,180,18,.62)+[(-.6,1.42),(-.66,.95),(-.8,.42),(-1.02,.1)]
add(circle(0,-.1,.2,24),'red',at=(0,.12,0)); add(rect(-.045,-.1,.09,.4),'brown',at=(0,.1,0))
add(B,'orange',at=(0,.1,0),bend=curl(.02)); add([(a*.955,b*.965+.02) for a,b in B],'sun',at=(0,0,0),bend=lambda x,z:-.10*math.cos(x*1.4)+.02*noise.noise((x,z,1)),grid=.15)
add([(-.9,.16),(.9,.16),(.86,.28),(-.86,.28)],'red',at=(0,-.1,0),bend=lambda x,z:-.06*math.cos(x*1.4),grid=.15); add([(-.6,1.28),(.6,1.28),(.595,1.38),(-.595,1.38)],'red',at=(0,-.1,0),bend=lambda x,z:-.06*math.cos(x*1.4),grid=.15)
add([(-.44,.5),(-.3,.5),(-.27,1.1),(-.36,1.1)],'cream',at=(0,-.14,0)); add(circle(0,2.12,.2,26),'red',at=(0,.05,0),holes=[circle(0,2.12,.11,20)]); bilobed((.42,-.2,.62),.5,0,-.05,.5,'leaf',fold=.25); flower((.62,-.27,.72),.27,0,-.1,'rose')
ob=build(); ob.data.materials.append(material()); area_light((-3,-5,5),(0,0,1),1.2,420,(1,.95,.86)); area_light((4,-5,2),(0,0,1),4,60,(.8,.9,1)); s.world.node_tree.nodes['Background'].inputs[1].default_value=.7
camera((0,-9,1.05),(0,0,1.03),85); s.render.resolution_x=540; s.render.resolution_y=600; s.camera.data.sensor_fit='VERTICAL'; s.camera.data.lens=78; s.render.filepath='/tmp/bell.png'; bpy.ops.render.render(write_still=True)

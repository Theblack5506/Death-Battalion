import server as g
g.add(1,'Pilot')
p=g.players[1]
g.pickup(p,6)
assert g.accuracy(p)==0
p.update(heat=1,f=1)
hip=g.accuracy(p)
p['ads']=True
assert g.accuracy(p)<hip*.4
p['duck']=1
assert g.accuracy(p)<hip*.2
p.update(x=6.5,y=7.5,a=1.57,slide_angle=0,slide=.5,fire=True)
g.step(.033,1)
assert p['x']>6.5 and abs(p['shotPose'][3]-1.57)<.04
p.update(fire=False,f=0)
for i in range(12):g.step(.033,2+i*.033)
assert p['heat']==0
print('ADS, crouching, slide aim, burst recovery passed')

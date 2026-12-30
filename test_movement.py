import server as g
import math
g.players.clear()
g.add(1,'A')
g.add(2,'B')
a,b=g.players.values()
a.update(x=2.5,y=2.5,a=0)
b.update(x=3.5,y=2.5,a=math.pi)
assert g.open_ray((2.5,2.5,.94),(3.95,2.5,.94))
assert not g.open_ray((2.5,2.5,.6),(3.95,2.5,.6))
a.update(x=6.5,y=6.5)
b.update(x=8.5,y=6.5)
assert g.impact(a,b,0,10)
g.ability(b,'crouch')
g.pose(b,.2)
assert not g.impact(a,b,0,10)
g.ability(a,'crouch')
g.pose(a,.2)
assert not g.impact(a,b,0,10)
a.update(y=7.5)
b.update(y=7.5)
assert g.impact(a,b,0,10)
g.ability(a,'jump')
g.pose(a,.3)
assert a['z']>.6 and not a['crouch']
v=a['vz']
g.ability(a,'jump')
assert a['vz']==v
g.pose(a,.5)
assert a['z']==0 and not a['vz']
a.update(x=6.5,y=3.77)
g.ability(a,'right')
g.pose(a,.2)
assert g.eyes(a)[1]<4
g.ability(a,'left')
g.pose(a,.25)
assert a['lean']==-1
g.ability(a,'left')
g.pose(a,.2)
assert not a['lean']
a.update(x=1.5,y=1.5)
b.update(x=3.5,y=1.5)
assert not g.impact(a,b,0,10)
a['pitch']=math.atan2(-.34,2)
assert g.impact(a,b,0,10)
print('Passed vertical aiming, low cover, crouch, jump and collision-limited peek')


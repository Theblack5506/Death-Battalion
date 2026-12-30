import math
import server as g

def setup():
    g.players.clear()
    g.new_round()
    g.add(1,'A')
    g.add(2,'B')
    a,b=g.players.values()
    a.update(x=1.5,y=1.5,a=0)
    b.update(x=5.5,y=1.5,a=0)
    return a,b

for w,(base,delay,reach,angles) in enumerate(g.weapons):
    for zone,h in [('head',.96),('body',.68),('legs',.25)]:
        a,b=setup()
        a.update(weapon=w,armed=True,fire=True,pitch=math.atan2(h-.94,4))
        assert g.impact(a,b,0,reach)==zone
        g.step(.033,20)
        assert a['hitZone']==zone and a['mag'][w]==g.mag_sizes[w]-1
        if w!=2:
            expected={'head':base*2,'body':base,'legs':int(.75*base+.5)}[zone]
            assert b['hp']==max(0,150-expected),(w,zone,b)
        assert abs(a['cool']-20-delay)<.001
a,b=setup()
a.update(weapon=7,armed=True,fire=True)
g.ability(b,'shield')
g.step(.033,1)
assert b['hp']==150 and b['shield']==3 and not a['headKills']
g.step(.033,1.2)
assert b['hp']==81
g.step(.033,1.4)
assert b["hp"]==9
g.step(.033,1.6)
assert not b['hp'] and a['headKills']==1 and a['score']==1 and a['killZone']=='head'
g.new_round()
assert a['headKills']==0
for duck in (0,1):
    for lean in (-1,0,1):
        a,b=setup()
        b.update(duck=duck,crouch=bool(duck),lean=lean,peek=lean)
        ex,ey,eh=g.eyes(b)
        ray=math.atan2(ey-a['y'],ex-a['x'])
        a['pitch']=math.atan2(eh-.94,math.hypot(ex-a['x'],ey-a['y']))
        assert g.impact(a,b,ray,22)=='head'
        if lean: assert not g.impact(a,b,0,22)
a,b=setup()
a.update(x=6.5,y=6.5)
b.update(x=8.5,y=6.5)
assert g.impact(a,b,0,22)=='head'
a['pitch']=math.atan2(-.3,2)
assert not g.impact(a,b,0,22)
print('Passed nine weapons, three hit zones, shields, crouch, peek, low cover and headshot kills')

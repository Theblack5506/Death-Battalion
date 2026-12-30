import math
import server as g

def place(x,y,a=0):
    g.players.clear()
    g.add(1,'Scout')
    p=g.players[1]
    p.update(x=x,y=y,a=a)
    return p

def travel(p,kind):
    assert g.traversal(p)['kind']==kind
    g.ability(p,'jump')
    p['fire']=True
    for n in range(30):
        g.step(.033,n*.033)
        assert p['z']>=g.support(p['x'],p['y'])
        assert not p['shots']
        if not p['move']: break
    assert not p['move']
    p['fire']=False

p=place(6.45,6.5)
travel(p,'vault')
assert p['x']>8 and p['z']==0
p=place(2.55,5.5)
travel(p,'climb')
assert p['z']==1.29
p.update(a=math.pi/2,f=1)
for n in range(9):g.step(.033,n*.033)
assert p['z']==1.29 and p['y']>6
g.ability(p,'crouch')
assert p['crouch']
p['a']=math.pi
g.ability(p,'jump')
assert p['vz']>0
for n in range(36):g.step(.033,n*.033)
assert p['z']==0
p=place(2.55,2.5)
travel(p,'climb')
assert p['z']==.81
travel(p,'climb')
assert p['z']==1.29
p=place(4.6,4.5)
assert g.traversal(p) is None
p=place(1.3,5.5,math.pi)
assert g.traversal(p) is None
print('Passed vault, climbing, connected roofs, crouch and jump above ground, landing and blocked walls')


import server as g
from test_weapons import shot
assert shot(4,10)==(85,.68)
assert shot(5,10)==(110,1.55)
g.players.clear()
for i in range(1,4): g.add(i,str(i))
a,b,c=g.players.values()
g.pickup(a,0)
a.update(x=1.5,y=1.5,a=0)
g.ability(a,'frag')
g.ability(a,'frag')
assert len(g.frags)==1 and a['grenades']==1
for i in range(50): g.update_frags(.033,i*.033)
assert 5<g.frags[0]['x']<14
def blast(x,y):
    a['throwWait']=0
    a['grenades']=1
    g.frags.clear()
    g.ability(a,'frag')
    g.frags[0].update(x=x,y=y,z=.045,vx=0,vy=0,vz=0,life=.01)
    g.update_frags(.033,10)
    assert a['grenades']==0
b.update(x=4.5,y=5.5)
blast(2.6,5.5)
assert b['hp']==150
b.update(x=2.5,y=5.5)
c.update(x=2.4,y=5.5)
g.ability(b,'shield')
blast(2.6,5.5)
assert b['hp']==105 and not b['shield'] and c['hp']==150
blast(2.6,5.5)
assert not b['hp'] and a['score']==1
g.new_round()
assert not g.frags and a['grenades']==2
print('Passed sniper damage and cadence, grenade throw, cooldown, cover, shield, friendly fire, scoring and reset')

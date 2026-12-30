import server as g
g.add(1,'Medic')
p=g.players[1]
assert p['hp']==150
def wait(n):
    for _ in range(n): g.step(.05,10)
g.ability(p,'medkit')
assert not p['healing']
g.drain(p,100)
g.ability(p,'bandage')
wait(39)
assert p['hp']==50
wait(1)
assert p['hp']==80 and p['bandage']==2
g.ability(p,'medkit')
wait(80)
g.drain(p,10)
wait(20)
assert p['hp']==70 and p['medkit']==1
g.ability(p,'bandage')
p['fire']=True
wait(1)
assert not p['healing'] and p['bandage']==2
p['fire']=False
g.ability(p,'medkit')
wait(99)
assert p['hp']==70
wait(1)
assert p['hp']==150 and not p['medkit']
g.drain(p,5)
g.ability(p,'bandage')
wait(40)
assert p['hp']==150
g.spawn(p)
assert (p['bandage'],p['medkit'],p['hp'])==(3,1,150)
print('Healing timing, interruptions, supplies, cap and respawn passed')

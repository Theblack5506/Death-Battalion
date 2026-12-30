import server as g
g.add(1,'Runner')
p=g.players[1]
p.update(x=6.5,y=7.5,f=1,r=0,a=0,sprint=True)
g.ability(p,'crouch')
assert p['slide'] and p['crouch']
p['a']=1.57
g.ability(p,'jump')
assert not p['vz']
for i in range(16):g.step(.033,i*.033)
assert p['x']>8.3 and abs(p['y']-7.5)<.1 and p['crouch'] and not p['slide']
g.ability(p,'crouch')
g.ability(p,'crouch')
assert not p['slide']
print('Slide, aim independence and cooldown passed')

import server as g
g.players.clear()
for i in range(1,9): g.add(i,str(i))
assert [p['team'] for p in g.players.values()]==[0,1]*4
for p in g.players.values():
    g.ability(p,'shield')
    g.drain(p,40)
    assert p['shield']==35 and p['hp']==150
    g.drain(p,50)
    assert p['hp']==135 and p['recharge']==12
    g.ability(p,'shield')
    assert not p['shield']
for _ in range(121): g.step(.1,10)
p=g.players[1]
g.ability(p,'shield')
for _ in range(41): g.step(.1,11)
assert not p['shield'] and p['recharge']>11
p.update(x=2.5,y=1.5,a=0)
g.ability(p,'dash')
g.step(.033,12)
assert p['x']>2.75 and p['recovery']>3
g.players[3].update(x=3.5,y=1.5)
g.players[2].update(x=4.5,y=1.5,hp=25)
g.scores[0]=39
p.update(armed=True,fire=True,dash=0)
g.step(.033,13)
assert g.players[3]['hp']==135 and g.scores[0]==40 and g.intermission
for _ in range(51): g.step(.1,14)
assert not g.intermission and g.scores==[0,0]
g.players.clear()
g.add(1,'Test')
g.add(0,'Bot')
p,b=g.players.values()
for y in range(1,14):
    p.update(x=1.5,y=y+.5,hp=100)
    b.update(x=13.5,y=14.5-y)
    for n in range(400):
        g.step(.033,n*.033)
        if b['fire']: break
    assert b['fire'],y
print('Passed teams, shield absorption, recharge, expiry, dash, friendly fire, victory, round restart and 13 bot routes')

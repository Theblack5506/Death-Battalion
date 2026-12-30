import server as g
for field in (g.crossdock,g.harbor_map()):
    g.arena=field
    g.players.clear()
    g.new_round()
    for i in (1,2,3):g.add(i,str(i))
    a,b,c=g.players.values()
    g.strike(a,b,100,0)
    assert b['hp']==150 and not a['hits']
    g.pickup(b,0)
    b['fire']=True
    b['pitch']=.9
    g.step(.05,1)
    assert not b['guard']
    b['fire']=False
    g.strike(a,b,110,2)
    for _ in range(59):g.recovery_tick(b,.1)
    assert b['hp']==40
    for _ in range(60):g.recovery_tick(b,.1)
    assert b['hp']==75
    g.strike(c,b,80,9)
    assert a['assists']==1 and c['score']==1 and g.scores==[1,0]
    g.spawn(b)
    g.recovery_tick(b,5)
    assert not g.protected(b)
    g.strike(a,b,25,21)
    g.strike(c,b,150,30)
    assert a['assists']==1
    g.spawn(b)
    b['x']=7
    g.recovery_tick(b,.01)
    assert b['guard']==0
    g.new_round()
    assert not a['assists']
print('Spawn protection, recovery cap, timed assists and reset passed')

import server as g
for field in [g.crossdock,g.harbor_map()]:
    g.arena=field
    g.control=True
    g.players.clear()
    g.new_round()
    g.add(1,'Blue')
    g.add(2,'Red')
    g.add(3,'Blue 2')
    p,q,r=g.players.values()
    x,y=g.zone_center()
    p.update(x=x,y=y)
    r.update(x=x,y=y)
    g.objective(2)
    assert g.scores==[2,0] and p['held']==r['held']==2
    q.update(x=x,y=y)
    g.objective(3)
    assert g.zone_owner==-2 and g.scores==[2,0]
    g.strike(p,q,100,1,'head')
    assert p['score']==1 and g.scores==[2,0] and g.feed[0]['head']
    g.objective(25)
    assert g.zone_center()!=(x,y) and g.scores==[27,0]
    g.scores[0]=59
    p['x'],p['y']=g.zone_center()
    g.objective(1)
    assert g.intermission and g.scores==[60,0]
    g.step(5,10)
    assert not g.intermission and g.scores==[0,0] and not g.feed and p['held']==0
    g.players.clear()
    g.clients[1]=True
    g.fill_slots()
    for n in range(1800):g.step(.033,n*.033)
    print(len(field),'simulation scores',g.scores,'kills',sum(p['score'] for p in g.players.values()))
    assert sum(g.scores)>0 and sum(p['score'] for p in g.players.values())>0
    g.clients.clear()
    g.routes.clear()
print('Control scoring, contention, rotations, victory, feed, reset and bot navigation passed')

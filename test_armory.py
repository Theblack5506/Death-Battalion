import server as g
for arena in (g.arena,g.harbor_map()):
    g.arena=arena
    g.players.clear()
    for i in range(1,9): g.add(i,str(i))
    assert len({(p['x'],p['y']) for p in g.players.values()})==8
    for p in g.players.values():
        assert g.at_rack(p) and not p['armed']
        x,y=p['x'],p['y']
        for p['x'] in (len(arena)-x,len(arena)/2):
            g.ability(p,'take:6')
            assert not p['armed']
        p['x']=x
        g.ability(p,'take:6')
        assert p['armed'] and p['weapon']==6
        p['x']=len(arena)/2
        g.ability(p,'take:7')
        assert p['weapon']==6
        g.spawn(p)
        assert not p['armed'] and g.at_rack(p)
    print(len(arena),'both teams passed armory boundaries, pickup, swap and reset')

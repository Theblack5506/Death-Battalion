import server, math

def shot(k,distance):
    server.players.clear()
    server.add(1,'Shooter')
    server.add(2,'Target')
    a,b=server.players.values()
    a.update(x=1.5,y=1.5,a=0,pitch=math.atan2(-.25,distance),armed=True,fire=True,weapon=k)
    b.update(x=1.5+distance,y=1.5)
    server.step(.033,10)
    return server.MAX_HP-b['hp'],round(a['cool']-10,3)

def test_weapons():
    assert shot(0,9)==(25,.15)
    assert shot(1,2)==(15,.075)
    assert shot(1,9)[0]==0
    assert shot(2,1)==(135,.78)
    assert 0<shot(2,4)[0]<100
    assert shot(2,6)[0]==0
    assert shot(3,10)==(75,.85)
    server.players.clear()

if __name__=='__main__':
    test_weapons()
    print('Passed weapon damage, range, spread and cooldown tests')

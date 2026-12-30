import asyncio
from aiohttp.test_utils import TestClient,TestServer
import server as g
g.arena=g.harbor_map()
async def run():
    async with TestClient(TestServer(g.app)) as c:
        sockets=[]
        async def join(skin):
            ws=await c.ws_connect('/play?bots=1&skin='+str(skin))
            sockets.append(ws)
            i=(await ws.receive_json())['id']
            assert g.players[i]['skin']==skin
            assert len({p['skin'] for p in g.players.values()})==8
            assert sum(p['team'] for p in g.players.values())==4
        await join(3)
        for i in range(450):g.step(.033,i*.033)
        assert sum(p['shots'] for p in g.players.values())>0
        print('15s simulation:',g.scores,'shots',sum(p['shots'] for p in g.players.values()))
        for skin in [1,6,5,0,4,2,7]: await join(skin)
        assert min(g.players)>0
        await sockets[3].close()
        await asyncio.sleep(.1)
        assert len(g.players)==8 and min(g.players)<0
        await join(5)
        assert min(g.players)>0
        for ws in sockets: await ws.close()
        await asyncio.sleep(.1)
        assert not g.players and not g.fill_enabled
        print('Passed 4v4 fill, selected skins, player replacement and disconnect cleanup')
asyncio.run(run())

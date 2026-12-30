import asyncio
from aiohttp.test_utils import TestClient, TestServer
import server

async def test():
    async with TestClient(TestServer(server.app)) as client:
        sockets=[]
        for i in range(8):
            s=await client.ws_connect('/play')
            sockets.append(s)
            assert (await s.receive_json())['id']==i+1
            assert (0 in server.players)==(i==0)
        async def receive_updates(ws):
            async for packet in ws: pass
        readers=[asyncio.create_task(receive_updates(ws)) for ws in sockets]
        extra=await client.ws_connect('/play')
        assert (await extra.receive()).data==4001
        assert all(not p['armed'] and server.at_rack(p) for p in server.players.values())
        await sockets[0].send_json('take:0')
        await asyncio.sleep(.1)
        assert server.players[1]['armed']
        for i,p in server.players.items():
            p.update(x=1.5+i,y=1.5,a=0)
        await sockets[0].send_json([0,0,0,True])
        await asyncio.sleep(.42)
        await sockets[0].send_json([0,0,0,False])
        assert server.players[2]['hp']==0 and server.players[1]['score']==1
        await asyncio.sleep(9.3)
        assert not server.players[2]['hp']
        await asyncio.sleep(.8)
        assert not server.players[2]['armed'] and server.at_rack(server.players[2])
        assert server.players[2]['hp']==server.MAX_HP
        await sockets.pop().close()
        await asyncio.sleep(.1)
        again=await client.ws_connect('/play')
        assert (await again.receive_json())['id']==9
        await again.close()
        for s in sockets: await s.close()
        print('Passed capacity, solo bot, shooting, respawn and rejoin')
asyncio.run(test())


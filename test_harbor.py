import asyncio
from aiohttp.test_utils import TestClient,TestServer
import server as g
g.arena=g.harbor_map()
free={(x,y) for y,row in enumerate(g.arena) for x,v in enumerate(row) if v=='.'}
queue=[(1,1)]
seen=set(queue)
for x,y in queue:
    for cell in [(x+1,y),(x-1,y),(x,y-1),(x,y+1)]:
        if cell in free and cell not in seen:
            queue.append(cell)
            seen.add(cell)
assert seen==free
print(len(seen),'reachable tiles')
async def run():
    async with TestClient(TestServer(g.app)) as c:
        clients=[]
        for i in range(8):
            ws=await c.ws_connect('/play')
            clients.append(ws)
            data=await ws.receive_json()
            assert len(data['map'])==25 and data['sizes']==list(g.mag_sizes)
        ws=clients[0]
        p=g.players[1]
        p.update(x=1.5,y=1.5,a=0)
        for press in [True,False]: await ws.send_json([0,0,0,press,0,False,0])
        await asyncio.sleep(.25)
        assert p['shots']==1 and p['mag'][0]==29
        await ws.send_json('reload')
        await asyncio.sleep(.1)
        assert p['reload']>0
        await asyncio.sleep(1.55)
        assert p['mag'][0]==30 and not p['reload']
        p['mag'][0]=2
        await ws.send_json([0,0,0,True,0,False,0])
        await asyncio.sleep(.34)
        assert p['shots']==3 and not p['mag'][0] and p['reload']
        await ws.send_json([0,0,0,False,1,False,0])
        await asyncio.sleep(.1)
        assert p['mag'][1]==36 and not p['reload']
        await ws.send_json([0,0,0,False,0,False,0])
        await asyncio.sleep(.1)
        assert p['reload']
        for client in clients: await client.close()
        print('Passed eight players on Port 07, rapid tap, automatic fire, magazines and reloads')
asyncio.run(run())

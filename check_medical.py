from pathlib import Path
import asyncio,subprocess,tempfile,base64,json
from aiohttp import ClientSession
async def check():
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as folder:
        proc=subprocess.Popen([r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe','--headless=new','--no-first-run','--enable-unsafe-swiftshader','--remote-debugging-port=9366','--user-data-dir='+folder,'about:blank'],stderr=subprocess.DEVNULL)
        try:
            async with ClientSession() as http:
                await asyncio.sleep(3)
                pages=await (await http.get('http://localhost:9366/json')).json()
                ws=await http.ws_connect(next(p['webSocketDebuggerUrl'] for p in pages if p['type']=='page'),max_msg_size=10000000)
                async def call(method,**params):
                    await ws.send_json(dict(id=1,method=method,params=params))
                    while True:
                        x=await ws.receive_json()
                        if x.get('id'):return x.get('result',x)
                        if x.get('method')=='Runtime.exceptionThrown': print(str(x)[:500])
                await call('Runtime.enable')
                await call('Page.addScriptToEvaluateOnNewDocument',source='HTMLCanvasElement.prototype.getContext=new Proxy(HTMLCanvasElement.prototype.getContext,{apply(fn,el,args){if(args[0].startsWith(\'webgl\'))args[1]={...args[1],preserveDrawingBuffer:true};return Reflect.apply(fn,el,args)}})')
                await call('Emulation.setDeviceMetricsOverride',width=844,height=390,deviceScaleFactor=1,mobile=True)
                await call('Emulation.setTouchEmulationEnabled',enabled=True)
                await call('Page.navigate',url='http://127.0.0.1:8096')
                async def js(code):
                    r=await call('Runtime.evaluate',expression=code)
                    if 'exceptionDetails' in r: raise RuntimeError(str(r)[:500])
                await asyncio.sleep(2)
                async def snap(name):
                    Path(name+'.jpg').write_bytes(base64.b64decode((await call('Page.captureScreenshot',format='jpeg',quality=92))['data']))
                async def tap(x,y,delay=.08):
                    await call('Input.dispatchTouchEvent',type='touchStart',touchPoints=[dict(x=x,y=y)])
                    await asyncio.sleep(delay)
                    await call('Input.dispatchTouchEvent',type='touchEnd',touchPoints=[])
                    await asyncio.sleep(.35)
                await js("cards[3].click();fill.checked=false;document.querySelector('#join').click()")
                await asyncio.sleep(2)
                g.players[0].update(hp=0,dead=1e15)
                p=g.players[1]
                g.drain(p,90)
                await asyncio.sleep(.6)
                await snap('Medic-start');await tap(140,365)
                assert p['treatment']=='bandage',p
                await asyncio.sleep(2)
                assert p['hp']==90
                await tap(212,365)
                assert p['treatment']=='medkit'
                await snap('Medical')
                await asyncio.sleep(5)
                assert p['hp']==150 and not p['medkit']
                await ws.close()
        finally:proc.terminate()
import server as g
from aiohttp import web
async def run():
    g.arena=g.harbor_map()
    runner=web.AppRunner(g.app)
    await runner.setup()
    await web.TCPSite(runner,'127.0.0.1',8096).start()
    try: await check()
    finally: await runner.cleanup()
asyncio.run(run())

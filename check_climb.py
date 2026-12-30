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
                await call('Page.navigate',url='http://127.0.0.1:8093')
                async def js(code):
                    r=await call('Runtime.evaluate',expression=code)
                    if 'exceptionDetails' in r: raise RuntimeError(str(r)[:500])
                await asyncio.sleep(2)
                await js("cards[3].click();document.querySelector('#join').click()")
                await asyncio.sleep(2)
                Path('Approach.jpg').write_bytes(base64.b64decode((await call('Page.captureScreenshot',format='jpeg',quality=95))['data']))
                await js("if(me.hint!=='climb')throw Error(me.hint);document.querySelector('#jump').click()")
                await asyncio.sleep(1)
                await js("if(me.z!==1.29||me.move)throw Error('climb failed');angle=1.11;pitch=-.24")
                await asyncio.sleep(.45)
                Path('Crossdock.jpg').write_bytes(base64.b64decode((await call('Page.captureScreenshot',format='jpeg',quality=95))['data']))
                await js("ws.onmessage=null;me.x=7.5;me.y=2.5;me.z=1.29;me.hint='jump';controls();angle=Math.PI/2;pitch=-.05")
                await asyncio.sleep(.45)
                Path('Warehouse.jpg').write_bytes(base64.b64decode((await call('Page.captureScreenshot',format='jpeg',quality=95))['data']))
                await ws.close()
        finally:proc.terminate()
import server
from aiohttp import web
spawn=server.spawn
def start(p):
    spawn(p)
    if p['id']:p.update(x=2.56,y=5.5,a=0)
server.spawn=start
async def main():
    runner=web.AppRunner(server.app)
    await runner.setup()
    await web.TCPSite(runner,'127.0.0.1',8093).start()
    try: await check()
    finally: await runner.cleanup()
asyncio.run(main())


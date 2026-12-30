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
                await call('Page.navigate',url='http://localhost:8082')
                async def js(code):
                    r=await call('Runtime.evaluate',expression=code)
                    if 'exceptionDetails' in r: raise RuntimeError(str(r)[:500])
                await asyncio.sleep(2)
                await js("cards[3].click();document.querySelector('#join').click()")
                await asyncio.sleep(2)
                await js("document.querySelector('#crouch').click();document.querySelector('#left').click()")
                await asyncio.sleep(.5)
                await js("if(!me.crouch||me.peek!==-1)throw Error('crouch or peek');document.querySelector('#right').click()")
                await asyncio.sleep(.3)
                await js("if(me.peek!==1) throw Error('right');document.querySelector('#jump').click()")
                await asyncio.sleep(.32)
                await js("if(me.z<=0||me.crouch)throw Error('jump')")
                await asyncio.sleep(.6)
                await js("if(me.z!==0)throw Error('landing');ws.onmessage=null;me.x=6;me.y=7.5;me.hp=100;angle=0;pitch=-.21;all=[me,{...me,id:99,skin:1,team:1,x:8,y:7.5,a:Math.PI,weapon:0,duck:1,crouch:true,lean:-.8}]")
                await asyncio.sleep(.5)
                Path('Movement.jpg').write_bytes(base64.b64decode((await call('Page.captureScreenshot',format='jpeg',quality=95))['data']))
                await ws.close()
        finally:proc.terminate()
asyncio.run(check())


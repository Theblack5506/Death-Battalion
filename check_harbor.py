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
                async def fire(x,y):
                    await call('Input.dispatchTouchEvent',type='touchStart',touchPoints=[dict(x=x,y=y)])
                    await call('Input.dispatchTouchEvent',type='touchEnd',touchPoints=[])
                    await asyncio.sleep(.38)
                await fire(742,292)
                await js("if(me.shots!==1||map.length!==25)throw Error('tap '+me.shots);document.querySelector('#reload').click()")
                await asyncio.sleep(.34)
                await js("if(!me.reload)throw Error('reload')")
                await asyncio.sleep(1.55)
                await fire(70,144)
                await js("if(me.shots!==2||me.mag[0]!==29)throw Error('left fire '+me.shots);ws.onmessage=null;me.x=7.5;me.y=8.5;me.z=1.29;me.hp=100;me.hint='jump';angle=.68;pitch=.015;all=[me,{...me,id:99,x:12.2,y:12,z:0,team:1,skin:0,a:-2.6}]")
                await asyncio.sleep(.6)
                Path('Port-07.jpg').write_bytes(base64.b64decode((await call('Page.captureScreenshot',format='jpeg',quality=95))['data']))
                await js("me.x=12.5;me.y=3.65;me.z=0;angle=Math.PI/2;pitch=.13")
                await asyncio.sleep(.45)
                Path('Port-07-yard.jpg').write_bytes(base64.b64decode((await call('Page.captureScreenshot',format='jpeg',quality=95))['data']))
                await ws.close()
        finally:proc.terminate()
asyncio.run(check())


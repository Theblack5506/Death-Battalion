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
                async def snap(name):
                    Path(name+'.jpg').write_bytes(base64.b64decode((await call('Page.captureScreenshot',format='jpeg',quality=92))['data']))
                async def tap(x,y,delay=.08):
                    await call('Input.dispatchTouchEvent',type='touchStart',touchPoints=[dict(x=x,y=y)])
                    await asyncio.sleep(delay)
                    await call('Input.dispatchTouchEvent',type='touchEnd',touchPoints=[])
                    await asyncio.sleep(.35)
                await snap('High-lobby')
                await js("document.querySelector('#showQR').click();if(!network.value.includes('192.168.137.1')||!document.querySelector('#code').naturalWidth)throw Error('join QR');")
                await snap('High-QR')
                await js("document.querySelector('#doneQR').click()")
                await js("cards[3].click();pref.value='hd';document.querySelector('#nick').value='Pilot';document.querySelector('#join').click()")
                await asyncio.sleep(3)
                await js("if(all.length!==8||!renderer.shadowMap.enabled||!batches3D.size)throw Error('8 players or graphics failed')")
                await tap(420,29)
                await js("if(mode!=='scores'||content.querySelectorAll('p').length!==8)throw Error('scoreboard failed')")
                await snap('High-score')
                await js("document.querySelector('#closePanel').click()")
                await asyncio.sleep(.25)
                await js("if(me.armed||!me.rack)throw Error('expected unarmed spawn')")
                await snap('High-base')
                await tap(422,363)
                await js("if(mode!=='weapons')throw Error('picker failed')")
                await snap('High-picker')
                await js("content.children[6].click()")
                await asyncio.sleep(.45)
                await js("if(!me.armed||mode||weapon!==6||me.weapon!==6)throw Error('weapon selection failed')")
                await snap('High-play')
                await js("ws.onmessage=null;me.x=8.55;me.y=10.55;me.z=.81;me.hp=100;me.lean=0;me.duck=0;angle=0;pitch=-.12;me.rack=false;controls()")
                await asyncio.sleep(1)
                await snap('High-arena')
                await js("aiming=true")
                await asyncio.sleep(1.4)
                await snap('High-optic')
                print(await call('Runtime.evaluate',expression="JSON.stringify([renderer.domElement.width,all.length,[...batches3D.values()].map(b=>b.count)])"))
                await ws.close()
        finally:proc.terminate()
asyncio.run(check())


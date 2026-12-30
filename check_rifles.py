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
                await js("starter.value='6';fill.checked=false;pref.value='hd';cards[2].click();document.querySelector('#join').click()")
                await asyncio.sleep(4)
                print(await call('Runtime.evaluate',expression='JSON.stringify([starter.value,weapon,me?.weapon,weapons.length,sizes,ws.readyState,me?.hp])'))
                await js("if(me.weapon!==6||weapons.length!==9)throw Error('M4 loadout');showOverlay('weapons')")
                await asyncio.sleep(.25)
                await snap('Rifles')
                for k in [6,7,8]:
                    await js("content.children[%d].click()"%k)
                    await asyncio.sleep(.55)
                    await js("if(me.weapon!==%d||!held[weapon].visible)throw Error('weapon');trigger('tap',true);trigger('tap',false)"%k)
                    await asyncio.sleep(.29)
                    await js("if(me.mag[weapon]!==29)throw Error('magazine')")
                    await snap(['M4','AKM-47','SCAR-Light'][k-6])
                    await js("action('aim')")
                    await asyncio.sleep(.5)
                    await snap(['M4-aim','AKM-aim','SCAR-aim'][k-6])
                    await js("action('aim');showOverlay('weapons')")
                print('Three rifle models, starting weapon, direct selection, firing and ammo verified')
                await ws.close()
        finally:proc.terminate()
asyncio.run(check())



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
                await js("ws.onmessage=null;window.requestAnimationFrame=()=>0;me.x=6;me.y=7.5;me.hp=100;hurt=0;angle=0;all=[me,{...me,id:99,skin:1,x:8,y:6.4,a:Math.PI,weapon:0}];lastFrame=0")
                await asyncio.sleep(.2)
                for i in range(96):
                    await js("""{
                      const n=%d,p=all[1],u=n*Math.PI/24;
                      choose(Math.floor(n/24)); switched=-500;
                      p.y=7.48-1.14*Math.cos(u);p.x=7.82+.22*Math.cos(2*u);
                      p.a=Math.atan2(me.y-p.y,me.x-p.x)+.66*Math.sin(u);
                      p.f=.68*Math.sin(u);p.r=-Math.sin(u);p.weapon=weapon;
                      if(n%%24===11)p.shots++;
                      flash=([0,1].includes(weapon)?[10,14,18]:[12]).includes(n%%24)?1:0;
                      draw(1000+n*66);
                    }"""%i)
                    Path('preview_frames',f'{i:03}.jpg').write_bytes(base64.b64decode((await call('Page.captureScreenshot',format='jpeg',quality=90))['data']))
                await ws.close()
        finally:proc.terminate()
asyncio.run(check())


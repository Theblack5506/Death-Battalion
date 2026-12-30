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
                await call('Emulation.setDeviceMetricsOverride',width=844,height=390,deviceScaleFactor=1,mobile=True)
                await call('Emulation.setTouchEmulationEnabled',enabled=True)
                await call('Page.navigate',url='http://localhost:8082')
                for i in range(5):
                    await asyncio.sleep(3 if i<2 else .65)
                    if i==1:
                        await call('Runtime.evaluate',expression="ws.onmessage=null;me.x=6;me.y=7.5;angle=0;all=[me,{...me,id:99,skin:1,x:8.1,y:7.5,a:Math.PI,weapon:2}];")
                        await asyncio.sleep(.5)
                    if i>=2:
                        await call('Runtime.evaluate',expression="document.querySelector('#swap').click();all[1].y+=.18;all[1].r=-1;all[1].weapon=weapon")
                        await asyncio.sleep(.4)
                    print(await call('Runtime.evaluate',expression="JSON.stringify([cards.length,me?.skin,document.body.scrollHeight,renderer?.info.render.calls])"))
                    open(f'check{i}.png','wb').write(base64.b64decode((await call('Page.captureScreenshot'))['data']))
                    if not i: await call('Runtime.evaluate',expression="cards[3].click();document.querySelector('#join').click()")
                await ws.close()
        finally:proc.terminate()
asyncio.run(check())

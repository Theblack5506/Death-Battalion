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
                await js("""{
                  renderer.setSize(1600,520,false);
                  const cam=new THREE.OrthographicCamera(-2.14,2.14,.695,-.695,.1,12);
                  cam.position.set(0,.55,-4);cam.lookAt(0,.55,0);
                  scene.background=new THREE.Color(0x667381);
                  scene.add(new THREE.HemisphereLight(0xffffff,0xaaaaaa,2));
                  let lamp=new THREE.DirectionalLight(0xfff5e8,2);lamp.position.set(2,4,-4);scene.add(lamp);
                  rigs.forEach((s,i)=>{s.root.position.x=(3.5-i)*.53;s.hand.rotation.x=-.45;s.hand.rotation.y=.54;s.hand.position.x=.075;s.arms.rotation.x=-.22;makeWeapon(s.hand,i%4);});
                  renderer.render(scene,cam);window.capture=renderer.domElement.toDataURL()
                }""")
                result=await call('Runtime.evaluate',expression="window.capture")
                Path('operators-preview.png').write_bytes(base64.b64decode(result['result']['value'].split(',')[1]))
                await ws.close()
        finally:proc.terminate()
asyncio.run(check())



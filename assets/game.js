let taken=[],skin=0;
const $=s=>document.querySelector(s),canvas=$('#hud'),c=canvas.getContext('2d'),form=$('form'),mobile=matchMedia('(pointer:coarse)').matches;
let pitch=0,lastY=0;
let W,H,map,ws,id,me,all=[],angle=0,keys={},f=0,r=0,firing=false,flash=0,hurt=0,hit=0,look=null,lastX,stick;
function resize(){W=canvas.width=Math.min(Math.round(innerWidth*Math.min(devicePixelRatio,1.5)),1440);H=canvas.height=Math.round(W*innerHeight/innerWidth)}
resize();onresize=resize;
if(mobile) $('#help').textContent='Tap TAKE GUN at your team base. Tap score for teams. Tap ammo to reload.'
async function info(){try{let [n,ips,busy,size,bots,active]=await (await fetch('/info')).json();syncRules(n,active);fill.disabled=n>0;if(n)fill.checked=bots;$('#mapName').textContent=size===25?'PORT 07':'CROSSDOCK';taken=busy;selectSkin(skin);$('#statusText').textContent='●  ONLINE   /   '+n+' OF 8 PLAYERS';joinLinks(ips)}catch{$('#statusText').textContent='SERVER OFFLINE'}}
info();setInterval(()=>{if(!form.hidden)info()},4000);
function lock(){if(!mobile && canvas.requestPointerLock)canvas.requestPointerLock()?.catch(()=>{})}
form.onsubmit=e=>{
 e.preventDefault();choose(Number($('#starter').value));form.hidden=true;if(mobile)document.documentElement.requestFullscreen?.().then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{});lock();ws=new WebSocket('ws://'+location.host+'/play?mode='+rules.value+'&bots='+(fill.checked?1:0)+'&skin='+skin+'&weapon='+weapon+'&name='+encodeURIComponent($('#nick').value));
 ws.onmessage=e=>{let data=JSON.parse(e.data);if(!Array.isArray(data)){weaponStats=data.stats;sizes=data.sizes;reloadTimes=data.reloadTimes;map=data.map;build();id=data.id;toolsLayer.hidden=false;scale3D=pref.value==='fast'?.64:1;sampleStart=0;$('#touch').hidden=!mobile;return}
 all=data;let p=all.find(p=>p.id===id);if(!p)return;
 if(!me||(!me.hp&&p.hp)||(me.roundEnd&&!p.roundEnd)){angle=p.a;pitch=0}
 feedback(p);
 if(!p.armed){aiming=false;$('#aim').setAttribute('aria-pressed','false')}
 if(!p.hp&&me?.hp)reset();
 me=p;choose(p.weapon);
 if(mode==='weapons'&&(!p.rack||!p.hp||p.roundEnd))closeOverlay();
 controls();refreshBoard()};
 ws.onclose=e=>{closeOverlay();toolsLayer.hidden=true;document.exitPointerLock?.();if(document.fullscreenElement)document.exitFullscreen();me=null;all=[];form.hidden=false;$('#touch').hidden=true;reset();$('#statusText').textContent=e.code===4001?'ARENA FULL · TRY AGAIN': 'DISCONNECTED · JOIN AGAIN'};
 if(window.AudioContext){audio??=new AudioContext();audio.resume()}
};
let audio;
function reset(){triggers.clear();if(me)action('neutral');running=aiming=false;$('#aim').setAttribute('aria-pressed','false');keys={};f=r=0;firing=false;stick=look=null;$('i').style.transform=''}
const bindings={KeyH:'bandage',KeyJ:'medkit',Space:'jump',KeyC:'crouch',KeyQ:'left',KeyE:'right',KeyF:'dash',KeyG:'shield',KeyR:'frag',KeyX:'reload'};
onblur=reset;
onkeydown=e=>{
 if(!form.hidden)return;
 if(e.code==='Tab'){e.preventDefault();if(!e.repeat)showOverlay('scores');return}
 if(mode){if(e.code==='Escape')closeOverlay();return}
 if(bindings[e.code]){
  e.preventDefault();
  if(!e.repeat)action(bindings[e.code])
 }
 if(/^[1-9]$/.test(e.key))action('take:'+(+e.key-1));
 if(e.code==='KeyB'&&!e.repeat)showOverlay('weapons');
 keys[e.code]=1;
 if(e.code==='KeyL')ws.close()
};
onkeyup=e=>delete keys[e.code];
function turn(dx,dy,sensitivity){
 if(mode)return;
 sensitivity*=Number(document.getElementById('sensitivity').value);
 if(scoped())sensitivity*=1.75/powers[weapon];
 if(mobile&&aiming&&Math.hypot(dx,dy)<4)sensitivity*=.78;
 angle+=dx*sensitivity;
 pitch=Math.max(-.95,Math.min(.95,pitch-dy*sensitivity*.78))
}
canvas.oncontextmenu=e=>e.preventDefault();
canvas.onmousedown=e=>{if(mobile||mode)return;lock();if(e.button===2)action('aim');else if(e.button===0)trigger('mouse',true)};onmouseup=e=>{if(!mobile&&e.button===0)trigger('mouse',false)};
onmousemove=e=>{if(document.pointerLockElement||firing&&!mobile)turn(e.movementX,e.movementY,aiming?.0012:.0027)};
$('#leave').onclick=()=>ws.close();
function drag(e){if(stick===e.pointerId){let b=$('#pad').getBoundingClientRect(),x=e.clientX-b.left-48,y=e.clientY-b.top-48,d=Math.max(34,Math.hypot(x,y));r=x/d;f=-y/d;running=y< -47;$('i').style.transform='translate('+r*34+'px,'+(-f*34)+'px)'}else if(e.pointerId===look){turn(e.clientX-lastX,e.clientY-lastY,aiming?.002:.0045);lastY=e.clientY;lastX=e.clientX}}
onpointerdown=e=>{
 if(!mobile||!form.hidden||mode)return;
 const key=e.target.id;
 if(e.target.closest('button')&&key!=='fire'&&key!=='fireLeft')return;
 e.target.setPointerCapture(e.pointerId);
 if(e.target.closest('#pad'))stick=e.pointerId;
 else{
  if(key==='fire'||key==='fireLeft')trigger(e.pointerId,true);
  if(key==='fireLeft')return;
  look=e.pointerId;lastY=e.clientY;lastX=e.clientX
 }
 drag(e)
};
onpointermove=drag;
onpointerup=onpointercancel=e=>{
 if(e.pointerId===stick){stick=null;running=false;r=f=0;$('i').style.transform=''}
 if(e.pointerId===look)look=null;
 if(triggers.has(e.pointerId))trigger(e.pointerId,false)
};
setInterval(()=>{
 if(!me?.hp)return;
 angle+=.085*((keys.ArrowRight||0)-(keys.ArrowLeft||0));
 sendInput()
},33);
function box(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
function txt(s,x,y,size=16,color='white',align='left'){c.fillStyle=color;c.font='bold '+size+'px monospace';c.textAlign=align;c.fillText(s,x,y)}


const names=['Vanguard','Enforcer','Recon','Breacher','Phantom','Striker','Specter','Shadow'];
const tones=['#fa4848','#45afff','#80bd53','#ffcf28','#c783ff','#ff833d','#53eff1','#adb5be'];
const cards=[];
let gun,renderer,scene,camera;
function selectSkin(k){
 skin=k<0||taken.includes(k)?names.findIndex((_,i)=>!taken.includes(i)):k;
 if(skin<0&&!taken.includes(0))skin=0;
 cards.forEach((b,i)=>{b.disabled=taken.includes(i);b.setAttribute('aria-pressed',i===skin)});
 $('#join').disabled=skin<0||cards.length!==8||!renderer;
}
function load(url){let img=new Image();img.src='/assets/'+url+'.jpg';return img.decode().then(()=>img)}
function surface(w,h){let el=document.createElement('canvas');el.width=w;el.height=h;return el.getContext('2d')}
function cut(img,path,x,y,w,h){
 const ctx=surface(w,h);ctx.translate(-x,-y);ctx.clip(new Path2D(path));ctx.drawImage(img,0,0);return ctx.canvas
}
async function prepare(){
 const [sheet,rifle,cement,alloy]=await Promise.all(['operators','rifle','concrete','metal'].map(load));concretePhoto=cement;metalPhoto=alloy;
 gun=cut(rifle,'M573 756 L676 650 714 637 738 551 756 530 749 479 735 460 740 444 760 450 775 427 782 404 801 405 803 427 832 432 953 496 967 473 993 469 1010 477 1035 536 1060 542 1083 598 1126 626 1131 649 1090 652 1089 696 1199 706 1260 756 Z',570,400,700,356);
 renderer=new THREE.WebGLRenderer({canvas:$('#world'),antialias:true});
 scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(68,1,.025,45);
 const bounds=[30,205,362,509,675,824,984,1135,1321];
 for(let i=0;i<8;i++){
 let l=bounds[i],w=bounds[i+1]-l,ctx=surface(w,434);
 ctx.drawImage(sheet,-l,-215);
 // Keep enclosed armor highlights. Remove neutral backdrop connected to the edges.
 let im=ctx.getImageData(0,0,w,434),d=im.data,stack=[];
 for(let y=0;y<434;y++)stack.push(y*w,y*w+w-1);
 for(let x=0;x<w;x++)stack.push(x,433*w+x);
 while(stack.length){
 let n=stack.pop(),j=n*4,y=Math.floor(n/w);
 if(!d[j+3])continue;
 let R=d[j],G=d[j+1],B=d[j+2];
 if(R<59+y*.215||Math.max(R,G,B)-Math.min(R,G,B)>29||R>G+5)continue;
 d[j+3]=0;stack.push(n-1,n+1,n+w,n-w)
 }
 ctx.putImageData(im,0,0);
 const b=document.createElement('button'),img=new Image();img.src=ctx.canvas.toDataURL();b.type='button';b.style.setProperty('--tone',tones[i]);b.append(img,names[i]);b.onclick=()=>selectSkin(i);$('#roster').append(b);cards.push(b);
 }
 initRigs(sheet);
 selectSkin(skin);
}
prepare().catch(e=>{$('#help').textContent='Graphics failed to load • '+e.message;console.error(e)});
function build(){
 const high=pref.value==='hd';
 if(scene.userData.ready){
  renderer.shadowMap.enabled=high;renderer.shadowMap.needsUpdate=true;
  return
 }
 scene.userData.ready=true;
 scene.background=new THREE.Color(0x61707a);scene.fog=new THREE.FogExp2(0x586675,.038);
 scene.add(new THREE.HemisphereLight(0xe3f2ff,0xb39a85,1.52));
 let lamp=new THREE.DirectionalLight(0xffe3b8,2.68);lamp.position.set(4,9,-6);scene.add(lamp);
 const center=map.length/2;
 lamp.target.position.set(center,0,center);scene.add(lamp.target);
 lamp.position.add(lamp.target.position);
 renderer.shadowMap.enabled=high;renderer.shadowMap.type=THREE.PCFShadowMap;
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
 lamp.castShadow=true;lamp.shadow.mapSize.set(1536,1536);
 const reach=center*1.45;
 lamp.position.sub(lamp.target.position).multiplyScalar(3).add(lamp.target.position);
 Object.assign(lamp.shadow.camera,{left:-reach,right:reach,top:reach,bottom:-reach,near:.5,far:65});
 lamp.shadow.camera.updateProjectionMatrix();lamp.shadow.normalBias=.014;lamp.shadow.bias=-.0002;
 lamp.shadow.radius=2;
 const rim=new THREE.DirectionalLight(0xa6d8ff,1.63);rim.position.set(-6,3,4);scene.add(rim);
 for(let [x,color] of [[4,0x66baff],[11,0xff8a44]]){
  const light=new THREE.PointLight(color,5,6);light.position.set(x,1.9,7.5);scene.add(light)
 }
 const geo=new THREE.BoxGeometry(),batches=new Map();
 function block(mat,x,y,z,w,h,d,tilt=0){
 if(!batches.has(mat))batches.set(mat,[]);
 batches.get(mat).push(new THREE.Matrix4().makeRotationX(-tilt).scale(new THREE.Vector3(w,h,d)).setPosition(x,y,z))
 }
 function metal(base,kind){
 const g=surface(512,kind==='wall'?1536:512);g.scale(2,kind==='wall'?6:2);g.fillStyle=base;g.fillRect(0,0,256,256);
 for(let i=0;i<18000;i++){g.fillStyle=Math.random()<.5?'#00000017':'#ffffff14';g.fillRect(Math.random()*256,Math.random()*256,2,2)}
 g.strokeStyle='#20262c';g.lineWidth=6;g.strokeRect(0,0,256,256);
 g.strokeStyle='#ffffff44';g.lineWidth=2;g.strokeRect(5,5,246,246);
 if(kind==='crate'){
 g.strokeStyle='#272e32';g.lineWidth=18;g.stroke(new Path2D('M8 8L248 248M8 248L248 8'));g.lineWidth=10;g.strokeStyle='#95846c';g.stroke(new Path2D('M8 8L248 248M8 248L248 8'))
 }else if(kind==='cargo'){for(let x=10;x<250;x+=20){g.fillStyle='#0005';g.fillRect(x,10,7,236)}}
 else if(kind==='wall'){g.fillStyle='#293f4e';g.fillRect(0,161,256,38);g.fillStyle='#d09b40';g.fillRect(0,158,256,3)}
 for(let x of [13,243])for(let y of [13,243]){g.fillStyle='#25292c';g.fillRect(x-3,y-3,6,6)}
 industrial(g,kind);
 if(kind==='wall')cladding(g);
 const tex=new THREE.CanvasTexture(g.canvas);tex.anisotropy=4;tex.colorSpace=THREE.SRGBColorSpace;
 return new THREE.MeshStandardMaterial({map:tex,bumpMap:tex,bumpScale:.018,roughness:.72,metalness:.18})
 }
 const wall=metal('#827f75','wall'),steel=metal('#3f474d'),crate=metal('#896d42','crate'),cargo=metal('#455b67','cargo');
 const west=metal('#276992','cargo'),east=metal('#984c30','cargo');
 const glow=color=>new THREE.MeshBasicMaterial({color}),blue=glow(0x59caff),red=glow(0xff8147),white=glow(0xfff5dc),gold=glow(0xc69343);
 const N=map.length;for(let z=0;z<N;z++)for(let x=0;x<N;x++){
 let k=map[z][x],a=x+.5,b=z+.5;

 if(k==='1'){const height=x===0||z===0||x===N-1||z===N-1?1.76:3.6;block(wall,a,height/2,b,1,height,1)}
 if(k==='4'){
  block(steel,a,.405,b,1,.81,1);
  block(gold,a,.745,b,1.003,.046,1.003)
 }
 if(k==='2'||k==='3'){
  const mat=k==='3'?crate:x<N*.37?west:x>N*.63?east:cargo;
  block(mat,a,.645,b,1,1.29,1);
  block(steel,a,1.288,b,.94,.008,.94);
  for(const side of [-1,1])block(gold,a+side*.443,1.294,b,.024,.007,.78)
 }
 }
 if(N===25)portBackdrop(block,west,east,cargo,steel,gold);buildArmories();wallFrames(block,steel,white);deck();detailCover(block);if(N===25)harbor(block,steel,white,blue,red);else{pools();yard(block,steel,white,blue,red)}
 for(let [mat,items] of batches){let mesh=new THREE.InstancedMesh(geo,mat,items.length);items.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.castShadow=mesh.receiveShadow=!mat.isMeshBasicMaterial;scene.add(mesh)}
 for(let radius of [.78,.95,1.07]){
 let ring=new THREE.Mesh(new THREE.RingGeometry(radius-.035,radius,64),radius===.78?blue:gold);ring.rotation.x=-Math.PI/2;ring.position.set(N/2,.012,N/2);scene.add(ring)}
}
function draw(t){
 requestAnimationFrame(draw);if(!me)return;
 frameSize(t);
 const frameDt=combatTick(t);
 const baseFov=H>W?88:65;
 const targetFov=scoped()?2*Math.atan(Math.tan(baseFov*Math.PI/360)/powers[weapon])*180/Math.PI:baseFov*(aiming?.68:me.slide?1.12:me.dash?1.21:me.sprint&&!me.crouch&&!me.peek&&!me.fire&&me.f?1.08:1);
 camera.fov+=(targetFov-camera.fov)*(1-Math.exp(-18*frameDt));camera.updateProjectionMatrix();
 const shift=.275*me.lean;
 camera.position.set(me.x-Math.sin(angle)*shift,me.z+.94-.34*me.duck-.06*Math.abs(me.lean),me.y+Math.cos(angle)*shift);
 camera.rotation.set(Math.min(.95,pitch+kick),-angle-Math.PI/2,-me.lean*.13-.045*Math.sin(Math.PI*(me.slide||0)/.52),'YXZ');
 updateBeacon(t);updateRigs(t);batchArmor();fragsInScene();fadeTrails(t);
 shotLamp.position.copy(camera.position).addScaledVector(camera.getWorldDirection(new THREE.Vector3()),.46);
 shotLamp.intensity=flash*2.8;
 renderer.render(scene,camera);
 c.clearRect(0,0,W,H);
 const X=W/2,Y=H/2,S=Math.min(H/756,W/1100);
 if(scoped())scopeHud(X,Y);else if(me.armed&&me.hp)drawWeapon(t,X,Y,S);
 const vignette=c.createRadialGradient(X,Y,H*.3,X,Y,Math.hypot(X,Y));
 vignette.addColorStop(0,'#00000000');vignette.addColorStop(1,'#040a1659');box(vignette,0,0,W,H);
 if(hurt>0)box('rgba(255,40,10,'+hurt*.27+')',0,0,W,H);
 if(me.armed&&!scoped()&&(!sightActive()||hit>0))for(let i=0;i<4;i++){c.save();c.translate(X,Y);c.rotate(i*Math.PI/2+(hit>0?.785:0));box(hit>0?(me.hitZone==='head'?'#ff4545':'#ff9b46'):'#7ff6ff',(aiming?3:6)+kick*125+(me.spread||0)*H*.65+(me.weapon===2?6:0),-1,10,2);c.restore()}
 const m=Math.min(108,H*.225,W*.155)/map.length;box('#07121bd9',9,9,m*map.length+4,m*map.length+4);
 map.forEach((line,y)=>[...line].forEach((v,x)=>{if(v!=='.')box(v==='4'?'#ffc35f':v==='1'?'#617381':'#78b5bf',11+x*m,11+y*m,m,m)}));
 armoryHud(X,Y,m);
 c.save();c.translate(11+me.x*m,11+me.y*m);c.rotate(angle);c.fillStyle='#7df7ff';c.fill(new Path2D('M7 0L-4 -4L-2 0L-4 4Z'));c.restore();
 for(const p of all)if(p.team===me.team&&p.id!==id&&p.hp)box('#a5f6ff',9+p.x*m,9+p.y*m,4,4);
 teamHud();objectiveHud(t,m);matchFeed();fragHud();combatHud(t,X,Y);
 box('#07121bed',6,H-44,90,39);
 txt(me.hp+' / '+me.maxHp,51,H-25,14,'white','center');
 box('#45535c',12,H-19,78,7);box(me.hp<=45?'#ff6856':'#66e7ac',12,H-19,78*me.hp/me.maxHp,7);
 if(!mobile)txt('H Bandage x'+me.bandage+'   J Medkit x'+me.medkit,108,H-17,13,'#9fffd3');
 if(me.healing&&me.hp){
  const band=me.treatment==='bandage';
  box('#051b20ed',X-104,Y-65,208,32);
  txt((band?'BANDAGE +30':'MEDKIT FULL')+'  '+me.healing.toFixed(1)+'s',X,Y-45,15,'#aaffda','center');
  box('#62ffc4',X-104,Y-36,208*(1-me.healing/(band?2:5)),3)
 }
 if(!mobile)txt(me.rack?'B  ARMORY   /   1-9  TAKE GUN':me.armed?weapons[weapon]:'UNARMED',X,H-14,15,'#ffce79','center');
 txt(names[me.skin],W-14,H-15,15,tones[me.skin],'right');
 if(!me.hp&&!me.roundEnd){box('#081422aa',0,0,W,H);txt('RESPAWN IN '+Math.ceil(me.wait)+'s',X,Y,26,'white','center');txt((me.team?'RED':'BLUE')+' BASE  /  PICK UP A GUN',X,Y+26,14,'#ffd484','center')}
 
}
requestAnimationFrame(draw)




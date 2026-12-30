let assistUntil=0;
let weaponStats=[],sizes=[],reloadTimes=[],kick=0,damage=0,damageUntil=0,killUntil=0,lastCombat=0;
const triggers=new Set(),reports=new Map();
function sendInput(){
 if(!me?.hp||ws.readyState!==1||ws.bufferedAmount>16384)return;
 ws.send(JSON.stringify([f+(keys.KeyW||0)-(keys.KeyS||0),r+(keys.KeyD||0)-(keys.KeyA||0),angle,
  firing,weapon,!aiming&&(running||!!keys.ShiftLeft),Math.max(-.95,Math.min(.95,pitch+kick)),aiming]))
}
function trigger(key,pressed){
 if(pressed&&!me?.armed)return;
 if(pressed)triggers.add(key);else triggers.delete(key);
 const active=triggers.size>0;
 if(active!==firing){firing=active;sendInput()}
}
function shotSound(k,volume){
 if(!audio||audio.state!=='running')return;
 const t=audio.currentTime,duration=[.13,.085,.27,.2,.23,.37,.116,.208,.15][k];
 const buf=audio.createBuffer(1,Math.ceil(audio.sampleRate*duration),audio.sampleRate);
 const d=buf.getChannelData(0);
 for(let j=0;j<d.length;j++)d[j]=Math.random()*2-1;
 const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain(),bass=audio.createOscillator();
 src.buffer=buf;filter.type='lowpass';
 filter.frequency.setValueAtTime([5000,7500,3200,5400,6500,3900,6800,3150,5500][k],t);
 filter.frequency.exponentialRampToValueAtTime(170,t+duration);
 bass.frequency.setValueAtTime([154,220,110,175,137,95,192,116,168][k],t);
 bass.frequency.exponentialRampToValueAtTime(36,t+duration*.65);
 gain.gain.setValueAtTime(volume,t);gain.gain.exponentialRampToValueAtTime(.001,t+duration);
 src.connect(filter).connect(gain);bass.connect(gain);gain.connect(audio.destination);
 src.start();bass.start();bass.stop(t+duration)
}
function feedback(p){
 const now=performance.now();
 if(!me||!p.hp||p.roundEnd){
  kick=0;triggers.clear();firing=false;damageUntil=killUntil=0;
  if(!me)reports.clear()
 }
 for(const q of all){
  const prev=reports.get(q.id);reports.set(q.id,q.shots);
  if(prev===undefined||prev>=q.shots||!q.shotPose)continue;
  const [x,y,z,a,tilt,k]=q.shotPose;
  const local=q.id===id,dist=Math.hypot(x-p.x,y-p.y);
  shotTrail(q,local);
  shotSound(k,local?.29:.21/(1+.35*dist));
  if(local){
   flash=1;
   kick=Math.min(.095,kick+(1+.38*q.heat)*[.016,.011,.054,.024,.031,.061,.011,.026,.008][k]*(aiming?.54:1)*(p.crouch?.6:1));
  }
 }
 if(!me)return;
 if(me.hp>p.hp||me.shield>p.shield&&p.recharge>11.95&&me.active>.15)hurt=1;
 if(p.assists>me.assists)assistUntil=now+1600;
 if(p.assists<me.assists)assistUntil=0;
 if(me.hits<p.hits){
  hit=1;damage=(damageUntil>now&&me.victim===p.victim&&me.hitZone===p.hitZone?damage:0)+(p.dealt||0)-(me.dealt||0);
  damageUntil=now+540;
  if(p.score>me.score)killUntil=now+1100
 }
}
function combatTick(t){
 const dt=Math.min(.1,(t-lastCombat)/1000);lastCombat=t;
 kick*=Math.exp(-dt*(firing?8:15));
 flash=Math.max(0,flash-dt*8);hit=Math.max(0,hit-dt*5);hurt=Math.max(0,hurt-dt*2.8);return dt
}
function combatHud(t,X,Y){
 const ammo=me.mag[weapon],count=ammo+' / '+sizes[weapon];
 if(me.hp&&!me.roundEnd){
  const status=me.guard?'BASE PROTECTION  '+me.guard.toFixed(1)+'s':assistUntil>t?'KILL ASSIST':me.hp<me.maxHp/2&&!me.quiet&&!me.fire&&!me.healing?'+ RECOVERING':'';
  if(status&&!me.reload){
   box('#06121cdd',X-105,Y+61,210,22);
   txt(status,X,Y+77,13,me.guard?'#ffcf71':'#86ffce','center')
  }
 }
 if(!me.armed)return;
 if(!mobile)txt('X  RELOAD   '+count,X,H-35,14,ammo<4?'#ff9775':'white','center');
 if(me.reload){
  box('#081322d9',X-74,Y+39,148,27);
  box('#ffca73',X-74,Y+63,148*(1-me.reload/reloadTimes[me.weapon]),3);
  txt('RELOAD  '+me.reload.toFixed(1)+'s',X,Y+56,14,'white','center')
 }
 if(damageUntil>t){
  const label={head:'HEADSHOT',body:'BODY',legs:'LEGS',frag:'FRAG'}[me.hitZone]||'HIT';
  const color=me.hitZone==='head'?'#ff7366':'#ffda8a';
  c.save();c.shadowColor='#06121c';c.shadowBlur=4;
  txt(label+'  '+damage,X+23,Y-19,14,color);c.restore()
 }
 if(killUntil>t){
  box('#071421db',X-108,Y-63,216,25);
  txt((me.killZone==='head'?'HEADSHOT  /  ':'OUT  /  ')+me.killName,X,Y-46,13,me.killZone==='head'?'#ff9086':'#ffdc95','center')
 }
 if(hurt>0&&Number.isFinite(me.incoming)){
  c.save();c.translate(X,Y);c.rotate(me.incoming-angle);
  c.globalAlpha=hurt;c.lineWidth=5;c.strokeStyle='#ff603d';c.beginPath();
  c.arc(0,0,Math.min(X,Y)*.48,-1.88,-1.26);c.stroke();c.restore()
 }
}
document.getElementById('reload').onclick=()=>action('reload');
const trails=[];
function shotTrail(p,local){
 const [x,y,z,a,tilt,k]=p.shotPose;
 const dx=Math.cos(a),dy=Math.sin(a),dz=Math.tan(tilt);
 const max=[18,7,5,20,25,30,22,23,25][k];
 let d=.08,wall=false;
 for(;d<max;d+=.045){
  const row=map[Math.floor(y+dy*d)],tile=row?.[Math.floor(x+dx*d)];
  if(!tile)break;
  if(z+dz*d<=({'.':0,1:3.6,2:1.29,3:1.29,4:.81})[tile]){wall=true;break}
 }
 if(p.stopAt&&p.stopAt<d){d=p.stopAt;wall=false}
 if(d<.32)return;
 if(wall)markImpact(x,y,z,dx,dy,dz,d);
 let effect=trails.find(v=>!v.line.visible);
 if(!effect){
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(42),3));
  const line=new THREE.LineSegments(geo,new THREE.LineBasicMaterial({color:0xffd881,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
  line.frustumCulled=false;scene.add(line);effect={line};trails.push(effect)
 }
 const {line}=effect,points=line.geometry.attributes.position;
 const side=local?.135:0,forward=Math.min(.6,d*.65),end=d-.065;
 const ex=x+dx*end,ey=z+dz*end,ez=y+dy*end;
 points.setXYZ(0,x+dx*forward-dy*side,z+forward*dz-(local?.12:.06),y+dy*forward+dx*side);
 points.setXYZ(1,ex,ey,ez);
 for(let n=1;n<=6;n++){
  points.setXYZ(n*2,ex,ey,ez);
  points.setXYZ(n*2+1,ex+(Math.random()-.5)*.32-dx*.13,ey+Math.random()*.22,ez+(Math.random()-.5)*.32-dy*.13)
 }
 points.needsUpdate=true;
 line.geometry.setDrawRange(0,wall?14:2);
 effect.sparks=wall;line.visible=true;effect.start=performance.now();effect.local=local
}
function fadeTrails(t){
 for(const e of trails)if(e.line.visible){
  const life=Math.max(0,1-(t-e.start)/105);
  e.line.material.opacity=life*.85;e.line.visible=life>0;
  if(life<.52||e.local&&scoped())e.line.geometry.setDrawRange(2,e.sparks?12:0)
 }
}

let scars,scarIndex=0;
function markImpact(x,y,z,dx,dy,dz,d){
 const i=Math.floor(x+dx*d),j=Math.floor(y+dy*d);
 const top={'.':0,1:3.6,2:1.29,3:1.29,4:.81}[map[j]?.[i]];
 if(top===undefined)return;
 const tx=dx?((dx>0?i:i+1)-x)/dx:-Infinity;
 const ty=dy?((dy>0?j:j+1)-y)/dy:-Infinity;
 const tz=dz<0?(top-z)/dz:-Infinity;
 const t=Math.max(tx,ty,tz);
 if(t<d-.046||t>d+.001)return;
 if(!scars){
  const g=surface(64,64),grad=g.createRadialGradient(32,32,0,32,32,32);
  for(const [r,color] of [[0,'#040507'],[.32,'#191b1c'],[.39,'#baab92'],[.48,'#433e39'],[1,'#15141400']])grad.addColorStop(r,color);
  g.fillStyle=grad;g.fillRect(0,0,64,64);
  const tex=new THREE.CanvasTexture(g.canvas);tex.colorSpace=THREE.SRGBColorSpace;
  scars=new THREE.InstancedMesh(new THREE.PlaneGeometry(.105,.105),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}),80);
  scars.count=0;scars.frustumCulled=false;scene.add(scars)
 }
 const n=t===tz?new THREE.Vector3(0,1,0):t===tx?new THREE.Vector3(-Math.sign(dx),0,0):new THREE.Vector3(0,0,-Math.sign(dy));
 const m=new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1),n));
 m.setPosition(new THREE.Vector3(x+dx*t,z+dz*t,y+dy*t).addScaledVector(n,.005));
 scars.setMatrixAt(scarIndex++%80,m);scars.count=Math.min(80,scarIndex);scars.instanceMatrix.needsUpdate=true
}

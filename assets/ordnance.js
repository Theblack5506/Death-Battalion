const powers=[1,1,1,2,4,8,1,1,1];
const thrown=new Map();
function scoped(){return aiming&&powers[weapon]>1&&me?.hp&&!me.move&&!me.reload&&me.throwWait<.43}
function scopeHud(X,Y){
 const radius=Math.min(X*.95,Y*.93);
 c.save();c.translate(X,Y);
 c.beginPath();c.rect(-X,-Y,W,H);c.arc(0,0,radius,0,Math.PI*2);c.fillStyle='#02070bf7';c.fill('evenodd');
 const lens=c.createRadialGradient(0,0,radius*.62,0,0,radius);
 lens.addColorStop(0,'#122c3500');lens.addColorStop(1,'#031823ba');
 c.beginPath();c.arc(0,0,radius,0,Math.PI*2);c.fillStyle=lens;c.fill();
 c.strokeStyle='#56636c';c.lineWidth=3;c.stroke();c.clip();
 for(let j=0;j<4;j++){
  box('#0a1014',4,-.8,radius,1.6);
  box('#0a1014',radius*.67,-3,radius*.33,6);
  for(let n=1;n<7;n++){
   const h=n%2?3:6;
   box('#0a1014',radius*n/10,-h,1.6,h*2)
  }
  c.rotate(Math.PI/2)
 }
 c.fillStyle=hit>0?'#ffba54':'#ff453c';c.beginPath();c.arc(0,0,2.4,0,Math.PI*2);c.fill();
 txt(powers[weapon]+'×',radius*.35,radius*.45,15,'#fff','center');
 if(hit>0){for(let i=0;i<4;i++){c.rotate(Math.PI/2);c.fillStyle=me.hitZone==='head'?'#ff4040':'#ff8039';c.fillRect(6,6,5,5)}}
 c.restore()
}
function boom(distance){
 if(!audio)return;
 const noise=audio.createBuffer(1,Math.floor(audio.sampleRate*.52),audio.sampleRate);
 const d=noise.getChannelData(0);
 for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain(),now=audio.currentTime;
 src.buffer=noise;filter.type='lowpass';filter.frequency.setValueAtTime(1300,now);filter.frequency.exponentialRampToValueAtTime(75,now+.44);
 gain.gain.setValueAtTime(.86/(1+distance*.4),now);gain.gain.exponentialRampToValueAtTime(.001,now+.51);
 src.connect(filter).connect(gain).connect(audio.destination);src.start()
}
function fragsInScene(){
 const current=all[0]?.frags||[];
 for(const [key,entry] of thrown)if(!current.some(g=>g.id===key)){
  scene.remove(entry.root);entry.burst.material.dispose();thrown.delete(key)
 }
 for(const g of current){
  if(!thrown.has(g.id)){
   const root=node(scene),body=node(root),burst=muzzle();
   part(body,'#475232',0,0,0,.065,.081,.065,round);
   part(body,edge,0,.075,0,.06,.035,.055);
   part(body,'!#ffc233',0,.03,0,.065,.012,.065,tube);
   root.add(burst);thrown.set(g.id,{root,body,burst,exploded:false})
  }
  const entry=thrown.get(g.id),{root,body,burst}=entry;
  root.position.set(g.x,g.z,g.y);body.visible=g.life>0;body.rotation.x=g.life*10;
  burst.visible=!body.visible;
  if(burst.visible){
   if(!entry.exploded){boom(root.position.distanceTo(camera.position));entry.exploded=true}
   burst.scale.setScalar(1.4-g.life*6);burst.material.opacity=Math.max(0,1+g.life*2.1);
   burst.position.y=.24-g.life*.7
  }
 }
}
function fragHud(){
 let nearest=Infinity,life=0,side=0;
 for(const g of all[0]?.frags||[]){
  if(g.life<=0||all.find(p=>p.id===g.owner)?.team===me.team)continue;
  const dx=g.x-me.x,dy=g.y-me.y,d=Math.hypot(dx,dy);
  if(d<nearest){nearest=d;life=g.life;side=dy*Math.cos(angle)-dx*Math.sin(angle)}
 }
 if(nearest<3.7){
  box('#971d12ed',W/2-69,H*.29,138,24);
  txt((side<0?'◀ ':'')+'FRAG '+life.toFixed(1)+'s'+(side>=0?' ▶':''),W/2,H*.29+17,15,'white','center')
 }
 if(!mobile)txt('R  FRAG ×'+me.grenades,W-12,49,14,'#ffcf87','right')
}

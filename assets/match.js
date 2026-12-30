const starter=document.getElementById('starter');
weapons.forEach((name,index)=>starter.add(new Option(name,index)));
const pref=document.getElementById('quality'),sensitivity=document.getElementById('sensitivity'),fill=document.getElementById('fill');
for(const el of [pref,sensitivity,starter]){
 try{const old=localStorage.getItem('relay.'+el.id);if(old&&[...el.options].some(o=>o.value===old))el.value=old}catch{}
 el.onchange=()=>{try{localStorage.setItem('relay.'+el.id,el.value)}catch{}}
}
let scale3D=1,sampleStart=0,samples=0,mode='',scoreStamp='',swapTimeout,longSwap=false;
const toolsLayer=document.getElementById('matchTools'),panel=document.getElementById('panel'),content=panel.querySelector('main');
function frameSize(t){
 if(pref.value!=='auto')scale3D=pref.value==='fast'?.64:1;
 else{
  if(!sampleStart||t-sampleStart>2600){sampleStart=t;samples=0}
  samples++;
  if(t-sampleStart>=1600){
   const hz=samples*1000/(t-sampleStart);
   if(hz<36)scale3D=Math.max(.58,scale3D-.14);
   else if(hz>55)scale3D=Math.min(1,scale3D+.07);
   sampleStart=t;samples=0
  }
 }
 const w=Math.round(W*scale3D),h=Math.round(H*scale3D);
 if(renderer.domElement.width!==w||renderer.domElement.height!==h){
  renderer.setSize(w,h,false);camera.aspect=W/H;camera.updateProjectionMatrix()
 }
}
function closeOverlay(){
 mode='';panel.hidden=true;scoreStamp='';content.replaceChildren()
}
function showOverlay(type){
 if(!me)return;
 if(type==='weapons'&&(!me.hp||!me.rack||me.roundEnd))return;
 if(mode===type){closeOverlay();return}
 mode=type;panel.hidden=false;
 triggers.clear();firing=false;keys={};f=r=0;running=false;look=stick=null;
 $('i').style.transform='';sendInput();
 $('#panelTitle').textContent=type==='scores'?(all[0]?.zone?'ZONE / K / D / ASSISTS':'K / D / ASSISTS / HEADSHOTS'):(me.team?'RED':'BLUE')+' ARMORY  /  TAKE A GUN';
 content.replaceChildren();scoreStamp='';content.classList.toggle('loadout',type==='weapons');
 if(type==='scores'){refreshBoard();return}
 weapons.forEach((name,i)=>{
  const button=document.createElement('button'),count=document.createElement('strong');
  const detail=document.createElement('small');
  const [body,head]=weaponStats[i],unit=i===2?' / pellet':'';
  detail.textContent=body+' body  '+head+' head'+unit;
  count.textContent=me.mag[i]+' / '+sizes[i];button.append(name,detail,count);
  button.setAttribute('aria-pressed',i===me.weapon);
  button.onclick=()=>{action("take:"+i);closeOverlay()};
  content.append(button)
 })
}
function refreshBoard(){
 if(mode!=='scores')return;
 const stamp=JSON.stringify(all.map(p=>[p.id,p.score,p.deaths,p.assists,p.hp>0,p.team,Math.floor(p.held),p.points[p.team]]));
 if(scoreStamp===stamp)return;
 scoreStamp=stamp;content.replaceChildren();
 for(const team of [0,1]){
  const side=document.createElement('article'),title=document.createElement('h3');
  title.textContent=(team?'RED':'BLUE')+'   /   '+me.points[team];side.append(title);
  for(const p of all.filter(p=>p.team===team).sort((a,b)=>(all[0]?.zone?b.held-a.held:0)||b.score-a.score||a.deaths-b.deaths)){
   const row=document.createElement('p'),name=document.createElement('span'),stats=document.createElement('strong');
   name.textContent=(p.id===id?'★ ':'')+p.name;
   if(p.id===id)row.className='mine';
   row.style.opacity=p.hp?1:.52;stats.textContent=all[0]?.zone?Math.floor(p.held)+'s/'+p.score+'/'+p.deaths+'/'+p.assists:p.score+'/'+p.deaths+'/'+p.assists+'/'+p.headKills;
   row.append(name,stats);side.append(row)
  }
  content.append(side)
 }
}
document.getElementById('scoresTap').onclick=()=>showOverlay('scores');
document.getElementById('closePanel').onclick=closeOverlay;
const swapButton=document.getElementById('swap');
swapButton.onpointerdown=()=>{
 longSwap=false;clearTimeout(swapTimeout);
 swapTimeout=setTimeout(()=>{longSwap=true;showOverlay('weapons')},330)
};
swapButton.onpointerup=swapButton.onpointercancel=swapButton.onpointerleave=()=>clearTimeout(swapTimeout);
swapButton.oncontextmenu=e=>e.preventDefault();
swapButton.onclick=()=>{if(!longSwap)showOverlay('weapons');longSwap=false};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&me){reset();sendInput()}});
const batches3D=new Map();
function batchArmor(){
 // Keep the articulated transforms, but draw repeated solid parts in shared GPU batches.
 for(const b of batches3D.values())b.count=0;
 for(const rig of rigs){
  if(!rig.root.visible)continue;
  rig.root.updateMatrixWorld(true);
  rig.root.traverseVisible(obj=>{
   if(!obj.isMesh||![cube,tube,round].includes(obj.geometry)||!obj.material.isMeshStandardMaterial)return;
   const key=obj.geometry.id+':'+!!obj.material.map;
   let batch=batches3D.get(key);
   if(!batch){
    const mat=obj.material.clone();mat.color.setHex(0xffffff);
    batch=new THREE.InstancedMesh(obj.geometry,mat,512);
    batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    batch.frustumCulled=false;batch.count=0;batches3D.set(key,batch);scene.add(batch)
   }
   if(batch.count>=512){obj.layers.enable(0);return}
   obj.layers.disable(0);batch.setMatrixAt(batch.count,obj.matrixWorld);
   batch.setColorAt(batch.count++,obj.material.color)
  })
 }
 for(const b of batches3D.values()){
  b.instanceMatrix.needsUpdate=true;if(b.instanceColor)b.instanceColor.needsUpdate=true
 }
}
const network=document.getElementById('network');
let lastList='';
function joinLinks(ips){
 const local=['localhost','127.0.0.1','[::1]'].includes(location.hostname);
 const list=local?[...ips].sort((a,b)=>Number(b==='192.168.137.1')-Number(a==='192.168.137.1')):[location.hostname];
 if(!list.length||lastList===list.join(','))return;
 lastList=list.join(',');
 network.replaceChildren();
 for(const ip of list){
  const host=ip+':'+location.port;
  network.add(new Option(host,'http://'+host+'/'))
 }
 network.onchange();$('#showQR').disabled=false
}
network.onchange=()=>{
 const qr=qrcode(0,'M');qr.addData(network.value);qr.make();
 $('#code').src=qr.createDataURL(7,28);
 $('#links').textContent='JOIN  /  '+network.selectedOptions[0].textContent
};
document.getElementById('showQR').onclick=()=>$('#joinCode').showModal();
document.getElementById('doneQR').onclick=()=>$('#joinCode').close();

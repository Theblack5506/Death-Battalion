const rules=document.getElementById('rules');
function explainRules(){
 document.getElementById('ruleHint').textContent=rules.value==='control'
  ?'Control  /  Hold the zone for 60 points. It moves every 30s.'
  :'Team Deathmatch  /  First to 40 kills'
}
rules.onchange=explainRules;
function syncRules(n,active){
 rules.disabled=n>0;
 if(n)rules.value=active?'control':'tdm';
 explainRules()
}
let beacon;
function updateBeacon(t){
 const z=all[0]?.zone;
 if(!z){if(beacon)beacon.visible=false;return}
 if(!beacon){
  beacon=new THREE.Group();scene.add(beacon);
  const hoop=new THREE.Mesh(new THREE.RingGeometry(.957,1,80),new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));
  hoop.rotation.x=-Math.PI/2;beacon.add(hoop);
  const wash=new THREE.Mesh(new THREE.CircleGeometry(.96,80),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,opacity:.16}));
  wash.rotation.x=-Math.PI/2;beacon.add(wash);
  const curtain=new THREE.Mesh(new THREE.CylinderGeometry(1,1,.39,80,1,true),new THREE.MeshBasicMaterial({side:THREE.DoubleSide,transparent:true,depthWrite:false,opacity:.18}));
  curtain.position.y=.195;beacon.add(curtain);
  const posts=new THREE.InstancedMesh(new THREE.BoxGeometry(.019,.43,.019),new THREE.MeshBasicMaterial(),16);
  for(let i=0;i<16;i++){
   const a=i*Math.PI/8;
   posts.setMatrixAt(i,new THREE.Matrix4().makeTranslation(Math.sin(a)*.98,.21,Math.cos(a)*.98))
  }
  beacon.add(posts)
 }
 beacon.visible=true;beacon.position.set(z.x,.022,z.y);beacon.scale.set(z.r,1,z.r);
 for(const mesh of beacon.children)mesh.material.color.set(zoneColor(z));
 beacon.children[2].material.opacity=.13+.055*Math.sin(t*.005)
}
function zoneColor(z){
 return z.owner===0?'#51baff':z.owner===1?'#ff6953':z.owner===-2?'#ffb83d':'#71ffe0'
}
function objectiveHud(t,m){
 const z=all[0]?.zone;
 if(!z||me.roundEnd)return;
 const dx=z.x-me.x,dy=z.y-me.y,d=Math.hypot(dx,dy);
 const diff=Math.atan2(dy,dx)-angle;
 const bearing=Math.atan2(Math.sin(diff),Math.cos(diff));
 const inside=d<=z.r&&me.hp;
 const color=zoneColor(z);
 c.save();
 c.strokeStyle=color;c.fillStyle=color+'55';c.lineWidth=2;
 c.beginPath();c.arc(11+z.x*m,11+z.y*m,m*z.r,0,Math.PI*2);c.fill();c.stroke();
 const unit=Math.min(1.6,W/750,H/350);
 c.translate(W/2,12+unit*36);c.scale(unit,unit);
 const status=z.owner===-2?'CONTESTED':z.owner===-1?'CAPTURE':inside?'HOLDING':z.owner===me.team?'DEFEND':'RETAKE';
 const direction=inside?'':Math.abs(bearing)<.19?' ↑':bearing>0?' →':' ←';
 box('#061724ed',-90,0,180,22);
 txt(status+direction+'   '+Math.ceil(z.left)+'s',0,15,12,color,'center');
 box(color,-90,20,180*z.left/30,2);
 c.restore()
}
function matchFeed(){
 if(me.roundEnd||mode)return;
 const events=all[0]?.feed||[];
 const size=Math.min(15,Math.max(10,W/83));
 c.save();
 for(let i=0;i<Math.min(2,events.length);i++){
  const e=events[i],y=(mobile?54:62)+i*(size+7);
  const label=e.killer.slice(0,9)+'  '+(e.head?'✦ ': '')+(e.weapon===-1?'FRAG':weapons[e.weapon])+'  '+e.victim.slice(0,9);
  c.font='bold '+size+'px monospace';
  const width=Math.min(W*.28,c.measureText(label).width+14);
  c.globalAlpha=Math.min(1,e.time*2);
  box('#06121dc7',W-width-9,y,width,size+5);
  box(e.team?'#ff6655':'#44baff',W-width-9,y,3,size+5);
  c.textAlign='right';c.fillStyle=e.head?'#ffdb8e':'#f5f8ff';
  c.fillText(label,W-14,y+size+1,width-12)
 }
 c.restore()
}

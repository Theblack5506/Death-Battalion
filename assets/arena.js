let aiming=false,running=false;
function action(name){
 if(!me?.hp||me.roundEnd)return;
 if(!me.armed&&['aim','reload','frag'].includes(name))return;
 if(name==='aim'){
  aiming=!aiming;$('#aim').setAttribute('aria-pressed',aiming);
 }else if(ws?.readyState===1)ws.send(JSON.stringify(name))
}
for(const key of ['bandage','medkit','frag','aim','shield','dash','jump','crouch','left','right'])document.getElementById(key).onclick=()=>action(key);
function controls(){
 for(const item of ['bandage','medkit']){
  const btn=$('#'+item),live=me.treatment===item;
  btn.disabled=!me.hp||!me[item]||me.hp>=me.maxHp||!!(me.healing&&!live)||!!(me.move||me.reload||me.throwWait||me.dash||me.slide||me.vz||me.fire);
  btn.classList.toggle('live',live);
  const label=live?'CANCEL':(item==='bandage'?'BANDAGE':'MEDKIT');
  const caption=label+'\n'+(live?me.healing.toFixed(1)+'s':me[item]+' left')
  if(btn.textContent!==caption)btn.textContent=caption
 }
 const rounds=me.mag[weapon];
 const canTake=me.hp&&me.rack&&!me.roundEnd;
 $('#swap').disabled=!canTake;
 $('#swap').textContent=canTake?(me.armed?'CHANGE GUN':'TAKE GUN'):me.armed?weapons[weapon]:'UNARMED';
 $('#aim').disabled=!me.armed;
 $('#reload').textContent=!me.armed?'--':me.reload?'LOADING':rounds+' / '+sizes[weapon];
 $('#reload').classList.toggle('low',rounds<=sizes[weapon]*.25);
 $('#reload').disabled=!me.armed||!!me.reload||rounds===sizes[weapon];
 $('#frag').disabled=!me.armed||!!me.move||!me.grenades||!!me.throwWait;
 $('#frag span').textContent='FRAG '+me.grenades;
 $('#aim span').textContent=powers[weapon]>1?powers[weapon]+'x':'AIM';
 const slideReady=me.sprint&&me.f>.55&&!me.recovery&&!me.crouch&&!me.fire&&!me.peek&&!me.vz&&!me.move;
 $('#crouch').lastChild.textContent=me.slide?'SLIDING':me.crouch?'STAND':slideReady?'SLIDE':'CROUCH';
 $('#crouch').setAttribute('aria-pressed',me.crouch);
 $('#left').setAttribute('aria-pressed',me.peek===-1);
 $('#right').setAttribute('aria-pressed',me.peek===1);
 const jump=$('#jump'),move=me.move;
 jump.disabled=!!(me.vz||me.dash||move);
 jump.lastChild.textContent=(move?.kind||me.hint||'jump').toUpperCase();
 jump.classList.toggle('live',!!move||!!me.hint&&me.hint!=='jump');
 for(const id of ['crouch','dash','left','right'])$('#'+id).disabled=!!move;


 const shield=$('#shield'),dash=$('#dash');
 shield.classList.toggle('live',!!me.shield);
 shield.disabled=!!(me.active||me.recharge);
 dash.disabled=!!(move||me.recovery||me.vz);
 shield.lastElementChild.textContent=me.shield?me.shield+' HP':me.recharge?Math.ceil(me.recharge)+'s':'SHIELD';
 dash.lastElementChild.textContent=me.recovery?me.recovery.toFixed(1)+'s':'DASH';
 $('#pad').classList.toggle('fast',running);
}
function teamHud(){
 const X=W/2,unit=Math.min(1.6,W/750,H/350);
 c.save();c.translate(X,8);c.scale(unit,unit);
 box('#071421e6',-112,0,224,36);
 const colors=['#298bea','#e55343'];
 for(let i=0;i<2;i++){
  let x=i?55:-112;
  box(colors[i],x,0,57,36);
  txt(me.points[i],x+28,24,21,'white','center');
  if(me.team===i)box('#fff',x,34,57,3)
 }
 txt(all[0]?.zone?'ZONE / 60':'FIRST TO 40',0,14,12,'white','center');
 txt((me.team?'RED':'BLUE')+'  •  '+me.score+' K',0,29,11,me.team?'#ffa299':'#87ccff','center');
 c.restore();
 if(me.shield){
  c.save();if(all[0]?.zone)c.translate(0,unit*23);
  const g=c.createRadialGradient(X,H/2,H*.25,X,H/2,Math.hypot(X,H/2));
  g.addColorStop(0,'#00ccff00');g.addColorStop(1,'#28daff8a');box(g,0,0,W,H);
  box('#071827db',X-85,53*unit,170,23);box('#40e0ff',X-85,53*unit+20,170*me.shield/75,3);
  txt('SHIELD '+me.shield+'  '+me.active.toFixed(1)+'s',X,53*unit+15,13,'#adf7ff','center');c.restore()
 }
 if(!mobile)txt('G  '+(me.recharge?Math.ceil(me.recharge)+'s':'Shield')+'   F  '+(me.recovery?me.recovery.toFixed(1)+'s':'Dash'),W-12,26,14,'#8beaff','right');
 if(me.move||me.hint&&me.hint!=='jump'){
  const verb=(me.move?.kind||me.hint).toUpperCase();
  const label=me.move?(verb==='VAULT'?'VAULTING':'CLIMBING'):(mobile?'TAP ':'SPACE  ')+verb;
  box('#071421dd',X-70,H*.64,140,26);
  txt(label,X,H*.64+17,13,'#ffda86','center');
  if(me.move)box('#ffce68',X-70,H*.64+24,140*me.move.t,3)
 }else if(me.peek||me.crouch){
  const label=[me.crouch?'CROUCH':'',me.peek?(me.lean===0?'BLOCKED':me.peek<0?'PEEK LEFT':'PEEK RIGHT'):''].filter(Boolean).join(' / ');
  txt(label,X,H-54,12,'#a8f7ff','center')
 }
 if(me.roundEnd){
  box('#071827df',0,H/2-52,W,104);
  txt(me.points[me.team]>me.points[1-me.team]?'VICTORY':'DEFEAT',X,H/2,30,'white','center');
  txt('Next round in '+Math.ceil(me.roundEnd),X,H/2+31,16,'#ffcd74','center')
 }
}
function teamEffects(p,s){
 if(!s.field){
  const mat=new THREE.MeshBasicMaterial({color:0x49ebff,transparent:true,opacity:.16,depthWrite:false});
  s.field=new THREE.Mesh(new THREE.SphereGeometry(1,18,12),mat);s.field.scale.set(.49,.71,.49);
  s.field.position.y=.58;s.root.add(s.field);
  const wire=new THREE.Mesh(new THREE.IcosahedronGeometry(1,1),new THREE.MeshBasicMaterial({color:0x69faff,transparent:true,opacity:.3,wireframe:true,depthWrite:false}));
  s.field.add(wire);
  s.marker=new THREE.Mesh(new THREE.OctahedronGeometry(.062),new THREE.MeshBasicMaterial());
  s.marker.position.y=1.23;s.root.add(s.marker)
 }
 s.marker.material.color.setHex(p.team?0xff4536:0x48baff);
 s.field.visible=!!(p.shield||p.guard);
 s.field.material.color.setHex(p.guard?0xffca56:0x49ebff);s.field.rotation.y=performance.now()*.0006;
}
function yard(block,steel,white,blue,red){
 const trim=new THREE.MeshLambertMaterial({color:0x663728});
 const roof=new THREE.MeshLambertMaterial({color:0x354252});
 const rust=new THREE.MeshStandardMaterial({color:0x994932,roughness:.72});
 const timber=new THREE.MeshLambertMaterial({color:0x936942});
 const glass=new THREE.MeshBasicMaterial({color:0xcceaf2});
 // A tall sawtooth skylight and exposed trusses leave all three entry bays open.
 for(const side of [-1,1]){
  const z=7.5+side*1.93;
  block(roof,7.5,4.16,z,6.7,.13,3.92,-side*.31);
  block(rust,7.5,3.56,7.5+side*3.8,6.82,.32,.14);
  block(glass,7.5,4.7,7.5+side*.13,6.62,.24,.12);
  block(trim,7.5,4.87,7.5,6.86,.12,.44);
  for(let j=0;j<5;j++){
   const dist=.45+j*.76;
   block(steel,7.5,4.61-dist*.32,7.5+side*dist,6.7,.12,.105)
  }
  for(const x of [4.27,5.5,7.5,9.5,10.73]){
   block(rust,x,4.04,z,.14,.19,3.99,-side*.31);
   block(steel,x,3.45,z,.12,.13,3.9);
   block(trim,x,3.97,7.5+side*.92,.096,.1,2.15,-side*.54)
  }
  for(const x of [5.5,9.5]){
   block(timber,x,1.79,7.5+side*3.04,1.06,3.58,.12);
   block(trim,x,2.98,7.5+side*3.12,1.06,.19,.12);
   block(steel,x,1.8,7.5+side*2.55,1.07,3.6,1.01)
  }
 }
 for(const x of [4.24,10.76]){
  const col=x<7?blue:red;
  block(trim,x,3.21,7.5,.18,.51,7.62);
  block(col,x,2.96,7.5,.21,.05,7.55);
  for(const z of [4.4,5.8,7.5,9.2,10.6])block(steel,x,3.42,z,.16,.65,.09);
  const sign=surface(640,110);
  sign.fillStyle=x<7?'#144e78':'#992f21';sign.fillRect(0,0,640,110);
  sign.fillStyle='#fff4dc';sign.font='900 69px Arial';sign.textAlign='center';
  sign.fillText(x<7?'BAY  01   /   WEST':'BAY  02   /   EAST',320,81);
  const tex=new THREE.CanvasTexture(sign.canvas);tex.colorSpace=THREE.SRGBColorSpace;
  const panel=new THREE.Mesh(new THREE.PlaneGeometry(2.62,.45),new THREE.MeshBasicMaterial({map:tex}));
  panel.position.set(x+(x<7?-.1:.1),3.22,7.5);panel.rotation.y=x<7?-Math.PI/2:Math.PI/2;scene.add(panel)
 }
 for(const z of [4,5.5,7.5,9.5,11]){
  block(steel,7.5,3.38,z,6.5,.14,.12);
  block(white,7.5,3.29,z,2,.05,.14)
 }
 for(const a of [1,14]){
  let side=a===1?1:-1,col=a===1?blue:red;
  block(col,a+side*.042,1.48,7.5,.09,.07,13);
  block(col,a+side*1.2,.008,7.5,.05,.014,12.9);
  for(let z=1;z<15;z+=2){
   block(steel,a,1.15,z,.16,2.3,.135);
   block(steel,z,1.15,a,.135,2.3,.16)
  }
  for(const y of [1.88,2.25]){
   block(steel,a,y,7.5,.08,.048,13);
   block(steel,7.5,y,a,13,.048,.08)
  }
  for(let z=1;z<15;z+=2){
   block(roof,a-side*4,2,z,3,1.5+.45*Math.sin(z),2);
   block(roof,z,2,a-side*4,2,1.5+.45*Math.cos(z),3)
  }
 }
 const sky=surface(8,512),gradient=sky.createLinearGradient(0,0,0,512);
 gradient.addColorStop(0,'#4086bc');gradient.addColorStop(.67,'#acd9eb');gradient.addColorStop(1,'#ffdfb5');
 sky.fillStyle=gradient;sky.fillRect(0,0,8,512);
 scene.background=new THREE.CanvasTexture(sky.canvas);scene.background.colorSpace=THREE.SRGBColorSpace;
 scene.fog=new THREE.FogExp2(0xa2b4c3,.043);
 const sun=new THREE.DirectionalLight(0xffe9bd,1.35);sun.position.set(-6,7,4);scene.add(sun)
}



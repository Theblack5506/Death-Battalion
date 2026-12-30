const weapons=['RIFLE','SMG','SHOTGUN','MARKSMAN','RAVEN 4x','TITAN 8x','M4','AKM-47','SCAR-Light'];
let weapon=0,switched=-500,view,eye,lastFrame=0,walk=0;
const rigs=[],held=[];
function choose(k){
 if(weapon===k)return;
 weapon=k;switched=performance.now();
 document.querySelector('#swap').textContent=weapons[k]+' ⇄'
}

const cube=new THREE.BoxGeometry(),round=new THREE.SphereGeometry(1,14,10),tube=new THREE.CylinderGeometry(1,1,1,12);
const mats=new Map();
function node(parent,x=0,y=0,z=0){
 const n=new THREE.Group();parent.add(n);n.position.set(x,y,z);return n
}
function part(parent,color,x,y,z,w,h,d,geo=cube){
 if(!mats.has(color))mats.set(color,color[0]==='!'?new THREE.MeshBasicMaterial({color:color.slice(1)}):new THREE.MeshStandardMaterial({color,roughness:.38,metalness:.29,flatShading:false}));
 const material=mats.get(color);
 if(!material.map&&metalPhoto&&material.isMeshStandardMaterial&&color!==rubber){
  const g=surface(256,256);g.drawImage(metalPhoto,0,0,256,256);
  g.fillStyle='#ffffff88';g.fillRect(0,0,256,256);
  material.map=new THREE.CanvasTexture(g.canvas);material.map.colorSpace=THREE.SRGBColorSpace;
  material.bumpMap=material.map;material.bumpScale=.002
 }
 const m=new THREE.Mesh(geo,material);parent.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m
}
const dark='#18202a',rubber='#10151b',edge='#566171',light='!#6dfaff';
function pipe(parent,color,x,y,z,r,l){
 const m=part(parent,color,x,y,z,r,l,r,tube);m.rotation.x=Math.PI/2;return m
}
function assaultModel(parent,k){
 const g=node(parent),ak=k===7,scar=k===8;
 const metal=ak?'#383b3e':scar?'#bb9459':'#44515c',accent=ak?'#a14e24':scar?'#d7b87b':'#232c36';
 const length=ak?.564:scar?.525:.49;
 // Receiver, grip, barrel and magazine are also used by remote soldiers.
 part(g,dark,0,-.012,-.08,.076,.077,.239);
 part(g,metal,0,.027,-.091,.083,.056,.26);
 part(g,rubber,0,-.076,.012,.047,.112,.05).rotation.x=-.26;
 pipe(g,rubber,0,.016,-(.18+length)/2,.013,length-.18);
 pipe(g,edge,0,.016,-length,.02,.048);
 part(g,accent,0,-.072,-.128,.052,.079,.066).rotation.x=.12;
 part(g,ak?dark:accent,0,-.137,ak?-.157:-.137,.05,.077,.066).rotation.x=ak?.57:.12;
 if(ak){
  pipe(g,metal,0,.036,-.078,.036,.229);
  pipe(g,accent,0,.01,-.295,.036,.164);
  pipe(g,dark,0,.05,-.303,.014,.225);
  for(let z of [-.23,-.357])pipe(g,rubber,0,.01,z,.039,.012);
  part(g,accent,0,-.012,.069,.068,.064,.098).rotation.x=.14;
  for(let j of [-1,1])part(g,dark,j*.018,.079,-.082,.012,.035,.024);
  part(g,dark,0,.049,-.474,.015,.065,.021);
  part(g,'!#ffb64c',0,.081,-.474,.007,.01,.007)
 }else{
  part(g,metal,0,.014,-.295,.07,.074,.194);
  for(const side of [-1,1]){
   for(let n=0;n<7;n++)part(g,rubber,side*.036,.022,-.223-.023*n,.005,.016,.014);
   part(g,edge,side*.04,.002,-.27,.012,.019,.126)
  }
  for(let i=0;i<19;i++)part(g,scar?accent:edge,0,.061,.015-.021*i,.056,.01,.012);
  part(g,rubber,0,.072,-.092,.068,.018,.075);
  const frame=scar?dark:edge;
  for(let j of [-1,1])part(g,frame,j*.032,.106,-.092,.01,.059,.036);
  part(g,frame,0,.135,-.092,.074,.01,.036);
  part(g,scar?'!#ff6e42':'!#65ffc8',0,.106,-.092,.006,.006,.004);
  if(parent===view){
   const glass=new THREE.Mesh(new THREE.PlaneGeometry(.054,.049),new THREE.MeshBasicMaterial({color:0x60cde9,transparent:true,opacity:.105,depthWrite:false}));
   glass.position.set(0,.106,-.089);g.add(glass);
   for(const side of [-1,1]){
    part(g,metal,side*.032,.105,-.073,.008,.041,.005);
    for(const y of [.088,.123])pipe(g,rubber,side*.032,y,-.069,.0028,.004);
    part(g,edge,side*.026,.076,-.059,.012,.009,.012)
   }
   part(g,rubber,0,.072,-.05,.044,.014,.01);
   for(let j=0;j<4;j++)part(g,j===3?'!#ffba54':light,-.012+j*.008,.073,-.044,.005,.003,.002);
   part(g,metal,0,.14,-.092,.047,.004,.031);
   pipe(g,edge,.041,.101,-.092,.009,.018);
   pipe(g,dark,.041,.101,-.082,.006,.003)
  }
  if(scar){
   part(g,accent,0,.003,.058,.078,.077,.055);
   part(g,rubber,.055,.02,-.083,.059,.014,.026)
  }else{
   part(g,dark,0,-.047,-.31,.036,.091,.037).rotation.x=-.16;
   pipe(g,dark,0,.016,-.471,.024,.086)
  }
 }
 for(const side of [-1,1]){
  part(g,edge,side*.041,-.012,-.065,.007,.024,.096);
  for(let n=0;n<3;n++)part(g,rubber,side*.045,-.011,-.036-.027*n,.005,.009,.01)
 }
 const burst=muzzle();g.add(burst);burst.position.set(0,.015,-length-.045);
 burst.visible=false;g.userData.burst=burst;return g
}
function makeWeapon(parent,k){
 if(k>=6)return assaultModel(parent,k);
 const g=node(parent),len=[.39,.265,.47,.56,.68,.82][k],paint=['#596977','#318591','#a4552e','#b8ac84','#517661','#81534a'][k];
 part(g,dark,0,0,-.075,.073,.09,.26);
 part(g,paint,0,.026,-.089,.079,.047,.245);
 part(g,rubber,0,-.07,.01,.05,.105,.06).rotation.x=-.24;
 part(g,edge,0,-.066,-.115,.049,k===1?.15:.098,.066).rotation.x=.17;
 part(g,dark,0,.055,-.092,.05,.016,.23);
 for(let i=0;i<9;i++)part(g,edge,0,.066,-i*.021,.056,.009,.01);
 if(k===2){
  for(let j of [-1,1])pipe(g,edge,j*.024,.014,-.32,.024,.31);
  part(g,paint,0,-.035,-.265,.094,.054,.153);
  for(let n=0;n<6;n++)part(g,rubber,0,-.035,-.21-.021*n,.098,.056,.006)
 }else{
  pipe(g,rubber,0,.012,-(.16+len)/2,.018,len-.16);
  pipe(g,edge,0,.012,-len+.02,.024,.063);
  if(k>=3){
   if(k>=4){
    pipe(g,paint,0,.012,-.294,.032,.18);
    pipe(g,edge,0,.108,-.221,.054,k===5?.21:.13);
    part(g,rubber,0,.157,-.075,.04,.045,.04,tube);
    part(g,paint,.054,.107,-.073,.056,.043,.043);
    if(k===5){
     pipe(g,dark,0,.012,-.765,.041,.135);
     part(g,edge,.068,.023,.017,.096,.019,.019)
    }
   }
   pipe(g,dark,0,.108,-.086,.043,.205);
   for(let z of [.014,-.187])pipe(g,rubber,0,.108,z,.054,.044);
   pipe(g,'#194150',0,.108,.038,.043,.006);
   pipe(g,light,0,.108,.042,.008,.002)
  }else{
   for(let j of [-1,1])part(g,dark,j*.025,.082,-.018,.012,.046,.018);
   part(g,light,0,.085,-.178,.009,.026,.009)
  }
 }
 part(g,light,0,.022,.035,.036,.008,.004);
 for(const side of [-1,1]){
  part(g,edge,side*.039,.003,-.097,.005,.023,.176);
  for(let j=0;j<6;j++)part(g,rubber,side*.042,.004,-.165+j*.021,.005,.014,.011);
  part(g,rubber,side*.032,.031,.035,.011,.033,.012);
  part(g,edge,side*.032,.031,.042,.005,.006,.003)
 }
 part(g,edge,0,-.014,.057,.059,.037,.006);
 for(let j=0;j<3;j++)part(g,light,0,-.025+.01*j,.061,.028,.004,.004);
 const burst=muzzle();g.add(burst);burst.position.set(0,.013,-len-.048);
 burst.visible=false;g.userData.burst=burst;return g
}
const armorColors=['#a33536','#245789','#596843','#deb032','#714583','#d86c29','#26aaa9','#353942'];
const helmetCenters=[124,285,439,594,750,905,1061,1221];
const shinCenters=[[91,165],[255,331],[404,480],[556,640],[711,790],[867,949],[1022,1108],[1182,1266]];const legCenters=[[93,158],[252,319],[407,471],[563,626],[719,782],[876,936],[1031,1090],[1189,1251]];
let reference,bootShade;
function armorSurface(parent,x,y,z,width,height,depth,profile,rect,paint){
 // Rings run from crown to chin. Project the original front art onto the curved front half.
 const pos=[],uv=[],idx=[],segments=16;
 for(let j=0;j<profile.length;j++){
  const [v,r]=profile[j];
  for(let n=0;n<=segments;n++){
   const a=(n/segments-.5)*Math.PI*2,s=Math.sin(a),c=Math.cos(a);
   pos.push(s*r*width,(.5-v)*height,-c*r*depth);
   uv.push((rect[0]+s*r*rect[1])/1344,1-(rect[2]+v*rect[3])/756);
  }
 }
 const geo=new THREE.BufferGeometry();
 for(let front of [true,false]){
  const start=idx.length;
  for(let j=0;j<profile.length-1;j++)for(let n=0;n<segments;n++){
   if((n>=4&&n<12)!==front)continue;
   const a=j*(segments+1)+n,b=a+segments+1;
   idx.push(a,a+1,b,b,a+1,b+1)
  }
  geo.addGroup(start,idx.length-start,front?0:1)
 }
 geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
 const shell=new THREE.Mesh(geo,[reference,paint]);shell.position.set(x,y,z);parent.add(shell)
}
const limbShape=[[0,.64],[.14,.98],[.42,1],[.9,.78],[1,.58]];
function soldier(i){
 const suit=armorColors[i],trim=i===6?'#becace':i===7?'#797f86':suit;
 const root=node(scene),chest=node(root,0,.55),head=node(chest,0,.439),arms=node(chest,0,.291);
 const paint=new THREE.MeshStandardMaterial({color:suit,roughness:.63,metalness:.32});
 const heavy=i===3||i===0, recon=i===2;
 part(chest,rubber,0,.145,0,.13,.204,.087,round);
 part(chest,dark,0,.325,0,.078,.073,.072,round);
 part(chest,trim,0,.24,0,heavy?.169:.147,.115,.1,round);
 for(let j=0;j<3;j++)part(chest,j===2?suit:dark,0,.086+j*.043,-.075,.184+j*.013,.038,.038).rotation.x=-.12;
 part(chest,rubber,0,.203,.092,.18,.215,.068);
 part(chest,suit,0,.207,.127,.144,.164,.025);
 part(chest,dark,0,.014,0,.246,.052,.18);
 part(chest,edge,0,.014,-.095,.067,.046,.019);
 const top=[220,222,225,220,224,221,224,221][i];
 armorSurface(head,0,0,0,.079,.189,.086,[[0,.22],[.05,.53],[.16,.83],[.34,.98],[.56,1],[.76,.91],[.94,.62],[1,.38]],[helmetCenters[i],23,top,284-top],paint);
 part(head,suit,0,.02,.019,.074,.076,.073,round);
 if(recon){
  part(head,'#515835',0,.053,.005,.087,.054,.094,round);
  part(head,dark,0,.046,-.087,.033,.042,.012);
  part(chest,rubber,-.116,.41,.073,.008,.27,.008).rotation.z=.11
 }
 const legs=[];
 for(let side of [-1,1]){
  const plate=part(chest,suit,side*.059,.244,-.105,.113,.089,.036);
  plate.rotation.z=side*.17;plate.rotation.y=-side*.22;
  part(chest,edge,side*.058,.263,-.127,.066,.01,.008).rotation.z=side*.17;
  part(chest,dark,side*.047,.135,-.102,.065,.066,.027);
  part(chest,trim,side*.047,.144,-.118,.062,.023,.009);
  const lx=legCenters[i][side===1?0:1];
  part(head,dark,side*.076,-.006,0,.013,.033,.028,round);
  if(recon){
   pipe(head,rubber,side*.031,.002,-.083,.026,.03);
   pipe(head,'!#8ae665',side*.031,.002,-.1,.015,.007)
  }
  part(chest,suit,side*.067,.242,-.084,.077,.078,.031,round).rotation.z=side*.18;
  part(chest,recon?'#42442a':rubber,side*.101,.277,-.067,.031,.129,.034).rotation.z=-side*.3;
  part(chest,edge,side*.101,.288,-.088,.034,.02,.015);
  part(chest,recon?'#4d5736':dark,side*.104,.018,-.079,.055,.077,.052);
  const hip=node(root,side*.078,.54),knee=node(hip,0,-.235),ankle=node(knee,0,-.236);
  part(hip,rubber,0,-.11,0,.054,.146,.052,round);
  armorSurface(hip,0,-.1,0,.068,.184,.071,limbShape,[lx,11,430,55],paint);
  part(hip,dark,0,-.137,0,.069,.018,.072,tube);
  part(hip,recon?'#485532':dark,side*.062,-.105,.009,.038,.094,.071);
  part(knee,rubber,0,-.107,0,.045,.146,.053,round);
  armorSurface(knee,0,-.129,0,.054,.171,.058,limbShape,[shinCenters[i][side===1?0:1],10,543,50],paint);
  part(knee,dark,0,-.006,-.036,.059,.064,.048,round);
  part(knee,trim,0,-.008,-.054,.05,.052,.039,round);
  part(ankle,rubber,0,-.022,-.028,.109,.061,.174);
  part(ankle,dark,0,-.005,-.032,.056,.047,.096,round);
  part(ankle,rubber,0,-.058,-.028,.113,.021,.179);
  legs.push({hip,knee,ankle,side});
  const shoulder=node(arms,side*.156,0,0);
  part(shoulder,dark,0,-.079,-.038,.046,.111,.053,round).rotation.x=.48;
  part(shoulder,suit,side*.011,-.021,0,heavy?.079:.066,.082,.079,round).rotation.z=side*.28;
  part(shoulder,trim,side*.019,-.047,-.007,.064,.043,.081,round);
  part(shoulder,edge,side*.058,-.019,-.048,.012,.012,.011,round);
  part(shoulder,dark,side*.016,-.06,-.008,.067,.015,.08,tube);
  part(shoulder,trim,side*.024,-.015,-.058,.09,.068,.034).rotation.z=side*.24;
  part(shoulder,edge,side*.025,-.018,-.077,.051,.009,.005).rotation.z=side*.24;
  const elbow=node(shoulder,0,-.149,-.089);
  elbow.rotation.y=side*.61;elbow.rotation.x=.45;
  part(elbow,dark,0,0,0,.049,.054,.054,round);
  part(elbow,suit,0,0,-.085,.047,.049,.099,round);
  part(elbow,rubber,0,0,-.18,.05,.05,.063,round)
 }
 const hand=node(arms,.04,-.015,-.232);
 const shadow=new THREE.Mesh(new THREE.PlaneGeometry(.74,.54),bootShade);
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.016;root.add(shadow);
 root.scale.set(i===4||i===6?.89:1,1,1);
 return {root,chest,head,arms,legs,hand,phase:0,kick:0,models:[],shadow}
}
function initRigs(sheet){
 const soft=surface(96,96),shade=soft.createRadialGradient(48,48,4,48,48,48);
 shade.addColorStop(0,'#000000ee');shade.addColorStop(.5,'#00000084');shade.addColorStop(1,'#00000000');
 soft.fillStyle=shade;soft.fillRect(0,0,96,96);
 bootShade=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(soft.canvas),transparent:true,depthWrite:false});
 const atlas=new THREE.Texture(sheet);atlas.colorSpace=THREE.SRGBColorSpace;atlas.needsUpdate=true;
 reference=new THREE.MeshBasicMaterial({map:atlas});
 for(let i=0;i<8;i++)rigs.push(soldier(i));
 view=new THREE.Scene();eye=new THREE.PerspectiveCamera(56,1,.01,3);
 view.add(new THREE.HemisphereLight(0xfff2dc,0x999999,1.85));
 const sun=new THREE.DirectionalLight(0xffeddb,2.6);sun.position.set(-2,4,1);view.add(sun);
 const rim=new THREE.DirectionalLight(0x9edfff,2.15);rim.position.set(3,2,-4);view.add(rim);
 const muzzleLight=new THREE.PointLight(0xffb055,0,1.15);
 muzzleLight.position.set(.08,.035,-.77);view.add(muzzleLight);view.userData.flash=muzzleLight;
 const softened=weaponEdges();
 for(let k=1;k<weapons.length;k++){
  const g=makeWeapon(view,k);held[k]=g;
  part(g,dark,-.09,-.126,-.039,.066,.073,.22,round).rotation.x=.44;
  part(g,rubber,-.047,-.059,-.161,.057,.058,.075,round);
  part(g,edge,-.099,-.13,-.013,.071,.074,.067,round);
  part(g,rubber,.021,-.093,.032,.057,.085,.07,round);
  if(k>=6){
   const cuff=node(g,-.09,-.115,-.095);cuff.rotation.set(.43,-.25,.15);
   for(let j=0;j<4;j++)part(cuff,j===0?edge:rubber,0,0,.032*j,.067,.021,.067,tube).rotation.x=Math.PI/2;
   for(let j=0;j<4;j++){
    const finger=part(g,'#30383b',-.041,-.028,-.214-j*.022,.017,.035,.014,round);
    finger.rotation.z=.33
   }
   part(g,rubber,-.065,-.061,-.232,.041,.045,.071,round);
   part(g,'#49504b',-.088,-.047,-.225,.022,.034,.047,round)
  }
  g.traverse(o=>{if(o.geometry===cube)o.geometry=softened})
 }
}
function updateRigs(t){
 const dt=Math.max(0,Math.min(.08,(t-lastFrame)/1000));lastFrame=t;
 const active=new Set();
 for(const p of all){
  if(p.id===id||!p.hp)continue;
  const s=rigs[p.skin],{root,chest,head,arms,legs}=s;active.add(s);teamEffects(p,s);
  const dx=p.x-root.position.x,dz=p.y-root.position.z;
  const snap=!root.visible||s.id!==p.id||Math.hypot(dx,dz)>1.2;
  const k=snap?1:1-Math.exp(-22*dt);
  root.position.x+=dx*k;root.position.z+=dz*k;root.rotation.y=-p.a-Math.PI/2;
  root.position.y=p.z;
  const lift=Math.max(0,p.z-(p.ground||0)),pull=p.move?Math.sin(p.move.t*Math.PI):0;
  s.shadow.position.y=.016-lift;
  s.shadow.visible=!p.move;
  s.marker.position.y=1.23-.34*p.duck;
  s.field.position.y=.58-.16*p.duck;
  const dist=snap?0:Math.hypot(dx,dz)*k;
  s.phase+=dist*8.4;
  const pace=Math.min(1,dist/Math.max(.001,dt)/1.9);
  const stride=Math.sin(s.phase)*pace;
  const norm=Math.hypot(p.f,p.r)||1;
  for(const {hip,knee,ankle,side} of legs){
   hip.position.y=.54-.318*p.duck;
   const bend=.12+2.34*p.duck+Math.min(.88,lift*2+pull*.62)*(side===1?1:.52)+(1-p.duck)*Math.max(0,side*Math.cos(s.phase))*.78*pace;
   hip.rotation.x=side*stride*.59*p.f/norm*(1-.7*p.duck)+bend*.5;
   hip.rotation.z=side*(.065+stride*.48*p.r/norm);
   knee.rotation.x=-bend;
   ankle.rotation.x=bend-hip.rotation.x;ankle.rotation.z=-hip.rotation.z
  }
  if(!snap&&p.shots!==s.shots)s.kick=1;
  s.id=p.id;s.shots=p.shots;s.kick=Math.max(0,s.kick-dt*7);
  chest.position.x=.053*p.lean;chest.rotation.z=-.51*p.lean;chest.position.y=.55-.318*p.duck+Math.sin(t*.003+p.id)*.006-Math.abs(stride)*.034;
  chest.rotation.x=-.115-.49*pull-.13*pace-.21*p.duck;chest.rotation.y=stride*.11;
  head.rotation.x=-chest.rotation.x;head.rotation.y=-chest.rotation.y;
  arms.rotation.x=p.move?.65*pull:p.pitch-chest.rotation.x+s.kick*.16;arms.position.z=.036*s.kick;
  const model=s.models[p.weapon]??=makeWeapon(s.hand,p.weapon);
  s.models.forEach(m=>m.visible=p.armed&&m===model&&!p.move);model.userData.burst.visible=s.kick>.52
 }
 for(const s of rigs)s.root.visible=active.has(s)
}
let sightBlend=0;
function sightActive(){
 return weapon>=6&&aiming&&!me.move&&!me.reload&&me.throwWait<.43
}
function drawWeapon(t,X,Y,S){
 const pace=Math.min(1,Math.hypot(me.f,me.r))*(aiming?.3:1);
 const elapsed=Math.min(.06,Math.max(0,(t-(drawWeapon.prev||t))/1000));drawWeapon.prev=t;
 sightBlend+=((sightActive()?1:0)-sightBlend)*(1-Math.exp(-26*elapsed));
 if(!sightActive()&&(weapon<6||me.move||me.reload))sightBlend=0;
 walk+=elapsed*(me.sprint?13:9)*pace;
 const sway=Math.sin(walk)*9*pace,bob=Math.abs(Math.cos(walk))*10*pace;
 const dip=Math.max(0,me.reload?Math.sin(Math.PI*me.reload/reloadTimes[me.weapon])*.85:0,Math.max(0,me.throwWait-.43)*2.6,1-(t-switched)/220,me.move?1.45*Math.sin(Math.PI*me.move.t):0);
 if(!weapon){
  const gx=X+(-102+sway)*S,gy=H+(-356+bob+flash*26+dip*240)*S;
  c.drawImage(gun,gx,gy,700*S,356*S);
  if(flash>.35){
   const x=gx+160*S,y=gy+45*S,g=c.createRadialGradient(x,y,0,x,y,75*S);
   g.addColorStop(0,'white');g.addColorStop(.3,'#ffbb45');g.addColorStop(1,'#ff741100');
   box(g,x-80*S,y-80*S,160*S,160*S)
  }
  return
 }
 eye.aspect=W/H;eye.updateProjectionMatrix();
 held.forEach((g,i)=>g.visible=i===weapon);
 const gunModel=held[weapon],kick=flash*[0,.45,1,.86,1,1.45,.58,1.08,.47][weapon];
 gunModel.position.set(.131+sway*.00065,-(weapon>=6?.166:weapon>=3?.196:.15)-bob*.00065-dip*.22,-.355+kick*.028);
 gunModel.rotation.set(.105+kick*.12,.185,-.055);
 const blend=sightBlend;
 gunModel.position.x*=1-blend;
 gunModel.position.y+=( (weapon===7?-.081:-.106)-gunModel.position.y)*blend;
 gunModel.position.z+=(-.315+kick*.018-gunModel.position.z)*blend;
 gunModel.rotation.set((.105+kick*.12)*(1-blend),.185*(1-blend),(-.055-me.r*.045)*(1-blend));
 view.userData.flash.intensity=flash*1.2;
 gunModel.userData.burst.visible=flash>.48;
 renderer.autoClear=false;renderer.clearDepth();renderer.render(view,eye);renderer.autoClear=true
}



// A shared rounded cube for first-person parts. Keep the armor batching geometry separate.
function weaponEdges(){
 const geo=new THREE.BoxGeometry(1,1,1,3,3,3);
 const {position,normal}=geo.attributes,v=new THREE.Vector3(),core=new THREE.Vector3();
 for(let i=0;i<position.count;i++){
  v.fromBufferAttribute(position,i);
  for(const axis of ['x','y','z'])if(Math.abs(v[axis])<.4)v[axis]=Math.sign(v[axis])*.45;
  core.copy(v).clampScalar(-.45,.45);v.sub(core).normalize();
  normal.setXYZ(i,v.x,v.y,v.z);core.addScaledVector(v,.05);
  position.setXYZ(i,core.x,core.y,core.z)
 }
 return geo
}

function industrial(g,kind){
 const rect=(color,...args)=>{g.fillStyle=color;g.fillRect(...args)};
 const grad=(x,y,x2,y2,colors)=>{
  const l=g.createLinearGradient(x,y,x2,y2);colors.forEach((v,i)=>l.addColorStop(i/(colors.length-1),v));return l
 };
 function caution(x,y,w,h){
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();rect('#e2aa41',x,y,w,h);
  for(let j=x-16;j<x+w;j+=18){g.fillStyle='#1b2026';g.beginPath();g.moveTo(j,y);g.lineTo(j+9,y);g.lineTo(j+9-h,y+h);g.lineTo(j-h,y+h);g.fill()}
  g.restore()
 }
 g.save();g.globalCompositeOperation='overlay';g.globalAlpha=.88;
 g.drawImage(metalPhoto,0,0,256,256);g.restore();
 function beam(x,y,w,h){
  rect('#14191e',x-2,y-2,w+4,h+4);
  rect(grad(x,y,x+(w<h?w:0),y+(h<=w?h:0),['#a4a6a0','#525960','#252a2e']),x,y,w,h)
 }
 function stamp(label,x,y,size){
  g.fillStyle='#f4edcfda';g.font='900 '+size+'px Arial';g.fillText(label,x,y)
 }
 if(kind==='wall'){
  rect(grad(0,0,0,256,['#071321d9','#19212b50','#080e18cc','#0001','#101319aa']),0,0,256,256);
  for(let x of [3,239])beam(x,0,14,256);
  for(let y of [7,82,128,242])beam(2,y,252,7);
  rect('#131a20',40,36,176,32);
  for(let j=0;j<6;j++)rect('#454a4d',44,38+j*5,168,2);
  rect('#10161b',58,141,140,10);rect('#fff4d9',67,144,122,4);
  const cone=g.createRadialGradient(128,146,1,128,146,103);cone.addColorStop(0,'#fff2c980');cone.addColorStop(1,'#ffeac200');rect(cone,18,139,220,103);
  stamp('DEATH',36,166,18);stamp('BATTALION',36,187,18);stamp('07',166,188,33);caution(25,230,206,5)
 }
 if(kind==='crate'||kind==='cargo'){
  if(kind==='crate'){
   rect('#453c2c',95,95,66,66);rect('#a88245',99,99,58,58);stamp('07',108,141,35)
  }else{
   for(let x=9;x<246;x+=20)rect(grad(x,0,x+16,0,['#141c2477','#89959a66','#0005']),x,10,16,236);
   rect('#16232abb',28,53,108,54);stamp('R–04',35,92,37);
   rect('#cab582',172,155,51,36);rect('#22272a',175,158,45,10);
   for(let j=0;j<4;j++)rect('#2d3536',176,171+j*4,25+j*4,2)
  }
  for(let x of [3,239])beam(x,3,14,250);
  for(let y of [3,236])beam(3,y,250,16);
  caution(37,21,182,12);
  for(let x of [3,225])for(let y of [3,225]){
   rect('#34383b',x,y,28,28);rect('#171d21',x+6,y+7,16,13);rect('#798086',x+6,y+20,16,2)
  }
 }
 for(let j=0;j<1900;j++){
  let x=Math.random()*256,y=Math.random()*256;
  rect(Math.random()<.48?'#00000028':'#ffe4bc27',x,y,Math.random()*2,Math.random()**7*14+1)
 }
 rect(grad(0,0,0,256,['#0003','#0000','#0001','#070c16a8']),0,0,256,256);
 rect(grad(0,0,256,0,['#0005','#0000','#0000','#0004']),0,0,256,256)
}
function deck(){
 const N=map.length,u=N>15?76:112,g=surface(N*u,N*u);g.scale(u,u);
 function fill(c,...p){g.fillStyle=c;g.fillRect(...p)}
 function pool(x,z,r,color){
  const a=g.createRadialGradient(x,z,0,x,z,r);a.addColorStop(0,color);a.addColorStop(1,'#00000000');fill(a,x-r,z-r,2*r,2*r)
 }
 fill('#555b60',0,0,N,N);
 for(let z=0;z<N;z++)for(let x=0;x<N;x++){
  fill('rgba(205,193,172,'+(.12+Math.random()*.12)+')',x,z,.99,.99);
  fill('#21282c',x,z,1,.012);fill('#21282c',x,z,.012,1);
  fill('#ffffff38',x,z+.012,1,.009);fill('#ffffff28',x+.012,z,.008,1);
  for(let a of [.052,.95])for(let b of [.052,.95])fill('#27272599',x+a,z+b,.018,.018);
  if((x*5+z*7)%13===0)for(let j=0;j<12;j++)fill('#1a2229',x+.13+j*.06,z+.33,.036,.34)
 }
 for(let j=0;j<320000;j++)fill(j%2?'#171d2333':'#e3dfd229',Math.random()*N,Math.random()*N,.01+Math.random()*.018,.012);
 g.save();g.globalCompositeOperation='overlay';g.globalAlpha=.98;
 for(let x=0;x<N;x+=5)for(let z=0;z<N;z+=5)g.drawImage(concretePhoto,x,z,5,5);
 g.restore();
 if(N>15){harborPaint(g);for(let x of [4,12,20])for(let y of [4,12,20])pool(x,y,5,"#ffeace88")}else for(let x of [2,5,7.5,10,13])for(let z of [2.5,7.5,12.5])pool(x,z,2.35,x<6?'#82cbff98':x>9?'#ffb67291':'#fff4c9a8');
 for(let j=0;j<4;j++){
  g.save();g.translate(N/2,N/2);g.rotate(j*Math.PI/2);
  fill('#303436',-1.82,-1.85,3.64,.105);
  for(let x=-1.78;x<1.8;x+=.155){g.save();g.translate(x,-1.8);g.rotate(.52);fill('#e5ac46',-.03,-.052,.064,.108);g.restore()}
  fill('#c5964a',-.045,-1.76,.09,.83);fill('#292d32',-.025,-1.76,.05,.83);
  g.restore()
 }
 for(let z=0;z<N;z++)for(let x=0;x<N;x++)if(map[z][x]!=='.'){
  for(let i=1;i<=24;i++){let d=i*.025;fill('rgba(3,9,16,'+(.105*(1-i/25))+')',x-d,z-d,1+2*d,1+2*d)}
 }
 if(N===15) for(let j=0;j<4;j++){
  g.save();g.translate(N/2,N/2);g.rotate(j*Math.PI/2);
  for(let [x,len] of [[-5.88,11.8],[-2,5]]){
   fill('#20262d',x-.083,-len/2,.166,len);
   for(let i=1;i<13;i++)fill(j===0||j===1?'#29baff12':'#ff782812',x-.024*i,-len/2,.048*i,len)
  }
  g.restore()
 }
 const tex=new THREE.CanvasTexture(g.canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
 // Scuffed tire tracks, painted loading bays and embedded steel drain channels.
 g.save();
 for(const side of [-1,1]){
  g.save();g.translate(N/2,N/2);if(side<0)g.rotate(Math.PI);
  const lane=N===25?4.2:2.1;
  for(const wheel of [-.43,.43]){
   g.save();g.translate(lane+wheel,0);g.rotate(.08);
   for(let j=-N*4;j<N*4;j++){
    g.save();g.translate(Math.sin(j*.04)*.13,j*.115);g.rotate(.19);
    fill('#16151624',-.068,0,.136,.074);fill('#15181823',-.022,0,.044,.11);g.restore()
   }
   g.restore()
  }
  for(let j=-4;j<4;j++){
   const x=j*.86,z=N/2-3.78;
   fill('#171e24',x,z,.85,.19);
   fill('#9e9a8b',x,z,.85,.014);
   for(let k=0;k<14;k++)fill('#535a5c',x+k*.06,z+.022,.025,.148)
  }
  g.restore()
 }
 g.restore();
 // Project each obstacle along the key light once, keeping overlapping shadows uniform.
 const shade=surface(N*u,N*u);shade.scale(u,u);shade.fillStyle='#0a1525';
 for(let z=0;z<N;z++)for(let x=0;x<N;x++){
  const k=map[z][x];if(k==='.')continue;
  const h=k==='1'?(x*z===0||x===N-1||z===N-1?1.76:3.6):k==='4'?.81:1.29;
  const dx=-4*h/9,dz=6*h/9;
  shade.beginPath();shade.moveTo(x,z);shade.lineTo(x+1,z);shade.lineTo(x+1,z+1);
  shade.lineTo(x+1+dx,z+1+dz);shade.lineTo(x+dx,z+1+dz);shade.lineTo(x+dx,z+dz);shade.fill()
 }
 g.save();g.globalAlpha=N===25?.38:.23;g.filter='blur(3px)';g.drawImage(shade.canvas,0,0,N,N);g.restore();
 const mesh=new THREE.Mesh(new THREE.PlaneGeometry(N,N),new THREE.MeshStandardMaterial({map:tex,bumpMap:tex,bumpScale:.022,metalness:.14,roughness:.61}));
 mesh.receiveShadow=true;mesh.rotation.x=-Math.PI/2;mesh.position.set(N/2,0,N/2);scene.add(mesh)
}
function fittings(block,steel,white,blue,red){
 const black=new THREE.MeshLambertMaterial({color:0x252b33});
 for(let a of [1,14]){
  const s=a===1?1:-1,col=s===1?blue:red;
  for(let j of [1.5,4.5,7.5,10.5,13.5]){
   for(let [m,y,w,h,d] of [[black,1.75,.22,3.5,.24],[steel,1.75,.27,3.5,.14],[black,.29,.34,.58,.34],[col,1.22,.28,.42,.046],[col,2.97,.28,.055,.48]]){
    block(m,a+s*.1,y,j,w,h,d);block(m,j,y,a+s*.1,d,h,w)
   }
  }
 }
 for(let z of [2.4,5.4,9.6,12.6]){
  block(black,7.5,3.31,z,13,.13,.18);
  for(let x of [3,7.5,12]){
   block(steel,x,3.22,z,1.63,.08,.32);
   block(white,x,3.17,z,1.46,.035,.16)
  }
 }
 for(let x of [5.1,9.9]){
  for(let offset of [0,.19]){
   const p=pipe(scene,offset?'#746451':'#454952',x+offset,3.11,7.5,offset?.055:.102,13);
   for(let z=1.5;z<14;z+=1.5)block(black,x+offset,3.11,z,.23,.23,.052)
  }
 }
}
let concretePhoto,metalPhoto,flareMap,shotLamp;
function muzzle(){
 if(!flareMap){
  const g=surface(256,256);
  g.translate(128,128);
  function glow(size,first,second){
   let a=g.createRadialGradient(0,0,0,0,0,size);
   a.addColorStop(0,first);a.addColorStop(.35,second);a.addColorStop(1,'#ff630000');
   g.fillStyle=a;g.fillRect(-size,-size,2*size,2*size)
  }
  glow(128,'#fffedb','#ff8e36bb');
  for(let i=0;i<14;i++){
   g.rotate(2.4);g.save();g.scale(.05+(i%4)*.026,.36+(i%5)*.15);
   glow(123,'#ffffff','#ffbd56dc');g.restore()
  }
  glow(32,'white','#fffcd3');
  flareMap=new THREE.CanvasTexture(g.canvas);flareMap.colorSpace=THREE.SRGBColorSpace
 }
 const flare=new THREE.Sprite(new THREE.SpriteMaterial({map:flareMap,blending:THREE.AdditiveBlending,depthWrite:false}));
 flare.scale.setScalar(.39);return flare
}
function detailCover(block){
 const frame=new THREE.MeshStandardMaterial({color:0x43474a,metalness:.45,roughness:.53});
 const bevel=new THREE.MeshStandardMaterial({color:0x847d6e,metalness:.48,roughness:.38});
 const inset=new THREE.MeshLambertMaterial({color:0x202328});
 for(let z=1;z<map.length-1;z++)for(let x=1;x<map.length-1;x++){
  const type=map[z][x];if(type!=='2'&&type!=='3')continue;
  const a=x+.5,b=z+.5;
  for(let sx of [-1,1])for(let sz of [-1,1]){
   block(frame,a+sx*.472,.64,b+sz*.472,.107,1.29,.107);
   for(let h of [.088,1.194]){
    block(inset,a+sx*.466,h,b+sz*.466,.15,.157,.15);
    block(bevel,a+sx*.465,h+.04,b+sz*.465,.158,.018,.158)
   }
  }
  for(let h of [.046,1.245])block(frame,a,h,b,1.04,.092,1.04);
  for(let s of [-1,1]){
   block(bevel,a+s*.522,1.268,b,.008,.014,.85);
   block(bevel,a,1.268,b+s*.522,.85,.014,.008);
   if(type==='2')for(let j of [-.345,.345]){
    block(bevel,a+j,.64,b+s*.514,.021,1.15,.032);
    block(bevel,a+s*.514,.64,b+j,.032,1.15,.021);
    for(let y of [.24,.9]){
     block(inset,a+j,y,b+s*.514,.063,.047,.05);
     block(inset,a+s*.514,y,b+j,.05,.047,.063)
    }
   }
  }
 }
}
function pools(){
 const ctx=surface(256,256),gradient=ctx.createRadialGradient(128,128,0,128,128,128);
 gradient.addColorStop(0,'#fff6dfcf');gradient.addColorStop(.12,'#ffe2ad68');gradient.addColorStop(.48,'#ffc79123');gradient.addColorStop(1,'#ffcf8800');
 ctx.fillStyle=gradient;ctx.fillRect(0,0,256,256);
 const light=new THREE.SpriteMaterial({map:new THREE.CanvasTexture(ctx.canvas),blending:THREE.AdditiveBlending,depthWrite:false});
 for(let z of [4,5.5,7.5,9.5,11])for(let x of [7.5]){
  const glow=new THREE.Sprite(light);glow.position.set(x,3.12,z);glow.scale.set(3.5,1.35,1);scene.add(glow)
 }
 shotLamp=new THREE.PointLight(0xff9d41,0,3.4);scene.add(shotLamp)
}

function armoryHud(X,Y,m){
 const n=map.length,x=me.team?n-2:2,y=n/2,color=me.team?'#ff9176':'#79dfff';
 box(color,11+(x-1)*m,11+(y-1.5)*m,2*m,3*m);
 box('#0c1b29',11+(x-1)*m+2,11+(y-1.5)*m+2,2*m-4,3*m-4);
 if(!me.hp||me.armed||me.roundEnd)return;
 const d=Math.hypot(x-me.x,y-me.y);
 const label=me.rack?(mobile?'TAP TAKE GUN':'B  /  CHOOSE A GUN'):'RETURN TO ARMORY  '+Math.ceil(d)+'m';
 box('#07131fed',X-116,Y+24,232,32);
 box(color,X-116,Y+24,3,32);
 txt(label,X,Y+45,15,color,'center');
 if(!me.rack){
  c.save();c.translate(X,Y);c.rotate(Math.atan2(y-me.y,x-me.x)-angle);
  c.fillStyle=color;c.fill(new Path2D('M0 -23 L8 -7 L0 -11 L-8 -7 Z'));c.restore()
 }
}
function buildArmories(){
 const n=map.length;
 for(const side of [0,1]){
  const g=surface(768,384),color=side?'#ff7151':'#50cfff';
  g.fillStyle='#101e29';g.fillRect(0,0,768,384);
  g.fillStyle=color;g.fillRect(0,0,768,74);g.fillRect(0,370,768,14);
  g.fillStyle='#0a1723';g.font='bold 44px monospace';g.textAlign='center';
  g.fillText((side?'RED':'BLUE')+'  /  ARMORY',384,52);
  for(let i=0;i<3;i++){
   const y=112+i*92;
   g.fillStyle='#344652';g.fillRect(22,y-26,724,85);
   g.fillStyle='#cad9de';
   for(const [x,h,w,b] of [[105,0,135,29],[240,-9,190,42],[420,-5,130,26],[550,4,114,9],[295,26,27,25],[366,27,40,27],[308,-21,71,14]])g.fillRect(x,y+h,w,b);
   g.fillStyle=color;g.fillRect(253,y,33,7);g.fillRect(64,y,7,28)
  }
  const tex=new THREE.CanvasTexture(g.canvas);tex.colorSpace=THREE.SRGBColorSpace;
  const panel=new THREE.Mesh(new THREE.PlaneGeometry(2.8,1.4),new THREE.MeshBasicMaterial({map:tex}));
  panel.position.set(side?n-1.025:1.025,.84,n/2);panel.rotation.y=side?-Math.PI/2:Math.PI/2;scene.add(panel);
  const mat=new THREE.MeshBasicMaterial({color});
  for(const [dx,dz,w,h] of [[0,-1.48,2,.04],[0,1.48,2,.04],[side?-1:1,0,.04,3]]){
   const strip=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);
   strip.rotation.x=-Math.PI/2;strip.position.set((side?n-2:2)+dx,.018,n/2+dz);scene.add(strip)
  }
 }
}
function cladding(g){
 g.save();g.setTransform(1,0,0,1,0,0);
 const w=g.canvas.width,h=g.canvas.height;
 g.globalCompositeOperation='soft-light';g.globalAlpha=.68;
 for(let y=0;y<h;y+=w)g.drawImage(metalPhoto,0,y,w,w);
 g.globalCompositeOperation='source-over';g.globalAlpha=1;
 for(const y of [92,446,666,790,1224,1346]){
  g.fillStyle='#0c121bc4';g.fillRect(30,y,452,6);
  g.fillStyle='#eee2ca66';g.fillRect(30,y+6,452,3);
  for(const x of [50,115,397,462]){
   g.fillStyle='#131b21';g.fillRect(x-5,y-17,11,12);
   g.fillStyle='#b0aa97';g.fillRect(x-4,y-17,8,4);
   const drip=g.createLinearGradient(0,y+10,0,y+130);
   drip.addColorStop(0,'#642a0b66');drip.addColorStop(1,'#642a0b00');
   g.fillStyle=drip;g.fillRect(x-4,y+10,9,120)
  }
 }
 g.fillStyle='#101a24';g.fillRect(70,1260,200,64);
 g.fillStyle='#ffcc72';g.font='bold 21px monospace';g.fillText('CAUTION  //  07',75,1285);
 g.fillStyle='#c5cfd2';g.font='16px monospace';g.fillText('HIGH VOLTAGE',76,1311);
 g.restore()
}
function wallFrames(block,steel,white){
 const n=map.length,trim=new THREE.MeshStandardMaterial({color:0x737f85,metalness:.42,roughness:.46});
 for(let z=1;z<n-1;z++)for(let x=1;x<n-1;x++){
  if(map[z][x]!=='1')continue;
  for(const [dx,dz] of [[0,1],[0,-1],[1,0],[-1,0]]){
   if(map[z+dz][x+dx]==='1')continue;
   function bar(mat,u,y,w,h,d){
    block(mat,x+.5+dx*(.5+d*.38)+dz*u,y,z+.5+dz*(.5+d*.38)+dx*u,dx?d:w,h,dx?w:d)
   }
   for(const u of [-.45,.45])bar(steel,u,1.8,.067,3.6,.052);
   for(const y of [.1,1.79,3.54])bar(trim,0,y,1,.052,.063);
   bar(steel,0,1.58,.62,.09,.106);bar(white,0,1.553,.49,.022,.118);
   for(let i=0;i<5;i++)bar(trim,0,2.72+i*.064,.61,.024,.039)
  }
 }
}

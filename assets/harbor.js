function harbor(block,steel,white,blue,red){
 const paint=color=>new THREE.MeshLambertMaterial({color});
 const orange=paint(0xe17828),iron=paint(0x243542),sand=paint(0xc8b997),slate=paint(0x496474);
 const sky=surface(1024,512),gradient=sky.createLinearGradient(0,0,0,512);
 for(const [k,v] of [[0,'#368dc4'],[.37,'#a2d9ed'],[.54,'#ffe6bf'],[1,'#81aeb9']])gradient.addColorStop(k,v);
 sky.fillStyle=gradient;sky.fillRect(0,0,1024,512);
 let seed=107;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 for(let j=0;j<18;j++){
  const x=rand()*1024,y=80+rand()*160;
  for(let i=0;i<26;i++){
   const w=12+rand()*63,h=4+rand()*14;
   sky.save();sky.translate(x+rand()*190-95,y+rand()*16);sky.scale(w,h);
   const puff=sky.createRadialGradient(0,0,0,0,0,1);
   puff.addColorStop(0,'#fff5df40');puff.addColorStop(1,'#fff5df00');
   sky.fillStyle=puff;sky.fillRect(-1,-1,2,2);sky.restore()
  }
 }
 scene.background=new THREE.CanvasTexture(sky.canvas);scene.background.colorSpace=THREE.SRGBColorSpace;
 scene.fog=new THREE.FogExp2(0xcadce1,.026);
 shotLamp=new THREE.PointLight(0xffa04a,0,3.5);scene.add(shotLamp);
 block(slate,12.5,-.37,12.5,70,.2,70);
 function sign(x,y,z,text,angle,w,h,color){
  const g=surface(640,160);g.fillStyle=color;g.fillRect(0,0,640,160);
  g.strokeStyle='#ffffff88';g.lineWidth=6;g.strokeRect(10,10,620,140);
  g.fillStyle='#fff7df';g.font='900 95px Arial';g.textAlign='center';g.fillText(text,320,114,590);
  const tex=new THREE.CanvasTexture(g.canvas);tex.colorSpace=THREE.SRGBColorSpace;
  const panel=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex}));
  panel.rotation.y=angle;panel.position.set(x,y,z);scene.add(panel)
 }
 // Center lifting gantry, with all load-bearing feet inside solid map cells.
 for(const z of [9.5,15.5]){
  for(const x of [11.5,13.5]){
   block(orange,x,4.5,z,.53,2,.55);
   block(iron,x,3.65,z,.83,.26,.83);
   block(white,x,4.27,z,.55,.1,.57)
  }
  block(orange,12.5,5.53,z,11,.6,.64);
  block(iron,12.5,5.94,z,11,.16,.69);
  for(let x=7.3;x<18;x+=.75)block(iron,x,6.23,z,.035,.62,.035);
  block(orange,12.5,6.5,z,11,.045,.05);
  for(let x of [8.6,16.4])block(white,x,5.2,z,1.36,.07,.47);
  for(const s of [-1,1])sign(12.5,5.54,z+s*.327,'PORT   07',s>0?0:Math.PI,2.6,.52,'#1b3444')
 }
 for(let x of [8,12.5,17]){
  block(orange,x,5.36,12.5,.38,.38,6);
  block(iron,x,5.12,12.5,.49,.105,6)
 }
 for(const s of [-1,1]){
  const x=12.5+s*11.5,col=s<0?blue:red;
  for(let z=1;z<=24;z++){
   block(iron,x,1.86,z,.07,.41,.055);block(iron,z,1.86,x,.055,.41,.07)
  }
  block(iron,x,2.05,12.5,.06,.06,23);block(iron,12.5,2.05,x,23,.06,.06);
  block(col,x-s*.04,1.54,12.5,.08,.056,23);
  block(col,x-s*.9,.008,12.5,.045,.013,22);
  for(const z of [4.5,20.5]){
   sign(x-s*.06,1.13,z,s<0?'WEST  /  01':'EAST  /  02',-s*Math.PI/2,2.3,.57,s<0?'#16668a':'#ad4326')
  }
  for(let i=-5;i<32;i+=3){
   const h=2.5+Math.sin(i*15)*1.7;
   block(slate,x+s*6,h/2,i,3,h,2.9);block(sand,i,h*.38,x+s*7,2.9,h*.76,3)
  }
  // Dockside cranes outside the playable fence frame the skyline.
  for(const z of [4,21]){
   const q=x+s*3;
   block(orange,q,4,z,.44,8,.55);
   block(orange,q,6.4,z,.55,.39,10);
   block(iron,q,6.9,z-2,.78,.63,1.34);
   for(const j of [-1,1])block(iron,q,7.13,z+j*2.1,.07,.07,4.56,j*.37);
   block(iron,q,5,z+4,.033,2.7,.033);
   block(orange,q,3.63,z+4,.28,.23,.28)
  }
 }
 for(const [x,z] of [[7.5,5.5],[17.5,19.5],[17.5,5.5],[7.5,19.5]]){
  block(iron,x,3.67,z,3.5,.15,3.6);
  block(orange,x,3.8,z,3.56,.16,3.66);
  block(white,x,3.57,z,2.7,.04,.18)
 }
}
function harborPaint(g){
 g.save();
 for(const s of [-1,1]){
  g.save();g.translate(12.5,12.5);g.rotate(s<0?0:Math.PI);
  g.strokeStyle=s<0?'#449ac7':'#d66740';g.lineWidth=.11;
  g.beginPath();g.moveTo(-10.3,-10.4);g.lineTo(-10.3,10.4);g.stroke();
  g.strokeStyle='#f3bd63';g.lineWidth=.055;g.setLineDash([.43,.21]);
  for(const z of [-5.12,5.12]){
   g.beginPath();g.moveTo(-11,z);g.lineTo(0,z);g.stroke()
  }
  g.setLineDash([]);g.fillStyle='#ffffff99';g.font='900 .54px Arial';
  g.fillText(s<0?'01   /   WEST':'02   /   EAST',-10,2.15);
  for(const x of [-8,-5,-2]){
   g.beginPath();g.moveTo(x,-.45);g.lineTo(x+.43,0);g.lineTo(x,.45);g.lineTo(x+.15,.45);g.lineTo(x+.58,0);g.lineTo(x+.15,-.45);g.fill()
  }
  g.restore()
 }
 g.restore()
}

function portBackdrop(block,west,east,cargo,steel,gold){
 // Cargo stacks beyond the perimeter, sharing the existing material batches.
 for(const side of [-1,1])for(let lane=0;lane<6;lane++){
  const along=2+lane*4.2,outer=12.5+side*14.6;
  for(let layer=0;layer<1+(lane*5+(side+1))%3;layer++){
   const material=[cargo,west,east][(lane+layer+side+1)%3];
   const y=.7+layer*1.42;
   for(let panel=0;panel<3;panel++){
    const u=along+(panel-1)*1.3;
    block(material,u,y,outer,1.3,1.4,1.42);
    block(material,outer,y,u,1.42,1.4,1.3)
   }
   for(const h of [y-.65,y+.65]){
    block(steel,along,h,outer,3.96,.08,1.46);
    block(steel,outer,h,along,1.46,.08,3.96)
   }
  }
 }
 for(const z of [9.5,15.5]){
  for(const x of [8.4,16.6]){
   block(steel,x,5.06,z,.66,.32,.65);
   for(const s of [-1,1])block(steel,x+s*.16,4.59,z,.021,.77,.021);
   block(gold,x,4.15,z,.42,.17,.25);
   block(steel,x,4.02,z,.12,.16,.14)
  }
 }
}

// Mundo compartilhado: rua de subúrbio carioca no fim de tarde
import * as THREE from 'three';
const V3=THREE.Vector3;
export function buildWorld(scene,opt={}){
let seed=11;const sr=()=>(seed=seed*16807%2147483647)/2147483647;
const R=(a,b)=>a+sr()*(b-a),P=a=>a[Math.floor(sr()*a.length)];
function ctex(w,h,draw,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t;}
function speck(g,w,h,n,a){for(let i=0;i<n;i++){const v=Math.random()*255|0;g.fillStyle=`rgba(${v},${v},${v},${a})`;g.fillRect(Math.random()*w,Math.random()*h,2,2);}}
const MC={};const mat=c=>MC[c]||(MC[c]=new THREE.MeshLambertMaterial({color:c}));
const M=m=>typeof m==='string'?mat(m):m;
function box(w,h,d,m,x,y,z,par=scene,cast=false){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(m));o.position.set(x,y,z);o.castShadow=cast;par.add(o);return o;}
function cyl(rt,rb,h,m,x,y,z,par=scene,seg=12,cast=false){const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),M(m));o.position.set(x,y,z);o.castShadow=cast;par.add(o);return o;}
/* ---------- céu e luz de fim de tarde ---------- */
scene.background=ctex(8,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#2d6cb5');gr.addColorStop(.42,'#8fbfe6');gr.addColorStop(.68,'#f7dcae');gr.addColorStop(.84,'#f4b679');gr.addColorStop(1,'#e2905c');g.fillStyle=gr;g.fillRect(0,0,w,h);});
scene.fog=new THREE.Fog(0xeec79a,45,155);
scene.add(new THREE.HemisphereLight(0xd2e6ff,0x9a7452,1.25));
const sun=new THREE.DirectionalLight(0xffd7a3,2.7);sun.position.set(16,20,4);sun.target.position.set(0,0,-10);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-24,right:24,top:28,bottom:-28,near:1,far:90});sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;
scene.add(sun,sun.target);

/* ---------- chão, rua, calçada ---------- */
const dirt=new THREE.Mesh(new THREE.PlaneGeometry(400,400),mat('#94835f'));dirt.rotation.x=-Math.PI/2;dirt.position.y=-.02;scene.add(dirt);
const asph=ctex(512,512,(g,w,h)=>{g.fillStyle='#5f5b57';g.fillRect(0,0,w,h);speck(g,w,h,14000,.18);
  for(let i=0;i<6;i++){g.fillStyle='rgba(38,36,34,.13)';g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,20+Math.random()*60,14+Math.random()*40,Math.random()*3,0,7);g.fill();}
  g.strokeStyle='rgba(28,28,28,.55)';g.lineWidth=1.6;for(let i=0;i<9;i++){g.beginPath();let x=Math.random()*w,y=Math.random()*h;g.moveTo(x,y);for(let k=0;k<7;k++){x+=Math.random()*50-25;y+=Math.random()*50-25;g.lineTo(x,y);}g.stroke();}},2,13);
const street=new THREE.Mesh(new THREE.PlaneGeometry(10,120),new THREE.MeshLambertMaterial({map:asph}));street.rotation.x=-Math.PI/2;street.position.z=-35;street.receiveShadow=true;scene.add(street);
const cem=ctex(256,256,(g,w,h)=>{g.fillStyle='#cbbfad';g.fillRect(0,0,w,h);speck(g,w,h,4000,.1);g.strokeStyle='rgba(90,78,66,.4)';g.lineWidth=2;for(let y=0;y<=h;y+=64){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();}g.beginPath();g.moveTo(w/2,0);g.lineTo(w/2,h);g.stroke();},1,40);
for(const s of[-1,1]){const sw=new THREE.Mesh(new THREE.BoxGeometry(2.6,.15,120),new THREE.MeshLambertMaterial({map:cem}));sw.position.set(s*6.3,.075,-35);sw.receiveShadow=true;scene.add(sw);box(.12,.16,120,'#e8e2d6',s*5.04,.08,-35);}
cyl(.35,.35,.02,'#3a3633',2.2,.01,-27,scene,20);

/* ---------- casas do subúrbio ---------- */
const WALL=['#efc96a','#e07a5f','#86b9a0','#f3ead2','#93c9e6','#f4a261','#cdb4db','#f6bd60','#a8dadc','#ffd6a5','#d8e2a8'];
function facade(col){return ctex(256,256,(g,w,h)=>{g.fillStyle=col;g.fillRect(0,0,w,h);speck(g,w,h,2600,.07);
  const gr=g.createLinearGradient(0,h*.55,0,h);gr.addColorStop(0,'rgba(70,45,25,0)');gr.addColorStop(1,'rgba(70,45,25,.38)');g.fillStyle=gr;g.fillRect(0,0,w,h);
  for(let i=0;i<7;i++){g.fillStyle='rgba(60,40,30,.12)';g.fillRect(Math.random()*w,h*.04,3+Math.random()*4,Math.random()*h*.3);}
  if(Math.random()<.6){g.strokeStyle=Math.random()<.7?'#1c1c1c':'#2d2d7a';g.lineWidth=4;g.lineCap='round';let x=16+Math.random()*70;const y=h*.66;for(let k=0;k<5;k++){g.beginPath();g.moveTo(x,y+18);g.quadraticCurveTo(x+8,y-20,x+16,y+16);g.lineTo(x+25,y-12);g.stroke();x+=30;}}});}
const facades=WALL.map(facade);
const brickTex=ctex(256,256,(g,w,h)=>{g.fillStyle='#cdb89a';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=16)for(let x=-32;x<w;x+=32){const o=(y/16)%2?16:0;g.fillStyle=`hsl(${13+Math.random()*9},${46+Math.random()*14}%,${38+Math.random()*11}%)`;g.fillRect(x+o+1.5,y+1.5,29,13);}speck(g,w,h,1500,.08);});
const winTex=ctex(128,128,(g,w,h)=>{g.fillStyle='#ece6d8';g.fillRect(0,0,w,h);const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#4a6476');gr.addColorStop(1,'#18232c');g.fillStyle=gr;g.fillRect(9,9,w-18,h-18);g.fillStyle='#111';for(let x=20;x<w-12;x+=15)g.fillRect(x,9,4,h-18);g.fillRect(9,h/2-2,w-18,4);});
const GATE=['#2d5e3a','#8a2222','#2b3f6e','#d9d6cc','#5b4636','#1f1f1f'],gates={};
const gateTex=c=>gates[c]||(gates[c]=ctex(256,200,(g,w,h)=>{g.fillStyle=c;g.fillRect(0,0,w,h);g.fillStyle='rgba(0,0,0,.25)';for(let x=6;x<w;x+=14)g.fillRect(x,0,4,h);g.fillStyle='rgba(255,255,255,.14)';g.fillRect(0,0,w,10);g.fillRect(0,h/2,w,6);speck(g,w,h,900,.1);}));
const signTex=ctex(512,128,(g,w,h)=>{g.fillStyle='#c8102e';g.fillRect(0,0,w,h);g.fillStyle='#ffd23f';g.font='70px "Bowlby One", Impact, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('BAR DO ZÉ',w/2,58);g.font='bold 22px Rubik, sans-serif';g.fillStyle='#fff';g.fillText('SALGADO · SINUCA · GELADA',w/2,108);});

function chair(x,z,ry){const g=new THREE.Group();g.position.set(x,.15,z);g.rotation.y=ry;scene.add(g);const w='#f2f2ee';box(.45,.05,.45,w,0,.45,0,g,true);box(.45,.45,.05,w,0,.7,-.2,g,true);for(const a of[-1,1])for(const b of[-1,1])box(.04,.45,.04,w,a*.19,.22,b*.19,g);}
function house(side,zc,w,opt={}){
  const brick=opt.bar?false:sr()<.3,two=opt.bar?false:sr()<.45,h=two?5.7:3.2,d=R(6,9);
  const grp=new THREE.Group();grp.position.set(side*(7.6+d/2),0,zc);scene.add(grp);
  let tex;if(brick){tex=brickTex.clone();tex.needsUpdate=true;tex.repeat.set(w/3,h/3);}else tex=opt.bar?facade('#ffd23f'):P(facades);
  const bm=new THREE.MeshLambertMaterial({map:tex});
  const body=new THREE.Mesh(new THREE.BoxGeometry(d,h,w),bm);body.position.y=h/2;body.castShadow=body.receiveShadow=true;grp.add(body);
  const fx=-side*(d/2+.02),ry=-side*Math.PI/2;
  const pl=(map,pw,ph,lz,ly,col)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(pw,ph),map?new THREE.MeshLambertMaterial({map}):mat(col));m.position.set(fx,ly,lz);m.rotation.y=ry;grp.add(m);return m;};
  if(opt.bar){pl(null,4.2,2.3,.3,1.15,'#2a1f18');pl(signTex,5.4,1.35,0,2.6);pl(null,1,1.6,-1.2,.95,'#3d6b8f');
    for(let i=0;i<3;i++)chair(side*6.2,zc-2+i*1.2,side>0?-Math.PI/2:Math.PI/2);cyl(.42,.42,.04,'#f2f2ee',side*6.75,.88,zc-.8,scene,16,true);cyl(.04,.04,.72,'#f2f2ee',side*6.75,.5,zc-.8);}
  else{pl(gateTex(P(GATE)),2.4,2.1,-w/2+1.55,1.05);if(w>4.6)pl(brick?null:winTex,1.2,1,w/2-1.1,1.6,'#2a1d17');
    if(two){pl(brick?null:winTex,1.2,1,-w/4,4.3,'#2a1d17');pl(brick?null:winTex,1.2,1,w/4,4.3,'#2a1d17');}}
  if(!brick&&!opt.bar&&sr()<.45){const rh=1.1,r=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,3),mat('#b5562f'));r.rotation.x=-Math.PI/2;r.scale.set((d+.4)/1.732,w+.3,rh/1.5);r.position.y=h+rh/3;r.castShadow=true;grp.add(r);}
  else{box(d+.12,.3,w+.12,bm,0,h+.15,0,grp);
    if(sr()<.65){const tx=R(-d/4,d/4),tz=R(-w/4,w/4);cyl(.55,.5,.8,'#2c6db8',tx,h+.7,tz,grp,18,true);cyl(.58,.58,.08,'#1f4f8a',tx,h+1.12,tz,grp,18);}
    if(brick)for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])cyl(.015,.015,.9,'#3b2a20',a*(d/2-.15),h+.75,b*(w/2-.15),grp,4);}
}
for(const side of[-1,1]){let z=13,bar=false;while(z>-85){let w=R(4.5,7.5);const o={};if(side===1&&!bar&&z<-5){w=7;o.bar=true;bar=true;}house(side,z-w/2,w,o);z-=w+R(.05,.6);}}

/* ---------- postes, fios, árvores ---------- */
const wireM=new THREE.LineBasicMaterial({color:0x1d1d1d});
function wire(a,b,sag){const pts=[];for(let i=0;i<=14;i++){const t=i/14,p=a.clone().lerp(b,t);p.y-=sag*4*t*(1-t);pts.push(p);}scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),wireM));}
const poles={};
for(const s of[-1,1]){poles[s]=[];for(let z=9;z>-80;z-=16){const x=s*5.5;cyl(.11,.17,9,'#c4beb2',x,4.5,z,scene,8,true);box(1.6,.12,.12,'#a9a296',x,8.4,z);if(sr()<.45)cyl(.25,.25,.7,'#8d949a',x-s*.4,7.3,z,scene,10,true);poles[s].push(new V3(x,8.4,z));}}
for(const s of[-1,1]){const ps=poles[s];for(let i=0;i<ps.length-1;i++)for(const[dx,dy]of[[-.65,0],[.65,0],[0,-.6]])wire(ps[i].clone().add(new V3(dx,dy,0)),ps[i+1].clone().add(new V3(dx,dy,0)),R(.3,.55));
  for(let i=0;i<ps.length;i++)for(let k=0;k<2;k++)wire(ps[i].clone().add(new V3(0,-.8,0)),new V3(s*7.7,R(2.6,3.2),ps[i].z+R(-4,4)),.3);}
for(let i=0;i<poles[1].length;i+=2)wire(poles[-1][i],poles[1][i],.7);
function tree(x,z,s=1){cyl(.14*s,.2*s,2.6*s,'#6b4a32',x,1.3*s+.15,z,scene,7,true);for(let i=0;i<4;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(1,10,8),mat(P(['#4f7d3a','#5d8c41','#456f33'])));m.scale.set(R(1.3,1.9)*s,R(.5,.75)*s,R(1.3,1.9)*s);m.position.set(x+R(-.7,.7)*s,(2.8+i*.32)*s,z+R(-.7,.7)*s);m.castShadow=true;scene.add(m);}}
tree(-6.5,-13,1.1);tree(6.5,-31,1);tree(-6.4,-46,1.2);tree(6.5,7,.9);

/* ---------- morro com casinhas ao fundo ---------- */
const hillM=mat('#5d7d44'),fav=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshLambertMaterial(),900);
let fk=0;const dm=new THREE.Object3D(),col=new THREE.Color(),FAV=['#c56a3d','#b65a33','#e8d6b0','#d9a05b','#9fc3d9','#e9e2cf','#d27a5c','#a8c28a'];
for(const[x,z,r,h]of[[-38,-118,46,24],[22,-128,58,32],[72,-108,40,18],[-88,-102,42,20]]){const m=new THREE.Mesh(new THREE.SphereGeometry(1,28,16),hillM);m.scale.set(r,h,r*.5);m.position.set(x,-2,z);scene.add(m);
  for(let i=0;i<230&&fk<900;i++){const th=R(-1.25,1.25),ph=R(.08,.95);const y=-2+h*Math.sin(ph);if(y<.5)continue;dm.position.set(x+r*Math.sin(th)*Math.cos(ph),y+.5,z+r*.5*Math.cos(th)*Math.cos(ph));dm.scale.set(R(1.3,2.6),R(1.1,2.1),R(1.3,2.3));dm.rotation.y=R(-.3,.3);dm.updateMatrix();fav.setMatrixAt(fk,dm.matrix);fav.setColorAt(fk,col.set(P(FAV)));fk++;}}
fav.count=fk;scene.add(fav);

/* ---------- pipas, carro, cachorro caramelo ---------- */
const kites=[];
for(let i=0;i<4;i++){const s=new THREE.Shape();s.moveTo(0,.6);s.lineTo(.45,0);s.lineTo(0,-.6);s.lineTo(-.45,0);s.closePath();
  const m=new THREE.Mesh(new THREE.ShapeGeometry(s),new THREE.MeshBasicMaterial({color:P(['#e23b2e','#ffd23f','#2c6db8','#1f9d55','#ff7ab6']),side:THREE.DoubleSide,fog:false}));
  m.position.set(R(-26,26),R(22,34),R(-72,-45));m.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new V3(0,-.6,0),new V3(.15,-1.6,0),new V3(-.15,-2.6,0),new V3(.1,-3.4,0)]),new THREE.LineBasicMaterial({color:0x222222,fog:false})));
  scene.add(m);kites.push({m,b:m.position.clone(),ph:R(0,6)});}
const car=new THREE.Group();car.position.set(-3.9,0,-38);scene.add(car);
box(1.7,.6,4,'#e8e1cf',0,.55,0,car,true);box(1.48,.5,2,'#2f3f4a',0,1.1,-.2,car,true);box(1.52,.07,2.04,'#e8e1cf',0,1.38,-.2,car);box(1.72,.16,.12,'#999',0,.38,2.02,car);box(1.72,.16,.12,'#999',0,.38,-2.02,car);
for(const a of[-1,1])for(const b of[-1.3,1.3]){const wh=cyl(.3,.3,.2,'#1a1a1a',a*.82,.3,b,car,14);wh.rotation.z=Math.PI/2;}
const dog=new THREE.Group();dog.position.set(-6.3,.15,-23);dog.rotation.y=.6;scene.add(dog);
box(.62,.24,.26,'#c98a48',0,.13,0,dog,true);box(.24,.2,.2,'#c98a48',.38,.2,0,dog,true);box(.12,.09,.12,'#b07538',.53,.16,0,dog);
for(const s of[-1,1]){box(.06,.1,.08,'#8a5a2a',.36,.33,s*.07,dog);box(.22,.06,.07,'#c98a48',.36,.03,s*.08,dog);}
const tail=new THREE.Group();tail.position.set(-.3,.2,0);dog.add(tail);box(.26,.05,.05,'#c98a48',-.13,0,0,tail);
return {kites,tail,sun,dog,ctex,speck,mat,box,cyl};
}

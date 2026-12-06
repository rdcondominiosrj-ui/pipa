// Personagens do Mixamo (desenho animado) + animações reais de beisebol/torcida
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import * as SU from 'three/addons/utils/SkeletonUtils.js';

const V3=THREE.Vector3,Q=THREE.Quaternion;
export const key=n=>n.replace(/^mixamorig\d*:?/,'').replace(/[:.]/g,'');
const SCALE={timmy:1,mousey:1.05,vegas:.88,granny:.85};
let BASE={},CLIPS={};export let META={};

export async function loadChars(onProgress){
  const L=new GLTFLoader();let done=0;const tick=()=>onProgress&&onProgress(++done/5);
  const b64=s=>{const bin=atob(s),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return u.buffer;};
  const ld=n=>fetch('models/'+n+'.json').then(x=>x.json()).then(j=>new Promise((res,rej)=>L.parse(b64(j.glb),'',g=>{tick();res(g);},rej)));
  const names=['timmy','mousey','vegas','granny'];
  const [gl,an]=await Promise.all([Promise.all(names.map(ld)),fetch('models/anims2.json').then(x=>x.json()).then(j=>{tick();return j;})]);
  names.forEach((n,i)=>{BASE[n]=gl[i].scene;BASE[n].scale.setScalar(SCALE[n]);CLIPS[n]={};for(const a in an.anims[n]){const c=THREE.AnimationClip.parse(an.anims[n][a]);c.uuid=THREE.MathUtils.generateUUID();c.name=a;CLIPS[n][a]=c;}});
  META=an.meta;
}

export function makeChar(model){
  const root=new THREE.Group(),m=SU.clone(BASE[model]);root.add(m);
  m.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false;}});
  const B={};m.traverse(b=>{if(b.isBone)B[key(b.name)]=b;});
  const mixer=new THREE.AnimationMixer(m),acts={};
  for(const n in CLIPS[model]){acts[n]=mixer.clipAction(CLIPS[model][n]);if(/hit|pitch|throw|cheer$/.test(n)&&n!=='sitcheer'){acts[n].setLoop(THREE.LoopOnce,1);acts[n].clampWhenFinished=true;}}
  acts.idle.play();
  const c={root,model:m,name:model,B,mixer,acts,cur:'idle',meta:META[model],fade:null};
  const up=mixer.update.bind(mixer);
  mixer.update=dt=>{const f=c.fade;if(f){f.t+=dt;const k=Math.min(1,f.t/f.d);f.to.setEffectiveWeight(k);for(const a of f.from)a.setEffectiveWeight((1-k)*a.userW);if(k>=1){for(const a of f.from)a.stop();c.fade=null;}}return up(dt);};
  return c;
}

const _a=new V3(),_b=new V3(),_q=new Q(),_q2=new Q(),_pq=new Q();
export function aim(bone,child,dir,w=1){
  bone.getWorldPosition(_a);child.getWorldPosition(_b);_b.sub(_a);if(_b.lengthSq()<1e-10)return;_b.normalize();
  _q.setFromUnitVectors(_b,dir);if(w<1)_q.slerp(_q2.identity(),1-w);
  bone.getWorldQuaternion(_q2);_q2.premultiply(_q);bone.parent.getWorldQuaternion(_pq);bone.quaternion.copy(_pq.invert().multiply(_q2));bone.updateMatrixWorld(true);}
export function setAnim(c,name,ts=1,start=null){if(!c.acts[name])name='idle';const a=c.acts[name];a.timeScale=ts;
  if(c.cur===name&&start==null)return;
  const from=Object.values(c.acts).filter(x=>x!==a&&x.isRunning());for(const x of from)x.userW=x.getEffectiveWeight();
  a.reset();a.enabled=true;if(start!=null)a.time=start;a.setEffectiveWeight(from.length?0:1);a.play();
  c.fade=from.length?{to:a,from,t:0,d:start!=null?.08:.18}:null;c.cur=name;}

// Quem é quem (nome, cor das mãos/mangas para a primeira pessoa, altura dos olhos)
export const CHARS={
  timmy:{nome:'Timinho',desc:'O moleque de boné',skin:'#f1c9a8',sleeve:'#2f6b2a',eye:1.45},
  granny:{nome:'Vó Zezé',desc:'A vovó do agasalho',skin:'#e9bf9c',sleeve:'#1d8fb0',eye:1.55},
  mousey:{nome:'Ratinho',desc:'O ratinho da bermuda',skin:'#d9772f',sleeve:'#e0b24a',eye:1.2},
  vegas:{nome:'Elvis',desc:'O grandalhão do topete',skin:'#f0c8a6',sleeve:'#f2efe6',eye:1.62}
};
export function myChar(){let c='';try{c=(location.hash||'').slice(1);}catch(e){}if(!CHARS[c]){try{c=localStorage.getItem('brincChar')||'';}catch(e){}}return CHARS[c]?c:'timmy';}
export function saveChar(c){try{localStorage.setItem('brincChar',c);}catch(e){}}
// braço em primeira pessoa (preso na câmera)
export function fpArm(cam,side,ch){
  const C=CHARS[ch]||CHARS.timmy,skin=new THREE.MeshStandardMaterial({color:C.skin,roughness:.6}),sl=new THREE.MeshStandardMaterial({color:C.sleeve,roughness:.85});
  const g=new THREE.Group(),fist=new THREE.Group();g.add(fist);
  const palm=new THREE.Mesh(new THREE.SphereGeometry(1,18,14),skin);palm.scale.set(.038,.05,.046);fist.add(palm);
  for(let i=0;i<4;i++){const f=new THREE.Mesh(new THREE.CapsuleGeometry(.012,.028,4,8),skin);f.rotation.x=1.3;f.position.set(-side*.026,.03-i*.02,.02);fist.add(f);}
  const th=new THREE.Mesh(new THREE.CapsuleGeometry(.012,.03,4,8),skin);th.position.set(side*.01,.045,.03);th.rotation.set(.8,0,side*.6);fist.add(th);
  const fa=new THREE.Mesh(new THREE.CylinderGeometry(.032,.04,.34,14),skin);fa.position.set(side*.05,-.12,.14);fa.rotation.x=1.05;fa.rotation.z=-side*.35;g.add(fa);
  const s2=new THREE.Mesh(new THREE.CylinderGeometry(.06,.066,.22,14),sl);s2.position.set(side*.11,-.23,.33);s2.rotation.x=1.05;s2.rotation.z=-side*.35;g.add(s2);
  g.traverse(o=>{if(o.isMesh)o.renderOrder=20;});cam.add(g);g.userData.fist=fist;return g;}

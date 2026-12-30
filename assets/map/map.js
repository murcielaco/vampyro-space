import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {AfterimagePass} from 'three/addons/postprocessing/AfterimagePass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
const BASE=new URL('.',import.meta.url).href;
export function mountMap(el,opt={}){
 const cv=document.createElement('canvas');cv.className='vmap-c';el.prepend(cv);
 const hud=document.createElement('div');hud.className='vmap-hud';el.appendChild(hud);
 hud.innerHTML=`<div class="vmap-pin" data-p="0"><b></b><span class="vmap-tag">Capsule</span></div><div class="vmap-pin" data-p="1"><b></b><span class="vmap-tag">Platform</span></div>
 <div class="vmap-tl"><span class="vmap-tag">Sector 01 &mdash; Mars &mdash; 2190 AD</span><br><span class="vmap-mute">Lat 4.5895&deg; S &nbsp; Lon 137.4417&deg; E</span></div>
 <div class="vmap-bl"><span class="vmap-bat"></span><br><span class="vmap-mute">Collection 01 &mdash; Footwear / Accessories</span></div>
<div class="vmap-br vmap-mute">ALT <i>0</i> M</div>`;
 if(opt.hud===false)hud.classList.add('vmap-min');
 const mk=document.querySelector('.mark svg');if(mk){const c=mk.cloneNode(true);c.removeAttribute('aria-hidden');c.setAttribute('aria-label','VAMPYRO');hud.querySelector('.vmap-bat').appendChild(c)}
 const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:false});R.setPixelRatio(Math.min(devicePixelRatio,2));R.setClearColor(0xffffff,1);
 const S=new THREE.Scene();S.fog=new THREE.Fog(0xffffff,45000,150000);
 const C=new THREE.PerspectiveCamera(opt.fov||32,1,100,400000);
 const INK=0x0a0a0a,world=new THREE.Group();S.add(world);world.position.set(40000,-2000,-139000);
 const U={uM:{value:new THREE.Vector2(9,9)},uA:{value:1},uOn:{value:0}};
 function hook(m){m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
  sh.vertexShader='uniform vec2 uM;uniform float uA;uniform float uOn;varying float vK;\n'+sh.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
  {vec2 nd=gl_Position.xy/gl_Position.w;vec2 d=(nd-uM)*vec2(uA,1.);float r=length(d);float k=exp(-r*r/.02)*uOn*.75;vK=k;
   gl_Position.xy-=d/vec2(uA,1.)*k*.35*gl_Position.w;}`);
  if(sh.vertexShader.includes('gl_PointSize'))sh.vertexShader=sh.vertexShader.replace('#include <fog_vertex>','#include <fog_vertex>\n gl_PointSize*=1.+vK*.5;');
  sh.fragmentShader='varying float vK;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.a=min(1.,mix(diffuseColor.a,1.,vK*.85));')};return m}
 const lineM=o=>hook(new THREE.LineBasicMaterial({color:INK,transparent:true,opacity:o,fog:true}));
 const ptM=(s,o)=>hook(new THREE.PointsMaterial({color:INK,size:s,sizeAttenuation:false,transparent:true,opacity:o,fog:true}));
 function h2(x,y){const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)}
 function vn(x,y){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),L=THREE.MathUtils.lerp;return L(L(h2(xi,yi),h2(xi+1,yi),u),L(h2(xi,yi+1),h2(xi+1,yi+1),u),v)}
 fetch(BASE+'terrain.json').then(r=>r.json()).then(T=>{
  const L=THREE.MathUtils.lerp;
  function H(x,z){const n=T.n,fx=(x-(T.cx-T.e))/(2*T.e)*(n-1),fz=(z-(T.cy-T.e))/(2*T.e)*(n-1);
   const i=Math.max(0,Math.min(n-2,Math.floor(fx))),j=Math.max(0,Math.min(n-2,Math.floor(fz))),u=Math.min(1,Math.max(0,fx-i)),v=Math.min(1,Math.max(0,fz-j)),g=(a,b)=>T.h[b*n+a];
   return L(L(g(i,j),g(i+1,j),u),L(g(i,j+1),g(i+1,j+1),u),v)+(vn(x/1800,z/1800)-.5)*500+(vn(x/600,z/600)-.5)*160}
  const N=opt.lite?120:200,SZ=2*T.e*.82,tg=new THREE.PlaneGeometry(SZ,SZ,N,N);tg.rotateX(-Math.PI/2);tg.translate(T.cx,0,T.cy);
  const pa=tg.attributes.position;for(let i=0;i<pa.count;i++)pa.setY(i,H(pa.getX(i),pa.getZ(i)));
  world.add(new THREE.LineSegments(new THREE.WireframeGeometry(tg),lineM(.26)));world.add(new THREE.Points(tg,ptM(1.6,.35)));});
 function addModel(url,eo,po){new GLTFLoader().load(BASE+url,g=>{g.scene.updateMatrixWorld(true);g.scene.traverse(o=>{if(!o.isMesh)return;
  const src=o.geometry.attributes.position,arr=new Float32Array(src.count*3),tv=new THREE.Vector3();
  for(let i=0;i<src.count;i++){tv.fromBufferAttribute(src,i).applyMatrix4(o.matrixWorld);arr[i*3]=tv.x;arr[i*3+1]=tv.y;arr[i*3+2]=tv.z}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(arr,3));if(o.geometry.index)geo.setIndex(o.geometry.index.clone());
  world.add(new THREE.LineSegments(new THREE.WireframeGeometry(geo),lineM(eo)));world.add(new THREE.Points(geo,ptM(2,po)));})})}
 addModel('plat.glb',.5,.5);addModel('dome.glb',.42,.4);
 const pins=[[new THREE.Vector3(-27960,17200,130694)],[new THREE.Vector3(-52349,15800,147903)]];const pinEl=hud.querySelectorAll('.vmap-pin');
 const comp=new EffectComposer(R);comp.addPass(new RenderPass(S,C));comp.addPass(new AfterimagePass(.86));comp.addPass(new OutputPass());
 function size(){const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;R.setSize(w,h,false);comp.setSize(w,h);C.aspect=w/h;C.fov=(opt.fov||32)*Math.max(1,(1.6/C.aspect));C.updateProjectionMatrix()}
 new ResizeObserver(size).observe(el);size();
 const IN=el.closest('a')||el;
 let hov=false,hx=9,hy=9,drag=null,yaw=.6,vel=0,moved=false,zoom=1,zt=1;const ZMIN=.68,pts=new Map();let pinch0=0,z0=1;
 cv.style.touchAction='pan-y';el.style.touchAction='pan-y';
 const ndc=e=>{const b=el.getBoundingClientRect();return [((e.clientX-b.left)/b.width)*2-1,-((e.clientY-b.top)/b.height)*2+1]};
 IN.addEventListener('pointermove',e=>{[hx,hy]=ndc(e);hov=true;if(pts.has(e.pointerId))pts.set(e.pointerId,[e.clientX,e.clientY]);if(pinch0&&pts.size===2){const [a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);zt=Math.min(1,Math.max(ZMIN,z0*pinch0/d));moved=true;return}if(drag&&pts.size<2){const dx=e.clientX-drag.x;if(Math.abs(dx)>4)moved=true;const st=dx/el.clientWidth*3.2;yaw-=st;vel=-st;drag.x=e.clientX}});
 IN.addEventListener('dragstart',e=>e.preventDefault());el.querySelectorAll('a,img').forEach(a=>a.setAttribute('draggable','false'));const lk=el.closest('a');if(lk){lk.setAttribute('draggable','false');lk.addEventListener('dragstart',e=>e.preventDefault())}
 IN.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;if(e.pointerType==='mouse')e.preventDefault();pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===2){const [a,b]=[...pts.values()];pinch0=Math.hypot(a[0]-b[0],a[1]-b[1]);z0=zt}drag={x:e.clientX};moved=pts.size>1;[hx,hy]=ndc(e);hov=true;try{el.setPointerCapture(e.pointerId)}catch(_){}});
 IN.addEventListener('wheel',e=>{const nz=Math.min(1,Math.max(ZMIN,zt*Math.exp(e.deltaY*.0012)));if(nz===zt)return;e.preventDefault();zt=nz},{passive:false});
 const up=e=>{pts.delete(e.pointerId);if(pts.size<2)pinch0=0;if(pts.size)return;drag=null;if(e.pointerType!=='mouse')hov=false};IN.addEventListener('pointerup',up);IN.addEventListener('pointercancel',up);
 IN.addEventListener('pointerleave',()=>{if(!drag)hov=false});
 IN.addEventListener('click',e=>{if(moved){e.preventDefault();e.stopPropagation();moved=false}},true);
 const alt=hud.querySelector('.vmap-br i'),v=new THREE.Vector3(),t0=performance.now();let vis=true;
 new IntersectionObserver(e=>{vis=e[0].isIntersecting}).observe(el);
 let last=performance.now();(function loop(){requestAnimationFrame(loop);if(!vis||document.hidden){last=performance.now();return}const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;
  if(!drag){yaw+=dt*.035+vel;vel*=.92}
  U.uOn.value+=((hov?1:0)-U.uOn.value)*.08;U.uM.value.x+=(hx-U.uM.value.x)*.25;U.uM.value.y+=(hy-U.uM.value.y)*.25;U.uA.value=C.aspect;
  zoom+=(zt-zoom)*.12;const a=yaw,r=50000*zoom;C.position.set(Math.sin(a)*r,4000+26000*zoom,Math.cos(a)*r);C.lookAt(0,4000,0);
  pins.forEach(([p],k)=>{v.copy(p).add(world.position).project(C);const s=pinEl[k].style;s.left=((v.x+1)/2*100)+'%';s.top=((1-v.y)/2*100)+'%';s.opacity=v.z<1?1:0});
  alt.textContent=(C.position.y/100+2400).toFixed(1);comp.render()})();
}

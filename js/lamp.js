// Konfigurator 3D (three.js): putar bebas 360°, miring, zoom, lampu nyala, bongkar-pasang
const cfg = window.loadCfg ? window.loadCfg() : {color:'#18181b',pattern:'bintang',mode:'bor',dia:'mix',density:6,rot:135,lit:1,int:80};
window.cfg = cfg;
const $ = window.$ || (id => document.getElementById(id));
const COLORS={'Hitam Doff':'#18181b','Putih':'#f4f4f5','Navy':'#1e3a8a','Mint Pastel':'#a7f3d0','Emas Modern':'#d97706'};
let upd=()=>{},az=cfg.rot,azT=cfg.rot,el=.25,elT=.25,dist=46,distT=46,ex=0,exT=0,drag=null;

function init3D(){
 const D=Math.PI/180,box=$('stage3d'),cv=$('lamp'),R=4.45,H=15,BY=1.2;   // pipa 3" = radius 4,45 cm, tinggi 15 cm
 const ren=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});ren.setPixelRatio(Math.min(devicePixelRatio,1.5));
 const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,1,.1,300);
 const amb=new THREE.AmbientLight(0xffe8c8,.45),dir=new THREE.DirectionalLight(0xffdfb5,.55);dir.position.set(16,26,22);scene.add(amb,dir);
 const roomEnv=typeof window.buildCozyRoom3D==='function'?window.buildCozyRoom3D(scene):null;
 // dudukan kayu + cincin emas
 const gBase=new THREE.Group(),wood=new THREE.Mesh(new THREE.CylinderGeometry(6.2,6.6,BY,64),new THREE.MeshStandardMaterial({color:0x9b6236,roughness:.65}));wood.position.y=BY/2;
 const ring=new THREE.Mesh(new THREE.TorusGeometry(5.3,.12,12,96),new THREE.MeshStandardMaterial({color:0xffd278,metalness:.8,roughness:.25,emissive:0x5c3608}));ring.rotation.x=Math.PI/2;ring.position.y=BY+.02;gBase.add(wood,ring);
 // LED + lampu titik terang yang menerangi ruangan 3D
 const gLed=new THREE.Group(),ledMat=new THREE.MeshBasicMaterial(),led=new THREE.Mesh(new THREE.CylinderGeometry(.6,.6,8,24),ledMat);led.position.y=BY+4.2;
 const pl=new THREE.PointLight(0xffbe55,3.2,85,1.35);pl.position.y=BY+7.5;gLed.add(led,pl);
 // pipa: dinding luar (berlubang lewat alphaMap) + lapisan dalam yang menyala
 const gPipe=new THREE.Group(),outer=new THREE.Mesh(new THREE.CylinderGeometry(R,R,H,96,1,true),new THREE.MeshStandardMaterial({color:cfg.color,roughness:.48,metalness:.06,alphaTest:.5}));
 const linerMat=new THREE.MeshBasicMaterial({side:THREE.BackSide}),liner=new THREE.Mesh(new THREE.CylinderGeometry(R-.08,R-.08,H,64,1,true),linerMat);
 const lip=new THREE.Mesh(new THREE.TorusGeometry(R,.07,8,96),new THREE.MeshStandardMaterial({color:0xfbbf24,metalness:.8,roughness:.3}));lip.rotation.x=Math.PI/2;
 outer.position.y=liner.position.y=BY+H/2;lip.position.y=BY+H;gPipe.add(outer,liner,lip);
 // cahaya di lantai
 const gc=document.createElement('canvas');gc.width=gc.height=256;const gx=gc.getContext('2d'),gg=gx.createRadialGradient(128,128,0,128,128,128);
 gg.addColorStop(0,'rgba(255,170,40,.9)');gg.addColorStop(1,'rgba(255,170,40,0)');gx.fillStyle=gg;gx.fillRect(0,0,256,256);
 const glowMat=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(gc),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});
 const glow=new THREE.Mesh(new THREE.PlaneGeometry(44,44),glowMat);glow.rotation.x=-Math.PI/2;glow.position.y=.02;
 scene.add(gBase,gLed,gPipe,glow);

 // tekstur pola: putih = pipa utuh, hitam = lubang (bor) / abu = alur (ukir)
 const TW=2048,TH=1098,K=TW/279.6;   // px per mm (keliling pipa ≈ 279,6 mm)
 function build(){const c=document.createElement('canvas');c.width=TW;c.height=TH;const x=c.getContext('2d'),bor=cfg.mode==='bor';
  x.fillStyle='#fff';x.fillRect(0,0,TW,TH);x.fillStyle=bor?'#000':'#3a3a3a';
  for(const h of holes(cfg)){const px=((h.t/(2*Math.PI))%1)*TW,py=(.06+.88*h.y)*TH;
   for(const o of[-TW,0,TW]){const cx=px+o;x.beginPath();
    if(h.s){const ro=h.r*K;for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,d=k%2?ro*.45:ro;x[k?'lineTo':'moveTo'](cx+Math.cos(a)*d,py+Math.sin(a)*d)}x.closePath()}
    else x.arc(cx,py,h.r/2*K,0,7);x.fill()}}
  if(bor)for(let i=0;i<72;i++){x.beginPath();x.arc((i+.5)/72*TW,.025*TH,1.3*K,0,7);x.fill()}   // deretan lubang kecil di bibir pipa
  const t=new THREE.CanvasTexture(c);t.anisotropy=8,m=outer.material;
  m.alphaMap=bor?t:null;m.map=bor?null:t;m.bumpMap=bor?null:t;m.bumpScale=1.5;m.needsUpdate=true}
 var m;
 upd=()=>{build();outer.material.color.set(cfg.color);const on=+cfg.lit,k=cfg.int/100;
  linerMat.color.set(on?new THREE.Color(1,.88,.58).multiplyScalar(.45+.55*k):0x2a2a2e);ledMat.color.set(on?0xffdf8e:0x555555);
  pl.intensity=on?k*3.2:0;glowMat.opacity=on?k:0;if(roomEnv&&roomEnv.haloMat)roomEnv.haloMat.opacity=on?k*0.95:0;
  amb.intensity=on?.32:.75;dir.intensity=on?.42:.7};
 function size(){const w=box.clientWidth,h=box.clientHeight;ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
 addEventListener('resize',size);size();
 // kontrol: drag = putar+miring, scroll = zoom
 cv.onpointerdown=e=>{drag=e;cv.setPointerCapture(e.pointerId)};
 cv.onpointermove=e=>{if(!drag)return;azT=az=az-(e.clientX-drag.clientX)*.5;elT=el=Math.max(.02,Math.min(1.5,el+(e.clientY-drag.clientY)*.006));drag=e};
 cv.onpointerup=cv.onpointercancel=()=>drag=null;
 cv.addEventListener('wheel',e=>{e.preventDefault();distT=Math.max(22,Math.min(90,distT*(1+e.deltaY*.001)))},{passive:false});
 (function loop(){requestAnimationFrame(loop);
  if($('auto').checked&&!drag)azT+=.35;
  az+=(azT-az)*.12;el+=(elT-el)*.12;dist+=(distT-dist)*.12;ex+=(exT-ex)*.08;
  gPipe.position.y=ex*15;gLed.position.y=ex*6;
  const ty=9+ex*6.5;cam.position.set(dist*Math.cos(el)*Math.sin(az*D),ty+dist*Math.sin(el),dist*Math.cos(el)*Math.cos(az*D));cam.lookAt(0,ty,0);
  cfg.rot=((az%360)+360)%360;$('rot').value=cfg.rot;$('rv').textContent=Math.round(cfg.rot);
  ren.render(scene,cam)})();
}
function draw(){$('dv').textContent=cfg.density;$('density').value=cfg.density;$('iv').textContent=cfg.int;$('int').value=cfg.int;$('lit').checked=!!+cfg.lit;
 document.querySelectorAll('[data-k]').forEach(b=>b.classList.toggle('active',cfg[b.dataset.k]==b.dataset.v));
 document.querySelectorAll('.sw').forEach(s=>s.classList.toggle('active',s.dataset.c===cfg.color));
 upd();if(window.drawParts)drawParts()}

$('sw').innerHTML=Object.entries(COLORS).map(([n,c])=>`<div class="sw" title="${n}" data-c="${c}" style="background:${c}"></div>`).join('');
$('sw').onclick=e=>{if(e.target.dataset.c){cfg.color=e.target.dataset.c;draw()}};
document.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{cfg[b.dataset.k]=b.dataset.v;draw()});
$('density').oninput=e=>{cfg.density=+e.target.value;draw()};
$('int').oninput=e=>{cfg.int=+e.target.value;draw()};
$('lit').onchange=e=>{cfg.lit=+e.target.checked;draw()};
$('rot').oninput=e=>{azT=az=+e.target.value};
document.querySelectorAll('[data-az]').forEach(b=>b.onclick=()=>{const t=b.dataset.az;if(t!=='')azT=az+((+t-az+540)%360-180);elT=+b.dataset.el*Math.PI/180});
$('zi').onclick=()=>distT=Math.max(22,distT*.82);$('zo').onclick=()=>distT=Math.min(90,distT*1.2);
$('bp').onclick=()=>{exT=exT?0:1;distT=exT?Math.max(distT,70):Math.min(distT,46);$('bp').textContent=exT?'Pasang Kembali':'Bongkar Pasang 3D'};
$('save').onclick=()=>{try{localStorage.setItem('prakarya-cfg',JSON.stringify(cfg));$('saved').textContent='Tersimpan di browser'}catch(e){$('saved').textContent='Gagal menyimpan'}};
if(window.THREE)init3D();else $('stage3d').innerHTML='<p class="muted" style="padding:40px">Tampilan 3D butuh three.js. Pastikan terhubung internet, atau simpan three.min.js di folder js/ (lihat README).</p>';
draw();

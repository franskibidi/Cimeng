// Simulator Lampu PVC Prakarya Ceria – alur: pipa kosong → lubang → cat → warna lampu → rakit → hasil → kumpulkan
const CFG=Object.assign({minLubang:5,submitUrl:''},window.PRAKARYA||{});
const $=id=>document.getElementById(id),esc=s=>String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
const TW=2048,TH=1098,K=TW/279.6,R=4.45,H=15,BY=1.2,PIPE='#d4d8de';   // K = px per mm (keliling pipa 3" ≈ 279,6 mm)
const S={stage:0,max:0,hole:5,shape:'circle',holes:[],paint:'#18181b',tool:'brush',brush:14,lamp:'#ffd27a',asm:0,on:1,busy:0,nama:'',asal:'',msg:''};
const SHAPES=[['circle','Lingkaran'],['star','Bintang'],['pentagon','Segi Lima'],['hexagon','Segi Enam'],['diamond','Wajik'],['heart','Hati'],['moon','Bulan']];
const PAINTS=[['Hitam Doff','#18181b'],['Putih','#f4f4f5'],['Navy','#1e3a8a'],['Mint','#a7f3d0'],['Emas','#d97706'],['Merah','#dc2626'],['Ungu','#7c3aed'],['Tosca','#0d9488']];
const LAMPS=[['Warm White','#ffd27a'],['Putih Dingin','#dbeafe'],['Merah','#ff4d4d'],['Oranye','#ff9a3c'],['Hijau','#4ade80'],['Biru','#4da3ff'],['Ungu','#b575ff'],['Pink','#ff7ac6']];
const NAMA=['Pipa','Lubang','Cat','Warna Lampu','Rakit','Hasil','Kumpulkan'];
const AS=['Pasang dudukan kayu (alas lampu)','Pasang modul LED 5V pada dudukan','Letakkan pipa berlubang di atas dudukan','Sambungkan kabel USB dan nyalakan lampu'];
const mk=()=>{const c=document.createElement('canvas');c.width=TW;c.height=TH;return c},hc=mk(),pc=mk(),hg=hc.getContext('2d'),pg=pc.getContext('2d');
let V=null,hT,pT,lastP=null,az=135,azT=135,el=.25,elT=.25,dist=40,distT=40,ty=7.5,tyT=7.5;

// ---- tekstur: hc = topeng lubang (putih utuh, hitam lubang), pc = cat ----
function drawHoleShape(g,cx,cy,r,sh){
 g.beginPath();
 if(sh==='star'){const ro=r*1.32,ri=r*0.54;for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,d=k%2?ri:ro;g[k?'lineTo':'moveTo'](cx+Math.cos(a)*d,cy+Math.sin(a)*d)}g.closePath()}
 else if(sh==='pentagon'||sh==='hexagon'){const n=sh==='pentagon'?5:6,ro=r*1.16;for(let k=0;k<n;k++){const a=-Math.PI/2+k*Math.PI*2/n;g[k?'lineTo':'moveTo'](cx+Math.cos(a)*ro,cy+Math.sin(a)*ro)}g.closePath()}
 else if(sh==='diamond'){const ro=r*1.28;g.moveTo(cx,cy-ro);g.lineTo(cx+ro*0.78,cy);g.lineTo(cx,cy+ro);g.lineTo(cx-ro*0.78,cy);g.closePath()}
 else if(sh==='heart'){const s=r*1.1;g.moveTo(cx,cy+s*0.85);g.bezierCurveTo(cx-s*1.25,cy+s*0.15,cx-s*1.1,cy-s*0.95,cx,cy-s*0.35);g.bezierCurveTo(cx+s*1.1,cy-s*0.95,cx+s*1.25,cy+s*0.15,cx,cy+s*0.85);g.closePath()}
 else if(sh==='moon'){const ro=r*1.2;g.arc(cx,cy,ro,0.35*Math.PI,1.65*Math.PI,false);g.quadraticCurveTo(cx-ro*0.25,cy,cx+Math.cos(0.35*Math.PI)*ro,cy+Math.sin(0.35*Math.PI)*ro);g.closePath()}
 else{g.arc(cx,cy,r,0,Math.PI*2)}
 g.fill();
}
function drawHoles(){hg.fillStyle='#fff';hg.fillRect(0,0,TW,TH);hg.fillStyle='#000';
 for(const h of S.holes)for(const o of[-TW,0,TW])drawHoleShape(hg,h.x+o,h.y,h.d/2*K,h.s||'circle');
 if(hT)hT.needsUpdate=true}
function fillPaint(c){pg.fillStyle=c;pg.fillRect(0,0,TW,TH);if(pT)pT.needsUpdate=true}
function stroke(uv){const p={x:uv.x*TW,y:(1-uv.y)*TH},r=S.brush/2*K,a=lastP&&Math.abs(p.x-lastP.x)<TW/2?lastP:p;pg.fillStyle=S.paint;
 const n=Math.max(1,Math.ceil(Math.hypot(p.x-a.x,p.y-a.y)/(r/2)));
 for(let i=0;i<=n;i++)for(const o of[-TW,0,TW]){pg.beginPath();pg.arc(a.x+(p.x-a.x)*i/n+o,a.y+(p.y-a.y)*i/n,r,0,7);pg.fill()}
 lastP=p;pT.needsUpdate=true}
function drill(uv){S.holes.push({x:uv.x*TW,y:(1-uv.y)*TH,d:S.hole,s:S.shape});drawHoles();ui()}

// ---- 3D ----
function init3D(){
 const D=Math.PI/180,cv=$('lamp'),box=$('stage3d');
 const ren=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});ren.setPixelRatio(Math.min(devicePixelRatio,2));
 const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(38,1,.1,300);
 const amb=new THREE.AmbientLight(0xffffff,.85),dir=new THREE.DirectionalLight(0xffffff,.8);dir.position.set(20,30,25);scene.add(amb,dir);
 hT=new THREE.CanvasTexture(hc);pT=new THREE.CanvasTexture(pc);hT.anisotropy=pT.anisotropy=8;
 const gold=()=>new THREE.MeshStandardMaterial({color:0xfbbf24,metalness:.8,roughness:.3});
 // pipa (dinding luar berlubang via alphaMap + lapisan dalam yang bisa menyala)
 const gP=new THREE.Group(),outer=new THREE.Mesh(new THREE.CylinderGeometry(R,R,H,96,1,true),new THREE.MeshStandardMaterial({map:pT,alphaMap:hT,alphaTest:.5,roughness:.5,metalness:.05}));
 const lin=new THREE.MeshStandardMaterial({side:THREE.BackSide,color:0xcfd3d8,roughness:.8}),liner=new THREE.Mesh(new THREE.CylinderGeometry(R-.08,R-.08,H,64,1,true),lin);
 const lip=new THREE.Mesh(new THREE.TorusGeometry(R,.07,8,96),gold());lip.rotation.x=Math.PI/2;
 outer.position.y=liner.position.y=BY+H/2;lip.position.y=BY+H;gP.add(outer,liner,lip);
 // dudukan kayu + LED
 const gB=new THREE.Group(),wood=new THREE.Mesh(new THREE.CylinderGeometry(6.2,6.6,BY,64),new THREE.MeshStandardMaterial({color:0x92400e,roughness:.7}));wood.position.y=BY/2;
 const ring=new THREE.Mesh(new THREE.TorusGeometry(5.3,.12,12,96),gold());ring.rotation.x=Math.PI/2;ring.position.y=BY+.02;gB.add(wood,ring);
 const gL=new THREE.Group(),ledMat=new THREE.MeshBasicMaterial(),led=new THREE.Mesh(new THREE.CylinderGeometry(.6,.6,8,24),ledMat);led.position.y=BY+4.2;
 const pl=new THREE.PointLight(0xffb84d,1,40);pl.position.y=BY+7;gL.add(led,pl);
 // cahaya di meja
 const gc=document.createElement('canvas');gc.width=gc.height=256;const gx=gc.getContext('2d'),gg=gx.createRadialGradient(128,128,0,128,128,128);
 gg.addColorStop(0,'rgba(255,255,255,.9)');gg.addColorStop(1,'rgba(255,255,255,0)');gx.fillStyle=gg;gx.fillRect(0,0,256,256);
 const glowM=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(gc),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}),glow=new THREE.Mesh(new THREE.PlaneGeometry(44,44),glowM);
 glow.rotation.x=-Math.PI/2;glow.position.y=.02;scene.add(gP,gB,gL,glow);
 function size(){const w=box.clientWidth,h=box.clientHeight;ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
 addEventListener('resize',size);size();
 // interaksi: klik = bor, seret di pipa = kuas, seret di luar pipa = putar
 const rc=new THREE.Raycaster(),mv=new THREE.Vector2();
 const pick=e=>{const r=cv.getBoundingClientRect();mv.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);rc.setFromCamera(mv,cam);const h=rc.intersectObject(outer)[0];return h&&h.uv?h:null};
 let down=null,painting=false;
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);const h=pick(e);down={x:e.clientX,y:e.clientY,moved:0,hit:h};
  if(S.stage===2&&S.tool==='brush'&&h){painting=true;lastP=null;stroke(h.uv)}};
 cv.onpointermove=e=>{if(!down)return;
  if(painting){const h=pick(e);if(h)stroke(h.uv);else lastP=null;return}
  const dx=e.clientX-down.x,dy=e.clientY-down.y;down.moved+=Math.abs(dx)+Math.abs(dy);down.x=e.clientX;down.y=e.clientY;
  azT=az=az-dx*.5;elT=el=Math.max(.02,Math.min(1.5,el+dy*.006))};
 cv.onpointerup=()=>{if(down&&!painting&&S.stage===1&&down.hit&&down.moved<6)drill(down.hit.uv);painting=false;lastP=null;down=null};
 cv.onpointercancel=()=>{painting=false;down=null};
 cv.addEventListener('wheel',e=>{e.preventDefault();distT=Math.max(22,Math.min(90,distT*(1+e.deltaY*.001)))},{passive:false});
 $('zi').onclick=()=>distT=Math.max(22,distT*.82);$('zo').onclick=()=>distT=Math.min(90,distT*1.2);
 const lc=new THREE.Color(),gy=new THREE.Color(0x555555),L=(o,k,v)=>o[k]+=(v-o[k])*.1;
 (function loop(){requestAnimationFrame(loop);
  const st=S.stage,a=S.asm,ins=i=>st>4||(st===4&&a>i),lit=st===3||(st===4&&a>=4)||(st>4&&S.on);
  if($('auto').checked&&!down)azT+=.35;
  az+=(azT-az)*.12;el+=(elT-el)*.12;dist+=(distT-dist)*.12;ty+=(tyT-ty)*.08;
  gB.visible=gL.visible=st>=4;L(gB.position,'x',ins(0)?0:16);L(gL.position,'y',ins(1)?0:10);L(gP.position,'y',st<4?-BY:ins(2)?0:18);
  lc.set(S.lamp);lin.emissive.copy(lc);lin.emissiveIntensity=lit?1.1:0;lin.color.set(lit?0x111111:0x1b1512);
  ledMat.color.copy(lit?lc:gy);pl.color.copy(lc);pl.intensity=lit?1.2:0;glowM.color.copy(lc);glowM.opacity=lit?.9:0;amb.intensity=lit?.35:.55;dir.intensity=lit?.5:.45;
  cam.position.set(dist*Math.cos(el)*Math.sin(az*D),ty+dist*Math.sin(el),dist*Math.cos(el)*Math.cos(az*D));cam.lookAt(0,ty,0);ren.render(scene,cam)})();
 V={snap:()=>{ren.render(scene,cam);return cv.toDataURL('image/png')}};
}

// ---- panel per tahap ----
const sw=(arr,cur,a)=>arr.map(([n,c])=>`<span class="sw${c==cur?' active':''}" title="${n}" data-a="${a}" data-v="${c}" style="background:${c}"></span>`).join('');
const P=[
 {t:'Pipa Kosong (Bahan Dasar)',hint:'Seret untuk memutar • scroll untuk zoom',h:()=>`<p class="muted">Bahan dasarnya pipa PVC 3 inci sepanjang 15 cm. Masih polos: belum ada lubang dan cat. Putar dan perhatikan dulu bentuknya.</p>`},
 {t:'Buat Lubang',hint:'Klik bagian pipa yang ingin dibor • seret untuk memutar',h:()=>`<p class="muted">Pilih bentuk dan ukuran bor, lalu klik permukaan pipa. Setiap klik membuat satu lubang sesuai bentuk yang kamu pilih.</p><span class="lbl">Bentuk lubang bor</span><div class="chips">${SHAPES.map(([id,nm])=>`<button class="chip${id===S.shape?' active':''}" data-a="shape" data-v="${id}">${nm}</button>`).join('')}</div><span class="lbl">Preset mata bor</span><div class="chips">${[3,5,8,12].map(v=>`<button class="chip${v==S.hole?' active':''}" data-a="hole" data-v="${v}">${v} mm</button>`).join('')}</div>
  <span class="lbl">Atur diameter sendiri: <b id="hdv">${S.hole}</b> mm</span><input type="range" data-i="hd" min="2" max="15" step="0.5" value="${S.hole}">
  <p style="margin:12px 0"><b>${S.holes.length}</b> lubang <span class="muted">(minimal ${CFG.minLubang} untuk lanjut)</span></p><div class="chips"><button class="chip" data-a="undo">Batalkan</button><button class="chip" data-a="clear">Hapus semua</button></div>`},
 {t:'Warnai Pipa',hint:'Seret di atas pipa untuk mengecat • seret di luar pipa untuk memutar',h:()=>`<p class="muted">Pilih warna, lalu gambar langsung di permukaan pipa dengan kuas, atau semprot seluruh pipa.</p><span class="lbl">Warna cat</span><div class="chips">${sw(PAINTS,S.paint,'paint')}<input type="color" data-i="pc" value="${S.paint}"></div>
  <div class="chips" style="margin-top:12px"><button class="chip${S.tool==='brush'?' active':''}" data-a="tool" data-v="brush">🖌 Kuas</button><button class="chip${S.tool==='rotate'?' active':''}" data-a="tool" data-v="rotate">✋ Putar</button><button class="chip" data-a="fill">🎨 Semprot penuh</button><button class="chip" data-a="reset">↺ Reset warna</button></div>
  <span class="lbl">Ukuran kuas: <b id="bsv">${S.brush}</b> mm</span><input type="range" data-i="bs" min="4" max="40" value="${S.brush}">`},
 {t:'Pilih Warna Lampu',hint:'Cahaya LED menembus lubang yang kamu buat',h:()=>`<p class="muted">Tentukan warna cahaya LED sesuai kreativitasmu. Lihat bagaimana cahayanya keluar dari lubang.</p><span class="lbl">Warna cahaya</span><div class="chips">${sw(LAMPS,S.lamp,'lamp')}<input type="color" data-i="lc" value="${S.lamp}"></div>`},
 {t:'Rakit Komponen',hint:'Perakitan mengikuti urutan dari sistem',h:()=>`<p class="muted">Pasang komponen satu per satu. Tahap berikutnya terbuka setelah tahap sebelumnya selesai, atau biarkan sistem merakit otomatis dengan urutan yang sama.</p>
  <ol class="as">${AS.map((x,i)=>`<li class="${i<S.asm?'done':i==S.asm?'now':''}">${i<S.asm?'✓':i+1}. ${x}</li>`).join('')}</ol>
  <div class="chips"><button class="btn" data-a="asm" ${S.asm>=4||S.busy?'disabled':''}>Pasang tahap ${Math.min(S.asm+1,4)}</button><button class="btn ghost" data-a="auto" ${S.asm>=4||S.busy?'disabled':''}>⚙ Rakit otomatis</button></div>`},
 {t:'Hasil Akhir',hint:'Lampumu sudah jadi! Putar untuk melihat dari semua sisi',h:()=>`<p class="muted">Selamat, lampumu selesai. Setiap peserta punya hasil yang berbeda.</p>
  <div class="row"><span>Jumlah lubang</span><b>${S.holes.length}</b></div><div class="row"><span>Diameter dipakai</span><b>${[...new Set(S.holes.map(h=>h.d))].sort().join(', ')||'-'} mm</b></div><div class="row"><span>Warna cahaya</span><b style="color:${S.lamp}">● ${S.lamp}</b></div>
  <p style="margin-top:12px"><button class="chip" data-a="onoff">💡 ${S.on?'Matikan':'Nyalakan'} lampu</button></p>`},
 {t:'Simpan & Kumpulkan',hint:'',h:()=>`<p class="muted">Isi data, simpan karyamu, lalu kumpulkan ke penyelenggara sebagai bukti pengerjaan.</p><span class="lbl">Nama peserta *</span><input class="txt" data-i="nama" value="${esc(S.nama)}" placeholder="Nama lengkap">
  <span class="lbl">Asal / kelas (opsional)</span><input class="txt" data-i="asal" value="${esc(S.asal)}"><div class="chips" style="margin-top:14px"><button class="btn ghost" data-a="png">⬇ Simpan Gambar (PNG)</button><button class="btn ghost" data-a="json">⬇ Simpan Proyek (.json)</button></div>
  <p style="margin-top:12px"><button class="btn" data-a="send">📤 Kumpulkan ke Penyelenggara</button> <a class="btn ghost" href="index.html#konfigurator">← Kembali ke Beranda</a></p><p class="muted" style="margin-top:10px">${S.msg}</p>`}];

function ui(){const st=S.stage;
 $('steps').innerHTML=NAMA.map((n,i)=>`<li class="${i==st?'on':i<st?'ok':''}" data-s="${i}">${i<st?'✓':i+1}<span>${n}</span></li>`).join('');
 $('pt').textContent=`${st+1}. ${P[st].t}`;$('panel').innerHTML=P[st].h();$('hint').textContent=P[st].hint;
 $('bk').disabled=st===0||S.busy;$('nx').disabled=S.busy||(st===1&&S.holes.length<CFG.minLubang)||(st===4&&S.asm<4);
 $('nx').style.display=st===6?'none':'';$('nx').textContent=st===5?'Simpan & Kumpulkan →':'Lanjut →';
 $('lamp').style.cursor=st===1?'crosshair':st===2&&S.tool==='brush'?'cell':'grab'}
function go(n){S.stage=n;S.max=Math.max(S.max,n);if(n===6)S.on=1;
 [distT,tyT]=[[40,7.5],[40,7.5],[40,7.5],[40,7.5],[64,12],[46,9],[46,9]][n];$('auto').checked=n>=5;ui()}

// ---- simpan & kumpulkan ----
const slug=()=>(S.nama.trim()||'peserta').replace(/\W+/g,'_'),dl=(n,u)=>{const a=document.createElement('a');a.href=u;a.download=n;a.click()};
const project=()=>({app:'prakarya-ceria-simulator',versi:1,waktu:new Date().toISOString(),peserta:{nama:S.nama,asal:S.asal},
 desain:{jumlah_lubang:S.holes.length,lubang:S.holes.map(h=>({u:+(h.x/TW).toFixed(4),v:+(h.y/TH).toFixed(4),diameter_mm:h.d,bentuk:h.s||'circle'})),warna_lampu:S.lamp,tekstur_cat:pc.toDataURL('image/png')}});
async function send(){if(!S.nama.trim()){S.msg='⚠ Isi nama peserta dulu.';return}
 const body=JSON.stringify({...project(),gambar:V.snap()});
 if(!CFG.submitUrl){act.png();act.json();S.msg='Alamat pengumpulan belum diatur penyelenggara. Gambar dan proyek sudah diunduh: kirim kedua file itu ke penyelenggara.';return}
 S.msg='Mengirim…';ui();
 try{const r=await fetch(CFG.submitUrl,{method:'POST',headers:{'Content-Type':'text/plain'},body});if(!r.ok)throw 0;S.msg='✓ Karya berhasil dikumpulkan. Terima kasih!'}
 catch(e){act.png();act.json();S.msg='Gagal mengirim (cek koneksi). File sudah diunduh: kirim manual ke penyelenggara.'}ui()}

const act={hole:v=>S.hole=+v,shape:v=>S.shape=v,undo:()=>{S.holes.pop();drawHoles()},clear:()=>{if(!S.holes.length||confirm('Hapus semua lubang?')){S.holes=[];drawHoles()}},
 paint:v=>{S.paint=v;S.tool='brush'},tool:v=>S.tool=v,fill:()=>fillPaint(S.paint),reset:()=>fillPaint(PIPE),lamp:v=>S.lamp=v,
 asm:()=>{if(S.asm<4)S.asm++},auto:()=>{S.busy=1;(function t(){if(S.asm<4){S.asm++;ui();setTimeout(t,1500)}else{S.busy=0;ui()}})()},
 onoff:()=>S.on=S.on?0:1,png:()=>dl('lampu-'+slug()+'.png',V.snap()),
 json:()=>dl('lampu-'+slug()+'.json',URL.createObjectURL(new Blob([JSON.stringify(project())],{type:'application/json'}))),send};
$('panel').onclick=e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const r=act[b.dataset.a](b.dataset.v);ui();if(r&&r.then)r.then(ui)};
$('panel').oninput=e=>{const i=e.target.dataset.i,v=e.target.value;   // tanpa render ulang agar slider/color picker tidak terputus
 if(i==='hd'){S.hole=+v;$('hdv').textContent=v;document.querySelectorAll('[data-a="hole"]').forEach(b=>b.classList.toggle('active',+b.dataset.v===S.hole))}if(i==='pc'){S.paint=v;S.tool='brush'}if(i==='bs'){S.brush=+v;$('bsv').textContent=v}if(i==='lc')S.lamp=v;if(i==='nama')S.nama=v;if(i==='asal')S.asal=v};
$('nx').onclick=()=>go(S.stage+1);$('bk').onclick=()=>go(S.stage-1);
$('steps').onclick=e=>{const l=e.target.closest('li');if(l&&+l.dataset.s<=S.max&&!S.busy)go(+l.dataset.s)};
$('go').onclick=()=>{$('start').hidden=true;$('app').hidden=false;
 if(window.THREE){init3D();drawHoles();fillPaint(PIPE)}else $('stage3d').innerHTML='<p class="muted" style="padding:40px">Tampilan 3D butuh three.js. Pastikan terhubung internet, atau simpan three.min.js di folder js/ (lihat README).</p>';go(0)};
$('home').onclick=e=>{if(S.stage>0&&S.stage<6&&!confirm('Keluar dari simulator? Progres karyamu belum tersimpan.'))e.preventDefault()};

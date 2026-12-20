// Exploded view: bongkar-pasang dengan slider + animasi
const PARTS=[['Kap Lampu','Pipa PVC 3 Inci (SCH 40)',-90],['Pencahayaan','LED USB 5V Warm White',50],['Base & Rangka','Dudukan Kayu + Lem',140]];
let sel=-1;
$('parts').innerHTML=PARTS.map((p,i)=>`<div class="card part" data-i="${i}"><b>${i+1}. ${p[0]}</b><div class="muted">${p[1]}</div></div>`).join('');
function drawParts(){const d=$('explode').value/100;$('ev').textContent=Math.round(d*100);
 ['p-pipa','p-led','p-base'].forEach((id,i)=>{const e=$(id);e.setAttribute('transform',`translate(0 ${PARTS[i][2]*d})`);e.classList.toggle('on',i===sel);if(i===0)e.firstElementChild.setAttribute('fill',cfg.color)});
 document.querySelectorAll('.part').forEach(p=>p.classList.toggle('on',+p.dataset.i===sel))}
const pick=e=>{const n=e.target.closest('[data-i]');if(n){sel=+n.dataset.i;drawParts()}};
$('parts').onclick=pick;$('expl').onclick=pick;$('explode').oninput=drawParts;
$('anim').onclick=()=>{const s=$('explode');let v=+s.value,dir=v>50?-1:1;(function f(){v+=dir*2;s.value=v;drawParts();if(v>0&&v<100)requestAnimationFrame(f)})()};
drawParts();

// Checklist APD + progres
const apd=[...document.querySelectorAll('.apd input')];
function k3(){const n=apd.filter(i=>i.checked).length;$('kp').textContent=n;$('kb').style.width=n*25+'%';
 try{localStorage.setItem('prakarya-apd',JSON.stringify(apd.map(i=>i.checked)))}catch(e){}}
try{(JSON.parse(localStorage.getItem('prakarya-apd'))||[]).forEach((v,i)=>apd[i]&&(apd[i].checked=v))}catch(e){}
apd.forEach(i=>i.onchange=k3);k3();

// Kalkulator HPP & harga jual (rincian bahan = ASUMSI, total default Rp66.750 – ubah sesuai harga lokal)
const ITEMS=[['Pipa PVC 3" (potongan)',12000],['LED USB 5V warm white',18000],['Dudukan kayu',15000],['Cat semprot (porsi)',10000],['Amplas, lem & mata bor (porsi)',5000],['Kabel USB & kemasan',6750]];
const rp=n=>'Rp'+Math.round(n).toLocaleString('id-ID');
$('items').innerHTML=ITEMS.map(x=>`<div class="row"><span>${x[0]}</span><input type="number" class="it" value="${x[1]}" min="0"></div>`).join('');
let R2={};
function calc(){const v=id=>+$(id).value||0,bahan=[...document.querySelectorAll('.it')].reduce((s,i)=>s+(+i.value||0),0),
 hpp=bahan+v('labor'),m=Math.min(v('margin'),95)/100,raw=$('mode').value==='markup'?hpp*(1+m):hpp/(1-m),rd=v('round')||1,
 price=Math.round(raw/rd)*rd,q=Math.max(1,v('qty'));
 R2={bahan,labor:v('labor'),hpp,margin_persen:m*100,mode:$('mode').value,margin_rp:Math.round(raw-hpp),harga_jual:price,laba_per_unit:price-hpp,jumlah:q,laba_total:(price-hpp)*q};
 $('o-bahan').textContent=rp(bahan);$('o-labor').textContent=rp(v('labor'));$('o-hpp').textContent=rp(hpp);
 $('o-margin').textContent=`${v('margin')}% (+${rp(raw-hpp)})`;$('o-q').textContent=q;$('o-total').textContent=rp(R2.laba_total);$('o-price').textContent=rp(price)}
document.querySelectorAll('#hpp input,#hpp select').forEach(e=>e.oninput=calc);calc();
$('export').onclick=()=>{const blob=new Blob([JSON.stringify({desain:cfg,hpp:R2},null,2)],{type:'application/json'}),a=document.createElement('a');
 a.href=URL.createObjectURL(blob);a.download='laporan-lampu-pvc.json';a.click()};

// Generator pola lubang – dipakai browser (lamp.js) dan Node (figma/build-figma.js)
// Hasil: [{t: sudut (rad), y: tinggi 0..1, r: ukuran, s: 1 jika bintang}]
function holes(cfg){const n=+cfg.density,h=[],T=Math.PI*2,mm=i=>cfg.dia==='mix'?[3,5,8][i%3]:+cfg.dia,st={3:5,5:7,8:9};
 if(cfg.pattern==='polkadot'){const rows=n+2,cols=n+3;
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)h.push({t:(i+(j%2)/2)/cols*T,y:(j+.5)/rows,r:mm(i+j)})}
 if(cfg.pattern==='gradasi'){const rows=n+3,cols=n+3,mx=cfg.dia==='mix'?8:+cfg.dia;
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)h.push({t:(i+(j%2)/2)/cols*T,y:(j+.5)/rows,r:2+(mx-2)*j/(rows-1)})}
 if(cfg.pattern==='spiral'){const k=n*9;for(let a=0;a<2;a++)for(let i=0;i<k;i++){const y=(i+.5)/k;h.push({t:y*T*3+a*Math.PI,y,r:cfg.dia==='mix'?3+3*Math.sin(y*Math.PI):+cfg.dia})}}
 if(cfg.pattern==='bintang'){const cols=n+2,rows=n+1;
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)h.push({t:(i+(j%2)/2)/cols*T,y:(j+.5)/rows,r:st[mm(i+j)],s:1})}
 return h}
if(typeof module!=='undefined')module.exports={holes};

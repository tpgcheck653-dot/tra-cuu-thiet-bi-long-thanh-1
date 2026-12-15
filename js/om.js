(function(){
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let M=null,TX=null,LC=null,built=false,loading=null,tm=0;
const mp=fetch('data/om.json').then(r=>r.ok?r.json():null).then(j=>{M=j;return j}).catch(()=>null);
const url=(id,p)=>M.base+encodeURIComponent(id)+'.pdf'+(p?'#page='+p:'');
const short=t=>t.replace(/^(TTT|RAW) - /,'').replace(/ - Maintenance [Mm]anual/,' · Bảo trì').replace(/ - Alignment Manual/,' · Căn chỉnh');
function links(t){
 if(!M||!M.types||!M.types[t])return '';
 const a=M.types[t].concat(M.common);
 return `<div class="omrow"><b>Tài liệu O&amp;M cho ${esc(t)}:</b> ${a.map(i=>`<a class="omchip" href="${url(i)}" target="_blank" rel="noopener" title="${esc(M.docs[i].t)} · ${M.docs[i].p} trang">${esc(short(M.docs[i].t).slice(0,58))}</a>`).join('')}</div>`}
function dlink(i,p,txt){const d=M.docs[i];return `<a class="omd" href="${url(i,p)}" target="_blank" rel="noopener"><b>${esc(txt||d.t)}</b><small>${esc(d.c)} · ${d.p} trang · ${d.s} MB</small></a>`}
function catalog(){
 $('#omcat').innerHTML=M.groups.map(g=>`<details class="omg"><summary>${esc(g.l)}<small>${g.d.length}</small></summary><div class="omgl">${g.d.map(i=>dlink(i)).join('')}</div></details>`).join('')}
async function probe(){try{const r=await fetch(url(M.groups[0].d[0]),{method:'HEAD'});if(!r.ok)throw 0}catch(e){$('#omw').hidden=false}}
async function load(){
 if(TX)return;
 if(!loading)loading=fetch('data/om_text.json').then(r=>r.json()).then(j=>{TX=j;LC={};for(const k in j)LC[k]=j[k].map(x=>x.toLowerCase())});
 await loading}
function snip(txt,low,toks){
 let i=-1;for(const t of toks){const k=low.indexOf(t);if(k>=0&&(i<0||k<i))i=k}
 if(i<0)i=0;const a=Math.max(0,i-70),b=Math.min(txt.length,i+150);
 let s=esc(txt.slice(a,b));
 toks.forEach(t=>{const re=new RegExp('('+t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','ig');s=s.replace(re,'<mark>$1</mark>')});
 return (a>0?'… ':'')+s+(b<txt.length?' …':'')}
async function run(){
 const q=$('#omq').value.trim().toLowerCase(),out=$('#omres');
 if(q.length<2){out.innerHTML='';$('#omcat').hidden=false;return}
 $('#omcat').hidden=true;
 const toks=[...new Set(q.split(/\s+/).filter(t=>t.length>=2))];
 const tdocs=Object.keys(M.docs).filter(i=>toks.every(t=>(M.docs[i].t+' '+M.docs[i].c).toLowerCase().includes(t)));
 let h='';
 if(tdocs.length)h+=`<div class="q-sumh">Tài liệu có tên khớp (${tdocs.length})</div><div class="omgl">${tdocs.slice(0,12).map(i=>dlink(i)).join('')}</div>`;
 if(!TX)out.innerHTML=h+'<div class="empty">Đang tải dữ liệu tìm kiếm (khoảng 0,8 MB, chỉ tải một lần)…</div>';
 await load();
 if($('#omq').value.trim().toLowerCase()!==q)return;
 const hits={};
 for(const i in LC){const pg=LC[i];for(let p=0;p<pg.length;p++){const l=pg[p];let sc=0,ok=true;for(const t of toks){const n=l.split(t).length-1;if(!n){ok=false;break}sc+=Math.min(n,8)}
  if(!ok)continue;if(toks.length>1&&l.includes(q))sc+=10;if(M.docs[i].t.toLowerCase().includes(toks[0]))sc+=2;(hits[i]=hits[i]||[]).push([sc,p])}}
 const ds=Object.keys(hits).map(i=>{hits[i].sort((a,b)=>b[0]-a[0]);return [hits[i][0][0],i]}).sort((a,b)=>b[0]-a[0]);
 const tp=ds.reduce((a,x)=>a+hits[x[1]].length,0);
 h+=`<div class="q-sumh">Nội dung khớp: ${tp.toLocaleString('vi-VN')} trang trong ${ds.length} tài liệu${ds.length>20?' (hiện 20 tài liệu đầu)':''}</div>`;
 if(!ds.length)h+='<div class="empty">Không thấy nội dung khớp. Tài liệu O&amp;M viết bằng tiếng Anh nên hãy thử từ khóa tiếng Anh (belt, motor, sensor, tension...).</div>';
 h+=ds.slice(0,20).map(([,i])=>`<div class="omh"><div class="omht">${dlink(i)}</div>${hits[i].slice(0,3).map(([,p])=>`<a class="omsn" href="${url(i,p+1)}" target="_blank" rel="noopener"><b>Trang ${p+1}</b> ${snip(TX[i][p],LC[i][p],toks)}</a>`).join('')}${hits[i].length>3?`<small class="omm">và ${hits[i].length-3} trang khác trong tài liệu này</small>`:''}</div>`).join('');
 out.innerHTML=h}
window.omInit=async function(){
 if(built)return;built=true;
 await mp;if(!M){$('#omcat').innerHTML='<div class="empty">Chưa có dữ liệu tài liệu O&amp;M (data/om.json).</div>';return}
 catalog();probe();
 $('#omq').addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(run,260)});
 $('#omq').addEventListener('keydown',e=>{if(e.key==='Enter'){clearTimeout(tm);run()}});
 $('#omgo').onclick=run};
window.OM={links};
})();

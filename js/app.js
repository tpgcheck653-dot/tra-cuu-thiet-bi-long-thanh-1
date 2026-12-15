window.onerror=function(m){var e=document.getElementById('cnt');if(e)e.textContent='Lỗi: '+m};
(async()=>{
const ADMIN=/[?&]admin=1/.test(location.search);
const J=u=>fetch(u).then(r=>{if(!r.ok)throw new Error(u+' ('+r.status+')');return r.json()});
let DATA,EL,SETS,POS,PP={},LIB={cats:[],em:{}};window.LTIA_DATA={get DATA(){return DATA},get EL(){return EL}};
try{[DATA,EL,SETS,POS]=await Promise.all([J('data/devices.json'),J('data/electrical.json'),J('data/maps.json'),J('data/positions.json')]);try{LIB=await J('data/library.json')}catch(_){}try{PP=await J('data/plcpos.json')}catch(_){}}catch(e){document.getElementById('cnt').textContent='Không tải được dữ liệu ('+e.message+'). Hãy mở trang qua địa chỉ web http hoặc https, không mở trực tiếp file.';return}
const MAPS={},BYID={};
SETS.forEach((m,i)=>{BYID[m.id]=i;[].concat(m.plc).forEach(p=>{(MAPS[p]=MAPS[p]||[]).push(i)})});


const LB={w:'Rộng băng tải (mm)',v:'Tốc độ (m/s)',e:'Điện năng, tần số',m:'Động cơ',pw:'Công suất (kW)',b:'Phanh',l:'LMS',bl:'Dài dây đai (mm)',bw:'Rộng dây đai (mm)',bt:'Loại belt',bs:'Mã sản phẩm belt',ch:'Thay đổi so với thiết kế',u:'Đơn vị tính',boq:'BOQ',act:'Thực tế',df:'Chênh lệch',ok:'Đạt',ng:'Không đạt',nt:'Ghi chú thêm',dn:'Tên bản vẽ',dno:'Số bản vẽ / Activity number',mt:'Tên thiết bị'};
const SC={'Đã lắp đặt (Điện + Cơ khí)':'#c6efce','Đã LĐ Điện, đã NT Cơ khí':'#a9d08e','Đang nghiệm thu CK':'#ffeb9c','Đang nghiệm thu Điện':'#ffe08a','Đang T&C':'#bdd7ee','Đang lắp đặt':'#f8cbad','Chưa cập nhật':'#d9d9d9'};
const $=s=>document.querySelector(s),nz=s=>String(s).toLowerCase().replace(/[^a-z0-9]/g,'');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
DATA.forEach(d=>d.n=nz(d.k));
const BYP={};DATA.forEach(d=>(BYP[d.p]=BYP[d.p]||[]).push(d));
let sel=-1,list=[];
function search(){const s=nz($('#q').value),sg=$('#sg');
 if(s.length<2){sg.style.display='none';list=[];return}
 const A=DATA.filter(d=>d.n.includes(s)).map(d=>({t:'tb',d,k:d.k,n:d.n}));
 const B=EL.filter(d=>d.k.includes(s)||nz(d.vn||'').includes(s)||nz(d.plc||'').includes(s)).map(d=>({t:'el',d,k:d.n,n:d.k}));
 list=A.concat(B).sort((x,y)=>(y.n.startsWith(s)-x.n.startsWith(s))||x.k.localeCompare(y.k,'en',{numeric:true})).slice(0,12);
 sel=list.length?0:-1;
 sg.innerHTML=list.length?list.map((it,i)=>{const d=it.d,m=it.t==='tb'?'Băng tải · '+d.kh+' · '+d.st:'Thiết bị điện · '+d.model+(d.vn?' · '+d.vn:'')+' · '+d.fl+'-'+d.side;return `<button type="button" data-i="${i}" class="${i==sel?'on':''}"><span class="k">${esc(it.k)}</span><span class="m">${esc(m)}</span></button>`}).join(''):'<div class="empty" style="padding:12px 14px">Không tìm thấy.</div>';
 sg.style.display='block'}
function pick(it){if(!it)return;it.t==='tb'?show(it.d):eshow(it.d)}
['input','keyup','change','search'].forEach(ev=>$('#q').addEventListener(ev,e=>{if(ev==='keyup'&&['ArrowDown','ArrowUp','Enter','Escape'].includes(e.key))return;search()}));
$('#go').onclick=()=>{search();if(list.length)pick(list[0])};
$('#q').addEventListener('keydown',e=>{if(!list.length)return;
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();sel=(sel+(e.key==='ArrowDown'?1:-1)+list.length)%list.length;[...$('#sg').children].forEach((b,i)=>b.classList.toggle('on',i==sel))}
 else if(e.key==='Enter'){e.preventDefault();pick(list[Math.max(sel,0)])}
 else if(e.key==='Escape')$('#sg').style.display='none'});
$('#sg').addEventListener('click',e=>{const b=e.target.closest('button');if(b)pick(list[+b.dataset.i])});
document.addEventListener('click',e=>{if(!e.target.closest('.sb'))$('#sg').style.display='none'});
function rows(d,keys){return keys.filter(k=>d[k]!=null).map(k=>`<dt>${LB[k]}</dt><dd>${esc(d[k])}</dd>`).join('')}
function card(t,body){return body?`<div class="card"><h2>${t}</h2><dl>${body}</dl></div>`:''}
const vdt=s=>{const p=String(s||'').split('-');return p.length===3?p[2]+'/'+p[1]+'/'+p[0]:s};
function repHtml(id){const h=(window.QL&&QL.hist)?QL.hist(id):[];const t=h.length?'Đã thay thế'+(h.length>1?' '+h.length+' lần · gần nhất ':' · ')+vdt(h[0].d):'Chưa thay thế';return `<button type="button" class="badge rpb${h.length?' has':''}" data-rep="${esc(id)}" title="Bấm để xem hoặc ghi nhận lịch sử thay thế">${t}</button>`}
document.addEventListener('click',e=>{const b=e.target.closest('.rpb');if(b&&window.QL)QL.edit(b.dataset.rep)});
document.addEventListener('ql:change',()=>{document.querySelectorAll('.rpb').forEach(b=>{b.outerHTML=repHtml(b.dataset.rep)})});
function show(d){if(!d)return;$('#eres').innerHTML='';$('#sg').style.display='none';$('#q').value=d.k;try{location.hash=nz(d.k)}catch(e){}
 const id=`<dt>Mã thiết bị</dt><dd>${esc(d.k)}</dd><dt>Loại</dt><dd>${esc(d.t)}</dd><dt>PLC</dt><dd>${esc(d.p)}</dd>${d.z?`<dt>Vùng</dt><dd>${esc(d.z)}</dd>`:''}<dt>Khu vực</dt><dd>${esc(d.kh)}</dd>${d.vt?`<dt>Vị trí</dt><dd>${esc(d.vt)}</dd>`:''}${rows(d,['mt'])}`;
 const st=`<dt>Tình trạng</dt><dd>${esc(d.st)}</dd>${d.tg&&d.tg.replace(/\s+/g,' ')!==d.st?`<dt>Ghi nhận gốc</dt><dd>${esc(d.tg)}</dd>`:''}${rows(d,['u','boq','act','df','ok','ng','ch','nt'])}`;
 const src=`<dt>File</dt><dd>${esc(d.f)}</dd><dt>Sheet / dòng</dt><dd>${esc(d.s)} / ${d.r}</dd>`;
 let alt='';
 if(d.alt){alt=`<div class="card" style="margin-top:14px"><h2>Mã này còn xuất hiện ở ${d.alt.length} nguồn khác</h2><div class="tw"><table><tr><th>File</th><th>Sheet / dòng</th><th>Khu vực</th><th>Tình trạng</th><th>Thực tế</th></tr>${d.alt.map(a=>`<tr><td>${esc(a.f)}</td><td>${esc(a.s)} / ${a.r}</td><td class="${a.kh!==d.kh?'diff':''}">${esc(a.kh)}</td><td class="${a.st!==d.st?'diff':''}">${esc(a.st)}</td><td class="${a.act!=null&&a.act!==d.act?'diff':''}">${esc(a.act??'')}</td></tr>`).join('')}</table></div><p class="hint">Màu cam là giá trị khác với nguồn đang hiển thị ở trên.</p></div>`}
 $('#res').innerHTML=`<div class="head"><span class="id">${esc(d.k)}</span><span class="badge" style="background:${SC[d.st]||'#ddd'}">${esc(d.st)}</span>${d.t==='CCC'?'':repHtml('bhs:'+d.k)}</div>${window.OM?OM.links(d.t):''}
 <div class="card map"><h2>Vị trí trên bản vẽ · PLC ${esc(d.p)} (${esc(d.kh)})</h2><div id="pic"></div><div class="mapbar" id="lgd"></div><div class="mapbox" id="mb"></div><p class="hint">Sơ đồ minh họa vẽ theo mã vùng và số thứ tự trong mã thiết bị, không phải bản vẽ mặt bằng. Bấm vào một ô để xem thiết bị đó.</p></div>
 <div class="grid">${card('Nhận diện',id)}${card('Thông số kỹ thuật',rows(d,['w','v','e','m','pw','b','l','bl','bw','bt','bs']))}${card('Số lượng và tình trạng',st)}${card('Bản vẽ',rows(d,['dn','dno']))}${card('Nguồn dữ liệu',src)}</div>${alt}`;
 {const o=$('#eres #pic');if(o)o.id='pic_old'}drawMap(d);pic(d);try{window.scrollTo({top:$('#res').offsetTop-8,behavior:'smooth'})}catch(e){}}

const ELL={n:'Tên thiết bị',model:'Loại (model)',vn:'Tên tiếng Việt',stt:'STT',plc:'Địa chỉ PLC',fl:'Tầng',side:'Hướng',loc:'Vị trí',pw:'Nguồn điện',feed:'Nguồn cấp (feeder)',fg:'Nhóm nguồn tổng',cls:'Phân loại tủ',nodes:'Số node mạng',dwg:'Tên bản vẽ',note:'Ghi chú',cn:'Ghi chú (danh sách tủ)'};
const FLN={GF:'GF · Ground Floor',GPF:'GPF · Ground Floor Platform','1F':'1F · 1st Floor','2F':'2F · 2nd Floor','3F':'3F · 3rd Floor'},SDN={W:'W · Tây (West)',E:'E · Đông (East)',C:'C · Giữa (Centre)'};
EL.forEach(d=>d.k=nz(d.n));
let eModel='',eCur=null;
const elv=(d,k)=>k==='fl'?(FLN[d.fl]||d.fl):k==='side'?(SDN[d.side]||d.side):String(d[k]).replace(/ \| /g,'\n');
const elrows=(d,ks)=>ks.filter(k=>d[k]!=null).map(k=>`<dt>${ELL[k]}</dt><dd>${esc(elv(d,k))}</dd>`).join('');
const SYS={home:['Tra cứu thiết bị','Chọn hệ thống để tra cứu thiết bị, tủ điện và bản vẽ.','assets/hero.jpg','50% 35%'],bhs:['Tra cứu thiết bị BHS','Hệ thống xử lý hành lý nhà ga hành khách: băng tải ICS, tủ điện và thiết bị điện, bản vẽ mặt bằng bố trí.','assets/bhs.jpg','50% 55%'],thang:['Hệ thống thang','Tra cứu thang máy, thang cuốn và thang bộ hành: vị trí trên mặt bằng, thông số và bản vẽ.','assets/thang.jpg','50% 55%'],ase:['Hệ thống ASE','Bản đồ vị trí đầu dẫn đỗ VDGS: gõ vị trí để sáng đèn trên bản vẽ và xem mô hình 3D, S/N, loại giá treo, toạ độ.','assets/ase.jpg','50% 45%'],dev:['Quản lý','Hạng mục đang được phát triển.'],hvac:['Hệ thống HVAC','Hệ thống HVAC đang được triển khai.']};
function sysgo(s){s=s||'home';['home','bhs','thang','ase','hvac','dev'].forEach(k=>{$(k==='home'?'#home':'#sys-'+k).hidden=k!==s});{const im=SYS[s][2]||SYS.home[2],a=$('.hero .art');if(a){a.style.objectPosition=SYS[s][3]||SYS.home[3];if(!a.src.endsWith(im))a.src=im}}$('#h1').textContent=SYS[s][0];$('#hp').textContent=SYS[s][1];document.title=SYS[s][0]+' · Long Thành';if(s!=='bhs'&&location.hash)try{history.replaceState(null,'',location.pathname+location.search)}catch(_){}try{window.scrollTo({top:0})}catch(_){}if(s==='thang'&&window.thangInit)window.thangInit();if(s==='ase'&&window.aseInit)window.aseInit()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-sys]');if(b)sysgo(b.dataset.sys)});
function ebranch(b){document.querySelectorAll('#brs .btn').forEach(x=>x.classList.toggle('on',x.dataset.b===b));$('#pane-tb').hidden=b!=='tb';$('#pane-lib').hidden=b!=='lib';$('#pane-om').hidden=b!=='om';if(b==='lib')linit();if(b==='om'&&window.omInit)omInit()}
$('#brs').addEventListener('click',e=>{const x=e.target.closest('.btn');if(x)ebranch(x.dataset.b)});
function eshow(d){if(!d)return;eCur=d;$('#res').innerHTML='';$('#sg').style.display='none';$('#q').value=d.n;try{location.hash='e'+d.k}catch(e){}
 $('#eres').innerHTML=`<div class="head"><span class="id">${esc(d.n)}</span><span class="badge" style="background:#bdd7ee">${esc(d.model)}</span>${d.cab?'<span class="badge" style="background:#c6efce">Có trong danh sách tủ điện</span>':''}${repHtml('bhs:'+d.n)}</div>
 <div class="grid">${card('Nhận diện',elrows(d,['n','model','vn','stt','plc']))}${card('Vị trí',elrows(d,['fl','side','loc']))}${card('Nguồn điện và mạng',elrows(d,['pw','feed','fg','cls','nodes']))}${card('Bản vẽ và ghi chú',elrows(d,['dwg','note','cn']))}</div>`;
 {const r=relDocs(d);if(r.length)$('#eres .grid').insertAdjacentHTML('afterend','<div class="card rel"><h2>Bản vẽ liên quan</h2><div class="chips">'+r.map(x=>`<button type="button" class="chip lk" data-k="${esc(x[0])}"${x[1]!=null?` data-s="${x[1]}"`:''}>${esc(x[2])}</button>`).join('')+'</div></div>')}
 {const am=/^(\d{4})\./.exec(d.plc||''),ar=am&&am[1];if(ar&&(MAPS[ar]||PP[String(d.plc).toUpperCase()])){const old=$('#res #pic');if(old)old.id='pic_old';const g=$('#eres .grid');g.insertAdjacentHTML('afterend','<div class="card map" style="margin-top:12px"><h2>Vị trí trên bản vẽ · khu '+esc(ar)+'</h2><div id="pic"></div></div>');pic({p:ar,k:'E '+d.n,n:d.n,kh:'',plc:d.plc})}}
 try{window.scrollTo({top:$('#eres').offsetTop-8,behavior:'smooth'})}catch(e){}}


let linited=false,lcat='',lkey='';
function linit(){if(linited)return;linited=true;
 const cs=LIB.cats;
 $('#lcats').innerHTML=cs.map(c=>`<button type="button" class="chip" data-c="${esc(c.id)}">${esc(c.name)}</button>`).join('');
 $('#lcats').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;lcat=lcat===b.dataset.c?'':b.dataset.c;lgroups()};
 $('#lq').oninput=lgroups;
 $('#lgrp').onclick=e=>{const b=e.target.closest('.chip');if(b)libopen(b.dataset.k)};
 if(!cs.length)$('#lres').innerHTML='<div class="empty">Chưa có dữ liệu thư viện bản vẽ.</div>';
 lgroups()}
function lgroups(){const q=nz($('#lq').value);
 document.querySelectorAll('#lcats .chip').forEach(x=>x.classList.toggle('on',x.dataset.c===lcat));
 const gs=[];LIB.cats.forEach(c=>{if(lcat&&c.id!==lcat)return;c.groups.forEach(g=>{if(!q||nz(g.name+' '+(g.sub||'')+' '+c.name).includes(q))gs.push(g)})});
 $('#lgrp').innerHTML=gs.length?gs.map(g=>`<button type="button" class="chip${g.key===lkey?' on':''}" data-k="${esc(g.key)}">${esc(g.name)}<small>${esc(g.sub||'')} · ${(MAPS[g.key]||[]).length} bản vẽ</small></button>`).join(''):'<div class="empty" style="grid-column:1/-1">Không có nhóm phù hợp.</div>';
 if(!lcat&&!q&&!lkey)$('#lres').innerHTML='<div class="empty">Chọn một loại bản vẽ hoặc một nhóm ở trên để xem.</div>'}
function libopen(key,sid){ebranch('lib');lkey=key;lgroups();
 let g=null,cn='';LIB.cats.forEach(c=>c.groups.forEach(x=>{if(x.key===key){g=x;cn=c.name}}));
 document.querySelectorAll('#pic').forEach(o=>o.id='pic_old');
 $('#lres').innerHTML=`<div class="card map"><h2>${esc(g?g.name:key)} · ${esc(cn)}</h2><div id="pic"></div></div>`;
 pic({p:key,k:'LIB '+key,n:key,kh:'',start:sid});
 try{window.scrollTo({top:$('#lres').offsetTop-8,behavior:'smooth'})}catch(e){}}
function relDocs(d){const o=[],em=LIB.em||{};
 const fs=d.fl==='GF'?'GF-'+d.side:d.fl==='1F'?'1F':d.fl==='2F'?'2F-'+d.side:'';
 if(em[fs]!=null)o.push(['LIB:EM',em[fs],'Mặt bằng tủ EM · '+(FLN[d.fl]||d.fl)+' · '+(SDN[d.side]||d.side)]);
 const pm=/PDP-(\d+)/.exec(d.n||'');if(d.model==='PDP'&&pm)o.push(['LIB:PDP'+pm[1],null,'Bản vẽ tủ '+d.n]);
 else if(d.fg&&/^BHS-PDP-\d+/.test(d.fg)){const m=/PDP-(\d+)/.exec(d.fg);o.push(['LIB:PDP'+m[1],null,'Tủ cấp nguồn '+d.fg])}
 if(d.model==='CCC'){const k={'CCC Master':['CCC19','Tủ CCC19 Master (Vanderlande)'],'CCC Slave':['CCC22','Tủ CCC22 Slave (Vanderlande)'],'CCC Safety':['CCC01','Tủ Safety CCC01 (Vanderlande)']}[d.cls];if(k)o.push(['LIB:V-'+k[0],null,k[1]])}
 return o.filter(x=>(MAPS[x[0]]||[]).length)}
document.addEventListener('click',e=>{const b=e.target.closest('button.lk');if(b)libopen(b.dataset.k,b.dataset.s?+b.dataset.s:undefined)});

let zm=1;
function pic(d){const box=$('#pic'),hits=(d.plc&&PP[String(d.plc).toUpperCase()])||[],hidx=[...new Set(hits.map(h=>BYID[h[0]]).filter(x=>x!=null))],ms=(MAPS[d.p]||hidx.length)?[...new Set([...(MAPS[d.p]||[]),...hidx])]:undefined,ps=POS[d.k];
 if(!ms){box.innerHTML='<p class="hint" style="margin:0 0 8px">Chưa có bản vẽ mặt bằng cho PLC '+esc(d.p)+'.'+(ADMIN?' Dùng khung "Quản trị" cuối trang để thêm bản vẽ.':'')+'</p><div id="upl"></div>';upl(d);return}
 let cur=ps&&BYID[ps[0]]!=null?BYID[ps[0]]:(d.start!=null&&BYID[d.start]!=null?BYID[d.start]:(hidx.length?hidx[0]:ms[0])),rot=0,pick=false;
 const mine=()=>ps&&BYID[ps[0]]===cur?ps:null;
 const lab=hits.length?'Tìm thấy '+hits.length+' vị trí theo mã PLC '+String(d.plc).toUpperCase()+' trên '+hidx.length+' bản vẽ (chấm ● ở tên bản vẽ là bản có vị trí), đèn sáng màu cam.':ps?(ps[3]?'Vị trí gần đúng (theo vùng của mã này trên bản vẽ), đèn sáng màu xanh, nét đứt.':'Vị trí theo mã đọc được trên bản vẽ, đèn sáng màu cam.'):'Chưa xác định được vị trí mã này trên bản vẽ, đang hiện bản vẽ của khu '+d.p+'.';
 box.innerHTML='<div class="mapbar" id="tabs"></div><div class="mapbar"><button class="btn" id="zo" type="button" aria-label="Thu nhỏ">−</button><button class="btn" id="zf" type="button">Vừa khung</button><button class="btn" id="zi" type="button" aria-label="Phóng to">+</button><button class="btn" id="z1" type="button">Gốc</button><button class="btn" id="zg" type="button">Về vị trí</button><button class="btn" id="dm" type="button">Bật/tắt nền tối</button><button class="btn" id="rl" type="button">↺ Xoay trái</button><button class="btn" id="rr" type="button">Xoay phải ↻</button>'+(ADMIN?'<button class="btn" id="pk" type="button" style="border-color:var(--co);color:var(--co)">Đặt vị trí thiết bị này</button>':'')+'<span class="hint" style="margin:0" id="zl"></span></div><p class="hint" style="margin:0 0 8px"><b id="plb">'+esc(lab)+'</b></p><div class="vw" id="vw"><div id="iw"><img id="vi" alt="Bản vẽ mặt bằng" draggable="false"><span id="mk" hidden></span></div><div id="dimv"></div></div><p class="hint">Kéo để di chuyển, lăn chuột hoặc kẹp hai ngón để phóng to, bấm đúp để phóng to nhanh. Hãy đối chiếu mã trên bản vẽ.</p><div id="upl"></div>';
  const vw=$('#vw'),iw=$('#iw'),vi=$('#vi'),mk=$('#mk'),dv=$('#dimv');
 const tr=(x,y)=>rot==1?[1-y,x]:rot==2?[1-x,1-y]:rot==3?[y,1-x]:[x,y];
 const inv=(u,v)=>rot==1?[v,1-u]:rot==2?[1-u,1-v]:rot==3?[1-v,u]:[u,v];
 let S=1,X=0,Y=0,S0=1,NW=0,NH=0,raf=0,anim=0,mx=0,my=0;
 const maxS=()=>Math.max(2.5,S0*10),minS=()=>S0*.6;
 function clamp(){const W=vw.clientWidth,H=vw.clientHeight,w=NW*S,h=NH*S,m=80;
  X=w<=W-2*m?(W-w)/2:Math.min(W-m,Math.max(m-w,X));Y=h<=H-2*m?(H-h)/2:Math.min(H-m,Math.max(m-h,Y))}
 function apply(){raf=0;if(!NW)return;clamp();iw.querySelectorAll('.mk2').forEach(e=>{e.style.transform='translate(-50%,-50%) scale('+(1/S)+')'});iw.style.transform='translate3d('+X+'px,'+Y+'px,0) scale('+S+')';
  mk.style.transform='translate(-50%,-50%) scale('+(1/S)+')';$('#zl').textContent=Math.round(S/S0*100)+'%';
  if(!mk.hidden){dv.style.background='radial-gradient(circle at '+(X+mx*S)+'px '+(Y+my*S)+'px,rgba(10,20,30,0) 50px,rgba(10,20,30,.45) 130px)'}else dv.style.background='none'}
 const sched=()=>{if(!raf)raf=requestAnimationFrame(apply)};
 const stop=()=>{if(anim){cancelAnimationFrame(anim);anim=0}};
 function zoomAt(cx,cy,ns){ns=Math.max(minS(),Math.min(maxS(),ns));X=cx-(cx-X)*ns/S;Y=cy-(cy-Y)*ns/S;S=ns}
 function go(ns,tx,ty,dur){stop();ns=Math.max(minS(),Math.min(maxS(),ns));const s1=S,x1=X,y1=Y,t0=performance.now();dur=dur||260;
  const f=t=>{const k=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-k,3);S=s1+(ns-s1)*e;X=x1+(tx-x1)*e;Y=y1+(ty-y1)*e;apply();anim=k<1?requestAnimationFrame(f):0};anim=requestAnimationFrame(f)}
 function zoomBtn(k){const W=vw.clientWidth/2,H=vw.clientHeight/2,ns=Math.max(minS(),Math.min(maxS(),S*k));go(ns,W-(W-X)*ns/S,H-(H-Y)*ns/S,200)}
 function fit(){const W=vw.clientWidth,H=vw.clientHeight;S0=Math.min(W/NW,H/NH);S=S0;X=(W-NW*S)/2;Y=(H-NH*S)/2;apply()}
 function mpos(){iw.querySelectorAll('.mk2').forEach(e=>e.remove());const hh=hits.filter(h=>BYID[h[0]]===cur&&!(ps&&BYID[ps[0]]===cur&&Math.abs(h[1]-ps[1])<.012&&Math.abs(h[2]-ps[2])<.012));const p=mine()||hh.shift();hh.forEach(h=>{const q=tr(h[1],h[2]),e=document.createElement('div');e.className='mk2';e.style.left=q[0]*NW+'px';e.style.top=q[1]*NH+'px';e.style.transform='translate(-50%,-50%) scale('+(1/S)+')';iw.appendChild(e)});if(p){const q=tr(p[1],p[2]);mx=q[0]*NW;my=q[1]*NH;mk.style.left=mx+'px';mk.style.top=my+'px';mk.className=p[3]?'ap':'';mk.hidden=false}else mk.hidden=true}
 function focusMk(an){const p=mine();if(!p)return;const ns=Math.min(maxS(),Math.max(S0*2.5,.7)),W=vw.clientWidth,H=vw.clientHeight,tx=W/2-mx*ns,ty=H/2-my*ns;
  if(an)go(ns,tx,ty,420);else{stop();S=ns;X=tx;Y=ty;apply()}}
 function setSrc(i){const m=SETS[i],tk=(window._mst=(window._mst||0)+1);window.mapUrl(m).then(url=>{if(tk!==window._mst)return;
  if(!rot){vi.src=url;return}
  const im=new Image();im.onload=()=>{const w=im.naturalWidth,h=im.naturalHeight,c=document.createElement('canvas'),sw=rot%2;c.width=sw?h:w;c.height=sw?w:h;const x=c.getContext('2d');x.translate(c.width/2,c.height/2);x.rotate(rot*Math.PI/2);x.drawImage(im,-w/2,-h/2);c.toBlob(b=>{vi.src=URL.createObjectURL(b)},'image/jpeg',.9)};im.src=url})}
 function load(i,focus){cur=i;stop();vi.onload=()=>{NW=vi.naturalWidth;NH=vi.naturalHeight;iw.style.width=NW+'px';iw.style.height=NH+'px';mpos();fit();if(focus&&mine())focusMk(true)};setSrc(i);
  $('#tabs').innerHTML=ms.length>1?ms.map(j=>'<button class="btn" type="button" data-j="'+j+'" style="'+(j==i?'border-color:var(--ac);font-weight:600':'')+'">'+(hidx.indexOf(j)>=0?'● ':'')+esc(SETS[j].title)+'</button>').join(''):'<span class="lg">'+esc(SETS[i].title)+'</span>'}
 $('#tabs').onclick=e=>{const b=e.target.closest('button');if(b)load(+b.dataset.j,true)};
 $('#zi').onclick=()=>zoomBtn(1.6);$('#zo').onclick=()=>zoomBtn(1/1.6);
 $('#zf').onclick=()=>go(S0,(vw.clientWidth-NW*S0)/2,(vw.clientHeight-NH*S0)/2);
 $('#z1').onclick=()=>{const W=vw.clientWidth/2,H=vw.clientHeight/2;go(1,W-(W-X)/S,H-(H-Y)/S)};
 $('#zg').onclick=()=>{if(ps&&BYID[ps[0]]!=null&&BYID[ps[0]]!==cur)load(BYID[ps[0]],true);else if(!ps&&hidx.length&&hidx.indexOf(cur)<0)load(hidx[0],true);else focusMk(true)};
 $('#dm').onclick=()=>vw.classList.toggle('nodim');
 $('#rl').onclick=()=>{rot=(rot+3)%4;load(cur,true)};$('#rr').onclick=()=>{rot=(rot+1)%4;load(cur,true)};
 if(ADMIN)$('#pk').onclick=()=>{pick=true;vw.style.cursor='crosshair';$('#plb').textContent='Bấm vào bản vẽ đúng vị trí của '+d.k+'.'};
 const P=new Map();let mv=0,pd=0;
 vw.onpointerdown=e=>{stop();try{vw.setPointerCapture(e.pointerId)}catch(_){}P.set(e.pointerId,{x:e.clientX,y:e.clientY});mv=0;if(P.size===2){const [a,b]=[...P.values()];pd=Math.hypot(a.x-b.x,a.y-b.y)}};
 vw.onpointermove=e=>{const p=P.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;
  if(P.size===1){mv+=Math.abs(dx)+Math.abs(dy);p.x=e.clientX;p.y=e.clientY;if(!pick){X+=dx;Y+=dy;sched()}}
  else{p.x=e.clientX;p.y=e.clientY;mv=99;const [a,b]=[...P.values()],nd=Math.hypot(a.x-b.x,a.y-b.y),r=vw.getBoundingClientRect();
   if(pd){const cx=(a.x+b.x)/2-r.left,cy=(a.y+b.y)/2-r.top;X+=dx/2;Y+=dy/2;zoomAt(cx,cy,S*nd/pd)}pd=nd;sched()}};
 vw.onpointerup=e=>{if(P.size===1&&pick&&mv<5){const r=vw.getBoundingClientRect(),q=inv(((e.clientX-r.left-X)/S)/NW,((e.clientY-r.top-Y)/S)/NH);POS[d.k]=[SETS[cur].id,+q[0].toFixed(4),+q[1].toFixed(4),0];ps0=POS[d.k];pick=false;vw.style.cursor='';$('#plb').textContent='Đã đặt vị trí '+d.k+' (nhớ bấm Tải positions.json ở khung Quản trị).';EDITS++;updAdm();if(d.k.indexOf('E ')===0)eshow(EL.find(x=>x.n===d.n));else show(d)}
  P.delete(e.pointerId);if(P.size<2)pd=0};
 vw.onpointercancel=e=>{P.delete(e.pointerId);pd=0};
 vw.addEventListener('wheel',e=>{e.preventDefault();stop();const r=vw.getBoundingClientRect();zoomAt(e.clientX-r.left,e.clientY-r.top,S*Math.exp(-e.deltaY*(e.ctrlKey?.01:.0018)));sched()},{passive:false});
 vw.ondblclick=e=>{const r=vw.getBoundingClientRect(),cx=e.clientX-r.left,cy=e.clientY-r.top,ns=S>=maxS()*.9?S0:Math.min(maxS(),S*2.2);go(ns,cx-(cx-X)*ns/S,cy-(cy-Y)*ns/S,240)};
 if(window.ResizeObserver)new ResizeObserver(()=>{if(NW){const f=Math.abs(S-S0)<1e-6;S0=Math.min(vw.clientWidth/NW,vw.clientHeight/NH);if(f)fit();else sched()}}).observe(vw);
 load(cur,true);upl(d)}
let ps0=null;

let EDITS=0;
function dl(name,data,type){const a=document.createElement('a');a.href=data instanceof Blob?URL.createObjectURL(data):URL.createObjectURL(new Blob([data],{type:type||'application/json'}));a.download=name;document.body.appendChild(a);a.click();a.remove()}
function updAdm(){const e=$('#admst');if(e)e.textContent='Đã sửa '+EDITS+' vị trí, '+SETS.filter(m=>m._blob).length+' bản vẽ mới chưa lưu.'}
if(ADMIN){document.querySelector('main').insertAdjacentHTML('beforeend',`<section class="card" id="adm" style="margin-top:20px;--cc:var(--co)"><h2>Quản trị: thêm bản vẽ và vị trí</h2>
<p class="hint">1) Thêm bản vẽ: chọn ảnh, nhập PLC (nhiều PLC cách nhau dấu phẩy) và tên hiển thị. 2) Gõ mã thiết bị, bấm "Đặt vị trí thiết bị này" rồi bấm lên bản vẽ. 3) Tải 3 loại file về, chép vào thư mục tương ứng theo file HUONG_DAN.txt rồi đưa lên máy chủ.</p>
<div class="flt"><input type="file" id="admf" accept="image/*"><input id="admp" placeholder="PLC, ví dụ 1430" style="font:inherit;padding:8px 10px;border:1px solid var(--ln);border-radius:10px;background:var(--c2);color:var(--tx)"><input id="admt" placeholder="Tên hiển thị, ví dụ Layout 1" style="font:inherit;padding:8px 10px;border:1px solid var(--ln);border-radius:10px;background:var(--c2);color:var(--tx)"><button class="btn" id="admadd" type="button">Thêm bản vẽ</button></div>
<div class="mapbar"><button class="btn" id="admpos" type="button">Tải positions.json</button><button class="btn" id="admmap" type="button">Tải maps.json</button><button class="btn" id="admimg" type="button">Tải các ảnh bản vẽ mới</button></div><p class="hint" id="admst"></p></section>`);
 $('#admadd').onclick=()=>{const f=$('#admf').files[0],p=$('#admp').value.split(',').map(s=>s.trim()).filter(Boolean),t=$('#admt').value.trim();if(!f||!p.length||!t){alert('Cần chọn ảnh, nhập PLC và tên hiển thị.');return}
  const id=Math.max(-1,...SETS.map(m=>m.id))+1,slug='map_'+String(id).padStart(3,'0');
  const m={id,plc:p.length>1?p:p[0],title:t,file:'maps/'+slug+'.jpg',src:URL.createObjectURL(f),_blob:f};SETS.push(m);BYID[id]=SETS.length-1;p.forEach(x=>{(MAPS[x]=MAPS[x]||[]).push(SETS.length-1)});$('#admf').value='';updAdm();alert('Đã thêm. Gõ mã thiết bị của PLC '+p.join(', ')+' để xem và đặt vị trí.')};
 $('#admpos').onclick=()=>dl('positions.json',JSON.stringify(POS));
 $('#admmap').onclick=()=>dl('maps.json',JSON.stringify(SETS.map(({src,_blob,...m})=>m),null,1));
 $('#admimg').onclick=async()=>{for(const m of SETS.filter(m=>m._blob)){const im=new Image();await new Promise(r=>{im.onload=r;im.src=m.src});const W=Math.min(2600,im.naturalWidth),c=document.createElement('canvas');c.width=W;c.height=Math.round(im.naturalHeight*W/im.naturalWidth);c.getContext('2d').drawImage(im,0,0,c.width,c.height);const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.82));dl(m.file.split('/').pop(),b)}};
 updAdm()}

function parts(k){const p=k.split(' ').pop().split('.').filter(Boolean);return{z:p[1]||'',s:p.slice(2).join('.')||p[0]}}
const num=(a,b)=>String(a).localeCompare(String(b),'en',{numeric:true});
function drawMap(d){const g=BYP[d.p]||[d],zs={};
 g.forEach(x=>{const p=parts(x.k);(zs[p.z]=zs[p.z]||[]).push({x,s:p.s})});
 const zk=Object.keys(zs).sort(num),W=46,H=20,G=4,CW=W+10,top=26;
 let mx=0;zk.forEach(z=>{zs[z].sort((a,b)=>num(a.x.t+a.s,b.x.t+b.s));mx=Math.max(mx,zs[z].length)});
 const w=zk.length*CW+10,h=top+mx*(H+G)+6;let s=`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="Sơ đồ khu vực PLC ${esc(d.p)}">`;
 zk.forEach((z,i)=>{const x0=6+i*CW;s+=`<text x="${x0+W/2}" y="16" text-anchor="middle" font-size="11" fill="currentColor" opacity=".7">${esc(z)}</text>`;
  zs[z].forEach((o,j)=>{const y=top+j*(H+G),me=o.x===d;s+=`<g class="tile" tabindex="0" role="button" data-k="${esc(o.x.k)}"><title>${esc(o.x.k)} · ${esc(o.x.st)}</title><rect x="${x0}" y="${y}" width="${W}" height="${H}" rx="3" fill="${SC[o.x.st]||'#ddd'}" stroke="${me?'#e8590c':'rgba(0,0,0,.25)'}" stroke-width="${me?3:1}"/><text x="${x0+W/2}" y="${y+14}" text-anchor="middle" font-size="10" fill="#14202b">${esc(o.x.t==='TB'?o.s:o.x.t+' '+o.s)}</text></g>`})});
 s+='</svg>';$('#mb').innerHTML=s;
 const used=[...new Set(g.map(x=>x.st))];$('#lgd').innerHTML=used.map(u=>`<span class="lg"><i style="background:${SC[u]||'#ddd'}"></i>${esc(u)}</span>`).join('')+`<span class="lg"><i style="background:none;border:3px solid #e8590c"></i>Thiết bị đang xem</span><span class="lg">${g.length} thiết bị, ${zk.length} vùng</span>`;
 const mb=$('#mb');mb.onclick=e=>{const t=e.target.closest('.tile');if(t)show(DATA.find(x=>x.k===t.dataset.k))};
 mb.onkeydown=e=>{if(e.key==='Enter'){const t=e.target.closest('.tile');if(t)show(DATA.find(x=>x.k===t.dataset.k))}};
 const i=zk.indexOf(parts(d.k).z);if(i>0)mb.scrollLeft=Math.max(0,i*CW-mb.clientWidth/2)}
function upl(d){const key='bhsmap:'+d.p,box=$('#upl');let im=null;try{im=localStorage.getItem(key)}catch(e){}
 box.innerHTML=(im?`<img class="pic" alt="Ảnh mặt bằng PLC ${esc(d.p)}" src="${im}">`:'')+`<div class="mapbar"><label class="btn">${im?'Đổi':'Thêm'} ảnh mặt bằng PLC ${esc(d.p)}<input id="fi" type="file" accept="image/*" hidden></label>${im?'<button class="btn" id="rm" type="button">Xóa ảnh</button>':''}<span class="hint" style="margin:0">Ảnh chỉ lưu trên trình duyệt này.</span></div>`;
 $('#fi').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const i=new Image();i.onload=()=>{const k=Math.min(1,1400/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);try{localStorage.setItem(key,c.toDataURL('image/jpeg',.8))}catch(x){alert('Không lưu được ảnh, ảnh quá lớn hoặc trình duyệt chặn lưu trữ.')}upl(d)};i.src=r.result};r.readAsDataURL(f)};
 const rm=$('#rm');if(rm)rm.onclick=()=>{try{localStorage.removeItem(key)}catch(e){}upl(d)}}

const DEV=['Sơ đồ tổ chức đội','Báo cáo công việc hàng ngày','Kế hoạch bảo dưỡng từng hệ thống','Báo cáo tiến độ thi công','Quản lý vật tư thiết bị từng hệ','Tình trạng lưu kho thiết bị từng hệ thống','Hồ sơ bản vẽ của đội'];
{const dm=$('#devmenu'),db=$('#devbtn');dm.innerHTML='<button type="button" class="hm" data-home="1">⌂ Trang chính</button>'+DEV.map((t,i)=>`<button type="button" data-i="${i}">${esc(t)}</button>`).join('');
 const dmx=o=>{dm.hidden=!o;db.setAttribute('aria-expanded',o)};
 db.onclick=e=>{e.stopPropagation();dmx(dm.hidden)};
 dm.onclick=e=>{const b=e.target.closest('button');if(!b)return;dmx(false);if(b.dataset.home){sysgo('');return}sysgo('dev');const i=+b.dataset.i,t=DEV[i];$('#h1').textContent=t;$('#devt').textContent=t;const sx=$('.soonx');if(sx)sx.style.display='';$('#devbody').innerHTML='';if(window.QL&&(i===2||i===4))QL.open(i===4?'vt':'bt')};
 document.addEventListener('click',e=>{if(!e.target.closest('.devwrap'))dmx(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')dmx(false)})}
window.addEventListener('load',()=>{const h=nz(location.hash);if(h){const d=DATA.find(x=>x.n===h);if(d){sysgo('bhs');show(d)}else if(h[0]==='e'){const e=EL.find(x=>'e'+x.k===h);if(e){sysgo('bhs');ebranch('tb');eshow(e)}}}});

})();

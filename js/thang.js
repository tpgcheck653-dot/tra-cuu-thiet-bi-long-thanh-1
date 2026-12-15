(function(){
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nz=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
const FLN={GF:'Tầng trệt',"1F":'Tầng 1',"2F":'Tầng 2',"3F":'Tầng 3',"4F":'Tầng 4'};
let T=[],KD={},M=null,built=false,loaded=null,type='',fl='',ar='',lgrp='';
function load(){if(!loaded)loaded=Promise.all([fetch('data/thang.json').then(r=>r.json()),fetch('data/thang_maps.json').then(r=>r.json()),fetch('data/kiemdinh.json').then(r=>r.ok?r.json():{}).catch(()=>({}))]).then(([a,b,c])=>{T=a;M=b;KD=c||{}});return loaded}
const vdd=s=>{const p=String(s||'').split('-');return p.length===3?p[2]+'/'+p[1]+'/'+p[0]:(s||'—')};
function kds(k){if(!k||!k.han)return ['wait',''];const t=new Date(),d0=new Date(t.getFullYear(),t.getMonth(),t.getDate()),h=new Date(k.han+'T00:00:00'),df=Math.round((h-d0)/864e5);return df<0?['late','Quá hạn '+(-df)+' ngày']:df<=30?['wait','Còn '+df+' ngày']:['ok','Còn '+df+' ngày']}
const st=x=>x.insp==='Done'?'<span class="tst ok">Đã kiểm định</span>':'<span class="tst wait">Chưa xong</span>';
function card(x){return `<button type="button" class="tcard" data-k="${esc(x.k)}"><span class="tc">${esc(x.k)}</span> <span>· ${esc(x.type)}</span> ${st(x)}<small>${esc(x.area)}${x.side?' · '+esc(x.side):''}</small><small>Tầng phục vụ: ${x.fl.map(f=>FLN[f]||f).join(', ')||'—'}</small>${KD[x.k]?`<small class="kdl ${kds(KD[x.k])[0]}">Có biên bản kiểm định · hạn ${vdd(KD[x.k].han)} · ${kds(KD[x.k])[1]}</small>`:''}<span class="tsp">${esc((x.spec||'').split('\n')[0])}</span></button>`}
function filt(){const q=nz($('#tq').value);return T.filter(x=>(!type||x.g===type)&&(!fl||x.fl.includes(fl))&&(!ar||x.area===ar)&&(!q||nz(x.k).includes(q)||nz(x.area).includes(q)||nz(x.contr.join(' ')).includes(q)||(KD[x.k]&&(nz(KD[x.k].so).includes(q)||nz(KD[x.k].sct).includes(q)))))}
function list(){const r=filt();$('#tcnt').textContent=`${r.length} / ${T.length} thiết bị`;$('#tres').innerHTML=r.length?r.map(card).join(''):'<div class="empty">Không có thiết bị phù hợp.</div>'}
function figs(entries,title){return entries.map(e=>{const pl=M.plans.find(p=>p.anh===e.anh);return `<figure class="tpic-w"><div class="tpic"><img loading="lazy" src="thang/plan/${esc(e.anh)}.jpg" alt="${esc(title)}">${e.marks.map(m=>`<span class="tmk" style="left:${(m.x*100).toFixed(2)}%;top:${(m.y*100).toFixed(2)}%" title="${esc(m.k)}"></span>`).join('')}</div><figcaption class="tfc">${esc(pl?pl.title:e.anh)} · ${esc(pl?pl.sheet:'')}</figcaption></figure>`}).join('')}
function showDev(k){const x=T.find(y=>y.k===k);if(!x)return;
 const groups={};x.plan.forEach(p=>{(groups[p.anh]=groups[p.anh]||{anh:p.anh,marks:[]}).marks.push({x:p.x,y:p.y,k:x.k})});
 let h=`<div class="tdet"><button class="btn back" type="button" id="tback">← Danh sách thang</button><div class="tc">${esc(x.k)} ${st(x)}</div><h2>${esc(x.type)} · ${esc(x.area)}</h2>`;
 h+=`<dl class="tdl"><dt>Khu vực</dt><dd>${esc(x.area)}</dd><dt>Nhà thầu</dt><dd>${esc(x.contr.join(', '))||'—'}</dd><dt>Cánh</dt><dd>${esc(x.side)||'—'}</dd><dt>Tầng phục vụ</dt><dd>${x.fl.map(f=>FLN[f]||f).join(', ')||'—'}</dd><dt>Thông số</dt><dd>${esc(x.spec).replace(/\n/g,'<br>')||'—'}</dd><dt>Tiến độ bước</dt><dd>${x.done_steps}/${x.steps_n} bước hoàn thành</dd><dt>Việc gần nhất</dt><dd>${esc(x.lastWork||'—')}${x.lastDate?' ('+esc(x.lastDate)+')':''}</dd>`;
 Object.entries(x.dates).forEach(([a,b])=>{h+=`<dt>${esc(a)}</dt><dd>${esc(b||'—')}</dd>`});
 h+='</dl>';
 {const k=KD[x.k];if(k){const z=kds(k),R=[['Số biên bản',k.so],['Loại hình kiểm định',k.loai],['Ngày kiểm định',vdd(k.ngay)],['Đơn vị kiểm định',k.dv],['Nhãn hiệu, mã hiệu',k.nhan],['Năm sản xuất · Nước sản xuất',k.nam+' · '+k.nsx],['Số chế tạo',k.sct],['Tải trọng định mức',k.tai+' kg'],['Vận tốc định mức',k.vt],['Số điểm dừng',k.dung],['Diện tích cabin',k.dt],['Kiểu dẫn động',k.dd],['Thử tải tĩnh / động / quá tải',k.thu],['Tem kiểm định số',k.tem],['Kiểm định viên',k.kdv],['Kết luận',k.kl]];
 h+=`<h3>Biên bản kiểm định</h3><div class="kdc"><dl class="tdl">${R.map(r=>`<dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd>`).join('')}<dt>Hạn kiểm định lần tới</dt><dd>${vdd(k.han)} <span class="tst ${z[0]}">${esc(z[1])}</span></dd><dt>Hạn kiểm định định kỳ</dt><dd>${vdd(k.dk)}</dd></dl><a class="btn kdb" href="${esc(k.pdf)}" target="_blank" rel="noopener">Mở biên bản kiểm định (PDF)</a></div>`}}
 h+='<h3>Vị trí trên mặt bằng</h3>'+figs(Object.values(groups),x.k);
 if(x.det)h+=`<h3>Bản vẽ chi tiết</h3><figure class="tpic-w"><div class="tpic"><img loading="lazy" src="thang/${String(x.det).padStart(3,'0')}.jpg" alt="${esc(x.k)}"></div><figcaption class="tfc">Trang ${x.det} · bản vẽ chi tiết ${esc(x.k)}</figcaption></figure>`;
 h+='</div>';$('#tres').innerHTML=h;$('#tcnt').textContent='';
 $('#tback').onclick=()=>list();
 try{$('#tres').scrollIntoView({behavior:'smooth',block:'start'})}catch(e){}}
function libList(){if(!lgrp){$('#tlres').innerHTML='<div class="empty">Chọn một nhóm bản vẽ ở trên để xem.</div>';return}
 let h='';
 if(lgrp==='detail'){h=M.detail.map(p=>`<figure class="tpic-w tlc"><div class="tpic"><img loading="lazy" src="thang/${String(p).padStart(3,'0')}.jpg" alt="Trang ${p}"></div><figcaption class="tfc">Trang ${p} · ${esc((M.detail_title[String(p)]||[]).join(' · '))}</figcaption></figure>`).join('')}
 else{const g=lgrp;h=M.plans.filter(p=>p.g===g).map(p=>`<figure class="tpic-w tlc"><div class="tpic"><img loading="lazy" src="thang/plan/${esc(p.anh)}.jpg" alt="${esc(p.title)}"></div><figcaption class="tfc">${esc(p.title)} · ${esc(p.sheet)}</figcaption></figure>`).join('')}
 $('#tlres').innerHTML=h||'<div class="empty">Không có bản vẽ.</div>'}
window.thangInit=async function(){await load();
 if(!built){built=true;
  $('#tgt').innerHTML=[['','Tất cả'],['EL','Thang máy'],['ESC','Thang cuốn'],['MW','Thang bộ hành']].map(([v,l])=>`<button type="button" class="chip" data-v="${v}">${l}</button>`).join('');
  $('#tfl').innerHTML='<option value="">Tất cả tầng</option>'+['GF','1F','2F','3F'].map(f=>`<option value="${f}">${FLN[f]}</option>`).join('');
  const areas=[...new Set(T.map(x=>x.area))].sort();
  $('#tar').innerHTML='<option value="">Tất cả khu vực</option>'+areas.map(a=>`<option value="${esc(a)}">${esc(a)}</option>`).join('');
  $('#tlg').innerHTML=[['Thang máy','EL'],['Thang cuốn','ESC'],['Thang bộ hành','MW'],['Bản vẽ chi tiết từng thiết bị','detail']].map(([l,v])=>`<button type="button" class="chip" data-g="${v}">${esc(l)}</button>`).join('');
  $('#tgt').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;type=b.dataset.v;[...$('#tgt').children].forEach(c=>c.classList.toggle('on',c===b));list()};
  $('#tq').oninput=()=>{if(!$('#tres').querySelector('.tdet'))list()};
  $('#tfl').onchange=e=>{fl=e.target.value;list()};$('#tar').onchange=e=>{ar=e.target.value;list()};
  $('#tres').onclick=e=>{const b=e.target.closest('.tcard');if(b)showDev(b.dataset.k)};
  $('#tlg').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;lgrp=b.dataset.g;[...$('#tlg').children].forEach(c=>c.classList.toggle('on',c===b));libList()};
  $('#tgt').children[0].classList.add('on');
  $('#tlres').innerHTML='<div class="empty">Chọn một nhóm bản vẽ ở trên để xem.</div>';
 }
 list();};
})();

(function(){
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nz=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/[^a-z0-9]/g,'');
const SYSL=[['bhs','BHS'],['thang','Thang'],['ase','ASE'],['hvac','HVAC']];
const K={hist:'ltia.vt.hist.v1',extra:'ltia.vt.extra.v1',bt:'ltia.bt.v1'};
const mem={};let storeOK=true;
const ld=(k,def)=>{try{const v=localStorage.getItem(k);if(v)return JSON.parse(v)}catch(e){storeOK=false}return k in mem?mem[k]:def};
const sv=(k,v)=>{mem[k]=v;try{localStorage.setItem(k,JSON.stringify(v))}catch(e){storeOK=false}};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>ymd(new Date());
const vd=s=>{if(!s)return '';const p=s.split('-');return p.length===3?p[2]+'/'+p[1]+'/'+p[0]:s};
let REG=null,TH=null,hist=null,extra=null,bt=null;
let st={kind:'vt',sys:'bhs',q:'',type:'',only:false,shown:60};
function loadAll(){hist=ld(K.hist,{});extra=ld(K.extra,[]);bt=ld(K.bt,{})}
async function reg(){
 if(REG)return REG;
 const dd=window.LTIA_DATA||{};const DATA=dd.DATA||[],EL=dd.EL||[];
 if(!TH){try{TH=await (await fetch('data/thang.json')).json()}catch(e){TH=[]}}
 const R={bhs:[],thang:[],ase:[],hvac:[]},seen=new Set();
 DATA.forEach(d=>{if(d.t==='CCC')return;const id='bhs:'+d.k;if(seen.has(id))return;seen.add(id);R.bhs.push({id,sys:'bhs',type:d.t==='TB'?'TB · Băng chuyền ICS thẳng':d.t,code:d.k,loc:d.vt||d.kh||''})});
 EL.forEach(e=>{const id='bhs:'+e.n;if(seen.has(id))return;seen.add(id);R.bhs.push({id,sys:'bhs',type:e.model+' · '+(e.vn||''),code:e.n,loc:e.loc||''})});
 TH.forEach(x=>R.thang.push({id:'thang:'+x.k,sys:'thang',type:x.type,code:x.k,loc:[x.area,x.side].filter(Boolean).join(' · ')}));
 REG=R;return R}
const items=sys=>(REG[sys]||[]).concat(extra.filter(x=>x.sys===sys));
function types(sys){const m=new Map();items(sys).forEach(it=>{const t=m.get(it.type)||{type:it.type,n:0,rep:0,times:0};t.n++;const h=hist[it.id]||[];if(h.length){t.rep++;t.times+=h.length}m.set(it.type,t)});return [...m.values()].sort((a,b)=>b.n-a.n)}
function dl(name,text,mime){const b=new Blob(['\ufeff'+text],{type:mime||'text/csv;charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
const csv=rows=>rows.map(r=>r.map(c=>'"'+String(c==null?'':c).replace(/"/g,'""')+'"').join(',')).join('\r\n');
function tabs(){return '<div class="q-tabs" role="tablist">'+SYSL.map(([k,n])=>`<button type="button" role="tab" class="q-tab${st.sys===k?' on':''}" data-sys="${k}" aria-selected="${st.sys===k}">${n}<small>${items(k).length}</small></button>`).join('')+'</div>'}
function backupBar(){return `<div class="q-bar"><button class="btn" data-a="bk">Sao lưu dữ liệu</button><button class="btn" data-a="rs">Nạp lại sao lưu</button><input type="file" id="q-file" accept="application/json,.json" hidden></div>${storeOK?'':'<p class="q-warn">Trình duyệt đang chặn lưu dữ liệu, thay đổi sẽ mất khi tải lại trang. Hãy bấm Sao lưu thường xuyên.</p>'}<p class="q-note">Dữ liệu được lưu trên trình duyệt của thiết bị này. Muốn dùng chung nhiều máy, bấm Sao lưu rồi gửi file cho người quản lý web để nhúng vào dữ liệu chung.</p>`}
// ---------------- Vật tư thiết bị ----------------
function vtShell(){
 const c=$('#devbody');
 c.innerHTML=tabs()+'<div id="q-sum"></div><div class="q-tools"><input id="q-q" class="q-in" type="search" placeholder="Tìm mã, loại hoặc vị trí" aria-label="Tìm thiết bị"><select id="q-type" class="q-in" aria-label="Lọc theo loại"></select><label class="q-chk"><input type="checkbox" id="q-only"> Chỉ thiết bị đã thay thế</label></div><div class="q-bar"><button class="btn" data-a="add">+ Thêm thiết bị</button><button class="btn" data-a="exp">Xuất lịch sử thay thế (CSV)</button></div><div id="q-cnt" class="q-cnt"></div><div id="q-list"></div><div id="q-more"></div>'+backupBar();
 const sel=$('#q-type');sel.innerHTML='<option value="">Tất cả loại</option>'+types(st.sys).map(t=>`<option value="${esc(t.type)}">${esc(t.type)} (${t.n})</option>`).join('');sel.value=st.type;$('#q-q').value=st.q;$('#q-only').checked=st.only;
 vtSum();vtList()}
function vtSum(){
 if(!$('#q-sum'))return;
 const T=types(st.sys),tot=T.reduce((a,t)=>a+t.n,0),rp=T.reduce((a,t)=>a+t.rep,0),tm=T.reduce((a,t)=>a+t.times,0);
 $('#q-sum').innerHTML=tot?`<div class="q-sumh">Tổng hợp theo loại vật tư · ${tot.toLocaleString('vi-VN')} thiết bị · ${tm} lần thay thế</div><div class="q-sumg">${T.map(t=>`<button type="button" class="q-sc${st.type===t.type?' on':''}" data-type="${esc(t.type)}"><b>${t.n.toLocaleString('vi-VN')}</b><span>${esc(t.type)}</span><small>${t.times?t.rep+' thiết bị · '+t.times+' lần thay':'Chưa có thay thế'}</small></button>`).join('')}</div>`:'<div class="empty">Hệ thống này chưa có thiết bị nào. Bấm "+ Thêm thiết bị" để tạo danh sách theo dõi.</div>'}
function vtFilt(){const q=nz(st.q);return items(st.sys).filter(it=>(!st.type||it.type===st.type)&&(!st.only||(hist[it.id]||[]).length)&&(!q||nz(it.code).includes(q)||nz(it.type).includes(q)||nz(it.loc).includes(q)))}
function vtList(){
 if(!$('#q-list'))return;
 const r=vtFilt(),all=items(st.sys).length;
 $('#q-cnt').textContent=`${r.length.toLocaleString('vi-VN')} / ${all.toLocaleString('vi-VN')} thiết bị`;
 $('#q-list').innerHTML=r.slice(0,st.shown).map(it=>{const h=hist[it.id]||[],last=h.length?h[0].d:'';return `<button type="button" class="q-row" data-id="${esc(it.id)}"><b>${esc(it.code)}</b><span>${esc(it.type)}</span><small>${esc(it.loc)}</small><em class="${h.length?'has':''}">${h.length?h.length+' lần thay · '+vd(last):'Chưa thay thế'}</em></button>`}).join('')||'<div class="empty">Không có thiết bị phù hợp.</div>';
 $('#q-more').innerHTML=r.length>st.shown?`<button class="btn" data-a="more">Xem thêm ${Math.min(60,r.length-st.shown)} thiết bị</button>`:''}
function openItem(id){
 const it=items(st.sys).find(x=>x.id===id);if(!it)return;
 let m=$('#q-modal');if(!m){m=document.createElement('div');m.id='q-modal';m.className='q-modal';document.body.appendChild(m)}
 m.dataset.id=id;m.hidden=false;
 const h=hist[id]||[];
 m.innerHTML=`<div class="q-card" role="dialog" aria-modal="true" aria-label="Lịch sử thay thế"><div class="q-ch"><div><b>${esc(it.code)}</b><small>${esc(it.type)}${it.loc?' · '+esc(it.loc):''}</small></div><button class="btn" data-a="close" type="button">Đóng</button></div><div class="q-hl">${h.length?h.map((e,i)=>`<div class="q-he"><div><b>${vd(e.d)}</b> · ${esc(e.what)}${e.qty?' · SL '+esc(e.qty):''}<small>${[e.by&&'Người thực hiện: '+esc(e.by),e.note&&esc(e.note)].filter(Boolean).join(' · ')}</small></div><button type="button" class="btn" data-a="delh" data-i="${i}">Xóa</button></div>`).join(''):'<div class="empty" style="padding:14px 0">Chưa có lịch sử thay thế.</div>'}</div><form id="q-f" class="q-form"><div class="q-fh">Ghi nhận thay thế mới</div><label>Ngày thay<input class="q-in" type="date" name="d" value="${today()}" required></label><label>Nội dung thay thế<input class="q-in" name="what" placeholder="Ví dụ: Motor, con lăn, cảm biến" required></label><label>Số lượng<input class="q-in" name="qty" inputmode="numeric" placeholder="1"></label><label>Người thực hiện<input class="q-in" name="by"></label><label class="q-w">Ghi chú<input class="q-in" name="note" placeholder="Lý do, mã vật tư, số phiếu"></label><button class="btn q-pri" type="submit">Lưu lịch sử</button>${it.id.startsWith('x:')?'<button class="btn" type="button" data-a="delx">Xóa thiết bị này</button>':''}</form></div>`}
function closeItem(){const m=$('#q-modal');if(m)m.hidden=true;document.dispatchEvent(new Event('ql:change'))}
function addItem(){
 const code=(prompt('Mã hoặc tên thiết bị:')||'').trim();if(!code)return;
 const type=(prompt('Loại vật tư thiết bị:','')||'').trim()||'Khác';
 const loc=(prompt('Vị trí (có thể để trống):','')||'').trim();
 extra.push({id:'x:'+uid(),sys:st.sys,type,code,loc});sv(K.extra,extra);vtShell()}
function expHist(){
 const rows=[['Hệ','Mã thiết bị','Loại','Vị trí','Ngày thay','Nội dung thay thế','Số lượng','Người thực hiện','Ghi chú']];
 SYSL.forEach(([k,n])=>items(k).forEach(it=>(hist[it.id]||[]).forEach(e=>rows.push([n,it.code,it.type,it.loc,e.d,e.what,e.qty,e.by,e.note]))));
 dl('lich-su-thay-the-'+today()+'.csv',csv(rows))}
// ---------------- Kế hoạch bảo dưỡng ----------------
const UNITS=['ngày','tuần','tháng','quý','năm'];
function planFor(sys){
 if(!bt[sys]){const T=types(sys);bt[sys]=(T.length?T.map(t=>({id:uid(),item:'Bảo dưỡng định kỳ · '+t.type,type:t.type,cycle:'',unit:'tháng',last:'',who:'',note:''})):[{id:uid(),item:'Bảo dưỡng định kỳ hệ thống '+(SYSL.find(s=>s[0]===sys)||[])[1],type:'',cycle:'',unit:'tháng',last:'',who:'',note:''}]);sv(K.bt,bt)}
 return bt[sys]}
function nextDate(r){
 const n=parseInt(r.cycle,10);if(!r.last||!(n>0))return null;
 const d=new Date(r.last+'T00:00:00');if(isNaN(d))return null;
 if(r.unit==='ngày')d.setDate(d.getDate()+n);else if(r.unit==='tuần')d.setDate(d.getDate()+7*n);else if(r.unit==='tháng')d.setMonth(d.getMonth()+n);else if(r.unit==='quý')d.setMonth(d.getMonth()+3*n);else d.setFullYear(d.getFullYear()+n);
 return d}
function status(r){
 if(!(parseInt(r.cycle,10)>0))return ['wait','Chờ tài liệu bảo dưỡng'];
 if(!r.last)return ['none','Chưa thực hiện'];
 const nx=nextDate(r);if(!nx)return ['wait','Chờ tài liệu bảo dưỡng'];
 const t=new Date(today()+'T00:00:00'),df=Math.round((nx-t)/864e5);
 return df<0?['late','Quá hạn '+(-df)+' ngày']:df<=7?['soon','Sắp đến hạn · còn '+df+' ngày']:['ok','Đúng hạn · còn '+df+' ngày']}
function btShell(){
 const c=$('#devbody'),P=planFor(st.sys),S=P.map(status);
 const cnt=k=>S.filter(x=>x[0]===k).length;
 c.innerHTML=tabs()+`<div class="q-sumh q-sumb">${P.length} hạng mục · ${cnt('late')} quá hạn · ${cnt('soon')} sắp đến hạn · ${cnt('wait')} chờ tài liệu</div><div class="q-bar"><button class="btn" data-a="addp">+ Thêm hạng mục</button><button class="btn" data-a="expp">Xuất kế hoạch (CSV)</button></div><div id="q-plan">`+P.map((r,i)=>{const nx=nextDate(r);return `<div class="q-pr" data-id="${r.id}"><div class="q-prh"><input class="q-in q-t" data-f="item" value="${esc(r.item)}" aria-label="Hạng mục bảo dưỡng"><span class="q-st ${S[i][0]}">${esc(S[i][1])}</span></div><div class="q-pg"><label>Loại thiết bị<input class="q-in" data-f="type" value="${esc(r.type)}"></label><label>Chu kỳ<span class="q-cy"><input class="q-in" data-f="cycle" inputmode="numeric" value="${esc(r.cycle)}" placeholder="—"><select class="q-in" data-f="unit">${UNITS.map(u=>`<option${u===r.unit?' selected':''}>${u}</option>`).join('')}</select></span></label><label>Lần gần nhất<input class="q-in" type="date" data-f="last" value="${esc(r.last)}"></label><label>Lần kế tiếp<input class="q-in q-nx" value="${nx?vd(ymd(nx)):'—'}" disabled></label><label>Người phụ trách<input class="q-in" data-f="who" value="${esc(r.who)}"></label><label>Ghi chú<input class="q-in" data-f="note" value="${esc(r.note)}"></label></div><button type="button" class="btn q-del" data-a="delp">Xóa hạng mục</button></div>`}).join('')+'</div>'+backupBar()}
function btRow(el,r){
 const x=status(r),sp=el.querySelector('.q-st');sp.className='q-st '+x[0];sp.textContent=x[1];
 const nx=nextDate(r);el.querySelector('.q-nx').value=nx?vd(ymd(nx)):'—';
 const P=planFor(st.sys),S=P.map(status),cnt=k=>S.filter(v=>v[0]===k).length,b=$('.q-sumb');
 if(b)b.textContent=`${P.length} hạng mục · ${cnt('late')} quá hạn · ${cnt('soon')} sắp đến hạn · ${cnt('wait')} chờ tài liệu`}
function expPlan(){
 const rows=[['Hệ','Hạng mục','Loại thiết bị','Chu kỳ','Đơn vị','Lần gần nhất','Lần kế tiếp','Trạng thái','Người phụ trách','Ghi chú']];
 SYSL.forEach(([k,n])=>planFor(k).forEach(r=>{const nx=nextDate(r);rows.push([n,r.item,r.type,r.cycle,r.unit,r.last,nx?ymd(nx):'',status(r)[1],r.who,r.note])}));
 dl('ke-hoach-bao-duong-'+today()+'.csv',csv(rows))}
// ---------------- Sao lưu ----------------
function backup(){dl('sao-luu-quan-ly-'+today()+'.json',JSON.stringify({v:1,hist,extra,bt}),'application/json;charset=utf-8')}
function restore(f){const r=new FileReader();r.onload=()=>{try{const o=JSON.parse(String(r.result).replace(/^\ufeff/,''));if(!o||typeof o!=='object')throw 0;hist=o.hist||{};extra=o.extra||[];bt=o.bt||{};sv(K.hist,hist);sv(K.extra,extra);sv(K.bt,bt);render();alert('Đã nạp lại dữ liệu sao lưu.')}catch(e){alert('File sao lưu không hợp lệ.')}};r.readAsText(f)}
// ---------------- Điều khiển ----------------
function render(){st.kind==='vt'?vtShell():btShell()}
async function open(kind){
 st={kind,sys:'bhs',q:'',type:'',only:false,shown:60};
 loadAll();const sx=document.querySelector('.soonx');if(sx)sx.style.display='none';
 $('#hp').textContent=kind==='vt'?'Danh sách thiết bị theo từng hệ thống, tổng hợp theo loại vật tư và lịch sử thay thế.':'Kế hoạch bảo dưỡng theo từng hệ thống. Chu kỳ sẽ cập nhật khi có tài liệu bảo dưỡng.';
 $('#devbody').innerHTML='<div class="empty">Đang tải danh sách thiết bị…</div>';
 await reg();render()}
document.addEventListener('click',e=>{
 const body=$('#devbody'),m=$('#q-modal');
 if(m&&!m.hidden&&m.contains(e.target)){
  const a=e.target.closest('[data-a]');
  if(e.target===m||(a&&a.dataset.a==='close'))return closeItem();
  if(a&&a.dataset.a==='delh'){const id=m.dataset.id,h=hist[id]||[];if(confirm('Xóa dòng lịch sử này?')){h.splice(+a.dataset.i,1);if(!h.length)delete hist[id];sv(K.hist,hist);openItem(id);vtSum();vtList()}return}
  if(a&&a.dataset.a==='delx'){const id=m.dataset.id;if(confirm('Xóa thiết bị này và lịch sử của nó?')){extra=extra.filter(x=>x.id!==id);delete hist[id];sv(K.extra,extra);sv(K.hist,hist);closeItem();vtShell()}return}
  return}
 if(!body||!body.contains(e.target))return;
 const t=e.target.closest('button');if(!t)return;
 if(t.classList.contains('q-tab')){st.sys=t.dataset.sys;st.q='';st.type='';st.only=false;st.shown=60;return render()}
 if(t.classList.contains('q-sc')){st.type=st.type===t.dataset.type?'':t.dataset.type;st.shown=60;$('#q-type').value=st.type;vtSum();vtList();return}
 if(t.classList.contains('q-row'))return openItem(t.dataset.id);
 const a=t.dataset.a;
 if(a==='more'){st.shown+=60;vtList()}
 else if(a==='add')addItem();
 else if(a==='exp')expHist();
 else if(a==='expp')expPlan();
 else if(a==='addp'){planFor(st.sys).push({id:uid(),item:'Hạng mục mới',type:'',cycle:'',unit:'tháng',last:'',who:'',note:''});sv(K.bt,bt);btShell()}
 else if(a==='delp'){const id=t.closest('.q-pr').dataset.id;if(confirm('Xóa hạng mục bảo dưỡng này?')){bt[st.sys]=planFor(st.sys).filter(r=>r.id!==id);sv(K.bt,bt);btShell()}}
 else if(a==='bk')backup();
 else if(a==='rs')$('#q-file').click()});
document.addEventListener('input',e=>{
 if(e.target.id==='q-q'){st.q=e.target.value;st.shown=60;vtList()}});
document.addEventListener('change',e=>{
 const t=e.target;
 if(t.id==='q-type'){st.type=t.value;st.shown=60;vtSum();vtList()}
 else if(t.id==='q-only'){st.only=t.checked;st.shown=60;vtList()}
 else if(t.id==='q-file'&&t.files[0]){restore(t.files[0]);t.value=''}
 else if(t.closest&&t.closest('.q-pr')&&t.dataset.f){const id=t.closest('.q-pr').dataset.id,r=planFor(st.sys).find(x=>x.id===id);if(!r)return;r[t.dataset.f]=t.value;sv(K.bt,bt);btRow(t.closest('.q-pr'),r)}});
document.addEventListener('submit',e=>{
 if(e.target.id!=='q-f')return;e.preventDefault();
 const m=$('#q-modal'),id=m.dataset.id,f=new FormData(e.target),w=(f.get('what')||'').trim();if(!w)return;
 const en={d:f.get('d')||today(),what:w,qty:(f.get('qty')||'').trim(),by:(f.get('by')||'').trim(),note:(f.get('note')||'').trim()};
 (hist[id]=hist[id]||[]).push(en);hist[id].sort((a,b)=>b.d.localeCompare(a.d));sv(K.hist,hist);openItem(id);vtSum();vtList()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeItem()});
const histOf=id=>(ld(K.hist,{})[id]||[]).slice();
async function edit(id){loadAll();await reg();st.sys=String(id).split(':')[0];openItem(id)}
window.QL={open,hist:histOf,edit};
})();

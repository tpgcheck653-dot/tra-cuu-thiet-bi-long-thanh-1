/* Đọc ảnh bản vẽ từ các file gói maps/pack_NN.bin (thay cho 555 file map_NNN.jpg).
   Mỗi ảnh được lấy bằng HTTP Range; nếu máy chủ không hỗ trợ Range thì tải cả gói (<= 24 MB) rồi cắt. */
(function(){
const FULL={},TYPE='image/jpeg';
async function slice(pk){
 const f='maps/pack_'+String(pk[0]).padStart(2,'0')+'.bin',a=pk[1],n=pk[2];
 if(FULL[f])return new Blob([FULL[f].slice(a,a+n)],{type:TYPE});
 const r=await fetch(f,{headers:{Range:'bytes='+a+'-'+(a+n-1)}});
 if(r.status===206)return new Blob([await r.arrayBuffer()],{type:TYPE});
 if(!r.ok)throw new Error('HTTP '+r.status);
 const buf=await r.arrayBuffer();FULL[f]=buf;return new Blob([buf.slice(a,a+n)],{type:TYPE});
}
window.mapUrl=function(m){
 if(m.src)return Promise.resolve(m.src);
 if(!m.pk)return Promise.resolve(m.file);
 return m._u||(m._u=slice(m.pk).then(b=>URL.createObjectURL(b)).catch(()=>{m._u=null;return m.file}));
};
})();

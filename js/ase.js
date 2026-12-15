(function(){
let done=false;
window.aseInit=function(){
 if(done)return;done=true;
 const box=document.getElementById('asebox');
 box.innerHTML='<iframe class="aseframe" src="ase/vdgs.html" title="Bản đồ VDGS và mô hình 3D" loading="eager" allow="fullscreen"></iframe><p class="hint">Cần kết nối mạng để tải thư viện 3D. Gõ vị trí như VDGS 12, 2-2 hoặc một đoạn số S/N vào ô tìm kiếm.</p>';
};
})();

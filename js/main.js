/* BekalKu web v3: mode presentasi 2 HP */
(function(){
'use strict';
const {S,rp,$,Snd}=BK;
const pa=new BK.Phone($('#phone-anak'),'anak'),pi=new BK.Phone($('#phone-ibu'),'ibu');
pa.A=BK.A_anak;pi.A=BK.A_ibu;BK.phones.anak=pa;BK.phones.ibu=pi;
function boot(){pa.stack=[];pi.stack=[];pa.cur=pi.cur=null;pa.closeSheet();pi.closeSheet();pa.go('home',{});pi.go('home',{})}
boot();
BK.bus.on('state',()=>{pa.refresh();pi.refresh()});
BK.bus.on('reset',()=>{pa.clearPushes();pi.clearPushes();boot();document.querySelectorAll('.rolebar i').forEach(i=>i.classList.remove('show'))});
BK.bus.on('unlock:done',()=>{if(S.unlockReq){pa.toast(S.unlockReq.status==='approved'?'Ibu menyetujui izin buka kunci':'Ibu meminta celengan tetap dikunci');pa.refresh()}});
BK.bus.on('reward:approve',()=>{BK.Snd.lvl();BK.burstAt(pa.root,70,true);pa.toast('Ibu menyetujui hadiahmu!');pa.refresh()});

/* skala HP di desktop */
function fit(){const s=Math.min(1,(innerHeight-124)/812);document.documentElement.style.setProperty('--s',s>0?s:1)}
addEventListener('resize',fit);fit();

/* mode satu HP di layar kecil */
let role='anak';
function setRole(r){
 role=r;
 document.querySelectorAll('.dev').forEach(d=>d.classList.toggle('show',d.dataset.dev===r));
 document.querySelectorAll('.rolebar button').forEach(b=>{const on=b.dataset.r===r;b.classList.toggle('on',on);if(on)b.querySelector('i').classList.remove('show')});
}
setRole('anak');
document.querySelectorAll('.rolebar button').forEach(b=>b.addEventListener('click',()=>{Snd.init();Snd.tap();setRole(b.dataset.r)}));

/* tombol atas */
$('#start').addEventListener('click',()=>{
 Snd.init();Snd.ok();$('#splash').classList.add('out');
 BK.burst(innerWidth/2,innerHeight/2,65,true);
 setTimeout(()=>$('#splash').remove(),550);
});
const sheet=$('#sheet'),sb=$('#sheetBody');
const open=h=>{sb.innerHTML=h;sheet.hidden=false};
$('#sheetX').onclick=()=>sheet.hidden=true;
sheet.addEventListener('click',e=>{if(e.target===sheet)sheet.hidden=true});
$('#bSound').onclick=function(){Snd.init();Snd.on=!Snd.on;this.textContent=Snd.on?'🔊':'🔇';if(Snd.on)Snd.tap()};
$('#bReset').onclick=()=>{Snd.tap();BK.reset()};

const prinsip=()=>open(`<h3>3 Prinsip Desain (Tubes 6b)</h3><p class="sub">Setiap prinsip lahir dari insight riset dan diperkuat revisi v3.</p>
 <div class="pr"><b class="n">P1 · Senyap</b><br>Pemantauan pasif berbasis ambang batas: orang tua hanya diberi tahu saat pengeluaran menyentuh batas yang disepakati.<small>Insight: anak ingin otonomi, orang tua ingin tenang tanpa mengawasi terus-menerus.</small><small>Di prototype: indikator "Rino jajan N kali, kamu dikabari M kali", pengingat 80%, rekap kategori, dan antrean notifikasi prioritas (maks. 1 banner).</small></div>
 <div class="pr"><b class="n">P2 · Susut</b><br>Umpan balik visual yang nyata: koin di toples menyusut setiap saldo berkurang, menggantikan sensasi uang tunai.<small>Insight: uang non-tunai kurang terasa, anak jadi impulsif.</small><small>Di prototype: toples koin bertema (Klasik, Hutan, Galaksi, Permen), Celengan Terkunci, misi hemat, XP &amp; Leaderboard tanpa nominal Rupiah.</small></div>
 <div class="pr"><b class="n">P3 · Satu ketukan</b><br>Persetujuan kilat darurat: satu ketukan di anak, langsung masuk ke HP orang tua dengan pengaman anti-abuse.<small>Insight: saldo kurang di kasir memicu panik, tetapi SOS tidak boleh jadi kebiasaan.</small><small>Di prototype: tombol SOS + kuota mingguan (2×), peringatan streak Minggu Mandiri, nudge Ibu, timer 15 detik, dan dana darurat mandiri.</small></div>`);
$('#bPrinsip').onclick=prinsip;
document.querySelectorAll('#pchips button').forEach(b=>b.onclick=prinsip);

$('#bSkenario').onclick=()=>open(`<h3>Skenario demo v3</h3><p class="sub">Urutan cepat untuk presentasi. Tekan Reset sebelum mulai.</p>
 <ol class="steps">
  <li><b>Misi &amp; Peringkat (Tanpa Rupiah).</b> Anak: buka tab <b>Misi</b> → lihat XP awal 320 (Lv.2) → buka sub-tab <b>Peringkat</b> (Rino #3, tanpa nominal uang saku).</li>
  <li><b>Celengan Terkunci &amp; XP Naik.</b> Anak: buka <b>Celengan</b> → ketuk <b>Cairkan Tabungan</b> (terblokir gembok!) → tambah Rp10.000 → klaim misi (+50 XP &amp; +25 XP) → lihat peringkat Rino naik real-time!</li>
  <li><b>P2 + P1 (Ambang 80%).</b> Reset awal → Anak: Bayar → <b>Toko alat tulis</b> (Rp18.000) → koin susut, sisa Rp10.000 → Ibu dapat 1 notifikasi rekap 80%.</li>
  <li><b>P3 Anti-Abuse SOS.</b> Anak: Bayar → <b>Kantin sekolah</b> (Rp12.000) → kurang Rp2.000 (lihat kuota 0/2 &amp; peringatan streak) → ketuk <b>SOS</b>. Notifikasi SOS Ibu mengganti banner 80% dengan rapi.</li>
  <li><b>Konsekuensi Streak.</b> Ibu ketuk <b>Setuju</b> → misi <b>Minggu Mandiri</b> otomatis gugur. Coba preset <b>Kuota SOS habis</b> atau <b>Dana darurat habis</b> untuk jalur pengaman.</li>
 </ol>
 <div class="grid2">
  <button class="btn sm green" data-sk="0">Reset awal</button>
  <button class="btn sm" data-sk="kecil">Sisa Rp10.000</button>
  <button class="btn sm" data-sk="soshabis">Kuota SOS habis</button>
  <button class="btn sm" data-sk="ddhabis">Dana darurat habis</button>
  <button class="btn sm orange span2" data-sk="game">Coba top-up game (diblokir)</button>
 </div>`);

sb.addEventListener('click',e=>{
 const b=e.target.closest('[data-sk]');if(!b)return;
 const k=b.dataset.sk;sheet.hidden=true;
 if(k==='0')BK.reset();
 else if(k==='game')pa.go('konfirmasi',{m:'Top-up game',d:'Diamond game',a:30000,c:'hiburan'});
 else BK.reset(k);
});

/* offline */
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
})();

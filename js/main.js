(function(){
'use strict';
const {S,rp,$,Snd}=BK;
const pa=new BK.Phone($('#phone-anak'),'anak'),pi=new BK.Phone($('#phone-ibu'),'ibu');
pa.A=BK.A_anak;pi.A=BK.A_ibu;BK.phones.anak=pa;BK.phones.ibu=pi;
function boot(){pa.stack=[];pi.stack=[];pa.cur=pi.cur=null;pa.go('home',{});pi.go('home',{})}
boot();
BK.bus.on('state',()=>{pa.refresh();pi.refresh()});
BK.bus.on('reset',()=>{pa.pushes.innerHTML='';pi.pushes.innerHTML='';boot();document.querySelectorAll('.rolebar i').forEach(i=>i.classList.remove('show'))});
/* skala HP di desktop */
function fit(){const s=Math.min(1,(innerHeight-130)/800);document.documentElement.style.setProperty('--s',s>0?s:1)}
addEventListener('resize',fit);fit();
/* mode satu HP di layar kecil */
const mq=matchMedia('(max-width:860px)');let role='anak';
function setRole(r){role=r;document.querySelectorAll('.dev').forEach(d=>d.classList.toggle('show',d.dataset.dev===r));
 document.querySelectorAll('.rolebar button').forEach(b=>{const on=b.dataset.r===r;b.classList.toggle('on',on);if(on)b.querySelector('i').classList.remove('show')})}
setRole('anak');
document.querySelectorAll('.rolebar button').forEach(b=>b.addEventListener('click',()=>{Snd.init();Snd.tap();setRole(b.dataset.r)}));
/* tombol atas */
$('#start').addEventListener('click',()=>{Snd.init();Snd.ok();$('#splash').classList.add('out');BK.burst(innerWidth/2,innerHeight/2,70,true);setTimeout(()=>$('#splash').remove(),600)});
const sheet=$('#sheet'),sb=$('#sheetBody');const open=h=>{sb.innerHTML=h;sheet.hidden=false};
$('#sheetX').onclick=()=>sheet.hidden=true;sheet.addEventListener('click',e=>{if(e.target===sheet)sheet.hidden=true});
$('#bSound').onclick=function(){Snd.init();Snd.on=!Snd.on;this.textContent=Snd.on?'🔊':'🔇';if(Snd.on)Snd.tap()};
$('#bReset').onclick=()=>{Snd.tap();BK.reset()};
const prinsip=()=>open(`<h3>3 Prinsip Desain (Tubes 6b)</h3><p class="sub">Format: "Produk kita harus..." Setiap prinsip lahir dari satu insight riset.</p>
 <div class="pr"><b class="n">P1 · Senyap</b><br>Pemantauan pasif berbasis ambang batas: orang tua hanya diberi tahu saat pengeluaran akumulatif menyentuh batas yang disepakati.<small>Insight: anak ingin otonomi, orang tua ingin tenang tanpa mengawasi.</small><small>Di prototype: penghitung "Rino jajan N kali, kamu dikabari M kali", pengingat di 80%, rekap kategori.</small></div>
 <div class="pr"><b class="n">P2 · Susut</b><br>Umpan balik visual yang nyata: koin di toples menyusut setiap saldo berkurang, menggantikan sensasi uang tunai.<small>Insight: uang non-tunai kurang terasa, anak jadi impulsif.</small><small>Di prototype: toples koin di beranda dan layar sukses, koin jatuh dengan suara.</small></div>
 <div class="pr"><b class="n">P3 · Satu ketukan</b><br>Persetujuan kilat darurat: satu ketukan di anak, langsung masuk ke HP orang tua secara real-time, melindungi harga diri anak.<small>Insight: saldo kurang di kasir memicu panik, malu, dan menyulitkan kasir.</small><small>Di prototype: tombol SOS besar, hitung mundur 15 detik, notifikasi ke HP Ibu, cadangan dana darurat.</small></div>`);
$('#bPrinsip').onclick=prinsip;
document.querySelectorAll('#pchips button').forEach(b=>b.onclick=prinsip);
$('#bSkenario').onclick=()=>open(`<h3>Skenario demo</h3><p class="sub">Urutan cepat untuk presentasi. Tekan Reset sebelum mulai.</p>
 <ol class="steps"><li><b>P2 + P1.</b> Anak: Bayar → Toko alat tulis → Bayar. Koin susut, jatah tinggal Rp10.000 dan menyentuh batas 80%.</li><li><b>P1.</b> Ibu: notifikasi rekap muncul hanya di batas. Buka rekap dan lihat "dikabari 1 kali".</li><li><b>P3.</b> Anak: Bayar → Kantin sekolah (Rp12.000) → kurang Rp2.000 → SOS. Ibu menjawab dari notifikasi.</li><li><b>Cadangan.</b> Ulangi SOS tanpa membalas 15 detik: dana darurat dipakai. Lalu pilih mulai "dana darurat habis" untuk jalur kurangi belanjaan.</li><li><b>Kontrol Ibu.</b> Ibu: Aturan → ubah jatah ke Rp75.000 dan pengingat 90%.</li></ol>
 <div class="grid2"><button class="btn sm" data-sk="0">Reset awal</button><button class="btn sm" data-sk="kecil">Mulai: sisa jatah Rp10.000</button><button class="btn sm" data-sk="ddhabis">Mulai: dana darurat habis</button><button class="btn sm" data-sk="game">Coba top-up game</button></div>`);
sb.addEventListener('click',e=>{const b=e.target.closest('[data-sk]');if(!b)return;const k=b.dataset.sk;sheet.hidden=true;if(k==='0')BK.reset();else if(k==='game'){pa.go('konfirmasi',{m:'Top-up game',d:'Diamond game',a:30000,c:'hiburan'})}else BK.reset(k)});
/* offline */
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
})();

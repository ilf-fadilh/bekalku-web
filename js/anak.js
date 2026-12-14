/* BekalKu web: layar anak (Rino) */
(function(){
'use strict';
const {S,rp,ic,mas,Snd,$}=BK;const A=BK.screens.anak;
const MER=[
 {m:'Kantin sekolah',d:'Makan siang',a:12000,c:'jajan',it:[['Nasi ayam',8000],['Es teh',4000]]},
 {m:'Toko alat tulis',d:'Buku dan pulpen',a:18000,c:'alat',it:[['Buku tulis',12000],['Pulpen',6000]]},
 {m:'Top-up game',d:'Diamond game',a:30000,c:'hiburan',it:[['Diamond',30000]]},
 {m:'Alfamart',d:'Belanja',a:36000,c:'jajan',it:[['Susu kotak',8000],['Roti',7000],['Snack',9000],['Air mineral',4000],['Es krim',8000]]}];
BK.MER=MER;
const back=()=>`<button class="back-btn" data-back aria-label="Kembali">${ic('back')}</button>`;
const catChip=c=>`<span class="cat ${c==='alat'?'alat':c}">${BK.CAT[c]||c}</span>`;
const kurangOf=p=>Math.max(0,p.a-BK.sisa());

/* ---- Beranda ---- */
A.home={tab:'home',bg:'bg-anak',live:true,html(){const z=BK.zona(),fr=BK.sisa()/S.jatah;
 return`<div class="hdr"><div><h2>Hai, Rino!</h2><p class="sub">Jatah minggu ini · ${BK.today()}</p></div><div class="ava"><img src="assets/mas/koin_happy.png" alt=""></div></div>
 <div class="jarbox">${BK.jar(fr,1-S.thr/100,'hjar')}<div class="info"><small>Sisa jatahmu</small><div class="big" id="hsisa">${rp(BK.sisa())}</div><small>dari ${rp(S.jatah)}</small><div class="mt"><span class="chip zona ${z.k}">${z.t}</span></div></div>${mas(z.m,92,'mini')}</div>
 <div class="row mt"><button class="btn green" data-go="bayar" data-p="{}">Bayar QRIS</button><button class="btn" data-go="celengan" data-p="{}">Celengan</button></div>
 <button class="card li mt" data-go="profil" data-p="{}" style="margin-top:16px"><span class="ic" style="background:var(--orangeL)">${ic('star')}</span><span class="t"><b>Tips hari ini</b><span>Beli yang perlu dulu, sisanya ditabung.</span></span><span class="ch">${ic('chev')}</span></button>`}};

/* ---- Bayar: pindai kode ---- */
A.bayar={tab:'bayar',bg:'bg-anak',html(){return`<h2>Bayar dengan QRIS</h2><p class="sub">Arahkan kamera ke kode di kasir.</p>
 <div class="scan" id="scn"><div class="fr"><i></i><i></i><i></i><i></i></div><div class="ray"></div><p>Mencari kode QRIS...</p></div>
 <h3 class="mt2" style="font-size:15px">Pilih kasir (simulasi pemindaian)</h3>
 <div class="kasir">${MER.map((x,i)=>`<button data-act="scan" data-p="${i}"><b>${x.m}</b><span>${x.d} · ${rp(x.a)}</span></button>`).join('')}</div>`}};
/* ---- Konfirmasi ---- */
A.konfirmasi={tab:null,bg:'bg-anak',html(p){const after=BK.sisa()-p.a;return`${back()}<div class="c">${mas('uang_explaining',110)}<p class="sub mt">Bayar ke</p><h2>${p.m}</h2><div class="big mt" style="font-size:44px">${rp(p.a)}</div><p class="sub">${p.d}</p></div>
 <div class="card mt2 lines"><div><span>Sisa jatahmu sekarang</span><b>${rp(BK.sisa())}</b></div><div><span>Tagihan</span><b>-${rp(p.a)}</b></div><div class="hl"><span>Sisa setelah bayar</span><b class="${after<0?'red':'gr'}">${after<0?'Kurang '+rp(-after):rp(after)}</b></div></div>
 <div class="bottom"><button class="btn green" data-act="doPay" data-p='${JSON.stringify(p)}'>Bayar sekarang</button></div>`}};
A.cek={tab:null,bg:'bg-anak',html(){return`<div class="c" style="margin-top:110px">${mas('uang_thinking',150)}<h2 class="mt">Memeriksa aturan...</h2><p class="sub">Sebentar ya, kami cek jatah dan aturan Ibu.</p><div class="spin"></div></div>`},
 mount(el,p){const t=setTimeout(()=>{const ph=this;
  if(p.c==='hiburan'&&S.blokirGame)return ph.go('tolak',p,{replace:true});
  if(p.a>BK.sisa())return ph.go('kurang',p,{replace:true});
  BK.finishPay(ph,p,null)},950);return()=>clearTimeout(t)}};
A.tolak={tab:null,bg:'bg-warn',html(p){return`<div class="c" style="margin-top:40px">${mas('celengan_worried',190)}<h2 class="mt">Belum bisa dibayar</h2><p class="sub" style="font-size:15px">Top-up game sedang diblokir oleh aturan keluarga. Kamu bisa bicara dengan Ibu kalau ingin membukanya.</p></div>
 <div class="bottom"><button class="btn orange" data-go="home" data-p="{}">Kembali ke beranda</button></div>`}};
BK.finishPay=function(ph,p,extra){const fb=BK.sisa()/S.jatah;const res=BK.pay(p.m,p.c,p.a,extra);
 ph.go('ok',{p,res,fb,extra},{replace:true})};
A.ok={tab:null,bg:'bg-ok',html(q){const p=q.p,fa=BK.sisa()/S.jatah,ex=q.extra;
 const note=q.res.hit?`<div class="note mt"><div class="ic">${ic('bell')}</div><div><b>Jatahmu tinggal ${rp(BK.sisa())}</b><span>Sudah menyentuh batas pengingat ${S.thr}%. Ibu mendapat rekap kategori.</span></div></div>`
  :`<div class="note g mt"><div class="ic" style="background:var(--green)">${ic('check')}</div><div><b>${S.thrNotified?'Ibu sudah dikabari tadi':'Aman, Ibu tidak diganggu'}</b><span>${S.thrNotified?'Jajan berikutnya tidak menambah notifikasi untuk Ibu.':'Jajan kecil tidak memicu notifikasi. Ibu baru dikabari saat jatah menyentuh '+S.thr+'%.'}</span></div></div>`;
 return`<div class="c" style="margin-top:6px">${mas(q.res.hit?'koin_proud':'koin_excited',120,'pop')}<h2 class="mt" style="font-size:26px">${rp(p.a)} terbayar</h2><p class="sub">${p.m}${ex?(ex.sos?` · tambahan SOS ${rp(ex.sos)}`:` · dana darurat ${rp(ex.darurat)}`):''}</p></div>
 <div class="jarbox mt" style="justify-content:center">${BK.jar(q.fb,1-S.thr/100,'okjar')}<div class="info"><small>Sisa jatahmu</small><div class="big" id="oksisa">${rp(BK.sisa())}</div><small>${ex?'jatah terpakai habis':'koin susut, jatah ikut berkurang'}</small></div></div>${note}
 <div class="bottom"><button class="btn green" data-go="riwayat" data-p="{}">Lihat ke mana perginya</button><button class="btn" data-go="home" data-p="{}">Oke</button></div>`},
 mount(el,q){Snd.ok();BK.vib([30,40,30]);BK.flashP(2);BK.burst(innerWidth/2,innerHeight/3,60,true);
  const jar=$('#okjar',el),ld=$('#oksisa',el),fa=BK.sisa()/S.jatah;ld.textContent=rp(q.fb*S.jatah);
  const t=setTimeout(()=>{BK.shrinkJar(jar,fa,1100);BK.countUp(ld,Math.round(q.fb*S.jatah),BK.sisa(),1100)},700);return()=>clearTimeout(t)}};

/* ---- Saldo kurang & SOS ---- */
A.kurang={tab:null,bg:'bg-sos',html(p){const k=kurangOf(p),canSos=S.sosLimit>0&&BK.sosLeft()>=k,canDD=S.darurat>=k;
 return`${back()}<div class="c">${mas('celengan_worried',150)}<h2 class="mt" style="font-size:25px">Jatahmu kurang ${rp(k)}</h2></div>
 <div class="card mt lines"><div><span>Tagihan</span><b>${rp(p.a)}</b></div><div><span>Sisa jatahmu</span><b>${rp(BK.sisa())}</b></div><div class="hl"><span>Kurang</span><b class="red">${rp(k)}</b></div></div>
 <p class="sub c mt">${canSos?'Kamu tidak perlu menahan antrean. Satu ketukan, Ibu langsung diberi tahu.':(S.sosLimit<=0?'Ibu sedang mematikan SOS.':'Kurangnya melebihi batas SOS minggu ini ('+rp(BK.sosLeft())+' tersisa).')}</p>
 <div class="bottom">${canSos?`<button class="btn sos" id="sosBtn" data-act="sos" data-p='${JSON.stringify(p)}'>SOS: minta bantuan</button>`:(canDD?`<button class="btn orange" data-act="toDD" data-p='${JSON.stringify(p)}'>Pakai dana darurat</button>`:'')}
 <button class="btn" data-go="kurangi" data-p='${JSON.stringify(p)}'>Kurangi belanjaan</button><button class="btn sm" data-go="home" data-p="{}" style="box-shadow:none;border-width:2px">Batalkan belanja</button></div>`},
 mount(){BK.flashP(3)}};
A.tunggu={tab:null,bg:'bg-anak',html(p){return`<div class="c" style="margin-top:8px">${mas('celengan_help',150,'shake')}<h2 class="mt">Menunggu Ibu</h2><div class="big" id="cd" style="color:var(--orange);font-size:44px">0:15</div></div>
 <div class="bar mt" style="height:14px"><i id="cdb" class="w" style="width:100%;transition:none"></i></div>
 <p class="sub c mt">Jika Ibu belum membalas dalam 15 detik, kamu bisa ambil dari dana darurat.</p>
 <h3 style="font-size:15px;margin-top:22px">Alasan <span class="sub" style="display:inline">(boleh dilewati)</span></h3>
 <div class="sg">${['Makan siang','Alat sekolah','Lainnya'].map(r=>`<button class="chip" data-act="reason" data-p='"${r}"'>${r}</button>`).join('')}</div>
 <div class="simul"><button data-act="simNo">Pintasan: Ibu tolak</button><button data-act="simYes">Pintasan: Ibu setuju</button></div><p class="sim-t">Pintasan hanya untuk presentasi di satu perangkat.</p>`},
 mount(el,p){const ph=this;let alive=1;const q=BK.sos;const cd=$('#cd',el),b=$('#cdb',el);
  const iv=setInterval(()=>{if(!BK.sos||BK.sos.status!=='wait')return;const left=Math.max(0,q.dur-(Date.now()-q.t0));cd.textContent='0:'+String(Math.ceil(left/1000)).padStart(2,'0');b.style.width=(left/q.dur*100)+'%'},100);
  const h=()=>{if(!alive||ph.cur.name!=='tunggu')return;const s=BK.sos.status;
   if(s==='approved'){BK.finishPay(ph,p,{sos:kurangOf(p)})}
   else if(s==='rejected')ph.go('ditolak',p,{replace:true});
   else if(s==='timeout')ph.go('habis',p,{replace:true})};
  BK.bus.on('sos:done',h);return()=>{alive=0;clearInterval(iv)}}};
const toDD=(ph,p)=>S.darurat>=kurangOf(p)?ph.go('darurat',p):ph.go('ddhabis',p);
A.habis={tab:null,bg:'bg-warn',html(p){const k=kurangOf(p);return`<div class="c" style="margin-top:20px">${mas('celengan_sad',170)}<h2 class="mt">Ibu belum membalas</h2><p class="sub" style="font-size:15px">Tenang, kamu tetap bisa membayar. Kekurangan ${rp(k)} bisa diambil dari dana daruratmu.</p></div>
 <div class="bottom"><button class="btn orange" data-act="toDD" data-p='${JSON.stringify(p)}'>Lanjut</button><button class="btn" data-go="kurangi" data-p='${JSON.stringify(p)}'>Kurangi belanjaan</button></div>`},mount(){Snd.warn()}};
A.ditolak={tab:null,bg:'bg-warn',html(p){const k=kurangOf(p);return`<div class="c" style="margin-top:20px">${mas('celengan_sad',170)}<h2 class="mt">Ibu belum bisa menyetujui</h2><p class="sub" style="font-size:15px">Tidak apa-apa. Kekurangan ${rp(k)} bisa diambil dari dana darurat, atau kurangi belanjaannya.</p></div>
 <div class="bottom"><button class="btn orange" data-act="toDD" data-p='${JSON.stringify(p)}'>Lanjut</button><button class="btn" data-go="kurangi" data-p='${JSON.stringify(p)}'>Kurangi belanjaan</button></div>`},mount(){Snd.no()}};
A.darurat={tab:null,bg:'bg-warn',html(p){const k=kurangOf(p);return`${back()}<div class="c">${mas('koin_happy',120)}<h2 class="mt">Pakai dana darurat</h2></div>
 <div class="card mt lines"><div><span>Kurang di kasir</span><b>${rp(k)}</b></div><div><span>Dana darurat</span><b>${rp(S.darurat)}</b></div><div class="hl"><span>Sisa setelah diambil</span><b class="gr">${rp(S.darurat-k)}</b></div></div>
 <p class="sub c mt">Dana darurat ditabung dari jatahmu sendiri, bukan tambahan dari Ibu.</p>
 <div class="bottom"><button class="btn green" data-act="payDD" data-p='${JSON.stringify(p)}'>Bayar pakai dana darurat</button></div>`}};
A.ddhabis={tab:null,bg:'bg-warn',html(p){return`<div class="c" style="margin-top:20px">${mas('celengan_sad',170)}<h2 class="mt">Dana daruratmu sudah habis</h2><p class="sub" style="font-size:15px">Jadi kekurangannya belum bisa ditutup. Kurangi belanjaan supaya pas dengan sisa jatahmu ${rp(BK.sisa())}.</p></div>
 <div class="bottom"><button class="btn orange" data-go="kurangi" data-p='${JSON.stringify(p)}'>Kurangi belanjaan</button><button class="btn" data-go="home" data-p="{}">Batalkan belanja</button></div>`},mount(){Snd.warn()}};
A.kurangi={tab:null,bg:'bg-anak',html(p){return`${back()}<h2>Kurangi belanjaan</h2><p class="sub">Pilih barang yang mau dikembalikan supaya total muat di sisa jatahmu ${rp(BK.sisa())}.</p>
 <div class="card items mt"><div class="list" id="its"></div></div><div class="card lines mt" id="sm"></div><div class="bottom"><button class="btn green" id="pb" data-act="payRed">Bayar</button></div>`},
 mount(el,p){const m=MER.find(x=>x.m===p.m)||{it:[[p.d,p.a]]};const off=new Set();const L=$('#its',el),sm=$('#sm',el),pb=$('#pb',el);
  const draw=()=>{const tot=m.it.reduce((s,x,i)=>s+(off.has(i)?0:x[1]),0),ok=tot<=BK.sisa()&&tot>0;
   L.innerHTML=m.it.map((x,i)=>`<div class="li ${off.has(i)?'off':''}" data-i="${i}"><span class="t"><b>${x[0]}</b></span><span class="am">${rp(x[1])}</span><button class="rm">${off.has(i)?'+':'×'}</button></div>`).join('');
   sm.innerHTML=`<div><span>Total belanja</span><b>${rp(tot)}</b></div><div><span>Sisa jatahmu</span><b>${rp(BK.sisa())}</b></div><div class="hl"><span>${ok?'Pas':'Masih kurang'}</span><b class="${ok?'gr':'red'}">${ok?'Muat':rp(Math.max(0,tot-BK.sisa()))}</b></div>`;
   pb.disabled=!ok;pb.textContent=ok?'Bayar '+rp(tot):'Bayar';pb._tot=tot};
  L.addEventListener('click',e=>{const li=e.target.closest('.li');if(!li)return;const i=+li.dataset.i;off.has(i)?off.delete(i):off.add(i);Snd.pop();draw()});draw();
  this._red={m:p.m,c:p.c,d:p.d};this._pb=pb}};

BK.A_anak={
 scan(i){Snd.scan();BK.vib(30);const x=MER[i],s=$('#scn',this.root);s.classList.add('ok');setTimeout(()=>this.go('konfirmasi',{m:x.m,d:x.d,a:x.a,c:x.c}),420)},
 doPay(p){this.go('cek',p,{replace:true})},
 sos(p){const k=kurangOf(p);BK.vib([60,40,60]);BK.startSos(k,p.m,p.c);this.go('tunggu',p,{replace:true})},
 reason(r,t){BK.sos&&(BK.sos.reason=r);this.root.querySelectorAll('.sg .chip').forEach(c=>c.classList.toggle('on',c===t));BK.bus.emit('sos:reason')},
 simYes(){BK.resolveSos(true)},simNo(){BK.resolveSos(false)},
 toDD(p){toDD(this,p)},
 payDD(p){const k=kurangOf(p);BK.finishPay(this,p,{darurat:k})},
 payRed(){const r=this._red,tot=this._pb._tot;BK.finishPay(this,{m:r.m,c:r.c,d:r.d,a:tot},null)}};

/* ---- Celengan ---- */
A.celengan={tab:'celengan',bg:'bg-anak',live:true,html(){const pc=Math.min(100,Math.round(S.celengan/S.goal*100));return`<div class="hdr"><h2>Celengan</h2></div>
 <div class="card c">${mas('celengan_excited',130)}<h3 class="mt">${S.goalName}</h3><div class="big" style="font-size:30px">${rp(S.celengan)}</div><p class="sub">dari ${rp(S.goal)} · ${pc}%</p><div class="bar mt"><i style="width:${pc}%"></i></div></div>
 <button class="btn green mt" data-go="tambah" data-p="{}">Tambah dari sisa jatah</button>
 <div class="note b mt2"><div class="ic" style="background:var(--lilac)">${ic('shield')}</div><div><b>Dana darurat ${rp(S.darurat)}</b><span>Dipakai otomatis kalau jatah kurang dan Ibu belum membalas SOS.</span></div></div>`}};
A.tambah={tab:null,bg:'bg-anak',html(){return`${back()}<h2>Tambah ke celengan</h2><p class="sub">Sisa jatahmu ${rp(BK.sisa())}. Pilih berapa yang mau diamankan.</p>
 <div class="choice">${[5000,10000,15000].map(a=>`<button class="opt ${BK.sisa()<a?'':''}" ${BK.sisa()<a?'disabled style="opacity:.4"':''} data-act="nabung" data-p="${a}"><b>${rp(a)}</b><span>Sisa jatah jadi ${rp(Math.max(0,BK.sisa()-a))}</span></button>`).join('')}</div>`}};
A.celenganOk={tab:null,bg:'bg-ok',html(p){return`<div class="c" style="margin-top:50px">${mas('celengan_excited',180,'pop')}<h2 class="mt">${rp(p.a)} masuk celengan!</h2><p class="sub" style="font-size:15px">${S.goalName}: ${rp(S.celengan)} dari ${rp(S.goal)}</p><div class="bar mt" style="margin:18px 30px 0"><i style="width:${Math.round(S.celengan/S.goal*100)}%"></i></div></div>
 <div class="bottom"><button class="btn green" data-go="celengan" data-p="{}">Oke</button></div>`},mount(){Snd.ok();BK.burst(innerWidth/2,innerHeight/3,50,true)}};
Object.assign(BK.A_anak,{nabung(a){S.moved+=a;S.celengan+=a;BK.commit();this.go('celenganOk',{a},{replace:true})}});

/* ---- Riwayat & Profil ---- */
A.riwayat={tab:'riwayat',bg:'bg-anak',live:true,html(){const tot=S.tx.reduce((s,x)=>s+x.a,0);return`<div class="hdr"><div><h2>Riwayat</h2><p class="sub">Minggu ini terpakai ${rp(tot)}</p></div></div>
 <div class="card"><div class="list">${S.tx.map(x=>`<div class="li"><span class="ic">${ic('coin')}</span><span class="t"><b>${x.m}</b><span>${x.d} ${catChip(x.c)}${x.x?(x.x.sos?' · SOS':' · dana darurat'):''}</span></span><span class="am">-${rp(x.a)}</span></div>`).join('')}</div></div>`}};
A.profil={tab:'profil',bg:'bg-anak',html(){return`<div class="c">${mas('uang_explaining',130)}<h2 class="mt">Rino</h2><p class="sub">Kode keluarga BKL-6OK2</p></div>
 <div class="card mt"><h3>Tips hari ini</h3><div class="list mt">${[['Beli yang perlu dulu','Sisanya bisa ditabung ke celengan.'],['Cek sisa jatah sebelum jajan','Lihat tinggi koin di toples, makin rendah makin tipis.'],['Kurang di kasir? Tenang','Ketuk SOS, Ibu langsung diberi tahu. Tidak perlu panik.']].map(t=>`<div class="li"><span class="ic">${ic('book')}</span><span class="t"><b>${t[0]}</b><span>${t[1]}</span></span></div>`).join('')}</div></div>
 <div class="note b mt"><div class="ic" style="background:var(--lilac)">${ic('shield')}</div><div><b>BekalKu tidak menyimpan uang</b><span>Semua pembayaran memakai dompet digital Ibu. BekalKu hanya mengatur jatah.</span></div></div>`}};
})();

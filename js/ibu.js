/* BekalKu web: layar Ibu (orang tua) */
(function(){
'use strict';
const {S,rp,ic,mas,Snd,$}=BK;const I=BK.screens.ibu;
const back=()=>`<button class="back-btn" data-back aria-label="Kembali">${ic('back')}</button>`;
const COL={jajan:'#FF983A',alat:'#39D98A',hiburan:'#FF9FB8',lain:'#4B7BF5'};
const sums=()=>{const o={};S.tx.forEach(x=>o[x.c]=(o[x.c]||0)+x.a);return Object.entries(o).sort((a,b)=>b[1]-a[1])};
const pend=()=>BK.sos&&BK.sos.status==='wait'?1:0;

I.home={tab:'home',bg:'bg-ibu',live:true,html(){const z=BK.zona(),pc=Math.round(BK.pct()*100);
 return`<div class="hdr"><div><h2>Halo, Ibu</h2><p class="sub">${BK.dateStr()}</p></div><button class="ava" data-go="permintaan" data-p="{}">${ic('bell')}${pend()?'<span class="bd">1</span>':''}</button></div>
 <div class="card"><div style="display:flex;align-items:center;gap:12px"><div class="ava" style="width:46px;height:46px;background:var(--yellow);font:700 18px var(--d)">R</div><div style="flex:1"><b style="font:700 17px var(--d)">Rino, 11 tahun</b><p class="sub" style="margin:0">Jatah ${rp(S.jatah)} per minggu</p></div><span class="chip zona ${z.k}">${z.s}</span></div>
 <div class="mt" style="display:flex;justify-content:space-between;font-size:13px;color:var(--grey)"><span>Terpakai minggu ini</span><b style="color:var(--ink);font-family:var(--d)">${pc}%</b></div>
 <div class="bar" style="margin-top:6px"><i class="${z.k}" style="width:${Math.min(100,pc)}%"></i><u style="left:${S.thr}%"></u></div>
 <p class="sub mt">Pengingat untukmu baru menyala di ${S.thr}%. Sampai saat itu tidak ada notifikasi.</p></div>
 <div class="stat mt"><div><b>${S.tx.length}</b><span>kali Rino jajan</span></div><div><b style="color:var(--greenD)">${S.notifs}</b><span>kali kamu dikabari</span></div></div>
 <button class="btn green mt" data-go="tambahJ" data-p="{}">+ Tambah jatah minggu ini</button>
 <div class="card mt" style="padding:6px 14px"><div class="list">
  <button class="li" data-go="permintaan" data-p="{}"><span class="ic">${ic('inbox')}</span><span class="t"><b>Permintaan menunggu</b><span>${pend()?'1 permintaan SOS perlu dijawab':'Tidak ada yang perlu dijawab'}</span></span><span class="ch">${ic('chev')}</span></button>
  <button class="li" data-go="dompet" data-p="{}"><span class="ic">${ic('wallet')}</span><span class="t"><b>Dompet digital</b><span>DANA milik Ibu, terhubung</span></span><span class="ch">${ic('chev')}</span></button></div></div>`}};
I.dompet={tab:null,bg:'bg-ibu',html(){return`${back()}<div class="c">${mas('uang_explaining',130)}<h2 class="mt">Dompet digital Ibu</h2></div>
 <div class="card mt lines"><div><span>Terhubung</span><b>DANA · Ibu</b></div><div><span>Saldo yang disimpan BekalKu</span><b>Rp0</b></div></div>
 <div class="note b mt"><div class="ic" style="background:var(--lilac)">${ic('shield')}</div><div><b>BekalKu tidak menyimpan uang</b><span>Uang tetap di dompet digital Ibu. BekalKu hanya mengatur jatah dan persetujuan.</span></div></div>`}};
I.tambahJ={tab:null,bg:'bg-ibu',html(){return`${back()}<h2>Tambah jatah</h2><p class="sub">Jatah sekarang ${rp(S.jatah)} per minggu.</p>
 <div class="choice">${[10000,20000,50000].map(a=>`<button class="opt" data-act="tambah" data-p="${a}"><b>+${rp(a)}</b><span>jadi ${rp(S.jatah+a)}</span></button>`).join('')}</div>`}};

/* ---- Aturan ---- */
const row=(go,icn,t,v)=>`<button class="li" data-go="${go}" data-p="{}"><span class="ic">${ic(icn)}</span><span class="t"><b>${t}</b><span>${v}</span></span><span class="ch">${ic('chev')}</span></button>`;
I.aturan={tab:'aturan',bg:'bg-ibu',live:true,html(){return`<div class="hdr"><div><h2>Aturan</h2><p class="sub">Kesepakatan keluarga untuk Rino.</p></div></div>
 <div class="card" style="padding:6px 14px"><div class="list">
 ${row('cJatah','wallet','Jatah per minggu',rp(S.jatah))}${row('cAmbang','bell','Pengingat untuk Ibu','Saat jatah terpakai '+S.thr+'%')}
 ${row('cSos','shield','Batas SOS per minggu',S.sosLimit?rp(S.sosLimit):'Dimatikan')}${row('cDD','coin','Dana darurat mandiri',rp(S.daruratMax))}
 <div class="li"><span class="ic">${ic('star')}</span><span class="t"><b>Blokir top-up game</b><span>Pembayaran kategori hiburan ditolak</span></span><button class="sw ${S.blokirGame?'on':''}" data-act="game" aria-label="Blokir top-up game"></button></div></div></div>`}};
const CH={
 cJatah:{k:'jatah',t:'Jatah per minggu',s:'Batas total yang bisa dibayarkan Rino per minggu.',o:[[25000,'Rp25.000','Per minggu'],[50000,'Rp50.000','Per minggu'],[75000,'Rp75.000','Per minggu'],[100000,'Rp100.000','Per minggu']],msg:v=>`Jatah ${rp(v)} per minggu tersimpan. Rino langsung melihatnya.`},
 cAmbang:{k:'thr',t:'Pengingat untuk Ibu',s:'Ibu baru diberi tahu saat jatah Rino terpakai sebesar ini.',o:[[70,'70%','Lebih awal'],[80,'80%','Disarankan'],[90,'90%','Mepet jatah']],msg:v=>`Pengingat tersimpan. Ibu baru dikabari saat jatah terpakai ${v}%.`},
 cSos:{k:'sosLimit',t:'Batas SOS per minggu',s:'Batas total tambahan yang boleh Ibu setujui lewat SOS.',o:[[0,'Matikan SOS','Rino tidak bisa meminta'],[20000,'Rp20.000','Per minggu'],[40000,'Rp40.000','Per minggu']],msg:v=>v?`Batas SOS ${rp(v)} per minggu tersimpan.`:'SOS dimatikan.'},
 cDD:{k:'daruratMax',t:'Dana darurat mandiri',s:'Ditabung dari jatah Rino sendiri, dipakai saat SOS tidak dijawab.',o:[[0,'Tanpa dana darurat','Tidak ada cadangan'],[10000,'Rp10.000','Cadangan kecil'],[20000,'Rp20.000','Cadangan lebih besar']],msg:v=>`Dana darurat ${rp(v)} tersimpan.`}};
Object.keys(CH).forEach(n=>{const c=CH[n];I[n]={tab:null,bg:'bg-ibu',html(){const cur=S[c.k];return`${back()}<h2>${c.t}</h2><p class="sub">${c.s}</p>
 <div class="choice" id="ch">${c.o.map(o=>`<button class="opt ${o[0]===cur?'on':''}" data-act="pick" data-p='${JSON.stringify(o[0])}'><span class="rd"></span><b>${o[1]}</b><span>${o[2]}</span></button>`).join('')}</div>
 <div class="bottom"><button class="btn green" data-act="save" data-p='"${n}"'>Simpan</button></div>`},mount(){this._sel=S[c.k]}}});
I.tersimpan={tab:null,bg:'bg-ok',html(p){return`<div class="c" style="margin-top:60px">${mas('koin_proud',170,'pop')}<h2 class="mt">Tersimpan!</h2><p class="sub" style="font-size:15px;padding:0 10px">${p.m}</p></div>
 <div class="bottom"><button class="btn green" data-go="aturan" data-p="{}">Oke</button></div>`},mount(){Snd.ok();BK.burst(innerWidth*.72,innerHeight/3,60)}};

/* ---- Permintaan ---- */
I.permintaan={tab:'permintaan',bg:'bg-ibu',live:true,html(){const q=pend()?BK.sos:null;
 const hist=S.reqs.map(r=>`<div class="li"><span class="ic" style="background:${r.s==='approved'?'var(--greenL)':'var(--sosL)'}">${ic(r.s==='approved'?'check':'back')}</span><span class="t"><b>${r.m} · ${rp(r.a)}</b><span>${r.d} · ${r.s==='approved'?'Disetujui':r.s==='rejected'?'Ditolak':'Tidak sempat dibalas, Rino memakai dana darurat'}</span></span></div>`).join('');
 return`<div class="hdr"><div><h2>Permintaan</h2><p class="sub">Dari Rino</p></div></div>
 ${q?`<div class="card" style="border:3px solid var(--sos)"><div style="display:flex;gap:12px;align-items:center"><div class="ring" id="rg"><b><span id="rgn">15</span></b></div><div style="flex:1"><b style="font:700 17px var(--d)">SOS Checkout dari Rino</b><p class="sub" style="margin:2px 0 0">Kurang ${rp(q.amt)} di ${q.m}.${q.reason?' Alasan: '+q.reason+'.':''}</p></div></div>
 <div class="row mt"><button class="btn green" data-act="yes">Setuju</button><button class="btn" style="background:var(--sosL)" data-act="no">Tidak</button></div></div>`
 :`<div class="c" style="margin-top:20px">${mas('uang_sleepy',130)}<h3 class="mt">Tidak ada yang perlu dijawab</h3><p class="sub">Permintaan SOS dari Rino muncul di sini.</p></div>`}
 ${hist?`<h3 class="mt2" style="font-size:15px">Riwayat</h3><div class="card mt" style="padding:6px 14px"><div class="list">${hist}</div></div>`:''}`},
 mount(el){const q=BK.sos;if(!q||q.status!=='wait')return;const rg=$('#rg',el),n=$('#rgn',el);
  const iv=setInterval(()=>{if(q.status!=='wait')return;const l=Math.max(0,q.dur-(Date.now()-q.t0));rg.style.setProperty('--p',l/q.dur);n.textContent=Math.ceil(l/1000)},100);return()=>clearInterval(iv)}};

/* ---- Rekap & diskusi ---- */
I.rekap={tab:'rekap',bg:'bg-ibu',live:true,html(){
 if(!S.thrNotified)return`<div class="hdr"><div><h2>Rekap</h2><p class="sub">Muncul saat batas tercapai</p></div></div><div class="c" style="margin-top:30px">${mas('uang_sleepy',160)}<h3 class="mt">Belum ada yang perlu kamu lihat</h3><p class="sub" style="padding:0 14px">Rino masih di zona aman (${Math.round(BK.pct()*100)}%). Rekap per kategori muncul otomatis saat jatah terpakai ${S.thr}%. Selama itu kamu tidak diganggu.</p></div>`;
 const sm=sums(),tot=sm.reduce((a,b)=>a+b[1],0);let acc=0;const grad=sm.map(([c,v])=>{const a=acc/tot*100;acc+=v;return`${COL[c]} ${a}% ${acc/tot*100}%`}).join(',');
 return`<div class="hdr"><div><h2>Rekap minggu ini</h2><p class="sub">Rino memakai ${Math.round(BK.pct()*100)}% jatah</p></div></div>
 <div class="card"><div class="donut" style="background:conic-gradient(${grad})"><b>${rp(tot)}<br><small style="font-weight:400;font-size:10px">total jajan</small></b></div><div class="mt">${sm.map(([c,v])=>`<div class="lg"><span><i style="background:${COL[c]}"></i>${BK.CAT[c]}</span><b>${rp(v)} · ${Math.round(v/tot*100)}%</b></div>`).join('')}</div></div>
 <div class="note b mt"><div class="ic" style="background:var(--lilac)">${ic('user')}</div><div><b>Kategori terbesar: ${BK.CAT[sm[0][0]]}</b><span>Ajak Rino ngobrol santai, bukan menginterogasi.</span></div></div>
 <button class="btn orange mt" data-go="diskusi" data-p="{}">Ngobrol bareng Rino</button>`}};
I.diskusi={tab:null,bg:'bg-ibu',html(){return`${back()}<div class="c">${mas('uang_explaining',120)}<h2 class="mt">Ngobrol bareng Rino</h2></div>
 <div class="card mt"><div class="list">${['"Minggu ini kamu paling suka jajan apa?"','"Ada yang mau kamu tabung dulu bulan ini?"','"Mau kita naikkan atau pertahankan jatahnya?"'].map(t=>`<div class="li"><span class="ic">${ic('star')}</span><span class="t"><b style="font-weight:500">${t}</b></span></div>`).join('')}</div></div>
 <div class="bottom"><button class="btn green" data-go="home" data-p="{}">Selesai</button></div>`}};

BK.A_ibu={
 closeP(){},toRekap(){this.go('rekap',{})},
 tambah(a){S.jatah+=a;if(BK.pct()<S.thr/100)S.thrNotified=false;BK.commit();this.toast('Jatah jadi '+rp(S.jatah));Snd.ok();BK.burst(innerWidth*.72,innerHeight/2,40,true);this.go('home',{},{reset:true})},
 pick(v,t){this._sel=v;this.root.querySelectorAll('#ch .opt').forEach(o=>o.classList.toggle('on',o===t))},
 save(n){const c=CH[n],v=this._sel;S[c.k]=v;if(c.k==='thr'||c.k==='jatah')S.thrNotified=BK.pct()>=S.thr/100&&S.thrNotified;
  if(c.k==='daruratMax'){const used=S.tx.some(x=>x.x&&x.x.darurat);S.darurat=used?Math.min(S.darurat,v):v}
  BK.commit();this.go('tersimpan',{m:c.msg(v)},{replace:true})},
 game(){S.blokirGame=!S.blokirGame;BK.commit();this.toast(S.blokirGame?'Top-up game diblokir':'Top-up game dibuka')},
 yes(){BK.resolveSos(true)},no(){BK.resolveSos(false)},
 pushYes(){BK.resolveSos(true)},pushNo(){BK.resolveSos(false)}};

/* push SOS ke HP Ibu */
let sosPush=null,sosIv=0;
BK.bus.on('sos:new',()=>{const ibu=BK.phones.ibu,q=BK.sos;if(!ibu)return;Snd.sos();BK.vib([200,100,200,100,200]);ibu.flash();BK.alertOther('ibu');
 sosPush=ibu.push({cls:'sosp',h:`<div class="h"><i>B</i>BekalKu · sekarang</div><div class="m"><div><b class="t">SOS Checkout dari Rino!</b><p id="spb">Rino kekurangan ${rp(q.amt)} di ${q.m}.</p></div><div class="ring" id="spr"><b><span id="spn">15</span><small>detik</small></b></div></div><div class="a"><button class="btn sm" style="background:var(--sosL)" data-act="pushNo">Tidak</button><button class="btn sm green" data-act="pushYes">Setuju</button></div>`});
 clearInterval(sosIv);sosIv=setInterval(()=>{const l=Math.max(0,q.dur-(Date.now()-q.t0)),r=$('#spr',ibu.root),n=$('#spn',ibu.root);if(r){r.style.setProperty('--p',l/q.dur);n.textContent=Math.ceil(l/1000)}},100);
 ibu.refresh();ibu.drawTabs(ibu.cur&&BK.screens.ibu[ibu.cur.name].tab||'home')});
BK.bus.on('sos:reason',()=>{const b=$('#spb',BK.phones.ibu.root);if(b&&BK.sos)b.textContent=`Rino kekurangan ${rp(BK.sos.amt)} di ${BK.sos.m}. Alasan: ${BK.sos.reason}.`;BK.phones.ibu.refresh()});
BK.bus.on('sos:done',()=>{const ibu=BK.phones.ibu;clearInterval(sosIv);if(sosPush){sosPush.dismiss();sosPush=null}
 const s=BK.sos.status;ibu.toast(s==='approved'?'Jawaban terkirim: Setuju':s==='rejected'?'Jawaban terkirim: Tidak':'Waktu habis, Rino memakai dana darurat');
 if(s!=='timeout')Snd.ok();document.querySelectorAll('.rolebar i').forEach(i=>i.classList.remove('show'));ibu.refresh();
 if(ibu.cur&&BK.screens.ibu[ibu.cur.name].tab)ibu.drawTabs(BK.screens.ibu[ibu.cur.name].tab)});
})();

/* BekalKu web v3: layar Ibu (orang tua) — Anti-Abuse SOS, Reward Keluarga, Izin Gembok Celengan */
(function(){
'use strict';
const {S,rp,ic,mas,Snd,$}=BK;
const I=BK.screens.ibu;
const back=()=>`<button class="back-btn" data-back aria-label="Kembali">${ic('back')}</button>`;
const COL={jajan:'#FF9636',alat:'#34D38B',hiburan:'#FF82B8',lain:'#4DA3FF'};
const sums=()=>{const o={};S.tx.forEach(x=>o[x.c]=(o[x.c]||0)+x.a);return Object.entries(o).sort((a,b)=>b[1]-a[1])};
const pendCount=()=>
 (BK.sos&&BK.sos.status==='wait'?1:0)+
 (S.unlockReq&&S.unlockReq.status==='wait'?1:0)+
 (S.familyReward.sentToIbu&&!S.familyReward.approvedByIbu?1:0);

function sosNudgeHTML(){
 const next=S.sosCount+1;
 if(next>=S.sosMaxCount){
  return`<div class="nudge-amber">${ic('alert')}<span>Perhatian: menyetujui ini akan menghabiskan kuota SOS &amp; memutus streak Minggu Mandiri Rino.</span></div>`;
 }
 if(S.sosCount===0){
  return`<div class="nudge-amber">${ic('alert')}<span>Info: menyetujui ini akan memutus misi Minggu Mandiri Rino minggu ini.</span></div>`;
 }
 return'';
}

/* ---- Beranda Ibu ---- */
I.home={tab:'home',bg:'bg-ibu',live:true,html(){
 const z=BK.zona(),pc=Math.round(BK.pct()*100),lv=BK.levelInfo(S.xp);
 const rw=S.familyReward,rwPct=Math.min(100,Math.round(S.xp/rw.targetXp*100));
 const pd=pendCount();
 return`<div class="hdr">
   <div><h2>Halo, Ibu</h2><p class="sub">${BK.dateStr()}</p></div>
   <button class="ava" data-go="permintaan" data-p="{}" aria-label="Permintaan">${ic('bell')}${pd?`<span class="bd">${pd}</span>`:''}</button>
  </div>
  <div class="card">
   <div style="display:flex;align-items:center;gap:12px">
    <div class="ava" style="width:44px;height:44px;background:var(--yellow);font:700 17px var(--d);color:var(--ink)">R</div>
    <div style="flex:1;min-width:0">
     <b style="font:700 16px var(--d);display:block">Rino, 11 tahun</b>
     <p class="sub tnum" style="margin:0">Jatah ${rp(S.jatah)} per minggu</p>
    </div>
    <span class="zona-ind ${z.k}">${z.s}</span>
   </div>
   <div class="mt" style="display:flex;justify-content:space-between;font-size:12.5px;color:var(--grey)">
    <span>Terpakai minggu ini</span><b class="tnum" style="color:var(--ink);font-family:var(--d)">${pc}%</b>
   </div>
   <div class="bar mt-xs"><i class="${z.k}" style="width:${Math.min(100,pc)}%"></i><u style="left:${S.thr}%"></u></div>
   <p class="sub mt-xs" style="font-size:12px">Notifikasi hanya muncul saat terpakai ${S.thr}%.</p>
   <div class="meta-row">
    <span>Lv.${lv.lv} · ${S.xp} XP</span>
    <span style="color:#C25600">${ic('flame')}${S.streak} hr</span>
    <span class="${S.sosCount>=S.sosMaxCount?'sos-full':''}">SOS ${S.sosCount}/${S.sosMaxCount}</span>
   </div>
  </div>
  <div class="stat mt">
   <div><b>${S.tx.length}</b><span>kali Rino jajan</span></div>
   <div><b style="color:var(--green-lip)">${S.notifs}</b><span>kali kamu dikabari</span></div>
  </div>
  <button class="btn green mt" data-go="tambahJ" data-p="{}">${ic('plus')}Tambah jatah minggu ini</button>
  <div class="card tight mt">
   <div class="list">
    <button class="li" data-go="permintaan" data-p="{}">
     <span class="ic" style="background:${pd?'var(--sos-l)':'var(--lilac-l)'};color:${pd?'var(--sos-ink)':'var(--purple-lip)'}">${ic('inbox')}</span>
     <span class="t"><b>Permintaan menunggu</b><span>${pd?`${pd} permintaan perlu ditinjau`:'Tidak ada yang perlu dijawab'}</span></span>
     <span class="ch">${ic('chev')}</span>
    </button>
    <button class="li" data-go="cReward" data-p="{}">
     <span class="ic" style="background:var(--yellow-l);color:#A87200">${ic('gift')}</span>
     <span class="t"><b>Hadiah target XP Rino</b><span>${rw.title} · ${S.xp}/${rw.targetXp} XP</span>
      <div class="xp-bar gold mt-xs" style="height:5px"><i style="width:${rwPct}%"></i></div>
     </span>
     <span class="ch">${ic('chev')}</span>
    </button>
    <button class="li" data-go="dompet" data-p="{}">
     <span class="ic">${ic('wallet')}</span>
     <span class="t"><b>Dompet digital</b><span>DANA milik Ibu, terhubung</span></span>
     <span class="ch">${ic('chev')}</span>
    </button>
   </div>
  </div>`;
}};

I.dompet={tab:null,bg:'bg-ibu',html(){return`${back()}<div class="c">${mas('uang_explaining',120)}<h2 class="mt-xs">Dompet digital Ibu</h2></div>
 <div class="card mt lines"><div><span>Terhubung</span><b>DANA · Ibu</b></div><div><span>Saldo yang disimpan BekalKu</span><b class="tnum">Rp0</b></div></div>
 <div class="note b mt"><div class="ic">${ic('shield')}</div><div><b>BekalKu tidak menyimpan uang</b><span>Uang tetap di dompet digital Ibu. BekalKu hanya mengatur jatah dan persetujuan.</span></div></div>`}};

I.tambahJ={tab:null,bg:'bg-ibu',html(){return`${back()}<h2>Tambah jatah</h2><p class="sub">Jatah sekarang <b class="tnum">${rp(S.jatah)}</b> per minggu.</p>
 <div class="choice">${[10000,20000,50000].map(a=>`<button class="opt" data-act="tambah" data-p="${a}"><b class="tnum">+${rp(a)}</b><span class="tnum">jadi ${rp(S.jatah+a)}</span></button>`).join('')}</div>`}};

/* ---- Aturan Ibu ---- */
const row=(go,icn,t,v,bg,col)=>`<button class="li" data-go="${go}" data-p="{}"><span class="ic" style="${bg?`background:${bg};`:''}${col?`color:${col};`:''}">${ic(icn)}</span><span class="t"><b>${t}</b><span>${v}</span></span><span class="ch">${ic('chev')}</span></button>`;
I.aturan={tab:'aturan',bg:'bg-ibu',live:true,html(){return`<div class="hdr"><div><h2>Aturan</h2><p class="sub">Kesepakatan keluarga untuk Rino.</p></div></div>
 <div class="card tight"><div class="list">
  ${row('cJatah','wallet','Jatah per minggu',rp(S.jatah))}
  ${row('cAmbang','bell','Pengingat untuk Ibu','Saat jatah terpakai '+S.thr+'%')}
  ${row('cSos','shield','Batas nominal SOS',S.sosLimit?rp(S.sosLimit)+' / minggu':'Dimatikan')}
  ${row('cSosFreq','alert','Kuota frekuensi SOS',`Maks. ${S.sosMaxCount}× / minggu (${S.sosCount}/${S.sosMaxCount} terpakai)`,'var(--amber-bg)','#B86900')}
  ${row('cDD','coin','Dana darurat mandiri',rp(S.daruratMax))}
  ${row('cReward','gift','Hadiah target XP Rino',`${S.familyReward.title} · ${S.familyReward.targetXp} XP`,'var(--yellow-l)','#A87200')}
  <div class="li"><span class="ic">${ic('star')}</span><span class="t"><b>Blokir top-up game</b><span>Pembayaran kategori hiburan ditolak</span></span><button class="sw ${S.blokirGame?'on':''}" data-act="game" aria-label="Blokir top-up game"></button></div>
 </div></div>
 ${BK.settingsHTML?BK.settingsHTML():''}`}};

const CH={
 cJatah:{k:'jatah',t:'Jatah per minggu',s:'Batas total yang bisa dibayarkan Rino per minggu.',o:[[25000,'Rp25.000','Per minggu'],[50000,'Rp50.000','Per minggu'],[75000,'Rp75.000','Per minggu'],[100000,'Rp100.000','Per minggu']],msg:v=>`Jatah ${rp(v)} per minggu tersimpan. Rino langsung melihatnya.`},
 cAmbang:{k:'thr',t:'Pengingat untuk Ibu',s:'Ibu baru diberi tahu saat jatah Rino terpakai sebesar ini.',o:[[70,'70%','Lebih awal'],[80,'80%','Disarankan'],[90,'90%','Mepet jatah']],msg:v=>`Pengingat tersimpan. Ibu baru dikabari saat jatah terpakai ${v}%.`},
 cSos:{k:'sosLimit',t:'Batas nominal SOS',s:'Batas total tambahan yang boleh Ibu setujui lewat SOS.',o:[[0,'Matikan SOS','Rino tidak bisa meminta'],[20000,'Rp20.000','Per minggu'],[40000,'Rp40.000','Per minggu']],msg:v=>v?`Batas SOS ${rp(v)} per minggu tersimpan.`:'SOS dimatikan.'},
 cSosFreq:{k:'sosMaxCount',t:'Kuota frekuensi SOS',s:'Mencegah anak bergantung pada SOS setiap kali jatah kurang.',o:[[1,'1× per minggu','Ketat · latih disiplin'],[2,'2× per minggu','Disarankan'],[3,'3× per minggu','Lebih longgar']],msg:v=>`Kuota SOS maksimal ${v}× per minggu tersimpan.`},
 cDD:{k:'daruratMax',t:'Dana darurat mandiri',s:'Ditabung dari jatah Rino sendiri, dipakai saat SOS tidak dijawab.',o:[[0,'Tanpa dana darurat','Tidak ada cadangan'],[10000,'Rp10.000','Cadangan kecil'],[20000,'Rp20.000','Cadangan lebih besar']],msg:v=>`Dana darurat ${rp(v)} tersimpan.`}
};
Object.keys(CH).forEach(n=>{const c=CH[n];I[n]={tab:null,bg:'bg-ibu',html(){const cur=S[c.k];return`${back()}<h2>${c.t}</h2><p class="sub">${c.s}</p>
 <div class="choice" id="ch">${c.o.map(o=>`<button class="opt ${o[0]===cur?'on':''}" data-act="pick" data-p='${JSON.stringify(o[0])}'><span class="rd"></span><b>${o[1]}</b><span>${o[2]}</span></button>`).join('')}</div>
 <div class="bottom"><button class="btn green" data-act="save" data-p='"${n}"'>Simpan</button></div>`},mount(){this._sel=S[c.k]}}});

/* ---- Atur Hadiah Target XP Rino (Connectivity Loop) ---- */
const REW_TITLES=[
 'Pilih menu makan akhir pekan',
 'Jalan ke toko buku',
 '1 jam ekstra main akhir pekan',
 'Bikin es krim bareng di rumah'
];
I.cReward={tab:null,bg:'bg-ibu',html(){
 const rw=S.familyReward;
 return`${back()}<h2>Hadiah target XP Rino</h2><p class="sub">Apresiasi nyata agar Rino semangat menabung &amp; hemat.</p>
  <div class="sec-lbl"><b>Pilih hadiah</b></div>
  <div class="choice" id="rwTitles" style="margin-top:4px">${REW_TITLES.map(t=>`<button class="opt ${t===rw.title?'on':''}" data-act="pickRwTitle" data-p='${JSON.stringify(t)}'><span class="rd"></span><b style="font-size:13.5px">${t}</b></button>`).join('')}</div>
  <div class="sec-lbl"><b>Target XP</b></div>
  <div class="sg" id="rwXp">${[400,500,600].map(x=>`<button class="chip tnum ${x===rw.targetXp?'on':''}" data-act="pickRwXp" data-p="${x}">${x} XP</button>`).join('')}</div>
  <div class="bottom"><button class="btn green" data-act="saveRw">Simpan hadiah</button></div>`;
},mount(){this._rwTitle=S.familyReward.title;this._rwXp=S.familyReward.targetXp}};

I.tersimpan={tab:null,bg:'bg-ok',html(p){return`<div class="c" style="margin:auto 0">${mas('koin_proud',152,'pop')}<h2 class="mt">Tersimpan!</h2><p class="sub" style="font-size:14.5px;padding:0 12px">${p.m}</p></div>
 <div class="bottom"><button class="btn green" data-go="aturan" data-p="{}">Oke</button></div>`},mount(){Snd.ok();BK.burst(innerWidth*.72,innerHeight/3,50)}};

/* ---- Permintaan (SOS Anti-Abuse, Izin Gembok, Klaim Hadiah) ---- */
I.permintaan={tab:'permintaan',bg:'bg-ibu',live:true,html(){
 const q=BK.sos&&BK.sos.status==='wait'?BK.sos:null;
 const ur=S.unlockReq&&S.unlockReq.status==='wait'?S.unlockReq:null;
 const rwPend=S.familyReward.sentToIbu&&!S.familyReward.approvedByIbu;
 const nextSos=S.sosCount+1;
 const hist=S.reqs.map(r=>`<div class="li"><span class="ic" style="background:${r.s==='approved'?'var(--green-l)':'var(--sos-l)'};color:${r.s==='approved'?'var(--green-lip)':'var(--sos-ink)'}">${ic(r.s==='approved'?'check':'back')}</span><span class="t"><b>${r.m} · ${rp(r.a)}</b><span>${r.d} · ${r.s==='approved'?'Disetujui':r.s==='rejected'?'Ditolak':'Tidak sempat dibalas, memakai dana darurat'}</span></span></div>`).join('');
  return`<div class="hdr"><div><h2>Permintaan</h2><p class="sub">Dari Rino</p></div><span class="st-inline ${S.sosCount>=S.sosMaxCount?'fail':''}" style="font-size:12px">SOS ${S.sosCount}/${S.sosMaxCount}</span></div>
  ${q?`<div class="card sos-card">
   <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
    <span class="quota-chip ${nextSos>=S.sosMaxCount?'warn':''}">SOS ke-${nextSos} dari ${S.sosMaxCount} minggu ini</span>
   </div>
   <div style="display:flex;gap:12px;align-items:center">
    <div class="ring" id="rg"><b><span id="rgn">15</span></b></div>
    <div style="flex:1;min-width:0">
     <b style="font:700 16px var(--d)">SOS Checkout dari Rino</b>
     <p class="sub tnum" style="margin:2px 0 0">Kurang ${rp(q.amt)} di ${q.m}.${q.reason?' Alasan: '+q.reason+'.':''}</p>
    </div>
   </div>
   ${sosNudgeHTML()?`<div class="mt-xs">${sosNudgeHTML()}</div>`:''}
   <div class="row mt"><button class="btn green" data-act="yes">Setuju</button><button class="btn soft-sos" data-act="no">Tidak</button></div>
  </div>`:''}
  ${ur?`<div class="card mt" style="border-color:#F7D595;background:#FFFCF4">
   <div style="display:flex;gap:11px;align-items:center">
    <span class="ic" style="width:42px;height:42px;border-radius:14px;background:var(--amber-bg);color:#B86900;display:grid;place-items:center;flex:none">${ic('lock')}</span>
    <div style="flex:1">
     <b style="font:700 15px var(--d)">Izin Buka Kunci Celengan</b>
     <p class="sub">Rino ingin mencairkan tabungan ${S.goalName} sebelum target 100%.</p>
    </div>
   </div>
   <div class="row mt"><button class="btn sm" data-act="denyUnlock">Tetap Kunci</button><button class="btn sm orange" data-act="allowUnlock">Izinkan</button></div>
  </div>`:''}
  ${rwPend?`<div class="rew-card mt">
   <div class="rew-top">
    <div class="rew-ic">${ic('gift')}</div>
    <div style="flex:1">
     <b style="font:700 15px var(--d)">Rino Klaim Hadiah!</b>
     <p class="sub">Target ${S.familyReward.targetXp} XP tercapai: <b>${S.familyReward.title}</b></p>
    </div>
   </div>
   <button class="btn sm green mt" data-act="okReward">${ic('check')}Rayakan &amp; Setujui</button>
  </div>`:''}
  ${(!q&&!ur&&!rwPend)?`<div class="c" style="margin-top:16px">${mas('uang_sleepy',122)}<h3 class="mt-xs">Semua beres</h3><p class="sub">Belum ada permintaan dari Rino.</p>${BK.hasPeer()?'':'<button class="btn sm mt" style="max-width:240px;margin:14px auto 0" data-act="sampleSos">Coba terima contoh SOS</button>'}</div>`:''}
  ${hist?`<div class="sec-lbl"><b>Riwayat Permintaan</b></div><div class="card tight"><div class="list">${hist}</div></div>`:''}`;
},mount(el){
 const q=BK.sos;if(!q||q.status!=='wait')return;
 const rg=$('#rg',el),n=$('#rgn',el);
 const iv=setInterval(()=>{if(!BK.sos||BK.sos.status!=='wait')return;const l=Math.max(0,q.dur-(Date.now()-q.t0));if(rg)rg.style.setProperty('--p',l/q.dur);if(n)n.textContent=Math.ceil(l/1000)},100);
 return()=>clearInterval(iv);
}};

/* ---- Rekap & diskusi ---- */
I.rekap={tab:'rekap',bg:'bg-ibu',live:true,html(){
  if(!S.thrNotified)return`<div class="hdr"><div><h2>Rekap</h2><p class="sub">Muncul di batas ${S.thr}%</p></div></div>
  <div class="c" style="margin:auto 0">${mas('uang_sleepy',144)}<h3 class="mt">Masih zona aman</h3><p class="sub" style="padding:0 14px">Pemakaian ${Math.round(BK.pct()*100)}%. Rekap otomatis muncul saat mencapai ${S.thr}%.</p></div>`;
 const sm=sums(),tot=sm.reduce((a,b)=>a+b[1],0);let acc=0;
 const grad=sm.map(([c,v])=>{const a=acc/tot*100;acc+=v;return`${COL[c]} ${a}% ${acc/tot*100}%`}).join(',');
 return`<div class="hdr"><div><h2>Rekap minggu ini</h2><p class="sub tnum">Rino memakai ${Math.round(BK.pct()*100)}% jatah</p></div></div>
  <div class="card"><div class="donut" style="background:conic-gradient(${grad})"><b class="tnum">${rp(tot)}<br><small style="font-weight:500;font-size:10px;color:var(--grey)">total jajan</small></b></div>
   <div class="mt">${sm.map(([c,v])=>`<div class="lg"><span><i style="background:${COL[c]}"></i>${BK.CAT[c]}</span><b class="tnum">${rp(v)} · ${Math.round(v/tot*100)}%</b></div>`).join('')}</div>
  </div>
  <div class="note b mt"><div class="ic">${ic('user')}</div><div><b>Kategori terbesar: ${BK.CAT[sm[0][0]]}</b><span>Ajak Rino ngobrol santai, bukan menginterogasi.</span></div></div>
  <button class="btn orange mt" data-go="diskusi" data-p="{}">Ngobrol bareng Rino</button>`;
}};

I.diskusi={tab:null,bg:'bg-ibu',html(){return`${back()}<div class="c">${mas('uang_explaining',118)}<h2 class="mt-xs">Ngobrol bareng Rino</h2></div>
 <div class="card tight mt"><div class="list">${['"Minggu ini kamu paling suka jajan apa?"','"Ada yang mau kamu tabung dulu bulan ini?"','"Mau kita naikkan atau pertahankan jatahnya?"'].map(t=>`<div class="li"><span class="ic">${ic('star')}</span><span class="t"><b style="font-weight:500">${t}</b></span></div>`).join('')}</div></div>
 <div class="bottom"><button class="btn green" data-go="home" data-p="{}">Selesai</button></div>`}};

BK.A_ibu={
 sampleSos(){BK.startSos(2000,'Kantin sekolah','jajan')},
 closeP(){this.curPush&&this.curPush.dismiss()},toRekap(){this.curPush&&this.curPush.dismiss();this.go('rekap',{})},
 tambah(a){S.jatah+=a;if(BK.pct()<S.thr/100)S.thrNotified=false;BK.commit();this.toast('Jatah jadi '+rp(S.jatah));Snd.ok();BK.burst(innerWidth*.72,innerHeight/2,40,true);this.go('home',{},{reset:true})},
 pick(v,t){this._sel=v;this.root.querySelectorAll('#ch .opt').forEach(o=>o.classList.toggle('on',o===t))},
 save(n){const c=CH[n],v=this._sel;S[c.k]=v;if(c.k==='thr'||c.k==='jatah')S.thrNotified=BK.pct()>=S.thr/100&&S.thrNotified;
  if(c.k==='daruratMax'){const used=S.tx.some(x=>x.x&&x.x.darurat);S.darurat=used?Math.min(S.darurat,v):v}
  BK.commit();this.go('tersimpan',{m:c.msg(v)},{replace:true})},
 pickRwTitle(t,el){this._rwTitle=t;this.root.querySelectorAll('#rwTitles .opt').forEach(o=>o.classList.toggle('on',o===el))},
 pickRwXp(x,el){this._rwXp=x;this.root.querySelectorAll('#rwXp .chip').forEach(o=>o.classList.toggle('on',o===el))},
 saveRw(){
  S.familyReward.title=this._rwTitle||S.familyReward.title;
  S.familyReward.targetXp=this._rwXp||S.familyReward.targetXp;
  if(S.xp<S.familyReward.targetXp){S.familyReward.claimed=false;S.familyReward.sentToIbu=false;S.familyReward.approvedByIbu=false}
  BK.commit();
  this.go('tersimpan',{m:`Hadiah target "${S.familyReward.title}" (${S.familyReward.targetXp} XP) tersimpan untuk Rino.`},{replace:true});
 },
 game(){S.blokirGame=!S.blokirGame;BK.commit();this.toast(S.blokirGame?'Top-up game diblokir':'Top-up game dibuka')},
 yes(){BK.resolveSos(true)},no(){BK.resolveSos(false)},
 pushYes(){BK.resolveSos(true)},pushNo(){BK.resolveSos(false)},
 allowUnlock(){BK.resolveUnlock(true);this.toast('Izin buka kunci disetujui');this.refresh()},
 denyUnlock(){BK.resolveUnlock(false);this.toast('Celengan tetap dikunci');this.refresh()},
 okReward(){BK.approveFamilyReward();Snd.lvl();BK.burstAt(this.root,70,true);this.toast('Hadiah Rino disetujui!');this.refresh()},
 toPermintaan(){this.curPush&&this.curPush.dismiss();this.go('permintaan',{})}
};

/* ---------- Push Notifikasi HP Ibu (Antrean Prioritas: SOS selalu mengganti banner 80%) ---------- */
let sosPush=null,sosIv=0;
BK.bus.on('sos:new',()=>{
 const ibu=BK.phones.ibu,q=BK.sos;if(!ibu)return;
 Snd.sos();BK.vib([180,90,180]);ibu.flash();BK.alertOther('ibu');
 const next=S.sosCount+1;
 sosPush=ibu.push({
  priority:3,
  cls:'sosp',
  h:`<div class="h"><i>B</i><span>BekalKu · SOS ke-${next} dari ${S.sosMaxCount} minggu ini</span></div>
     <div class="m">
      <div><b class="t">SOS Checkout dari Rino!</b><p id="spb" class="tnum">Rino kekurangan ${rp(q.amt)} di ${q.m}.</p></div>
      <div class="ring" id="spr"><b><span id="spn">15</span><small>detik</small></b></div>
     </div>
     ${sosNudgeHTML()}
     <div class="a">
      <button class="btn sm soft-sos" data-act="pushNo">Tidak</button>
      <button class="btn sm green" data-act="pushYes">Setuju</button>
     </div>`
 });
 clearInterval(sosIv);
 sosIv=setInterval(()=>{
  const l=Math.max(0,q.dur-(Date.now()-q.t0)),r=$('#spr',ibu.root),n=$('#spn',ibu.root);
  if(r){r.style.setProperty('--p',l/q.dur);n.textContent=Math.ceil(l/1000)}
 },100);
 ibu.refresh();
 ibu.drawTabs(ibu.cur&&BK.screens.ibu[ibu.cur.name].tab||'home');
});
BK.bus.on('sos:reason',()=>{
 if(!BK.phones.ibu)return;
 const b=$('#spb',BK.phones.ibu.root);
 if(b&&BK.sos)b.textContent=`Rino kekurangan ${rp(BK.sos.amt)} di ${BK.sos.m}. Alasan: ${BK.sos.reason}.`;
 BK.phones.ibu.refresh();
});
BK.bus.on('sos:done',()=>{
 const ibu=BK.phones.ibu;clearInterval(sosIv);if(!ibu)return;
 if(sosPush){sosPush.dismiss();sosPush=null}
 const s=BK.sos.status;
 ibu.toast(s==='approved'?'Jawaban terkirim: Setuju':s==='rejected'?'Jawaban terkirim: Tidak':'Waktu habis, Rino memakai dana darurat');
 if(s!=='timeout')Snd.ok();
 document.querySelectorAll('.rolebar i').forEach(i=>i.classList.remove('show'));
 ibu.refresh();
 if(ibu.cur&&BK.screens.ibu[ibu.cur.name].tab)ibu.drawTabs(BK.screens.ibu[ibu.cur.name].tab);
});

BK.bus.on('unlock:new',()=>{
 const ibu=BK.phones.ibu;if(!ibu)return;
 Snd.ding();BK.alertOther('ibu');
 const d=ibu.push({
  priority:1,
  cls:'thrp',
  h:`<div class="h"><i>B</i><span>BekalKu · Celengan Terkunci</span></div>
     <div class="m"><div><b class="t">Rino minta izin buka kunci</b><p>Ingin mencairkan tabungan ${S.goalName} sebelum target penuh.</p></div></div>
     <div class="a"><button class="btn sm" data-act="closeP">Nanti</button><button class="btn sm orange" data-act="toPermintaan">Tinjau</button></div>`
 },8000);
 if(d&&d.addEventListener)d.addEventListener('click',e=>{if(e.target.closest('button'))d.dismiss()});
 ibu.refresh();
});

BK.bus.on('reward:claim',()=>{
 const ibu=BK.phones.ibu;if(!ibu)return;
 Snd.lvl();BK.alertOther('ibu');
 const d=ibu.push({
  priority:1,
  cls:'posp',
  h:`<div class="h"><i>B</i><span>BekalKu · Pencapaian Rino</span></div>
     <div class="m"><div><b class="t">Target ${S.familyReward.targetXp} XP tercapai!</b><p>Rino ingin klaim hadiah: ${S.familyReward.title}.</p></div></div>
     <div class="a"><button class="btn sm" data-act="closeP">Nanti</button><button class="btn sm green" data-act="toPermintaan">Lihat</button></div>`
 },9000);
 if(d&&d.addEventListener)d.addEventListener('click',e=>{if(e.target.closest('button'))d.dismiss()});
 ibu.refresh();
});
})();

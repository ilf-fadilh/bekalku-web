/* BekalKu web v3: layar anak (Rino) — Connectivity Loop, Leaderboard, Locked Savings, Anti-Abuse SOS */
(function(){
'use strict';
const {S,rp,ic,mas,Snd,$}=BK;
const A=BK.screens.anak;
const MER=[
 {m:'Kantin sekolah',d:'Makan siang',a:12000,c:'jajan',it:[['Nasi ayam',8000],['Es teh',4000]]},
 {m:'Toko alat tulis',d:'Buku dan pulpen',a:18000,c:'alat',it:[['Buku tulis',12000],['Pulpen',6000]]},
 {m:'Top-up game',d:'Diamond game',a:30000,c:'hiburan',it:[['Diamond',30000]]},
 {m:'Alfamart',d:'Belanja',a:36000,c:'jajan',it:[['Susu kotak',8000],['Roti',7000],['Snack',9000],['Air mineral',4000],['Es krim',8000]]}
];
BK.MER=MER;
const back=()=>`<button class="back-btn" data-back aria-label="Kembali">${ic('back')}</button>`;
const catDot=c=>`<span class="cat-dot ${c}">${BK.CAT[c]||c}</span>`;
const kurangOf=p=>Math.max(0,p.a-BK.sisa());

/* ---- Beranda ---- */
A.home={tab:'home',bg:'bg-anak',live:true,html(){
 const z=BK.zona(),fr=S.jatah>0?BK.sisa()/S.jatah:0;
 const lv=BK.levelInfo(S.xp),rk=BK.myRank(),qReady=BK.readyQuestCount();
 const rwPct=Math.min(100,Math.round(S.xp/S.familyReward.targetXp*100));
 const rwSub=S.xp>=S.familyReward.targetXp
  ?(S.familyReward.approvedByIbu?'Disetujui Ibu!':(S.familyReward.sentToIbu?'Menunggu balasan Ibu':'Target tercapai! Klaim sekarang'))
  :(qReady>0?`${qReady} misi siap diklaim`:`${S.xp}/${S.familyReward.targetXp} XP · ${S.familyReward.title}`);
 const xpText=lv.isMax?`${S.xp} XP`:`${S.xp} / ${lv.next} XP`;
 return`<div class="hdr">
   <div><h2>Hai, Rino!</h2><p class="sub">${BK.today()}</p></div>
   <button class="ava" data-go="profil" data-p="{}" aria-label="Profil Rino"><img src="assets/mas/koin_happy.png" alt=""></button>
  </div>
  <button class="g-strip" data-go="misi" data-p='{"sub":"misi"}'>
   <div class="g-row">
    <div class="lv-badge">Lv.${lv.lv}</div>
    <div class="g-title"><b>${lv.name}</b><span>${xpText}</span></div>
    <div class="g-right">
     <span class="streak-inline">${ic('flame')}${S.streak} hr</span>
     ${BK.rankBadge(rk,28)}
    </div>
   </div>
   <div class="xp-bar" style="height:7px"><i style="width:${lv.pct}%"></i></div>
  </button>
  <div class="jarbox th-${S.activeTheme||'klasik'}">
   ${BK.jar(fr,1-S.thr/100,'hjar')}
   <div class="jar-right">
    <small>Sisa jatahmu</small>
    <div class="big tnum" id="hsisa">${rp(BK.sisa())}</div>
    <small>dari ${rp(S.jatah)}</small>
    <div class="jar-foot">
     <span class="zona-ind ${z.k}">${z.t}</span>
     <img class="mini-mas" src="assets/mas/${z.m}.png" alt="">
    </div>
   </div>
  </div>
  <div class="row mt">
   <button class="btn green" data-go="bayar" data-p="{}">${ic('scan')}Bayar QRIS</button>
   <button class="btn" data-go="celengan" data-p="{}">${ic('lock')}Celengan</button>
  </div>
  <button class="card li mt" style="padding:12px 14px" data-go="misi" data-p='{"sub":"misi"}'>
   <span class="ic" style="background:${qReady>0?'var(--green-l)':'var(--yellow-l)'};color:${qReady>0?'var(--green-lip)':'#A87200'}">${ic(qReady>0?'sparkle':'gift')}</span>
   <span class="t"><b>${qReady>0?'Misi siap diklaim':'Hadiah dari Ibu'}</b><span>${rwSub}</span>
    <div class="xp-bar gold mt-xs" style="height:5px"><i style="width:${rwPct}%"></i></div>
   </span>
   <span class="ch">${ic('chev')}</span>
  </button>`;
}};

/* ---- Misi & Hadiah + Leaderboard Poin (ZERO Rupiah) ---- */
function questCardHTML(q){
 const isReady=q.status==='ready',isDone=q.status==='claimed',isFail=q.status==='failed';
 const cls=isReady?'ready':(isDone?'done':(isFail?'failed':''));
 const iconName=isDone?'check':(isFail?'alert':(q.id==='w_nosos'?'shield':(q.id==='d_save10'||q.id==='w_lock2'?'lock':'sparkle')));
 const prog=q.max>1&&!isDone&&!isFail?` · ${q.id==='d_save10'?rp(q.cur)+'/'+rp(q.max):q.cur+'/'+q.max}`:'';
 let right='';
 if(isReady)right=`<button class="btn sm green" data-act="claimQ" data-p='"${q.id}"'>Klaim</button>`;
 else if(isDone)right=`<span class="st-inline done">Selesai</span>`;
 else if(isFail)right=`<span class="st-inline fail">Gugur</span>`;
 else right=`<span class="st-inline active">${q.type==='mingguan'?'Aktif':'Jalan'}</span>`;
 return`<div class="qcard ${cls}">
  <div class="q-ic">${ic(iconName)}</div>
  <div class="q-body">
   <b>${q.title}</b>
   <p>${isFail&&q.failReason?q.failReason:q.desc}${prog}</p>
   <div class="q-meta">
    <span class="xp-inline">+${q.xp} XP</span>
    ${q.id==='w_nosos'&&!isFail&&!isDone?`<span class="st-inline">· 0/${S.sosMaxCount} SOS</span>`:''}
   </div>
  </div>
  ${right}
 </div>`;
}

function renderMisiSub(){
 const lv=BK.levelInfo(S.xp);
 const qs=BK.getQuests();
 const daily=qs.filter(q=>q.type==='harian');
 const weekly=qs.filter(q=>q.type==='mingguan');
 const rw=S.familyReward;
 const rwPct=Math.min(100,Math.round(S.xp/rw.targetXp*100));
 const rwReached=S.xp>=rw.targetXp;
 let rwAction='';
 if(rw.approvedByIbu){
  rwAction=`<div class="note g mt-xs" style="padding:9px 11px"><div class="ic" style="width:28px;height:28px">${ic('check')}</div><div><b style="font-size:12px">Disetujui Ibu!</b><span style="font-size:11px">Selamat ya, hadiahmu siap dinikmati.</span></div></div>`;
 }else if(rw.sentToIbu){
  rwAction=`<span class="lock-badge wait mt-xs">${ic('clock')}Terkirim ke Ibu · Menunggu</span>`;
 }else if(rwReached){
  rwAction=`<button class="btn sm purple mt-xs" data-act="claimFamily">${ic('gift')}Klaim ke Ibu</button>`;
 }else{
  rwAction=`<p class="sub mt-xs" style="font-size:11.5px">Kurang <b class="tnum">${rw.targetXp-S.xp} XP</b> lagi untuk klaim hadiah ini.</p>`;
 }
 const themes=Object.entries(BK.THEMES).map(([k,t])=>{
  const unlocked=S.unlockedThemes.includes(k);
  const on=S.activeTheme===k;
  return`<button class="th-pill ${on?'on':''} ${unlocked?'':'locked'}" data-act="setTheme" data-p='"${k}"'>
   <i style="background:${t.dot}">${unlocked?(on?ic('check'):''):ic('lock')}</i>
   <span>${t.name}</span>
   ${unlocked?'':`<small style="font-size:9.5px;color:var(--grey)">Lv.${t.lv}</small>`}
  </button>`;
 }).join('');
 return`<div class="card lv-hero">
   <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;position:relative;z-index:2">
    <div>
     <p class="sub" style="margin:0;font-weight:600">Level ${lv.lv}</p>
     <h3 style="font-size:19px;margin-top:2px">${lv.name}</h3>
    </div>
    <div style="text-align:right">
     <b class="xp-val" style="font:700 24px/1 var(--d);display:block">${S.xp} XP</b>
     <span class="sub" style="font-size:11.5px">Streak ${S.streak} hari</span>
    </div>
   </div>
   <div class="xp-bar mt" style="position:relative;z-index:2"><i style="width:${lv.pct}%"></i></div>
   <p class="sub mt-xs" style="font-size:11.5px;position:relative;z-index:2">${lv.isMax?'Level tertinggi tercapai! Pertahankan kebiasaan hematmu.':`${lv.toNext} XP lagi menuju Level ${lv.lv+1}`}</p>
  </div>
  <div class="sec-lbl"><span>Tema Toples Koin</span><span>Pilih yang terbuka</span></div>
  <div class="th-strip">${themes}</div>
  <div class="rew-card mt">
   <div class="rew-top">
    <div class="rew-ic">${ic('gift')}</div>
    <div style="flex:1;min-width:0">
     <p class="sub" style="margin:0;font-size:11px;font-weight:700;color:#9A6900">Hadiah dari Ibu</p>
     <b style="font:700 14.5px/1.25 var(--d);color:var(--ink);display:block">${rw.title}</b>
    </div>
    <span class="xp-inline tnum" style="font-size:11.5px">${S.xp}/${rw.targetXp}</span>
   </div>
   <div class="xp-bar gold mt-xs"><i style="width:${rwPct}%"></i></div>
   ${rwAction}
  </div>
  <div class="sec-lbl"><b>Misi Harian</b><span>${daily.filter(q=>q.status==='claimed').length}/${daily.length} selesai</span></div>
  ${daily.map(questCardHTML).join('')}
  <div class="sec-lbl"><b>Misi Mingguan</b><span>Anti-SOS</span></div>
  ${weekly.map(questCardHTML).join('')}`;
}

function renderLeaderboardSub(){
 const rows=BK.leaderboard();
 const my=rows.find(x=>x.me);
 const rankUp=BK._lastRank&&Date.now()-BK._lastRank.at<8000;
 const top3=[rows[1],rows[0],rows[2]].filter(Boolean); // urutan visual podium: #2, #1, #3
 const rest=rows.slice(3);
 const podHTML=top3.map(p=>{
  const isMe=p.me;
  return`<div class="pod p${p.rank} ${isMe?'me':''} ${isMe&&rankUp?'rank-up':''}">
   <div class="pod-av" style="background:${p.col}">
    ${p.rank===1?`<span class="pod-crown">${ic('crown')}</span>`:''}
    ${p.name[0]}
   </div>
   <div class="pod-name">${isMe?'Rino':p.name}</div>
   <div class="pod-xp">${p.xp} XP</div>
   <div class="pod-st">${p.streak} hr</div>
   <div class="pod-ped">${BK.rankBadge(p.rank,28)}</div>
  </div>`;
 }).join('');
 const restHTML=rest.map(p=>`<div class="lb-row ${p.me?'me':''} ${p.me&&rankUp?'rank-up':''}">
  <span class="rank-num">#${p.rank}</span>
  <div class="lb-av" style="background:${p.col}">${p.name[0]}</div>
  <div class="lb-mid"><b>${p.me?'Rino (Kamu)':p.name}</b><span>Lv.${p.lv} · ${p.streak} hr</span></div>
  <div class="lb-xp">${p.xp} XP</div>
 </div>`).join('');
 return`<div class="priv-ban">${ic('shield')}<span>Dari poin hemat &amp; misi, bukan besar uang saku.</span></div>
  <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px">
   <h3>Klub Hemat Kelas 5B</h3>
   <div style="display:flex;align-items:center;gap:6px">${BK.rankBadge(my.rank,24)}<b class="tnum" style="font:700 12.5px var(--d);color:var(--ink)">#${my.rank}</b></div>
  </div>
  <div class="podium">${podHTML}</div>
  <div class="sec-lbl"><span>Peringkat 4–6</span><span>Tanpa nominal uang</span></div>
  ${restHTML}`;
}

A.misi={tab:'misi',bg:'bg-anak',live:true,html(p){
 const sub=(p&&p.sub)||this._misiSub||'misi';
 this._misiSub=sub;
 const ready=BK.readyQuestCount();
 return`<div class="hdr">
   <div><h2>${sub==='peringkat'?'Peringkat':'Misi & Hadiah'}</h2><p class="sub">${sub==='peringkat'?'Berdasarkan disiplin hemat':'Kumpulkan XP tiap hari'}</p></div>
   <span class="streak-inline">${ic('flame')}${S.streak} hr</span>
  </div>
  <div class="seg">
   <button class="${sub==='misi'?'on':''}" data-act="misiSub" data-p='"misi"'>Misi &amp; Hadiah${ready>0?` (${ready})`:''}</button>
   <button class="${sub==='peringkat'?'on':''}" data-act="misiSub" data-p='"peringkat"'>Peringkat</button>
  </div>
  ${sub==='peringkat'?renderLeaderboardSub():renderMisiSub()}`;
}};

/* ---- Bayar: pindai kode ---- */
A.bayar={tab:'bayar',bg:'bg-anak',html(){return`<h2>Bayar dengan QRIS</h2><p class="sub">Arahkan kamera ke kode di kasir.</p>
 <div class="scan" id="scn"><div class="fr"><i></i><i></i><i></i><i></i></div><div class="ray"></div><p>Mencari kode QRIS...</p></div>
 <h3 class="mt" style="font-size:14.5px">Pilih kasir (simulasi pemindaian)</h3>
 <div class="kasir">${MER.map((x,i)=>`<button data-act="scan" data-p="${i}"><b>${x.m}</b><span class="tnum">${x.d} · ${rp(x.a)}</span></button>`).join('')}</div>`}};

/* ---- Konfirmasi ---- */
A.konfirmasi={tab:null,bg:'bg-anak',html(p){
 const after=BK.sisa()-p.a;
 return`${back()}
 <div class="c">${mas('uang_explaining',108)}
  <p class="sub mt-xs">Bayar ke</p>
  <h2>${p.m}</h2>
  <div class="big tnum mt-xs" style="font-size:40px">${rp(p.a)}</div>
  <p class="sub">${p.d}</p>
 </div>
 <div class="card mt lines">
  <div><span>Sisa jatahmu sekarang</span><b class="tnum">${rp(BK.sisa())}</b></div>
  <div><span>Tagihan</span><b class="tnum">-${rp(p.a)}</b></div>
  <div class="hl"><span>Sisa setelah bayar</span><b class="tnum ${after<0?'red':'gr'}">${after<0?'Kurang '+rp(-after):rp(after)}</b></div>
 </div>
 <div class="bottom"><button class="btn green" data-act="doPay" data-p='${JSON.stringify(p)}'>Bayar sekarang</button></div>`;
}};

A.cek={tab:null,bg:'bg-anak',html(){return`<div class="c" style="margin:auto 0">${mas('uang_thinking',140)}<h2 class="mt">Memeriksa aturan...</h2><p class="sub">Sebentar ya, kami cek jatah dan aturan Ibu.</p><div class="spin"></div></div>`},
 mount(el,p){const t=setTimeout(()=>{const ph=this;
  if(p.c==='hiburan'&&S.blokirGame)return ph.go('tolak',p,{replace:true});
  if(p.a>BK.sisa())return ph.go('kurang',p,{replace:true});
  BK.finishPay(ph,p,null)},900);return()=>clearTimeout(t)}};

A.tolak={tab:null,bg:'bg-warn',html(){return`<div class="c" style="margin:auto 0">${mas('celengan_worried',168)}<h2 class="mt">Belum bisa dibayar</h2><p class="sub" style="font-size:14.5px;padding:0 10px">Top-up game sedang diblokir oleh aturan keluarga. Kamu bisa bicara dengan Ibu kalau ingin membukanya.</p></div>
 <div class="bottom"><button class="btn orange" data-go="home" data-p="{}">Kembali ke beranda</button></div>`}};

BK.finishPay=function(ph,p,extra){const fb=S.jatah>0?BK.sisa()/S.jatah:0;const res=BK.pay(p.m,p.c,p.a,extra);
 ph.go('ok',{p,res,fb,extra},{replace:true})};

A.ok={tab:null,bg:'bg-ok',live:true,html(q){
 const p=q.p,ex=q.extra;
 const qPay=BK.getQuests().find(x=>x.id==='d_pay');
 const payReady=!ex&&qPay&&qPay.status==='ready';
  const note=q.res.hit
  ?`<div class="note mt"><div class="ic">${ic('bell')}</div><div><b>Jatah tinggal ${rp(BK.sisa())}</b><span>Menyentuh batas ${S.thr}%. Ibu menerima rekap.</span></div></div>`
  :`<div class="note g mt"><div class="ic">${ic('check')}</div><div><b>${S.thrNotified?'Ibu sudah dikabari tadi':'Ibu tidak diganggu'}</b><span>${S.thrNotified?'Tidak ada notifikasi tambahan.':'Notifikasi baru dikirim di batas '+S.thr+'%.'}</span></div></div>`;
 const xpBanner=payReady
  ?`<button class="card li mt" style="padding:11px 13px;background:var(--yellow-l);border-color:#F5D873" data-act="claimQ" data-p='"d_pay"'><span class="ic" style="background:var(--yellow);color:#7E5900">${ic('sparkle')}</span><span class="t"><b>Misi Belanja Terkendali!</b><span>Klaim +35 XP sekarang</span></span><span class="st-inline done" style="font-size:12px">Klaim</span></button>`
  :(ex&&ex.sos?`<div class="nudge-amber mt">${ic('alert')}<span>SOS (${S.sosCount}/${S.sosMaxCount}) memutus misi Minggu Mandiri.</span></div>`:'');
 return`<div class="c">${mas(q.res.hit?'koin_proud':'koin_excited',108,'pop')}
   <h2 class="mt-xs tnum" style="font-size:24px">${rp(p.a)} terbayar</h2>
   <p class="sub">${p.m}${ex?(ex.sos?` · SOS ${rp(ex.sos)}`:` · dana darurat ${rp(ex.darurat)}`):''}</p>
  </div>
  <div class="jarbox th-${S.activeTheme||'klasik'} mt">
   ${BK.jar(q.fb,1-S.thr/100,'okjar')}
   <div class="jar-right"><small>Sisa jatahmu</small><div class="big tnum" id="oksisa">${rp(BK.sisa())}</div><small>${ex?'jatah terpakai habis':'koin ikut berkurang'}</small></div>
  </div>
  ${note}
  ${xpBanner}
  <div class="bottom">
   <button class="btn green" data-go="riwayat" data-p="{}">Lihat ke mana perginya</button>
   <button class="btn" data-go="home" data-p="{}">Oke</button>
  </div>`;
},mount(el,q){
 if(this._okPlayed)return;this._okPlayed=true;
 Snd.ok();BK.vib([30,40,30]);BK.flashP(2);BK.burst(innerWidth/2,innerHeight/3,55,true);
 const jar=$('#okjar',el),ld=$('#oksisa',el),fa=S.jatah>0?BK.sisa()/S.jatah:0;
 ld.textContent=rp(q.fb*S.jatah);
 const t=setTimeout(()=>{BK.shrinkJar(jar,fa,1000);BK.countUp(ld,Math.round(q.fb*S.jatah),BK.sisa(),1000)},550);
 return()=>clearTimeout(t);
}};

/* ---- Saldo kurang & Anti-Abuse SOS ---- */
A.kurang={tab:null,bg:'bg-sos',html(p){
 const k=kurangOf(p);
 const canSos=BK.canUseSos(k);
 const quotaFull=S.sosCount>=S.sosMaxCount;
 const canDD=S.darurat>=k;
 const qChipCls=quotaFull?'full':(S.sosCount+1>=S.sosMaxCount?'warn':'');
 let msg='';
 if(canSos)msg='Satu ketukan, Ibu langsung diberi tahu.';
 else if(quotaFull)msg=`Kuota SOS habis (${S.sosCount}/${S.sosMaxCount} dipakai).`;
 else if(S.sosLimit<=0)msg='SOS sedang dimatikan Ibu.';
 else msg=`Melebihi sisa batas SOS (${rp(BK.sosLeft())}).`;

 const streakNudge=canSos
  ?(S.sosCount===0
    ?`<div class="nudge-amber">${ic('alert')}<span>Memakai SOS akan memutus misi Minggu Mandiri (+150 XP).</span></div>`
    :(S.sosCount+1>=S.sosMaxCount
      ?`<div class="nudge-amber">${ic('alert')}<span>Ini kuota SOS terakhir (${S.sosCount+1}/${S.sosMaxCount}) yang tersisa minggu ini.</span></div>`
      :''))
  :'';

 const primaryBtn=canSos
  ?`<button class="btn sos" id="sosBtn" data-act="sos" data-p='${JSON.stringify(p)}'>SOS: minta bantuan</button>`
  :(quotaFull
    ?`<button class="btn" disabled>${ic('lock')}Kuota SOS habis (${S.sosCount}/${S.sosMaxCount})</button>${canDD?`<button class="btn orange" data-act="toDD" data-p='${JSON.stringify(p)}'>Pakai dana darurat</button>`:''}`
    :(canDD?`<button class="btn orange" data-act="toDD" data-p='${JSON.stringify(p)}'>Pakai dana darurat</button>`:''));

 return`${back()}
  <div class="c">
   <span class="quota-chip ${qChipCls}">${ic('shield')}Kuota SOS minggu ini: ${S.sosCount}/${S.sosMaxCount} dipakai</span>
   ${mas('celengan_worried',132)}
   <h2 class="mt-xs tnum" style="font-size:24px">Jatahmu kurang ${rp(k)}</h2>
  </div>
  <div class="card mt lines">
   <div><span>Tagihan</span><b class="tnum">${rp(p.a)}</b></div>
   <div><span>Sisa jatahmu</span><b class="tnum">${rp(BK.sisa())}</b></div>
   <div class="hl"><span>Kurang</span><b class="red tnum">${rp(k)}</b></div>
  </div>
  <p class="sub c mt">${msg}</p>
  <div class="bottom">
   ${streakNudge}
   ${primaryBtn}
   <button class="btn" data-go="kurangi" data-p='${JSON.stringify(p)}'>Kurangi belanjaan</button>
   <button class="btn ghost" data-go="home" data-p="{}">Batalkan belanja</button>
  </div>`;
},mount(){BK.flashP(3)}};

A.tunggu={tab:null,bg:'bg-anak',html(){
 return`<div class="c" style="margin-top:6px">
   ${mas('celengan_help',144,'shake')}
   <h2 class="mt">Menunggu Ibu</h2>
   <div class="big cd-num" id="cd" style="color:var(--orange-lip);font-size:44px;margin-top:4px">0:15</div>
  </div>
  <div class="bar mt" style="height:12px"><i id="cdb" class="w" style="width:100%;transition:none"></i></div>
  <p class="sub c mt">Tak dibalas 15 detik? Otomatis ke dana darurat.</p>
  <h3 style="font-size:14px;margin-top:20px">Alasan <span class="sub" style="display:inline;font-weight:400">(boleh dilewati)</span></h3>
  <div class="sg">${['Makan siang','Alat sekolah','Lainnya'].map(r=>`<button class="chip" data-act="reason" data-p='"${r}"'>${r}</button>`).join('')}</div>
  ${BK.hasPeer()
   ?'<p class="sim-t">Ibu sedang online dan menerima permintaanmu.</p>'
   :'<div class="simul"><button data-act="simNo">Pintasan: Ibu tolak</button><button data-act="simYes">Pintasan: Ibu setuju</button></div><p class="sim-t">Ibu belum membuka aplikasi, pakai pintasan ini untuk mencoba.</p>'}`;
},mount(el,p){
 const ph=this;let alive=1;const q=BK.sos;const cd=$('#cd',el),b=$('#cdb',el);
 const iv=setInterval(()=>{if(!BK.sos||BK.sos.status!=='wait')return;const left=Math.max(0,q.dur-(Date.now()-q.t0));cd.textContent='0:'+String(Math.ceil(left/1000)).padStart(2,'0');b.style.width=(left/q.dur*100)+'%'},100);
 const h=()=>{if(!alive||!ph.cur||ph.cur.name!=='tunggu')return;const s=BK.sos.status;
  if(s==='approved')BK.finishPay(ph,p,{sos:kurangOf(p)});
  else if(s==='rejected')ph.go('ditolak',p,{replace:true});
  else if(s==='timeout')ph.go('habis',p,{replace:true})};
 BK.bus.on('sos:done',h);
 return()=>{alive=0;clearInterval(iv);BK.bus.off('sos:done',h)};
}};

const toDD=(ph,p)=>S.darurat>=kurangOf(p)?ph.go('darurat',p):ph.go('ddhabis',p);

A.habis={tab:null,bg:'bg-warn',html(p){const k=kurangOf(p);return`<div class="c" style="margin:auto 0">${mas('celengan_sad',160)}<h2 class="mt">Ibu belum membalas</h2><p class="sub" style="font-size:14.5px;padding:0 10px">Tenang, kamu tetap bisa membayar. Kekurangan ${rp(k)} bisa diambil dari dana daruratmu.</p></div>
 <div class="bottom"><button class="btn orange" data-act="toDD" data-p='${JSON.stringify(p)}'>Lanjut pakai dana darurat</button><button class="btn" data-go="kurangi" data-p='${JSON.stringify(p)}'>Kurangi belanjaan</button></div>`},mount(){Snd.warn()}};

A.ditolak={tab:null,bg:'bg-warn',html(p){const k=kurangOf(p);return`<div class="c" style="margin:auto 0">${mas('celengan_sad',160)}<h2 class="mt">Ibu belum bisa menyetujui</h2><p class="sub" style="font-size:14.5px;padding:0 10px">Tidak apa-apa. Kekurangan ${rp(k)} bisa diambil dari dana darurat, atau kurangi belanjaannya.</p></div>
 <div class="bottom"><button class="btn orange" data-act="toDD" data-p='${JSON.stringify(p)}'>Lanjut pakai dana darurat</button><button class="btn" data-go="kurangi" data-p='${JSON.stringify(p)}'>Kurangi belanjaan</button></div>`},mount(){Snd.no()}};

A.darurat={tab:null,bg:'bg-warn',html(p){const k=kurangOf(p);return`${back()}<div class="c">${mas('koin_happy',120)}<h2 class="mt">Pakai dana darurat</h2></div>
 <div class="card mt lines"><div><span>Kurang di kasir</span><b class="tnum">${rp(k)}</b></div><div><span>Dana darurat</span><b class="tnum">${rp(S.darurat)}</b></div><div class="hl"><span>Sisa setelah diambil</span><b class="gr tnum">${rp(S.darurat-k)}</b></div></div>
 <p class="sub c mt">Dana darurat adalah cadangan mandiri khusus saat SOS tidak terbalas.</p>
 <div class="bottom"><button class="btn green" data-act="payDD" data-p='${JSON.stringify(p)}'>Bayar pakai dana darurat</button></div>`}};

A.ddhabis={tab:null,bg:'bg-warn',html(p){return`<div class="c" style="margin:auto 0">${mas('celengan_sad',160)}<h2 class="mt">Dana daruratmu habis</h2><p class="sub" style="font-size:14.5px;padding:0 10px">Kekurangannya belum bisa ditutup. Kurangi belanjaan supaya pas dengan sisa jatahmu ${rp(BK.sisa())}.</p></div>
 <div class="bottom"><button class="btn orange" data-go="kurangi" data-p='${JSON.stringify(p)}'>Kurangi belanjaan</button><button class="btn" data-go="home" data-p="{}">Batalkan belanja</button></div>`},mount(){Snd.warn()}};

A.kurangi={tab:null,bg:'bg-anak',html(p){return`${back()}<h2>Kurangi belanjaan</h2><p class="sub">Pilih barang yang mau dikembalikan supaya total muat di sisa jatahmu ${rp(BK.sisa())}.</p>
 <div class="card items tight mt"><div class="list" id="its"></div></div><div class="card lines mt" id="sm"></div><div class="bottom"><button class="btn green" id="pb" data-act="payRed">Bayar</button></div>`},
 mount(el,p){const m=MER.find(x=>x.m===p.m)||{it:[[p.d,p.a]]};const off=new Set();const L=$('#its',el),sm=$('#sm',el),pb=$('#pb',el);
  const draw=()=>{const tot=m.it.reduce((s,x,i)=>s+(off.has(i)?0:x[1]),0),ok=tot<=BK.sisa()&&tot>0;
   L.innerHTML=m.it.map((x,i)=>`<div class="li ${off.has(i)?'off':''}" data-i="${i}"><span class="t"><b>${x[0]}</b></span><span class="am tnum">${rp(x[1])}</span><button class="rm">${off.has(i)?'+':'×'}</button></div>`).join('');
   sm.innerHTML=`<div><span>Total belanja</span><b class="tnum">${rp(tot)}</b></div><div><span>Sisa jatahmu</span><b class="tnum">${rp(BK.sisa())}</b></div><div class="hl"><span>${ok?'Pas':'Masih kurang'}</span><b class="tnum ${ok?'gr':'red'}">${ok?'Muat':rp(Math.max(0,tot-BK.sisa()))}</b></div>`;
   pb.disabled=!ok;pb.textContent=ok?'Bayar '+rp(tot):'Bayar';pb._tot=tot};
  L.addEventListener('click',e=>{const li=e.target.closest('.li');if(!li)return;const i=+li.dataset.i;off.has(i)?off.delete(i):off.add(i);Snd.pop();draw()});draw();
  this._red={m:p.m,c:p.c,d:p.d};this._pb=pb}};

/* ---- Celengan Terkunci (2 Kantong Terpisah) ---- */
A.celengan={tab:'celengan',bg:'bg-anak',live:true,html(){
 const pc=Math.min(100,Math.round(S.celengan/S.goal*100));
 const ddPc=S.daruratMax>0?Math.min(100,Math.round(S.darurat/S.daruratMax*100)):0;
 const ur=S.unlockReq;
 let gTag=`<span class="glass-tag">${ic('lock')}Terkunci</span>`;
 if(pc>=100)gTag=`<span class="glass-tag ok">${ic('unlock')}Tercapai</span>`;
 else if(ur&&ur.status==='wait')gTag=`<span class="glass-tag wait">${ic('clock')}Tunggu Ibu</span>`;
 else if(ur&&ur.status==='approved')gTag=`<span class="glass-tag ok">${ic('unlock')}Diizinkan</span>`;
 return`<div class="hdr"><div><h2>Celengan</h2><p class="sub">Terkunci sampai target penuh</p></div></div>
  <div class="card c">
   <div class="cel-hdr"><b>Target Tabungan</b>${gTag}</div>
   ${mas('celengan_excited',114)}
   <h3 style="margin-top:2px">${S.goalName}</h3>
   <div class="big tnum" style="font-size:30px;margin-top:2px">${rp(S.celengan)}</div>
   <p class="sub tnum">dari ${rp(S.goal)} · ${pc}%</p>
   <div class="bar mt"><i style="width:${pc}%"></i></div>
   <div class="mt" style="display:flex;flex-direction:column;gap:9px">
    <button class="btn green" data-go="tambah" data-p="{}">${ic('plus')}Tambah tabungan</button>
    <button class="btn sm" data-act="tryWithdraw">${ic('lock')}Cairkan Tabungan</button>
   </div>
  </div>
  <div class="sec-lbl"><span>Dana Darurat</span><span>Terpisah</span></div>
  <div class="dd-card">
   <div style="display:flex;align-items:center;gap:12px">
    <div class="ic" style="width:40px;height:40px;border-radius:13px;background:var(--lilac-l);color:var(--purple-lip);display:grid;place-items:center;flex:none">${ic('shield')}</div>
    <div style="flex:1">
     <b style="font:700 14px var(--d);color:var(--ink)">Cadangan SOS Kasir</b>
     <p class="sub tnum" style="margin:1px 0 0">${rp(S.darurat)} / ${rp(S.daruratMax)}</p>
    </div>
   </div>
   <div class="bar sm mt-xs"><i class="p" style="width:${ddPc}%"></i></div>
  </div>`;
}};

A.tambah={tab:null,bg:'bg-anak',html(){
 const target=Math.max(5000,Math.round(S.jatah*0.1));
 return`${back()}<h2>Tambah ke celengan</h2><p class="sub">Sisa jatahmu <b class="tnum">${rp(BK.sisa())}</b>. Pilih jumlah yang mau dikunci.</p>
  <div class="note b mt" style="padding:10px 12px"><div class="ic" style="width:32px;height:32px">${ic('sparkle')}</div><div><b style="font-size:12.5px">Bonus Misi Harian +50 XP</b><span style="font-size:11.5px">Sisihkan minimal ${rp(target)} untuk membuka klaim misi!</span></div></div>
  <div class="choice">${[5000,10000,15000].map(a=>`<button class="opt" ${BK.sisa()<a?'disabled':''} data-act="nabung" data-p="${a}"><b class="tnum">${rp(a)}</b><span class="tnum">Sisa jatah jadi ${rp(Math.max(0,BK.sisa()-a))}</span></button>`).join('')}</div>`;
}};

A.celenganOk={tab:null,bg:'bg-ok',live:true,html(p){
 const pc=Math.min(100,Math.round(S.celengan/S.goal*100));
 const readyQ=BK.getQuests().filter(q=>(q.id==='d_save10'||q.id==='w_lock2')&&q.status==='ready');
 return`<div class="c" style="margin-top:8px">
   ${mas('celengan_excited',156,'pop')}
   <h2 class="mt tnum">${rp(p.a)} masuk celengan!</h2>
   <p class="sub tnum" style="font-size:14px">${S.goalName}: ${rp(S.celengan)} dari ${rp(S.goal)} (${pc}%)</p>
   <div class="bar mt" style="margin:14px 20px 0"><i style="width:${pc}%"></i></div>
   <span class="lock-badge mt">${ic('lock')}Uang otomatis terkunci sampai target penuh</span>
  </div>
  ${readyQ.length?`<div class="mt">${readyQ.map(q=>`<button class="card li" style="padding:12px 13px;background:var(--yellow-l);border-color:#F5D873;margin-bottom:8px" data-act="claimQ" data-p='"${q.id}"'><span class="ic" style="background:var(--yellow);color:#7E5900">${ic('sparkle')}</span><span class="t"><b>${q.title}</b><span>Ketuk untuk klaim +${q.xp} XP</span></span><span class="q-st ready">Klaim</span></button>`).join('')}</div>`:''}
  <div class="bottom">
   <button class="btn purple" data-go="misi" data-p='{"sub":"peringkat"}'>Lihat peringkatku</button>
   <button class="btn green" data-go="celengan" data-p="{}">Kembali ke celengan</button>
  </div>`;
},mount(){if(this._celOkPlayed)return;this._celOkPlayed=true;Snd.ok();BK.burst(innerWidth/2,innerHeight/3,55,true)}};

/* ---- Riwayat & Profil (dari avatar Beranda) ---- */
A.riwayat={tab:'riwayat',bg:'bg-anak',live:true,html(){
 const tot=S.tx.reduce((s,x)=>s+x.a,0);
 return`<div class="hdr"><div><h2>Riwayat</h2><p class="sub tnum">Minggu ini terpakai ${rp(tot)}</p></div></div>
  <div class="card tight"><div class="list">${S.tx.map(x=>`<div class="li"><span class="ic">${ic('coin')}</span><span class="t"><b>${x.m}</b><span>${x.d} · ${catDot(x.c)}${x.x?(x.x.sos?' · SOS':' · Darurat'):''}</span></span><span class="am tnum">-${rp(x.a)}</span></div>`).join('')}</div></div>`;
}};

A.profil={tab:null,bg:'bg-anak',html(){
 const lv=BK.levelInfo(S.xp);
 return`${back()}<div class="c">${mas('uang_explaining',118)}<h2 class="mt-xs">Rino</h2><p class="sub">Lv.${lv.lv} ${lv.name} · Kode BKL-6OK2</p></div>
  <div class="stat mt"><div><b class="xp-val" style="color:var(--purple-lip)">${S.xp}</b><span>poin XP</span></div><div><b style="color:var(--orange-lip)">${S.streak} hr</b><span>streak hemat</span></div><div><b style="color:#0D7D4A">#${BK.myRank()}</b><span>peringkat</span></div></div>
  <div class="card mt"><h3>Tips hari ini</h3><div class="list mt-xs">${[['Beli yang perlu dulu','Sisanya bisa dikunci ke celengan target.'],['Cek sisa jatah sebelum jajan','Lihat tinggi koin di toples, makin rendah makin tipis.'],['Kurang di kasir? Tenang','Ketuk SOS, Ibu langsung diberi tahu. Jangan lupa jaga kuota.']].map(t=>`<div class="li"><span class="ic">${ic('book')}</span><span class="t"><b>${t[0]}</b><span>${t[1]}</span></span></div>`).join('')}</div></div>
  <div class="note b mt"><div class="ic">${ic('shield')}</div><div><b>BekalKu tidak menyimpan uang</b><span>Semua pembayaran memakai dompet digital Ibu. BekalKu hanya mengatur jatah.</span></div></div>
  ${BK.settingsHTML?BK.settingsHTML():''}`;
}};

BK.A_anak={
 scan(i){Snd.scan();BK.vib(30);const x=MER[i],s=$('#scn',this.root);s.classList.add('ok');setTimeout(()=>this.go('konfirmasi',{m:x.m,d:x.d,a:x.a,c:x.c}),380)},
 doPay(p){this._okPlayed=false;this.go('cek',p,{replace:true})},
 sos(p){const k=kurangOf(p);if(!BK.canUseSos(k)){Snd.warn();return this.toast('Kuota SOS minggu ini sudah habis')}
  this._okPlayed=false;BK.vib([60,40,60]);BK.startSos(k,p.m,p.c);this.go('tunggu',p,{replace:true})},
 reason(r,t){BK.sos&&(BK.sos.reason=r);this.root.querySelectorAll('.sg .chip').forEach(c=>c.classList.toggle('on',c===t));BK.bus.emit('sos:reason')},
 simYes(){BK.resolveSos(true)},
 simNo(){BK.resolveSos(false)},
 toDD(p){toDD(this,p)},
 payDD(p){this._okPlayed=false;const k=kurangOf(p);BK.finishPay(this,p,{darurat:k})},
 payRed(){this._okPlayed=false;const r=this._red,tot=this._pb._tot;BK.finishPay(this,{m:r.m,c:r.c,d:r.d,a:tot},null)},
 nabung(a){
  S.moved+=a;S.celengan+=a;S.savedCount=(S.savedCount||0)+1;S.savedTodayAmt=(S.savedTodayAmt||0)+a;
  this._celOkPlayed=false;
  BK.commit();
  this.go('celenganOk',{a},{replace:true});
 },
 misiSub(sub){this._misiSub=sub;if(this.cur&&this.cur.p)this.cur.p.sub=sub;this.refresh()},
 claimQ(id){
  const res=BK.claimQuest(id,this);
  if(!res)return;
  if(res.leveledUp)this.toast(`Naik Level ${res.newLv}! Tema toples baru terbuka`);
  else if(res.rankedUp)this.toast(`Keren! Naik ke Peringkat #${res.newRank}`);
  this.refresh();
 },
 setTheme(k){
  const t=BK.THEMES[k];if(!t)return;
  if(!S.unlockedThemes.includes(k)){Snd.warn();return this.toast(`Terbuka di Level ${t.lv}`)}
  S.activeTheme=k;BK.commit();Snd.pop();this.toast(`Tema toples: ${t.name}`);
 },
 claimFamily(){
  BK.claimFamilyReward();
  Snd.ok();BK.burstAt(this.root,65,true);
  this.toast('Klaim hadiah terkirim ke Ibu!');
  this.refresh();
 },
 tryWithdraw(){
  if(S.celengan>=S.goal||(S.unlockReq&&S.unlockReq.status==='approved')){
   return this.toast('Tabungan sudah siap dicairkan bersama Ibu');
  }
  Snd.warn();
  const waiting=S.unlockReq&&S.unlockReq.status==='wait';
  this.openSheet({
   html:`<div class="c">
    ${mas('celengan_worried',120)}
    <h3 style="font-size:19px;margin-top:4px">Tabungan Sedang Terkunci</h3>
    <p class="sub" style="font-size:13.5px;margin-top:6px;padding:0 6px">Tabungan ini sedang terkunci biar <b>${S.goalName}</b>-mu cepat kebeli! Uang di celengan tidak bisa diambil sendiri sebelum target penuh.</p>
    <div class="mt" style="display:flex;flex-direction:column;gap:9px">
     <button class="btn green" data-close-sheet>Tetap Kunci Tabunganku</button>
     <button class="btn sm" data-act="reqUnlock" ${waiting?'disabled':''}>${ic('unlock')}${waiting?'Permintaan Sudah Terkirim ke Ibu':'Minta Izin Buka Kunci ke Ibu'}</button>
    </div>
   </div>`
  });
 },
 reqUnlock(){
  BK.requestUnlock();
  this.closeSheet();
  this.toast('Izin buka kunci dikirim ke Ibu');
  this.refresh();
 }
};
})();

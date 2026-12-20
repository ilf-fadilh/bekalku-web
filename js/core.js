/* BekalKu prototype web v3: core (state, gamifikasi, suara, efek, mesin layar, antrean notifikasi, bottom sheet) */
(function(){
'use strict';
const BK=window.BK={screens:{anak:{},ibu:{}},phones:{}};
const $=(s,r)=>(r||document).querySelector(s);
const rp=n=>'Rp'+Math.round(n).toLocaleString('id-ID');
BK.$=$;BK.rp=rp;

/* ---------- state ---------- */
const KEY='bekalku_web_v3';
const DEF=()=>({
 jatah:50000,used:22000,moved:0,thr:80,
 sosLimit:20000,sosUsed:0,sosMaxCount:2,sosCount:0,
 darurat:10000,daruratMax:10000,blokirGame:true,
 celengan:35000,goal:150000,goalName:'Sepeda lipat',
 thrNotified:false,notifs:0,
 tx:[
  {m:'Kantin sekolah',c:'jajan',a:8000,d:'Senin'},
  {m:'Alfamart',c:'jajan',a:6000,d:'Selasa'},
  {m:'Fotokopi',c:'alat',a:8000,d:'Rabu'}
 ],
 reqs:[],
 xp:320,streak:4,
 activeTheme:'klasik',
 unlockedThemes:['klasik','hutan'],
 familyReward:{targetXp:500,title:'Pilih menu makan akhir pekan',claimed:false,sentToIbu:false,approvedByIbu:false},
 savedCount:0,savedTodayAmt:0,controlledPayCount:0,
 questsClaimed:{},
 unlockReq:null
});

function hydrate(raw){
 const d=DEF();
 if(!raw||typeof raw!=='object')return d;
 const out=Object.assign(d,raw);
 out.familyReward=Object.assign(DEF().familyReward,raw.familyReward||{});
 out.questsClaimed=Object.assign({},raw.questsClaimed||{});
 out.unlockedThemes=Array.isArray(raw.unlockedThemes)&&raw.unlockedThemes.length?raw.unlockedThemes.slice():['klasik','hutan'];
 out.tx=Array.isArray(raw.tx)?raw.tx:DEF().tx;
 out.reqs=Array.isArray(raw.reqs)?raw.reqs:[];
 return out;
}

let S;
try{S=hydrate(JSON.parse(localStorage.getItem(KEY)||'null'))}catch(e){S=DEF()}
BK.S=S;
BK.sos=null; // permintaan SOS aktif (hanya di memori)
BK._lastRank=null;

const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const bus={
 h:{},
 on(e,f){(this.h[e]=this.h[e]||[]).push(f)},
 off(e,f){if(!this.h[e])return;this.h[e]=this.h[e].filter(x=>x!==f)},
 emit(e,d){(this.h[e]||[]).slice().forEach(f=>f(d))}
};
BK.bus=bus;
BK.commit=()=>{BK.syncThemes();save();bus.emit('state')};

BK.reset=(preset)=>{
 Object.keys(S).forEach(k=>delete S[k]);
 Object.assign(S,DEF());
 BK.sos=null;
 BK._lastRank=null;
 if(preset==='kecil'||preset==='ddhabis'||preset==='soshabis'){
  S.used=40000;
  S.thrNotified=true;
  S.notifs=1;
  S.tx.unshift({m:'Toko alat tulis',c:'alat',a:18000,d:'Kamis'});
  if(preset==='ddhabis')S.darurat=0;
  if(preset==='soshabis')S.sosCount=S.sosMaxCount;
 }
 BK.commit();
 bus.emit('reset');
};

BK.sisa=()=>Math.max(0,S.jatah-S.used-S.moved);
BK.pct=()=>S.jatah>0?S.used/S.jatah:0;
BK.sosLeft=()=>Math.max(0,S.sosLimit-S.sosUsed);
BK.sosCountLeft=()=>Math.max(0,S.sosMaxCount-S.sosCount);
BK.canUseSos=k=>S.sosLimit>0&&BK.sosLeft()>=k&&S.sosCount<S.sosMaxCount;
BK.zona=()=>{
 const p=BK.pct(),s=BK.sisa();
 if(s<=0)return{k:'r',t:'Jatah habis',s:'Habis',m:'celengan_worried'};
 if(p>=S.thr/100)return{k:'r',t:'Batas '+S.thr+'%',s:'Batas '+S.thr+'%',m:'koin_sad'};
 if(p>=(S.thr-20)/100)return{k:'w',t:'Hati-hati',s:'Hati-hati',m:'koin_proud'};
 return{k:'',t:'Aman',s:'Aman',m:'koin_excited'};
};

const HARI=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
BK.today=()=>HARI[new Date().getDay()];
BK.dateStr=()=>new Date().toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long'});
BK.CAT={jajan:'Jajan',alat:'Alat tulis',hiburan:'Hiburan',lain:'Lainnya'};

/* ---------- gamifikasi, tema, leaderboard ---------- */
BK.LEVELS=[
 {lv:1,name:'Penabung Pemula',min:0,next:200,theme:'klasik'},
 {lv:2,name:'Penjaga Koin',min:200,next:450,theme:'hutan'},
 {lv:3,name:'Kapten Celengan',min:450,next:750,theme:'galaksi'},
 {lv:4,name:'Master Hemat',min:750,next:1000,theme:'permen'}
];
BK.THEMES={
 klasik:{name:'Klasik',lv:1,dot:'#C5B4FC'},
 hutan:{name:'Hutan',lv:2,dot:'#34D38B'},
 galaksi:{name:'Galaksi',lv:3,dot:'#6E56CF'},
 permen:{name:'Permen',lv:4,dot:'#FF82B8'}
};
BK.levelInfo=xp=>{
 const x=xp!==undefined?xp:S.xp;
 let cur=BK.LEVELS[0];
 for(const l of BK.LEVELS)if(x>=l.min)cur=l;
 const isMax=cur.lv===BK.LEVELS.length;
 const span=Math.max(1,cur.next-cur.min);
 const pct=isMax?Math.min(100,Math.round(((x-cur.min)/250)*100)):Math.min(100,Math.max(0,Math.round(((x-cur.min)/span)*100)));
 const toNext=isMax?0:Math.max(0,cur.next-x);
 return Object.assign({},cur,{pct,toNext,isMax});
};
BK.syncThemes=()=>{
 const lv=BK.levelInfo(S.xp).lv;
 BK.LEVELS.forEach(l=>{if(l.lv<=lv&&!S.unlockedThemes.includes(l.theme))S.unlockedThemes.push(l.theme)});
};

BK.PEERS=[
 {id:'citra',name:'Citra',xp:430,streak:6,col:'#FF8EB8'},
 {id:'bima',name:'Bima',xp:390,streak:5,col:'#6BC5FF'},
 {id:'sasa',name:'Sasa',xp:300,streak:3,col:'#FFB84D'},
 {id:'rafi',name:'Rafi',xp:260,streak:3,col:'#7CE0B0'},
 {id:'dika',name:'Dika',xp:210,streak:2,col:'#BFA8FF'}
];
BK.leaderboard=()=>{
 const all=BK.PEERS.map(p=>Object.assign({},p,{me:false}))
  .concat([{id:'rino',name:'Rino',xp:S.xp,streak:S.streak,col:'#34D38B',me:true}]);
 all.sort((a,b)=>(b.xp-a.xp)||(b.me?1:0)-(a.me?1:0)||b.streak-a.streak);
 return all.map((p,i)=>Object.assign(p,{rank:i+1,lv:BK.levelInfo(p.xp).lv}));
};
BK.myRank=()=>{const f=BK.leaderboard().find(x=>x.me);return f?f.rank:1};

/* ---------- ikon medali Top 3 (konsisten di Beranda & Leaderboard) ---------- */
BK.rankBadge=(rank,size)=>{
 const s=size||28;
 if(rank===1||rank===2||rank===3){
  const pal={
   1:{fill:'#FFD43B',rim:'#E5A400',ribA:'#F2564B',ribB:'#8B6BFF',txt:'#663F00',hi:'#FFF5B8'},
   2:{fill:'#E2E8F0',rim:'#64748B',ribA:'#64748B',ribB:'#94A3B8',txt:'#334155',hi:'#FFFFFF'},
   3:{fill:'#F2B07B',rim:'#B45309',ribA:'#D97706',ribB:'#92400E',txt:'#5C2804',hi:'#FFE0C2'}
  }[rank];
  return`<span class="rank-medal r${rank}" style="width:${s}px;height:${Math.round(s*1.08)}px" aria-label="Peringkat ${rank}"><svg viewBox="0 0 28 30" width="${s}" height="${Math.round(s*1.08)}" fill="none"><path d="M9 1.5L13 11H8L4.5 1.5H9Z" fill="${pal.ribA}"/><path d="M19 1.5L15 11H20L23.5 1.5H19Z" fill="${pal.ribB}"/><circle cx="14" cy="18.5" r="9.5" fill="${pal.fill}" stroke="${pal.rim}" stroke-width="2"/><circle cx="14" cy="18.5" r="6.8" stroke="${pal.hi}" stroke-opacity="0.7" stroke-width="1.2"/><text x="14" y="22.4" text-anchor="middle" font-family="Poppins,system-ui,sans-serif" font-weight="700" font-size="11" fill="${pal.txt}">${rank}</text></svg></span>`;
 }
 return`<span class="rank-plain" aria-label="Peringkat ${rank}">#${rank}</span>`;
};

BK.getQuests=()=>{
 const saveTarget=Math.max(5000,Math.round(S.jatah*0.1));
 const claimed=S.questsClaimed||{};
 const make=(id,type,title,desc,xp,cur,max,ok,failed,failReason)=>({
  id,type,title,desc,xp,cur:Math.min(cur,max),max,
  status:claimed[id]?'claimed':(failed?'failed':(ok?'ready':'active')),
  failReason:failReason||''
 });
 return[
  make('d_safe','harian','Cek Toples & Zona Aman','Sisa jatah masih di zona aman.',25,
   (BK.pct()<S.thr/100&&BK.sisa()>0)?1:0,1,BK.pct()<S.thr/100&&BK.sisa()>0,false),
  make('d_save10','harian','Sisihkan ≥10% Jatah',`Tabung min. ${rp(saveTarget)} ke celengan.`,50,
   S.savedTodayAmt,saveTarget,S.savedTodayAmt>=saveTarget,false),
  make('d_pay','harian','Belanja Terkendali','Bayar QRIS pas dengan jatah.',35,
   S.controlledPayCount,1,S.controlledPayCount>=1,false),
  make('w_nosos','mingguan','Minggu Mandiri (0× SOS)','Seminggu penuh tanpa SOS.',150,
   S.sosCount===0?1:0,1,false,S.sosCount>0,'Gugur · SOS dipakai minggu ini.'),
  make('w_under80','mingguan',`Penjaga Batas (<${S.thr}%)`,`Belanja tetap di bawah ${S.thr}%.`,100,
   BK.pct()<S.thr/100?1:0,1,false,BK.pct()>=S.thr/100,`Melewati batas ${S.thr}%.`),
  make('w_lock2','mingguan','Kunci Tabungan 2×','Menabung 2 kali minggu ini.',80,
   S.savedCount,2,S.savedCount>=2,false)
 ];
};
BK.readyQuestCount=()=>BK.getQuests().filter(q=>q.status==='ready').length;

BK.claimQuest=(id,phone)=>{
 const q=BK.getQuests().find(x=>x.id===id);
 if(!q||q.status!=='ready')return null;
 const prevLv=BK.levelInfo(S.xp).lv;
 const prevRank=BK.myRank();
 S.questsClaimed[id]=true;
 S.xp+=q.xp;
 BK.syncThemes();
 const newLv=BK.levelInfo(S.xp).lv;
 const newRank=BK.myRank();
 const leveledUp=newLv>prevLv;
 const rankedUp=newRank<prevRank;
 if(rankedUp)BK._lastRank={from:prevRank,to:newRank,at:Date.now()};
 BK.commit();
 if(leveledUp){Snd.lvl();BK.vib([40,40,80])}else{Snd.xp();BK.vib([25,30,25])}
 if(phone){
  const sub=leveledUp?`Naik Level ${newLv}!`:(rankedUp?`Naik ke #${newRank}!`:q.title);
  phone.xpPop(q.xp,sub);
  BK.burstAt(phone.root,leveledUp?85:50,true);
 }else{
  BK.burst(innerWidth/2,innerHeight/3,leveledUp?85:50,true);
 }
 return{xp:q.xp,leveledUp,newLv,rankedUp,prevRank,newRank,title:q.title};
};

/* ---------- izin buka kunci celengan & hadiah keluarga ---------- */
BK.requestUnlock=()=>{
 if(S.unlockReq&&S.unlockReq.status==='wait')return;
 S.unlockReq={id:Date.now(),status:'wait',d:BK.today()};
 BK.commit();
 bus.emit('unlock:new');
};
BK.resolveUnlock=allow=>{
 if(!S.unlockReq||S.unlockReq.status!=='wait')return;
 S.unlockReq.status=allow?'approved':'rejected';
 BK.commit();
 bus.emit('unlock:done');
};
BK.claimFamilyReward=()=>{
 if(S.xp<S.familyReward.targetXp||S.familyReward.sentToIbu)return;
 S.familyReward.claimed=true;
 S.familyReward.sentToIbu=true;
 BK.commit();
 bus.emit('reward:claim');
};
BK.approveFamilyReward=()=>{
 if(!S.familyReward.sentToIbu||S.familyReward.approvedByIbu)return;
 S.familyReward.approvedByIbu=true;
 BK.commit();
 bus.emit('reward:approve');
};

/* ---------- suara (WebAudio, tanpa file) ---------- */
const Snd=BK.Snd={ctx:null,on:true,
 init(){if(!this.ctx){try{this.ctx=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(this.ctx&&this.ctx.state==='suspended')this.ctx.resume()},
 t(f,d,type,v,at,slide){if(!this.on||!this.ctx)return;const c=this.ctx,o=c.createOscillator(),g=c.createGain(),t0=c.currentTime+(at||0);
  o.type=type||'sine';o.frequency.setValueAtTime(f,t0);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t0+d);
  g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(v||.15,t0+.01);g.gain.exponentialRampToValueAtTime(.0001,t0+d);
  o.connect(g);g.connect(c.destination);o.start(t0);o.stop(t0+d+.02)},
 tap(){this.t(520,.06,'triangle',.09,0,760)},
 pop(){this.t(320,.12,'sine',.16,0,690)},
 clink(i){const b=1500+(i||0)*120;this.t(b,.18,'triangle',.11);this.t(b*1.5,.11,'sine',.05,.02)},
 ok(){[523,659,784,1047].forEach((f,i)=>this.t(f,.22,'triangle',.13,i*.08))},
 xp(){[659,880,1175].forEach((f,i)=>this.t(f,.18,'triangle',.12,i*.07))},
 lvl(){[523,659,784,1047,1319].forEach((f,i)=>this.t(f,.28,'triangle',.15,i*.08))},
 scan(){this.t(1200,.08,'square',.06);this.t(1800,.11,'square',.06,.09)},
 sos(){for(let i=0;i<3;i++){this.t(880,.13,'square',.08,i*.28);this.t(660,.13,'square',.08,i*.28+.14)}},
 ding(){this.t(988,.28,'sine',.14);this.t(1319,.36,'sine',.1,.11)},
 warn(){this.t(392,.16,'triangle',.13);this.t(330,.28,'triangle',.13,.15)},
 no(){this.t(300,.24,'sawtooth',.07,0,160)},
 tick(){this.t(1000,.04,'square',.04)}
};
BK.hasPeer=()=>false;
BK.vib=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};

/* ---------- efek: konfeti & hujan koin ---------- */
const cv=$('#fx'),cx=cv.getContext('2d');let parts=[],raf=0;
function size(){cv.width=innerWidth*devicePixelRatio;cv.height=innerHeight*devicePixelRatio}
addEventListener('resize',size);size();
BK.burst=(x,y,n,coins)=>{const cols=['#34D38B','#FF9636','#FFD84D','#8B6BFF','#FF82B8','#4DA3FF'];const dp=devicePixelRatio;
 for(let i=0;i<(n||70);i++){const a=Math.random()*Math.PI*2,sp=(4+Math.random()*9)*dp;
  parts.push({x:x*dp,y:y*dp,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-6*dp,r:(4+Math.random()*4.5)*dp,c:coins&&i%3===0?'coin':cols[i%cols.length],rot:Math.random()*6,vr:(Math.random()-.5)*.35,l:1})}
 if(!raf)loop()};
function loop(){cx.clearRect(0,0,cv.width,cv.height);const dp=devicePixelRatio;
 parts=parts.filter(p=>p.l>0&&p.y<cv.height+40);
 parts.forEach(p=>{p.vy+=.35*dp;p.x+=p.vx;p.y+=p.vy;p.vx*=.99;p.rot+=p.vr;p.l-=.009;cx.save();cx.translate(p.x,p.y);cx.rotate(p.rot);cx.globalAlpha=Math.min(1,p.l*2);
  if(p.c==='coin'){const R=p.r*1.25;const g=cx.createRadialGradient(-R*.3,-R*.3,R*.1,0,0,R);g.addColorStop(0,'#FFF9CE');g.addColorStop(.45,'#FFE066');g.addColorStop(.85,'#F5B82E');g.addColorStop(1,'#D68A04');cx.fillStyle=g;cx.strokeStyle='#C47F04';cx.lineWidth=1.5*dp;cx.beginPath();cx.arc(0,0,R,0,7);cx.fill();cx.stroke();cx.strokeStyle='rgba(176,108,0,0.35)';cx.lineWidth=1*dp;cx.beginPath();cx.arc(0,0,R*.72,0,7);cx.stroke();cx.fillStyle='rgba(255,255,255,0.8)';cx.beginPath();cx.ellipse(-R*.32,-R*.32,R*.28,R*.16,-.5,0,7);cx.fill()}
  else{cx.fillStyle=p.c;cx.fillRect(-p.r,-p.r/2,p.r*2,p.r)}cx.restore()});
 raf=parts.length?requestAnimationFrame(loop):0}
BK.burstAt=(el,n,coins)=>{const r=(el||document.body).getBoundingClientRect();BK.burst(r.left+r.width/2,r.top+r.height/3,n,coins)};

/* ---------- ikon ---------- */
const P={
 home:'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
 inbox:'M3 13l3-8h12l3 8v6H3zM3 13h5l1 3h6l1-3h5',
 chart:'M5 20V10M12 20V4M19 20v-7',
 sliders:'M4 7h10M18 7h2M4 17h2M10 17h10M14 4v6M6 14v6',
 scan:'M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M4 12h16',
 coin:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v10M9.5 9.5c0-1 1-1.5 2.5-1.5s2.5.6 2.5 1.6-1 1.4-2.5 1.8-2.5.8-2.5 1.8 1 1.6 2.5 1.6 2.5-.6 2.5-1.5',
 clock:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
 user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
 bell:'M6 17V11a6 6 0 1 1 12 0v6l2 2H4zM10 21h4',
 back:'M15 5l-7 7 7 7',
 plus:'M12 5v14M5 12h14',
 chev:'M9 5l7 7-7 7',
 star:'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
 wallet:'M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 7l2-3h12M16 14h2',
 shield:'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
 check:'M5 12l5 5 9-10',
 book:'M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h10',
 trophy:'M6 9H4a2 2 0 0 1-2-2V5h4M18 9h2a2 2 0 0 0 2-2V5h-4M6 4h12v5a6 6 0 0 1-12 0V4zM12 15v4M8 21h8M9 19h6',
 lock:'M5 11h14a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2zM8 11V7a4 4 0 0 1 8 0v4',
 unlock:'M5 11h14a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2zM8 11V7a4 4 0 0 1 7.4-2.1',
 flame:'M12 3c2 3 5 5.2 5 9a5 5 0 0 1-10 0c0-2 1-3.5 2-4.8 0 1.8 1 2.8 2 2.8-.6-2.2-.2-5 1-7z',
 gift:'M3 9h18v4H3zM5 13h14v8H5zM12 9v12M12 9c-1.5-3-5-3.5-5-1s3.5 1 5 1zm0 0c1.5-3 5-3.5 5-1s-3.5 1-5 1z',
 sparkle:'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z',
 crown:'M3 18l2-10 4.5 4L12 5l2.5 7L19 8l2 10H3z',
 alert:'M12 9v4M12 17h.01M10.3 3.9L2.2 18a2 2 0 0 0 1.7 3h16.2a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',
 palette:'M12 3a9 9 0 1 0 0 18h1.5a2.5 2.5 0 0 0 0-5H12a2 2 0 0 1 0-4h4.5A4.5 4.5 0 0 0 12 3zM7.5 10h.01M10 6.5h.01M14.5 6.5h.01',
 info:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 8h.01M11 12h1v4h1',
 close:'M6 6l12 12M18 6L6 18'
};
BK.ic=(n,c)=>`<svg viewBox="0 0 24 24" fill="none" stroke="${c||'currentColor'}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${P[n]||''}"/></svg>`;
BK.mas=(n,h,cls)=>`<div class="mas-wrap"><img class="mas ${cls||''}" src="assets/mas/${n}.png" height="${h}" style="max-height:${h}px;height:${h}px;width:auto" alt=""></div>`;

/* ---------- mesin layar (satu per HP) ---------- */
class Phone{
 constructor(root,role){
  this.root=root;this.role=role;this.stack=[];this.cl=[];this.cur=null;
  this.curPush=null;this.pushQ=[];
  root.innerHTML=`<div class="sb"><span class="clk"></span><span class="sb-r">5G<i></i></span></div><div class="view"></div><nav class="tabbar hide"></nav><div class="pushes"></div><div class="bs-wrap" hidden></div>`;
  this.view=$('.view',root);this.tabs=$('.tabbar',root);this.pushes=$('.pushes',root);this.bsWrap=$('.bs-wrap',root);
  this.clock();setInterval(()=>this.clock(),20000);
  root.addEventListener('click',e=>this.click(e));
 }
 clock(){const d=new Date();$('.clk',this.root).textContent=d.getHours().toString().padStart(2,'0')+'.'+d.getMinutes().toString().padStart(2,'0')}
 click(e){
  if(e.target.closest('[data-close-sheet]')||e.target===this.bsWrap){Snd.tap();return this.closeSheet()}
  const t=e.target.closest('[data-go],[data-act],[data-back]');if(!t||t.disabled)return;
  Snd.init();Snd.tap();
  if(t.dataset.back!==undefined)return this.back();
  const p=t.dataset.p!==undefined?JSON.parse(t.dataset.p):undefined;
  if(t.dataset.go)return this.go(t.dataset.go,p);
  const f=this.A&&this.A[t.dataset.act];if(f)f.call(this,p,t);
 }
 go(name,p,opts){
  opts=opts||{};this.closeSheet();this.runCl();
  const sc=BK.screens[this.role][name];if(!sc)return console.warn('no screen',name);
  if(sc.tab)this.stack=[];
  else if(!opts.back&&this.cur&&!opts.replace)this.stack.push(this.cur);
  this.cur={name,p};
  if(opts.reset)this.stack=[];
  this.paint(opts.back);
 }
 back(){const prev=this.stack.pop();if(!prev)return;this.closeSheet();this.runCl();this.cur=prev;this.paint(true)}
 home(){this.stack=[];this.go('home',undefined,{reset:true,replace:true})}
 paint(back){
  const sc=BK.screens[this.role][this.cur.name];
  const el=document.createElement('div');
  el.className='scr '+(sc.bg||'')+(sc.tab?'':' nt')+(back?' back':'');
  el.innerHTML=sc.html.call(this,this.cur.p||{});
  this.view.innerHTML='';this.view.appendChild(el);this.el=el;
  this.tabs.classList.toggle('hide',!sc.tab);
  if(sc.tab)this.drawTabs(sc.tab);
  if(sc.mount){const c=sc.mount.call(this,el,this.cur.p||{});if(c)this.cl.push(c)}
 }
 runCl(){this.cl.forEach(f=>{try{f()}catch(e){}});this.cl=[]}
 refresh(){
  const sc=this.cur&&BK.screens[this.role][this.cur.name];
  if(sc&&sc.live){
   const top=this.el.scrollTop;this.runCl();
   this.el.innerHTML=sc.html.call(this,this.cur.p||{});
   this.el.className=this.el.className.replace(' back','');
   this.el.style.animation='none';
   this.el.scrollTop=top;
   if(sc.mount){const c=sc.mount.call(this,this.el,this.cur.p||{});if(c)this.cl.push(c)}
  }
  if(sc&&sc.tab)this.drawTabs(sc.tab);
 }
 drawTabs(on){
  const T=this.role==='anak'
   ?[['home','home','Beranda'],['misi','trophy','Misi'],['bayar','scan','Bayar',1],['celengan','coin','Celengan'],['riwayat','clock','Riwayat']]
   :[['home','home','Beranda'],['permintaan','inbox','Permintaan'],['rekap','chart','Rekap'],['aturan','sliders','Aturan']];
  const qReady=this.role==='anak'?BK.readyQuestCount():0;
  const ibuPend=this.role==='ibu'?(
   (BK.sos&&BK.sos.status==='wait'?1:0)+
   (S.unlockReq&&S.unlockReq.status==='wait'?1:0)+
   (S.familyReward.sentToIbu&&!S.familyReward.approvedByIbu?1:0)
  ):0;
  this.tabs.innerHTML=T.map(t=>{
   let dot='';
   if(t[0]==='misi'&&qReady>0)dot=`<b class="dot">${qReady}</b>`;
   if(t[0]==='permintaan'&&ibuPend>0)dot=`<b class="dot">${ibuPend}</b>`;
   return`<button class="tab ${t[3]?'mid':''} ${t[0]===on?'on':''}" data-go="${t[0]}" data-p='{}'>${BK.ic(t[1])}<span>${t[2]}</span>${dot}</button>`;
  }).join('');
 }
 toast(m){
  this.root.querySelectorAll('.toast').forEach(x=>x.remove());
  const t=document.createElement('div');t.className='toast';t.textContent=m;
  this.root.appendChild(t);setTimeout(()=>t.remove(),2500);
 }
 xpPop(amt,sub){
  const d=document.createElement('div');d.className='xp-fly';
  d.innerHTML=`<b>+${amt} XP</b>${sub?`<span>${sub}</span>`:''}`;
  this.root.appendChild(d);
  setTimeout(()=>d.remove(),1850);
 }
 openSheet(opts){
  this.bsWrap.hidden=false;
  this.bsWrap.classList.remove('out');
  this.bsWrap.innerHTML=`<div class="bs-backdrop" data-close-sheet></div><div class="bs-panel" role="dialog"><div class="bs-handle"></div>${opts.html||''}</div>`;
 }
 closeSheet(){
  if(!this.bsWrap||this.bsWrap.hidden)return;
  this.bsWrap.classList.add('out');
  const w=this.bsWrap;
  setTimeout(()=>{if(w.classList.contains('out')){w.hidden=true;w.classList.remove('out');w.innerHTML=''}},220);
 }
 /* Priority Push Queue: maksimal 1 banner tampil agar tidak pernah bertumpuk */
 _showPushNow(entry){
  const {opts,ms}=entry;
  const d=document.createElement('div');
  d.className='push '+(opts.cls||'');
  d.innerHTML=opts.h;
  d.dataset.priority=String(entry.priority);
  this.pushes.innerHTML='';
  this.pushes.appendChild(d);
  let closed=false;
  const dismiss=()=>{
   if(closed)return;closed=true;
   if(this.curPush&&this.curPush.el===d){clearTimeout(this.curPush.timer);this.curPush=null}
   d.classList.add('out');
   setTimeout(()=>{
    d.remove();
    if(!this.curPush&&this.pushQ.length){
     this.pushQ.sort((a,b)=>b.priority-a.priority);
     const next=this.pushQ.shift();
     this._showPushNow(next);
    }
   },280);
  };
  d.dismiss=dismiss;
  const timer=ms?setTimeout(dismiss,ms):0;
  this.curPush={el:d,priority:entry.priority,timer,dismiss};
  return d;
 }
 push(opts,ms){
  const entry={opts,ms:ms||0,priority:opts.priority||1};
  if(this.curPush){
   if(entry.priority>=this.curPush.priority){
    // Ganti langsung banner lama dengan prioritas lebih tinggi/sama (tidak bertumpuk)
    clearTimeout(this.curPush.timer);
    const old=this.curPush.el;
    this.curPush=null;
    old.remove();
    return this._showPushNow(entry);
   }
   this.pushQ.push(entry);
   return{dismiss:()=>{this.pushQ=this.pushQ.filter(x=>x!==entry)}};
  }
  return this._showPushNow(entry);
 }
 clearPushes(){
  if(this.curPush){clearTimeout(this.curPush.timer);this.curPush=null}
  this.pushQ=[];
  this.pushes.innerHTML='';
 }
 flash(){const f=document.createElement('div');f.className='flashr';this.root.appendChild(f);setTimeout(()=>f.remove(),2600)}
}
BK.Phone=Phone;

/* ---------- penghitung angka & animasi toples ---------- */
BK.countUp=(el,from,to,ms)=>{
 const t0=performance.now();
 (function f(t){
  const k=Math.min(1,(t-t0)/(ms||850)),e=1-Math.pow(1-k,3);
  el.textContent=rp(from+(to-from)*e);
  if(k<1)requestAnimationFrame(f);
 })(t0);
};
BK.NCOIN=20;
BK.jar=(frac,thrRemain,id)=>{
 const n=Math.max(0,Math.min(BK.NCOIN,Math.round(BK.NCOIN*frac)));
 return`<div class="jar th-${S.activeTheme||'klasik'}" id="${id||''}"><div class="lid"></div><div class="glass"><div class="shine"></div>${BK.coinsHTML(n)}</div>${thrRemain!=null?`<div class="ln" style="bottom:${Math.round(thrRemain*100)}%"><span class="ln-tag">batas</span></div>`:''}</div>`;
};
BK.coinsHTML=n=>{
 let h='';
 for(let i=0;i<n;i++){
  const r=Math.floor(i/4),c=i%4;
  h+=`<div class="cn" data-i="${i}" style="left:${6+c*21+(r%2?2:0)}px;bottom:${5+r*20}px"></div>`;
 }
 return h;
};
BK.shrinkJar=(jar,toFrac,ms)=>{
 if(!jar)return 0;
 const g=$('.glass',jar),have=g.querySelectorAll('.cn:not(.out)'),want=Math.max(0,Math.round(BK.NCOIN*toFrac));
 const drop=[...have].slice(want).reverse();
 drop.forEach((c,i)=>setTimeout(()=>{c.classList.add('out');Snd.clink(i)},i*(ms||900)/Math.max(1,drop.length)));
 return drop.length;
};
BK.growJar=(jar,toFrac)=>{
 if(!jar)return;
 const g=$('.glass',jar),have=g.querySelectorAll('.cn').length,want=Math.min(BK.NCOIN,Math.round(BK.NCOIN*toFrac));
 g.insertAdjacentHTML('beforeend',BK.coinsHTML(want).split('</div>').slice(have,want).map(x=>x+'</div>').join('').replace(/class="cn"/g,'class="cn in"'));
};
BK.flashP=n=>{
 document.querySelectorAll('#pchips button').forEach(b=>b.classList.toggle('on',+b.dataset.p===n));
 clearTimeout(BK._pt);
 BK._pt=setTimeout(()=>document.querySelectorAll('#pchips button').forEach(b=>b.classList.remove('on')),6000);
};

/* ---------- logika bisnis bersama ---------- */
BK.pay=function(m,cat,amt,extra){
 const sisaB=BK.sisa(),pctB=BK.pct();
 const own=Math.min(amt,sisaB);
 S.used+=own;
 if(!extra)S.controlledPayCount=(S.controlledPayCount||0)+1;
 S.tx.unshift({m,c:cat,a:amt,d:BK.today(),x:extra||null});
 if(extra&&extra.sos)S.sosUsed+=extra.sos;
 if(extra&&extra.darurat)S.darurat=Math.max(0,S.darurat-extra.darurat);
 let hit=false;
 if(!S.thrNotified&&BK.pct()>=S.thr/100){S.thrNotified=true;hit=true;BK.notifyThreshold()}
 BK.commit();
 return{hit,pctB,sisaB};
};
BK.notifyThreshold=()=>{S.notifs++;BK.commit();BK.showThr()};
BK.showThr=()=>{
 const ibu=BK.phones.ibu;if(!ibu)return;
 BK.Snd.ding();BK.vib([70]);BK.flashP(1);BK.alertOther('ibu');
 const pc=Math.round(BK.pct()*100);
 const d=ibu.push({
  priority:2,
  cls:'thrp',
  h:`<div class="h"><i>B</i><span>BekalKu · sekarang</span></div>
     <div class="m"><div><b class="t">Rino sudah memakai ${pc}% jatah</b>
     <p>Sisa ${rp(BK.sisa())}. Rekap kategori siap dilihat.</p></div></div>
     <div class="a"><button class="btn sm" data-act="closeP">Nanti</button><button class="btn sm green" data-act="toRekap">Lihat rekap</button></div>`
 },9000);
 if(d&&d.addEventListener)d.addEventListener('click',e=>{const b=e.target.closest('button');if(b)d.dismiss()});
 BK.threshPush=d;
};
BK.alertOther=r=>{
 document.querySelectorAll('.rolebar button').forEach(b=>{
  if(b.dataset.r===r&&!b.classList.contains('on'))b.querySelector('i').classList.add('show');
 });
};
BK.startSos=function(amt,merchant,cat){
 BK.sos={id:Date.now(),amt,m:merchant,cat,reason:'',status:'wait',t0:Date.now(),dur:15000};
 bus.emit('sos:new');
 BK.flashP(3);
 const L=document.getElementById('link');
 if(L){L.classList.add('go');setTimeout(()=>L.classList.remove('go'),2500)}
};
BK.resolveSos=function(ok){
 const q=BK.sos;if(!q||q.status!=='wait')return;
 q.status=ok?'approved':'rejected';
 if(ok)S.sosCount=(S.sosCount||0)+1;
 S.reqs.unshift({m:q.m,a:q.amt,r:q.reason,s:q.status,d:BK.today()});
 BK.commit();
 bus.emit('sos:done');
};
setInterval(()=>{
 const q=BK.sos;
 if(q&&q.status==='wait'&&Date.now()-q.t0>=q.dur){
  q.status='timeout';
  S.reqs.unshift({m:q.m,a:q.amt,r:q.reason,s:'timeout',d:BK.today()});
  BK.commit();
  bus.emit('sos:done');
 }
},200);
})();

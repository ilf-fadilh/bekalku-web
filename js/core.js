/* BekalKu prototype web: core (state, suara, efek, mesin layar) */
(function(){
'use strict';
const BK=window.BK={screens:{anak:{},ibu:{}},phones:{}};
const $=(s,r)=>(r||document).querySelector(s);
const rp=n=>'Rp'+Math.round(n).toLocaleString('id-ID');
BK.$=$;BK.rp=rp;

/* ---------- state ---------- */
const KEY='bekalku_web_v1';
const DEF=()=>({jatah:50000,used:22000,moved:0,thr:80,sosLimit:20000,sosUsed:0,darurat:10000,daruratMax:10000,blokirGame:true,
 celengan:35000,goal:150000,goalName:'Sepeda lipat',thrNotified:false,notifs:0,
 tx:[{m:'Kantin sekolah',c:'jajan',a:8000,d:'Senin'},{m:'Alfamart',c:'jajan',a:6000,d:'Selasa'},{m:'Fotokopi',c:'alat',a:8000,d:'Rabu'}],
 reqs:[]});
let S;
try{S=Object.assign(DEF(),JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){S=DEF()}
BK.S=S;
BK.sos=null; // permintaan SOS aktif (hanya di memori)
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const bus={h:{},on(e,f){(this.h[e]=this.h[e]||[]).push(f)},emit(e,d){(this.h[e]||[]).forEach(f=>f(d))}};
BK.bus=bus;
BK.commit=()=>{save();bus.emit('state')};
BK.reset=(preset)=>{Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,DEF());BK.sos=null;
 if(preset==='kecil'||preset==='ddhabis'){S.used=40000;S.thrNotified=true;S.tx.unshift({m:'Toko alat tulis',c:'alat',a:18000,d:'Kamis'});if(preset==='ddhabis')S.darurat=0}
 BK.commit();bus.emit('reset')};
BK.sisa=()=>Math.max(0,S.jatah-S.used-S.moved);
BK.pct=()=>S.used/S.jatah;
BK.sosLeft=()=>Math.max(0,S.sosLimit-S.sosUsed);
BK.zona=()=>{const p=BK.pct(),s=BK.sisa();
 if(s<=0)return{k:'r',t:'Jatah habis',s:'Habis',m:'celengan_worried'};
 if(p>=S.thr/100)return{k:'r',t:'Sudah menyentuh batas',s:'Batas',m:'koin_sad'};
 if(p>=(S.thr-20)/100)return{k:'w',t:'Mulai hati-hati',s:'Hati-hati',m:'koin_proud'};
 return{k:'',t:'Aman, santai saja',s:'Aman',m:'koin_excited'}};
const HARI=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
BK.today=()=>HARI[new Date().getDay()];
BK.dateStr=()=>new Date().toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long'});
BK.CAT={jajan:'Jajan',alat:'Alat tulis',hiburan:'Hiburan',lain:'Lainnya'};

/* ---------- suara (WebAudio, tanpa file) ---------- */
const Snd=BK.Snd={ctx:null,on:true,
 init(){if(!this.ctx){try{this.ctx=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(this.ctx&&this.ctx.state==='suspended')this.ctx.resume()},
 t(f,d,type,v,at,slide){if(!this.on||!this.ctx)return;const c=this.ctx,o=c.createOscillator(),g=c.createGain(),t0=c.currentTime+(at||0);
  o.type=type||'sine';o.frequency.setValueAtTime(f,t0);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t0+d);
  g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(v||.15,t0+.01);g.gain.exponentialRampToValueAtTime(.0001,t0+d);
  o.connect(g);g.connect(c.destination);o.start(t0);o.stop(t0+d+.02)},
 tap(){this.t(520,.07,'triangle',.1,0,780)},
 pop(){this.t(300,.12,'sine',.18,0,700)},
 clink(i){const b=1500+(i||0)*130;this.t(b,.18,'triangle',.12);this.t(b*1.5,.12,'sine',.06,.02)},
 ok(){[523,659,784,1047].forEach((f,i)=>this.t(f,.22,'triangle',.14,i*.09))},
 scan(){this.t(1200,.09,'square',.07);this.t(1800,.12,'square',.07,.1)},
 sos(){for(let i=0;i<3;i++){this.t(880,.14,'square',.09,i*.3);this.t(660,.14,'square',.09,i*.3+.15)}},
 ding(){this.t(988,.3,'sine',.16);this.t(1319,.4,'sine',.12,.12)},
 warn(){this.t(392,.18,'triangle',.14);this.t(330,.3,'triangle',.14,.16)},
 no(){this.t(300,.25,'sawtooth',.08,0,160)},
 tick(){this.t(1000,.04,'square',.05)}};
BK.vib=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};

/* ---------- efek: konfeti & hujan koin ---------- */
const cv=$('#fx'),cx=cv.getContext('2d');let parts=[],raf=0;
function size(){cv.width=innerWidth*devicePixelRatio;cv.height=innerHeight*devicePixelRatio}
addEventListener('resize',size);size();
BK.burst=(x,y,n,coins)=>{const cols=['#39D98A','#FF983A','#FFE042','#C5B4FC','#FF9FB8','#4B7BF5'];const dp=devicePixelRatio;
 for(let i=0;i<(n||70);i++){const a=Math.random()*Math.PI*2,sp=(4+Math.random()*9)*dp;
  parts.push({x:x*dp,y:y*dp,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-6*dp,r:(4+Math.random()*5)*dp,c:coins&&i%2?'coin':cols[i%cols.length],rot:Math.random()*6,vr:(Math.random()-.5)*.4,l:1})}
 if(!raf)loop()};
function loop(){cx.clearRect(0,0,cv.width,cv.height);const dp=devicePixelRatio;
 parts=parts.filter(p=>p.l>0&&p.y<cv.height+40);
 parts.forEach(p=>{p.vy+=.35*dp;p.x+=p.vx;p.y+=p.vy;p.vx*=.99;p.rot+=p.vr;p.l-=.008;cx.save();cx.translate(p.x,p.y);cx.rotate(p.rot);cx.globalAlpha=Math.min(1,p.l*2);
  if(p.c==='coin'){cx.fillStyle='#FFC93C';cx.strokeStyle='#B87800';cx.lineWidth=2*dp;cx.beginPath();cx.arc(0,0,p.r*1.3,0,7);cx.fill();cx.stroke()}
  else{cx.fillStyle=p.c;cx.fillRect(-p.r,-p.r/2,p.r*2,p.r)}cx.restore()});
 raf=parts.length?requestAnimationFrame(loop):0}
BK.burstAt=(el,n,coins)=>{const r=(el||document.body).getBoundingClientRect();BK.burst(r.left+r.width/2,r.top+r.height/2,n,coins)};

/* ---------- ikon ---------- */
const P={home:'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',inbox:'M3 13l3-8h12l3 8v6H3zM3 13h5l1 3h6l1-3h5',chart:'M5 20V10M12 20V4M19 20v-7',sliders:'M4 7h10M18 7h2M4 17h2M10 17h10M14 4v6M6 14v6',
 scan:'M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M4 12h16',coin:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v10M9.5 9.5c0-1 1-1.5 2.5-1.5s2.5.6 2.5 1.6-1 1.4-2.5 1.8-2.5.8-2.5 1.8 1 1.6 2.5 1.6 2.5-.6 2.5-1.5',
 clock:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',bell:'M6 17V11a6 6 0 1 1 12 0v6l2 2H4zM10 21h4',
 back:'M15 5l-7 7 7 7',plus:'M12 5v14M5 12h14',chev:'M9 5l7 7-7 7',star:'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',wallet:'M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 7l2-3h12M16 14h2',shield:'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',check:'M5 12l5 5 9-10',book:'M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h10'};
BK.ic=(n,c)=>`<svg viewBox="0 0 24 24" fill="none" stroke="${c||'currentColor'}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${P[n]||''}"/></svg>`;
BK.mas=(n,h,cls)=>`<img class="mas ${cls||''}" src="assets/mas/${n}.png" height="${h}" style="height:${h}px;width:auto" alt="">`;

/* ---------- mesin layar (satu per HP) ---------- */
class Phone{
 constructor(root,role){this.root=root;this.role=role;this.stack=[];this.cl=[];this.cur=null;
  root.innerHTML=`<div class="sb"><span class="clk"></span><span>5G<i></i></span></div><div class="view"></div><nav class="tabbar hide"></nav><div class="pushes"></div>`;
  this.view=$('.view',root);this.tabs=$('.tabbar',root);this.pushes=$('.pushes',root);
  this.clock();setInterval(()=>this.clock(),20000);
  root.addEventListener('click',e=>this.click(e));}
 clock(){const d=new Date();$('.clk',this.root).textContent=d.getHours().toString().padStart(2,'0')+'.'+d.getMinutes().toString().padStart(2,'0')}
 click(e){const t=e.target.closest('[data-go],[data-act],[data-back]');if(!t||t.disabled)return;Snd.init();Snd.tap();
  if(t.dataset.back!==undefined)return this.back();
  const p=t.dataset.p!==undefined?JSON.parse(t.dataset.p):undefined;
  if(t.dataset.go)return this.go(t.dataset.go,p);
  const f=this.A&&this.A[t.dataset.act];if(f)f.call(this,p,t)}
 go(name,p,opts){opts=opts||{};this.runCl();const sc=BK.screens[this.role][name];if(!sc)return console.warn('no screen',name);
  if(sc.tab)this.stack=[];else if(!opts.back&&this.cur&&!opts.replace)this.stack.push(this.cur);this.cur={name,p};
  if(opts.reset)this.stack=[];this.paint(opts.back);}
 back(){const prev=this.stack.pop();if(!prev)return;this.runCl();this.cur=prev;this.paint(true)}
 home(){this.stack=[];this.go(this.role==='anak'?'home':'home',undefined,{reset:true,replace:true})}
 paint(back){const sc=BK.screens[this.role][this.cur.name];const el=document.createElement('div');
  el.className='scr '+(sc.bg||'')+(sc.tab?'':' nt')+(back?' back':'');el.innerHTML=sc.html.call(this,this.cur.p||{});
  this.view.innerHTML='';this.view.appendChild(el);this.el=el;
  this.tabs.classList.toggle('hide',!sc.tab);if(sc.tab)this.drawTabs(sc.tab);
  if(sc.mount){const c=sc.mount.call(this,el,this.cur.p||{});if(c)this.cl.push(c)}}
 runCl(){this.cl.forEach(f=>{try{f()}catch(e){}});this.cl=[]}
 refresh(){const sc=this.cur&&BK.screens[this.role][this.cur.name];if(sc&&sc.live){const top=this.el.scrollTop;this.runCl();
  this.el.innerHTML=sc.html.call(this,this.cur.p||{});this.el.className=this.el.className.replace(' back','');this.el.style.animation='none';this.el.scrollTop=top;
  if(sc.mount){const c=sc.mount.call(this,this.el,this.cur.p||{});if(c)this.cl.push(c)}}
  if(sc&&sc.tab)this.drawTabs(sc.tab)}
 drawTabs(on){const T=this.role==='anak'?[['home','home','Beranda'],['celengan','coin','Celengan'],['bayar','scan','Bayar',1],['riwayat','clock','Riwayat'],['profil','user','Profil']]
   :[['home','home','Beranda'],['permintaan','inbox','Permintaan'],['rekap','chart','Rekap'],['aturan','sliders','Aturan']];
  const bd=this.role==='ibu'&&BK.sos&&BK.sos.status==='wait'?'<b class="dot">1</b>':'';
  this.tabs.innerHTML=T.map(t=>`<button class="tab ${t[3]?'mid':''} ${t[0]===on?'on':''}" data-go="${t[0]}" data-p='{}'>${BK.ic(t[1])}${t[2]}${t[0]==='permintaan'?bd:''}</button>`).join('')}
 toast(m){const t=document.createElement('div');t.className='toast';t.textContent=m;this.root.appendChild(t);setTimeout(()=>t.remove(),2400)}
 push(html,ms){const d=document.createElement('div');d.className='push '+(html.cls||'');d.innerHTML=html.h;this.pushes.appendChild(d);
  d.dismiss=()=>{d.classList.add('out');setTimeout(()=>d.remove(),350)};if(ms)setTimeout(d.dismiss,ms);return d}
 flash(){const f=document.createElement('div');f.className='flashr';this.root.appendChild(f);setTimeout(()=>f.remove(),3200)}
}
BK.Phone=Phone;

/* ---------- penghitung angka & animasi toples ---------- */
BK.countUp=(el,from,to,ms)=>{const t0=performance.now();(function f(t){const k=Math.min(1,(t-t0)/(ms||900)),e=1-Math.pow(1-k,3);el.textContent=rp(from+(to-from)*e);if(k<1)requestAnimationFrame(f)})(t0)};
BK.NCOIN=20;
BK.jar=(frac,thrRemain,id)=>{const n=Math.round(BK.NCOIN*frac);return`<div class="jar" id="${id||''}"><div class="lid"></div><div class="glass">${BK.coinsHTML(n)}</div>${thrRemain!=null?`<div class="ln" style="bottom:${Math.round(thrRemain*100)}%"></div>`:''}</div>`};
BK.coinsHTML=n=>{let h='';for(let i=0;i<n;i++){const r=Math.floor(i/4),c=i%4;h+=`<div class="cn" data-i="${i}" style="left:${4+c*23+(r%2?4:0)}px;bottom:${3+r*20}px">B</div>`}return h};
BK.shrinkJar=(jar,toFrac,ms)=>{const g=$('.glass',jar),have=g.querySelectorAll('.cn:not(.out)'),want=Math.round(BK.NCOIN*toFrac);
 const drop=[...have].slice(want).reverse();drop.forEach((c,i)=>setTimeout(()=>{c.classList.add('out');Snd.clink(i)},i*(ms||900)/Math.max(1,drop.length)));
 return drop.length};
BK.growJar=(jar,toFrac)=>{const g=$('.glass',jar),have=g.querySelectorAll('.cn').length,want=Math.round(BK.NCOIN*toFrac);
 g.insertAdjacentHTML('beforeend',BK.coinsHTML(want).split('</div>').slice(have,want).map(x=>x+'</div>').join('').replace(/class="cn"/g,'class="cn in"'))};
BK.flashP=n=>{document.querySelectorAll('#pchips button').forEach(b=>b.classList.toggle('on',+b.dataset.p===n));clearTimeout(BK._pt);BK._pt=setTimeout(()=>document.querySelectorAll('#pchips button').forEach(b=>b.classList.remove('on')),6000)};

/* ---------- logika bisnis bersama ---------- */
BK.pay=function(m,cat,amt,extra){ // extra: {sos:n,darurat:n}
 const sisaB=BK.sisa(),pctB=BK.pct();const own=Math.min(amt,sisaB);
 S.used+=own;S.tx.unshift({m,c:cat,a:amt,d:BK.today(),x:extra||null});
 if(extra&&extra.sos)S.sosUsed+=extra.sos;if(extra&&extra.darurat)S.darurat=Math.max(0,S.darurat-extra.darurat);
 let hit=false;
 if(!S.thrNotified&&BK.pct()>=S.thr/100){S.thrNotified=true;hit=true;BK.notifyThreshold()}
 BK.commit();return{hit,pctB,sisaB}};
BK.notifyThreshold=()=>{S.notifs++;BK.commit();const ibu=BK.phones.ibu;if(!ibu)return;BK.Snd.ding();BK.vib([80]);BK.flashP(1);BK.alertOther('ibu');
 const pc=Math.round(BK.pct()*100);
 const d=ibu.push({h:`<div class="h"><i>B</i>BekalKu · sekarang</div><div class="m"><div><b class="t">Rino sudah memakai ${pc}% jatah</b><p>Sisa ${rp(BK.sisa())} untuk minggu ini. Rekap per kategori sudah siap, tidak perlu menanyai Rino satu per satu.</p></div></div><div class="a"><button class="btn sm" data-act="closeP">Nanti</button><button class="btn sm green" data-act="toRekap">Lihat rekap</button></div>`},9000);
 d.addEventListener('click',e=>{const b=e.target.closest('button');if(b)d.dismiss()});BK.threshPush=d};
BK.alertOther=r=>{document.querySelectorAll('.rolebar button').forEach(b=>{if(b.dataset.r===r&&!b.classList.contains('on'))b.querySelector('i').classList.add('show')})};
BK.startSos=function(amt,merchant,cat){BK.sos={id:Date.now(),amt,m:merchant,cat,reason:'',status:'wait',t0:Date.now(),dur:15000};bus.emit('sos:new');
 BK.flashP(3);document.getElementById('link').classList.add('go');setTimeout(()=>document.getElementById('link').classList.remove('go'),2500)};
BK.resolveSos=function(ok){const q=BK.sos;if(!q||q.status!=='wait')return;q.status=ok?'approved':'rejected';
 S.reqs.unshift({m:q.m,a:q.amt,r:q.reason,s:q.status,d:BK.today()});BK.commit();bus.emit('sos:done')};
setInterval(()=>{const q=BK.sos;if(q&&q.status==='wait'&&Date.now()-q.t0>=q.dur){q.status='timeout';S.reqs.unshift({m:q.m,a:q.amt,r:q.reason,s:'timeout',d:BK.today()});BK.commit();bus.emit('sos:done')}},200);
})();

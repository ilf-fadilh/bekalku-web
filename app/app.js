(function(){
'use strict';
const {S,$,Snd}=BK;
const NAMA={anak:'Rino',ibu:'Ibu'};
const ph={anak:new BK.Phone($('#phone-anak'),'anak'),ibu:new BK.Phone($('#phone-ibu'),'ibu')};
ph.anak.A=BK.A_anak;ph.ibu.A=BK.A_ibu;Object.assign(BK.phones,ph);
function boot(){for(const p of Object.values(ph)){p.stack=[];p.cur=null;p.pushes.innerHTML='';p.go('home',{})}}
boot();
let role=null;
const other=()=>role==='anak'?'ibu':'anak';
const splash=$('#splash'),menu=$('#menu'),notif=$('#notif');
function enter(r){role=r;Snd.init();splash.hidden=true;splash.style.display='none';menu.hidden=notif.hidden=true;
 document.querySelectorAll('.dev').forEach(d=>d.classList.toggle('show',d.dataset.dev===r));
 $('#who').textContent=NAMA[r]+' ▾';$('#swap').textContent='Pindah ke akun '+NAMA[other()];ph[r].refresh()}
function logout(){role=null;menu.hidden=notif.hidden=true;splash.style.display=''}
document.querySelectorAll('[data-user]').forEach(b=>b.onclick=()=>{
 /* layar penuh di Android; iPhone lewat Layar Utama */
 const d=document.documentElement;if(matchMedia('(pointer:coarse)').matches&&d.requestFullscreen)d.requestFullscreen().catch(()=>{});
 Snd.init();Snd.ok();enter(b.dataset.user)});
$('#who').onclick=()=>menu.hidden=false;
menu.onclick=e=>{if(e.target===menu)menu.hidden=true};
$('#swap').onclick=()=>enter(other());
$('#out').onclick=logout;
$('#reset').onclick=()=>{menu.hidden=true;BK.reset()};
$('#snd').onclick=function(){Snd.init();Snd.on=!Snd.on;this.textContent='Suara: '+(Snd.on?'nyala':'mati')};

/* pemberitahuan untuk akun yang sedang tidak dibuka */
let nt=0;
BK.alertOther=r=>{if(!role||r===role)return;notif.textContent='Notifikasi baru untuk '+NAMA[r]+'. Ketuk untuk buka';notif.hidden=false;clearTimeout(nt);nt=setTimeout(()=>notif.hidden=true,14000)};
notif.onclick=()=>enter(other());

/* sinkron antar jendela (split screen, browser yang sama) */
const ch='BroadcastChannel' in window?new BroadcastChannel('bekalku'):null;
let mute=false,lastNew=0,lastDone=0;
const send=t=>{if(ch)ch.postMessage({t,S:Object.assign({},S),sos:BK.sos&&Object.assign({},BK.sos)})};
BK.bus.on('state',()=>{ph.anak.refresh();ph.ibu.refresh();if(!mute)send('state')});
BK.bus.on('reset',()=>{notif.hidden=true;boot();if(!mute)send('reset')});
BK.bus.on('sos:new',()=>{if(BK.sos.id!==lastNew){lastNew=BK.sos.id;send('sos:new')}});
BK.bus.on('sos:reason',()=>{if(!mute)send('sos:reason')});
BK.bus.on('sos:done',()=>{if(BK.sos.id!==lastDone){lastDone=BK.sos.id;send('sos:done')}});
if(ch)ch.onmessage=({data:m})=>{
 const before=S.notifs;Object.assign(S,m.S);
 if(!m.sos)BK.sos=null;else if(BK.sos&&BK.sos.id===m.sos.id)Object.assign(BK.sos,m.sos);else BK.sos=m.sos;
 if(m.t==='sos:done'){if(BK.sos&&lastDone!==BK.sos.id){lastDone=BK.sos.id;BK.bus.emit('sos:done')}return}
 mute=true;
 if(m.t==='sos:new'){lastNew=BK.sos.id;BK.bus.emit('sos:new')}
 else if(m.t==='sos:reason')BK.bus.emit('sos:reason');
 else if(m.t==='reset')BK.bus.emit('reset');
 else{BK.bus.emit('state');if(S.notifs>before){S.notifs--;BK.notifyThreshold()}}
 mute=false};

/* tombol kembali Android */
history.pushState(1,'');
addEventListener('popstate',()=>{if(!role)return history.back();history.pushState(1,'');
 const p=ph[role];if(!menu.hidden)menu.hidden=true;else if(p.stack.length)p.back();else if(p.cur.name!=='home')p.go('home',{});else logout()});

/* pasang ke layar utama */
let ev;addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;$('#install').hidden=false});
$('#install').onclick=()=>{ev&&ev.prompt();$('#install').hidden=true};
if(/iphone|ipad/i.test(navigator.userAgent)&&!navigator.standalone)$('#ios').hidden=false;
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
})();

/* BekalKu web v3: mode aplikasi (satu HP, pilih peran, sinkron antar jendela via BroadcastChannel) */
(function(){
'use strict';
const {S,$,Snd,mas}=BK;
const ch='BroadcastChannel' in window?new BroadcastChannel('bekalku'):null;
let rem=false,role=null,ph=null;
const post=m=>{if(!rem&&ch){try{ch.postMessage(m)}catch(e){}}};
BK.hasPeer=()=>Date.now()-(BK.peerAt||0)<6000;
const ss={get:k=>{try{return sessionStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{sessionStorage.setItem(k,v)}catch(e){}},del:k=>{try{sessionStorage.removeItem(k)}catch(e){}}};

BK.settingsHTML=()=>`<div class="card tight settings"><div style="padding:10px 2px 4px"><h3>Pengaturan</h3></div><div class="list">
 <button class="li" data-act="snd"><span class="t"><b>Suara</b><span>${Snd.on?'Menyala':'Mati'}</span></span><span class="sw ${Snd.on?'on':''}"></span></button>
 <button class="li" data-act="swap"><span class="t"><b>Ganti peran</b><span>Sekarang: ${role==='ibu'?'Orang tua':'Anak'}</span></span><span class="ch">${BK.ic('chev')}</span></button>
 <button class="li" data-act="rst"><span class="t"><b>Mulai ulang data</b><span>Kembali ke jatah awal Rp50.000 &amp; XP 320</span></span><span class="ch">${BK.ic('chev')}</span></button>
</div></div>`;

const extra={
 snd(){Snd.on=!Snd.on;if(Snd.on)Snd.tap();this.go(this.cur.name,this.cur.p,{replace:true})},
 swap(){ss.del('bk_role');location.href='app.html'},
 rst(){
  this.openSheet({
   html:`<div class="c">
    ${mas('uang_thinking',104)}
    <h3 style="font-size:19px;margin-top:4px">Mulai ulang data demo?</h3>
    <p class="sub" style="margin-top:6px">Jatah kembali ke Rp50.000, sisa Rp28.000, XP 320, dan kuota SOS kembali 0/2.</p>
    <div class="mt" style="display:flex;flex-direction:column;gap:9px">
     <button class="btn orange" data-act="confirmRst">Ya, mulai ulang</button>
     <button class="btn sm" data-close-sheet>Batal</button>
    </div>
   </div>`
  });
 },
 confirmRst(){this.closeSheet();BK.reset()}
};
Object.assign(BK.A_anak,extra);Object.assign(BK.A_ibu,extra);

if(ch){
 setInterval(()=>post({k:'ping',role}),2000);
 ch.onmessage=e=>{
  const m=e.data;if(!m)return;rem=true;
  try{
   if(m.k==='ping'){if(m.role!==role)BK.peerAt=Date.now()}
   else if(m.k==='state'){Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,m.S);BK.bus.emit('state')}
   else if(m.k==='reset'){Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,m.S);BK.sos=null;BK.bus.emit('reset')}
   else if(m.k==='sos'){BK.sos=m.sos;BK.sos.t0=Date.now();BK.bus.emit('sos:new')}
   else if(m.k==='sosdone'){if(BK.sos&&BK.sos.id===m.sos.id&&BK.sos.status==='wait'){BK.sos.status=m.sos.status;BK.sos.reason=m.sos.reason;BK.bus.emit('sos:done')}}
   else if(m.k==='reason'){if(BK.sos){BK.sos.reason=m.reason;BK.bus.emit('sos:reason')}}
   else if(m.k==='thr'){BK.showThr()}
   else if(m.k==='unlock:new'){BK.bus.emit('unlock:new')}
   else if(m.k==='unlock:done'){BK.bus.emit('unlock:done')}
   else if(m.k==='reward:claim'){BK.bus.emit('reward:claim')}
   else if(m.k==='reward:approve'){BK.bus.emit('reward:approve')}
  }finally{rem=false}
 };
 const oc=BK.commit;BK.commit=function(){oc();post({k:'state',S})};
 const ore=BK.reset;BK.reset=function(p){ore(p);post({k:'reset',S})};
 const ont=BK.notifyThreshold;BK.notifyThreshold=function(){ont();post({k:'thr'})};
 BK.bus.on('sos:new',()=>post({k:'sos',sos:BK.sos}));
 BK.bus.on('sos:done',()=>post({k:'sosdone',sos:BK.sos}));
 BK.bus.on('sos:reason',()=>post({k:'reason',reason:BK.sos&&BK.sos.reason}));
 BK.bus.on('unlock:new',()=>post({k:'unlock:new'}));
 BK.bus.on('unlock:done',()=>post({k:'unlock:done'}));
 BK.bus.on('reward:claim',()=>post({k:'reward:claim'}));
 BK.bus.on('reward:approve',()=>post({k:'reward:approve'}));
}

function start(r){
 role=r;ss.set('bk_role',r);$('#role').classList.add('out');
 ph=new BK.Phone($('#phone'),r);ph.A=r==='ibu'?BK.A_ibu:BK.A_anak;BK.phones[r]=ph;
 ph.go('home',{});
 BK.bus.on('state',()=>ph.refresh());
 BK.bus.on('reset',()=>{ph.clearPushes();ph.closeSheet();ph.stack=[];ph.cur=null;ph.go('home',{})});
 BK.bus.on('unlock:done',()=>{if(role==='anak'&&S.unlockReq){ph.toast(S.unlockReq.status==='approved'?'Ibu menyetujui izin buka kunci':'Ibu meminta celengan tetap dikunci');ph.refresh()}});
 BK.bus.on('reward:approve',()=>{if(role==='anak'){BK.Snd.lvl();BK.burstAt(ph.root,70,true);ph.toast('Ibu menyetujui hadiahmu!');ph.refresh()}});
 if(ch)ch.postMessage({k:'ping',role:r});
 BK.flashP=()=>{};BK.alertOther=()=>{};
}

const q=new URLSearchParams(location.search).get('role');
document.querySelectorAll('.rc').forEach(b=>b.addEventListener('click',()=>{Snd.init();Snd.ok();start(b.dataset.role)}));
$('#start').addEventListener('click',()=>{
 Snd.init();Snd.ok();BK.burst(innerWidth/2,innerHeight/2,55,true);
 const sp=$('#splash');sp.classList.add('out');setTimeout(()=>sp.remove(),500);
 const r=q||ss.get('bk_role');
 if(r==='ibu'||r==='anak')start(r);else $('#role').classList.remove('out');
});
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
})();

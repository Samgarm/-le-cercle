/* life27 — notifications fiables, défilement automatique (amis), confirmations de lecture, personnages dans les groupes (@nom), résumé de la semaine, mode économie de données, vitesse des vocaux */
(function(){
const $q=(s,r)=>(r||document).querySelector(s),$a=(s,r)=>[...(r||document).querySelectorAll(s)];
const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const inRC=()=>typeof openRC!=='undefined'&&openRC&&!(typeof openChat!=='undefined'&&openChat);
const online_=()=>typeof FR!=='undefined'&&FR.user;

/* ---------- 1. notifications ---------- */
const typeLabel=m=>({img:'📷 Photo',voice:'🎤 Message vocal',video:'🎥 Vidéo',file:'📎 '+(m&&m.name||'Fichier'),contact:'👤 Contact',loc:'📍 Position',poll:'📊 '+(m&&m.q||'Sondage'),evt:'📅 '+(m&&m.t||'Événement')})[m&&m.type]||(m&&m.t)||'Nouveau message';
const _fsend=frSend;frSend=async function(id,m){window.__lt=m;m.type==='text'&&m.t&&0;return _fsend(id,m)};
if(typeof notify==='function'){const _n=notify;notify=function(uid,title,body){const m=window.__lt;if(m&&m.type&&m.type!=='text'&&(body==='🎤 Vocal'||body==='📷 Photo'))body=typeLabel(m);return _n(uid,title,body)}}
/* se réabonner en silence à chaque ouverture (l'abonnement peut changer) */
async function resub(){try{if(!online_()||!('Notification' in window)||Notification.permission!=='granted'||!('serviceWorker' in navigator))return;
 const reg=await navigator.serviceWorker.ready;let sub=await reg.pushManager.getSubscription();
 if(!sub&&typeof VAPID_PUB!=='undefined'&&typeof u8==='function')sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:u8(VAPID_PUB)});
 if(sub)await FR.db.collection('users').doc(FR.user.uid).set({push:JSON.stringify(sub.toJSON())},{merge:true})}catch(e){}}
let tries=0;const iv=setInterval(()=>{if(online_()){resub();clearInterval(iv)}else if(++tries>30)clearInterval(iv)},2000);
/* bandeau d'invitation (une fois) */
function inviteNotif(){try{if(!online_()||!('Notification' in window)||Notification.permission!=='default'||localStorage.getItem('cercle.ninv')||$q('#ninv'))return;
 const d=document.createElement('div');d.id='ninv';d.innerHTML='<span>🔔 Active les notifications pour recevoir tes messages même quand l’application est fermée.</span><button data-act="Z" data-k="ninvgo">Activer</button><button class="x" data-act="Z" data-k="ninvno">✕</button>';document.body.appendChild(d)}catch(e){}}
ZA.ninvgo=async()=>{try{localStorage.setItem('cercle.ninv','1')}catch(e){}const b=$q('#ninv');b&&b.remove();try{await pushEnable()}catch(e){toast('Notifications impossibles ici')}};
ZA.ninvno=()=>{try{localStorage.setItem('cercle.ninv','1')}catch(e){}const b=$q('#ninv');b&&b.remove()};
setInterval(inviteNotif,4000);
/* pastille sur l'icône (nombre de non lus) */
setInterval(()=>{try{if(!navigator.setAppBadge||!online_())return;let n=0;Object.values(FR.chats||{}).forEach(c=>{try{n+=frUnread(c)||0}catch(e){}});n?navigator.setAppBadge(n):navigator.clearAppBadge()}catch(e){}},5000);
/* écran Notifications honnête */
EXT.ov.s_notif=function(){const p=('Notification' in window)?Notification.permission:'non pris en charge';
 const ok=p==='granted'&&S.set.push;
 setOv(page('Notifications','',`<div class="pad"><div class="nst ${ok?'ok':'ko'}"><b>${ok?'✅ Notifications actives':p==='denied'?'⛔ Bloquées dans le navigateur':'🔕 Pas encore activées'}</b><small>${ok?'Tu reçois tes messages même quand l’application est fermée.':p==='denied'?'Autorise-les dans les réglages du site (cadenas dans la barre d’adresse), puis reviens ici.':online_()?'Appuie sur le bouton pour les activer.':'Connecte-toi d’abord à ton compte Le Cercle.'}</small></div>
<button class="cta" data-act="Z" data-k="ninvgo" style="width:100%;margin:10px 0">🔔 Activer les notifications du téléphone</button>
<label class="chk"><input type="checkbox" ${S.set.notif?'checked':''} onchange="S.set.notif=this.checked;save()"> Bandeaux dans l’application</label>
<div class="sgrp"><button class="srow" data-act="dom" data-d="ntest"><i style="background:#f2a20c">🧪</i><span><b>Tester</b><small>Envoie-toi une notification de test</small></span><em>›</em></button></div>
<p class="note">Astuce Android : si les notifications arrivent en retard, va dans Paramètres du téléphone → Applications → Chrome (ou Le Cercle) → Batterie → « Sans restriction ».</p></div>`))};

/* ---------- 2. défilement automatique (discussions entre amis) ---------- */
let stick=0;const down=()=>{const b=$q('#rmsgs');if(b)b.scrollTop=b.scrollHeight};
const _fs2=frSend;frSend=async function(id,m){stick=Date.now()+2500;const r=await _fs2(id,m);stick=Date.now()+1500;setTimeout(down,50);return r};
setInterval(()=>{if(Date.now()<stick)down()},120);
const _ro=EXT.act.ropen;if(_ro)EXT.act.ropen=function(a,e){const r=_ro(a,e);stick=Date.now()+1800;return r};

/* ---------- 3. confirmations de lecture ---------- */
let lastRead=0;
function markRead(){try{if(!inRC()||!online_()||S.set.rread===0)return;const c=FR.chats[openRC];if(!c)return;const t=Date.now();if(t-lastRead<4000)return;
 const ms=FR.msgs[openRC]||[];if(!ms.length||ms[ms.length-1].from===FR.user.uid)return;lastRead=t;
 FR.db.collection('chats').doc(openRC).update({['reads.'+FR.user.uid]:t}).catch(()=>{})}catch(e){}}
setInterval(markRead,2500);
const tick=m=>{try{const c=FR.chats[openRC];if(!c||S.set.rread===0)return '<span class="tk">✓</span>';const r=c.reads||{};const seen=(c.members||[]).filter(u=>u!==FR.user.uid).some(u=>(r[u]||0)>=m.ts);return `<span class="tk ${seen?'seen':''}">${seen?'✓✓':'✓'}</span>`}catch(e){return ''}};
const _rb=rbub;rbub=function(m){
 if(m.type==='text'&&m.bot){const nm=E(m.fname||'Personnage');return `<div class="b th bot"><b class="who" style="color:#a78bfa">${nm} <small>personnage</small></b>${E(m.t||'').replace(/\n/g,'<br>')}<span class="tm">${hm(m.ts)}</span></div>`}
 let h=_rb(m);if(h&&m.from===FR.user.uid&&!/class="tk/.test(h))h=h.replace(/(<span class="tm">[^<]*)(<\/span>)/,'$1 '+tick(m)+'$2');return h};

/* ---------- 4. personnages dans les groupes : « @awa ta question » ---------- */
function findChar(txt){const mm=txt.match(/^@(\S+)\s+([\s\S]+)/);if(!mm)return null;const q=mm[1].toLowerCase();
 const ids=Object.keys(S.chats||{});for(const id of ids){try{const d=getDef(id);if(d&&d.name&&d.name.toLowerCase().replace(/\s+/g,'').startsWith(q))return{id,def:d,q:mm[2]}}catch(e){}}return null}
const _rs=EXT.act.rsend;
EXT.act.rsend=function(a,e){const i=$q('#rinp');const t=i?i.value.trim():'';const f=t&&findChar(t);
 if(!f)return _rs(a,e);
 i.value='';i.style.height='auto';
 frSend(openRC,{type:'text',t}).catch(er=>toast(frErr(er)));
 const chat=openRC,hist=(FR.msgs[chat]||[]).slice(-8).map(m=>(m.fname||'?')+' : '+(m.t||'['+m.type+']')).join('\n');
 const sp=sys(f.def,cst(f.id),'')+'\nTu es dans un groupe d’amis sur Le Cercle, avec de vraies personnes. Réponds en 1 ou 2 phrases courtes, naturelles, sans te présenter.';
 aiCall([{role:'system',content:sp},{role:'user',content:'Derniers messages du groupe :\n'+hist+'\n\nOn te demande : '+f.q}],{max:160}).then(r=>{const out=String(typeof r==='string'?r:(r&&(r.text||r.t||r.content))||'').trim();if(out)frSend(chat,{type:'text',t:out,bot:1,fname:f.def.name}).catch(()=>{})}).catch(()=>toast('Le personnage n’a pas pu répondre'))};
/* petite aide sous le champ */
setInterval(()=>{const i=$q('#rinp');if(i&&!i.dataset.h27){i.dataset.h27=1;i.placeholder='Message  (tape @awa pour faire parler un personnage)'}},1500);

/* ---------- 5. résumé de la semaine ---------- */
ZA.recap=function(){if(!online_())return toast('Connecte-toi à ton compte d’abord');
 const l=Object.values(FR.chats||{});if(!l.length)return toast('Aucune discussion entre amis pour l’instant');
 sheet(`<h3>Résumé de la semaine</h3><p class="note">Choisis une discussion :</p><div style="max-height:50vh;overflow:auto">${l.map(c=>`<button data-act="Z" data-k="recapgo" data-id="${E(c.id)}">${E(frTitle(c))}</button>`).join('')}</div><button class="ghost" data-act="closesheet">Fermer</button>`)};
ZA.recapgo=async a=>{const id=a.dataset.id;closeSheet();toast('Calcul en cours…');
 try{const s=await FR.db.collection('chats').doc(id).collection('m').where('ts','>',Date.now()-7*864e5).orderBy('ts').limit(600).get();
  const ms=s.docs.map(d=>d.data()).filter(m=>!['vote','rsvp'].includes(m.type)&&!m.bot);
  if(!ms.length)return toast('Aucun message cette semaine');
  const by={},hr={},em={};let photos=0,voc=0,long=null;
  ms.forEach(m=>{const n=m.fname||'?';by[n]=(by[n]||0)+1;const h=new Date(m.ts).getHours();hr[h]=(hr[h]||0)+1;if(m.type==='img')photos++;if(m.type==='voice')voc++;
   if(m.type==='text'){(m.t.match(/\p{Extended_Pictographic}/gu)||[]).forEach(x=>em[x]=(em[x]||0)+1);if(!long||m.t.length>long.t.length)long=m}});
  const top=(o)=>Object.entries(o).sort((x,y)=>y[1]-x[1]);const tk=top(by),th=top(hr)[0],te=top(em)[0],last=tk[tk.length-1];
  const ln=[`🏆 Bavard·e de la semaine : ${tk[0][0]} (${tk[0][1]} messages)`,tk.length>1?`🤫 Le plus discret : ${last[0]} (${last[1]})`:'',`💬 ${ms.length} messages · 📷 ${photos} photos · 🎤 ${voc} vocaux`,`⏰ Heure la plus animée : ${th[0]}h`,te?`😂 Emoji roi : ${te[0]} (${te[1]} fois)`:'',long&&long.t.length>60?`📜 Plus long message : ${long.fname||'?'} — « ${long.t.slice(0,90)}${long.t.length>90?'…':''} »`:''].filter(Boolean);
  window.__recap='Le Cercle de la semaine · '+frTitle(FR.chats[id])+'\n'+ln.join('\n');
  sheet(`<h3>🗓️ Le Cercle de la semaine</h3><p class="sub">${E(frTitle(FR.chats[id]))}</p><div class="rcp">${ln.map(x=>`<p>${E(x)}</p>`).join('')}</div><button class="cta" data-act="Z" data-k="recapsh" style="width:100%">Partager</button><button class="ghost" data-act="closesheet" style="width:100%;margin-top:8px">Fermer</button>`)}
 catch(e){toast('Résumé impossible : '+(e.message||e))}};
ZA.recapsh=()=>{const t=window.__recap||'';if(navigator.share)navigator.share({text:t}).catch(()=>{});else{try{navigator.clipboard.writeText(t);toast('Copié')}catch(e){toast('Impossible de partager')}}};

/* ---------- 6. économie de données ---------- */
const sh=(f,px,q)=>new Promise(r=>{const x=new FileReader();x.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,px/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);r(c.toDataURL('image/jpeg',q))};im.onerror=()=>r(null);im.src=x.result};x.readAsDataURL(f)});
const _pf2=ZA.pf;
ZA.pf=function(a){if(S.set.eco&&inRC()&&(a.dataset.v==='img')){try{closeSheet()}catch(e){}
  const i=document.createElement('input');i.type='file';i.accept='image/*';i.style.display='none';i.onchange=async()=>{const f=i.files&&i.files[0];i.remove();if(!f)return;const d=await sh(f,560,.5);if(!d)return toast('Photo illisible');frSend(openRC,{type:'img',data:d}).catch(e=>toast(frErr(e)))};document.body.appendChild(i);i.click();return}
 return _pf2(a)};
const _data=EXT.ov.s_data;
EXT.ov.s_data=function(){_data();const p=$q('.pad');if(p)p.insertAdjacentHTML('afterbegin',`<label class="chk"><input type="checkbox" ${S.set.eco?'checked':''} onchange="S.set.eco=this.checked;save();toast(this.checked?'Mode économie activé : photos allégées':'Mode économie désactivé')"> 📉 Mode économie de données<small style="display:block;opacity:.65;margin-left:30px">Photos envoyées plus légères (≈ 4 fois moins de Mo)</small></label>`)};

/* ---------- 7. vitesse des vocaux ---------- */
function speedBtns(){$a('audio').forEach(a=>{if(a.dataset.sp)return;a.dataset.sp=1;const b=document.createElement('button');b.type='button';b.className='spd';b.textContent='1×';b.onclick=()=>{const n=a.playbackRate===1?1.5:a.playbackRate===1.5?2:1;a.playbackRate=n;b.textContent=(n===1.5?'1,5':n)+'×'};a.after(b)})}
new MutationObserver(()=>speedBtns()).observe(document.body,{childList:true,subtree:true});

/* ---------- 8. entrées dans Paramètres ---------- */
const _rm=renderMain;renderMain=function(){_rm();if(view.tab==='me'){const g=$a('.sgrp');if(g.length>=2&&!$q('#set27')){const d=document.createElement('div');d.className='sgrp';d.id='set27';
 d.innerHTML=`<button class="srow" data-act="Z" data-k="recap"><i style="background:#7c5cff">🗓️</i><span><b>Le Cercle de la semaine</b><small>Résumé drôle d’un groupe d’amis</small></span><em>›</em></button><button class="srow" data-act="Z" data-k="st" data-v="data"><i style="background:#18a77a">📉</i><span><b>Économie de données</b><small>Photos plus légères</small></span><em>›</em></button>`;g[1].before(d)}}};

const _st=ZA.st;ZA.st=function(a){const m={compte:'s_compte',profil:'s_compte',priv:'s_priv',disc:'s_disc',notif:'s_notif',data:'s_data'}[a.dataset.v];if(m){view.ov={t:m};return renderOv()}return _st(a)};
const css=`
#ninv{position:fixed;left:12px;right:12px;bottom:84px;z-index:60;display:flex;align-items:center;gap:8px;padding:12px 14px;border-radius:16px;background:#4b2bd6;color:#fff;box-shadow:0 8px 24px #0005;font-size:14px}
#ninv span{flex:1}#ninv button{border:0;border-radius:12px;padding:8px 12px;background:#fff;color:#4b2bd6;font-weight:700}#ninv button.x{background:transparent;color:#fff;padding:8px}
.nst{padding:14px;border-radius:14px;background:#ffffff0d}body[data-mode=light] .nst{background:#f4f5f9}.nst b{display:block;font-size:16px}.nst small{display:block;opacity:.7;margin-top:4px}
.tk{font-size:11px;opacity:.7;margin-left:3px}.tk.seen{color:#53d8ff;opacity:1}
.chat .b.bot{border-left:3px solid #a78bfa}.who small{font-weight:400;opacity:.6;font-size:10px}
.spd{border:0;border-radius:10px;padding:3px 9px;margin-left:6px;background:#ffffff22;color:inherit;font-size:12px;font-weight:700}
.rcp{margin:8px 0 14px}.rcp p{margin:8px 0;font-size:15px;line-height:1.35}
`;
const st=document.createElement('style');st.id='css27';st.textContent=css;document.head.appendChild(st);
})();

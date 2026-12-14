/* life36 — confiance et confort : verrou par code, mode discret, cercle de confiance, disponibilité, journal des appareils,
   demandes de service, cagnotte, séries, souvenirs, vocal→texte, traduction automatique, appel de groupe */
(function(){
const $q=(s,r)=>(r||document).querySelector(s),$a=(s,r)=>[...(r||document).querySelectorAll(s)];
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const now=()=>Date.now();
const on_=()=>typeof FR!=='undefined'&&FR.user;
const inRC=()=>typeof openRC!=='undefined'&&openRC&&!(typeof openChat!=='undefined'&&openChat);
const chatDoc=id=>FR.db.collection('chats').doc(id);
const cc=()=>on_()&&FR.chats[openRC];
const T36=()=>{S.t36=S.t36||{};const o=S.t36;o.close=o.close||[];o.trc=o.trc||{};o.dev=o.dev||'';return o};
const sil=async(id,m)=>{m.from=FR.user.uid;m.ts=now();m.fname=S.me.name;await chatDoc(id).collection('m').add(m)};
const nm=(c,u)=>(c&&c.names&&c.names[u])||'Membre';
const OV=n=>{view.ov={t:n};renderOv()};
const sha=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,'0')).join('');
SILENT33.push('sig','hi');

/* ================= 1. VERROU PAR CODE ================= */
let LK='',lockFails=0,lockUntil=0;
const lockOn=()=>{const p=T36().pin;return !!(p&&p.h)};
function showLock(){if(!lockOn()||$q('#lock36'))return;LK='';const d=document.createElement('div');d.id='lock36';d.innerHTML=`<div class="lk"><div class="lg">🔒</div><h2>Le Cercle</h2><p id="lkm">Entre ton code</p><div class="dots" id="lkd"></div><div class="pad36">${[1,2,3,4,5,6,7,8,9,'',0,'⌫'].map(k=>k===''?'<span></span>':`<button data-lk="${k}">${k}</button>`).join('')}</div><button class="lkf" id="lkf">Code oublié ?</button></div>`;document.body.appendChild(d);paintDots()}
function paintDots(){const el=$q('#lkd');if(el)el.innerHTML=Array.from({length:Math.max(4,LK.length)},(_,i)=>`<i class="${i<LK.length?'on':''}"></i>`).join('')}
document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('#lock36 [data-lk]');
 if(e.target.id==='lkf'){return sheet?0:0}
 if(!b)return;const k=b.dataset.lk,m=$q('#lkm');if(now()<lockUntil){m.textContent='Patiente '+Math.ceil((lockUntil-now())/1000)+' s';return}
 if(k==='⌫')LK=LK.slice(0,-1);else if(LK.length<8)LK+=k;paintDots();
 const p=T36().pin;if(LK.length>=p.n){if(await sha(p.s+LK)===p.h){const d=$q('#lock36');d&&d.remove();lockFails=0;LK=''}else{lockFails++;LK='';paintDots();m.textContent='Code incorrect';const dd=$q('#lkd');dd&&dd.classList.add('shake');setTimeout(()=>dd&&dd.classList.remove('shake'),400);navigator.vibrate&&navigator.vibrate(120);if(lockFails>=5){lockUntil=now()+30000;lockFails=0;m.textContent='Trop d’essais : patiente 30 s'}}}});
document.addEventListener('click',e=>{if(e.target.id!=='lkf')return;const m=$q('#lkm');m.innerHTML='Le code ne peut pas être retrouvé. Pour réinitialiser, il faut effacer les données de l’application sur ce téléphone (tes discussions avec les personnages seront perdues ; tes amis réels restent sur ton compte).<br><button id="lkr" style="margin-top:10px;padding:10px 14px;border-radius:12px;border:0;background:#e5484d;color:#fff">Effacer et réinitialiser</button>'});
document.addEventListener('click',e=>{if(e.target.id!=='lkr')return;if(confirm('Effacer toutes les données locales de Le Cercle sur ce téléphone ?')){try{localStorage.removeItem('cercle.v1')}catch(x){}location.reload()}});
let hiddenAt=0;document.addEventListener('visibilitychange',()=>{if(document.hidden)hiddenAt=now();else if(lockOn()&&hiddenAt&&now()-hiddenAt>30000)showLock()});
if(lockOn())showLock();
ZA.pin36=()=>{closeSheet();const has=lockOn();setTimeout(()=>sheet(`<h3>🔒 Verrou par code</h3><p class="note">${has?'Le code est demandé à l’ouverture et après 30 secondes hors de l’application.':'Choisis un code de 4 à 6 chiffres. Il protège l’ouverture de l’application sur ce téléphone.'}</p><input id="pn1" type="password" inputmode="numeric" maxlength="6" placeholder="Nouveau code (4 à 6 chiffres)" style="width:100%;box-sizing:border-box"><input id="pn2" type="password" inputmode="numeric" maxlength="6" placeholder="Répète le code" style="width:100%;box-sizing:border-box;margin-top:6px"><button class="cta" data-act="Z" data-k="pinok" style="width:100%;margin-top:8px">Enregistrer</button>${has?'<button class="ghost" data-act="Z" data-k="pinoff" style="width:100%;margin-top:6px">Supprimer le verrou</button>':''}<p class="note">Ce verrou empêche quelqu’un qui prend ton téléphone d’ouvrir l’app. Il ne chiffre pas les données.</p>`),40)};
ZA.pinok=async()=>{const a=($q('#pn1')||{}).value||'',b=($q('#pn2')||{}).value||'';if(!/^\d{4,6}$/.test(a))return toast('4 à 6 chiffres');if(a!==b)return toast('Les deux codes sont différents');const s=[...crypto.getRandomValues(new Uint8Array(8))].map(x=>x.toString(16)).join('');T36().pin={s,n:a.length,h:await sha(s+a)};save();closeSheet();toast('🔒 Verrou activé')};
ZA.pinoff=()=>{delete T36().pin;save();closeSheet();toast('Verrou supprimé')};

/* ================= 2. MODE DISCRET / 3. CERCLE DE CONFIANCE (filtres sur Firestore) ================= */
function patchFS(){try{const DR=firebase.firestore.DocumentReference.prototype,DS=firebase.firestore.DocumentSnapshot.prototype;if(DR.__p36)return;DR.__p36=1;
 const _u=DR.update,_s=DR.set;
 const strip=o=>{if(!T36().disc||!o||typeof o!=='object')return o;const r={};Object.keys(o).forEach(k=>{if(!(/^reads(\.|$)/.test(k)||k==='seen'))r[k]=o[k]});return r};
 DR.update=function(...a){if(T36().disc&&a.length===1&&a[0]&&typeof a[0]==='object'&&!a[0].constructor.name.includes('Field')){const r=strip(a[0]);if(!Object.keys(r).length)return Promise.resolve();a[0]=r}return _u.apply(this,a)};
 DR.set=function(...a){if(T36().disc&&this.parent&&this.parent.id==='users'&&a[0]&&typeof a[0]==='object'){const r=strip(a[0]);if(!Object.keys(r).length)return Promise.resolve();a[0]=r}return _s.apply(this,a)};
 const _d=DS.data;DS.data=function(...a){const d=_d.apply(this,a);try{if(d&&this.ref&&this.ref.parent&&this.ref.parent.id==='users'&&d.vis==='close'&&FR.user&&this.id!==FR.user.uid&&!(d.cl||[]).includes(FR.user.uid)){const r=Object.assign({},d);delete r.seen;delete r.av;return r}}catch(e){}return d}}catch(e){}}
const pi=setInterval(()=>{if(typeof firebase!=='undefined'&&firebase.firestore&&firebase.firestore.DocumentReference){patchFS();clearInterval(pi)}},800);
async function pushCircle(){if(!on_())return;const T=T36();try{await FR.db.collection('users').doc(FR.user.uid).set({cl:T.close,vis:T.onlyClose?'close':firebase.firestore.FieldValue.delete()},{merge:true})}catch(e){}}
EXT.ov.sec36=function(){const T=T36(),av=T.av||{};
 const row=(ic,t,s,k,col,on)=>`<button class="srow" data-act="Z" data-k="${k}"><i style="background:${col}">${ic}</i><span><b>${t}</b><small>${s}</small></span>${on===undefined?'<em>›</em>':`<em class="tg36 ${on?'on':''}"></em>`}</button>`;
 setOv(page('🛡 Confidentialité et confort','Tes réglages de sécurité',`<div class="pad"><div class="sgrp">
 ${row('🔒','Verrou par code',lockOn()?'activé':'désactivé','pin36','#18a77a')}
 ${row('🕶️','Mode discret','Pas de « lu » ni de « en ligne » envoyés','disc36','#5b6cff',!!T.disc)}
 ${row('🛡️','Cercle de confiance',T.onlyClose?'Seuls mes proches me voient en ligne ('+T.close.length+')':'Choisir qui voit ma présence','cl36','#e8467c')}
 ${row('🟢','Ma disponibilité',av.s?({d:'Disponible',o:'Occupé',w:'Au travail',a:'Absent'}[av.s]||''):'non définie','av36','#2f80ed')}
 ${row('🎂','Mon anniversaire','Le partager avec mes amis','bd34','#e8467c')}
 ${row('📝','Texte des vocaux',T.v2t?'activé (si le téléphone le permet)':'désactivé','v2t36','#f2a20c',!!T.v2t)}
 ${row('🌐','Traduction automatique',T.atr?'anglais → français, sous les messages':'désactivée','atr36','#0d9488',!!T.atr)}
 ${row('💻','Mes appareils','Où mon compte est ouvert','dev36','#475569')}
 ${row('🗓️','Souvenirs','Il y a un an, un mois…','sou36','#9333ea')}
 </div><p class="note">Le verrou et le mode discret fonctionnent sur ce téléphone. Le cercle de confiance est respecté par l’application, mais ne protège pas contre quelqu’un qui modifierait volontairement l’application.</p></div>`))};
ZA.o_sec=()=>OV('sec36');
ZA.disc36=()=>{const T=T36();T.disc=!T.disc;save();EXT.ov.sec36();toast(T.disc?'🕶️ Mode discret activé':'Mode discret désactivé')};
ZA.v2t36=()=>{const T=T36();T.v2t=!T.v2t;save();EXT.ov.sec36()};
ZA.atr36=()=>{const T=T36();T.atr=!T.atr;save();EXT.ov.sec36()};
ZA.cl36=()=>{if(!on_())return toast('Connecte-toi d’abord');const T=T36(),seen={};Object.values(FR.chats||{}).forEach(c=>(c.members||[]).forEach(u=>{if(u!==FR.user.uid&&!c.group)seen[u]=nm(c,u)}));
 sheet(`<h3>🛡️ Cercle de confiance</h3><label class="srow"><span><b>Seuls mes proches voient ma présence</b><small>« en ligne », « vu à », disponibilité</small></span><input type="checkbox" id="onlyc" ${T.onlyClose?'checked':''}></label><div class="sgrp" style="max-height:38vh;overflow:auto">${Object.entries(seen).map(([u,n])=>`<label class="srow"><input type="checkbox" class="clm" value="${E(u)}" ${T.close.includes(u)?'checked':''}><span><b>${E(n)}</b></span></label>`).join('')||'<p class="note">Tes amis réels apparaîtront ici.</p>'}</div><button class="cta" data-act="Z" data-k="clok" style="width:100%;margin-top:8px">Enregistrer</button>`)};
ZA.clok=async()=>{const T=T36();T.onlyClose=!!($q('#onlyc')||{}).checked;T.close=$a('.clm').filter(x=>x.checked).map(x=>x.value);save();closeSheet();await pushCircle();toast('🛡️ Cercle enregistré');EXT.ov.sec36&&view.ov&&view.ov.t==='sec36'&&EXT.ov.sec36()};

/* ================= 4. DISPONIBILITÉ ================= */
ZA.av36=()=>sheet(`<h3>🟢 Ma disponibilité</h3><div class="sgrp">${[['d','🟢','Disponible'],['o','🔴','Occupé'],['w','💼','Au travail'],['a','🌙','Absent']].map(x=>`<button class="srow" data-act="Z" data-k="avset" data-v="${x[0]}"><i style="background:#8884">${x[1]}</i><span><b>${x[2]}</b></span></button>`).join('')}<button class="srow" data-act="Z" data-k="avset" data-v=""><i style="background:#8884">∅</i><span><b>Ne rien afficher</b></span></button></div><input id="avt" maxlength="40" placeholder="Petit mot (ex : de retour à 18h)" style="width:100%;box-sizing:border-box;margin-top:8px">`);
ZA.avset=async a=>{const s=a.dataset.v,T=T36(),t=(($q('#avt')||{}).value||'').trim();T.av=s?{s,txt:t}:null;save();closeSheet();if(on_())try{await FR.db.collection('users').doc(FR.user.uid).set({av:s?{s,txt:t,ts:now()}:firebase.firestore.FieldValue.delete()},{merge:true})}catch(e){}toast('Disponibilité mise à jour');view.ov&&view.ov.t==='sec36'&&EXT.ov.sec36()};
const AV={d:'🟢 Disponible',o:'🔴 Occupé',w:'💼 Au travail',a:'🌙 Absent'};
const avc={};
async function hdr(){try{if(!inRC())return;const c=cc();if(!c)return;const ci=$q('.chat .ch .ci');if(!ci)return;let x=$q('.av36',ci);if(!x){x=document.createElement('small');x.className='av36';ci.appendChild(x)}
 let txt='';
 /* série 🔥 */
 const ms=(FR.msgs[openRC]||[]).filter(m=>['text','img','voice','video','file'].includes(m.type)),days={};ms.forEach(m=>{const d=new Date(m.ts).toDateString();(days[d]=days[d]||new Set()).add(m.from)});
 let n=0;const t=new Date();if(!(days[t.toDateString()]))t.setDate(t.getDate()-1);while(true){const s=days[t.toDateString()];if(s&&(c.group?s.size>=1:s.size>=2)){n++;t.setDate(t.getDate()-1)}else break}
 if(n>=2)txt+='🔥 '+n+' jours  ';
 if(!c.group){const o=(c.members||[]).find(u=>u!==FR.user.uid);if(o){let e=avc[o];if(!e||now()-e.t>60000){try{const d=await FR.db.collection('users').doc(o).get();e={t:now(),av:d.exists?(d.data().av||null):null}}catch(x){e={t:now(),av:null}}avc[o]=e}if(e.av&&e.av.s)txt+=(AV[e.av.s]||'')+(e.av.txt?' · '+E(e.av.txt):'')}}
 x.innerHTML=txt}catch(e){}}
setInterval(hdr,2500);

/* ================= 5. APPAREILS ================= */
async function regDev(){if(!on_())return;const T=T36();if(!T.dev){T.dev=[...crypto.getRandomValues(new Uint8Array(5))].map(x=>x.toString(16)).join('');save()}const ua=navigator.userAgent,n=/Android/.test(ua)?'Android':/iPhone|iPad/.test(ua)?'iPhone/iPad':/Windows/.test(ua)?'Windows':/Mac/.test(ua)?'Mac':'Autre';const br=/Edg/.test(ua)?'Edge':/Chrome/.test(ua)?'Chrome':/Firefox/.test(ua)?'Firefox':/Safari/.test(ua)?'Safari':'';
 try{await FR.db.collection('users').doc(FR.user.uid).set({dev:{[T.dev]:{n:n+' · '+br,ts:now()}}},{merge:true})}catch(e){}}
setTimeout(()=>{const w=setInterval(()=>{if(on_()){clearInterval(w);regDev();setInterval(regDev,6*36e5)}},2500)},3000);
ZA.dev36=async()=>{if(!on_())return toast('Connecte-toi d’abord');closeSheet();let dev={};try{const d=await FR.db.collection('users').doc(FR.user.uid).get();dev=(d.data()||{}).dev||{}}catch(e){}
 const T=T36();sheet(`<h3>💻 Mes appareils</h3><div class="sgrp">${Object.entries(dev).sort((a,b)=>b[1].ts-a[1].ts).map(([k,v])=>`<div class="srow"><i style="background:#475569">📱</i><span><b>${E(v.n||'Appareil')}${k===T.dev?' (celui-ci)':''}</b><small>vu ${new Date(v.ts).toLocaleString('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</small></span>${k===T.dev?'':`<button class="ghost" data-act="Z" data-k="devrm" data-id="${E(k)}">Oublier</button>`}</div>`).join('')||'<p class="note">Aucun appareil enregistré.</p>'}</div><p class="note">Si tu vois un appareil que tu ne connais pas, change vite ton mot de passe. « Oublier » retire seulement l’appareil de cette liste ; je ne peux pas le déconnecter à distance.</p>`)};
ZA.devrm=async a=>{try{await FR.db.collection('users').doc(FR.user.uid).update({['dev.'+a.dataset.id]:firebase.firestore.FieldValue.delete()})}catch(e){}ZA.dev36()};

/* ================= 6. DEMANDE DE SERVICE ================= */
ZA.svc36=()=>{const c=cc();if(!c)return toast('Ouvre une discussion avec des amis');closeSheet();setTimeout(()=>sheet(`<h3>🤝 Demande de service</h3><textarea id="svt" rows="3" maxlength="240" placeholder="Ex : Qui peut me prêter une moto demain matin ?" style="width:100%;box-sizing:border-box"></textarea><button class="cta" data-act="Z" data-k="svgo" style="width:100%;margin-top:8px">Envoyer la demande</button>`),40)};
ZA.svgo=async()=>{const t=(($q('#svt')||{}).value||'').trim();if(!t)return;closeSheet();try{await frSend(openRC,{type:'svc',t:t.slice(0,240)})}catch(e){toast('Envoi impossible')}};
ZA.svy=async a=>{try{await sil(openRC,{type:'svcok',ref:a.dataset.id});toast('🙋 Ta réponse est envoyée')}catch(e){toast('Impossible')}};
/* ================= 7. CAGNOTTE ================= */
ZA.cag36=()=>{const c=cc();if(!c)return toast('Ouvre une discussion');closeSheet();const g=c.cag;
 setTimeout(()=>{if(!g)return sheet(`<h3>💝 Cagnotte</h3><p class="note">Un compteur partagé pour un cadeau ou un événement. <b>Aucun argent ne passe par l’application</b> : chacun note ce qu’il donne, en main propre ou par son propre moyen.</p><input id="cgn" maxlength="40" placeholder="Pour quoi ? (ex : Cadeau de Kofi)" style="width:100%;box-sizing:border-box"><input id="cgg" type="number" inputmode="numeric" placeholder="Objectif en FCFA" style="width:100%;box-sizing:border-box;margin-top:6px"><button class="cta" data-act="Z" data-k="cgnew" style="width:100%;margin-top:8px">Créer</button>`);
  const cm=c.cagc||{},tot=Object.values(cm).reduce((a,b)=>a+(+b||0),0),pct=Math.min(100,Math.round(tot/Math.max(1,g.goal)*100));
  sheet(`<h3>💝 ${E(g.n)}</h3><div class="cgbar"><i style="width:${pct}%"></i></div><p style="text-align:center"><b>${tot.toLocaleString('fr-FR')}</b> / ${(+g.goal).toLocaleString('fr-FR')} FCFA · ${pct}%</p>${Object.entries(cm).filter(x=>+x[1]>0).sort((a,b)=>b[1]-a[1]).map(([u,v])=>`<div class="rk34"><b>${E(nm(c,u))}</b><em>${(+v).toLocaleString('fr-FR')} FCFA</em></div>`).join('')}<input id="cgi" type="number" inputmode="numeric" placeholder="Ma contribution totale (FCFA)" value="${+cm[FR.user.uid]||''}" style="width:100%;box-sizing:border-box;margin-top:8px"><button class="cta" data-act="Z" data-k="cgin" style="width:100%;margin-top:6px">Enregistrer ma contribution</button>${g.by===FR.user.uid?'<button class="ghost" data-act="Z" data-k="cgend" style="width:100%;margin-top:6px">Clôturer la cagnotte</button>':''}<p class="note">C’est un registre : il ne déplace aucun argent.</p>`)},40)};
ZA.cgnew=async()=>{const n=(($q('#cgn')||{}).value||'').trim(),g=+($q('#cgg')||{}).value;if(!n||!(g>0))return toast('Nom et objectif');try{await chatDoc(openRC).update({cag:{n:n.slice(0,40),goal:Math.min(g,1e9),by:FR.user.uid},cagc:{}});await frSend(openRC,{type:'text',t:'💝 Nouvelle cagnotte : '+n+' (objectif '+g.toLocaleString('fr-FR')+' FCFA). Ouvre ⋮ → Outils du groupe → Cagnotte.'});closeSheet()}catch(e){toast('Impossible')}};
ZA.cgin=async()=>{const v=Math.max(0,Math.min(1e9,Math.round(+($q('#cgi')||{}).value||0)));try{await chatDoc(openRC).update({['cagc.'+FR.user.uid]:v});closeSheet();toast('💝 Enregistré')}catch(e){toast('Impossible')}};
ZA.cgend=async()=>{try{await chatDoc(openRC).update({cag:firebase.firestore.FieldValue.delete(),cagc:firebase.firestore.FieldValue.delete()});closeSheet();toast('Cagnotte clôturée')}catch(e){toast('Impossible')}};

/* rendu des messages spéciaux : demande de service + texte des vocaux + traduction automatique */
const EN=/\b(the|is|are|you|and|what|how|hello|hi|thanks|thank|please|where|when|why|can|have|this|that|with|your|good|morning|night|love|today|tomorrow)\b/gi;
let trBusy=0;const INF=new Set();
function autoTr(m){const T=T36();if(!T.atr||m.type!=='text'||m.enc||m.from===FR.user.uid||!m.t||m.t.length<8||m.t.length>400)return '';
 const c=T.trc[m.id];if(c&&c!=='…')return c;if(INF.has(m.id))return '…';if(((m.t.match(EN)||[]).length<2)||trBusy>1)return '';trBusy++;INF.add(m.id);T.trc[m.id]='…';
 aiCall([{role:'system',content:'Tu es un traducteur. Réponds uniquement par la traduction en français, sans commentaire.'},{role:'user',content:'Traduis en français :\n«'+m.t+'»'}],{max:220,temp:.2}).then(r=>{T.trc[m.id]=String(r||'').replace(/^[«"\s]+|[»"\s]+$/g,'').slice(0,500)||'';const k=Object.keys(T.trc);if(k.length>200)delete T.trc[k[0]];save();trBusy--;INF.delete(m.id);try{refreshRC()}catch(e){}}).catch(()=>{delete T.trc[m.id];INF.delete(m.id);trBusy--});return '…'}
const _rb=rbub;rbub=function(m){
 if(m.type==='svc'){const me=m.from===FR.user.uid,ys=new Map();(FR.msgs[openRC]||[]).forEach(x=>{if(x.type==='svcok'&&x.ref===m.id)ys.set(x.from,x.fname)});const c=cc();
  return `<div data-m="${E(m.id)}" class="b ${me?'me':'th'} svc36">${me?'':`<b class="who">${E(m.fname||'')}</b>`}<div class="svh">🤝 Demande d’aide</div><p>${E(m.t)}</p>${me?'':`<button class="svb" data-act="Z" data-k="svy" data-id="${E(m.id)}">🙋 Je peux aider</button>`}<small>${ys.size?'🙋 '+[...ys.values()].map(E).join(', '):'Personne n’a encore répondu'}</small><span class="tm">${hm(m.ts)}</span></div>`}
 let h=_rb(m);if(!h)return h;
 if(m.type==='voice'&&m.tr)h=h.replace('<span class="tm">','<div class="tr36">📝 '+E(m.tr)+'</div><span class="tm">');
 const t=autoTr(m);if(t&&t!=='…')h=h.replace('<span class="tm">','<div class="tr36 auto">🌐 '+E(t)+'</div><span class="tm">');
 return h};
const _fs=frSend;frSend=async function(id,m){if(m.type==='voice'&&T36().v2t&&SR){for(let i=0;i<12&&!SRdone;i++)await new Promise(r=>setTimeout(r,100));if(window.__tr36){m.tr=String(window.__tr36).slice(0,600);window.__tr36=''}}await _fs(id,m);if(m.type==='svc'){try{await chatDoc(id).update({lastText:'🤝 Demande d’aide'})}catch(e){}}};
/* vocal → texte : reconnaissance en même temps que l'enregistrement (selon le téléphone) */
let SR=null,SRT='',SRdone=true;
const _tm=toggleMic;toggleMic=async function(){const rec=document.getElementById('mic')&&document.getElementById('mic').classList.contains('rec');
 if(rec&&SR){try{SR.stop()}catch(e){}}
 await _tm();
 const nowRec=document.getElementById('mic')&&document.getElementById('mic').classList.contains('rec');
 if(!rec&&nowRec&&T36().v2t){const C=window.SpeechRecognition||window.webkitSpeechRecognition;if(C){window.__tr36='';SRT='';try{SR=new C();SR.lang='fr-FR';SR.continuous=true;SR.interimResults=false;SR.onresult=e=>{for(let i=e.resultIndex;i<e.results.length;i++)if(e.results[i].isFinal)SRT+=e.results[i][0].transcript+' ';window.__tr36=SRT.trim()};SR.onerror=()=>{};SR.onend=()=>{window.__tr36=SRT.trim();SRdone=true};SRdone=false;SR.start()}catch(e){SR=null}}}
 if(rec){setTimeout(()=>{window.__tr36=SRT.trim()},0)}};

/* ================= 8. SOUVENIRS ================= */
EXT.ov.sou36=function(){const T=new Date(),out=[];const md=d=>d.getMonth()+'-'+d.getDate();const push=(who,m)=>{if(!m||!m.ts||!(m.t||'').trim())return;const d=new Date(m.ts),age=Math.round((T-d)/864e5);const same=md(d)===md(T)&&d.getFullYear()<T.getFullYear();if(same||[30,90,180].includes(age))out.push({who,t:m.t,d,age,same})};
 Object.keys(S.chats||{}).forEach(id=>{try{const nm_=getDef(id).name;(S.chats[id]||[]).forEach(m=>{if(m.type==='text'||!m.type)push(nm_,m)})}catch(e){}});
 if(on_())Object.values(FR.chats||{}).forEach(c=>(FR.msgs[c.id]||[]).forEach(m=>{if(m.type==='text'&&!m.enc)push(frTitle(c),m)}));
 out.sort((a,b)=>b.d-a.d);
 setOv(page('🗓️ Souvenirs','Ce que vous vous disiez…',`<div class="pad">${out.length?out.slice(0,12).map(x=>`<div class="mem36"><small>${x.same?'Il y a '+(T.getFullYear()-x.d.getFullYear())+' an'+(T.getFullYear()-x.d.getFullYear()>1?'s':''):'Il y a '+Math.round(x.age/30)+' mois'} · ${E(x.who)}</small><p>« ${E(x.t.slice(0,220))} »</p></div>`).join(''):'<p class="empty">Pas de souvenir pour aujourd’hui. Reviens dans quelques semaines : plus tu discutes, plus il y en a.</p>'}<p class="note">Les souvenirs viennent des discussions gardées sur ce téléphone.</p></div>`))};
ZA.sou36=()=>OV('sou36');

/* ================= 9. APPEL DE GROUPE (audio, jusqu'à 4 personnes) ================= */
const GC={id:'',pcs:{},streams:{},local:null,seen:new Set(),mute:false,cid:''};
const ICE={iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'}].concat((S.set&&S.set.turn)?[S.set.turn]:[])};
ZA.gcall36=async()=>{const c=cc();if(!c||!c.group)return toast('Disponible dans un groupe');closeSheet();if((c.members||[]).length>4&&0)return;
 if(GC.cid)return toast('Tu es déjà dans un appel');
 const cid=c.gc&&c.gc.ts>now()-72e5?c.gc.id:('g'+now().toString(36));
 try{if(!c.gc||c.gc.ts<=now()-72e5){await chatDoc(openRC).update({gc:{id:cid,by:FR.user.uid,n:S.me.name,ts:now()}});(c.members||[]).filter(u=>u!==FR.user.uid).forEach(u=>{try{notify(u,'📞 Appel de groupe',S.me.name+' appelle dans « '+(c.title||'le groupe')+' »')}catch(e){}})}
  gcJoin(openRC,cid)}catch(e){toast('Appel impossible')}};
async function gcJoin(chat,cid){try{GC.local=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})}catch(e){return toast('Autorise le micro')}
 GC.id=chat;GC.cid=cid;GC.seen=new Set();GC.mute=false;gcBar();try{await sil(chat,{type:'hi',call:cid,to:'*'})}catch(e){}}
function peer(u){if(GC.pcs[u])return GC.pcs[u];const pc=new RTCPeerConnection(ICE);GC.pcs[u]=pc;GC.local.getTracks().forEach(t=>pc.addTrack(t,GC.local));
 pc.onicecandidate=e=>{if(e.candidate)sil(GC.id,{type:'sig',call:GC.cid,to:u,k:'ice',d:JSON.stringify(e.candidate)}).catch(()=>{})};
 pc.ontrack=e=>{let a=$q('#gca-'+u);if(!a){a=document.createElement('audio');a.id='gca-'+u;a.autoplay=true;a.playsInline=true;document.body.appendChild(a)}a.srcObject=e.streams[0];a.play&&a.play().catch(()=>{});gcBar()};
 pc.onconnectionstatechange=()=>{gcBar();if(pc.connectionState==='failed'){try{pc.close()}catch(e){}delete GC.pcs[u]}};return pc}
async function gcWatch(){if(!on_()||!GC.cid||!GC.local)return;const L=FR.msgs[GC.id]||[],me=FR.user.uid;
 for(const m of L){if(m.call!==GC.cid||m.from===me||GC.seen.has(m.id))continue;GC.seen.add(m.id);
  try{
   if(m.type==='hi'&&me<m.from&&!GC.pcs[m.from]){const pc=peer(m.from),o=await pc.createOffer();await pc.setLocalDescription(o);await sil(GC.id,{type:'sig',call:GC.cid,to:m.from,k:'off',d:JSON.stringify(o)})}
   else if(m.type==='sig'&&m.to===me){
    if(m.k==='off'){const pc=peer(m.from);await pc.setRemoteDescription(JSON.parse(m.d));const a=await pc.createAnswer();await pc.setLocalDescription(a);await sil(GC.id,{type:'sig',call:GC.cid,to:m.from,k:'ans',d:JSON.stringify(a)})}
    else if(m.k==='ans'){const pc=GC.pcs[m.from];if(pc&&pc.signalingState==='have-local-offer')await pc.setRemoteDescription(JSON.parse(m.d))}
    else if(m.k==='ice'){const pc=GC.pcs[m.from];if(pc&&pc.remoteDescription)await pc.addIceCandidate(JSON.parse(m.d)).catch(()=>{});else if(pc){setTimeout(()=>pc.remoteDescription&&pc.addIceCandidate(JSON.parse(m.d)).catch(()=>{}),800)}}}
  }catch(e){}}}
setInterval(gcWatch,900);
function gcBar(){let b=$q('#gcb36');if(!GC.cid){b&&b.remove();return}const c=FR.chats[GC.id]||{},n=Object.values(GC.pcs).filter(p=>p.connectionState==='connected').length+1;
 if(!b){b=document.createElement('div');b.id='gcb36';document.body.appendChild(b)}
 b.innerHTML=`<span class="pulse"></span><b>📞 ${E(c.title||'Appel de groupe')}</b><small>${n} connecté${n>1?'s':''}</small><button data-act="Z" data-k="gcmute">${GC.mute?'🔇':'🎤'}</button><button class="end" data-act="Z" data-k="gcend">Quitter</button>`}
ZA.gcmute=()=>{GC.mute=!GC.mute;GC.local&&GC.local.getAudioTracks().forEach(t=>t.enabled=!GC.mute);gcBar()};
ZA.gcend=async()=>{const chat=GC.id,cid=GC.cid;Object.values(GC.pcs).forEach(p=>{try{p.close()}catch(e){}});GC.pcs={};try{GC.local&&GC.local.getTracks().forEach(t=>t.stop())}catch(e){}$a('audio[id^=gca-]').forEach(a=>a.remove());GC.local=null;GC.cid='';GC.id='';gcBar();
 try{const mine=(FR.msgs[chat]||[]).filter(m=>m.call===cid&&m.from===FR.user.uid);for(const m of mine)chatDoc(chat).collection('m').doc(m.id).delete().catch(()=>{});
  const c=FR.chats[chat];if(c&&c.gc&&c.gc.id===cid&&!$a('audio[id^=gca-]').length&&!(FR.msgs[chat]||[]).some(m=>m.type==='hi'&&m.call===cid&&m.from!==FR.user.uid))await chatDoc(chat).update({gc:firebase.firestore.FieldValue.delete()})}catch(e){}};
/* bandeau « appel en cours » */
let gcShown='';
setInterval(()=>{try{if(!on_()||GC.cid)return;const c=Object.values(FR.chats||{}).find(x=>x.gc&&x.gc.ts>now()-72e5&&x.gc.by!==FR.user.uid&&gcShown!==x.gc.id);if(c){gcShown=c.gc.id;sheet(`<h3>📞 Appel de groupe</h3><p class="note"><b>${E(c.gc.n||'Un membre')}</b> appelle dans « ${E(c.title||'le groupe')} ».</p><div class="row2"><button class="cta" data-act="Z" data-k="gcjoin" data-id="${E(c.id)}" data-c="${E(c.gc.id)}">Rejoindre</button><button class="ghost" data-act="closesheet">Plus tard</button></div>`)}}catch(e){}},2500);
ZA.gcjoin=a=>{closeSheet();gcJoin(a.dataset.id,a.dataset.c)};

/* hub + styles */
const _hub=EXT.ov.hub28;EXT.ov.hub28=function(){_hub();const g=$q('.hubg');if(!g||$q('[data-k=o_sec]',g))return;g.insertAdjacentHTML('beforeend',`<button class="hubt" style="--i:22" data-act="Z" data-k="o_sec"><i style="background:#475569">🛡</i><b>Confidentialité</b></button><button class="hubt" style="--i:23" data-act="Z" data-k="sou36"><i style="background:#9333ea">🗓️</i><b>Souvenirs</b></button>`)};
const st=document.createElement('style');st.id='css36';st.textContent=`
#lock36{position:fixed;inset:0;z-index:9999;background:radial-gradient(circle at 50% 20%,#2a1d6b,#0b0b16);color:#fff;display:flex;align-items:center;justify-content:center;text-align:center}
#lock36 .lk{width:min(320px,90vw)}#lock36 .lg{font-size:46px}#lock36 h2{margin:6px 0}#lock36 p{opacity:.8;min-height:42px;font-size:14px}
#lock36 .dots{display:flex;gap:12px;justify-content:center;margin:10px 0 18px}#lock36 .dots i{width:14px;height:14px;border-radius:50%;border:2px solid #fff8}#lock36 .dots i.on{background:#fff}
#lock36 .dots.shake{animation:shk .4s}@keyframes shk{20%,60%{transform:translateX(-10px)}40%,80%{transform:translateX(10px)}}
#lock36 .pad36{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}#lock36 .pad36 button{height:62px;border-radius:50%;border:0;background:#ffffff1c;color:#fff;font-size:24px}
#lock36 .lkf{margin-top:16px;background:transparent;border:0;color:#ffffffaa;text-decoration:underline}
.tg36{width:42px;height:24px;border-radius:999px;background:#8886;position:relative;font-style:normal}.tg36::after{content:'';position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#fff;transition:.2s}.tg36.on{background:var(--acc,#4b2bd6)}.tg36.on::after{left:21px}
.av36{display:block;opacity:.85;font-size:11px}
.svc36{border-left:4px solid #d97706}.svc36 .svh{font-weight:800;font-size:12px;opacity:.8}.svc36 p{margin:4px 0 8px}.svc36 .svb{border:0;border-radius:999px;padding:8px 14px;background:#d97706;color:#fff;font-weight:700}.svc36 small{display:block;opacity:.75;margin-top:6px}
.tr36{margin-top:6px;padding:6px 8px;border-radius:10px;background:#0002;font-size:12.5px;font-style:italic}
.cgbar{height:16px;border-radius:99px;background:#8883;overflow:hidden;margin:10px 0}.cgbar i{display:block;height:100%;background:linear-gradient(90deg,#10b981,#f59e0b);transition:width .6s}
.mem36{padding:12px 0;border-bottom:1px solid #8882}.mem36 small{opacity:.7}.mem36 p{margin:4px 0;font-style:italic}
#gcb36{position:fixed;top:0;left:0;right:0;z-index:380;display:flex;gap:10px;align-items:center;padding:10px 14px;background:#0d9488;color:#fff;box-shadow:0 4px 18px #0006}#gcb36 b{flex:1}#gcb36 button{border:0;border-radius:12px;background:#ffffff30;color:#fff;padding:8px 12px}#gcb36 .end{background:#e5484d}
#gcb36 .pulse{width:10px;height:10px;border-radius:50%;background:#7dffb0;animation:pls 1.2s infinite}@keyframes pls{50%{opacity:.3}}
`;document.head.appendChild(st);
})();

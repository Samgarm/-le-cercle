/* life31 — rôles et classement des membres, vrais appels voix/vidéo (WebRTC), diagnostic des notifications, gros fichiers et vidéos,
   boîte Important, mode hors connexion, bloquer / signaler, chiffrement par code secret, factures, agenda partagé */
(function(){
const $q=(s,r)=>(r||document).querySelector(s),$a=(s,r)=>[...(r||document).querySelectorAll(s)];
const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const now=()=>Date.now();
const on_=()=>typeof FR!=='undefined'&&FR.user;
const inRC=()=>typeof openRC!=='undefined'&&openRC&&!(typeof openChat!=='undefined'&&openChat);
const inAI=()=>typeof openChat!=='undefined'&&!!openChat;
const rid=()=>now().toString(36)+Math.random().toString(36).slice(2,6);
const st3=()=>{S.t31=S.t31||{};const o=S.t31;o.star=o.star||[];o.out=o.out||[];o.blocked=o.blocked||[];o.keys=o.keys||{};return o};
const chatDoc=id=>FR.db.collection('chats').doc(id);
const fdt=t=>{try{return new Date(t).toLocaleString('fr-FR',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}catch(e){return ''}};

/* ============ 1. RÔLES ET CLASSEMENT ============ */
const TITLES=[['😂','Le Badeur','fait rire tout le monde'],['🙏','Le Pasteur','n’aime pas les bêtises'],['🧠','Le Sage','donne toujours des conseils'],['👑','Le Boss','celui qui décide'],['🛡️','Le Gardien','fait respecter les règles'],['🎙️','Le Griot','raconte les histoires'],['🍲','Le Cuisinier','toujours une bonne adresse'],['🎉','Le Fêtard','met l’ambiance'],['💰','Le Trésorier','garde les comptes'],['📰','Le Journaliste','ramène les infos'],['📚','La Mémoire','n’oublie jamais rien'],['😜','Le Taquin','vanne tout le monde'],['❤️','Le Cœur','prend soin de tous'],['🤫','Le Silencieux','lit tout, parle peu'],['⚽','Le Sportif','toujours partant'],['🕵️','Le Détective','découvre tout']];
const isAdmin=c=>on_()&&c&&c.members&&(c.admin||c.members[0])===FR.user.uid;
function ranked(c){const ord=(c.order||[]).filter(u=>c.members.includes(u));const rest=c.members.filter(u=>!ord.includes(u));return ord.concat(rest)}
const nameOf=(c,u)=>u===FR.user.uid?S.me.name:((c.names||{})[u]||'Membre');
EXT.ov.mem31=function(){const c=FR.chats[openRC];if(!c){return}const ad=isAdmin(c),l=ranked(c),roles=c.roles||{};
 setOv(page('Membres et rôles',c.group?(E(c.title||'Groupe')):'', `<div class="pad">${ad?'<p class="note">Tu es l’administrateur : donne un titre à chaque membre et classe-les du plus important au moins important.</p>':'<p class="note">Seul l’administrateur peut changer les titres et le classement.</p>'}
 ${l.map((u,i)=>{const r=roles[u];return `<div class="mem31"><b class="rk">${i+1}</b><div class="av sm" style="--h:${(typeof hueOf==='function'?hueOf(u):200)}">${E(nameOf(c,u)[0]||'?')}</div><div class="mi"><b>${E(nameOf(c,u))}${u===(c.admin||c.members[0])?' <em class="adm">admin</em>':''}</b>${r?`<span class="rl">${E(r.e||'')} ${E(r.t)}</span>`:'<small>Aucun titre</small>'}</div>${ad?`<div class="mc"><button data-act="Z" data-k="mup" data-u="${u}">▲</button><button data-act="Z" data-k="mdn" data-u="${u}">▼</button><button data-act="Z" data-k="mtit" data-u="${u}">🏷️</button></div>`:''}</div>`}).join('')}</div>`))};
ZA.mem31=()=>{closeSheet&&closeSheet();view.ov={t:'mem31'};renderOv()};
const saveOrder=async o=>{try{await chatDoc(openRC).update({order:o})}catch(e){toast('Impossible : '+(e.message||e))}};
ZA.mup=a=>{const c=FR.chats[openRC];if(!isAdmin(c))return;const l=ranked(c),i=l.indexOf(a.dataset.u);if(i<1)return;[l[i-1],l[i]]=[l[i],l[i-1]];c.order=l;EXT.ov.mem31();saveOrder(l)};
ZA.mdn=a=>{const c=FR.chats[openRC];if(!isAdmin(c))return;const l=ranked(c),i=l.indexOf(a.dataset.u);if(i<0||i>=l.length-1)return;[l[i+1],l[i]]=[l[i],l[i+1]];c.order=l;EXT.ov.mem31();saveOrder(l)};
ZA.mtit=a=>{const c=FR.chats[openRC];if(!isAdmin(c))return;window.__mu=a.dataset.u;
 sheet(`<h3>Titre de ${E(nameOf(c,a.dataset.u))}</h3><div style="max-height:52vh;overflow:auto">${TITLES.map((t,i)=>`<button class="ttl31" data-act="Z" data-k="mset" data-i="${i}"><i>${t[0]}</i><span><b>${t[1]}</b><small>${t[2]}</small></span></button>`).join('')}<div class="ttl31 cu"><input id="mcu" maxlength="22" placeholder="Autre titre…"><button data-act="Z" data-k="mset" data-i="c">OK</button></div><button class="ghost" data-act="Z" data-k="mset" data-i="x" style="width:100%;margin-top:8px">Retirer le titre</button></div>`)};
ZA.mset=async a=>{const c=FR.chats[openRC],u=window.__mu,i=a.dataset.i;let r=null;if(i==='x')r=null;else if(i==='c'){const t=($q('#mcu')||{}).value.trim();if(!t)return;r={t,e:'⭐'}}else{const T=TITLES[+i];r={t:T[1],e:T[0]}}
 closeSheet();c.roles=Object.assign({},c.roles);if(r)c.roles[u]=r;else delete c.roles[u];EXT.ov.mem31();
 try{await chatDoc(openRC).update({['roles.'+u]:r?r:firebase.firestore.FieldValue.delete()})}catch(e){toast('Impossible : '+(e.message||e))}};
/* badge du titre à côté du nom dans les bulles */
let _rb=rbub;rbub=function(m){if(m.type==='sig'||m.type==='chunk')return '';let h=_rb(m);try{const c=FR.chats[openRC];const r=c&&c.roles&&c.roles[m.from];if(h&&r&&m.from!==FR.user.uid)h=h.replace(/(<(b|small) class="who"[^>]*>[^<]*<\/\2>)/,`$1<em class="rl">${E(r.e||'')} ${E(r.t)}</em>`)}catch(e){}
 const b=st3().blocked;if(b.includes(m.from)&&m.from!==FR.user.uid)return '';return h};

/* ============ 2. APPELS VOIX / VIDÉO (WebRTC) ============ */
const ICE=()=>{const l=[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']}];try{const t=JSON.parse(S.set.turn||'null');if(t)l.push(t)}catch(e){}return l};
let CALL=null,ringT=0,actx=null;
function ring(on){clearInterval(ringT);ringT=0;try{if(!on){navigator.vibrate&&navigator.vibrate(0);return}actx=actx||new (window.AudioContext||window.webkitAudioContext)();const beep=()=>{const o=actx.createOscillator(),g=actx.createGain();o.frequency.value=440;g.gain.value=.08;o.connect(g);g.connect(actx.destination);o.start();o.stop(actx.currentTime+.35);navigator.vibrate&&navigator.vibrate([300,200,300])};beep();ringT=setInterval(beep,2200)}catch(e){}}
const callUI=(title,sub,btns,video)=>{let d=$q('.call31');if(!d){d=document.createElement('div');d.className='call31';document.body.appendChild(d)}
 d.innerHTML=`<video class="rv" autoplay playsinline></video><video class="lv" autoplay playsinline muted></video><div class="cw"><div class="av big" style="--h:200">${E((title||'?')[0])}</div><h2>${E(title)}</h2><p class="cs">${sub}</p></div><div class="cb">${btns}</div>`;
 if(CALL){if(CALL.remote){const r=$q('.rv',d);r.srcObject=CALL.remote;if(video||CALL.video)d.classList.add('vid')}if(CALL.local){const l=$q('.lv',d);l.srcObject=CALL.local}}return d};
const B=(ic,k,cls)=>`<button class="${cls||''}" data-act="Z" data-k="${k}">${ic}</button>`;
function showCall(sub){const c=FR.chats[CALL.chat];const t=c?frTitle(c):'Appel';const vid=CALL.video;callUI(t,sub,B(CALL.muted?'🔇':'🎤','cmute')+(vid?B('📷','ccam'):'')+B('📵','cend','end'),vid)}
let tmr=0;function startTimer(){clearInterval(tmr);const t0=now();tmr=setInterval(()=>{const s=Math.floor((now()-t0)/1000),e=$q('.call31 .cs');if(e)e.textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')},1000)}
async function mkPC(chat,callId,video,other){const pc=new RTCPeerConnection({iceServers:ICE()});CALL.pc=pc;CALL.seen=0;CALL.remote=new MediaStream();
 pc.ontrack=e=>{e.streams[0].getTracks().forEach(t=>CALL.remote.addTrack(t));const r=$q('.call31 .rv');if(r){r.srcObject=CALL.remote;r.play&&r.play().catch(()=>{})}if(video)$q('.call31')&&$q('.call31').classList.add('vid')};
 pc.onicecandidate=e=>{if(e.candidate)chatDoc(chat).update({['ice_'+callId+'_'+FR.user.uid]:firebase.firestore.FieldValue.arrayUnion(JSON.stringify(e.candidate.toJSON()))}).catch(()=>{})};
 pc.onconnectionstatechange=()=>{if(!CALL)return;const s=pc.connectionState;if(s==='connected'){ring(false);showCall('00:00');startTimer()}if(s==='failed'){toast('La connexion a échoué (réseau). Réessaie.');endCall(true)}};
 CALL.local=await navigator.mediaDevices.getUserMedia({audio:true,video:video?{facingMode:'user'}:false});CALL.local.getTracks().forEach(t=>pc.addTrack(t,CALL.local));return pc}
ZA.rcall=async a=>{if(!on_()||!inRC())return toast('Appels disponibles entre amis');if(!window.RTCPeerConnection||!navigator.mediaDevices)return toast('Appels non pris en charge sur ce navigateur');if(CALL)return;
 const video=a.dataset.v==='video',chat=openRC,c=FR.chats[chat],other=(c.members||[]).find(u=>u!==FR.user.uid),id=rid();
 CALL={chat,id,video,out:1,other};
 try{const pc=await mkPC(chat,id,video,other);showCall('Appel en cours…');ring(true);const off=await pc.createOffer();await pc.setLocalDescription(off);
  await chatDoc(chat).update({call:{id,from:FR.user.uid,fname:S.me.name,video,offer:JSON.stringify(pc.localDescription),ts:now(),state:'ring'}});
  if(typeof notify==='function')(c.members||[]).filter(u=>u!==FR.user.uid).forEach(u=>notify(u,'📞 Appel '+(video?'vidéo ':'')+'de '+S.me.name,'Touche pour répondre'));
  setTimeout(()=>{if(CALL&&CALL.id===id&&!CALL.answered){toast('Pas de réponse');endCall(true)}},45000)}
 catch(e){toast(e&&e.name==='NotAllowedError'?'Autorise le micro (et la caméra) pour appeler':'Appel impossible');endCall(false)}};
function incoming(chat,call){if(CALL)return;CALL={chat,id:call.id,video:call.video,inc:1,call};const c=FR.chats[chat];ring(true);
 callUI(call.fname||frTitle(c),'Appel '+(call.video?'vidéo':'vocal')+' entrant…',B('📵','cdec','end')+B(call.video?'🎥':'📞','cacc','ok'),call.video)}
ZA.cacc=async()=>{if(!CALL||!CALL.inc)return;ring(false);const{chat,id,call,video}=CALL;
 try{const pc=await mkPC(chat,id,video,call.from);await pc.setRemoteDescription(JSON.parse(call.offer));const ans=await pc.createAnswer();await pc.setLocalDescription(ans);CALL.answered=1;showCall('Connexion…');
  await chatDoc(chat).update({callA:{id,answer:JSON.stringify(pc.localDescription),from:FR.user.uid}})}catch(e){toast('Impossible de répondre');endCall(true)}};
ZA.cdec=()=>endCall(true);ZA.cend=()=>endCall(true);
ZA.cmute=()=>{if(!CALL||!CALL.local)return;CALL.muted=!CALL.muted;CALL.local.getAudioTracks().forEach(t=>t.enabled=!CALL.muted);showCall($q('.call31 .cs').textContent)};
ZA.ccam=()=>{if(!CALL||!CALL.local)return;CALL.local.getVideoTracks().forEach(t=>t.enabled=!t.enabled)};
function endCall(notifyOther){const c=CALL;CALL=null;ring(false);clearInterval(tmr);try{c&&c.pc&&c.pc.close()}catch(e){}try{c&&c.local&&c.local.getTracks().forEach(t=>t.stop())}catch(e){}const d=$q('.call31');d&&d.remove();
 if(c&&notifyOther&&on_())chatDoc(c.chat).update({call:{id:c.id,from:FR.user.uid,state:'end',ts:now()}}).catch(()=>{})}
/* surveillance des appels dans tous les chats */
const handled={};
setInterval(()=>{if(!on_())return;Object.values(FR.chats||{}).forEach(c=>{const k=c.call;if(!k)return;
 if(k.state==='ring'&&k.from!==FR.user.uid&&now()-k.ts<45000&&!handled[k.id]&&!CALL){handled[k.id]=1;incoming(c.id,k)}
 if(CALL&&CALL.id===k.id&&k.state==='end'&&k.from!==FR.user.uid){toast('Appel terminé');endCall(false)}
 if(k.state==='ring'&&CALL&&CALL.inc&&CALL.id===k.id&&now()-k.ts>=45000){endCall(false)}
 if(CALL&&CALL.out&&CALL.id===k.id&&c.callA&&c.callA.id===k.id&&!CALL.answered&&c.callA.from!==FR.user.uid){CALL.answered=1;ring(false);showCall('Connexion…');CALL.pc.setRemoteDescription(JSON.parse(c.callA.answer)).catch(()=>{})}
 if(CALL&&CALL.id===k.id&&CALL.pc&&CALL.pc.remoteDescription){const ou=(c.members||[]).find(u=>u!==FR.user.uid),arr=c['ice_'+k.id+'_'+ou]||[];while(CALL.seen<arr.length){try{CALL.pc.addIceCandidate(JSON.parse(arr[CALL.seen]))}catch(e){}CALL.seen++}}})},700);
/* icônes d'appel dans l'en-tête (amis) */
setInterval(()=>{if(!inRC())return;const ch=$q('.chat .ch');if(ch&&!$q('.rcall31',ch)){const w=document.createElement('span');w.className='rcall31';w.innerHTML='<button data-act="Z" data-k="rcall" data-v="video" aria-label="Appel vidéo">🎥</button><button data-act="Z" data-k="rcall" data-v="voice" aria-label="Appel vocal">📞</button>';const m=$q('.rmenu30',ch);m?ch.insertBefore(w,m):ch.appendChild(w)}},700);

/* ============ 3. DIAGNOSTIC DES NOTIFICATIONS ============ */
EXT.ov.diag31=async function(){setOv(page('Diagnostic des notifications','',`<div class="pad"><p class="note">Vérification en cours…</p></div>`));
 const R=[];const add=(ok,t,h)=>R.push(`<div class="dg ${ok?'ok':'ko'}"><b>${ok?'✅':'❌'} ${t}</b>${ok?'':`<small>${h}</small>`}</div>`);
 add('Notification' in window,'Le navigateur gère les notifications','Utilise Chrome sur Android.');
 add(('Notification' in window)&&Notification.permission==='granted','Permission accordée','Appuie sur « Activer » ci-dessous, ou autorise-les dans les réglages du site.');
 let reg=null;try{reg=await navigator.serviceWorker.ready}catch(e){}add(!!reg,'Application installée (service worker)','Ajoute l’application à l’écran d’accueil depuis le menu de Chrome.');
 let sub=null;try{sub=reg&&await reg.pushManager.getSubscription()}catch(e){}add(!!sub,'Abonnement push créé sur ce téléphone','Appuie sur « Activer ».');
 add(on_(),'Compte Le Cercle connecté','Crée ou connecte ton compte (Paramètres → Compte).');
 let saved=false;try{if(on_()){const d=await FR.db.collection('users').doc(FR.user.uid).get();saved=!!(d.exists&&d.data().push)}}catch(e){}add(saved,'Abonnement enregistré pour que tes amis puissent te notifier','Appuie sur « Activer » avec le compte connecté.');
 const px=typeof proxyUrl==='function'?proxyUrl():'';add(!!px,'Relais (Cloudflare) configuré','Le relais n’est pas branché : vérifie RELAIS.txt.');
 let ping=false;if(px){try{const r=await fetch(px,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'ping'})});ping=r.status<500}catch(e){}}add(ping,'Le relais répond','Le Worker Cloudflare ne répond pas : redéploie-le.');
 setOv(page('Diagnostic des notifications','',`<div class="pad">${R.join('')}<button class="cta" data-act="Z" data-k="ninvgo" style="width:100%;margin:10px 0">🔔 Activer les notifications</button><button class="ghost" data-act="Z" data-k="dtest" style="width:100%">Envoyer un test à moi-même</button><p class="note" id="dres"></p><p class="note">Sur Android : Réglages → Applications → Chrome → Batterie → « Sans restriction ». Sans ça, le téléphone endort l’application et les messages arrivent en retard.</p></div>`))};
ZA.dtest=async()=>{const e=$q('#dres');if(!on_()){return toast('Connecte-toi d’abord')}e.textContent='Envoi…';try{await notify(FR.user.uid,'🔔 Test Le Cercle','Si tu vois ceci, tout fonctionne !')}catch(x){}setTimeout(()=>{const p=window.PUSHLAST;e.textContent=p?(p.ok?'Test envoyé : une notification doit arriver dans quelques secondes.':'Échec du relais : '+JSON.stringify(p).slice(0,120)):'Aucun envoi : abonnement ou relais manquant (voir les ❌ plus haut).'},1500)};
const _sn=EXT.ov.s_notif;EXT.ov.s_notif=function(){_sn();const p=$q('#ov .pad');p&&p.insertAdjacentHTML('beforeend','<button class="ghost" data-act="Z" data-k="diag" style="width:100%;margin-top:8px">🩺 Diagnostic complet</button>')};
ZA.diag=()=>{view.ov={t:'diag31'};renderOv()};

/* ============ 4. GROS FICHIERS ET VIDÉOS ============ */
const MAXB=3*1024*1024,CH=560000;
const toB64=blob=>new Promise(r=>{const f=new FileReader();f.onload=()=>r(String(f.result).split(',')[1]);f.readAsDataURL(blob)});
async function compressVideo(file,onp){return new Promise((res,rej)=>{const v=document.createElement('video');v.muted=true;v.playsInline=true;v.src=URL.createObjectURL(file);v.onloadedmetadata=()=>{if(!v.captureStream||!window.MediaRecorder)return rej(new Error('nc'));if(v.duration>75)return rej(new Error('long'));
  const s=v.captureStream();const mt=['video/webm;codecs=vp8,opus','video/webm'].find(t=>MediaRecorder.isTypeSupported(t));let rec;try{rec=new MediaRecorder(s,{mimeType:mt,videoBitsPerSecond:320000,audioBitsPerSecond:40000})}catch(e){return rej(e)}
  const ch=[];rec.ondataavailable=e=>e.data.size&&ch.push(e.data);rec.onstop=()=>res(new Blob(ch,{type:'video/webm'}));v.ontimeupdate=()=>onp&&onp(Math.round(v.currentTime/v.duration*100));v.onended=()=>rec.state!=='inactive'&&rec.stop();rec.start(500);v.play().catch(rej)};v.onerror=()=>rej(new Error('v'))})}
async function bigSend(file,kind){if(!inRC())return toast('Les gros fichiers marchent entre amis');let blob=file;
 if(kind==='vid'&&file.size>MAXB){try{toast('🎬 Compression de la vidéo (elle se lit pendant l’opération)…',6000);blob=await compressVideo(file,p=>{const e=$q('#toast');})}catch(e){return toast(e.message==='long'?'Vidéo trop longue (maximum 75 secondes)':'Compression impossible sur ce téléphone. Envoie une vidéo plus courte.')}}
 if(blob.size>MAXB)return toast('Fichier trop lourd ('+(blob.size/1048576).toFixed(1)+' Mo). Maximum 3 Mo.');
 const b64=await toB64(blob),n=Math.ceil(b64.length/CH),fid=rid(),chat=openRC;toast('Envoi… 0/'+n);
 try{for(let i=0;i<n;i++){await chatDoc(chat).collection('m').add({type:'chunk',fid,i,d:b64.slice(i*CH,(i+1)*CH),from:FR.user.uid,ts:now()});toast('Envoi… '+(i+1)+'/'+n)}
  await frSend(chat,{type:'bigfile',fid,n,mime:blob.type||file.type||'application/octet-stream',name:file.name||'fichier',size:blob.size,vid:/^video\//.test(blob.type||file.type)});toast('✅ Envoyé')}catch(e){toast('Envoi interrompu : '+frErr(e))}}
const BIG={};
ZA.bigget=async a=>{const id=a.dataset.fid,n=+a.dataset.n,mime=a.dataset.mime,name=a.dataset.name;a.disabled=true;a.textContent='Téléchargement…';
 try{if(!BIG[id]){const s=await chatDoc(openRC).collection('m').where('fid','==',id).get();const p=s.docs.map(d=>d.data()).filter(x=>x.type==='chunk').sort((x,y)=>x.i-y.i);if(p.length<n)throw new Error('incomplet');const bin=atob(p.map(x=>x.d).join(''));const u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);BIG[id]=URL.createObjectURL(new Blob([u],{type:mime}))}
  if(/^video\//.test(mime)){a.textContent='▶ Lire';a.dataset.act='Z';a.dataset.k='bigplay';a.disabled=false;ZA.bigplay(a)}else{const l=document.createElement('a');l.href=BIG[id];l.download=name;document.body.appendChild(l);l.click();l.remove();a.textContent='✅ Téléchargé';a.disabled=false}}
 catch(e){a.disabled=false;a.textContent='Réessayer';toast('Téléchargement impossible')}};
ZA.bigplay=a=>{const u=BIG[a.dataset.fid];if(!u)return ZA.bigget(a);const d=document.createElement('div');d.className='pv30';d.innerHTML='<div class="pt"><button data-x>✕</button><span></span><span></span></div><div class="st"><video src="'+u+'" controls autoplay playsinline></video></div>';d.querySelector('[data-x]').onclick=()=>d.remove();document.body.appendChild(d)};
const _rb2=rbub;rbub=function(m){if(m.type==='bigfile'){const me=m.from===FR.user.uid;return `<div class="b ${me?'me':'th'} rich">${me?'':`<small class="who">${E(m.fname||'')}</small>`}<div class="fut"><b>${m.vid?'🎬 Vidéo':'📎 '+E(m.name)}</b><small>${((+m.size||0)/1048576).toFixed(2)} Mo</small><button class="cbt" data-act="Z" data-k="bigget" data-fid="${E(m.fid)}" data-n="${+m.n||0}" data-mime="${E(m.mime)}" data-name="${E(m.name)}">${m.vid?'▶ Voir la vidéo':'⬇ Télécharger'}</button></div><span class="tm">${hm(m.ts)}</span></div>`}return _rb2(m)};
const _pf=ZA.pf;ZA.pf=function(a){const k=a.dataset.v;if(inRC()&&(k==='vid'||k==='fil')){try{closeSheet()}catch(e){}const i=document.createElement('input');i.type='file';i.accept=k==='vid'?'video/*':'*/*';i.style.display='none';i.onchange=()=>{const f=i.files&&i.files[0];i.remove();if(!f)return;if(f.size<=480*1024)return _pf(a);bigSend(f,k)};document.body.appendChild(i);i.click();return}return _pf(a)};

/* ============ 5. BOÎTE « IMPORTANT » ============ */
ZA.mstar=()=>{const t=(window.__bm||{}).txt;if(!t)return;closeSheet();st3().star.unshift({id:rid(),t,ts:now(),chat:inRC()?openRC:openChat,who:inRC()?(FR.chats[openRC]?frTitle(FR.chats[openRC]):''):''});save();toast('⭐ Ajouté à la boîte Important')};
const _om=window.__omHook;
document.addEventListener('click',e=>{const s=$q('#sheet .rxr');if(s&&!$q('#sheet .star31')){const g=$q('#sheet .sgrp');g&&g.insertAdjacentHTML('afterbegin','<button class="srow star31" data-act="Z" data-k="mstar"><i style="background:#f2a20c">⭐</i><span><b>Marquer important</b></span></button>')}},false);
EXT.ov.box31=function(){const o=st3(),t=(S.t28||{});const rem=(t.rem||[]).slice().sort((a,b)=>a.at-b.at),todo=t.todo||[],fav=o.star;
 setOv(page('Boîte Important','Tout ce qui compte, au même endroit',`<div class="pad"><h3>⭐ Messages importants</h3>${fav.length?fav.map(s=>`<div class="fhit"><p>${E(s.t)}</p><small>${E(s.who||'')} · ${E(fdt(s.ts))}</small> <button class="ghost" data-act="Z" data-k="stardel" data-id="${s.id}">Retirer</button></div>`).join(''):'<p class="note">Touche un message puis « Marquer important ».</p>'}<h3>⏰ Rappels</h3>${rem.length?rem.map(r=>`<div class="fhit"><b>${E(r.t)}</b> <small>${E(fdt(r.at))}</small></div>`).join(''):'<p class="note">Aucun rappel.</p>'}<h3>✅ Tâches</h3>${todo.length?todo.map(x=>`<div class="fhit">${x.done?'✅':'⬜'} ${E(x.t)}</div>`).join(''):'<p class="note">Aucune tâche.</p>'}</div>`))};
ZA.stardel=a=>{const o=st3();o.star=o.star.filter(x=>x.id!==a.dataset.id);save();EXT.ov.box31()};ZA.o_box=()=>{view.ov={t:'box31'};renderOv()};

/* ============ 6. MODE HORS CONNEXION ============ */
const _fs=frSend;frSend=async function(id,m){
 if(!navigator.onLine){st3().out.push({id,m});save();showOff();toast('📡 Hors connexion : ton message partira dès que le réseau revient');return}
 const k=st3().keys[id];if(k&&m.type==='text'&&m.t&&!m.enc){try{const e=await enc(id,m.t);m=Object.assign({},m,{t:'🔒 Message chiffré',enc:e.c,iv:e.iv})}catch(x){return toast('Chiffrement impossible')}}
 return _fs(id,m)};
async function flush(){const o=st3();if(!o.out.length||!navigator.onLine||!on_())return;const l=o.out.splice(0);save();for(const x of l){try{await _fs(x.id,x.m)}catch(e){o.out.push(x)}}save();showOff()}
function showOff(){let b=$q('#off31');const n=st3().out.length;if(navigator.onLine&&!n){b&&b.remove();return}if(!b){b=document.createElement('div');b.id='off31';document.body.appendChild(b)}b.textContent=navigator.onLine?'Envoi de '+n+' message(s) en attente…':'📡 Hors connexion'+(n?' · '+n+' message(s) en attente':'')}
window.addEventListener('online',()=>{showOff();flush()});window.addEventListener('offline',showOff);setInterval(()=>{flush();showOff()},8000);

/* ============ 7. CHIFFREMENT PAR CODE SECRET ============ */
const KC={};
async function key(id){const pw=st3().keys[id];if(!pw)return null;if(KC[id+pw])return KC[id+pw];const b=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']);return KC[id+pw]=await crypto.subtle.deriveKey({name:'PBKDF2',salt:new TextEncoder().encode('cercle:'+id),iterations:60000,hash:'SHA-256'},b,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
const b64=u=>btoa(String.fromCharCode(...new Uint8Array(u))),unb=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function enc(id,t){const k=await key(id),iv=crypto.getRandomValues(new Uint8Array(12));const c=await crypto.subtle.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(t));return{c:b64(c),iv:b64(iv)}}
const DEC={};
function decrypt(m){const kk=m.id+':'+m.iv;if(DEC[kk]!==undefined)return DEC[kk];DEC[kk]=null;(async()=>{try{const k=await key(openRC);if(!k){DEC[kk]='🔒 Message chiffré (code requis)';}else{const p=await crypto.subtle.decrypt({name:'AES-GCM',iv:unb(m.iv)},k,unb(m.enc));DEC[kk]=new TextDecoder().decode(p)}}catch(e){DEC[kk]='🔒 Code incorrect'}if(inRC())refreshRC&&refreshRC()})();return null}
const _rb3=rbub;rbub=function(m){if(m.enc&&m.iv){const t=decrypt(m);m=Object.assign({},m,{t:t||'🔒 …'})}return _rb3(m)};
ZA.encset=()=>{const id=openRC;sheet(`<h3>🔒 Chiffrer cette discussion</h3><p class="note">Choisis un code secret et donne-le à ton ami en personne. Vos messages écrits seront chiffrés : même sur nos serveurs, personne ne peut les lire sans ce code. Il faut le <b>même code des deux côtés</b>. Les photos et fichiers ne sont pas chiffrés.</p><input id="ecode" type="password" placeholder="Code secret" value="${E(st3().keys[id]||'')}"><button class="cta" data-act="Z" data-k="encok" style="width:100%;margin-top:8px">Enregistrer</button>${st3().keys[id]?'<button class="ghost" data-act="Z" data-k="encoff" style="width:100%;margin-top:8px">Désactiver</button>':''}`)};
ZA.encok=()=>{const v=($q('#ecode')||{}).value.trim();if(v.length<4)return toast('Au moins 4 caractères');st3().keys[openRC]=v;save();closeSheet();toast('🔒 Chiffrement activé');refreshRC&&refreshRC()};
ZA.encoff=()=>{delete st3().keys[openRC];save();closeSheet();toast('Chiffrement désactivé');refreshRC&&refreshRC()};

/* ============ 8. BLOQUER / SIGNALER ============ */
ZA.blk=async()=>{const c=FR.chats[openRC],o=(c.members||[]).find(u=>u!==FR.user.uid);if(!o)return;closeSheet();const b=st3();if(!b.blocked.includes(o))b.blocked.push(o);save();try{await FR.db.collection('users').doc(FR.user.uid).set({blk:b.blocked},{merge:true})}catch(e){}toast('🚫 Contact bloqué');refreshRC&&refreshRC()};
ZA.unblk=async a=>{const b=st3();b.blocked=b.blocked.filter(u=>u!==a.dataset.u);save();try{await FR.db.collection('users').doc(FR.user.uid).set({blk:b.blocked},{merge:true})}catch(e){}EXT.ov.blk31()};
ZA.rep=()=>{sheet(`<h3>🚩 Signaler</h3><p class="note">Dis-nous pourquoi. Le signalement est envoyé à l’équipe Le Cercle.</p>${['Harcèlement','Arnaque','Contenu choquant','Faux compte','Autre'].map(r=>`<button class="ghost" data-act="Z" data-k="repgo" data-r="${r}" style="width:100%;margin:4px 0">${r}</button>`).join('')}`)};
ZA.repgo=async a=>{closeSheet();const c=FR.chats[openRC],o=(c.members||[]).filter(u=>u!==FR.user.uid);try{await FR.db.collection('reports').add({from:FR.user.uid,target:o,chat:openRC,reason:a.dataset.r,ts:now()});toast('🚩 Signalement envoyé. Merci.')}catch(e){toast('Signalement non envoyé (règles Firebase à mettre à jour)')}};
EXT.ov.blk31=function(){const o=st3();setOv(page('Contacts bloqués','',`<div class="pad">${o.blocked.length?o.blocked.map(u=>`<div class="fhit"><b>${E(Object.values(FR.chats||{}).map(c=>(c.names||{})[u]).find(Boolean)||'Contact')}</b> <button class="ghost" data-act="Z" data-k="unblk" data-u="${u}">Débloquer</button></div>`).join(''):'<p class="note">Personne n’est bloqué.</p>'}</div>`))};
ZA.o_blk=()=>{view.ov={t:'blk31'};renderOv()};
const _nt=notify;notify=async function(u,title,body){try{const d=await FR.db.collection('users').doc(u).get();const b=d.exists&&d.data().blk;if(b&&b.includes(FR.user.uid))return}catch(e){}return _nt(u,title,body)};
new MutationObserver(()=>{const b=st3().blocked;if(!b.length)return;$a('#clist .cr[data-id]').forEach(r=>{const c=FR.chats&&FR.chats[r.dataset.id];if(c&&!c.group&&b.includes((c.members||[]).find(u=>u!==FR.user.uid)))r.remove()})}).observe(document.body,{childList:true,subtree:true});

/* ============ 9. FACTURES ============ */
ZA.o_inv=()=>{view.ov={t:'inv31'};renderOv()};
EXT.ov.inv31=function(){setOv(page('Petite facture','Crée un reçu à envoyer à ton client',`<div class="pad"><label>Ton nom / commerce</label><input id="ivn" value="${E(S.me.name)}"><label>Client</label><input id="ivc" placeholder="Nom du client"><label>Articles (un par ligne : description ; quantité ; prix)</label><textarea id="ivl" rows="5" placeholder="Pagne wax ; 2 ; 5000&#10;Livraison ; 1 ; 1000"></textarea><label>Devise</label><input id="ivd" value="F CFA"><button class="cta" data-act="Z" data-k="ivgo" style="width:100%;margin-top:8px">Créer la facture</button><p class="note">Un simple reçu : aucun paiement n’est géré par l’application.</p></div>`))};
ZA.ivgo=()=>{const rows=($q('#ivl')||{}).value.split('\n').map(l=>l.split(';').map(x=>x.trim())).filter(r=>r[0]).map(r=>({d:r[0],q:+r[1]||1,p:+String(r[2]||'0').replace(/\s/g,'')||0}));if(!rows.length)return toast('Ajoute au moins un article');
 const cur=($q('#ivd')||{}).value||'F',tot=rows.reduce((a,r)=>a+r.q*r.p,0),W=720,H=300+rows.length*54+140,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
 x.fillStyle='#fff';x.fillRect(0,0,W,H);x.fillStyle='#4b2bd6';x.fillRect(0,0,W,110);x.fillStyle='#fff';x.font='bold 38px sans-serif';x.fillText(($q('#ivn')||{}).value||'Facture',36,68);x.font='20px sans-serif';x.fillText('FACTURE · '+new Date().toLocaleDateString('fr-FR'),36,98);
 x.fillStyle='#222';x.font='24px sans-serif';x.fillText('Client : '+(($q('#ivc')||{}).value||'—'),36,170);x.fillStyle='#777';x.font='bold 18px sans-serif';x.fillText('ARTICLE',36,230);x.fillText('QTÉ',420,230);x.fillText('TOTAL',W-36-90,230);
 rows.forEach((r,i)=>{const y=280+i*54;x.fillStyle='#222';x.font='22px sans-serif';x.fillText(r.d.slice(0,26),36,y);x.fillText(String(r.q),430,y);const t=(r.q*r.p).toLocaleString('fr-FR')+' '+cur;x.fillText(t,W-36-x.measureText(t).width,y);x.fillStyle='#eee';x.fillRect(36,y+16,W-72,2)});
 const y=280+rows.length*54+40;x.fillStyle='#4b2bd6';x.font='bold 34px sans-serif';const tt='TOTAL : '+tot.toLocaleString('fr-FR')+' '+cur;x.fillText(tt,W-36-x.measureText(tt).width,y);x.fillStyle='#999';x.font='16px sans-serif';x.fillText('Créé avec Le Cercle',36,H-24);
 const url=c.toDataURL('image/jpeg',.82);window.__inv=url;sheet(`<h3>Facture prête</h3><img src="${url}" style="width:100%;border-radius:12px"><div class="row2"><button class="cta" data-act="Z" data-k="ivsend">Envoyer dans la discussion</button><button class="ghost" data-act="Z" data-k="ivdl">Enregistrer</button></div>`)};
ZA.ivsend=async()=>{if(inRC()){closeSheet();frSend(openRC,{type:'img',data:window.__inv}).catch(e=>toast(frErr(e)))}else if(inAI()){closeSheet();addMsg(openChat,{f:'me',type:'img',data:window.__inv,src:window.__inv});save();refreshChat()}else toast('Ouvre d’abord une discussion, puis réessaie depuis ✨')};
ZA.ivdl=()=>{const a=document.createElement('a');a.href=window.__inv;a.download='facture.jpg';document.body.appendChild(a);a.click();a.remove()};

/* ============ 10. AGENDA PARTAGÉ ============ */
ZA.agenda=()=>{if(!inRC())return toast('Agenda partagé : ouvre une discussion entre amis');closeSheet();view.ov={t:'agd31'};renderOv()};
EXT.ov.agd31=function(){const ev=(FR.msgs[openRC]||[]).filter(m=>m.type==='evt').sort((a,b)=>a.d-b.d),up=ev.filter(e=>e.d>=now()-864e5);
 setOv(page('Agenda partagé','',`<div class="pad"><button class="cta" data-act="Z" data-k="agadd" style="width:100%">+ Nouvel événement</button>${up.length?up.map(e=>{const rs=(FR.msgs[openRC]||[]).filter(x=>x.type==='rsvp'&&x.evt===e.id),last={};rs.forEach(r=>last[r.from]=r.y);const yes=Object.values(last).filter(Boolean).length;return `<div class="fhit"><b>📅 ${E(e.t)}</b><br><small>${E(fdt(e.d))}${e.l?' · 📍 '+E(e.l):''}</small><br><small>${yes} participant(s) · proposé par ${E(e.fname||'')}</small></div>`}).join(''):'<p class="note">Aucun événement à venir dans cette discussion.</p>'}</div>`))};
ZA.agadd=()=>{view.ov={t:'chat',id:openRC};renderOv();setTimeout(()=>ZA.pf({dataset:{v:'evt'}}),200)};

/* ============ 11. Options ⋮ complètes (amis) ============ */
ZA.ropts=()=>{const c=on_()&&FR.chats[openRC];if(!c)return;const R=(ic,t,v,col)=>`<button class="srow" data-act="Z" data-k="ropt" data-v="${v}"><i style="background:${col}">${ic}</i><span><b>${t}</b></span><em>›</em></button>`;
 sheet(`<h3>${E(frTitle(c))}</h3><div class="sgrp">${R('👥','Membres et rôles','mem','#7c5cff')}${R('🔎','Rechercher','find','#2f80ed')}${R('😊','Stickers et emojis','sticker','#f2a20c')}${R('💨','Messages éphémères','eph','#e5484d')}${R('🔐','Chiffrer (code secret)','enc','#18a77a')}${R('📅','Agenda partagé','agenda','#e8467c')}${R('🖼️','Photos de la discussion','alb','#e8467c')}${R('🧠','Résumé','sum','#7c5cff')}${R('🕒','Programmer un message','sch','#5b6cff')}${R('🔒','Verrouiller la discussion','lock','#18a77a')}${R('🎨','Fond d’écran','wall','#7c5cff')}${c.group?'':R('🚫','Bloquer','blk','#e5484d')+R('🚩','Signaler','rep','#e5484d')}</div>`)};
const _ropt=ZA.ropt;ZA.ropt=function(a){const v=a.dataset.v;if(v==='mem')return ZA.mem31();if(v==='enc'){closeSheet();return setTimeout(ZA.encset,40)}if(v==='agenda')return ZA.agenda();if(v==='blk')return ZA.blk();if(v==='rep'){closeSheet();return setTimeout(ZA.rep,40)}return _ropt(a)};

document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('.chat .ch .ci');if(t&&inRC()&&FR.chats[openRC]&&FR.chats[openRC].group){e.stopPropagation();ZA.mem31()}},true);
/* ============ 12. Entrées dans « Outils du Cercle » ============ */
const _hub=EXT.ov.hub28;EXT.ov.hub28=function(){_hub();const g=$q('.hubg');if(!g)return;const add=[['⭐','Important','o_box','#f2a20c'],['🧾','Facture','o_inv','#18a77a'],['🚫','Bloqués','o_blk','#e5484d'],['🩺','Notifications','diag','#2f80ed']];g.insertAdjacentHTML('beforeend',add.map((h,i)=>`<button class="hubt" style="--i:${12+i}" data-act="Z" data-k="${h[2]}"><i style="background:${h[3]}">${h[0]}</i><b>${h[1]}</b></button>`).join(''))};

const css=`
.mem31{display:flex;align-items:center;gap:10px;padding:10px 12px;margin:8px 0;border-radius:16px;background:#ffffff0d;border:1px solid #ffffff10}body[data-mode=light] .mem31{background:#f4f2ff;border-color:#4b2bd61a}
.mem31 .rk{width:26px;height:26px;border-radius:50%;background:#4b2bd6;color:#fff;display:flex;align-items:center;justify-content:center;font-size:13px;flex:none}
.mem31 .mi{flex:1;min-width:0}.mem31 .mi b{display:block}.mem31 .mi small{opacity:.55}
.mem31 .mc{display:flex;gap:4px}.mem31 .mc button{border:0;border-radius:10px;background:#4b2bd626;color:inherit;width:34px;height:34px}
.rl{display:inline-block;margin-left:6px;padding:1px 8px;border-radius:10px;background:#ffb02033;color:#ffb020;font-size:11px;font-style:normal;font-weight:700}
body[data-mode=light] .rl{color:#a86400;background:#ffb02040}.adm{font-style:normal;font-size:10px;background:#4b2bd6;color:#fff;border-radius:8px;padding:1px 6px}
.ttl31{display:flex;align-items:center;gap:12px;width:100%;border:0;border-radius:14px;background:#ffffff0d;color:inherit;padding:10px 12px;margin:6px 0;text-align:left}body[data-mode=light] .ttl31{background:#f4f2ff}.ttl31 i{font-style:normal;font-size:24px}.ttl31 b{display:block}.ttl31 small{opacity:.6}.ttl31.cu{gap:8px}.ttl31.cu input{flex:1}
.call31{position:fixed;inset:0;z-index:700;background:linear-gradient(160deg,#1b1340,#0d0e13);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center}
.call31 .rv{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:none}.call31.vid .rv{display:block}.call31 .lv{position:absolute;right:14px;top:calc(env(safe-area-inset-top,0px) + 14px);width:96px;height:140px;object-fit:cover;border-radius:14px;border:2px solid #fff4;display:none;z-index:2}.call31.vid .lv{display:block}
.call31 .cw{position:relative;z-index:2;text-align:center;text-shadow:0 2px 12px #0008}.call31.vid .cw{position:absolute;top:70px}.call31 .av.big{width:120px;height:120px;font-size:50px;margin:0 auto 14px;animation:ring 2.4s ease-out infinite}.call31.vid .av.big{display:none}
.call31 h2{margin:0;font-size:26px}.call31 .cs{opacity:.8}
.call31 .cb{position:absolute;bottom:calc(env(safe-area-inset-bottom,0px) + 50px);display:flex;gap:22px;z-index:3}.call31 .cb button{width:68px;height:68px;border-radius:50%;border:0;font-size:28px;background:#ffffff2e;color:#fff}.call31 .cb .end{background:#e5484d}.call31 .cb .ok{background:#2bb673}
.rcall31 button,.rmenu30{border:0;background:transparent;color:inherit;font-size:20px;padding:6px 7px}
.dg{padding:10px 12px;margin:8px 0;border-radius:14px;background:#ffffff0d}.dg.ko{background:#e5484d1f}.dg small{display:block;opacity:.75;margin-top:3px}body[data-mode=light] .dg{background:#f4f2ff}body[data-mode=light] .dg.ko{background:#ffe9ea}
#off31{position:fixed;top:0;left:0;right:0;z-index:650;text-align:center;padding:calc(env(safe-area-inset-top,0px) + 6px) 10px 6px;background:#e5484d;color:#fff;font-size:13px;font-weight:700}
.cbt{display:inline-block;margin-top:8px;border:0;border-radius:12px;padding:9px 14px;background:#ffffff26;color:inherit;font-weight:700;text-decoration:none}
`;
const st=document.createElement('style');st.id='css31';st.textContent=css;document.head.appendChild(st);
showOff();
})();

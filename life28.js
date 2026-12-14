/* life28 — Outils du Cercle : résumé, recherche par sens, traduction, reformuler, dicter, programmer, éphémères, vue unique,
   verrouillage, heures calmes, album, position en direct, date à voter, rappels/tâches, message du futur, tontine, expressions locales, guide */
(function(){
const $q=(s,r)=>(r||document).querySelector(s),$a=(s,r)=>[...(r||document).querySelectorAll(s)];
const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const inRC=()=>typeof openRC!=='undefined'&&openRC&&!(typeof openChat!=='undefined'&&openChat);
const inAI=()=>typeof openChat!=='undefined'&&!!openChat;
const on_=()=>typeof FR!=='undefined'&&FR.user;
const uid_=()=>on_()?FR.user.uid:'me';
const now=()=>Date.now();
const rid=()=>now().toString(36)+Math.random().toString(36).slice(2,6);
const fdt=t=>{try{return new Date(t).toLocaleString('fr-FR',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}catch(e){return ''}};
const isoLocal=ms=>{const d=new Date(ms);return new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,16)};
const store=()=>{S.t28=S.t28||{};const o=S.t28;o.rem=o.rem||[];o.todo=o.todo||[];o.fut=o.fut||[];o.sched=o.sched||[];o.tont=o.tont||[];o.eph=o.eph||{};o.lock=o.lock||{pin:'',ids:[]};o.quiet=o.quiet||{on:0,from:'22:00',to:'07:00'};o.fired=o.fired||{};return o};
const hash=p=>{let h=5381;const s='cercle'+p;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return String(h)};

/* ---------- messages de la discussion ouverte ---------- */
function cur(){ // [{who,me,t,type,ts,id}]
 if(inRC())return(FR.msgs[openRC]||[]).filter(m=>!['vote','rsvp','lupd','sig','chunk','react'].includes(m.type)).map(m=>({who:m.fname||'?',me:m.from===FR.user.uid,t:m.type==='text'?m.t:m.type==='poll'?'[sondage] '+m.q:m.type==='evt'?'[événement] '+m.t:'['+m.type+']',type:m.type,ts:m.ts,id:m.id,d:m}));
 if(inAI()){const nm=(()=>{try{return getDef(openChat).name}catch(e){return 'Perso'}})();return(S.chats[openChat]||[]).map(m=>({who:m.f==='me'?S.me.name:(m.by&&getDef(m.by)?getDef(m.by).name:nm),me:m.f==='me',t:m.type==='text'||!m.type?m.t:'['+m.type+']',type:m.type||'text',ts:m.ts,id:m.id,d:m}))}
 return[]}
const chatKey=()=>inRC()?openRC:inAI()?openChat:null;
function ask(sys,user,max){return aiCall([{role:'system',content:sys},{role:'user',content:user}],{max:max||400,temp:.4}).then(r=>String(typeof r==='string'?r:(r&&(r.text||r.t||r.content))||'').trim())}
function push(m){if(inRC())return frSend(openRC,m).catch(e=>toast(frErr(e)));if(inAI()){addMsg(openChat,Object.assign({f:'me'},m));save();refreshChat();return Promise.resolve()}toast('Ouvre une discussion d’abord');return Promise.resolve()}
const composer=()=>$q('#rinp')||$q('#inp');
function putText(t,append){const i=composer();if(!i)return toast('Ouvre une discussion');i.value=append&&i.value?i.value+' '+t:t;i.dispatchEvent(new Event('input',{bubbles:true}));i.focus()}
async function silent(id,m){m.from=FR.user.uid;m.ts=now();m.fname=S.me.name;await FR.db.collection('chats').doc(id).collection('m').add(m)}

/* ---------- bouton ✨ discret dans le champ de saisie (visible quand on écrit) ---------- */
setInterval(()=>{const clp=$q('.comp .pill .clp');if(clp&&!$q('.pill .t28b')){const b=document.createElement('button');b.type='button';b.className='t28b';b.textContent='✨';b.setAttribute('aria-label','Outils');b.dataset.act='Z';b.dataset.k='t28';clp.before(b)}},700);

const ITEMS=[['img','🖼️','Galerie','#7c5cff'],['cam','📸','Caméra','#e8467c'],['loc','📍','Position','#18a77a'],['con','👤','Contact','#2f80ed'],['fil','📄','Document','#5b6cff'],['poll','📊','Sondage','#f2a20c'],['evt','📅','Événement','#e5484d']];
const SECS=[['🧠','Comprendre','Résumé, recherche',[['sum','🧠','Résumé','#7c5cff'],['find','🔎','Chercher','#2f80ed']]],
 ['✍️','Écrire','Reformuler, dicter, programmer',[['ref','✍️','Reformuler','#e8467c'],['dic','🎙️','Dicter','#18a77a'],['exp','🗣️','Expressions','#f2a20c'],['sch','🕒','Programmer','#5b6cff'],['fut','⏳','Message futur','#7c5cff']]],
 ['🛡️','Protéger','Éphémères, vue unique, verrou',[['eph','💨','Éphémères','#e5484d'],['once','👁️','Vue unique','#18a77a'],['lock','🔒','Verrouiller','#5b6cff']]],
 ['🧭','Organiser','Position, date, album, rappel',[['live','📡','Position live','#2f80ed'],['date','📆','Trouver date','#f2a20c'],['alb','🖼️','Album','#e8467c'],['rem','⏰','Rappel / tâche','#e5484d']]]];
const grid=l=>`<div class="atg">${l.map(t=>`<button data-act="Z" data-k="${t.length>4?'pf':'tv'}" data-v="${t[0]}"><i style="background:${t[3]}">${t[1]}</i><span>${t[2]}</span></button>`).join('')}</div>`;
function attachSheet(tab){sheet(`<div class="atsh28"><div class="seg28"><button class="${tab==='j'?'on':''}" data-act="Z" data-k="atab" data-v="j">Joindre</button><button class="${tab==='o'?'on':''}" data-act="Z" data-k="atab" data-v="o">✨ Outils</button></div>
 <div class="pane28" ${tab==='j'?'':'hidden'}>${grid(ITEMS.map(i=>i.concat('x')))}</div>
 <div class="pane28" ${tab==='o'?'':'hidden'}>${SECS.map((s,n)=>`<div class="acc28"><button class="ah" data-act="Z" data-k="acc" data-n="${n}"><i>${s[0]}</i><span><b>${s[1]}</b><small>${s[2]}</small></span><em>›</em></button><div class="ab" hidden>${grid(s[3])}</div></div>`).join('')}<p class="note">Touche un message pour réagir (❤️ 😂 👍), répondre, traduire ou créer un rappel.</p></div></div>`)}
ZA.attach=()=>attachSheet('j');
ZA.t28=()=>{if(!chatKey())return toast('Ouvre une discussion');attachSheet('o')};
ZA.atab=a=>{const t=a.dataset.v,w=a.closest('.atsh28');$a('.seg28 button',w).forEach(b=>b.classList.toggle('on',b===a));$a('.pane28',w).forEach((p,i)=>p.hidden=(i===0)!==(t==='j'))};
ZA.acc=a=>{const w=a.closest('.pane28'),b=a.nextElementSibling,open=!b.hidden;$a('.ab',w).forEach(x=>x.hidden=true);$a('.ah',w).forEach(x=>x.classList.remove('op'));if(!open){b.hidden=false;a.classList.add('op')}};
ZA.tv=a=>{const v=a.dataset.v;try{closeSheet()}catch(e){}setTimeout(()=>({sum,find,ref,dic,exp,sch,fut,eph,once,live,date,alb,lock,rem}[v]||(()=>{}))(),30)};

/* 1. Résumé */
async function sum(){const l=cur().filter(m=>m.t&&m.t[0]!=='[').slice(-80);if(l.length<3)return toast('Pas assez de messages à résumer');
 sheet('<h3>🧠 Résumé</h3><p class="note">Lecture de la discussion…</p>');
 try{const r=await ask('Tu résumes des conversations de messagerie en français. Sois concret et bref.','Résume cette discussion en 5 lignes maximum, puis donne deux listes courtes : « Décisions » et « À faire » (écris « rien » si vide).\n\n'+l.map(m=>m.who+' : '+m.t).join('\n'),380);
  sheet(`<h3>🧠 Résumé</h3><div class="rcp">${E(r).replace(/\n/g,'<br>')}</div><button class="ghost" data-act="closesheet" style="width:100%">Fermer</button>`)}catch(e){sheet('<h3>🧠 Résumé</h3><p class="note">Impossible pour le moment (IA indisponible). Réessaie dans un instant.</p><button class="ghost" data-act="closesheet">Fermer</button>')}}
/* 3. Recherche par sens */
function find(){sheet('<h3>🔎 Chercher dans la discussion</h3><input id="fq" placeholder="Ex : le restaurant dont Awa parlait"><button class="cta" data-act="Z" data-k="findgo" style="width:100%;margin-top:8px">Chercher</button><div id="fres"></div>')}
ZA.findgo=async()=>{const q=($q('#fq')||{}).value.trim();if(!q)return;const box=$q('#fres');box.innerHTML='<p class="note">Recherche…</p>';
 const l=cur().filter(m=>m.t&&m.t[0]!=='[').slice(-150),ql=q.toLowerCase().split(/\s+/).filter(w=>w.length>2);let hits=[];
 try{const r=await ask('Tu retrouves des messages par leur sens. Réponds uniquement par les numéros des messages pertinents, séparés par des virgules (maximum 6), ou par « aucun ».','Recherche : « '+q+' »\n\n'+l.map((m,i)=>i+' | '+m.who+' : '+m.t.slice(0,160)).join('\n'),60);hits=(r.match(/\d+/g)||[]).map(Number).filter(i=>l[i]).slice(0,6).map(i=>l[i])}catch(e){}
 if(!hits.length)hits=l.filter(m=>ql.some(w=>m.t.toLowerCase().includes(w))).slice(-6);
 box.innerHTML=hits.length?hits.map(m=>`<div class="fhit"><b>${E(m.who)}</b> <small>${E(fdt(m.ts))}</small><p>${E(m.t)}</p></div>`).join(''):'<p class="note">Rien trouvé.</p>'};
/* 7. Reformuler */
function ref(){const i=composer();if(!i||!i.value.trim())return toast('Écris d’abord ton message, puis touche ✨ → Reformuler');
 sheet('<h3>✍️ Reformuler mon message</h3><div class="row2"><button class="ghost" data-act="Z" data-k="refgo" data-v="plus poli et respectueux">Plus poli</button><button class="ghost" data-act="Z" data-k="refgo" data-v="plus court et direct">Plus court</button></div><div class="row2"><button class="ghost" data-act="Z" data-k="refgo" data-v="plus chaleureux et amical">Plus chaleureux</button><button class="ghost" data-act="Z" data-k="refgo" data-v="plus professionnel">Pro</button></div>')}
ZA.refgo=async a=>{const i=composer(),t=i&&i.value.trim();closeSheet();if(!t)return;toast('Reformulation…');
 try{const r=await ask('Tu réécris des messages de messagerie en gardant le sens, la langue et la personne qui parle. Réponds uniquement par le message réécrit.','Réécris ce message de façon '+a.dataset.v+' :\n'+t,200);if(r)putText(r.replace(/^["«]|["»]$/g,''))}catch(e){toast('IA indisponible')}};
/* dicter */
function dic(){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return toast('La dictée n’est pas disponible sur ce navigateur (essaie Chrome)');
 const r=new SR();r.lang='fr-FR';r.interimResults=false;toast('🎙️ Parle maintenant…');r.onresult=e=>{putText(e.results[0][0].transcript,true)};r.onerror=()=>toast('Dictée impossible (autorise le micro)');r.start()}
/* 8' Expressions locales */
const EXPS={'Saluer':['On est ensemble 🤝','C’est comment ?','On dit quoi ?','Je suis là, mon frère','Ma sœur, comment tu vas ?','Bonne arrivée !'],'Rassurer':['Ça va aller 🙏','Y a pas drap','Je gère','Pas de souci, on s’arrange','Courage à toi 💪','Dieu est grand'],'Rendez-vous':['Tu es où là ?','Je suis en route 🚗','J’arrive dans 5 minutes','On se capte à quelle heure ?','Je te fais signe','Je suis devant'],'Féliciter':['Félicitations, c’est mérité 👏','Bonne fête à toi 🎉','Merci beaucoup, c’est gentil','C’est lourd ! 🔥','Tu as bien géré','Bravo, on est fiers de toi']};
function exp(){sheet(`<h3>🗣️ Parler comme chez nous</h3><div style="max-height:56vh;overflow:auto">${Object.keys(EXPS).map(k=>`<div class="sec">${k}</div><div class="xps">${EXPS[k].map(x=>`<button data-act="Z" data-k="xp" data-t="${E(x)}">${E(x)}</button>`).join('')}</div>`).join('')}</div>`)}
ZA.xp=a=>{closeSheet();putText(a.dataset.t,true)};
/* 8. Programmer */
function sch(){const i=composer();sheet(`<h3>🕒 Programmer un message</h3><label>Message</label><textarea id="sct" rows="3">${E(i?i.value:'')}</textarea><label>Envoi le</label><input id="scd" type="datetime-local" value="${isoLocal(now()+36e5)}"><div class="row2"><button class="cta" data-act="Z" data-k="scgo">Programmer</button><button class="ghost" data-act="closesheet">Annuler</button></div><p class="note">Le message part à l’heure prévue si l’application est ouverte à ce moment-là. Sinon il part dès que tu la rouvres.</p>`)}
ZA.scgo=()=>{const t=($q('#sct')||{}).value.trim(),d=new Date(($q('#scd')||{}).value).getTime();if(!t||!d)return toast('Message et date requis');
 store().sched.push({id:rid(),kind:inRC()?'rc':'ai',chat:chatKey(),m:{type:'text',t},at:d});save();closeSheet();const i=composer();if(i)i.value='';toast('🕒 Programmé pour '+fdt(d))};
async function runSched(){const o=store();const due=o.sched.filter(x=>x.at<=now());if(!due.length)return;
 for(const x of due){try{if(x.kind==='rc'){if(!on_())continue;await frSend(x.chat,Object.assign({},x.m))}else{addMsg(x.chat,{f:'me',type:'text',t:x.m.t});if(openChat===x.chat)refreshChat()}o.sched=o.sched.filter(y=>y.id!==x.id)}catch(e){}}save()}
/* 6'. Message du futur */
function fut(){sheet(`<h3>⏳ Message du futur</h3><label>Pour</label><div class="seg" id="fpo"><button class="on" data-v="me">Moi-même</button><button data-v="chat">${inRC()?'Cette discussion':'Cette discussion (aucun ami)'}</button></div><label>Ton message</label><textarea id="ftt" rows="4" placeholder="Écris à ton futur toi, ou à un ami…"></textarea><label>S’ouvrira le</label><input id="ftd" type="datetime-local" value="${isoLocal(now()+30*864e5)}"><div class="row2"><button class="cta" data-act="Z" data-k="futgo">Sceller</button><button class="ghost" data-act="closesheet">Annuler</button></div>`);
 $q('#fpo').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$a('#fpo button').forEach(x=>x.classList.toggle('on',x===b))})}
ZA.futgo=async()=>{const t=($q('#ftt')||{}).value.trim(),at=new Date(($q('#ftd')||{}).value).getTime();const to=($q('#fpo .on')||{dataset:{v:'me'}}).dataset.v;if(!t||!at||at<=now())return toast('Message et date future requis');
 if(to==='chat'&&inRC()){closeSheet();await frSend(openRC,{type:'future',t,at}).catch(e=>toast(frErr(e)));return toast('⏳ Message scellé envoyé')}
 store().fut.push({id:rid(),t,at,made:now(),open:0});save();closeSheet();toast('⏳ Scellé jusqu’au '+fdt(at))};
EXT.ov.fut28=function(){const o=store();const l=o.fut.slice().sort((a,b)=>a.at-b.at);
 setOv(page('Messages du futur','',`<div class="pad"><button class="cta" data-act="Z" data-k="futnew" style="width:100%">+ Écrire un message au futur</button>${l.length?l.map(f=>`<div class="fhit"><b>${f.open?'📬 Ouvert':'🔒 Scellé'}</b> <small>${f.open?'écrit le '+fdt(f.made):'s’ouvre le '+fdt(f.at)}</small>${f.open?`<p>${E(f.t)}</p>`:''}</div>`).join(''):'<p class="note">Aucun message pour l’instant. Écris-toi quelque chose pour dans un mois, un an…</p>'}</div>`))};
ZA.futnew=()=>{if(!chatKey()){S.t28.__nochat=1}fut2()};
function fut2(){sheet(`<h3>⏳ Message du futur</h3><label>Ton message</label><textarea id="ftt" rows="4"></textarea><label>S’ouvrira le</label><input id="ftd" type="datetime-local" value="${isoLocal(now()+30*864e5)}"><div class="row2"><button class="cta" data-act="Z" data-k="futgo2">Sceller</button><button class="ghost" data-act="closesheet">Annuler</button></div>`)}
ZA.futgo2=()=>{const t=($q('#ftt')||{}).value.trim(),at=new Date(($q('#ftd')||{}).value).getTime();if(!t||!at||at<=now())return toast('Message et date future requis');store().fut.push({id:rid(),t,at,made:now(),open:0});save();closeSheet();toast('⏳ Scellé');EXT.ov.fut28()};
function checkFut(){const o=store();o.fut.forEach(f=>{if(!f.open&&f.at<=now()){f.open=1;save();toast('⏳ Un message de ton passé vient de s’ouvrir !',5000);notif('⏳ Message du passé','Un message que tu t’étais écrit vient de s’ouvrir.')}})}
/* 9. Éphémères */
function eph(){const cur_=inRC()?((FR.chats[openRC]||{}).eph||0):(store().eph[openChat]||0);
 sheet(`<h3>💨 Messages éphémères</h3><p class="note">Les messages disparaissent après le délai choisi. Actuel : <b>${cur_?({864e5:'24 heures',6048e5:'7 jours'}[cur_]||'personnalisé'):'désactivé'}</b></p><div class="row2"><button class="ghost" data-act="Z" data-k="ephset" data-v="0">Désactiver</button><button class="ghost" data-act="Z" data-k="ephset" data-v="86400000">24 heures</button><button class="ghost" data-act="Z" data-k="ephset" data-v="604800000">7 jours</button></div>`)}
ZA.ephset=async a=>{const v=+a.dataset.v;closeSheet();if(inRC()){try{await FR.db.collection('chats').doc(openRC).update({eph:v})}catch(e){return toast('Réglage impossible')}}else if(inAI()){store().eph[openChat]=v;save()}toast(v?'💨 Messages éphémères activés':'Messages éphémères désactivés')};
function purge(){const o=store();Object.keys(o.eph).forEach(id=>{const v=o.eph[id];if(v&&S.chats[id]){const n=S.chats[id].length;S.chats[id]=S.chats[id].filter(m=>m.ts>now()-v);if(S.chats[id].length!==n){save();if(openChat===id)refreshChat()}}});
 if(on_()){Object.values(FR.chats||{}).forEach(c=>{if(!c.eph)return;((FR.msgs||{})[c.id]||[]).forEach(m=>{if(m.from===FR.user.uid&&m.ts<now()-c.eph)FR.db.collection('chats').doc(c.id).collection('m').doc(m.id).delete().catch(()=>{})})})}}
/* 9'. Vue unique */
function once(){if(!inRC())return toast('La vue unique marche entre amis (pas avec les personnages)');
 const i=document.createElement('input');i.type='file';i.accept='image/*';i.style.display='none';i.onchange=async()=>{const f=i.files&&i.files[0];i.remove();if(!f)return;const d=await shr(f,900,.65);if(!d)return toast('Photo illisible');frSend(openRC,{type:'img',data:d,once:1}).then(()=>toast('👁️ Photo à vue unique envoyée')).catch(e=>toast(frErr(e)))};document.body.appendChild(i);i.click()}
const shr=(f,px,q)=>new Promise(r=>{const x=new FileReader();x.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,px/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);r(c.toDataURL('image/jpeg',q))};im.onerror=()=>r(null);im.src=x.result};x.readAsDataURL(f)});
const seen=()=>{try{return JSON.parse(localStorage.getItem('cercle.once')||'{}')}catch(e){return{}}};
ZA.onceopen=a=>{const m=((FR.msgs||{})[openRC]||[]).find(x=>x.id===a.dataset.id);if(!m)return;const s=seen();s[m.id]=1;try{localStorage.setItem('cercle.once',JSON.stringify(s))}catch(e){}
 const d=document.createElement('div');d.className='onc';d.innerHTML=`<img src="${E(m.data)}"><button>Fermer</button><small>Cette photo ne s’ouvrira plus.</small>`;d.querySelector('button').onclick=()=>{d.remove();refreshRC()};document.body.appendChild(d)};
/* 14. Position en direct */
function live(){if(!inRC())return toast('La position en direct marche entre amis');if(!navigator.geolocation)return toast('Position indisponible');
 sheet('<h3>📡 Position en direct</h3><p class="note">Ton ami voit où tu es, mise à jour toutes les 30 secondes, pendant la durée choisie. Garde l’application ouverte.</p><div class="row2"><button class="ghost" data-act="Z" data-k="livego" data-v="15">15 min</button><button class="ghost" data-act="Z" data-k="livego" data-v="30">30 min</button><button class="ghost" data-act="Z" data-k="livego" data-v="60">1 heure</button></div>')}
let watch=0,liveEnd=0,liveRef='',lastUp=0;
ZA.livego=async a=>{closeSheet();const mins=+a.dataset.v;liveRef=rid();liveEnd=now()+mins*6e4;const chat=openRC;
 await frSend(chat,{type:'live',ref:liveRef,until:liveEnd}).catch(e=>toast(frErr(e)));
 if(watch)navigator.geolocation.clearWatch(watch);lastUp=0;
 watch=navigator.geolocation.watchPosition(p=>{if(now()>liveEnd){navigator.geolocation.clearWatch(watch);watch=0;return}if(now()-lastUp<30000)return;lastUp=now();silent(chat,{type:'lupd',ref:liveRef,lat:+p.coords.latitude.toFixed(5),lng:+p.coords.longitude.toFixed(5)}).catch(()=>{})},()=>toast('Autorise la position'),{enableHighAccuracy:true});
 toast('📡 Position partagée pendant '+mins+' min')};
ZA.livestop=()=>{if(watch)navigator.geolocation.clearWatch(watch);watch=0;liveEnd=0;toast('Partage arrêté');refreshRC()};
/* 13. Date à voter */
function date(){const b=now()+864e5;sheet(`<h3>📆 Trouver une date</h3><label>De quoi s’agit-il ?</label><input id="dq" maxlength="80" placeholder="Ex : Dîner entre amis"><label>Créneaux proposés</label>${[0,1,2].map(i=>`<input class="dd" type="datetime-local" value="${isoLocal(b+i*864e5)}">`).join('')}<div class="row2"><button class="cta" data-act="Z" data-k="datego">Envoyer le vote</button><button class="ghost" data-act="closesheet">Annuler</button></div>`)}
ZA.datego=()=>{const q=($q('#dq')||{}).value.trim()||'Quand êtes-vous libres ?',o=$a('.dd').map(i=>i.value).filter(Boolean).map(v=>fdt(new Date(v).getTime()));if(o.length<2)return toast('Au moins 2 créneaux');closeSheet();push({type:'poll',q:'📆 '+q,o})};
/* 12. Album */
function alb(){const im=cur().filter(m=>m.type==='img'&&(m.d.data||m.d.src)&&!m.d.once);if(!im.length)return toast('Aucune photo dans cette discussion');
 sheet(`<h3>🖼️ Album (${im.length})</h3><div class="alb">${im.map(m=>`<img src="${E(m.d.data||m.d.src)}" data-act="Z" data-k="albv" data-s="${E(m.id)}">`).join('')}</div>`)}
ZA.albv=a=>{const m=cur().find(x=>String(x.id)===a.dataset.s);if(!m)return;const d=document.createElement('div');d.className='onc';d.innerHTML=`<img src="${E(m.d.data||m.d.src)}"><button>Fermer</button>`;d.querySelector('button').onclick=()=>d.remove();document.body.appendChild(d)};
/* 10. Verrouillage */
function lock(){const o=store();const id=chatKey();const is=o.lock.ids.includes(id);
 if(is){o.lock.ids=o.lock.ids.filter(x=>x!==id);save();return toast('🔓 Discussion déverrouillée')}
 if(!o.lock.pin){sheet('<h3>🔒 Créer un code</h3><p class="note">Choisis un code à 4 chiffres. Les discussions verrouillées disparaissent de la liste.</p><input id="lpn" type="password" inputmode="numeric" maxlength="4" placeholder="Code à 4 chiffres"><button class="cta" data-act="Z" data-k="lockset" style="width:100%;margin-top:8px">Enregistrer</button>');return}
 o.lock.ids.push(id);save();toast('🔒 Discussion verrouillée : elle disparaît de la liste')}
ZA.lockset=()=>{const p=($q('#lpn')||{}).value;if(!/^\d{4}$/.test(p))return toast('4 chiffres');const o=store();o.lock.pin=hash(p);o.lock.ids.push(chatKey());save();closeSheet();toast('🔒 Verrouillée. Retrouve-la dans Paramètres → Chats verrouillés')};
ZA.lockshow=()=>{const o=store();if(!o.lock.ids.length)return toast('Aucune discussion verrouillée');sheet('<h3>🔒 Chats verrouillés</h3><input id="lpi" type="password" inputmode="numeric" maxlength="4" placeholder="Ton code"><button class="cta" data-act="Z" data-k="lockopen" style="width:100%;margin-top:8px">Ouvrir</button>')};
ZA.lockopen=()=>{const o=store();if(hash(($q('#lpi')||{}).value)!==o.lock.pin)return toast('Code incorrect');
 const rows=o.lock.ids.map(id=>{const rc=on_()&&FR.chats[id];return rc?`<button class="row cr lk" data-act="ropen" data-id="${E(id)}"><b>${E(frTitle(rc))}</b></button>`:(S.chats[id]?`<button class="row cr lk" data-act="open" data-id="${E(id)}"><b>${E(getDef(id).name)}</b></button>`:'')}).join('');
 sheet(`<h3>🔒 Chats verrouillés</h3>${rows||'<p class="note">Aucun</p>'}<button class="ghost" data-act="Z" data-k="unlockall" style="width:100%;margin-top:8px">Tout déverrouiller</button>`)};
ZA.unlockall=()=>{store().lock.ids=[];save();closeSheet();toast('Tout est déverrouillé')};
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('.lk'))setTimeout(()=>{try{closeSheet()}catch(x){}},50)},true);
new MutationObserver(()=>{const l=$q('#clist');if(!l)return;const ids=store().lock.ids;if(!ids.length)return;let ch=0;$a('.cr',l).forEach(r=>{if(ids.includes(r.dataset.id)){r.remove();ch=1}})}).observe(document.body,{childList:true,subtree:true});
/* 11. Heures calmes */
const qc={};
async function getQuiet(u){const c=qc[u];if(c&&now()-c.t<6e5)return c.v;let v=null;try{const d=await FR.db.collection('users').doc(u).get();v=d.exists?d.data().quiet||null:null}catch(e){}qc[u]={t:now(),v};return v}
const inQ=q=>{if(!q||!q.on)return false;const d=new Date(),m=d.getHours()*60+d.getMinutes(),f=q.from.split(':'),t=q.to.split(':'),a=+f[0]*60+ +f[1],b=+t[0]*60+ +t[1];return a<=b?(m>=a&&m<b):(m>=a||m<b)};
if(typeof notify==='function'){const _n=notify;notify=async function(u,title,body){const m=window.__lt;if(m&&['vote','rsvp','lupd'].includes(m.type))return;
 try{const q=await getQuiet(u);if(inQ(q)&&!(m&&typeof m.t==='string'&&m.t.startsWith('❗')))return}catch(e){}return _n(u,title,body)}}
EXT.ov.quiet28=function(){const q=store().quiet;setOv(page('Heures calmes','',`<div class="pad"><p class="note">Pendant ces heures, tes amis ne t’envoient pas de notification. Ils peuvent quand même te joindre en commençant leur message par ❗ pour une urgence.</p>
<label class="chk"><input type="checkbox" id="qon" ${q.on?'checked':''}> Activer les heures calmes</label><label>De</label><input id="qf" type="time" value="${q.from}"><label>À</label><input id="qt" type="time" value="${q.to}"><button class="cta" data-act="Z" data-k="quietsave" style="width:100%;margin-top:10px">Enregistrer</button></div>`))};
ZA.quietsave=async()=>{const q=store().quiet;q.on=$q('#qon').checked?1:0;q.from=$q('#qf').value||'22:00';q.to=$q('#qt').value||'07:00';save();if(on_()){try{await FR.db.collection('users').doc(FR.user.uid).set({quiet:q},{merge:true})}catch(e){}}toast('Heures calmes enregistrées')};
/* 2. Rappels et tâches */
function rem(){sheet(`<h3>⏰ Nouveau rappel</h3><label>Quoi ?</label><input id="rt" maxlength="100"><label>Quand ?</label><input id="rd" type="datetime-local" value="${isoLocal(now()+36e5)}"><div class="row2"><button class="cta" data-act="Z" data-k="remgo">Créer</button><button class="ghost" data-act="Z" data-k="todogo">Juste une tâche</button></div>`)}
ZA.remgo=()=>{const t=($q('#rt')||{}).value.trim(),at=new Date(($q('#rd')||{}).value).getTime();if(!t||!at)return toast('Texte et date');store().rem.push({id:rid(),t,at});save();closeSheet();toast('⏰ Rappel créé pour '+fdt(at))};
ZA.todogo=()=>{const t=($q('#rt')||{}).value.trim();if(!t)return toast('Texte requis');store().todo.push({id:rid(),t,done:0});save();closeSheet();toast('✅ Tâche ajoutée')};
function checkTont(){const o=store();o.tont.forEach(t=>{if(!t.due)return;const r=t.paid[t.round]||{},ben=t.mem[t.round%t.mem.length],late=t.mem.filter(m=>m!==ben&&!r[m]);if(!late.length)return;
 if(now()>=t.due-864e5&&now()<t.due&&t.n1!==t.due){t.n1=t.due;save();notif('🤝 '+t.name,'Demain : cotisation pour '+ben+'. En attente : '+late.join(', '));toast('🤝 Rappel tontine : demain, '+t.name,5000)}
 if(now()>=t.due&&t.n2!==t.due){t.n2=t.due;save();const msg='🤝 Rappel '+t.name+' : c’est aujourd’hui la cotisation pour '+ben+' ('+t.amt+' F). En attente : '+late.join(', ');notif('🤝 '+t.name,msg);toast(msg,6000);if(t.chat&&on_()&&FR.chats[t.chat])frSend(t.chat,{type:'text',t:msg}).catch(()=>{})}})}
function checkRem(){const o=store();o.rem.forEach(r=>{if(r.at<=now()&&!o.fired[r.id]){o.fired[r.id]=1;save();toast('⏰ '+r.t,6000);notif('⏰ Rappel',r.t)}})}
EXT.ov.rem28=function(){const o=store();setOv(page('Rappels et tâches','',`<div class="pad"><button class="cta" data-act="Z" data-k="remnew" style="width:100%">+ Nouveau rappel / tâche</button><h3>Rappels</h3>${o.rem.length?o.rem.slice().sort((a,b)=>a.at-b.at).map(r=>`<div class="fhit"><b>${E(r.t)}</b> <small>${E(fdt(r.at))}${r.at<=now()?' · passé':''}</small><button class="ghost" data-act="Z" data-k="remdel" data-id="${r.id}">Supprimer</button></div>`).join(''):'<p class="note">Aucun rappel.</p>'}<h3>Tâches</h3>${o.todo.length?o.todo.map(t=>`<label class="chk"><input type="checkbox" ${t.done?'checked':''} onchange="ZA.tdone('${t.id}',this.checked)"> <span style="${t.done?'text-decoration:line-through;opacity:.6':''}">${E(t.t)}</span></label>`).join(''):'<p class="note">Aucune tâche.</p>'}</div>`))};
ZA.remnew=()=>rem();ZA.remdel=a=>{const o=store();o.rem=o.rem.filter(r=>r.id!==a.dataset.id);save();EXT.ov.rem28()};ZA.tdone=(id,v)=>{const t=store().todo.find(x=>x.id===id);if(t){t.done=v?1:0;save();EXT.ov.rem28()}};
async function notif(t,b){try{if(!('Notification' in window)||Notification.permission!=='granted')return;const r=await navigator.serviceWorker.ready;r.showNotification(t,{body:b,icon:'icon-192.png',badge:'icon-192.png'})}catch(e){}}

/* ---------- actions sur un message (double toucher) ---------- */
let lastTap=0,lastEl=null;
function msgOf(el){const b=el.closest('.chat .b');if(!b)return null;const c=b.cloneNode(true);$a('.tm,.who,.spd,.tk,button',c).forEach(x=>x.remove());return{el:b,t:c.textContent.trim()}}
function openMsg(e){const m=msgOf(e.target);if(!m||!m.t)return;window.__mm=m.t;
 sheet(`<h3>Message</h3><p class="qt">${E(m.t.slice(0,160))}</p><div class="sgrp"><button class="srow" data-act="Z" data-k="mtr"><i style="background:#2f80ed">🌍</i><span><b>Traduire</b></span><em>›</em></button><button class="srow" data-act="Z" data-k="mrem"><i style="background:#e5484d">⏰</i><span><b>Créer un rappel</b></span><em>›</em></button><button class="srow" data-act="Z" data-k="mtd"><i style="background:#18a77a">✅</i><span><b>Ajouter aux tâches</b></span><em>›</em></button><button class="srow" data-act="Z" data-k="mrep"><i style="background:#7c5cff">↩️</i><span><b>Répondre en citant</b></span><em>›</em></button><button class="srow" data-act="Z" data-k="mcp"><i style="background:#5b6cff">📋</i><span><b>Copier</b></span><em>›</em></button></div>`)}
ZA.mcp=()=>{try{navigator.clipboard.writeText(window.__mm)}catch(e){}closeSheet();toast('Copié')};
ZA.mrep=()=>{closeSheet();putText('↩︎ « '+window.__mm.slice(0,60)+(window.__mm.length>60?'…':'')+' » ')};
ZA.mtd=()=>{store().todo.push({id:rid(),t:window.__mm.slice(0,100),done:0});save();closeSheet();toast('✅ Ajouté aux tâches')};
ZA.mrem=()=>{closeSheet();setTimeout(()=>{rem();const i=$q('#rt');if(i)i.value=window.__mm.slice(0,100)},60)};
ZA.mtr=()=>{sheet(`<h3>🌍 Traduire en…</h3><div class="row2">${['Français','English','Español','Português','Deutsch','العربية'].map(l=>`<button class="ghost" data-act="Z" data-k="mtrgo" data-l="${l}">${l}</button>`).join('')}</div>`)};
ZA.mtrgo=async a=>{const l=a.dataset.l;sheet('<h3>🌍 Traduction</h3><p class="note">Traduction…</p>');try{const r=await ask('Tu es un traducteur. Réponds uniquement par la traduction.','Traduis en '+l+' :\n'+window.__mm,250);sheet(`<h3>🌍 ${l}</h3><div class="rcp">${E(r).replace(/\n/g,'<br>')}</div><button class="ghost" data-act="closesheet" style="width:100%">Fermer</button>`)}catch(e){sheet('<h3>🌍 Traduction</h3><p class="note">IA indisponible pour le moment.</p><button class="ghost" data-act="closesheet">Fermer</button>')}};

/* ---------- rendu : message du futur, vue unique, direct, éphémères ---------- */
const _rb=rbub;rbub=function(m){
 if(m.type==='vote'||m.type==='rsvp'||m.type==='lupd')return '';
 const c=FR.chats[openRC]||{};if(c.eph&&m.ts<now()-c.eph)return '';
 const me=m.from===FR.user.uid;
 if(m.type==='future'){const open=m.at<=now();return `<div class="b ${me?'me':'th'} rich">${me?'':`<small class="who">${E(m.fname||'')}</small>`}<div class="fut">${open?`<b>⏳ Message du passé</b><p>${E(m.t)}</p>`:`<b>🔒 Message scellé</b><p>S’ouvrira le ${E(fdt(m.at))}</p>`}</div><span class="tm">${hm(m.ts)}</span></div>`}
 if(m.type==='img'&&m.once&&!me){const s=seen()[m.id];return `<div class="b th rich"><small class="who">${E(m.fname||'')}</small>${s?'<div class="fut"><b>📷 Photo ouverte</b></div>':`<button class="cbt" data-act="Z" data-k="onceopen" data-id="${E(m.id)}">👁️ Voir la photo (1 seule fois)</button>`}<span class="tm">${hm(m.ts)}</span></div>`}
 if(m.type==='live'){const ups=(FR.msgs[openRC]||[]).filter(x=>x.type==='lupd'&&x.ref===m.ref),last=ups[ups.length-1],act=m.until>now();
  return `<div class="b ${me?'me':'th'} rich">${me?'':`<small class="who">${E(m.fname||'')}</small>`}<div class="fut"><b>📡 Position en direct ${act?'· en cours':'· terminée'}</b>${last?`<a class="cbt" target="_blank" rel="noopener" href="https://www.google.com/maps?q=${last.lat},${last.lng}">Voir sur la carte</a><small>Mise à jour ${E(hm(last.ts))}</small>`:'<small>En attente de la première position…</small>'}${me&&act?'<button class="cbt" data-act="Z" data-k="livestop">Arrêter</button>':''}</div><span class="tm">${hm(m.ts)}</span></div>`}
 return _rb(m)};
ZA.vote=async a=>{const id=a.dataset.id,i=+a.dataset.i;if(inRC()){try{await silent(openRC,{type:'vote',poll:id,i})}catch(e){toast('Vote impossible')}return}const m=openChat&&(S.chats[openChat]||[]).find(x=>String(x.id)===id);if(m){m.vote=i;save();refreshChat(true)}};
ZA.rsvp=async a=>{const id=a.dataset.id,y=a.dataset.y==='1';if(inRC()){try{await silent(openRC,{type:'rsvp',evt:id,y})}catch(e){toast('Réponse impossible')}return}const m=openChat&&(S.chats[openChat]||[]).find(x=>String(x.id)===id);if(m){m.rs=y;save();refreshChat(true)}};
const _fs=frSend;frSend=async function(id,m){const r=await _fs(id,m);if(['future','live'].includes(m.type)){const t=m.type==='future'?'⏳ Message scellé':'📡 Position en direct';try{await FR.db.collection('chats').doc(id).update({lastText:t})}catch(e){}}return r};

/* ---------- Tontine ---------- */
EXT.ov.tont28=function(){const o=store();setOv(page('Tontine','Carnet de suivi entre amis',`<div class="pad"><p class="note">Ici on note qui cotise et qui reçoit. L’application ne manipule aucun vrai argent.</p><button class="cta" data-act="Z" data-k="tnew" style="width:100%">+ Nouvelle tontine</button>${o.tont.map(t=>`<button class="srow tbt" data-act="Z" data-k="topen" data-id="${t.id}"><i style="background:#7c5cff">🤝</i><span><b>${E(t.name)}</b><small>${t.mem.length} membres · tour ${t.round+1}/${t.mem.length} · ${E(String(t.amt))} F</small></span><em>›</em></button>`).join('')}</div>`))};
ZA.tnew=()=>sheet(`<h3>Nouvelle tontine</h3><label>Nom</label><input id="tn" maxlength="40" placeholder="Ex : Tontine des amis"><label>Cotisation par tour (F)</label><input id="ta" type="number" inputmode="numeric" placeholder="10000"><label>Membres (un nom par ligne)</label><textarea id="tm" rows="5" placeholder="Awa&#10;Koffi&#10;Moi"></textarea><label>Prochaine cotisation le</label><input id="tdue" type="datetime-local" value="${isoLocal(now()+7*864e5)}"><label>Tous les combien de jours ?</label><input id="tev" type="number" inputmode="numeric" value="30"><label>Rappeler automatiquement dans…</label><select id="tch"><option value="">(rappel pour moi seulement)</option>${on_()?Object.values(FR.chats||{}).map(c=>`<option value="${E(c.id)}">${E(frTitle(c))}</option>`).join(''):''}</select><div class="row2"><button class="cta" data-act="Z" data-k="tcreate">Créer</button><button class="ghost" data-act="closesheet">Annuler</button></div>`);
ZA.tcreate=()=>{const name=($q('#tn')||{}).value.trim(),amt=+($q('#ta')||{}).value,mem=($q('#tm')||{}).value.split('\n').map(x=>x.trim()).filter(Boolean);if(!name||mem.length<2)return toast('Un nom et au moins 2 membres');store().tont.push({id:rid(),name,amt:amt||0,mem,freq:'',due:new Date(($q('#tdue')||{}).value).getTime()||0,every:+($q('#tev')||{}).value||30,chat:($q('#tch')||{}).value||'',round:0,paid:{}});save();closeSheet();EXT.ov.tont28()};
ZA.topen=a=>{view.ov={t:'tdet28',id:a.dataset.id};renderOv()};
EXT.ov.tdet28=function(){const t=store().tont.find(x=>x.id===(view.ov&&view.ov.id));if(!t)return EXT.ov.tont28();const r=t.paid[t.round]=t.paid[t.round]||{};const ben=t.mem[t.round%t.mem.length];const late=t.mem.filter(m=>m!==ben&&!r[m]);
 setOv(page(t.name,t.due?'Prochaine cotisation : '+fdt(t.due):'',`<div class="pad"><div class="nst ok"><b>Tour ${t.round+1} · reçoit : ${E(ben)}</b><small>Cotisation : ${E(String(t.amt))} F par personne · Total attendu : ${E(String(t.amt*(t.mem.length-1)))} F</small></div>
 <h3>Cotisations de ce tour</h3>${t.mem.map(m=>m===ben?`<div class="fhit"><b>${E(m)}</b> <small>reçoit ce tour 🎁</small></div>`:`<label class="chk"><input type="checkbox" ${r[m]?'checked':''} onchange="ZA.tpay('${t.id}','${E(m).replace(/'/g,'’')}',this.checked)"> ${E(m)} ${r[m]?'✅':'<small>en attente</small>'}</label>`).join('')}
 <p class="note">${late.length?'⏳ En retard : '+E(late.join(', ')):'✅ Tout le monde a cotisé.'}</p>
 <div class="row2"><button class="cta" data-act="Z" data-k="tnext" data-id="${t.id}">Tour suivant</button><button class="ghost" data-act="Z" data-k="tshare" data-id="${t.id}">Partager le point</button></div><button class="ghost danger" data-act="Z" data-k="tdel" data-id="${t.id}" style="width:100%;margin-top:8px">Supprimer cette tontine</button></div>`))};
ZA.tpay=(id,n,v)=>{const t=store().tont.find(x=>x.id===id);if(!t)return;const r=t.paid[t.round]=t.paid[t.round]||{};n=n.replace(/’/g,"'");const real=t.mem.find(m=>m.replace(/'/g,'’')===n.replace(/'/g,'’'))||n;if(v)r[real]=1;else delete r[real];save();EXT.ov.tdet28()};
ZA.tnext=a=>{const t=store().tont.find(x=>x.id===a.dataset.id);if(!t)return;t.round=(t.round+1)%t.mem.length;if(t.due)t.due+= (t.every||30)*864e5;save();EXT.ov.tdet28()};
ZA.tdel=a=>{const o=store();o.tont=o.tont.filter(x=>x.id!==a.dataset.id);save();view.ov={t:'tont28'};renderOv()};
ZA.tshare=a=>{const t=store().tont.find(x=>x.id===a.dataset.id);if(!t)return;const r=t.paid[t.round]||{},ben=t.mem[t.round%t.mem.length];const txt=`🤝 ${t.name} — tour ${t.round+1}\nReçoit : ${ben}\nCotisation : ${t.amt} F\n`+t.mem.filter(m=>m!==ben).map(m=>(r[m]?'✅ ':'⏳ ')+m).join('\n');
 if(navigator.share)navigator.share({text:txt}).catch(()=>{});else{try{navigator.clipboard.writeText(txt);toast('Point copié')}catch(e){toast('Impossible de partager')}}};

/* ---------- Guide ---------- */
const GUIDE=[
['🧠 Résumé de la discussion','Ouvre une discussion → ✨ → Résumé.','À quoi ça sert : revenir dans un groupe de 300 messages et comprendre en 5 lignes ce qui s’est dit, ce qui a été décidé et ce que tu dois faire.','À éviter : ne l’utilise pas comme preuve ; c’est un résumé automatique qui peut se tromper.'],
['🔎 Chercher par le sens','✨ → Chercher, puis écris ce dont tu te souviens (« le restaurant dont Awa parlait »).','Retrouve un message même si tu n’as pas ses mots exacts.','Ne cherche que dans les derniers messages (environ 150).'],
['🌍 Traduire','Touche un message → Traduire → choisis la langue.','Lire un ami qui écrit dans une autre langue.','La traduction est automatique : relis avant de t’en servir pour une chose importante.'],
['✍️ Reformuler','Écris ton message sans l’envoyer, puis ✨ → Reformuler → choisis un ton.','Rendre un message plus poli, plus court, plus chaleureux ou plus pro.','Relis avant d’envoyer : le sens doit rester le tien.'],
['🎙️ Dicter','✨ → Dicter, puis parle.','Écrire sans taper, avec ta voix. Il faut Chrome et l’autorisation du micro.','Ce n’est pas la transcription d’un vocal reçu : ça ne marche que pour écrire ton message.'],
['🗣️ Expressions locales','✨ → Expressions : touche une phrase pour l’ajouter à ton message.','Écrire vite comme on parle chez nous.','—'],
['🕒 Message programmé','✨ → Programmer : écris le message et choisis la date.','Souhaiter un anniversaire à minuit pile.','Le message part si l’application est ouverte à l’heure prévue ; sinon il part à la prochaine ouverture.'],
['⏳ Message du futur','Paramètres → Messages du futur, ou ✨ → Message futur dans une discussion entre amis.','Écrire à ton futur toi, ou laisser un message scellé qui s’ouvre à une date.','Le texte d’un message scellé envoyé à un ami n’est pas chiffré ; ne mets rien de secret.'],
['💨 Messages éphémères','✨ → Éphémères : 24 heures ou 7 jours.','Les messages disparaissent tout seuls.','Une capture d’écran reste possible : ne partage pas ce que tu ne voudrais pas voir conservé.'],
['👁️ Photo à vue unique','✨ → Vue unique (entre amis seulement).','L’ami ne peut ouvrir la photo qu’une fois.','Ça n’empêche pas une capture d’écran.'],
['📡 Position en direct','✨ → Position live → durée (15 min, 30 min, 1 h).','Se faire retrouver ou rassurer un proche.','Garde l’application ouverte ; le partage s’arrête seul. N’envoie ta position qu’à des personnes de confiance.'],
['📆 Trouver une date','✨ → Trouver date : propose 2 ou 3 créneaux.','Le groupe vote et on voit le meilleur moment.','—'],
['🖼️ Album','✨ → Album.','Toutes les photos de la discussion au même endroit.','—'],
['🔒 Chat verrouillé','✨ → Verrouiller (code à 4 chiffres). Pour les revoir : Paramètres → Chats verrouillés.','Cacher une discussion de la liste.','Garde ton code : il ne peut pas être récupéré. Ce n’est pas un coffre-fort contre quelqu’un qui connaît ton code.'],
['🌙 Heures calmes','Paramètres → Heures calmes.','Pas de notification la nuit ; un ami peut commencer son message par ❗ pour une urgence.','—'],
['⏰ Rappels et tâches','Touche un message → Rappel. Liste dans Paramètres → Rappels et tâches.','Ne pas oublier ce qu’on te demande.','Le rappel sonne si l’application est ouverte ou en arrière-plan ; ferme-la complètement et il peut être manqué.'],
['🤝 Tontine','Paramètres → Tontine.','Suivre qui cotise et qui reçoit, tour après tour. Choisis la date : l’application te rappelle la veille et le jour même, et peut écrire le rappel dans le groupe.','Les rappels partent quand l’application est ouverte ou en arrière-plan. Ce n’est qu’un carnet : l’application ne gère ni ne transfère d’argent. Ne confie pas d’argent à quelqu’un que tu ne connais pas.'],
['👥 Personnages dans les groupes','Dans une discussion entre amis, écris « @awa ta question ».','Le personnage répond dans le groupe, avec son nom.','Ce sont des personnages fictifs, pas de vraies personnes.'],
['📉 Économie de données','Paramètres → Stockage et données → Mode économie.','Envoie des photos plus légères pour ménager tes Mo.','—'],
['🗓️ Le Cercle de la semaine','Paramètres → Le Cercle de la semaine.','Un résumé amusant d’un groupe d’amis : le bavard, l’heure animée, l’emoji roi.','Il compte les messages de la dernière semaine.'],
['❤️ Réactions','Touche un message, puis choisis un emoji (👍 ❤️ 😂 😮 😢 🙏).','Répondre vite, sans écrire.','—'],
['▦ Code QR','Paramètres → Mon code QR (pour être ajouté) ou Scanner (pour ajouter un ami).','Ajouter quelqu’un en une seconde : il scanne, vous êtes dans la même discussion.','Il faut un compte Le Cercle. Ne partage ton code qu’avec des gens que tu connais.'],
['✓✓ Coches de lecture','✓ envoyé · ✓✓ clair = reçu (ton ami a ouvert l’application) · ✓✓ doré = lu.','Savoir si ton message est arrivé et lu.','Si tu désactives les confirmations de lecture (Confidentialité), tu ne les vois plus non plus.'],
['👥 Rôles et classement','Dans un groupe : touche le nom du groupe en haut, ou ⋮ → Membres et rôles (administrateur : le créateur du groupe).','Donner un titre à chacun (Le Badeur, Le Pasteur, Le Sage…) et classer les membres du plus important au moins important. Le titre s’affiche à côté du nom.','Seul l’administrateur modifie. Reste respectueux : un titre est une taquinerie, pas une moquerie.'],
['📞 Appels voix et vidéo','Dans une discussion entre amis : 📞 ou 🎥 en haut.','Appeler gratuitement un ami qui a Le Cercle ouvert.','Ça marche en Wi-Fi et en données ; sur certains réseaux mobiles la connexion peut échouer. L’autre personne doit ouvrir l’application pour répondre.'],
['🎬 Gros fichiers et vidéos','Trombone → Vidéo ou Document : l’application découpe et envoie.','Envoyer jusqu’à 3 Mo (une vidéo plus grosse est compressée, jusqu’à 75 secondes).','Au-delà de 3 Mo, l’envoi est refusé. Le destinataire touche « Voir » pour télécharger.'],
['⭐ Boîte Important','Touche un message → Marquer important. Liste : Paramètres → Outils → Important.','Retrouver en un seul endroit messages importants, rappels et tâches.','—'],
['📡 Mode hors connexion','Automatique.','Quand tu n’as pas de réseau, tes messages attendent et partent seuls au retour du réseau.','Ne ferme pas complètement l’application avant que l’envoi soit terminé.'],
['🔐 Chiffrement par code secret','⋮ → Chiffrer (code secret) ; le même code des deux côtés.','Tes messages écrits ne sont lisibles que par vous deux.','Le code ne peut pas être récupéré. Les photos et fichiers ne sont pas chiffrés.'],
['🚫 Bloquer et signaler','⋮ → Bloquer ou Signaler (discussion avec un ami).','Ne plus voir les messages d’une personne ; alerter l’équipe en cas d’abus.','Pour débloquer : Outils → Bloqués.'],
['🧾 Petite facture','Paramètres → Outils → Facture.','Créer un reçu propre et l’envoyer au client.','L’application ne gère aucun paiement.'],
['📅 Agenda partagé','⋮ → Agenda partagé dans une discussion entre amis.','Voir tous les événements prévus avec le groupe.','—'],
['🩺 Diagnostic des notifications','Paramètres → Outils → Notifications.','Voir en clair pourquoi les notifications n’arrivent pas.','—'],
['🔔 Notifications','Paramètres → Notifications → Activer.','Recevoir tes messages même quand l’application est fermée.','Si elles tardent, mets la batterie du navigateur en « Sans restriction ».']];
EXT.ov.guide28=function(){setOv(page('Guide d’utilisation','Tout ce que Le Cercle sait faire',`<div class="pad">${GUIDE.map(g=>`<details class="gd"><summary>${E(g[0])}</summary><p><b>Comment :</b> ${E(g[1])}</p><p><b>Pourquoi :</b> ${E(g[2])}</p><p><b>À éviter :</b> ${E(g[3])}</p></details>`).join('')}<p class="note">Règles de bon sens : respecte les autres, n’envoie pas de contenu choquant, et ne partage jamais tes codes ou mots de passe.</p></div>`))};
window.__GUIDE28=GUIDE;

/* ---------- Paramètres : une seule entrée « Outils du Cercle » ---------- */
const ovo=n=>{view.ov={t:n};renderOv()};
ZA.o_tont=()=>ovo('tont28');ZA.o_fut=()=>ovo('fut28');ZA.o_rem=()=>ovo('rem28');ZA.o_quiet=()=>ovo('quiet28');ZA.o_guide=()=>ovo('guide28');ZA.hub=()=>ovo('hub28');
ZA.o_x=a=>ovo(a.dataset.v);
const HUB=[['🤝','Tontine','o_tont','#7c5cff'],['⏳','Messages du futur','o_fut','#e8467c'],['⏰','Rappels et tâches','o_rem','#e5484d'],['🔒','Chats verrouillés','lockshow','#5b6cff'],['🌙','Heures calmes','o_quiet','#18a77a'],['🗓️','Cercle de la semaine','recap','#7c5cff'],['🎬','Webcam','o_x:reels','#e5484d'],['🎮','Jeux','o_x:mg','#18a77a'],['⭐','Favoris','o_x:favs','#f2a20c'],['🏅','Défis','o_x:defis','#7c5cff'],['🌐','Navigateur','o_x:web','#2f80ed'],['📖','Guide','o_guide','#2f80ed']];
EXT.ov.hub28=function(){setOv(page('Outils du Cercle','Tout ce qui rend Le Cercle unique',`<div class="pad"><div class="hubg">${HUB.map((h,i)=>{const [k,v]=h[2].split(':');return `<button class="hubt" style="--i:${i}" data-act="Z" data-k="${k}" ${v?`data-v="${v}"`:''}><i style="background:${h[3]}">${h[0]}</i><b>${h[1]}</b></button>`}).join('')}</div></div>`))};
const _rm=renderMain;renderMain=function(){_rm();if(view.tab==='me'){const m=$q('#main');if(!m)return;const s27=$q('#set27');s27&&s27.remove();const bad=$q('.srow[data-v="reels"]');if(bad){const g=bad.closest('.sgrp');g&&g.remove()}
 if(!$q('#set28')){const gs=$a('.sgrp',m);const d=document.createElement('div');d.className='sgrp';d.id='set28';d.innerHTML=`<button class="srow hubrow" data-act="Z" data-k="hub"><i style="background:linear-gradient(135deg,#7c5cff,#e8467c)">✨</i><span><b>Outils du Cercle</b><small>Tontine, messages du futur, rappels…</small></span><em>›</em></button>`;if(gs[0])gs[0].after(d)}}};

setInterval(()=>{try{runSched();checkFut();checkRem();checkTont();purge()}catch(e){}},15000);
setTimeout(()=>{try{runSched();checkFut();checkRem();checkTont()}catch(e){}},3000);

const css=`
.t28b{border:0;background:transparent;color:inherit;font-size:21px;padding:6px 8px}
.atg{display:grid;grid-template-columns:repeat(4,1fr);gap:16px 4px}
.qt{padding:10px 12px;border-radius:12px;background:#ffffff12;font-size:14px;opacity:.9}
.fhit{padding:10px 12px;margin:8px 0;border-radius:12px;background:#ffffff0d}body[data-mode=light] .fhit,body[data-mode=light] .qt{background:#f4f5f9}.fhit p{margin:4px 0 0}.fhit small{opacity:.6}
.xps{display:flex;flex-wrap:wrap;gap:8px}.xps button{border:1px solid #ffffff33;background:transparent;color:inherit;border-radius:18px;padding:8px 12px;font-size:14px}
.sec{margin:12px 0 6px;font-weight:700;opacity:.7;font-size:13px}
.alb{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;max-height:60vh;overflow:auto}.alb img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:8px}
.onc{position:fixed;inset:0;z-index:200;background:#000e;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px}.onc img{max-width:94vw;max-height:78vh;border-radius:12px}.onc button{border:0;border-radius:22px;padding:10px 24px;background:#4b2bd6;color:#fff;font-weight:700}.onc small{color:#fff9}
.fut b{display:block}.fut p{margin:4px 0}.fut small{display:block;opacity:.75}
.gd{margin:8px 0;border-radius:14px;background:#ffffff0d;padding:12px 14px}body[data-mode=light] .gd{background:#f4f5f9}.gd summary{font-weight:700;font-size:16px}.gd p{margin:8px 0;font-size:14.5px;line-height:1.4}
.tbt{margin:8px 0;border-radius:14px;background:#ffffff0d}body[data-mode=light] .tbt{background:#f4f5f9}
`;
const st=document.createElement('style');st.id='css28';st.textContent=css;document.head.appendChild(st);
})();

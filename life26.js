/* life26 — feuille de pièces jointes (style WhatsApp), sondages, événements, position, bulles à queue, thème épuré, Paramètres */
(function(){
const $q=(s,r)=>(r||document).querySelector(s),$a=(s,r)=>[...(r||document).querySelectorAll(s)];
const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const meDef=()=>({name:S.me.name||'Moi',hue:(S.me.name||'').split('').reduce((a,c)=>a+c.charCodeAt(0),0)*7%360,me:1});
const inRC=()=>typeof openRC!=='undefined'&&openRC&&!(typeof openChat!=='undefined'&&openChat);
const myUid=()=>(typeof FR!=='undefined'&&FR.user)?FR.user.uid:'me';

/* ---------- 1. feuille « Joindre » ---------- */
const ITEMS=[['img','🖼️','Galerie','#7c5cff'],['cam','📸','Caméra','#e8467c'],['loc','📍','Position','#18a77a'],['con','👤','Contact','#2f80ed'],['fil','📄','Document','#5b6cff'],['poll','📊','Sondage','#f2a20c'],['evt','📅','Événement','#e5484d']];
ZA.attach=function(){
 sheet(`<div class="atsh"><div class="atg">${ITEMS.map(i=>`<button data-act="Z" data-k="pf" data-v="${i[0]}"><i style="background:${i[3]}">${i[1]}</i><span>${i[2]}</span></button>`).join('')}</div></div>`)};

const _pf=ZA.pf;
ZA.pf=function(a){const k=a.dataset.v;
 if(k==='cam'){try{closeSheet()}catch(e){}return camPick()}
 if(k==='loc'){try{closeSheet()}catch(e){}return sendLoc()}
 if(k==='poll'){return pollForm()}
 if(k==='evt'){return evtForm()}
 return _pf(a)};

function camPick(){const i=document.createElement('input');i.type='file';i.accept='image/*';i.setAttribute('capture','environment');i.style.display='none';
 i.onchange=async()=>{const f=i.files&&i.files[0];i.remove();if(!f)return;
  if(inRC()){let d=await shrink2(f,1000,.72);if(!d)return toast('Photo illisible');try{await frSend(openRC,{type:'img',data:d})}catch(e){toast(frErr(e))}}
  else if(openChat){const d=await shrink2(f,900,.7);if(d){addMsg(openChat,{f:'me',type:'img',data:d,src:d});save();refreshChat()}}};
 document.body.appendChild(i);i.click()}
function shrink2(f,px,q){return new Promise(r=>{const x=new FileReader();x.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,px/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);r(c.toDataURL('image/jpeg',q))};im.onerror=()=>r(null);im.src=x.result};x.readAsDataURL(f)})}

function push(m){ // envoie un message structuré dans la discussion ouverte
 if(inRC())return frSend(openRC,m).catch(e=>toast(frErr(e)));
 if(typeof openChat!=='undefined'&&openChat){addMsg(openChat,Object.assign({f:'me'},m));save();refreshChat();return Promise.resolve()}
 toast('Ouvre une discussion d’abord')}

function sendLoc(){if(!navigator.geolocation)return toast('Position indisponible');toast('Recherche de ta position…');
 navigator.geolocation.getCurrentPosition(p=>push({type:'loc',lat:+p.coords.latitude.toFixed(5),lng:+p.coords.longitude.toFixed(5)}),()=>toast('Autorise la position pour la partager'),{enableHighAccuracy:true,timeout:12000})}

function pollForm(){sheet(`<h3>Créer un sondage</h3><label>Question</label><input id="pq" maxlength="120" placeholder="Poser une question">
<label>Options</label><input class="po" maxlength="60" placeholder="Option 1"><input class="po" maxlength="60" placeholder="Option 2"><input class="po" maxlength="60" placeholder="Option 3 (facultatif)"><input class="po" maxlength="60" placeholder="Option 4 (facultatif)">
<div class="row2"><button class="cta" data-act="Z" data-k="pollgo">Envoyer</button><button class="ghost" data-act="closesheet">Annuler</button></div>`)}
ZA.pollgo=()=>{const q=($q('#pq')||{}).value.trim(),o=$a('.po').map(i=>i.value.trim()).filter(Boolean);
 if(!q||o.length<2)return toast('Une question et au moins 2 options');closeSheet();push({type:'poll',q,o})};

function evtForm(){const d=new Date(Date.now()+864e5);d.setMinutes(0);const iso=new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,16);
 sheet(`<h3>Nouvel événement</h3><label>Titre</label><input id="et" maxlength="60" placeholder="Ex : Anniversaire de Kofi"><label>Date et heure</label><input id="ed" type="datetime-local" value="${iso}"><label>Lieu (facultatif)</label><input id="el" maxlength="60" placeholder="Lieu">
<div class="row2"><button class="cta" data-act="Z" data-k="evtgo">Envoyer</button><button class="ghost" data-act="closesheet">Annuler</button></div>`)}
ZA.evtgo=()=>{const t=($q('#et')||{}).value.trim(),d=($q('#ed')||{}).value,l=($q('#el')||{}).value.trim();if(!t||!d)return toast('Titre et date requis');closeSheet();push({type:'evt',t,d:new Date(d).getTime(),l})};

/* ---------- 2. votes / réponses ---------- */
function votesFor(id){ // friend chats: messages type 'vote'
 const out={};((FR.msgs||{})[openRC]||[]).forEach(x=>{if(x.type==='vote'&&x.poll===id)out[x.from]=x.i});return out}
function rsvpFor(id){const out={};((FR.msgs||{})[openRC]||[]).forEach(x=>{if(x.type==='rsvp'&&x.evt===id)out[x.from]=x.y});return out}
ZA.vote=async a=>{const id=a.dataset.id,i=+a.dataset.i;
 if(inRC()){try{await frSend(openRC,{type:'vote',poll:id,i})}catch(e){toast(frErr(e))}return}
 const m=openChat&&(S.chats[openChat]||[]).find(x=>String(x.id)===id);if(m){m.vote=i;save();refreshChat(true)}};
ZA.rsvp=async a=>{const id=a.dataset.id,y=a.dataset.y==='1';
 if(inRC()){try{await frSend(openRC,{type:'rsvp',evt:id,y})}catch(e){toast(frErr(e))}return}
 const m=openChat&&(S.chats[openChat]||[]).find(x=>String(x.id)===id);if(m){m.rs=y;save();refreshChat(true)}};

/* ---------- 3. rendu des messages ---------- */
const fdate=t=>{try{return new Date(t).toLocaleString('fr-FR',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}catch(e){return ''}};
function pollHTML(m,id,votes,mine,rc){const tot=Object.keys(votes).length||0;
 const cnt=m.o.map((_,i)=>Object.values(votes).filter(v=>v===i).length);
 return `<div class="pl"><b>📊 ${E(m.q)}</b><small>Choisis une option</small>${m.o.map((o,i)=>{const p=tot?Math.round(cnt[i]*100/tot):0;return `<button data-act="Z" data-k="vote" data-id="${E(id)}" data-i="${i}" class="${mine===i?'on':''}"><s style="width:${p}%"></s><span>${mine===i?'✔ ':''}${E(o)}</span><em>${cnt[i]}</em></button>`}).join('')}<small>${tot} vote${tot>1?'s':''}</small></div>`}
function evtHTML(m,id,rs,mine){const yes=Object.values(rs).filter(Boolean).length;
 return `<div class="ev"><div class="evh"><i>📅</i><div><b>${E(m.t)}</b><small>${E(fdate(m.d))}</small>${m.l?`<small>📍 ${E(m.l)}</small>`:''}</div></div><div class="evb"><button data-act="Z" data-k="rsvp" data-id="${E(id)}" data-y="1" class="${mine===true?'on':''}">J’y serai</button><button data-act="Z" data-k="rsvp" data-id="${E(id)}" data-y="0" class="${mine===false?'on':''}">Pas dispo</button></div><small>${yes} participant${yes>1?'s':''}</small></div>`}
const locHTML=m=>{m={lat:(+m.lat||0).toFixed(5),lng:(+m.lng||0).toFixed(5)};return `<a class="lc" target="_blank" rel="noopener" href="https://www.google.com/maps?q=${m.lat},${m.lng}"><div class="lcm"><span>📍</span></div><b>Position partagée</b><small>${m.lat}, ${m.lng} · toucher pour ouvrir la carte</small></a>`};

const _bub=bub;bub=function(m){
 if(m&&(m.type==='loc'||m.type==='poll'||m.type==='evt')){const me=m.f==='me';let b;
  if(m.type==='loc')b=locHTML(m);
  else if(m.type==='poll'){const v={};if(m.vote!=null)v.me=m.vote;b=pollHTML(m,m.id,v,m.vote,0)}
  else{const r={};if(m.rs!=null)r.me=m.rs;b=evtHTML(m,m.id,r,m.rs)}
  return `<div data-m="${m.id}" class="b ${me?'me':'th'} rich">${b}<span class="tm">${hm(m.ts)}</span></div>`}
 return _bub(m)};
const _rbub=rbub;rbub=function(m){
 if(m.type==='vote'||m.type==='rsvp')return '';
 const me=m.from===FR.user.uid;
 if(m.type==='loc'||m.type==='poll'||m.type==='evt'){let b;
  if(m.type==='loc')b=locHTML(m);
  else if(m.type==='poll'){const v=votesFor(m.id);b=pollHTML(m,m.id,v,v[FR.user.uid],1)}
  else{const r=rsvpFor(m.id);b=evtHTML(m,m.id,r,r[FR.user.uid])}
  return `<div class="b ${me?'me':'th'} rich">${me?'':`<small class="who">${E(m.fname||'')}</small>`}${b}<span class="tm">${hm(m.ts)}</span></div>`}
 return _rbub(m)};
const _fs=frSend;frSend=async function(id,m){await _fs(id,m);if(['loc','poll','evt'].includes(m.type)){const t=m.type==='loc'?'📍 Position':m.type==='poll'?'📊 '+m.q:'📅 '+m.t;try{await FR.db.collection('chats').doc(id).update({lastText:t})}catch(e){}}};

/* brancher le trombone */
document.addEventListener('click',e=>{const c=e.target.closest&&e.target.closest('.clp');if(c){e.preventDefault();e.stopImmediatePropagation();ZA.attach()}},true);

/* ---------- 4. Paramètres (onglet Moi) ---------- */
const ROW=(ic,t,s,d,col)=>`<button class="srow" data-act="Z" data-k="st" data-v="${d}"><i style="background:${col}">${ic}</i><span><b>${t}</b>${s?`<small>${s}</small>`:''}</span><em>›</em></button>`;
function meHTML(){const acc=(S.me.fr&&typeof FR!=='undefined'&&FR.user)?'Connecté · +'+E(S.me.phone||''):'Créer ou connecter mon compte';
 return `<header><h2>Paramètres</h2></header><div class="pad set">
 <button class="sprof" data-act="Z" data-k="st" data-v="profil"><span class="pph">${av(meDef(),'big')}</span><span><b>${E(S.me.name)}</b><small>${acc}</small></span><em>›</em></button>
 <div class="sgrp">
 ${ROW('🔑','Compte',acc,'compte','#2f80ed')}
 ${ROW('🔒','Confidentialité','Qui peut te trouver, messages','priv','#18a77a')}
 ${ROW('💬','Discussions','Fond d’écran, sauvegarde','disc','#7c5cff')}
 ${ROW('🎨','Apparence','Clair, sombre, couleurs','look','#e8467c')}
 ${ROW('🔔','Notifications','Sons, test','notif','#f2a20c')}
 ${ROW('💾','Stockage et données','Exporter, importer, effacer','data','#5b6cff')}
 </div><div class="sgrp">
 ${ROW('🎬','Webcam','Vidéos courtes','reels','#e5484d')}
 ${ROW('🎮','Jeux','','mg','#18a77a')}
 ${ROW('⭐','Messages favoris','','favs','#f2a20c')}
 ${ROW('🏅','Défis et badges','','defis','#7c5cff')}
 ${ROW('🌐','Navigateur','','web','#2f80ed')}
 </div><div class="sgrp">
 ${ROW('❓','Aide','Comment utiliser Le Cercle','aide','#5b6cff')}
 ${ROW('💌','Inviter un ami','Partager le lien de l’application','inv','#18a77a')}
 </div><p class="note" style="text-align:center">Le Cercle · Construit par Samuel</p></div>`}
const _rm=renderMain;renderMain=function(){_rm();if(view.tab==='me'){const m=$q('#main');if(m){m.innerHTML=meHTML()}}};
const sub=(t,h)=>{setOv(page(t,'',h))};
ZA.st=a=>{const v=a.dataset.v;
 if(['reels','mg','favs','defis','web','look','aide'].includes(v)){view.ov={t:v};return renderOv()}
 if(v==='profil'||v==='compte')return EXT.ov.s_compte();
 if(v==='priv')return EXT.ov.s_priv();if(v==='disc')return EXT.ov.s_disc();if(v==='notif')return EXT.ov.s_notif();if(v==='data')return EXT.ov.s_data();
 if(v==='inv'){const u=location.origin+location.pathname.replace(/[^/]*$/,'');const t='Rejoins-moi sur Le Cercle : '+u;if(navigator.share)navigator.share({title:'Le Cercle',text:t}).catch(()=>{});else{try{navigator.clipboard.writeText(t);toast('Lien copié')}catch(e){toast(u)}}}};
EXT.ov.s_compte=function(){sub('Compte',`<div class="pad"><label class="pph big2"><span>${av(meDef(),'big')}</span><span class="cam">📷</span><input type="file" accept="image/*" id="myPhoto" hidden></label>
<label>Nom affiché</label><input id="sName" value="${E(S.me.name)}" maxlength="20"><button class="cta" data-act="Z" data-k="savename">Enregistrer le nom</button>
${FR.meHTML()}</div>`);view.ov={t:'s_compte'}};
ZA.savename=()=>{const n=($q('#sName')||{}).value.trim();if(!n)return;S.me.name=n;save();toast('Nom enregistré')};
EXT.ov.s_priv=function(){sub('Confidentialité',`<div class="pad"><p class="note">Les gens te trouvent par ton numéro ou ton nom dans Le Cercle. Tes messages restent sur ton téléphone et sur le compte de ta discussion.</p>
<label class="chk"><input type="checkbox" id="pvRead" ${S.set.rread===0?'':'checked'} onchange="S.set.rread=this.checked?1:0;save()"> Confirmations de lecture</label></div>`)};
EXT.ov.s_disc=function(){sub('Discussions',`<div class="pad"><div class="sgrp">${ROW('🖼️','Fond d’écran','Choisir le fond des discussions','look','#7c5cff')}${ROW('💾','Sauvegarder mes discussions','Exporter un fichier','data','#5b6cff')}</div>
<label class="chk"><input type="checkbox" id="sVo2" ${S.set.voice?'checked':''} onchange="S.set.voice=this.checked;save()"> Lire les réponses à voix haute</label></div>`)};
EXT.ov.s_notif=function(){sub('Notifications',`<div class="pad"><label class="chk"><input type="checkbox" ${S.set.notif?'checked':''} onchange="S.set.notif=this.checked;save()"> Notifications dans l’app</label>
<button class="ghost" data-act="L" data-k="push" style="width:100%;margin:8px 0">🔔 Activer les notifications du téléphone</button>${ROW('🧪','Tester les notifications','Diagnostic','ntest','#f2a20c')}</div>`)};
EXT.ov.s_data=function(){sub('Stockage et données',`<div class="pad"><div class="row2"><button class="ghost" data-act="export">Exporter</button><button class="ghost" data-act="import">Importer</button><button class="ghost danger" data-act="reset">Tout effacer</button></div><p class="note">L’export crée un fichier de sauvegarde de tes discussions et réglages.</p></div>`)};

/* ---------- 5. design épuré (clair / sombre) ---------- */
const css=`
body[data-mode]{--vio:#4b2bd6}
/* sombre : surfaces neutres */
body[data-mode=dark]{background:#0f1115!important;background-image:none!important;color:#eceef3}
body[data-mode=dark] #app,body[data-mode=dark] .view,body[data-mode=dark] main,body[data-mode=dark] #main{background:#0f1115!important;background-image:none!important}
body[data-mode=dark] .tabs{background:#161920!important;border-top:1px solid #ffffff12;box-shadow:none!important;backdrop-filter:none!important}
body[data-mode=dark] .sbar{background:#1b1f27!important}
body[data-mode=dark] .cr{border-bottom:0}
/* clair */
body[data-mode=light]{background:#ffffff!important;background-image:none!important;color:#15171c}
body[data-mode=light] #app,body[data-mode=light] .view,body[data-mode=light] main,body[data-mode=light] #main{background:#fff!important;background-image:none!important}
body[data-mode=light] .tabs{background:#fff!important;border-top:1px solid #0000001a;box-shadow:none!important}
body[data-mode=light] .sbar{background:#f1f2f6!important}
/* titres unis */
header h2,.hd2 h2,.hd2 .brand b{background:none!important;-webkit-background-clip:initial!important;background-clip:initial!important;-webkit-text-fill-color:currentColor!important;color:inherit!important;font-weight:800}
.fab{background:#4b2bd6!important;box-shadow:0 4px 14px #4b2bd655!important}
.ct-act button i,.ccard .cav{background:#4b2bd6!important}
.chips button{white-space:nowrap;flex:none}.chips{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;flex-wrap:nowrap!important}.chips::-webkit-scrollbar{display:none}
.hd2,.hd2 *{text-shadow:none!important}
.card,.pad .card{box-shadow:none!important}
body[data-mode=dark] header h2,body[data-mode=dark] .hd2 .brand b{color:#eceef3!important;-webkit-text-fill-color:#eceef3!important}
body[data-mode=light] header h2,body[data-mode=light] .hd2 .brand b{color:#15171c!important;-webkit-text-fill-color:#15171c!important}
.cta,button.cta{background:#4b2bd6!important;color:#fff!important;box-shadow:none!important}
body[data-mode=light] header{background:#fff!important;box-shadow:none!important}
body[data-mode=dark] header{background:#0f1115!important;box-shadow:none!important}
.cr,body[data-mode] .cr{background:transparent!important;border:0!important;box-shadow:none!important;border-radius:0!important;margin:0!important}
.cr .badge{background:#4b2bd6!important}
.fab.hide26{display:none!important}
/* bulles à queue */
.chat .b{position:relative}
.chat .b.me:not(.nt)::after,.chat .b.th:not(.nt)::after{content:"";position:absolute;top:0;width:10px;height:14px}
.chat .b.me::after{right:-7px;background:#4b2bd6;clip-path:polygon(0 0,0 100%,100% 0)}
.chat .b.th::after{left:-7px;background:#2b2550;clip-path:polygon(100% 0,100% 100%,0 0)}
body[data-mode=light] .chat .b.th::after{background:#ece8ff}
.chat .b.me{border-top-right-radius:4px!important}.chat .b.th{border-top-left-radius:4px!important}
.chat .b+.b.me::after,.chat .b+.b.th::after{display:none}
.chat .b+.b.me{border-top-right-radius:18px!important}.chat .b+.b.th{border-top-left-radius:18px!important}
.chat .b.me+.b.th::after,.chat .b.th+.b.me::after{display:block}
.chat .b.me+.b.th{border-top-left-radius:4px!important}.chat .b.th+.b.me{border-top-right-radius:4px!important}
.chat .b.rich{min-width:230px}
/* feuille pièces jointes */
.atg{display:grid;grid-template-columns:repeat(4,1fr);gap:18px 6px;padding:10px 4px 6px}
.atg button{background:transparent;border:0;color:inherit;display:flex;flex-direction:column;align-items:center;gap:8px;font-size:13px}
.atg button i{font-style:normal;width:58px;height:58px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:26px;color:#fff}
/* sondage / événement / position */
.pl b{display:block;font-size:16px;margin-bottom:2px}.pl small,.ev small{display:block;opacity:.7;font-size:12px;margin:2px 0}
.pl button{position:relative;display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;margin:5px 0;padding:10px 12px;border:1px solid #ffffff33;border-radius:12px;background:transparent;color:inherit;overflow:hidden;text-align:left}
.pl button s{position:absolute;left:0;top:0;bottom:0;background:#ffffff26;z-index:0}.pl button span,.pl button em{position:relative;z-index:1;font-style:normal}
.pl button.on{border-color:#fff;font-weight:700}
body[data-mode=light] .chat .b.th .pl button{border-color:#4b2bd655}body[data-mode=light] .chat .b.th .pl button s{background:#4b2bd622}
.ev .evh{display:flex;gap:12px;align-items:center}.ev .evh i{font-style:normal;font-size:26px;width:46px;height:46px;border-radius:12px;background:#ffffff22;display:flex;align-items:center;justify-content:center}
.ev .evh b{display:block;font-size:16px}.evb{display:flex;gap:8px;margin:10px 0 4px}.evb button{flex:1;padding:9px;border-radius:12px;border:1px solid #ffffff44;background:transparent;color:inherit;font-weight:600}.evb button.on{background:#fff;color:#4b2bd6;border-color:#fff}
.lc{display:block;color:inherit;text-decoration:none}.lcm{height:110px;border-radius:12px;background:linear-gradient(135deg,#3ea57a55,#2f80ed55);display:flex;align-items:center;justify-content:center;font-size:38px;margin-bottom:6px}.lc small{display:block;opacity:.7;font-size:12px}
/* paramètres */
.set{padding-top:4px}
.sprof{display:flex;align-items:center;gap:14px;width:100%;padding:12px 6px;background:transparent;border:0;color:inherit;text-align:left}
.sprof .av{width:68px;height:68px;font-size:28px}.sprof span{flex:1}.sprof b{display:block;font-size:19px}.sprof small{opacity:.65;font-size:13px}
.sgrp{margin:10px 0;border-radius:16px;overflow:hidden;background:#ffffff0d}body[data-mode=light] .sgrp{background:#f4f5f9}
.srow{display:flex;align-items:center;gap:14px;width:100%;padding:12px 14px;border:0;background:transparent;color:inherit;text-align:left}
.srow i{font-style:normal;width:38px;height:38px;border-radius:11px;display:flex;align-items:center;justify-content:center;font-size:19px;flex:none}
.srow span{flex:1;min-width:0}.srow b{display:block;font-size:16px;font-weight:600}.srow small{display:block;opacity:.6;font-size:12.5px}.srow em,.sprof em{font-style:normal;opacity:.4;font-size:22px}
.big2{display:flex;justify-content:center;margin:6px 0 10px;position:relative}.big2 .av{width:96px;height:96px;font-size:40px}
`;
const st=document.createElement('style');st.id='css26';st.textContent=css;document.head.appendChild(st);
/* recherche : texte plus court */
new MutationObserver(()=>{const i=$q('#cq');if(i&&i.placeholder.length>16)i.placeholder='Rechercher'}).observe(document.body,{childList:true,subtree:true});
const fabw=()=>{const f=$q('.fab');if(f)f.classList.toggle('hide26',!!(view.ov||(typeof openChat!=='undefined'&&openChat)||(typeof openRC!=='undefined'&&openRC)||view.tab!=='chats'))};
setInterval(fabw,300);
try{render()}catch(e){console.error(e)}
})();

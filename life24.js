/* Le Cercle — life24 : MODE MESSAGERIE
   Chat façon maquette, onglets WhatsApp, Webcam, Infos du monde réel, emojis gratuits, avatars à initiales/photos,
   photo plein écran, vocal annulable, fichiers. Le simulateur de vie est masqué (code conservé, non affiché). */
(function(){
'use strict';
const ZA=window.ZA=window.ZA||{};
const $q=(s,r)=>(r||document).querySelector(s),$a=(s,r)=>[...(r||document).querySelectorAll(s)];
const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const SET=()=>{const s=S.set=S.set||{};return s};
/* ---------- 0. on coupe le simulateur ---------- */
SET().auto=false;S.tut=1;
try{S.me.mode=S.me.mode||'dark'}catch(e){}
const _addMsg=addMsg;addMsg=function(id,m){if(m&&m.ask){delete m.ask}return _addMsg(id,m)};
/* cadeaux et message spécial : gratuits */
try{if(typeof GIFTS!=='undefined')GIFTS.forEach(g=>{g[2]=0})}catch(e){}
const _sy=sys;sys=function(def,st,dir){let t=_sy(def,st,dir);t+='\nContexte : tu es dans une application de messagerie sociale. Ne parle pas de jeu de simulation, de mairie, de présidence, de salaire ni d’argent du jeu : discute naturellement, comme un vrai ami.';try{const h=headlines(4);if(h.length)t+='\nActualités réelles du moment (tu peux en parler si c’est naturel, sans les réciter) : '+h.join(' | ')}catch(e){}return t};
/* ---------- 1. avatars : photo ou initiale colorée ---------- */
const initial=n=>{const m=String(n||'?').trim().match(/[A-Za-zÀ-ÿ0-9]/);return (m?m[0]:'?').toUpperCase()};
const hueOf=s=>{let h=0;for(const c of String(s||'x'))h=(h*31+c.charCodeAt(0))%360;return h};
av=function(def,cls=''){def=def||{name:'?'};const ph=(S.cph&&def.id&&S.cph[def.id])||def.photo||(def.me&&S.me&&S.me.photo);
 if(ph)return `<div class="av ${cls}" style="background:center/cover no-repeat url(${ph})"></div>`;
 const h=def.hue!=null?def.hue:hueOf(def.name);return `<div class="av ini ${cls}" style="background:linear-gradient(135deg,hsl(${h} 62% 52%),hsl(${(h+45)%360} 62% 40%))">${E(initial(def.name))}</div>`};
const meDef=()=>({name:S.me.name||'Moi',hue:hueOf(S.me.name),me:1});
/* ---------- 2. onglets ---------- */
TABS.length=0;[['chats','💬','Discussions'],['status','🟣','Statuts'],['webcam','🎬','Webcam'],['infos','📰','Infos'],['me','👤','Moi']].forEach(t=>TABS.push(t));
const _rm=renderMain;
renderMain=function(){const m=$q('#main');if(!m)return;
 if(view.tab==='webcam'){view.tab=view.prevTab||'chats';view.ov={t:'reels'};renderOv();return _rm()}
 if(view.tab==='home'||view.tab==='meet'||view.tab==='domains')view.tab='chats';
 if(view.tab==='infos'){m.innerHTML=vInfos();loadFeed(false);const t=$q('.tabs');if(t)t.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k==='infos'));return}
 view.prevTab=view.tab;_rm();if(view.tab==='me')fixMe()};
const _tabAct=EXT.act.tab;
/* ---------- 3. Discussions (liste façon WhatsApp) ---------- */
vChats=function(){
 const ids=Object.keys(S.c).filter(id=>getDef(id)&&S.chats[id]&&S.chats[id].length).sort((a,b)=>S.c[b].last-S.c[a].last);
 const sh=typeof FR!=='undefined'&&FR.listHTML?FR.listHTML():'';
 return `<header class="hd2"><h2>Le Cercle</h2><div class="hbt"><button data-act="dom" data-d="search" aria-label="Rechercher">🔍</button><button data-act="Z" data-k="newc" aria-label="Nouvelle discussion">✏️</button><button data-act="Z" data-k="more" aria-label="Plus">⋮</button></div></header>
 ${sh}
 <div class="list">${ids.map(id=>{const d=getDef(id),st=S.c[id],l=S.chats[id][S.chats[id].length-1];
  const tx=l.type==='text'?l.t:l.type==='img'?'📷 Photo':l.type==='voice'?'🎤 Message vocal':l.type==='gift'?'🎁 Cadeau':l.type==='file'?'📎 '+(l.name||'Fichier'):l.s||'Message';
  return `<button class="row" data-act="open" data-id="${id}">${av(d)}<div class="rc"><div class="rt"><b>${E(d.name)}</b><time>${hm(l.ts)}</time></div><div class="rs">${l.f==='me'?'Toi : ':(l.by&&getDef(l.by)?E(getDef(l.by).name.split(' ').pop())+' : ':'')}${E(tx)}</div></div>${st.unread?`<b class="badge">${st.unread}</b>`:''}</button>`}).join('')||'<p class="empty">Aucune discussion. Touche ✏️ pour en commencer une.</p>'}</div>`};
ZA.newc=()=>{view.ov={t:'newc'};renderOv()};
EXT.ov.newc=function(){const ids=Object.keys(BASEMAP||{}).concat(Object.keys(S.chars||{})).filter((x,i,a)=>a.indexOf(x)===i&&getDef(x)&&!getDef(x).minor&&getDef(x).kind!=='pres');
 setOv(page('Nouvelle discussion','Choisis un contact',ids.map(id=>{const d=getDef(id);return `<button class="row" data-act="open" data-id="${id}">${av(d)}<div class="rc"><div class="rt"><b>${E(d.name)}</b></div><div class="rs">${E(d.job||d.bio||'')}</div></div></button>`}).join('')))};
ZA.more=()=>{sheet(`<h3>Plus</h3>${[['favs','⭐ Messages favoris'],['search','🔍 Rechercher'],['mg','🎮 Jeux'],['defis','🏅 Défis et badges'],['web','🌐 Navigateur'],['look','🎨 Apparence'],['ntest','🔔 Tester les notifications'],['aide','❓ Aide']].map(x=>`<button data-act="dom" data-d="${x[0]}">${x[1]}</button>`).join('')}<button class="ghost" data-act="closesheet">Fermer</button>`)};
/* ---------- 4. Moi : profil, photo, outils ---------- */
function fixMe(){const m=$q('#main');if(!m)return;const pr=$q('.prof',m);
 if(pr)pr.innerHTML=`<label class="pph">${av(meDef(),'big')}<span class="cam">📷</span><input type="file" accept="image/*" id="myPhoto" hidden></label><h3>${E(S.me.name)}</h3><p class="sub">Touche la photo pour la changer${S.me.photo?' · <a href="#" data-act="Z" data-k="rmphoto">Retirer</a>':''}</p>`;
 $a('h3',m).forEach(h=>{if(/Quêtes du jour/.test(h.textContent)){const u=h.nextElementSibling;if(u&&u.classList.contains('q'))u.remove();h.remove()}});
 const pad=$q('.pad',m);if(pad&&!$q('.tools',m)){const d=document.createElement('div');d.className='tools';d.innerHTML='<h3>Outils</h3><div class="grid">'+[['reels','🎬','Webcam'],['mg','🎮','Jeux'],['favs','⭐','Favoris'],['search','🔍','Recherche'],['defis','🏅','Défis'],['web','🌐','Navigateur'],['look','🎨','Apparence'],['ntest','🔔','Notifications'],['aide','❓','Aide']].map(x=>`<button class="dom" data-act="dom" data-d="${x[0]}"><span>${x[1]}</span><b>${x[2]}</b></button>`).join('')+'</div>';const pf=$q('.prof',pad);pf?pf.after(d):pad.prepend(d)}}
function small(file,px,cb){const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,px/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);cb(c.toDataURL('image/jpeg',.78))};im.src=fr.result};fr.readAsDataURL(file)}
document.addEventListener('change',e=>{const f=e.target;if(!f||!f.files||!f.files[0])return;
 if(f.id==='myPhoto')small(f.files[0],320,u=>{S.me.photo=u;save();rr&&rr();renderMain()});
 if(f.id==='cPhoto'){const id=f.dataset.id;small(f.files[0],240,u=>{S.cph=S.cph||{};S.cph[id]=u;save();closeSheet();toast('Photo enregistrée');if(openChat===id)refreshChat(true);renderMain();restyle()})}
 if(f.id==='fFile'){sendFile(f.files[0]);f.value=''}});
ZA.rmphoto=()=>{delete S.me.photo;save();renderMain()};
ZA.cphoto=a=>{closeSheet();const i=document.createElement('input');i.type='file';i.accept='image/*';i.id='cPhoto';i.dataset.id=a.dataset.id;i.onchange=null;document.body.appendChild(i);i.style.display='none';i.click();setTimeout(()=>i.remove(),60000)};
/* ---------- 5. Infos du monde réel ---------- */
const FEEDS=[['la-une','À la une','Côte d’Ivoire actualité'],['musique','Musique','nouveau single OR nouvel album artiste ivoirien OR afrobeats OR coupé-décalé'],['sport','Sport','football Éléphants Côte d’Ivoire OR Ligue des champions'],['politique','Politique','président Côte d’Ivoire décret OR gouvernement OR Assemblée nationale'],['buzz','Buzz','buzz célébrité Afrique OR clash OR scandale artiste'],['monde','Monde','actualité internationale'],['tech','Tech','technologie intelligence artificielle smartphone']];
const NK='cercle.news24',cache=()=>{try{return JSON.parse(localStorage.getItem(NK)||'{}')}catch(e){return{}}};
const setCache=c=>{try{localStorage.setItem(NK,JSON.stringify(c))}catch(e){}};
function headlines(n){const c=cache(),out=[];Object.values(c).forEach(x=>(x.items||[]).slice(0,2).forEach(i=>out.push(i.t)));return out.slice(0,n)}
function ago2(t){const m=Math.floor((Date.now()-t)/6e4);return m<2?'à l’instant':m<60?m+' min':m<1440?Math.floor(m/60)+' h':Math.floor(m/1440)+' j'}
function cat(){return view.nf||'la-une'}
function vInfos(){const c=cache()[cat()],it=(c&&c.items)||[];
 return `<header class="hd2"><h2>Infos</h2><div class="hbt"><button data-act="Z" data-k="nrefresh" aria-label="Actualiser">🔄</button></div></header>
 <p class="note" style="margin:0 14px 8px">Le vrai monde, en direct : actus, musique, sport, politique. Les personnages en ont aussi connaissance.</p>
 <div class="chips">${FEEDS.map(f=>`<button class="${cat()===f[0]?'on':''}" data-act="Z" data-k="ncat" data-v="${f[0]}">${f[1]}</button>`).join('')}</div>
 <div class="news" id="newsl">${it.length?it.map((x,i)=>newsCard(x,i)).join(''):'<p class="empty" id="newsl0">Chargement des actualités…</p>'}</div>
 <p class="note" style="margin:8px 14px 90px">${c?'Mis à jour il y a '+ago2(c.ts)+' · ':''}Sources : Google Actualités.</p>`}
function newsCard(x,i){return `<div class="nc"><div class="nt">${E(x.t)}</div><div class="nm"><span>${E(x.s||'')}</span><span>${x.d?ago2(x.d):''}</span></div><div class="nb"><button data-act="Z" data-k="nopen" data-i="${i}">📖 Lire</button><button data-act="Z" data-k="nshare" data-i="${i}">💬 En parler</button></div></div>`}
async function loadFeed(force){const k=cat(),f=FEEDS.find(x=>x[0]===k),c=cache();if(!force&&c[k]&&Date.now()-c[k].ts<20*60000)return;
 try{const rss='https://news.google.com/rss/search?q='+encodeURIComponent(f[2])+'&hl=fr&gl=CI&ceid=CI:fr',r=await fetch('https://api.rss2json.com/v1/api.json?rss_url='+encodeURIComponent(rss));if(!r.ok)throw 0;const j=await r.json();if(!j.items||!j.items.length)throw 0;
  const items=j.items.slice(0,12).map(i=>{const m=String(i.title||'').match(/^(.*) - ([^-]+)$/);return {t:m?m[1]:i.title,s:m?m[2]:(i.author||''),u:i.link,d:Date.parse((i.pubDate||'').replace(' ','T')+'Z')||Date.now()}});
  const cc=cache();cc[k]={ts:Date.now(),items};setCache(cc);if(view.tab==='infos'&&cat()===k&&!view.ov){const m=$q('#main');if(m)m.innerHTML=vInfos()}}
 catch(e){const el=$q('#newsl0');if(el)el.textContent='Impossible de charger les actualités. Vérifie ta connexion et touche 🔄.'}}
ZA.ncat=a=>{view.nf=a.dataset.v;const m=$q('#main');m.innerHTML=vInfos();loadFeed(false)};
ZA.nrefresh=()=>{const m=$q('#main');loadFeed(true);toast('Actualisation…',1200)};
ZA.nopen=a=>{const x=(cache()[cat()]||{items:[]}).items[+a.dataset.i];if(!x)return;S.web=x.u;view.ov={t:'web'};renderOv();setTimeout(()=>{if(!$q('#ov iframe'))window.open(x.u,'_blank')},300)};
ZA.nshare=a=>{const x=(cache()[cat()]||{items:[]}).items[+a.dataset.i];if(!x)return;view.nsel=x;const ids=Object.keys(S.c).filter(id=>getDef(id)&&getDef(id).kind!=='group'&&!getDef(id).minor).slice(0,12);
 sheet(`<h3>En parler avec…</h3>${ids.map(id=>`<button data-act="Z" data-k="nsend" data-id="${id}">${E(getDef(id).name)}</button>`).join('')}<button class="ghost" data-act="closesheet">Fermer</button>`)};
ZA.nsend=a=>{const id=a.dataset.id,x=view.nsel;closeSheet();if(!x)return;view.ov=null;view.tab='chats';openChat=id;ovChat(id);setTimeout(()=>sendUser(id,'📰 '+x.t+(x.s?' ('+x.s+')':'')+'\nTu en penses quoi ?'),200)};
/* ---------- 6. Emojis et stickers : tout est gratuit ---------- */
const EM={'Récents':[],
'Visages':'😀 😃 😄 😁 😆 😅 🤣 😂 🙂 🙃 😉 😊 😇 🥰 😍 🤩 😘 😗 😚 😙 🥲 😋 😛 😜 🤪 😝 🤑 🤗 🤭 🫢 🤫 🤔 🫡 🤐 🤨 😐 😑 😶 🫥 😏 😒 🙄 😬 🤥 😌 😔 😪 🤤 😴 😷 🤒 🤕 🤢 🤮 🤧 🥵 🥶 🥴 😵 🤯 🤠 🥳 🥸 😎 🤓 🧐 😕 🫤 😟 🙁 ☹️ 😮 😯 😲 😳 🥺 🥹 😦 😧 😨 😰 😥 😢 😭 😱 😖 😣 😞 😓 😩 😫 🥱 😤 😡 😠 🤬 😈 👿 💀 ☠️ 💩 🤡 👹 👺 👻 👽 👾 🤖'.split(' '),
'Cool 😎':'😎 🤙🏾 🫡 🔥 💯 💥 ⚡ 🚀 👑 💎 🏆 🥇 🎯 🕶️ 🧊 🥶 😤 😏 🤌🏾 🫶🏾 👊🏾 🤝🏾 💪🏾 🦾 🦁 🐐 🐘 🦅 🐺 🐍 🐉 🌪️ 🌋 ⭐ 🌟 ✨ 💫 🌈 🎆 🎇 🧨 💣 🛡️ ⚔️ 🏹 🔱 🎰 🎲 🕹️ 🎮 📈 💸 🤑 💰 🪙 🧿 🧠 👁️ 🫀 🦷 🫦 🥂 🍾 🏎️ 🛩️ 🚁 🛥️'.split(' '),
'Gestes':'👍🏾 👎🏾 👌🏾 🤌🏾 🤏🏾 ✌🏾 🤞🏾 🫰🏾 🤟🏾 🤘🏾 🤙🏾 👈🏾 👉🏾 👆🏾 👇🏾 ☝🏾 ✋🏾 🤚🏾 🖐🏾 🖖🏾 👋🏾 🫱🏾 🫲🏾 🫳🏾 🫴🏾 👏🏾 🙌🏾 🫶🏾 👐🏾 🤲🏾 🙏🏾 🤝🏾 💪🏾 🦵🏾 🦶🏾 👂🏾 👀 🧠 🫵🏾 ✍🏾 🤳🏾 💅🏾'.split(' '),
'Cœurs':'❤️ 🧡 💛 💚 💙 💜 🖤 🤍 🤎 ❤️‍🔥 ❤️‍🩹 💔 ❣️ 💕 💞 💓 💗 💖 💘 💝 💟 😍 🥰 😘 😻 💑 👩🏾‍❤️‍👨🏾 💋 💌 🌹 🥀 💐 🌷 🌺 🌸'.split(' '),
'Fête 🎉':'🎉 🎊 🥳 🎈 🎂 🍰 🧁 🎁 🎀 🪅 🎶 🎵 🎤 🎧 🎸 🥁 🎹 🪘 🎺 🪩 💃🏾 🕺🏾 👯 🍾 🥂 🍻 🍹 🥃 🎆 🎇 ✨ 🎄 🎅🏾 🤶🏾 🕯️ 🧧 🎭 🎪'.split(' '),
'Foot ⚽':'⚽ 🥅 🏆 🥇 🥈 🥉 🏅 🎽 🧤 👟 🏟️ 📣 🟨 🟥 ⏱️ 🐘 🇨🇮 🇸🇳 🇲🇦 🇳🇬 🇬🇭 🇨🇲 🇪🇬 🇩🇿 🇹🇳 🇲🇱 🇧🇫 🇿🇦 🇫🇷 🇧🇷 🇦🇷 🇵🇹 🇪🇸 🏀 🏈 🥊 🏋🏾 🏃🏾 🚴🏾 🏊🏾 🥋'.split(' '),
'Nourriture 🍲':'🍌 🥭 🍍 🥥 🍉 🍊 🍋 🍎 🍇 🍓 🍒 🥑 🍅 🌶️ 🌽 🥕 🧄 🧅 🥔 🍠 🍞 🥖 🧀 🍗 🍖 🥩 🍤 🐟 🍚 🍲 🥘 🍛 🍜 🍝 🌮 🌯 🍔 🍟 🍕 🌭 🥪 🍿 🍫 🍬 🍭 🍩 🍪 🥤 ☕ 🍵 🥛 🍺'.split(' '),
'Animaux 🐘':'🐘 🦁 🐅 🐆 🦓 🦒 🦛 🦏 🐪 🐎 🐐 🐑 🐓 🦜 🦚 🦅 🐍 🐊 🐢 🦎 🐒 🦍 🐕 🐈 🐇 🐿️ 🦔 🦇 🐝 🦋 🐞 🕷️ 🐟 🐬 🦈 🐙 🦀 🐋'.split(' '),
'Symboles':'✅ ❌ ❓ ❗ ‼️ ⚠️ 🚫 💤 💢 💬 💭 🗯️ 🔔 🔕 📌 📍 🔒 🔑 ♻️ ⚜️ 🔱 ➕ ➖ ➗ ✖️ ♾️ 💲 ©️ ®️ ™️ 🔝 🔜 🆗 🆒 🆕 🆓 🔴 🟠 🟡 🟢 🔵 🟣 ⚫ ⚪'.split(' ')};
const COMBOS='😎🔥 🫡💯 👑🇨🇮 🔥🔥🔥 😂😂😂 💀💀 🥶🧊 🤝🏾💰 🚀🌙 💎🙌🏾 🐐👑 🎉🥳🎊 ❤️‍🔥😍 🤌🏾😤 💪🏾🦁 ⚽🐘🏆 🏆👑 🤑💸 🥰💘 🤦🏾‍♂️😅 🙏🏾✨ 😭🤣 😴💤 🫶🏾❤️ 🎤🔥 💃🏾🕺🏾 🍌😂 🚨😱 🧠💥'.split(' ');
const rec=()=>{try{return JSON.parse(localStorage.getItem('cercle.emo')||'[]')}catch(e){return[]}};
function pushRec(e){let r=rec().filter(x=>x!==e);r.unshift(e);try{localStorage.setItem('cercle.emo',JSON.stringify(r.slice(0,32)))}catch(x){}}
let emoTab='Visages',emoMode='emo';
function emoSheet(){const id=openChat||openRC,r=rec(),cats=Object.keys(EM),list=emoTab==='Récents'?r:EM[emoTab]||[];
 sheet(`<div class="emoh"><button class="${emoMode==='emo'?'on':''}" data-act="Z" data-k="emomode" data-v="emo">😀 Emojis</button><button class="${emoMode==='stk'?'on':''}" data-act="Z" data-k="emomode" data-v="stk">🌟 Stickers</button></div>
 ${emoMode==='emo'?`<div class="emot">${cats.map(c=>`<button class="${emoTab===c?'on':''}" data-act="Z" data-k="emotab" data-v="${c}">${c}</button>`).join('')}</div><div class="emog">${list.map(e=>`<button data-act="Z" data-k="emoadd" data-e="${e}">${e}</button>`).join('')||'<p class="note">Aucun récent pour l’instant.</p>'}</div>`
 :`<p class="note" style="margin:4px 0">Touche un sticker pour l’envoyer en grand, animé.</p><div class="stkg big">${COMBOS.map(e=>`<button data-act="Z" data-k="stk" data-id="${id}" data-s="${e}">${e}</button>`).join('')}</div><div class="stkg big">${Object.values(EM).slice(1).flat().filter((x,i)=>i%3===0).slice(0,60).map(e=>`<button data-act="Z" data-k="stk" data-id="${id}" data-s="${e}">${e}</button>`).join('')}</div>`}
 <button class="ghost" data-act="closesheet">Fermer</button>`)}
ZA.emomode=a=>{emoMode=a.dataset.v;emoSheet()};ZA.emotab=a=>{emoTab=a.dataset.v;emoSheet()};
ZA.emoadd=a=>{const t=$q('#inp')||$q('#rinp');if(!t)return;const e=a.dataset.e,p=t.selectionStart||t.value.length;t.value=t.value.slice(0,p)+e+t.value.slice(p);t.focus();try{t.setSelectionRange(p+e.length,p+e.length)}catch(x){}t.dispatchEvent(new Event('input'));pushRec(e)};
/* ---------- 7. Chat : en-tête, onglets, barre de saisie ---------- */
function isGroup(){const id=openChat,d=id&&getDef(id);return !!(d&&d.kind==='group')}
function restyle(){const chat=$q('.chat');if(!chat)return;const ch=$q('.ch',chat),comp=$q('.comp',chat),msgs=$q('.msgs',chat);if(!ch||!comp||!msgs)return;
 if(!chat.dataset.r24){chat.dataset.r24=1;
  /* en-tête : icônes appel */
  if(openChat&&!openRC_on()){const bar=document.createElement('div');bar.className='cic';bar.innerHTML=`<button data-act="Z" data-k="call" data-id="${openChat}" aria-label="Appel vidéo">🎥</button><button data-act="Z" data-k="call" data-id="${openChat}" aria-label="Appel">📞</button>`;const menuB=$q('[data-act="menu"]',ch);menuB?ch.insertBefore(bar,menuB):ch.appendChild(bar)}
  /* onglets */
  const tb=document.createElement('div');tb.className='ctabs';const grp=openChat&&isGroup();tb.innerHTML=`<button class="on" data-t="chat">Chat</button><button data-t="mem">${grp?'Membres':'Profil'}</button><button data-t="pho">Photos</button>`;ch.after(tb);
  tb.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$a('button',tb).forEach(x=>x.classList.toggle('on',x===b));panel(chat,b.dataset.t)});
  /* barre de saisie */
  const ta=$q('textarea',comp),mic=$q('#mic',comp)||$q('[data-act="mic"]',comp),send=$q('.send',comp),fImg=$q('#fImg',comp),fVid=$q('#fVid',comp),stk=$q('.stkb',comp);
  $a('.ic,.send',comp).forEach(x=>{if(x!==mic&&x!==send)x.classList.add('h24')});
  mic&&mic.classList.add('h24');send&&send.classList.add('h24');
  const pill=document.createElement('div');pill.className='pill';
  pill.innerHTML=`<button type="button" class="emb" aria-label="Emojis">😊</button>`;pill.appendChild(ta);
  const clip=document.createElement('button');clip.type='button';clip.className='clp';clip.setAttribute('aria-label','Joindre');clip.textContent='📎';pill.appendChild(clip);
  const go=document.createElement('button');go.type='button';go.className='go24';go.setAttribute('aria-label','Envoyer');go.innerHTML='<span class="i-mic">🎤</span><span class="i-snd">➤</span>';
  const rb=document.createElement('div');rb.className='recbar';rb.innerHTML='<button type="button" class="rdel" aria-label="Annuler">🗑</button><span class="rdot"></span><b class="rtm">0:00</b><span class="rhint">Enregistrement… touche ➤ pour envoyer</span>';
  comp.appendChild(pill);comp.appendChild(rb);comp.appendChild(go);
  const q=document.createElement('div');q.className='quick';q.innerHTML=`<button data-q="img"><i>📷</i>Photo</button><button data-q="vid"><i>🎥</i>Vidéo</button><button data-q="aud"><i>🎤</i>Audio</button><button data-q="fil"><i>📄</i>Fichier</button>`;comp.after(q);
  const sync=()=>{comp.classList.toggle('has',!!(ta.value||'').trim())};ta.addEventListener('input',sync);sync();
  new MutationObserver(()=>{const on=mic&&mic.classList.contains('rec');comp.classList.toggle('recording',!!on);if(on)startTimer(rb);else stopTimer()}).observe(mic||comp,{attributes:true,attributeFilter:['class']});
  pill.querySelector('.emb').onclick=()=>emoSheet();
  clip.onclick=()=>fileMenu();
  go.onclick=()=>{if(comp.classList.contains('recording')){mic&&mic.click();return}if((ta.value||'').trim()){send&&send.click();setTimeout(sync,50)}else mic&&mic.click()};
  rb.querySelector('.rdel').onclick=()=>cancelRec(mic);
  q.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.q;if(k==='aud'){mic&&mic.click()}else ZA.pf({dataset:{v:k}})});
  const fl=document.createElement('input');fl.type='file';fl.id='fFile';fl.hidden=true;comp.appendChild(fl);
 }}
function openRC_on(){return typeof openRC!=='undefined'&&openRC&&!openChat}
let tmr=0,t0=0;function startTimer(rb){if(tmr)return;t0=Date.now();const el=$q('.rtm',rb);tmr=setInterval(()=>{const s=Math.floor((Date.now()-t0)/1000);if(el)el.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0')},250)}
function stopTimer(){clearInterval(tmr);tmr=0}
function cancelRec(mic){try{const r=rec_();if(!r)return;r.onstop=()=>{try{r.stream.getTracks().forEach(t=>t.stop())}catch(e){}try{rec=null}catch(e){}if(mic)mic.classList.remove('rec')};r.stop();toast('🗑 Enregistrement annulé',1500)}catch(e){}}
const rec_=()=>{try{return rec}catch(e){return null}};
/* panneau Membres / Profil / Photos */
function panel(chat,t){const msgs=$q('.msgs',chat),comp=$q('.comp',chat),q=$q('.quick',chat);let p=$q('.cpanel',chat);if(p)p.remove();
 if(t==='chat'){msgs.style.display='';comp.style.display='';if(q)q.style.display='';return}
 msgs.style.display='none';comp.style.display='none';if(q)q.style.display='none';p=document.createElement('div');p.className='cpanel';
 if(t==='pho'){const im=$a('img.mimg',msgs).filter(i=>i.src);p.innerHTML=im.length?`<div class="pgrid">${im.map((i,k)=>`<button data-k="${k}"><img src="${i.src}" alt=""></button>`).join('')}</div>`:'<p class="empty">Aucune photo dans cette discussion.</p>';p.addEventListener('click',e=>{const b=e.target.closest('button[data-k]');if(b)viewer(im.map(i=>i.src),+b.dataset.k)})}
 else{const id=openChat,d=id&&getDef(id);if(d){const g=d.kind==='group';p.innerHTML=`<div class="pcard">${av(d,'big')}<h3>${E(d.name)}</h3><p>${E(d.job||d.bio||'')}</p></div>${g?'<h3 style="margin:10px 14px">Membres</h3>'+['Awa','Koffi','Doumbia','Mariam','Yao'].map(n=>`<div class="mrow">${av({name:n})}<b>${n}</b></div>`).join(''):''}<div class="pact"><button data-act="fiche" data-id="${id}">📇 Voir la fiche complète</button><button data-act="Z" data-k="cphoto" data-id="${id}">🖼️ Changer la photo du contact</button><button data-act="Z" data-k="wpm" data-id="${id}">🎨 Fond de la conversation</button></div>`}else p.innerHTML='<div class="pcard"><h3>Ami(e) réel(le)</h3></div>'}
 chat.appendChild(p)}
/* ---------- 8. Fichiers ---------- */
function pickFile(){const i=$q('#fFile');if(i)i.click()}
function fileMenu(){sheet(`<h3>Joindre</h3><button data-act="Z" data-k="pf" data-v="img">📷 Photo / galerie</button><button data-act="Z" data-k="pf" data-v="vid">🎥 Vidéo</button><button data-act="Z" data-k="pf" data-v="fil">📄 Fichier</button><button data-act="Z" data-k="pf" data-v="con">👤 Contact</button><button class="ghost" data-act="closesheet">Fermer</button>`)}
ZA.pf=a=>{closeSheet();const k=a.dataset.v,c=$q('.chat');if(!c)return;(k==='img'?$q('#fImg',c):k==='vid'?$q('#fVid',c):$q('#fFile',c))?.click()};
async function sendFile(f){if(!f)return;if(f.size>6e6)return toast('Fichier trop lourd (6 Mo max)');if(!openChat)return toast('Les fichiers sont disponibles dans les discussions avec les personnages');
 const rd=await new Promise(r=>{const x=new FileReader();x.onload=()=>r(x.result);x.readAsDataURL(f)}),mid='f'+Date.now();await IDB.put(mid,rd);addMsg(openChat,{f:'me',type:'file',media:mid,name:f.name,size:f.size});save();refreshChat();
 setTimeout(()=>{try{botReply&&0}catch(e){}},0)}
const _bub=bub;bub=function(m){if(m&&m.type==='file'){const me=m.f==='me',kb=m.size>1048576?(m.size/1048576).toFixed(1)+' Mo':Math.max(1,Math.round(m.size/1024))+' Ko';return `<div data-m="${m.id}" class="b ${me?'me':'th'} filem"><button class="fbtn" data-act="Z" data-k="dlf" data-mid="${m.media}" data-n="${E(m.name)}"><i>📄</i><span><b>${E(m.name)}</b><small>${kb} · toucher pour ouvrir</small></span></button><span class="tm">${hm(m.ts)}</span></div>`}return _bub(m)};
ZA.dlf=async a=>{const v=await IDB.get(a.dataset.mid);if(!v)return toast('Fichier introuvable');const l=document.createElement('a');l.href=typeof v==='string'?v:URL.createObjectURL(v);l.download=a.dataset.n||'fichier';document.body.appendChild(l);l.click();l.remove()};
/* ---------- 9. Photo en plein écran ---------- */
let V=null;
function viewer(list,i){closeViewer();const d=document.createElement('div');d.className='pv';d.innerHTML=`<div class="pvt"><button data-pv="x">✕</button><span></span><button data-pv="dl">⬇</button></div><div class="pvi"><img alt=""></div><button class="pvn l" data-pv="p">‹</button><button class="pvn r" data-pv="n">›</button>`;document.body.appendChild(d);V={d,list,i,z:1,x:0,y:0};show();
 d.addEventListener('click',e=>{const b=e.target.closest('[data-pv]');if(!b){if(V.z===1)closeViewer();return}const k=b.dataset.pv;if(k==='x')closeViewer();else if(k==='p'){V.i=(V.i+V.list.length-1)%V.list.length;reset();show()}else if(k==='n'){V.i=(V.i+1)%V.list.length;reset();show()}else if(k==='dl'){const a=document.createElement('a');a.href=V.list[V.i];a.download='photo-cercle.jpg';document.body.appendChild(a);a.click();a.remove()}});
 const im=$q('img',d);let last=0,sx=0,sy=0,d0=0,z0=1,drag=0;
 d.addEventListener('touchstart',e=>{if(e.touches.length===2){d0=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);z0=V.z}else{sx=e.touches[0].clientX;sy=e.touches[0].clientY;drag=1;const n=Date.now();if(n-last<300){V.z=V.z>1?1:2.2;V.x=V.y=0;apply()}last=n}},{passive:true});
 d.addEventListener('touchmove',e=>{if(e.touches.length===2&&d0){V.z=Math.max(1,Math.min(5,z0*Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY)/d0));apply()}else if(drag&&V.z>1){V.x+=e.touches[0].clientX-sx;V.y+=e.touches[0].clientY-sy;sx=e.touches[0].clientX;sy=e.touches[0].clientY;apply()}},{passive:true});
 d.addEventListener('touchend',e=>{d0=0;drag=0;if(V&&V.z===1&&e.changedTouches[0]){const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.abs(dy)>110&&Math.abs(dy)>Math.abs(dx))closeViewer();else if(Math.abs(dx)>70&&V.list.length>1){V.i=(V.i+(dx<0?1:V.list.length-1))%V.list.length;show()}}});
 function apply(){im.style.transform=`translate(${V.x}px,${V.y}px) scale(${V.z})`}function reset(){V.z=1;V.x=V.y=0;apply()}function show(){im.src=V.list[V.i];$q('.pvt span',d).textContent=(V.i+1)+' / '+V.list.length;apply();$a('.pvn',d).forEach(b=>b.style.display=V.list.length>1?'':'none')}}
function closeViewer(){if(V&&V.d)V.d.remove();V=null}
/* ---------- 10. Tutoriel court ---------- */
EXT.ov.tuto=function(){setOv(page('Bienvenue 👋','Le Cercle',`<div class="tutw2"><p>💬 <b>Discute</b> avec des personnages très humains et avec tes vrais amis.</p><p>🟣 <b>Statuts</b> : partage ton moment, réponds à ceux des autres.</p><p>🎬 <b>Webcam</b> : regarde et publie de courtes vidéos.</p><p>📰 <b>Infos</b> : l’actualité réelle (musique, sport, politique, buzz) pour en parler avec tes contacts.</p><p>🎤 Messages vocaux, 📷 photos, 😊 emojis et stickers : tout est gratuit.</p><button class="cta" data-act="Z" data-k="tutok">C’est parti</button></div>`))};
ZA.tutok=()=>{S.tut=1;S.tut24=1;save();view.ov=null;renderOv();renderMain()};
/* ---------- 11. Titres, nettoyage, styles ---------- */
const _ro=renderOv;renderOv=function(){_ro.apply(this,arguments);try{restyle();const t=$q('#ov .ph h2, #ov header h2, #ov .ph b');$a('#ov h2,#ov .ph b,#ov .ph .t').forEach(x=>{if(/^\s*(🎬\s*)?Vidéos\s*$/.test(x.textContent))x.textContent='🎬 Webcam'})}catch(e){}};
new MutationObserver(()=>{try{restyle()}catch(e){}}).observe(document.body,{childList:true,subtree:true});
const css=`
.av.ini{color:#fff;font-weight:700;display:flex;align-items:center;justify-content:center;text-shadow:0 1px 2px #0003;font-size:1.05em}
.av.ini.big{font-size:44px}.av.ini.sm{font-size:16px}
.hd2{display:flex;align-items:center;justify-content:space-between;padding:12px 14px 6px}.hd2 h2{margin:0;font-size:26px;font-weight:800;letter-spacing:-.3px}
.hbt{display:flex;gap:4px}.hbt button{border:0;background:transparent;font-size:20px;padding:8px 10px;border-radius:12px;color:inherit}
.chips{display:flex;gap:8px;overflow-x:auto;padding:4px 14px 10px;scrollbar-width:none}.chips::-webkit-scrollbar{display:none}
.chips button{flex:none;border:1px solid #ffffff22;background:transparent;color:inherit;border-radius:999px;padding:8px 14px;font-weight:600}
.chips button.on{background:#4b2bd6;border-color:#4b2bd6;color:#fff}
.news{padding:0 14px}.nc{background:var(--surface2,#241f3f);border-radius:16px;padding:14px;margin-bottom:10px}
.nc .nt{font-weight:700;line-height:1.35;font-size:15.5px}.nc .nm{display:flex;justify-content:space-between;color:#9aa0c4;font-size:12px;margin:6px 0 10px}
.nc .nb{display:flex;gap:8px}.nc .nb button{flex:1;border:0;border-radius:12px;padding:9px;background:#4b2bd61f;color:inherit;font-weight:600}
.pph{position:relative;display:inline-block}.pph .cam{position:absolute;right:-2px;bottom:-2px;background:#4b2bd6;border-radius:50%;width:30px;height:30px;display:flex;align-items:center;justify-content:center;font-size:15px;border:2px solid #fff}
.tools .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.tabs button span{font-size:20px}
/* chat façon maquette */
.chat .ch{display:flex;align-items:center;gap:10px;padding:10px 12px;background:var(--bg2,#17132b)!important}
.chat .ch .bk{background:transparent;border:0;color:#4b2bd6;font-size:26px;padding:4px 8px}
.chat .ch .ci b{font-size:18px;font-weight:800}.chat .ch .ci small{display:block;font-size:13px;opacity:.8}
.chat .cic{display:flex;gap:2px;margin-left:auto}.chat .cic button{border:0;background:transparent;font-size:21px;padding:8px}
.chat .ch .ci{flex:1;min-width:0}
.ctabs{display:flex;gap:4px;margin:6px 12px 4px;padding:4px;border-radius:18px;background:#ffffff12}
.ctabs button{flex:1;border:0;background:transparent;color:inherit;font-weight:700;padding:10px 0;border-radius:14px;font-size:15px}
.ctabs button.on{background:#4b2bd6;color:#fff;box-shadow:0 3px 10px #4b2bd655}
.chat .dsep{text-align:center;margin:10px 0}.chat .dsep span{display:inline-block;background:#ffffff14;border-radius:999px;padding:5px 16px;font-size:13px;font-weight:600}
.chat .b{border-radius:20px;padding:10px 14px 8px;max-width:78%;font-size:16.5px;line-height:1.35;box-shadow:none;border:0}
.chat .b .who{display:block;font-size:13.5px;font-weight:700;color:#8b6dff;margin-bottom:2px}
.chat .b .tm{font-size:12px;opacity:.65}
.chat .b.th{background:#2b2550!important;color:#f3f0ff!important;border-bottom-left-radius:8px}
.chat .b.me{background:#4b2bd6!important;color:#fff!important;border-bottom-right-radius:8px;box-shadow:none}
body[data-mode=light] .chat .b.th{background:#ece8ff!important;color:#1b1640!important;border:0;box-shadow:none}
body[data-mode=light] .chat .dsep span{background:#e6e2fb;color:#3b2f8f}
body[data-mode=light] .ctabs{background:#efecff}body[data-mode=light] .ctabs button{color:#3b2f8f}body[data-mode=light] .ctabs button.on{color:#fff}
body[data-mode=light] .chat .msgs{background:#fff!important}
body[data-mode=light] .chat .ch{background:#fff!important}
body[data-mode=light] .chips button{border-color:#d7d2f5;color:#3b2f8f}body[data-mode=light] .chips button.on{color:#fff}
body[data-mode=light] .nc{background:#f4f2ff!important}body[data-mode=light] .nc .nt{color:#1b1640}body[data-mode=light] .nc .nb button{color:#3b2f8f}
/* barre de saisie */
.chat .comp{display:flex;align-items:center;gap:8px;padding:8px 12px 6px!important;background:var(--bg2,#17132b)!important;border:0!important}
.comp .h24{display:none!important}
.comp .pill{flex:1;display:flex;align-items:center;gap:6px;background:#2b2550;border-radius:26px;padding:4px 8px;min-height:50px}
.comp .pill textarea{flex:1;background:transparent!important;border:0!important;outline:0;color:inherit!important;font-size:16.5px;max-height:110px;padding:8px 4px;resize:none;box-shadow:none!important;min-width:0}
.comp .pill button{border:0;background:transparent;font-size:23px;padding:6px;color:inherit;flex:none}
.comp .go24{width:52px;height:52px;border-radius:50%;border:0;background:#4b2bd6;color:#fff;font-size:21px;flex:none;box-shadow:0 5px 14px #4b2bd666;display:flex;align-items:center;justify-content:center}
.comp .go24 .i-snd{display:none}.comp.has .go24 .i-snd{display:inline}.comp.has .go24 .i-mic{display:none}
.comp.recording .go24 .i-snd{display:inline}.comp.recording .go24 .i-mic{display:none}
.comp .recbar{display:none;flex:1;align-items:center;gap:10px;background:#2b2550;border-radius:26px;padding:8px 14px;min-height:50px}
.comp.recording .pill{display:none}.comp.recording .recbar{display:flex}
.recbar .rdel{border:0;background:transparent;font-size:22px}.recbar .rdot{width:11px;height:11px;border-radius:50%;background:#ff3d57;animation:micp 1s infinite}.recbar .rhint{font-size:12px;opacity:.7}
.quick{display:flex;gap:8px;padding:2px 12px 10px;background:var(--bg2,#17132b)}
.quick button{flex:1;border:0;border-radius:16px;background:#2b2550;color:inherit;padding:10px 0 8px;font-weight:600;font-size:13px;display:flex;flex-direction:column;align-items:center;gap:4px}
.quick button i{font-style:normal;font-size:22px}
body[data-mode=light] .comp .pill,body[data-mode=light] .comp .recbar,body[data-mode=light] .quick button{background:#efecff!important;color:#3b2f8f!important}
body[data-mode=light] .chat .comp,body[data-mode=light] .quick{background:#fff!important}
.cpanel{flex:1;overflow:auto;padding:10px 0}.pgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:3px;padding:3px}.pgrid button{padding:0;border:0;aspect-ratio:1;background:#000}.pgrid img{width:100%;height:100%;object-fit:cover}
.pcard{text-align:center;padding:20px}.pcard .av{margin:0 auto 8px}.mrow{display:flex;align-items:center;gap:12px;padding:8px 16px}.pact{display:grid;gap:8px;padding:12px 16px}.pact button{border:0;border-radius:14px;padding:13px;background:#4b2bd61f;color:inherit;font-weight:600}
.filem .fbtn{display:flex;gap:10px;align-items:center;border:0;background:transparent;color:inherit;text-align:left;padding:0}.filem .fbtn i{font-style:normal;font-size:30px}.filem small{display:block;opacity:.7;font-size:12px}
/* vocal façon WhatsApp */
.vp{background:transparent!important;padding:2px 0!important;min-width:200px;gap:10px}
.vp .vpb{width:40px!important;height:40px!important;background:#fff!important;color:#4b2bd6!important;box-shadow:none!important;font-size:16px}
.chat .b.th .vp .vpb{background:#4b2bd6!important;color:#fff!important}
.vp .vpbar{height:24px!important;gap:2px!important}.vp .vpbar u{background:rgba(255,255,255,.45)!important;max-width:3px}.vp .vpbar u.on{background:#fff!important}
.chat .b.th .vp .vpbar u{background:#4b2bd655!important}.chat .b.th .vp .vpbar u.on{background:#4b2bd6!important}
.vp .vps{background:transparent!important;opacity:.7;padding:0 2px!important}
/* emojis */
.emoh{display:flex;gap:8px;margin-bottom:8px}.emoh button{flex:1;border:0;border-radius:12px;padding:10px;font-weight:700;background:#ffffff14;color:inherit}.emoh button.on{background:#4b2bd6;color:#fff}
.emot{display:flex;gap:6px;overflow-x:auto;margin-bottom:8px;scrollbar-width:none}.emot button{flex:none;border:0;border-radius:999px;padding:7px 12px;background:#ffffff14;color:inherit;font-weight:600;font-size:13px}.emot button.on{background:#4b2bd6;color:#fff}
.emog{display:grid;grid-template-columns:repeat(8,1fr);gap:2px;max-height:42vh;overflow:auto}.emog button{border:0;background:transparent;font-size:26px;padding:6px 0;border-radius:10px}.emog button:active{background:#4b2bd633}
.stkg.big{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;max-height:34vh;overflow:auto;margin-bottom:6px}.stkg.big button{font-size:36px;background:#ffffff10;border:0;border-radius:14px;padding:8px 0}
.stkx{animation:stkp 1.6s ease-in-out infinite}@keyframes stkp{0%,100%{transform:scale(1)}50%{transform:scale(1.12) rotate(-3deg)}}
body[data-mode=light] .emoh button,body[data-mode=light] .emot button,body[data-mode=light] .stkg.big button{background:#efecff;color:#3b2f8f}
body[data-mode=light] .emoh button.on,body[data-mode=light] .emot button.on{background:#4b2bd6;color:#fff}
/* plein écran photo */
.pv{position:fixed;inset:0;z-index:300;background:#000;display:flex;align-items:center;justify-content:center;touch-action:none}
.pv .pvi{width:100%;height:100%;display:flex;align-items:center;justify-content:center;overflow:hidden}.pv img{max-width:100%;max-height:100%;transition:transform .08s;user-select:none}
.pv .pvt{position:absolute;top:0;left:0;right:0;display:flex;justify-content:space-between;align-items:center;padding:14px;color:#fff;z-index:2;background:linear-gradient(#000a,transparent)}.pv .pvt button{background:#ffffff22;border:0;color:#fff;width:40px;height:40px;border-radius:50%;font-size:18px}
.pv .pvn{position:absolute;top:50%;background:#ffffff22;border:0;color:#fff;width:42px;height:42px;border-radius:50%;font-size:26px;z-index:2}.pv .pvn.l{left:10px}.pv .pvn.r{right:10px}
.tip,#dayChip,[class*=snow],[id*=snow],.flake{display:none!important}
.chat .ch .ci small,#chSub{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
`;
const st=document.createElement('style');st.id='css24';st.textContent=css;document.head.appendChild(st);

const XX='body'+'[data-mode]'.repeat(9);
const css2=`
${XX} .chat .b.me{background:#4b2bd6!important;color:#fff!important;box-shadow:none!important;border:0!important}
${XX} .chat .b.th{background:#2b2550!important;color:#f3f0ff!important;box-shadow:none!important;border:0!important}
${XX}[data-mode=light] .chat .b.th{background:#ece8ff!important;color:#1b1640!important}
${XX}[data-mode=light] .chat .b.th .tm,${XX}[data-mode=light] .chat .b.th .tk{color:#6a62a8!important}
${XX} .comp .pill textarea{background:transparent!important;border:0!important}
${XX}[data-mode=light] .chat .msgs{background:#fff!important}
`;
const st2=document.createElement('style');st2.id='css24b';st2.textContent=css2;document.head.appendChild(st2);
try{view.tab='chats';render()}catch(e){console.error(e)}
})();

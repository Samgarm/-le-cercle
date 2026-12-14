/* Le Cercle — life25 : liste de discussions façon WhatsApp, contacts du Cercle (annuaire + carnet du téléphone), partage de photos/vidéos/fichiers/contacts */
(function(){
'use strict';
const ZA=window.ZA=window.ZA||{};
const $q=(s,r)=>(r||document).querySelector(s),$a=(s,r)=>[...(r||document).querySelectorAll(s)];
const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const norm_=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').trim();
const initial=n=>{const m=String(n||'?').trim().match(/[A-Za-zÀ-ÿ0-9]/);return (m?m[0]:'?').toUpperCase()};
const hue_=s=>{let h=0;for(const c of String(s||'x'))h=(h*31+c.charCodeAt(0))%360;return h};
const ini=(n,cls)=>`<div class="av ini ${cls||''}" style="background:linear-gradient(135deg,hsl(${hue_(n)} 62% 52%),hsl(${(hue_(n)+45)%360} 62% 40%))">${E(initial(n))}</div>`;
/* ================= 1. LISTE DES DISCUSSIONS ================= */
const F_={all:'Toutes',unread:'Non lues',friends:'Amis',groups:'Groupes'};
function items(){const out=[];
 Object.keys(S.c||{}).forEach(id=>{const d=getDef(id),m=(S.chats[id]||[]),l=m[m.length-1];if(!d||!l)return;
  const tx=l.type==='text'?l.t:l.type==='img'?'📷 Photo':l.type==='voice'?'🎤 Message vocal':l.type==='gift'?'🎁 Cadeau':l.type==='file'?'📎 '+(l.name||'Fichier'):l.type==='contact'?'👤 Contact : '+(l.name||''):l.type==='video'?'🎥 Vidéo':(l.s||'Message');
  out.push({k:'a'+id,act:'open',id,name:d.name,def:d,ts:l.ts||S.c[id].last||0,tx:(l.f==='me'?'Toi : ':'')+tx,un:S.c[id].unread||0,grp:d.kind==='group',fr:false})});
 if(typeof FR!=='undefined'&&FR.user)Object.values(FR.chats||{}).forEach(c=>{const n=frTitle(c);out.push({k:'r'+c.id,act:'ropen',id:c.id,name:n,def:{name:n},ts:c.lastTs||0,tx:c.lastText||'Dis bonjour 👋',un:frUnread(c)?1:0,grp:!!c.group,fr:true})});
 return out.sort((a,b)=>b.ts-a.ts)}
function pass(x,f,q){if(q&&!norm_(x.name).includes(q))return false;if(f==='unread')return x.un>0;if(f==='friends')return x.fr&&!x.grp;if(f==='groups')return x.grp;return true}
function rows(){const f=view.cf||'all',q=norm_(view.cq),l=items().filter(x=>pass(x,f,q));
 return l.map(x=>`<button class="row cr" data-act="${x.act}" data-id="${E(x.id)}">${av(x.def)}<div class="rc"><div class="rt"><b>${E(x.name)}</b><time class="${x.un?'un':''}">${x.ts?hm(x.ts):''}</time></div><div class="rs"><span>${E(x.tx)}</span>${x.un?`<b class="badge">${x.un>1?x.un:''}</b>`:''}</div></div></button>`).join('')||`<p class="empty">${q?'Aucun résultat.':'Aucune discussion ici. Touche le bouton ✏️ pour écrire à quelqu’un.'}</p>`}
function nUn(){return items().filter(x=>x.un>0).length}
vChats=function(){const f=view.cf||'all',nu=nUn();
 const login=(typeof FR!=='undefined'&&!S.me.fr)?`<div class="ev"><b>Retrouve tes vrais amis</b><p>Crée ton compte avec ton numéro pour discuter avec tes contacts qui sont dans Le Cercle.</p><div class="evb"><button data-act="tab" data-k="me">Créer mon compte</button></div></div>`:'';
 return `<header class="hd2"><div class="brand"><img src="logo.png" alt=""><h2>Le Cercle</h2></div><div class="hbt"><button data-act="Z" data-k="more" aria-label="Plus">⋮</button></div></header>
 <div class="sbar"><span>🔍</span><input id="cq" placeholder="Rechercher une discussion ou un contact" value="${E(view.cq||'')}" autocomplete="off"></div>
 <div class="chips">${Object.entries(F_).map(([k,t])=>`<button class="${f===k?'on':''}" data-act="Z" data-k="cf" data-v="${k}">${t}${k==='unread'&&nu?' <i>'+nu+'</i>':''}</button>`).join('')}</div>
 ${login}<div class="list" id="clist">${rows()}</div>
 <button class="fab" data-act="Z" data-k="contacts" aria-label="Nouvelle discussion">✏️</button>`};
ZA.cf=a=>{view.cf=a.dataset.v;renderMain()};
document.addEventListener('input',e=>{if(e.target&&e.target.id==='cq'){view.cq=e.target.value;const l=$q('#clist');if(l)l.innerHTML=rows()}});
/* ================= 2. CONTACTS DU CERCLE ================= */
const NK='cercle.cm';
function cm(){return Array.isArray(S.cmatch)?S.cmatch:[]}
function variants(raw){const d=String(raw||'').replace(/\D/g,'').replace(/^00/,'');if(d.length<6)return[];const l10=d.slice(-10),l8=d.slice(-8);return[...new Set([d,l10,'225'+l10,l8,'225'+l8])]}
EXT.ov.contacts=function(){const ok=typeof FR!=='undefined'&&FR.user,q=norm_(view.ckq),ex=new Set(),mine=[];
 cm().forEach(c=>{ex.add(c.uid);mine.push({uid:c.uid,name:c.cname||c.name,sub:c.name!==c.cname?c.name:'Dans Le Cercle',real:1})});
 if(ok)(frContacts()||[]).forEach(c=>{if(!ex.has(c.uid)){ex.add(c.uid);mine.push({uid:c.uid,name:c.name,sub:'Ami',real:1})}});
 mine.sort((a,b)=>norm_(a.name)<norm_(b.name)?-1:1);
 const chars=Object.keys(BASEMAP||{}).filter(id=>getDef(id)&&!getDef(id).minor&&getDef(id).kind!=='pres'&&getDef(id).kind!=='group').map(id=>({id,name:getDef(id).name,def:getDef(id),sub:getDef(id).job||'Personnage'}));
 const fl=x=>!q||norm_(x.name).includes(q);
 const body=`<div class="sbar" style="margin:8px 14px"><span>🔍</span><input id="ckq" placeholder="Nom ou numéro — tout Le Cercle" value="${E(view.ckq||'')}" autocomplete="off"></div>
 <div class="ct-act"><button data-act="frgrp"><i>👥</i><b>Nouveau groupe</b></button><button data-act="fradd"><i>➕</i><b>Nouveau contact</b></button><button data-act="Z" data-k="csync"><i>📲</i><b>Retrouver mes contacts du téléphone</b><small>Affiche ceux qui ont Le Cercle</small></button></div>
 <div id="ckres">${ok?'':'<p class="note" style="margin:8px 14px">Crée ton compte (onglet Moi) pour discuter avec tes vrais contacts.</p>'}</div>
 <h4 class="sec">Contacts dans Le Cercle ${mine.length?'· '+mine.length:''}</h4>
 ${mine.filter(fl).map(c=>`<button class="row cr" data-act="frstart" data-u="${E(c.uid)}" data-n="${E(c.name)}">${ini(c.name)}<div class="rc"><div class="rt"><b>${E(c.name)}</b></div><div class="rs"><span>${E(c.sub)}</span></div></div></button>`).join('')||`<p class="empty">${cm().length?'Aucun résultat.':'Aucun contact trouvé pour l’instant. Touche « Retrouver mes contacts du téléphone ».'}</p>`}
 <h4 class="sec">Personnages</h4>
 ${chars.filter(fl).map(c=>`<button class="row cr" data-act="open" data-id="${c.id}">${av(c.def)}<div class="rc"><div class="rt"><b>${E(c.name)}</b></div><div class="rs"><span>${E(c.sub)}</span></div></div></button>`).join('')}`;
 setOv(page('Sélectionner un contact',(mine.length+chars.length)+' contacts',body))};
let ft=0;
document.addEventListener('input',e=>{if(!e.target||e.target.id!=='ckq')return;const v=e.target.value;view.ckq=v;clearTimeout(ft);ft=setTimeout(async()=>{const q=v.trim();const box=$q('#ckres');if(!box)return;
 if(q.length<2){box.innerHTML='';return filterLocal()}
 filterLocal();if(typeof FR==='undefined'||!FR.user)return;box.innerHTML='<p class="note" style="margin:6px 14px">Recherche dans Le Cercle…</p>';
 try{const res=await searchAll(q);box.innerHTML=res.length?'<h4 class="sec">Résultats dans Le Cercle</h4>'+res.map(r=>`<button class="row cr" data-act="frstart" data-u="${E(r.uid)}" data-n="${E(r.name)}">${ini(r.name)}<div class="rc"><div class="rt"><b>${E(r.name)}</b></div><div class="rs"><span>Membre du Cercle</span></div></div></button>`).join(''):'<p class="note" style="margin:6px 14px">Personne trouvé avec ce nom ou ce numéro.</p>'}catch(x){box.innerHTML=''}},350)});
function filterLocal(){const q=norm_(view.ckq);$a('#ov .row.cr').forEach(r=>{if(r.closest('#ckres'))return;const n=norm_(($q('b',r)||{}).textContent);r.style.display=!q||n.includes(q)?'':'none'})}
async function searchAll(q){const out=[],seen=new Set([FR.user.uid]),digits=q.replace(/\D/g,'');
 if(digits.length>=6){const qs=variants(digits).map(v=>FR.db.collection('phones').doc(v).get().catch(()=>null));(await Promise.all(qs)).forEach(d=>{if(d&&d.exists){const x=d.data();if(!seen.has(x.uid)){seen.add(x.uid);out.push({uid:x.uid,name:x.name})}}})}
 else{const n=norm_(q),s=await FR.db.collection('users').where('nameL','>=',n).where('nameL','<=',n+'').limit(15).get();s.forEach(d=>{if(!seen.has(d.id)){seen.add(d.id);out.push({uid:d.id,name:d.data().name})}})}
 return out}
/* ---- synchronisation avec le carnet du téléphone (Android Chrome) ---- */
ZA.csync=async function(){
 if(typeof FR==='undefined'||!FR.user)return toast('Crée d’abord ton compte (onglet Moi)');
 if(!('contacts' in navigator&&navigator.contacts.select))return sheet('<h3>Carnet non disponible</h3><p class="note">Ton navigateur ne permet pas de lire le carnet d’adresses. Sur Android avec Chrome, ça marche. Sinon, cherche un contact par son numéro avec la barre de recherche.</p><button class="ghost" data-act="closesheet">Fermer</button>');
 let picked;try{picked=await navigator.contacts.select(['name','tel'],{multiple:true})}catch(e){return toast('Sélection annulée')}
 if(!picked||!picked.length)return;toast('Recherche de tes contacts dans Le Cercle…',2500);
 const map=new Map();picked.forEach(c=>{const nm=(c.name&&c.name[0])||'';(c.tel||[]).forEach(t=>variants(t).forEach(v=>{if(!map.has(v))map.set(v,nm)}))});
 const vals=[...map.keys()],batches=[];for(let i=0;i<vals.length;i+=30)batches.push(vals.slice(i,i+30));
 const found=new Map();
 for(let i=0;i<batches.length;i+=5){
  await Promise.all(batches.slice(i,i+5).map(async b=>{try{const s=await FR.db.collection('users').where('phone','in',b).limit(30).get();s.forEach(d=>{if(d.id===FR.user.uid)return;const x=d.data();found.set(d.id,{uid:d.id,name:x.name,phone:x.phone,cname:map.get(String(x.phone))||variants(x.phone).map(v=>map.get(v)).find(Boolean)||x.name})})}catch(e){}}))}
 S.cmatch=[...found.values()];save();toast('✅ '+S.cmatch.length+' contact'+(S.cmatch.length>1?'s':'')+' dans Le Cercle',3500);if(view.ov&&view.ov.t==='contacts')renderOv()};
ZA.contacts=()=>{view.ckq='';view.ov={t:'contacts'};renderOv()};
/* ================= 3. PARTAGE : photos, vidéos, fichiers, contacts ================= */
const LIM=480*1024;
function readURL(f){return new Promise(r=>{const x=new FileReader();x.onload=()=>r(x.result);x.readAsDataURL(f)})}
function shrink(f,px,q){return new Promise(r=>{const x=new FileReader();x.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,px/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);r(c.toDataURL('image/jpeg',q))};im.onerror=()=>r(null);im.src=x.result};x.readAsDataURL(f)})}
function pickFile_(accept,cb){const i=document.createElement('input');i.type='file';i.accept=accept;i.style.display='none';i.onchange=()=>{const f=i.files&&i.files[0];i.remove();if(f)cb(f)};document.body.appendChild(i);i.click()}
const inRC=()=>typeof openRC!=='undefined'&&openRC&&!(typeof openChat!=='undefined'&&openChat);
async function sendRC(kind,f){
 try{if(kind==='img'){let d=await shrink(f,1000,.72);if(d&&d.length>650000)d=await shrink(f,720,.6);if(!d||d.length>650000)return toast('Photo trop lourde');await frSend(openRC,{type:'img',data:d})}
 else{if(f.size>LIM)return toast((kind==='vid'?'Vidéo':'Fichier')+' trop lourd entre amis (max 480 Ko). Pour une vidéo plus grande, publie-la en Webcam.');await frSend(openRC,{type:kind==='vid'?'video':'file',data:await readURL(f),name:f.name,size:f.size,mime:f.type||''})}}
 catch(e){toast(frErr?frErr(e):'Envoi impossible')}}
ZA.pf=function(a){try{closeSheet()}catch(e){}const k=a.dataset.v;
 if(k==='con')return shareContact();
 if(inRC()){if(k==='img')return pickFile_('image/*',f=>sendRC('img',f));if(k==='vid')return pickFile_('video/*',f=>sendRC('vid',f));return pickFile_('*/*',f=>sendRC('fil',f))}
 const c=$q('.chat');if(!c)return;if(k==='img'){const i=$q('#fImg',c);if(i)i.click()}else if(k==='vid'){const i=$q('#fVid',c);if(i)i.click()}else{const i=$q('#fFile',c);if(i)i.click()}};
function allContacts(){const out=[],seen=new Set();cm().forEach(c=>{out.push({name:c.cname||c.name,phone:c.phone});seen.add(c.uid)});return out}
function shareContact(){const l=allContacts();
 if(!l.length)return sheet('<h3>Partager un contact</h3><p class="note">Aucun contact enregistré. Va dans ✏️ → « Retrouver mes contacts du téléphone » d’abord.</p><button class="ghost" data-act="closesheet">Fermer</button>');
 sheet(`<h3>Partager un contact</h3><div style="max-height:50vh;overflow:auto">${l.map((c,i)=>`<button data-act="Z" data-k="sctc" data-i="${i}">${E(c.name)}<small style="display:block;opacity:.6">${E(c.phone||'')}</small></button>`).join('')}</div><button class="ghost" data-act="closesheet">Fermer</button>`)}
ZA.sctc=async a=>{const c=allContacts()[+a.dataset.i];closeSheet();if(!c)return;
 if(inRC())await frSend(openRC,{type:'contact',name:c.name,phone:c.phone||''}).catch(e=>toast(frErr(e)));
 else if(openChat){addMsg(openChat,{f:'me',type:'contact',name:c.name,phone:c.phone||''});save();refreshChat()}};
ZA.cmsg=async a=>{const ph=a.dataset.p;if(typeof FR==='undefined'||!FR.user)return toast('Connecte-toi d’abord');
 try{for(const v of variants(ph)){const d=await FR.db.collection('phones').doc(v).get();if(d.exists){const x=d.data();return EXT.act.frstart({dataset:{u:x.uid,n:x.name}})}}toast('Ce numéro n’a pas Le Cercle')}catch(e){toast('Recherche impossible')}};
const cardHTML=m=>`<div class="ccard"><div class="cav">${E(initial(m.name))}</div><div class="cin"><b>${E(m.name||'Contact')}</b><small>${E(m.phone||'')}</small></div></div>${m.phone?`<button class="cbt" data-act="Z" data-k="cmsg" data-p="${E(m.phone)}">💬 Écrire sur Le Cercle</button>`:''}`;
const _bub=bub;bub=function(m){if(m&&m.type==='contact'){const me=m.f==='me';return `<div data-m="${m.id}" class="b ${me?'me':'th'}">${cardHTML(m)}<span class="tm">${hm(m.ts)}</span></div>`}return _bub(m)};
const _rbub=rbub;rbub=function(m){const me=m.from===FR.user.uid;
 if(m.type==='contact')return `<div class="b ${me?'me':'th'}">${cardHTML(m)}<span class="tm">${hm(m.ts)}</span></div>`;
 if(m.type==='video'&&/^data:video\//.test(m.data||''))return `<div class="b ${me?'me':'th'}"><video class="mimg" controls playsinline src="${E(m.data)}"></video><span class="tm">${hm(m.ts)}</span></div>`;
 if(m.type==='file'&&/^data:(?!text\/html|image\/svg|application\/(xhtml|xml|javascript))/i.test(m.data||''))return `<div class="b ${me?'me':'th'} filem"><a class="fbtn" download="${E(m.name||'fichier')}" href="${E(m.data)}"><i>📄</i><span><b>${E(m.name||'Fichier')}</b><small>${m.size>1048576?(m.size/1048576).toFixed(1)+' Mo':Math.max(1,Math.round((m.size||0)/1024))+' Ko'} · toucher pour ouvrir</small></span></a><span class="tm">${hm(m.ts)}</span></div>`;
 return _rbub(m)};
const _fs=frSend;frSend=async function(id,m){await _fs(id,m);if(m.type==='contact'||m.type==='video'||m.type==='file'){const t=m.type==='contact'?'👤 Contact':m.type==='video'?'🎥 Vidéo':'📎 '+(m.name||'Fichier');try{await FR.db.collection('chats').doc(id).update({lastText:t})}catch(e){}}};
/* ================= 4. styles ================= */
const css=`
.hd2 .brand{display:flex;align-items:center;gap:10px}.hd2 .brand img{width:38px;height:38px;border-radius:11px;box-shadow:0 2px 8px #0003}
.sbar{display:flex;align-items:center;gap:8px;margin:4px 14px 10px;padding:0 14px;height:48px;border-radius:26px;background:#ffffff12}
.sbar input{flex:1;background:transparent;border:0;outline:0;color:inherit;font-size:16px;height:100%;min-width:0}
body[data-mode=light] .sbar{background:#efecff}
.chips button i{font-style:normal;background:#4b2bd6;color:#fff;border-radius:999px;padding:0 7px;margin-left:4px;font-size:12px}.chips button.on i{background:#fff;color:#4b2bd6}
.cr{display:flex;align-items:center;gap:14px;width:100%;padding:11px 16px;background:transparent;border:0;text-align:left;color:inherit}
.cr .av{width:58px;height:58px;flex:none;font-size:24px}
.cr .rc{flex:1;min-width:0}.cr .rt{display:flex;justify-content:space-between;align-items:baseline}.cr .rt b{font-size:17.5px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cr time{font-size:12.5px;opacity:.6;flex:none;margin-left:8px}.cr time.un{color:#8b6dff;opacity:1;font-weight:700}
.cr .rs{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:15px;opacity:.75;margin-top:3px}.cr .rs span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1}
.cr .badge{flex:none;min-width:22px;height:22px;border-radius:11px;background:#4b2bd6;color:#fff;font-size:12.5px;display:flex;align-items:center;justify-content:center;padding:0 6px;opacity:1}
.fab{position:fixed;right:18px;bottom:92px;width:60px;height:60px;border-radius:19px;border:0;background:linear-gradient(135deg,#6d5efc,#4b2bd6);color:#fff;font-size:26px;box-shadow:0 8px 22px #4b2bd688;z-index:40}
.ct-act{display:grid;gap:2px;margin:0 0 6px}.ct-act button{display:flex;align-items:center;gap:16px;border:0;background:transparent;color:inherit;padding:10px 16px;text-align:left;flex-wrap:wrap}
.ct-act button i{font-style:normal;width:52px;height:52px;border-radius:50%;background:linear-gradient(135deg,#6d5efc,#4b2bd6);display:flex;align-items:center;justify-content:center;font-size:22px;color:#fff}
.ct-act button b{font-size:17px}.ct-act button small{flex-basis:100%;margin-left:68px;margin-top:-14px;opacity:.6;font-size:12.5px}
.sec{margin:14px 16px 4px;font-size:13px;font-weight:700;opacity:.65;text-transform:none;letter-spacing:.2px}
.tabs button.on span{background:#4b2bd633;border-radius:16px;padding:3px 18px;display:inline-block}
.ccard{display:flex;gap:12px;align-items:center;padding:4px 0 6px;min-width:200px}.ccard .cav{width:46px;height:46px;border-radius:50%;background:linear-gradient(135deg,#6d5efc,#4b2bd6);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:19px}.ccard small{display:block;opacity:.7}
.cbt{width:100%;border:0;border-top:1px solid #ffffff22;background:transparent;color:inherit;padding:9px 0 3px;font-weight:700}
.chat .b video.mimg{max-width:100%;border-radius:14px}
`;
const st=document.createElement('style');st.id='css25';st.textContent=css;document.head.appendChild(st);
try{view.tab='chats';render()}catch(e){console.error(e)}
})();

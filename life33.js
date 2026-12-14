/* life33 — actions sur les messages : supprimer (pour moi / pour tous, avec annulation 5 s), modifier, transférer, épingler,
   sélection multiple, corbeille 24 h, messages à auto-destruction, suppression par l'administrateur (modération) */
(function(){
const $q=(s,r)=>(r||document).querySelector(s),$a=(s,r)=>[...(r||document).querySelectorAll(s)];
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const now=()=>Date.now();
const on_=()=>typeof FR!=='undefined'&&FR.user;
const inRC=()=>typeof openRC!=='undefined'&&openRC&&!(typeof openChat!=='undefined'&&openChat);
const inAI=()=>typeof openChat!=='undefined'&&!!openChat;
const T33=()=>{S.t33=S.t33||{};const o=S.t33;o.trash=o.trash||[];o.pins=o.pins||{};o.sd=o.sd||{};o.pend=o.pend||[];const lim=now()-864e5;o.trash=o.trash.filter(x=>x.ts>lim).slice(-60);return o};
const chatDoc=id=>FR.db.collection('chats').doc(id);
const sil=async(id,m)=>{m.from=FR.user.uid;m.ts=now();m.fname=S.me.name;await chatDoc(id).collection('m').add(m)};
window.SILENT33=window.SILENT33||['edit','annread','accept','svcok','cagin','elec','pinlog','tre'];
const isAdmin=c=>c&&c.group&&FR.user&&(c.admin||(c.members||[])[0])===FR.user.uid;
const preview=m=>m.type==='text'?(m.t||''):m.type==='img'?'📷 Photo':m.type==='voice'?'🎤 Vocal':m.type==='video'?'🎥 Vidéo':m.type==='file'?'📎 '+(m.name||'Fichier'):m.type==='loc'?'📍 Position':m.type==='poll'?'📊 '+(m.q||''):m.type==='contact'?'👤 '+(m.name||''):'Message';

/* ---- 0. identifiants sur toutes les bulles (discussions avec les personnages comprises) ---- */
const _b=bub;bub=function(m){let h=_b(m);if(h&&m&&m.id&&!/^<div data-m=/.test(h))h=h.replace(/^<div class="b /,'<div data-m="'+String(m.id).replace(/[^\w.-]/g,'_')+'" class="b ');return h};
const _rb=rbub;rbub=function(m){
 if(SILENT33.includes(m.type))return '';
 if(m.x33&&m.x33<now())return '';
 let h;
 if(m.type==='text'&&!m.enc){const e=[...(FR.msgs[openRC]||[])].reverse().find(x=>x.type==='edit'&&x.ref===m.id&&x.from===m.from);
  if(e){h=_rb(Object.assign({},m,{t:e.t}));h=h.replace('<span class="tm">','<em class="ed33">modifié</em><span class="tm">')}}
 if(h==null)h=_rb(m);
 if(h&&!/^<div data-m=/.test(h))h=h.replace(/^<div class="b /,'<div data-m="'+String(m.id).replace(/[^\w.-]/g,'_')+'" class="b ');
 if(h&&m.x33)h=h.replace('<span class="tm">','<em class="ed33">⏳</em><span class="tm">');
 return h};

/* ---- trouver un message à partir de sa bulle ---- */
const bubId=b=>b&&(b.dataset.mid||b.dataset.m)||null;
function findMsg(id){if(!id)return null;
 if(inRC()){const m=(FR.msgs[openRC]||[]).find(x=>x.id===id);return m?{m,rc:true,mine:m.from===FR.user.uid,adm:isAdmin(FR.chats[openRC])}:null}
 if(inAI()){const m=(S.chats[openChat]||[]).find(x=>String(x.id)===String(id));return m?{m,rc:false,mine:m.f==='me',adm:false}:null}
 return null}
function undoBar(txt,fn,ms){const o=$q('.und33');o&&o.remove();const d=document.createElement('div');d.className='und33';d.innerHTML='<span>'+E(txt)+'</span><button>Annuler</button>';let tm;d.querySelector('button').onclick=()=>{clearTimeout(tm);d.remove();fn()};document.body.appendChild(d);tm=setTimeout(()=>d.remove(),ms||5000);return()=>{clearTimeout(tm);d.remove()}}

/* ================= SUPPRIMER ================= */
function doDelete(items,all){ // items = [{m,rc,mine,adm}]
 if(!items.length)return;const T=T33();
 if(inRC()){const chat=openRC;S.me.hid=S.me.hid||{};
  items.forEach(it=>{S.me.hid[it.m.id]=1;if(['text','loc','contact','poll'].includes(it.m.type)&&!it.m.enc)T.trash.push({k:all?'rcall':'rchide',chat,id:it.m.id,t:it.m.t||preview(it.m),ty:it.m.type,ts:now()});else T.trash.push({k:'rchide',chat,id:it.m.id,t:preview(it.m),ts:now(),nr:all?1:0})});
  if(all)items.forEach(it=>T.pend.push({chat,id:it.m.id}));
  save();refreshRC();
  const tm=all?setTimeout(flush,5000):0;
  undoBar(items.length>1?items.length+' messages supprimés':'Message supprimé',()=>{clearTimeout(tm);items.forEach(it=>{delete S.me.hid[it.m.id];T.pend=T.pend.filter(p=>p.id!==it.m.id);T.trash=T.trash.filter(x=>x.id!==it.m.id)});save();refreshRC()});return}
 if(inAI()){const id=openChat,arr=S.chats[id],saved=[];
  items.forEach(it=>{const i=arr.findIndex(x=>x.id===it.m.id);if(i>=0){saved.push({i,m:arr[i]});T.trash.push({k:'ai',chat:id,m:arr[i],t:preview(arr[i]),ts:now()})}});
  saved.forEach(s=>{const j=arr.findIndex(x=>x.id===s.m.id);if(j>=0)arr.splice(j,1)});save();refreshChat();
  undoBar('Message supprimé',()=>{saved.sort((a,b)=>a.i-b.i).forEach(s=>arr.splice(Math.min(s.i,arr.length),0,s.m));T.trash=T.trash.filter(x=>!saved.some(s=>x.m&&x.m.id===s.m.id));save();refreshChat()})}}
async function flush(){if(!on_())return;const T=T33(),p=T.pend.slice();for(const x of p){try{await chatDoc(x.chat).collection('m').doc(x.id).delete();T.pend=T.pend.filter(y=>y.id!==x.id)}catch(e){if(e&&e.code==='permission-denied')T.pend=T.pend.filter(y=>y.id!==x.id)}}save()}
setInterval(()=>{try{if(on_()&&T33().pend.length)flush()}catch(e){}},15000);
window.delMsg=function(id){const it=findMsg(id);if(it)doDelete([it],true)};
ZA.d33=a=>{const A=window.__a33;closeSheet();if(!A)return;const it=findMsg(A.id);if(!it)return;doDelete([it],a.dataset.v==='all')};

/* ================= MENU D'ACTIONS ================= */
const R=(ic,t,v,col,sub)=>`<button class="srow" data-act="Z" data-k="a33" data-v="${v}"><i style="background:${col}">${ic}</i><span><b>${t}</b>${sub?`<small>${sub}</small>`:''}</span></button>`;
function rows33(it){let h='';
 if(it.m.type==='text'&&!it.m.enc&&it.mine&&it.rc)h+=R('✏️','Modifier','edit','#2f80ed');
 h+=R('↪️','Transférer','fwd','#5b6cff')+R('📌','Épingler','pin','#f2a20c')+R('☑️','Sélectionner','sel','#18a77a');
 if(it.mine||it.adm)h+=R('🗑','Supprimer','del','#e5484d',it.adm&&!it.mine?'modération (administrateur)':'');
 return h}
function setA(id){window.__a33={id}}
function openAct33(b){const id=bubId(b),it=findMsg(id);if(!it)return;setA(id);sheet(`<p class="qt">${E(preview(it.m).slice(0,140))}</p><div class="sgrp">${(it.m.type==='text'?R('📋','Copier','copy','#5b6cff'):'')+rows33(it)}</div>`)}
/* appui long (photos, vocaux, fichiers… et textes) */
let lp=null,lpFired=0;
window.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('#msgs .b,#rmsgs .b');if(!b||document.body.classList.contains('sel33'))return;const x=e.clientX,y=e.clientY;clearTimeout(lp);lp=setTimeout(()=>{lpFired=now();openAct33(b)},520);
 const mv=ev=>{if(Math.abs(ev.clientX-x)>9||Math.abs(ev.clientY-y)>9){clearTimeout(lp);rm()}},up=()=>{clearTimeout(lp);rm()},rm=()=>{window.removeEventListener('pointermove',mv);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up)};
 window.addEventListener('pointermove',mv);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up)},true);
window.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('#msgs .b,#rmsgs .b'))e.preventDefault()},true);
window.addEventListener('click',e=>{if(lpFired&&now()-lpFired<700){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();lpFired=0}},true);
/* ajout dans le menu du toucher simple */
function injectTap(){const s=$q('#sheet');if(!s||!$q('.rxr',s)||$q('.a33inj',s))return;const bm=window.__bm||{},it=findMsg(bm.id);if(!it)return;setA(bm.id);const g=$q('.sgrp',s);if(!g)return;g.insertAdjacentHTML('beforeend','<span class="a33inj" hidden></span>'+rows33(it))}
new MutationObserver(()=>{if(document.querySelector('#sheet .rxr'))injectTap()}).observe(document.body,{childList:true,subtree:true});

ZA.a33=a=>{const v=a.dataset.v,A=window.__a33||{},it=findMsg(A.id);if(!it&&v!=='copy')return;
 if(v==='copy'){closeSheet();try{navigator.clipboard.writeText(it.m.t||'');toast('Copié')}catch(e){}return}
 if(v==='del'){
  if(it.rc&&it.mine)return sheet(`<h3>Supprimer ce message ?</h3><div class="sgrp"><button class="srow" data-act="Z" data-k="d33" data-v="me"><i style="background:#5b6cff">🙈</i><span><b>Supprimer pour moi</b><small>L’autre personne le voit toujours</small></span></button><button class="srow" data-act="Z" data-k="d33" data-v="all"><i style="background:#e5484d">🗑</i><span><b>Supprimer pour tout le monde</b><small>Il disparaît chez tous</small></span></button></div><button data-act="closesheet" style="margin-top:8px;width:100%">Annuler</button>`);
  return ZA.d33({dataset:{v:'all'}})}
 closeSheet();
 if(v==='edit')return setTimeout(()=>sheet(`<h3>✏️ Modifier le message</h3><textarea id="ed33" rows="3" style="width:100%;box-sizing:border-box">${E(it.m.t)}</textarea><button class="cta" data-act="Z" data-k="e33" style="width:100%;margin-top:8px">Enregistrer</button>`),40);
 if(v==='fwd')return setTimeout(()=>fwdSheet([it.m]),40);
 if(v==='pin')return pin(it);
 if(v==='sel')return startSel(A.id)};
ZA.e33=async()=>{const A=window.__a33,it=findMsg(A&&A.id),t=(($q('#ed33')||{}).value||'').trim();if(!it||!t)return;closeSheet();
 try{await sil(openRC,{type:'edit',ref:it.m.id,t:t.slice(0,2000)});toast('✏️ Message modifié')}catch(e){toast('Modification impossible')}};

/* ================= TRANSFÉRER ================= */
let FW=[];
function fwdSheet(ms){FW=ms;if(!on_())return toast('Connecte-toi pour transférer');const cs=Object.values(FR.chats||{}).filter(c=>!(c.id===openRC&&0)).sort((a,b)=>(b.lastTs||0)-(a.lastTs||0));
 if(!cs.length)return toast('Aucune discussion avec un ami pour le moment');
 sheet(`<h3>↪️ Transférer à…</h3><div class="sgrp" style="max-height:50vh;overflow:auto">${cs.map(c=>`<button class="srow" data-act="Z" data-k="f33" data-id="${E(c.id)}"><i style="background:#5b6cff">${c.group?'👥':'🙂'}</i><span><b>${E(frTitle(c))}</b></span></button>`).join('')}</div>`)}
ZA.f33=async a=>{const id=a.dataset.id;closeSheet();let n=0;
 try{if(FW.length>1&&FW.every(m=>m.type==='text')){await frSend(id,{type:'text',t:'↪️ '+FW.map(m=>m.t).join('\n')});n=1}
  else for(const m of FW){let o;if(m.type==='text')o={type:'text',t:'↪️ '+m.t};else if(['img','voice','video','file'].includes(m.type)&&m.data)o={type:m.type,data:m.data,dur:m.dur,name:m.name,size:m.size};else o={type:'text',t:'↪️ '+preview(m)};await frSend(id,o);n++}
  toast('↪️ Transféré');exitSel()}catch(e){toast(typeof frErr==='function'?frErr(e):'Échec')}};

/* ================= ÉPINGLER ================= */
async function pin(it){const p={id:it.m.id,t:preview(it.m).slice(0,90),by:S.me.name,ts:now()};
 if(it.rc){try{await chatDoc(openRC).update({pin:p});toast('📌 Message épinglé')}catch(e){toast('Épinglage impossible')}}
 else{T33().pins[openChat]=p;save();toast('📌 Message épinglé');paintPin()}}
function paintPin(){const box=$q('#rmsgs')||$q('#msgs');if(!box)return;let p=null;
 if(inRC()){const c=FR.chats[openRC];p=c&&c.pin}else if(inAI())p=T33().pins[openChat];
 let bar=$q('.pin33');
 if(!p){bar&&bar.remove();return}
 if(!bar){bar=document.createElement('div');bar.className='pin33';box.parentNode.insertBefore(bar,box)}
 const sig=p.id+p.t;if(bar.dataset.s!==sig){bar.dataset.s=sig;bar.innerHTML=`<span class="pi">📌</span><span class="pt">${E(p.t)}<small>épinglé par ${E(p.by||'')}</small></span><button aria-label="Retirer" data-act="Z" data-k="unpin33">✕</button>`}}
ZA.unpin33=async()=>{if(inRC()){try{await chatDoc(openRC).update({pin:firebase.firestore.FieldValue.delete()})}catch(e){toast('Impossible')}}else if(inAI()){delete T33().pins[openChat];save();paintPin()}};
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('.pin33 .pt');if(!t)return;const p=inRC()?(FR.chats[openRC]||{}).pin:T33().pins[openChat];if(!p)return;const el=$q('[data-m="'+String(p.id).replace(/[^\w.-]/g,'_')+'"]');if(el){el.scrollIntoView({behavior:'smooth',block:'center'});el.classList.add('flash33');setTimeout(()=>el.classList.remove('flash33'),1400)}else toast('Message plus ancien : non chargé')},true);
setInterval(()=>{try{paintPin()}catch(e){}},800);

/* ================= SÉLECTION MULTIPLE ================= */
let SEL=new Set();
function startSel(id){document.body.classList.add('sel33');SEL=new Set();if(id)SEL.add(String(id));
 let bar=$q('.selbar33');if(!bar){bar=document.createElement('div');bar.className='selbar33';document.body.appendChild(bar)}paintSel()}
function paintSel(){const bar=$q('.selbar33');if(!bar)return;$a('#msgs .b,#rmsgs .b').forEach(b=>b.classList.toggle('sel',SEL.has(String(bubId(b)))));
 bar.innerHTML=`<button data-act="Z" data-k="selx" aria-label="Fermer">✕</button><b>${SEL.size} sélectionné${SEL.size>1?'s':''}</b><span></span><button data-act="Z" data-k="selcp">📋</button><button data-act="Z" data-k="selfw">↪️</button><button data-act="Z" data-k="seldl">🗑</button>`}
function exitSel(){document.body.classList.remove('sel33');SEL=new Set();const b=$q('.selbar33');b&&b.remove();$a('.b.sel').forEach(x=>x.classList.remove('sel'))}
const selItems=()=>[...SEL].map(findMsg).filter(Boolean);
ZA.selx=exitSel;
ZA.selcp=()=>{const t=selItems().map(i=>i.m.t||preview(i.m)).join('\n');try{navigator.clipboard.writeText(t);toast('Copié')}catch(e){}exitSel()};
ZA.selfw=()=>{const l=selItems();if(l.length)fwdSheet(l.map(i=>i.m))};
ZA.seldl=()=>{const l=selItems().filter(i=>i.mine||i.adm);if(!l.length)return toast('Tu ne peux supprimer que tes messages');exitSel();window.__a33={id:l[0].m.id};
 if(inRC()&&l.every(i=>i.mine))sheet(`<h3>Supprimer ${l.length} message${l.length>1?'s':''} ?</h3><div class="sgrp"><button class="srow" data-act="Z" data-k="seld2" data-v="me"><i style="background:#5b6cff">🙈</i><span><b>Pour moi</b></span></button><button class="srow" data-act="Z" data-k="seld2" data-v="all"><i style="background:#e5484d">🗑</i><span><b>Pour tout le monde</b></span></button></div>`),window.__sl33=l;
 else doDelete(l,true)};
ZA.seld2=a=>{closeSheet();const l=window.__sl33||[];doDelete(l,a.dataset.v==='all')};
window.addEventListener('click',e=>{if(!document.body.classList.contains('sel33'))return;const b=e.target.closest&&e.target.closest('#msgs .b,#rmsgs .b');if(!b)return;e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();const id=String(bubId(b));if(!id||id==='null')return;SEL.has(id)?SEL.delete(id):SEL.add(id);paintSel()},true);

/* ================= CORBEILLE 24 h ================= */
EXT.ov.trash33=function(){const T=T33(),l=[...T.trash].reverse();
 setOv(page('🗑 Corbeille','Garde tes messages supprimés pendant 24 h',`<p class="note">Elle reste sur ton téléphone. Les photos et vocaux supprimés pour tout le monde ne peuvent pas revenir.</p>${l.length?l.map((x,i)=>`<div class="srow tr33"><span><b>${E(String(x.t||'').slice(0,90))}</b><small>${new Date(x.ts).toLocaleString('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})} · ${x.k==='rcall'?'pour tout le monde':x.k==='ai'?'discussion personnage':'pour moi'}</small></span>${x.nr?'':`<button class="ghost" data-act="Z" data-k="trr33" data-i="${T.trash.indexOf(x)}">Restaurer</button>`}</div>`).join(''):'<p class="empty">La corbeille est vide.</p>'}`))};
ZA.o_trash=()=>{view.ov={t:'trash33'};renderOv()};
ZA.trr33=async a=>{const T=T33(),x=T.trash[+a.dataset.i];if(!x)return;
 if(x.k==='ai'){const arr=S.chats[x.chat];if(arr&&!arr.some(m=>m.id===x.m.id)){arr.push(x.m);arr.sort((p,q)=>p.ts-q.ts)}}
 else if(x.k==='rchide'){if(S.me.hid)delete S.me.hid[x.id]}
 else if(x.k==='rcall'){try{await frSend(x.chat,{type:x.ty==='text'?'text':'text',t:x.t})}catch(e){return toast('Impossible')}T.pend=T.pend.filter(p=>p.id!==x.id)}
 T.trash.splice(+a.dataset.i,1);save();toast('♻️ Restauré');EXT.ov.trash33()};
const _hub=EXT.ov.hub28;EXT.ov.hub28=function(){_hub();const g=$q('.hubg');if(!g||$q('[data-k=o_trash]',g))return;g.insertAdjacentHTML('beforeend',`<button class="hubt" style="--i:20" data-act="Z" data-k="o_trash"><i style="background:#e5484d">🗑</i><b>Corbeille</b></button>`)};

/* ================= AUTO-DESTRUCTION ================= */
const SD=[['30 secondes',3e4],['5 minutes',3e5],['1 heure',36e5],['1 jour',864e5],['7 jours',6048e5]];
ZA.sd33=()=>{closeSheet();const T=T33(),cur=T.sd[openRC]||0;setTimeout(()=>sheet(`<h3>⏳ Messages à durée limitée</h3><p class="note">Tes prochains messages disparaîtront chez tout le monde après le délai choisi. Les messages déjà envoyés ne changent pas.</p><div class="sgrp">${SD.map(d=>`<button class="srow" data-act="Z" data-k="sd33s" data-v="${d[1]}"><i style="background:${cur==d[1]?'#18a77a':'#5b6cff'}">${cur==d[1]?'✓':'⏳'}</i><span><b>${d[0]}</b></span></button>`).join('')}<button class="srow" data-act="Z" data-k="sd33s" data-v="0"><i style="background:#e5484d">∅</i><span><b>Désactiver</b></span></button></div>`),40)};
ZA.sd33s=a=>{const T=T33(),v=+a.dataset.v;if(v)T.sd[openRC]=v;else delete T.sd[openRC];save();closeSheet();toast(v?'⏳ Activé':'Désactivé')};
const _fs=frSend;frSend=async function(id,m){const T=T33(),ms=T.sd[id];if(ms&&['text','img','voice','video','file'].includes(m.type)&&!m.x33)m.x33=now()+ms;return _fs(id,m)};
const gone=new Set();setInterval(()=>{try{if(!inRC())return;(FR.msgs[openRC]||[]).forEach(m=>{if(m.x33&&m.x33<now()&&m.from===FR.user.uid&&!gone.has(m.id)){gone.add(m.id);chatDoc(openRC).collection('m').doc(m.id).delete().catch(()=>{})}});const box=$q('#rmsgs');if(box&&(FR.msgs[openRC]||[]).some(m=>m.x33&&m.x33<now()&&!m.hid33)){(FR.msgs[openRC]||[]).forEach(m=>{if(m.x33&&m.x33<now())m.hid33=1});refreshRC()}}catch(e){}},4000);
/* lignes ajoutées dans le menu ⋮ d'une discussion entre amis */
const _ropts=ZA.ropts;ZA.ropts=function(){_ropts();const g=$q('#sheet .sgrp');if(!g||$q('.a33r',g))return;const T=T33(),cur=T.sd[openRC];
 g.insertAdjacentHTML('beforeend',`<button class="srow a33r" data-act="Z" data-k="sd33"><i style="background:#f2a20c">⏳</i><span><b>Durée limitée des messages</b><small>${cur?'actif : '+(SD.find(d=>d[1]===cur)||[''])[0]:'désactivé'}</small></span><em>›</em></button><button class="srow" data-act="Z" data-k="o_trash"><i style="background:#e5484d">🗑</i><span><b>Corbeille</b></span><em>›</em></button>`)};

const st=document.createElement('style');st.id='css33';st.textContent=`
.und33{position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:400;background:#222;color:#fff;border-radius:999px;padding:10px 12px 10px 18px;display:flex;gap:14px;align-items:center;box-shadow:0 6px 24px #0007;animation:rise .25s}
.und33 button{border:0;background:transparent;color:#ffd24d;font-weight:800;font-size:15px}
.selbar33{position:fixed;top:0;left:0;right:0;z-index:350;display:flex;align-items:center;gap:6px;padding:10px 12px;background:var(--acc,#4b2bd6);color:#fff;box-shadow:0 4px 18px #0005}
.selbar33 b{flex:1}.selbar33 button{border:0;background:#ffffff26;color:#fff;border-radius:12px;width:40px;height:40px;font-size:18px}
.b.sel{outline:3px solid var(--acc,#4b2bd6);outline-offset:2px}
.sel33 .b{cursor:pointer}
.pin33{display:flex;align-items:center;gap:8px;padding:8px 14px;background:color-mix(in srgb,var(--acc,#4b2bd6) 16%,transparent);border-bottom:1px solid #8883}
.pin33 .pt{flex:1;font-size:13px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.pin33 small{display:block;opacity:.65;font-size:11px}
.pin33 button{border:0;background:transparent;color:inherit;font-size:16px;width:32px;height:32px}
.ed33{font-size:10px;opacity:.7;margin-right:6px;font-style:normal}
.flash33{animation:fl33 1.2s}@keyframes fl33{0%,60%{box-shadow:0 0 0 4px var(--acc,#4b2bd6)}100%{box-shadow:0 0 0 0 transparent}}
.tr33{display:flex!important;justify-content:space-between;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid #8882}.tr33 small{display:block;opacity:.65}
.b{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}
`;document.head.appendChild(st);
})();

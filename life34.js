/* life34 — groupes et communautés : lien d'invitation, annonces, règlement, élection de rôles, classement du mois,
   anniversaires, sous-groupes, "Outils du groupe" */
(function(){
const $q=(s,r)=>(r||document).querySelector(s),$a=(s,r)=>[...(r||document).querySelectorAll(s)];
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const now=()=>Date.now();
const on_=()=>typeof FR!=='undefined'&&FR.user;
const inRC=()=>typeof openRC!=='undefined'&&openRC&&!(typeof openChat!=='undefined'&&openChat);
const chatDoc=id=>FR.db.collection('chats').doc(id);
const T34=()=>{S.t34=S.t34||{};const o=S.t34;o.acc=o.acc||{};o.annr=o.annr||{};o.bdc=o.bdc||{};o.bdday=o.bdday||'';return o};
const cc=()=>on_()&&FR.chats[openRC];
const isAdm=c=>c&&c.group&&(c.admin||(c.members||[])[0])===FR.user.uid;
const nm=(c,u)=>(c&&c.names&&c.names[u])||'Membre';
const base=()=>location.origin+location.pathname.replace(/[^/]*$/,'');
const sil=async(id,m)=>{m.from=FR.user.uid;m.ts=now();m.fname=S.me.name;await chatDoc(id).collection('m').add(m)};
const TIT=[['😂','Le Badeur'],['🙏','Le Pasteur'],['🧠','Le Sage'],['👑','Le Boss'],['🛡️','Le Gardien'],['🎙️','Le Griot'],['🍲','Le Cuisinier'],['🎉','Le Fêtard'],['💰','Le Trésorier'],['📰','Le Journaliste'],['😜','Le Taquin'],['❤️','Le Cœur'],['⚽','Le Sportif'],['🕵️','Le Détective']];
const need=(adm)=>{const c=cc();if(!c||!c.group){toast('Disponible dans un groupe');return null}if(adm&&!isAdm(c)){toast('Réservé à l’administrateur du groupe');return null}return c};
const TILE=(ic,t,k,col,i)=>`<button class="hubt" style="--i:${i}" data-act="Z" data-k="${k}"><i style="background:${col}">${ic}</i><b>${t}</b></button>`;

/* ===== Outils du groupe ===== */
ZA.grp34=()=>{const c=need(0);if(!c)return;closeSheet();setTimeout(()=>sheet(`<h3>🛠 Outils du groupe</h3><div class="hubg">${[['🔗','Lien d’invitation','inv34','#2f80ed'],['📢','Annonce','ann34','#e5484d'],['📜','Règlement','rul34','#5b6cff'],['🗳️','Élire un rôle','el34','#7c5cff'],['🏆','Classement','rk34','#f2a20c'],['🎂','Anniversaires','bd34','#e8467c'],['🧑‍🤝‍🧑','Sous-groupes','sg34','#18a77a'],['💝','Cagnotte','cag36','#0d9488'],['🤝','Demande de service','svc36','#d97706'],['📞','Appel de groupe','gcall36','#4b2bd6']].map((h,i)=>TILE(h[0],h[1],h[2],h[3],i)).join('')}</div>`),40)};
const _ropts=ZA.ropts;ZA.ropts=function(){_ropts();const c=cc(),g=$q('#sheet .sgrp');if(!g||!c||!c.group||$q('.g34r',g))return;g.insertAdjacentHTML('afterbegin',`<button class="srow g34r" data-act="Z" data-k="grp34"><i style="background:#7c5cff">🛠</i><span><b>Outils du groupe</b><small>invitation, annonce, règlement, élection…</small></span><em>›</em></button>`)};

/* ===== 1. Lien d'invitation ===== */
const rnd=()=>[...crypto.getRandomValues(new Uint8Array(9))].map(b=>b.toString(36).padStart(2,'0')).join('').slice(0,14);
ZA.inv34=()=>{const c=need(0);if(!c)return;closeSheet();const adm=isAdm(c),url=c.invk?base()+'?join='+openRC+'.'+c.invk:'';
 setTimeout(()=>sheet(`<h3>🔗 Lien d’invitation</h3>${url?`<div class="qrbox">${window.__qr30?window.__qr30(url,210):''}</div><p class="note" style="word-break:break-all">${E(url)}</p><div class="row2"><button class="cta" data-act="Z" data-k="invcp">Copier / Partager</button>${adm?'<button class="ghost" data-act="Z" data-k="invrev">Révoquer</button>':''}</div><p class="note">Toute personne ayant ce lien et un compte Le Cercle peut rejoindre le groupe. Révoque-le si tu veux le fermer.</p>`:`<p class="note">Aucun lien actif.${adm?'':' Seul l’administrateur peut en créer un.'}</p>${adm?'<button class="cta" data-act="Z" data-k="invnew" style="width:100%">Créer le lien</button>':''}`}`),40)};
ZA.invnew=async()=>{try{await chatDoc(openRC).update({invk:rnd()});closeSheet();setTimeout(ZA.inv34,300)}catch(e){toast('Impossible de créer le lien')}};
ZA.invrev=async()=>{try{await chatDoc(openRC).update({invk:firebase.firestore.FieldValue.delete()});closeSheet();toast('Lien révoqué')}catch(e){toast('Impossible')}};
ZA.invcp=async()=>{const c=cc();if(!c||!c.invk)return;const url=base()+'?join='+openRC+'.'+c.invk,txt='Rejoins notre groupe « '+(c.title||'Le Cercle')+' » sur Le Cercle : '+url;
 try{if(navigator.share){await navigator.share({title:'Le Cercle',text:txt,url});return}}catch(e){}try{await navigator.clipboard.writeText(txt);toast('Lien copié')}catch(e){toast('Copie impossible')}};
(function(){try{const u=new URL(location.href),j=u.searchParams.get('join');if(j&&/^[\w-]{6,40}\.[\w]{6,40}$/.test(j)){localStorage.setItem('cercle.join',j);u.searchParams.delete('join');history.replaceState(null,'',u.pathname+u.search)}}catch(e){}})();
let joining=0;
async function tryJoin(){let j;try{j=localStorage.getItem('cercle.join')}catch(e){}if(!j||!on_()||joining)return;const [id,k]=j.split('.');if(FR.chats[id]){localStorage.removeItem('cercle.join');return}
 if($q('#sheet.on'))return;joining=1;
 sheet(`<h3>👥 Invitation</h3><p class="note">Tu as reçu une invitation à rejoindre un groupe. Veux-tu le rejoindre ?</p><div class="row2"><button class="cta" data-act="Z" data-k="joinok">Rejoindre</button><button class="ghost" data-act="Z" data-k="joinno">Refuser</button></div>`)}
ZA.joinno=()=>{try{localStorage.removeItem('cercle.join')}catch(e){}joining=0;closeSheet()};
ZA.joinok=async()=>{let j;try{j=localStorage.getItem('cercle.join')}catch(e){}if(!j)return;const [id,k]=j.split('.');closeSheet();
 try{await chatDoc(id).update({members:firebase.firestore.FieldValue.arrayUnion(FR.user.uid),['names.'+FR.user.uid]:S.me.name,jk:k});localStorage.removeItem('cercle.join');toast('✅ Tu as rejoint le groupe');
  let n=0;const w=setInterval(()=>{n++;if(FR.chats[id]){clearInterval(w);try{EXT.act.ropen({dataset:{id}})}catch(e){}}else if(n>20)clearInterval(w)},500)}
 catch(e){toast('Lien invalide ou révoqué');try{localStorage.removeItem('cercle.join')}catch(x){}}joining=0};
setInterval(()=>{try{tryJoin()}catch(e){}},2500);

/* ===== 2. Annonces de l'administrateur ===== */
ZA.ann34=()=>{const c=need(1);if(!c)return;closeSheet();setTimeout(()=>sheet(`<h3>📢 Annonce du groupe</h3><p class="note">Elle s’affiche en haut du groupe. Chaque membre peut cliquer « J’ai lu ».</p><textarea id="annt" rows="3" maxlength="300" style="width:100%;box-sizing:border-box" placeholder="Ex : Réunion samedi 16h chez Kofi">${E((c.ann||{}).t||'')}</textarea><button class="cta" data-act="Z" data-k="annok" style="width:100%;margin-top:8px">Publier</button>${c.ann?'<button class="ghost" data-act="Z" data-k="annrm" style="width:100%;margin-top:6px">Retirer l’annonce</button>':''}`),40)};
ZA.annok=async()=>{const t=(($q('#annt')||{}).value||'').trim();if(!t)return;try{await chatDoc(openRC).update({ann:{t:t.slice(0,300),by:S.me.name,ts:now()}});closeSheet();toast('📢 Annonce publiée')}catch(e){toast('Impossible')}};
ZA.annrm=async()=>{try{await chatDoc(openRC).update({ann:firebase.firestore.FieldValue.delete()});closeSheet()}catch(e){toast('Impossible')}};
ZA.annread=async()=>{const c=cc();if(!c||!c.ann)return;T34().annr[openRC]=c.ann.ts;save();try{await sil(openRC,{type:'annread',ref:String(c.ann.ts)})}catch(e){}paintAnn()};
function paintAnn(){const box=$q('#rmsgs');let bar=$q('.ann34');const c=inRC()&&cc();if(!box||!c||!c.ann){bar&&bar.remove();return}
 const a=c.ann,read=T34().annr[openRC]===a.ts||a.by===S.me.name;
 const rd=new Set((FR.msgs[openRC]||[]).filter(m=>m.type==='annread'&&m.ref===String(a.ts)).map(m=>m.from));rd.add(c.admin||(c.members||[])[0]);
 const sig=a.ts+'|'+read+'|'+rd.size;if(bar&&bar.dataset.s===sig)return;
 if(!bar){bar=document.createElement('div');bar.className='ann34';box.parentNode.insertBefore(bar,box)}bar.dataset.s=sig;
 bar.innerHTML=`<span class="pi">📢</span><span class="pt">${E(a.t)}<small>${E(a.by||'')} · lu par ${rd.size}/${(c.members||[]).length}</small></span>${read?'':'<button class="rd" data-act="Z" data-k="annread">J’ai lu</button>'}`}
setInterval(()=>{try{paintAnn();askRules()}catch(e){}},900);

/* ===== 3. Règlement ===== */
ZA.rul34=()=>{const c=need(0);if(!c)return;closeSheet();const adm=isAdm(c);
 setTimeout(()=>sheet(`<h3>📜 Règlement du groupe</h3>${adm?`<textarea id="rult" rows="6" maxlength="800" style="width:100%;box-sizing:border-box" placeholder="Ex : 1. Respect de tous. 2. Pas de publicité. 3. Pas d’insultes.">${E(c.rules||'')}</textarea><button class="cta" data-act="Z" data-k="rulok" style="width:100%;margin-top:8px">Enregistrer</button><p class="note">Les nouveaux membres devront l’accepter.</p>`:`<p style="white-space:pre-wrap">${E(c.rules||'Aucun règlement défini.')}</p>`}`),40)};
ZA.rulok=async()=>{const t=(($q('#rult')||{}).value||'').trim();try{await chatDoc(openRC).update(t?{rules:t.slice(0,800)}:{rules:firebase.firestore.FieldValue.delete()});closeSheet();toast('📜 Règlement enregistré')}catch(e){toast('Impossible')}};
const hash=s=>{let h=0;for(const ch of String(s))h=(h*31+ch.charCodeAt(0))|0;return String(h)};
function askRules(){const c=inRC()&&cc();if(!c||!c.rules||$q('#sheet.on'))return;const k=openRC+'|'+hash(c.rules),T=T34();if(T.acc[k]||isAdm(c))return;
 sheet(`<h3>📜 Règlement du groupe</h3><p style="white-space:pre-wrap">${E(c.rules)}</p><button class="cta" data-act="Z" data-k="rulacc" style="width:100%">J’ai lu et j’accepte</button><button class="ghost" data-act="Z" data-k="rulno" style="width:100%;margin-top:6px">Quitter la discussion</button>`)}
ZA.rulacc=async()=>{const c=cc();if(!c)return;T34().acc[openRC+'|'+hash(c.rules)]=1;save();closeSheet();try{await sil(openRC,{type:'accept',ref:hash(c.rules).replace('-','n')})}catch(e){}};
ZA.rulno=()=>{closeSheet();try{view.ov=null;renderOv()}catch(e){}};

/* ===== 4. Élection d'un rôle ===== */
ZA.el34=()=>{const c=need(1);if(!c)return;closeSheet();setTimeout(()=>sheet(`<h3>🗳️ Élire un rôle</h3><p class="note">Le groupe vote, puis tu clôtures pour nommer le gagnant.</p><div class="sgrp" style="max-height:40vh;overflow:auto">${TIT.map((t,i)=>`<button class="srow" data-act="Z" data-k="elgo" data-i="${i}"><i style="background:#7c5cff">${t[0]}</i><span><b>${t[1]}</b></span></button>`).join('')}</div>${(FR.msgs[openRC]||[]).some(m=>m.type==='poll'&&m.elec)?'<button class="ghost" data-act="Z" data-k="elend" style="width:100%;margin-top:8px">Clôturer une élection en cours</button>':''}`),40)};
ZA.elgo=async a=>{const c=cc(),t=TIT[+a.dataset.i];if(!c||!t)return;closeSheet();const us=(c.members||[]).slice(0,10);
 try{await frSend(openRC,{type:'poll',q:'🗳️ Élection : '+t[0]+' '+t[1]+' ?',o:us.map(u=>nm(c,u)),elec:{t:t[1],e:t[0],u:us}});toast('🗳️ Élection lancée')}catch(e){toast('Impossible')}};
function tally(m){const last={};(FR.msgs[openRC]||[]).filter(x=>x.type==='vote'&&x.poll===m.id).forEach(x=>{last[x.from]=x.i});const cnt={};Object.values(last).forEach(i=>cnt[i]=(cnt[i]||0)+1);return cnt}
ZA.elend=()=>{closeSheet();const l=(FR.msgs[openRC]||[]).filter(m=>m.type==='poll'&&m.elec).slice(-4).reverse();if(!l.length)return toast('Aucune élection');
 setTimeout(()=>sheet(`<h3>Clôturer une élection</h3><div class="sgrp">${l.map(m=>{const c=tally(m),tot=Object.values(c).reduce((a,b)=>a+b,0);return `<button class="srow" data-act="Z" data-k="elfin" data-id="${E(m.id)}"><i style="background:#e5484d">🏁</i><span><b>${E(m.q)}</b><small>${tot} vote${tot>1?'s':''}</small></span></button>`}).join('')}</div>`),40)};
ZA.elfin=async a=>{const c=cc(),m=(FR.msgs[openRC]||[]).find(x=>x.id===a.dataset.id);if(!c||!m||!m.elec||!Array.isArray(m.elec.u))return;const cnt=tally(m);let best=-1,bi=-1;Object.keys(cnt).forEach(i=>{if(cnt[i]>best){best=cnt[i];bi=+i}});
 if(bi<0)return toast('Personne n’a voté');const u=m.elec.u[bi];closeSheet();
 try{await chatDoc(openRC).update({['roles.'+u]:{t:String(m.elec.t).slice(0,24),e:String(m.elec.e).slice(0,4)}});await frSend(openRC,{type:'text',t:'🏆 '+nm(c,u)+' est élu(e) '+m.elec.e+' '+m.elec.t+' ('+best+' vote'+(best>1?'s':'')+') !'});toast('🏆 Rôle attribué')}catch(e){toast('Impossible')}};

/* ===== 5. Classement du mois ===== */
ZA.rk34=()=>{const c=need(0);if(!c)return;closeSheet();const d0=new Date();d0.setDate(1);d0.setHours(0,0,0,0);const ms=(FR.msgs[openRC]||[]).filter(m=>m.ts>=d0.getTime());
 const msgOf={};(FR.msgs[openRC]||[]).forEach(m=>msgOf[m.id]=m);const act={},fun={},love={};
 ms.forEach(m=>{if(['text','img','voice','video','file'].includes(m.type))act[m.from]=(act[m.from]||0)+1;if(m.type==='react'){const t=msgOf[m.ref];if(t&&t.from!==m.from){if(m.e==='😂')fun[t.from]=(fun[t.from]||0)+1;if(m.e==='❤️')love[t.from]=(love[t.from]||0)+1}}});
 const top=(o,u)=>{const l=Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,3);return l.length?l.map((x,i)=>`<div class="rk34"><span>${['🥇','🥈','🥉'][i]}</span><b>${E(nm(c,x[0]))}</b><em>${x[1]} ${u}</em></div>`).join(''):'<p class="note">Pas encore de données.</p>'};
 setTimeout(()=>sheet(`<h3>🏆 Classement du mois</h3><h4>💬 Les plus actifs</h4>${top(act,'messages')}<h4>😂 Les plus drôles</h4>${top(fun,'😂 reçus')}<h4>❤️ Les plus aimés</h4>${top(love,'❤️ reçus')}<p class="note">Calculé sur les derniers messages chargés du groupe (jusqu’à 150).</p>`),40)};

/* ===== 6. Anniversaires ===== */
const md=d=>String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
ZA.bd34=()=>{closeSheet();setTimeout(()=>{const T=T34(),cur=(T.bd||'').split('-'),mo=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
 const l=Object.entries(T.bdc).map(([u,x])=>({u,n:x.n,bd:x.bd})).filter(x=>x.bd).sort((a,b)=>nextIn(a.bd)-nextIn(b.bd)).slice(0,8);
 sheet(`<h3>🎂 Anniversaires</h3><p class="note">Ta date, si tu veux la partager avec tes amis :</p><div class="row2"><select id="bdd">${Array.from({length:31},(_,i)=>`<option ${+cur[1]===i+1?'selected':''}>${i+1}</option>`).join('')}</select><select id="bdm">${mo.map((m,i)=>`<option value="${i+1}" ${+cur[0]===i+1?'selected':''}>${m}</option>`).join('')}</select></div><div class="row2"><button class="cta" data-act="Z" data-k="bdsave">Partager ma date</button>${T.bd?'<button class="ghost" data-act="Z" data-k="bdrm">Ne plus partager</button>':''}</div>
 <h4>À venir</h4>${l.length?l.map(x=>{const dn=nextIn(x.bd);return `<div class="rk34"><span>🎂</span><b>${E(x.n)}</b><em>${dn===0?'Aujourd’hui !':'dans '+dn+' j'}</em>${dn===0?`<button class="ghost" data-act="Z" data-k="bdwish" data-u="${E(x.u)}" data-n="${E(x.n)}">Souhaiter</button>`:''}</div>`}).join(''):'<p class="note">Aucune date partagée par tes amis pour le moment.</p>'}`)},40)};
const nextIn=bd=>{const [m,d]=bd.split('-').map(Number),t=new Date();t.setHours(0,0,0,0);let n=new Date(t.getFullYear(),m-1,d);if(n<t)n=new Date(t.getFullYear()+1,m-1,d);return Math.round((n-t)/864e5)};
ZA.bdsave=async()=>{const d=+($q('#bdd')||{}).value,m=+($q('#bdm')||{}).value;if(!d||!m)return;const v=String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0');T34().bd=v;save();if(on_())try{await FR.db.collection('users').doc(FR.user.uid).set({bd:v},{merge:true})}catch(e){}closeSheet();toast('🎂 Date partagée')};
ZA.bdrm=async()=>{T34().bd='';save();if(on_())try{await FR.db.collection('users').doc(FR.user.uid).set({bd:firebase.firestore.FieldValue.delete()},{merge:true})}catch(e){}closeSheet();toast('Date retirée')};
ZA.bdwish=a=>{closeSheet();try{EXT.act.frstart({dataset:{u:a.dataset.u,n:a.dataset.n}});setTimeout(()=>{const i=$q('#rinp');if(i){i.value='🎂 Joyeux anniversaire '+a.dataset.n+' ! 🎉🥳';i.dispatchEvent(new Event('input',{bubbles:true}))}},900)}catch(e){}};
async function checkBd(){if(!on_())return;const T=T34(),day=md(new Date())+new Date().getFullYear();if(T.bdday===day)return;T.bdday=day;
 const us=new Set();Object.values(FR.chats||{}).forEach(c=>(c.members||[]).forEach(u=>{if(u!==FR.user.uid)us.add(u)}));const l=[...us].slice(0,40);
 for(const u of l){try{const d=await FR.db.collection('users').doc(u).get();if(d.exists&&d.data().bd)T.bdc[u]={n:d.data().name||'Ami',bd:d.data().bd};else delete T.bdc[u]}catch(e){}}
 save();const today=Object.values(T.bdc).filter(x=>x.bd===md(new Date()));if(today.length)toast('🎂 Aujourd’hui : '+today.map(x=>x.n).join(', '),6000)}
setTimeout(()=>{const w=setInterval(()=>{if(on_()&&Object.keys(FR.chats||{}).length){clearInterval(w);checkBd()}},2000)},3000);

/* ===== 7. Sous-groupes ===== */
ZA.sg34=()=>{const c=need(0);if(!c)return;closeSheet();const kids=Object.values(FR.chats).filter(x=>x.parent===openRC);
 setTimeout(()=>sheet(`<h3>🧑‍🤝‍🧑 Sous-groupes</h3>${kids.length?`<div class="sgrp">${kids.map(k=>`<button class="srow" data-act="Z" data-k="sgopen" data-id="${E(k.id)}"><i style="background:#18a77a">👥</i><span><b>${E(k.title||'Sous-groupe')}</b><small>${(k.members||[]).length} membres</small></span></button>`).join('')}</div>`:'<p class="note">Aucun sous-groupe. Crée-en un pour une partie du groupe (ex : « Organisation », « Les amis proches »).</p>'}<h4>Créer</h4><input id="sgt" maxlength="40" placeholder="Nom du sous-groupe" style="width:100%;box-sizing:border-box"><div class="sgrp" style="max-height:28vh;overflow:auto;margin-top:8px">${(c.members||[]).filter(u=>u!==FR.user.uid).map(u=>`<label class="srow"><input type="checkbox" class="sgm" value="${E(u)}"><span><b>${E(nm(c,u))}</b></span></label>`).join('')}</div><button class="cta" data-act="Z" data-k="sgnew" style="width:100%;margin-top:8px">Créer le sous-groupe</button>`),40)};
ZA.sgopen=a=>{closeSheet();try{EXT.act.ropen({dataset:{id:a.dataset.id}})}catch(e){}};
ZA.sgnew=async()=>{const c=cc(),t=(($q('#sgt')||{}).value||'').trim(),sel=$a('.sgm').filter(x=>x.checked).map(x=>x.value);if(!c||!t||!sel.length)return toast('Un nom et au moins un membre');
 try{const names={[FR.user.uid]:S.me.name};sel.forEach(u=>names[u]=nm(c,u));const ref=FR.db.collection('chats').doc();await ref.set({members:[FR.user.uid,...sel],names,group:true,title:t,parent:openRC,lastTs:now(),lastFrom:'',lastText:'Sous-groupe créé'});closeSheet();toast('✅ Sous-groupe créé')}catch(e){toast('Création impossible')}};

const st=document.createElement('style');st.id='css34';st.textContent=`
.ann34{display:flex;align-items:center;gap:8px;padding:9px 14px;background:linear-gradient(90deg,#e5484d33,#f2a20c26);border-bottom:1px solid #8883}
.ann34 .pt{flex:1;font-size:13px}.ann34 small{display:block;opacity:.7;font-size:11px}
.ann34 .rd{border:0;border-radius:999px;background:var(--acc,#4b2bd6);color:#fff;padding:7px 12px;font-weight:700;font-size:12px}
.rk34{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #8882}.rk34 b{flex:1}.rk34 em{opacity:.7;font-style:normal;font-size:12px}.rk34 span{font-size:22px}
#sheet h4{margin:12px 0 4px;font-size:13px;opacity:.85}
#sheet .hubg{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
#sheet select{padding:10px;border-radius:12px;border:0;background:#8883;color:inherit;flex:1}
`;document.head.appendChild(st);
})();

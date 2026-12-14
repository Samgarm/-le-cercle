/* life30 — visionneuse plein écran (photos + vidéos), coches de lecture colorées, présence, options ⋮ entre amis, menu au toucher + réactions, notifications des personnages, code QR, mises à jour automatiques */
(function(){
const $q=(s,r)=>(r||document).querySelector(s),$a=(s,r)=>[...(r||document).querySelectorAll(s)];
const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const now=()=>Date.now();
const on_=()=>typeof FR!=='undefined'&&FR.user;
const inRC=()=>typeof openRC!=='undefined'&&openRC&&!(typeof openChat!=='undefined'&&openChat);
const inAI=()=>typeof openChat!=='undefined'&&!!openChat;
const VER=34;

/* ---------- 1. mises à jour automatiques ---------- */
try{let had=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!sessionStorage.getItem('rl30')){sessionStorage.setItem('rl30','1');location.reload()}had=true})}catch(e){}

/* ---------- 2. visionneuse plein écran ---------- */
let VW=null;
function closeV(){if(VW){VW.remove();VW=null}document.body.classList.remove('pvopen')}
function openV(list,i){closeV();const d=document.createElement('div');d.className='pv30';VW=d;document.body.classList.add('pvopen');let idx=i,z=1,x=0,y=0,sx=0,sy=0,d0=0,z0=1,last=0;
 d.innerHTML='<div class="pt"><button data-v="x" aria-label="Fermer">✕</button><span></span><button data-v="dl" aria-label="Enregistrer">⬇</button></div><div class="st"></div><button class="nv l" data-v="p">‹</button><button class="nv r" data-v="n">›</button>';
 document.body.appendChild(d);const st=$q('.st',d);
 const apply=()=>{const m=$q('img',st);if(m)m.style.transform=`translate(${x}px,${y}px) scale(${z})`};
 const show=()=>{z=1;x=y=0;const it=list[idx];st.innerHTML=it.v?`<video src="${E(it.s)}" controls autoplay playsinline></video>`:`<img src="${E(it.s)}" alt="">`;$q('.pt span',d).textContent=list.length>1?(idx+1)+' / '+list.length:'';$a('.nv',d).forEach(b=>b.style.display=list.length>1?'':'none');
  const m=$q('img',st);if(m)m.onerror=()=>{st.innerHTML='<p class="er">Média indisponible</p>'}};
 d.addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(!b)return;const k=b.dataset.v;if(k==='x')closeV();else if(k==='p'){idx=(idx+list.length-1)%list.length;show()}else if(k==='n'){idx=(idx+1)%list.length;show()}else if(k==='dl'){const a=document.createElement('a');a.href=list[idx].s;a.download=list[idx].v?'video-cercle.mp4':'photo-cercle.jpg';document.body.appendChild(a);a.click();a.remove()}});
 st.addEventListener('touchstart',e=>{if(e.touches.length===2){d0=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);z0=z}else{sx=e.touches[0].clientX;sy=e.touches[0].clientY;const n=now();if(n-last<300&&$q('img',st)){z=z>1?1:2.4;x=y=0;apply()}last=n}},{passive:true});
 st.addEventListener('touchmove',e=>{if(!$q('img',st))return;if(e.touches.length===2&&d0){z=Math.max(1,Math.min(5,z0*Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY)/d0));apply()}else if(z>1){x+=e.touches[0].clientX-sx;y+=e.touches[0].clientY-sy;sx=e.touches[0].clientX;sy=e.touches[0].clientY;apply()}},{passive:true});
 st.addEventListener('touchend',e=>{d0=0;if(z===1&&e.changedTouches[0]&&$q('img',st)){const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.abs(dy)>110&&Math.abs(dy)>Math.abs(dx))closeV();else if(Math.abs(dx)>70&&list.length>1){idx=(idx+(dx<0?1:list.length-1))%list.length;show()}}});
 show()}
document.addEventListener('click',e=>{const t=e.target;if(!t.closest)return;const box=t.closest('#msgs,#rmsgs');if(!box)return;
 const im=t.closest('img.mimg'),vd=t.closest('video');if(!im&&!vd)return;e.preventDefault();e.stopPropagation();
 const items=$a('img.mimg,video',box).map(n=>({s:n.currentSrc||n.src||(n.querySelector('source')||{}).src,v:n.tagName==='VIDEO',n})).filter(o=>o.s);
 const k=items.findIndex(o=>o.n===(im||vd));if(k>=0)openV(items,k)},true);

/* ---------- 3. présence + coches de lecture ---------- */
const pres={};
async function beat(){if(!on_()||document.hidden)return;try{await FR.db.collection('users').doc(FR.user.uid).set({seen:now()},{merge:true})}catch(e){}}
setInterval(beat,45000);setTimeout(beat,4000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)beat()});
async function pollPres(){if(!on_())return;const ids=new Set();if(inRC()){const c=FR.chats[openRC];c&&(c.members||[]).forEach(u=>u!==FR.user.uid&&ids.add(u))}
 for(const u of ids){try{const d=await FR.db.collection('users').doc(u).get();if(d.exists)pres[u]=d.data().seen||0}catch(e){}}
 if(inRC()){const c=FR.chats[openRC];if(c&&!c.group){const o=(c.members||[]).find(u=>u!==FR.user.uid),s=pres[o]||0,sm=$q('.chat .ch .ci small');if(sm&&s)sm.textContent=now()-s<80000?'● en ligne':'vu à '+new Date(s).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}}}
setInterval(pollPres,20000);setTimeout(pollPres,2500);
const tkState=m=>{try{const c=FR.chats[openRC];if(!c)return '';const others=(c.members||[]).filter(u=>u!==FR.user.uid);const reads=c.reads||{};
 const rd=S.set.rread!==0&&others.some(u=>(reads[u]||0)>=m.ts);if(rd)return '<span class="tk seen" title="Lu">✓✓</span>';
 const dl=others.some(u=>(pres[u]||0)>=m.ts);return dl?'<span class="tk dl" title="Reçu">✓✓</span>':'<span class="tk" title="Envoyé">✓</span>'}catch(e){return ''}};
let _rb=rbub;rbub=function(m){let h=_rb(m);if(h&&m.id&&String(m.id)!=='undefined')h=h.replace('<div class="b','<div data-mid="'+E(m.id)+'" class="b');if(h&&on_()&&m.from===FR.user.uid){h=h.replace(/<span class="tk[^"]*"[^>]*>[^<]*<\/span>/g,'');h=h.replace(/(<span class="tm">[^<]*)(<\/span>)/,'$1 '+tkState(m)+'$2')}
 const rx=((FR.msgs[openRC]||[]).filter(x=>x.type==='react'&&x.ref===m.id));if(rx.length&&h){const agg={};const last={};rx.forEach(r=>{last[r.from]=r.e});Object.values(last).forEach(e=>agg[e]=(agg[e]||0)+1);h=h.replace(/<\/div>\s*$/,`<div class="rx">${Object.keys(agg).map(e=>`<span>${e}${agg[e]>1?' '+agg[e]:''}</span>`).join('')}</div></div>`)}
 return h};
const _rb2=rbub;rbub=function(m){if(m.type==='react')return '';return _rb2(m)};

/* ---------- 4. menu au toucher d'un message + réactions + traduction ---------- */
function clean(b){const c=b.cloneNode(true);$a('.tm,.who,.spd,.tk,.rx,button,small',c).forEach(x=>x.remove());return c.textContent.trim()}
function msgIdOf(b){return b.dataset.mid||b.dataset.m||null}
document.addEventListener('click',e=>{const t=e.target;if(!t.closest)return;const b=t.closest('#msgs .b,#rmsgs .b');if(!b)return;if(t.closest('button,a,audio,video,img,input,textarea,.cbt,.pl,.ev,.lc,.ccard,.fut'))return;
 const txt=clean(b);if(!txt)return;e.stopPropagation();openMenu(b,txt)},false);
const REACTS=['👍','❤️','😂','😮','😢','🙏'];
function openMenu(b,txt){window.__bm={txt,id:msgIdOf(b),idx:$a('#msgs .b,#rmsgs .b').indexOf(b)};
 sheet(`<div class="rxr">${REACTS.map(r=>`<button data-act="Z" data-k="react" data-e="${r}">${r}</button>`).join('')}</div><p class="qt">${E(txt.slice(0,140))}</p>
 <div class="sgrp"><button class="srow" data-act="Z" data-k="mrep30"><i style="background:#7c5cff">↩️</i><span><b>Répondre</b></span></button><button class="srow" data-act="Z" data-k="mtr30"><i style="background:#2f80ed">🌍</i><span><b>Traduire</b></span></button><button class="srow" data-act="Z" data-k="mcp30"><i style="background:#5b6cff">📋</i><span><b>Copier</b></span></button><button class="srow" data-act="Z" data-k="mrem30"><i style="background:#e5484d">⏰</i><span><b>Rappel</b></span></button></div>`)}
ZA.react=async a=>{const em=a.dataset.e,bm=window.__bm||{};closeSheet();
 if(inRC()){const target={id:bm.id};if(!target.id)return;
  try{await FR.db.collection('chats').doc(openRC).collection('m').add({type:'react',ref:target.id,e:em,from:FR.user.uid,ts:now(),fname:S.me.name})}catch(e){toast('Réaction impossible')}}
 else if(inAI()){const m=(S.chats[openChat]||[]).find(x=>String(x.id)===String(bm.id));if(m){m.react=em;save();refreshChat(true)}}};
ZA.mrep30=()=>{closeSheet();const i=$q('#rinp')||$q('#inp');if(i){const t=window.__bm.txt;i.value='↩︎ « '+t.slice(0,60)+(t.length>60?'…':'')+' » ';i.dispatchEvent(new Event('input',{bubbles:true}));i.focus()}};
ZA.mcp30=()=>{try{navigator.clipboard.writeText(window.__bm.txt)}catch(e){}closeSheet();toast('Copié')};
ZA.mrem30=()=>{closeSheet();setTimeout(()=>{try{ZA.rem30()}catch(e){}},40)};
ZA.mtr30=()=>{const t=window.__bm.txt;sheet(`<h3>🌍 Traduire en…</h3><div class="row2">${['Français','English','Español','Português','Deutsch','العربية'].map(l=>`<button class="ghost" data-act="Z" data-k="mtrgo30" data-l="${l}">${l}</button>`).join('')}</div>`)};
ZA.mtrgo30=async a=>{const l=a.dataset.l,t=(window.__bm||{}).txt||'',tag=Math.random().toString(36).slice(2,7);sheet('<h3>🌍 Traduction…</h3><p class="qt">'+E(t.slice(0,140))+'</p>');
 try{const r=await aiCall([{role:'system',content:'Tu es un traducteur. Réponds uniquement par la traduction du texte demandé, sans commentaire.'},{role:'user',content:'['+tag+'] Traduis en '+l+' ce texte précis :\n«'+t+'»'}],{max:260,temp:.2});
  const out=String(typeof r==='string'?r:(r&&(r.text||r.t||r.content))||'').trim();sheet(`<h3>🌍 ${l}</h3><p class="qt">${E(t.slice(0,140))}</p><div class="rcp">${E(out).replace(/\n/g,'<br>')}</div><button class="ghost" data-act="closesheet" style="width:100%">Fermer</button>`)}catch(e){sheet('<h3>🌍 Traduction</h3><p class="note">Service indisponible pour le moment. Réessaie dans un instant.</p><button class="ghost" data-act="closesheet">Fermer</button>')}};
/* rappel depuis un message : utilise le formulaire de life28 via le menu ✨ */
ZA.rem30=()=>{const f=ZA.tv;f({dataset:{v:'rem'}});setTimeout(()=>{const i=$q('#rt');if(i)i.value=(window.__bm.txt||'').slice(0,100)},150)};
/* réaction sur une discussion avec personnage : affichage */
const _bub=bub;bub=function(m){let h=_bub(m);if(m&&m.react&&h)h=h.replace(/<\/div>\s*$/,`<div class="rx"><span>${m.react}</span></div></div>`);return h};

/* ---------- 5. options ⋮ dans les discussions entre amis ---------- */
setInterval(()=>{if(!inRC())return;const ch=$q('.chat .ch');if(ch&&!$q('.rmenu30',ch)){const b=document.createElement('button');b.type='button';b.className='rmenu30';b.textContent='⋮';b.setAttribute('aria-label','Options');b.dataset.act='Z';b.dataset.k='ropts';ch.appendChild(b)}},700);
ZA.ropts=()=>{const c=on_()&&FR.chats[openRC];const R=(ic,t,v,col)=>`<button class="srow" data-act="Z" data-k="ropt" data-v="${v}"><i style="background:${col}">${ic}</i><span><b>${t}</b></span><em>›</em></button>`;
 sheet(`<h3>${E(c?frTitle(c):'Discussion')}</h3><div class="sgrp">${R('🔎','Rechercher dans la discussion','find','#2f80ed')}${R('😊','Stickers et emojis','sticker','#f2a20c')}${R('💨','Messages éphémères','eph','#e5484d')}${R('🖼️','Photos de la discussion','alb','#e8467c')}${R('🧠','Résumé','sum','#7c5cff')}${R('🕒','Programmer un message','sch','#5b6cff')}${R('🔒','Verrouiller la discussion','lock','#18a77a')}${R('🎨','Fond d’écran','wall','#7c5cff')}</div>`)};
ZA.ropt=a=>{const v=a.dataset.v;closeSheet();setTimeout(()=>{if(v==='sticker'){const e=$q('.emb');e&&e.click();return}if(v==='wall'){view.ov={t:'look'};return renderOv()}ZA.tv({dataset:{v}})},40)};

/* ---------- 6. notifications des personnages (et de tous) ---------- */
async function lnotif(t,b){try{if(!('Notification' in window)||Notification.permission!=='granted')return;const r=await navigator.serviceWorker.ready;r.showNotification(t,{body:b,icon:'icon-192.png',badge:'icon-192.png',tag:'cercle-'+t})}catch(e){}}
const _add=addMsg;addMsg=function(id,m){const r=_add.apply(this,arguments);try{if(m&&m.f==='them'&&m.type==='text'&&m.t&&!m.sys&&S.tut&&(document.hidden||openChat!==id||view.ov&&view.ov.t!=='chat')){const nm=getDef(m.by||id).name;if(document.hidden)lnotif(nm,m.t.slice(0,120));else if(openChat!==id&&S.set.notif!==false)toast('💬 '+nm+' : '+m.t.slice(0,60))}}catch(e){}return r};

/* ---------- 7. Code QR ---------- */
/* encodeur QR (octets, correction M, versions 1 à 10) */
function qr(text){const bytes=[...new TextEncoder().encode(text)];const ECC=[10,16,26,18,24,16,18,22,22,26],NB=[1,1,1,2,2,4,4,4,5,5];
 const raw=v=>{let r=(16*v+128)*v+64;if(v>=2){const n=Math.floor(v/7)+2;r-=(25*n-10)*n-55;if(v>=7)r-=36}return r};
 let ver=0,dc=0;for(let v=1;v<=10;v++){const rc=Math.floor(raw(v)/8),d=rc-ECC[v-1]*NB[v-1];const cc=v<10?8:16;if(4+cc+bytes.length*8<=d*8){ver=v;dc=d;break}}
 if(!ver)throw new Error('trop long');
 const bits=[];const put=(val,n)=>{for(let i=n-1;i>=0;i--)bits.push((val>>>i)&1)};put(4,4);put(bytes.length,ver<10?8:16);bytes.forEach(b=>put(b,8));put(0,Math.min(4,dc*8-bits.length));while(bits.length%8)bits.push(0);for(let p=0xEC;bits.length<dc*8;p^=0xEC^0x11)put(p,8);
 const data=[];for(let i=0;i<bits.length;i+=8){let b=0;for(let j=0;j<8;j++)b=b<<1|bits[i+j];data.push(b)}
 /* Reed-Solomon */
 const mul=(x,y)=>{let z=0;for(let i=7;i>=0;i--){z=(z<<1)^((z>>>7)*0x11D);z^=((y>>>i)&1)*x}return z&255};
 const gen=n=>{let r=[1];let root=1;for(let i=0;i<n;i++){const nr=new Array(r.length+1).fill(0);for(let j=0;j<r.length;j++){nr[j]^=mul(r[j],root);nr[j+1]^=r[j]}r=nr;root=mul(root,2)}return r};
 const rs=(d,n)=>{const g=gen(n).reverse(),res=new Array(n).fill(0);d.forEach(b=>{const f=b^res.shift();res.push(0);for(let i=0;i<n;i++)res[i]^=mul(g[i+1]!==undefined?g[i+1]:0,f)});return res};
 const nb=NB[ver-1],eb=ECC[ver-1],rc=Math.floor(raw(ver)/8),ns=nb-rc%nb,sl=Math.floor(rc/nb);const blocks=[];let k=0;
 for(let i=0;i<nb;i++){const dl=sl-eb+(i<ns?0:1);const d=data.slice(k,k+dl);k+=dl;const e=rs(d,eb);if(i<ns)d.push(0);blocks.push({d,e,dl})}
 const out=[];for(let i=0;i<=sl-eb;i++)blocks.forEach((b,j)=>{if(i!==sl-eb||j>=ns)out.push(b.d[i])});for(let i=0;i<eb;i++)blocks.forEach(b=>out.push(b.e[i]));
 /* matrice */
 const size=ver*4+17,M=[...Array(size)].map(()=>new Array(size).fill(0)),F=[...Array(size)].map(()=>new Array(size).fill(false));
 const set=(x,y,v)=>{M[y][x]=v?1:0;F[y][x]=true};
 for(let i=0;i<size;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
 const finder=(cx,cy)=>{for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const d=Math.max(Math.abs(dx),Math.abs(dy)),x=cx+dx,y=cy+dy;if(x>=0&&x<size&&y>=0&&y<size)set(x,y,d!==2&&d!==4)}};finder(3,3);finder(size-4,3);finder(3,size-4);
 const al=[];if(ver>1){const n=Math.floor(ver/7)+2,st=ver===32?26:Math.ceil((ver*4+4)/(n*2-2))*2;al.push(6);for(let p=size-7;al.length<n;p-=st)al.splice(1,0,p)}
 for(let i=0;i<al.length;i++)for(let j=0;j<al.length;j++){if((i===0&&j===0)||(i===0&&j===al.length-1)||(i===al.length-1&&j===0))continue;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)set(al[i]+dx,al[j]+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1)}
 const fmt=mask=>{const d=0<<3|mask;let r=d;for(let i=0;i<10;i++)r=(r<<1)^((r>>>9)*0x537);const b=((d<<10)|r)^0x5412;const g=i=>((b>>>i)&1)!==0;
  for(let i=0;i<=5;i++)set(8,i,g(i));set(8,7,g(6));set(8,8,g(7));set(7,8,g(8));for(let i=9;i<15;i++)set(14-i,8,g(i));
  for(let i=0;i<8;i++)set(size-1-i,8,g(i));for(let i=8;i<15;i++)set(8,size-15+i,g(i));set(8,size-8,true)};
 fmt(0);
 if(ver>=7){let r=ver;for(let i=0;i<12;i++)r=(r<<1)^((r>>>11)*0x1F25);const b=ver<<12|r;for(let i=0;i<18;i++){const bit=((b>>>i)&1)!==0,a=size-11+i%3,c=Math.floor(i/3);set(a,c,bit);set(c,a,bit)}}
 /* données */
 let i=0;for(let right=size-1;right>=1;right-=2){if(right===6)right=5;for(let vert=0;vert<size;vert++)for(let j=0;j<2;j++){const x=right-j,up=((right+1)&2)===0,y=up?size-1-vert:vert;if(!F[y][x]&&i<out.length*8){M[y][x]=(out[i>>>3]>>>(7-(i&7)))&1;i++}}}
 /* masque 2 puis format correspondant */
 const mk=2;for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(!F[y][x]&&x%3===0)M[y][x]^=1;fmt(mk);
 return M}
function qrSvg(text,px){const M=qr(text),n=M.length,q=4;let p='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(M[y][x])p+=`M${x+q},${y+q}h1v1h-1z`;return `<svg viewBox="0 0 ${n+q*2} ${n+q*2}" width="${px||240}" height="${px||240}" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="#fff"/><path d="${p}" fill="#1b1340"/></svg>`}
window.__qr30=qrSvg;
const base=()=>location.origin+location.pathname.replace(/[^/]*$/,'');
ZA.myqr=()=>{if(!(S.me.fr&&S.me.phone))return sheet('<h3>Mon code QR</h3><p class="note">Crée d’abord ton compte Le Cercle (Paramètres → Compte). Ton code contiendra ton numéro, pour que tes amis te trouvent en le scannant.</p><button class="cta" data-act="Z" data-k="st" data-v="compte" style="width:100%">Créer mon compte</button>');
 const url=base()+'?ajout='+encodeURIComponent(S.me.phone)+'&n='+encodeURIComponent(S.me.name||'');
 sheet(`<h3>Mon code QR</h3><div class="qrbox">${qrSvg(url,250)}</div><p class="note" style="text-align:center"><b>${E(S.me.name)}</b><br>Fais-le scanner : ton ami arrive directement dans une discussion avec toi.</p><div class="row2"><button class="cta" data-act="Z" data-k="qrsh">Partager le lien</button><button class="ghost" data-act="Z" data-k="qrscan">Scanner</button></div>`);window.__qrurl=url};
ZA.qrsh=()=>{const t='Retrouve-moi sur Le Cercle : '+window.__qrurl;if(navigator.share)navigator.share({text:t}).catch(()=>{});else{try{navigator.clipboard.writeText(t);toast('Lien copié')}catch(e){toast('Impossible de partager')}}};
let scanStream=null,scanOn=0;
ZA.qrscan=async()=>{try{closeSheet()}catch(e){}if(!('BarcodeDetector' in window)||!navigator.mediaDevices){return sheet('<h3>Scanner un code</h3><p class="note">Ce téléphone ne permet pas de scanner dans l’application. Ouvre l’appareil photo du téléphone et vise le code : il ouvrira directement Le Cercle.</p><button class="ghost" data-act="closesheet" style="width:100%">Fermer</button>')}
 const d=document.createElement('div');d.className='scn30';d.innerHTML='<video playsinline muted></video><div class="fr"></div><p>Vise le code QR d’un ami</p><button>Annuler</button>';document.body.appendChild(d);const vd=$q('video',d);
 const stop=()=>{scanOn=0;if(scanStream)scanStream.getTracks().forEach(t=>t.stop());scanStream=null;d.remove()};$q('button',d).onclick=stop;
 try{scanStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});vd.srcObject=scanStream;await vd.play()}catch(e){stop();return toast('Autorise la caméra pour scanner')}
 const det=new BarcodeDetector({formats:['qr_code']});scanOn=1;const loop=async()=>{if(!scanOn)return;try{const r=await det.detect(vd);if(r&&r[0]){const v=r[0].rawValue;stop();return handleQr(v)}}catch(e){}setTimeout(loop,250)};loop()};
function parseQr(v){try{const u=new URL(v);const p=u.searchParams.get('ajout');if(p&&/^\d{6,18}$/.test(String(p).replace(/\D/g,'')))return{phone:String(p).replace(/\D/g,''),name:String(u.searchParams.get('n')||'').slice(0,40)}}catch(e){}return null}
async function handleQr(v){const q=parseQr(v);if(!q)return toast('Ce code n’est pas un code Le Cercle');return addByPhone(q.phone,q.name)}
async function addByPhone(phone,name){if(!on_()){try{localStorage.setItem('cercle.pend',JSON.stringify({phone,name}))}catch(e){}toast('Crée ou connecte ton compte pour ajouter '+(name||'cet ami'),5000);view.ov={t:'s_compte'};return renderOv()}
 try{const d=await FR.db.collection('phones').doc(phone).get();if(!d.exists)return toast('Cet ami n’a pas encore de compte');const u=d.data();if(u.uid===FR.user.uid)return toast('C’est ton propre code 🙂');const id=await frOpenWith(u.uid,u.name||name||'Ami');toast('✅ '+(u.name||name)+' ajouté(e)');EXT.act.ropen({dataset:{id}})}catch(e){toast('Impossible : '+(e.message||e))}}
/* ouverture par lien (?ajout=…) ou après connexion */
(function(){try{const u=new URL(location.href),p=u.searchParams.get('ajout');if(p){localStorage.setItem('cercle.pend',JSON.stringify({phone:String(p).replace(/\D/g,'').slice(0,18),name:String(u.searchParams.get('n')||'').slice(0,40)}));history.replaceState(null,'',u.pathname)}}catch(e){}})();
setInterval(()=>{try{if(!on_())return;const j=localStorage.getItem('cercle.pend');if(!j)return;localStorage.removeItem('cercle.pend');const q=JSON.parse(j);addByPhone(String(q.phone).replace(/\D/g,'').slice(0,18),String(q.name||'').slice(0,40))}catch(e){}},2500);
/* entrées : Paramètres (profil) et Contacts */
const _rm=renderMain;renderMain=function(){_rm();if(view.tab==='me'&&!$q('#qr30')){const p=$q('.sprof');if(p){const d=document.createElement('div');d.id='qr30';d.className='qrrow';d.innerHTML='<button data-act="Z" data-k="myqr">▦ Mon code QR</button><button data-act="Z" data-k="qrscan">📷 Scanner</button>';p.after(d)}}
 const v=$q('.pad.set em,#main .note');const n=$a('#main .note').pop();if(n&&!n.dataset.v30){n.dataset.v30=1;n.textContent='Le Cercle · version '+VER+' · Construit par Samuel'}};
setInterval(()=>{const c=$q('#ov .page .ci b');if(c&&/Sélectionner/.test(c.textContent)&&!$q('#qr30c')){const r=document.createElement('div');r.id='qr30c';r.className='qrrow';r.innerHTML='<button data-act="Z" data-k="myqr">▦ Mon code QR</button><button data-act="Z" data-k="qrscan">📷 Scanner</button>';const pad=$q('#ov .page .pad');pad&&pad.prepend(r)}},900);

const css=`
body.pvopen{overflow:hidden}
.pv30{position:fixed;inset:0;z-index:500;background:#000;display:flex;flex-direction:column}
.pv30 .pt{position:absolute;top:0;left:0;right:0;display:flex;justify-content:space-between;align-items:center;padding:calc(env(safe-area-inset-top,0px) + 10px) 12px 10px;z-index:3;background:linear-gradient(#000a,#0000);color:#fff}
.pv30 .pt button{border:0;background:#ffffff22;color:#fff;font-size:20px;width:42px;height:42px;border-radius:50%}
.pv30 .st{flex:1;display:flex;align-items:center;justify-content:center;overflow:hidden;touch-action:none}
.pv30 img{max-width:100%;max-height:100%;object-fit:contain;transition:transform .08s linear;will-change:transform}
.pv30 video{width:100%;max-height:100%;background:#000}
.pv30 .nv{position:absolute;top:50%;z-index:3;border:0;background:#ffffff22;color:#fff;font-size:28px;width:44px;height:60px;border-radius:12px}.pv30 .nv.l{left:6px}.pv30 .nv.r{right:6px}
.pv30 .er{color:#fff9}
.tk{font-weight:800;font-size:12px;letter-spacing:-1px;opacity:.85}.tk.dl{color:#e4dfff;opacity:1}.tk.seen{color:#ffd24a;opacity:1;text-shadow:0 0 6px #ffd24a66}
.rx{display:flex;gap:4px;margin-top:4px}.rx span{background:#ffffff26;border-radius:12px;padding:1px 7px;font-size:13px}body[data-mode=light] .chat .b.th .rx span{background:#4b2bd61f}
.rxr{display:flex;justify-content:space-around;margin:4px 0 10px}.rxr button{font-size:28px;background:#ffffff12;border:0;border-radius:50%;width:48px;height:48px;transition:transform .2s}.rxr button:active{transform:scale(1.3)}
body[data-mode=light] .rxr button{background:#efecff}
.rmenu30{border:0;background:transparent;color:inherit;font-size:22px;padding:6px 10px}
.qrbox{display:flex;justify-content:center;margin:8px 0}.qrbox svg{border-radius:18px;box-shadow:0 8px 24px #0004}
.qrrow{display:flex;gap:10px;margin:8px 0}.qrrow button{flex:1;border:0;border-radius:14px;padding:12px;background:#4b2bd61f;color:inherit;font-weight:700}
.scn30{position:fixed;inset:0;z-index:600;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff}
.scn30 video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.scn30 .fr{position:relative;width:240px;height:240px;border:3px solid #ffb020;border-radius:24px;box-shadow:0 0 0 100vmax #0009}
.scn30 p{position:absolute;bottom:130px;z-index:2}.scn30 button{position:absolute;bottom:60px;z-index:2;border:0;border-radius:24px;padding:12px 28px;background:#fff;color:#111;font-weight:700}
`;
const st=document.createElement('style');st.id='css30';st.textContent=css;document.head.appendChild(st);
})();

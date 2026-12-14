/* life32 — vocaux réparés (enregistrer / annuler / écouter), thèmes de l'application (couleur + ambiance),
   thèmes des discussions (bulles + fonds + photo perso), écran « Apparence » refait */
(function(){
const $q=(s,r)=>(r||document).querySelector(s),$a=(s,r)=>[...(r||document).querySelectorAll(s)];
const now=()=>Date.now();

/* ================= 1. VOCAUX ================= */
const VR={mr:null,s:null,ch:[],t0:0,cancel:false,to:0};
function vrReset(){clearTimeout(VR.to);try{VR.s&&VR.s.getTracks().forEach(t=>t.stop())}catch(e){}VR.mr=null;VR.s=null;VR.ch=[];VR.cancel=false;const b=document.getElementById('mic');b&&b.classList.remove('rec')}
function pickMime(){if(!window.MediaRecorder)return '';return ['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg;codecs=opus'].find(m=>{try{return MediaRecorder.isTypeSupported(m)}catch(e){return false}})||''}
toggleMic=async function(){
 const b=document.getElementById('mic');
 if(VR.mr&&VR.mr.state==='recording'){VR.cancel=false;try{VR.mr.stop()}catch(e){vrReset()}return}
 vrReset();
 if(!navigator.mediaDevices||!window.MediaRecorder)return toast('Enregistrement non disponible ici');
 let s;try{s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})}catch(e){return toast('Autorise le micro dans les réglages du navigateur')}
 let mr;const mt=pickMime();
 try{mr=mt?new MediaRecorder(s,{mimeType:mt,audioBitsPerSecond:32000}):new MediaRecorder(s)}catch(e){try{mr=new MediaRecorder(s)}catch(x){s.getTracks().forEach(t=>t.stop());return toast('Micro indisponible')}}
 VR.mr=mr;VR.s=s;VR.ch=[];VR.t0=now();VR.cancel=false;
 mr.ondataavailable=e=>{if(e.data&&e.data.size)VR.ch.push(e.data)};
 mr.onerror=()=>{vrReset();toast('Erreur d’enregistrement')};
 mr.onstop=async()=>{
  const cancel=VR.cancel,ch=VR.ch,t0=VR.t0,type=(mr.mimeType||mt||'audio/webm').split(';')[0];
  vrReset();
  if(cancel)return;
  const dur=Math.round((now()-t0)/1000);
  if(now()-t0<700||!ch.length)return toast('Trop court : maintiens un peu plus longtemps');
  const blob=new Blob(ch,{type});
  try{
   if(typeof openRC!=='undefined'&&openRC&&!(typeof openChat!=='undefined'&&openChat))frSendBlob(blob,dur);
   else if(typeof openChat!=='undefined'&&openChat){const mid='v'+now();await IDB.put(mid,blob);sendUser(openChat,'',{type:'voice',media:mid,dur})}
  }catch(e){toast('Envoi du vocal impossible')}
 };
 mr.start();
 if(b)b.classList.add('rec');
 toast('🎤 Enregistrement… touche le bouton pour envoyer',2200);
 VR.to=setTimeout(()=>{if(VR.mr===mr&&mr.state==='recording'){try{mr.stop()}catch(e){vrReset()}}},90000);
};
/* bouton 🗑 d'annulation */
document.addEventListener('click',e=>{const d=e.target.closest&&e.target.closest('.rdel');if(!d)return;e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
 if(VR.mr&&VR.mr.state==='recording'){VR.cancel=true;try{VR.mr.stop()}catch(x){vrReset()}}else vrReset();
 const c=$q('.comp');c&&c.classList.remove('recording');toast('🗑 Vocal annulé',1500)},true);
/* envoi aux amis : format normalisé + plus de marge */
frSendBlob=function(blob,dur){const r=new FileReader();r.onload=()=>{const d=String(r.result).replace(/^data:([^;,]+)[^,]*?;base64,/,'data:$1;base64,');if(d.length>850000)return toast('Vocal trop long (1 min 30 maximum)');frSend(openRC,{type:'voice',data:d,dur}).catch(e=>toast(frErr(e)))};r.onerror=()=>toast('Vocal illisible');r.readAsDataURL(blob)};
/* lecture : ne jamais garder un lecteur cassé en mémoire */
if(typeof vpGet==='function'){const _g=vpGet;vpGet=async function(el){const id=el.dataset.vid,had=VP[id];const p=await _g(el);if(p&&!had&&!p.w32){p.w32=1;p.a.addEventListener('error',()=>{delete VP[id];toast('Vocal illisible, touche encore pour réessayer')})}return p}}

/* ================= 2. THÈMES ================= */
const ACC=[['violet','Violet','#4b2bd6'],['ocean','Océan','#0a7ea4'],['emer','Émeraude','#0f9d6b'],['soleil','Soleil','#d97706'],['rose','Rose','#d6336c'],['braise','Braise','#d63b2f'],['indigo','Indigo','#3b5bdb'],['lagune','Lagune','#0d9488'],['prune','Prune','#9333ea'],['ardoise','Ardoise','#475569']];
const AMB=[
 {n:'Classique',d:['#0f1115','#161920','#1b1f27'],l:['#ffffff','#ffffff','#f1f2f6']},
 {n:'Minuit',d:['#000000','#0a0a0a','#141414'],l:['#f6f7fb','#f6f7fb','#e9ebf3']},
 {n:'Océan',d:['#0b1220','#101a2e','#16233b'],l:['#f1f7fd','#e3eefa','#d9e7f7']},
 {n:'Forêt',d:['#0b1712','#10211a','#172e24'],l:['#f1faf5','#e5f4ec','#dcefe4']},
 {n:'Pourpre',d:['#150d22','#1d1230','#271a40'],l:['#f6f3fd','#ece6fa','#e3dbf6']},
 {n:'Sable',d:['#17110d','#211812','#2c2018'],l:['#fbf7ef','#f6efe0','#efe6d2']},
 {n:'Rose',d:['#1c0f16','#26141e','#321a28'],l:['#fdf3f6','#f9e6ec','#f3dae3']}];
/* bulles : moi (dégradé), texte moi, eux (sombre), eux (clair) */
const BUB=[
 ['acc','Ma couleur',null,null,null,null],
 ['mer','Océan',['#0891b2','#0e5fa8'],'#fff','#12303f','#dff1f7'],
 ['men','Menthe',['#10b981','#047857'],'#fff','#12322a','#dcf5ea'],
 ['sol','Coucher de soleil',['#f97316','#db2777'],'#fff','#3a1f2a','#fde7ee'],
 ['aur','Aurore',['#22d3ee','#8b5cf6'],'#fff','#1f2447','#e8e9fd'],
 ['cho','Chocolat',['#92400e','#78350f'],'#fff','#2d211b','#f3e8de'],
 ['bon','Bonbon',['#ec4899','#be185d'],'#fff','#3a1830','#fde4f1'],
 ['or','Or',['#fbbf24','#d97706'],'#1a1100','#26211a','#fbf0d9'],
 ['gra','Graphite',['#475569','#334155'],'#fff','#232831','#e6e9ef'],
 ['for','Forêt',['#16a34a','#166534'],'#fff','#16291c','#dff3e4'],
 ['neo','Néon',['#a3e635','#22c55e'],'#052e16','#1d2a12','#ecf8d7'],
 ['rou','Velours',['#dc2626','#7f1d1d'],'#fff','#381a1a','#fbe3e3']];
const WALL=[
 ['def','Signature',null,null],
 ['uni','Uni',null,null],
 ['aur','Aurore','linear-gradient(160deg,#0f2027,#203a43 50%,#2c5364)','linear-gradient(160deg,#e0f7fa,#e8eaf6)'],
 ['cre','Crépuscule','linear-gradient(160deg,#1f1c3a,#3b2a5c 55%,#6b3a5c)','linear-gradient(160deg,#fde8ef,#efe7ff)'],
 ['sav','Savane','linear-gradient(160deg,#2b1d0e,#4a3016)','linear-gradient(160deg,#fff4e0,#fbe3c0)'],
 ['for','Forêt','linear-gradient(160deg,#0b1f14,#14382a)','linear-gradient(160deg,#e6f6ec,#cfeedd)'],
 ['oce','Lagon','linear-gradient(160deg,#06283d,#0b5d7a)','linear-gradient(160deg,#dff6fb,#bfe8f3)'],
 ['nui','Étoiles','radial-gradient(#ffffff66 1px,transparent 1.6px) 0 0/38px 38px,radial-gradient(#ffffff38 1px,transparent 1.6px) 19px 19px/38px 38px,linear-gradient(#070b1f,#0e1a3d)','radial-gradient(#3b2f8f33 1px,transparent 1.6px) 0 0/38px 38px,radial-gradient(#3b2f8f22 1px,transparent 1.6px) 19px 19px/38px 38px,linear-gradient(#f4f1ff,#e9e4ff)'],
 ['pts','Points','radial-gradient(#ffffff14 2px,transparent 2.6px) 0 0/22px 22px,#0f1115','radial-gradient(#00000012 2px,transparent 2.6px) 0 0/22px 22px,#fff'],
 ['car','Carreaux','linear-gradient(#ffffff0d 1px,transparent 1px) 0 0/26px 26px,linear-gradient(90deg,#ffffff0d 1px,transparent 1px) 0 0/26px 26px,#10141c','linear-gradient(#0000000f 1px,transparent 1px) 0 0/26px 26px,linear-gradient(90deg,#0000000f 1px,transparent 1px) 0 0/26px 26px,#fbfbfd']];
const DEF={acc:'#4b2bd6',amb:0,bub:'acc',me:'#4b2bd6',th:'#2b2550',wall:'def',dim:25,photo:0};
const T=()=>{S.set=S.set||{};S.set.th32=Object.assign({},DEF,S.set.th32||{});return S.set.th32};
const isDark=()=>(document.body.dataset.mode||'dark')!=='light';
const mix=(c,p,base)=>`color-mix(in srgb,${c} ${p}%,${base})`;
let PHOTO='';
async function loadPhoto(){try{const v=await IDB.get('wp32');PHOTO=typeof v==='string'?v:''}catch(e){PHOTO=''}apply()}
function build(){
 const t=T(),dark=isDark(),A=AMB[t.amb]||AMB[0],bg=(dark?A.d:A.l);
 let me,c1,met='#fff',th,tht=dark?'#f3f0ff':'#1b1640';
 const b=BUB.find(x=>x[0]===t.bub)||BUB[0];
 if(t.bub==='acc'){me='var(--acc)';c1='var(--acc)';th=dark?mix('var(--acc)',24,'#1a1c22'):mix('var(--acc)',13,'#ffffff')}
 else if(t.bub==='perso'){me=t.me;c1=t.me;th=t.th;tht=lum(t.th)>.55?'#15171c':'#f3f0ff';met=lum(t.me)>.6?'#15171c':'#fff'}
 else{me=`linear-gradient(135deg,${b[2][0]},${b[2][1]})`;c1=b[2][1];met=b[3];th=dark?b[4]:b[5]}
 let wall='',wp=null;const w=WALL.find(x=>x[0]===t.wall);
 if(t.wall==='photo'&&PHOTO){const d=t.dim/100;wp=`linear-gradient(rgba(0,0,0,${d}),rgba(0,0,0,${d})),center/cover no-repeat url("${PHOTO}")`}
 else if(t.wall==='uni')wp=bg[0];
 else if(w&&w[2])wp=dark?w[2]:w[3];
 const P='body'+'[data-mode]'.repeat(10),Q='body'+'[data-mode]'.repeat(4);
 let css=`:root{--acc:${t.acc}}
${P}{--cme:${me};--cmet:${met};--cth:${th};--ctht:${tht};--cwall:${wp||bg[0]}}
${P} .chat .b.me{background:${me}!important;color:${met}!important}
${P} .chat .b.th{background:${th}!important;color:${tht}!important}
${P} .chat .b.me::after{background:${c1}!important}
${P} .chat .b.th::after{background:${th}!important}
${P} .chat .b.me .tm,${P} .chat .b.me .tk{color:${met}!important;opacity:.78}`;
 css+=`\n${P} .ctabs,${P} .comp .pill,${P} .quick button{background:${mix('var(--acc)',dark?16:9,bg[0])}!important}${dark?'':`\n${P} .ctabs button:not(.on),${P} .quick button{color:var(--acc)!important}`}`;
 if(wp)css+=`\n${P} .chat .msgs:not([style*=background]),${P} #rmsgs:not([style*=background]){background:${wp}!important}`;
 if(t.amb>0)css+=`\n${Q}{background:${bg[0]}!important}
${Q} #app,${Q} .view,${Q} main,${Q} #main,${Q} header,${Q} .chat .ch,${Q} .chat .comp{background:${bg[0]}!important}
${Q} .tabs{background:${bg[1]}!important}
${Q} .sbar{background:${bg[2]}!important}`;
 return {css,bg:bg[0]}}
function lum(h){const m=/^#?([0-9a-f]{6})$/i.exec(h||'');if(!m)return 0;const n=parseInt(m[1],16);return(.299*(n>>16)+.587*((n>>8)&255)+.114*(n&255))/255}
function apply(){try{let st=document.getElementById('css32');if(!st){st=document.createElement('style');st.id='css32';document.head.appendChild(st)}
 const r=build();st.textContent=r.css;document.head.appendChild(st);
 let mt=$q('meta[name=theme-color]');if(!mt){mt=document.createElement('meta');mt.name='theme-color';document.head.appendChild(mt)}mt.content=r.bg}catch(e){console.error(e)}}
/* l'accent #4b2bd6 / #7c5cff écrit en dur dans les styles devient variable */
function rw(t){return t.replace(/#(4b2bd6|7c5cff)([0-9a-f]{2})?(?![0-9a-f])/gi,(m,c,a)=>a?`color-mix(in srgb,var(--acc) ${Math.round(parseInt(a,16)/2.55)}%,transparent)`:'var(--acc)')}
function rwStyle(s){if(!s||s.tagName!=='STYLE'||s.id==='css32')return;const t=s.textContent;if(/#(4b2bd6|7c5cff)/i.test(t))s.textContent=rw(t)}
$a('style').forEach(rwStyle);
new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType===1)rwStyle(n)}))).observe(document.head,{childList:true});
new MutationObserver(apply).observe(document.body,{attributes:true,attributeFilter:['data-mode']});
apply();loadPhoto();

/* ---------- écran Apparence ---------- */
const sw=(w,v,bgc,on,label)=>`<button class="sw32${on?' on':''}" data-act="Z" data-k="t32" data-w="${w}" data-v="${v}" style="--c:${bgc}"><i></i><small>${label||''}</small></button>`;
EXT.ov.look=function(){const t=T(),m=(S.me&&S.me.mode)||'dark',dark=m!=='light';
 const prev=`<div class="pv32"><div class="b32 th">Salut ! Tu viens ce soir ?</div><div class="b32 me">Oui, j’arrive 😄</div><div class="b32 th">Parfait 🔥</div></div>`;
 const acc=ACC.map(a=>sw('acc',a[2],a[2],t.acc.toLowerCase()===a[2],a[1])).join('')+`<label class="sw32 pick"><i style="background:conic-gradient(red,yellow,lime,cyan,blue,magenta,red)"></i><small>Perso</small><input type="color" id="acc32" value="${t.acc}"></label>`;
 const amb=AMB.map((a,i)=>sw('amb',i,(dark?a.d:a.l)[0],t.amb===i,a.n)).join('');
 const bub=BUB.map(b=>sw('bub',b[0],b[2]?`linear-gradient(135deg,${b[2][0]},${b[2][1]})`:'var(--acc)',t.bub===b[0],b[1])).join('')+`<div class="sw32 pick2${t.bub==='perso'?' on':''}"><i style="background:linear-gradient(90deg,${t.me} 50%,${t.th} 50%)"></i><small>Perso</small></div>`;
 const wall=WALL.map(w=>{const bgv=w[0]==='def'?'repeating-radial-gradient(circle at 50% 50%,#8884 0 2px,transparent 2px 14px)':w[0]==='uni'?(dark?'#0f1115':'#fff'):(dark?w[2]:w[3]);return sw('wall',w[0],bgv,t.wall===w[0],w[1])}).join('')+`<label class="sw32 pick${t.wall==='photo'?' on':''}"><i style="background:${PHOTO?`center/cover url(${PHOTO})`:'#8884'}">${PHOTO?'':'📷'}</i><small>Ma photo</small><input type="file" accept="image/*" id="wp32f" hidden></label>`;
 setOv(page('🎨 Apparence','Couleurs, bulles et fonds',`${prev}
 <h3>Mode</h3><div class="row2"><button class="${m==='dark'?'cta':'ghost'}" data-act="Z" data-k="mode" data-v="dark">🌙 Sombre</button><button class="${m==='light'?'cta':'ghost'}" data-act="Z" data-k="mode" data-v="light">☀️ Clair</button></div>
 <h3>Couleur de l’application</h3><div class="swg">${acc}</div>
 <h3>Ambiance de l’application</h3><div class="swg">${amb}</div>
 <h3>Couleur des messages</h3><div class="swg">${bub}</div>
 ${t.bub==='perso'||1?`<div class="row2 pc32"><label>Mes messages <input type="color" id="me32" value="${t.me}"></label><label>Leurs messages <input type="color" id="th32" value="${t.th}"></label></div>`:''}
 <h3>Fond des discussions</h3><div class="swg">${wall}</div>
 ${t.wall==='photo'?`<label class="dim32">Assombrir la photo <input type="range" id="dim32" min="0" max="75" value="${t.dim}"></label>`:''}
 <button class="ghost" data-act="Z" data-k="t32" data-w="reset" style="margin-top:14px">♻️ Tout remettre par défaut</button>
 <p class="note">Ces choix restent sur ton téléphone. Pour changer le fond d’une seule conversation avec un personnage, ouvre-la puis ⋮ → « Fond de cette conversation ».</p>`))};
function rerender(){const o=$q('#ov'),y=o?o.scrollTop:0;try{view.ov={t:'look'};renderOv()}catch(e){}const o2=$q('#ov');if(o2)o2.scrollTop=y}
ZA.t32=a=>{const t=T(),w=a.dataset.w,v=a.dataset.v;
 if(w==='acc')t.acc=v;else if(w==='amb')t.amb=+v;else if(w==='bub')t.bub=v;else if(w==='wall')t.wall=v;
 else if(w==='reset'){S.set.th32=Object.assign({},DEF);PHOTO='';try{IDB.put('wp32','')}catch(e){}}
 save();apply();rerender()};
document.addEventListener('change',async e=>{const f=e.target;if(!f||!f.id)return;const t=T();
 if(f.id==='acc32'){t.acc=f.value}
 else if(f.id==='me32'){t.me=f.value;t.bub='perso'}
 else if(f.id==='th32'){t.th=f.value;t.bub='perso'}
 else if(f.id==='wp32f'&&f.files&&f.files[0]){try{const url=await shrink(f.files[0],1000);await IDB.put('wp32',url);PHOTO=url;t.wall='photo'}catch(x){toast('Photo impossible');return}}
 else return;
 save();apply();rerender()});
document.addEventListener('input',e=>{const f=e.target;if(f&&f.id==='dim32'){T().dim=+f.value;save();apply()}});
/* le tri ZA.mode garde la même logique mais réapplique les thèmes */
const _m=ZA.mode;ZA.mode=function(a){_m(a);apply();rerender()};

/* ---------- styles de l'écran ---------- */
const st=document.createElement('style');st.id='css32base';st.textContent=`
.pv32{border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:6px;background:var(--cwall);margin:6px 0 4px;border:1px solid #8883}
.b32{max-width:78%;padding:8px 12px;border-radius:14px;font-size:14px}
.b32.me{align-self:flex-end;background:var(--cme);color:var(--cmet);border-bottom-right-radius:4px}
.b32.th{align-self:flex-start;background:var(--cth);color:var(--ctht);border-bottom-left-radius:4px}
.swg{display:grid;grid-template-columns:repeat(auto-fill,minmax(68px,1fr));gap:10px;margin:6px 0 10px}
.sw32{display:flex;flex-direction:column;align-items:center;gap:4px;border:0;background:transparent;color:inherit;padding:4px;border-radius:14px;position:relative;cursor:pointer}
.sw32 i{width:48px;height:48px;border-radius:50%;background:var(--c);border:2px solid #8886;display:flex;align-items:center;justify-content:center;font-style:normal;transition:transform .2s,box-shadow .2s}
.sw32 small{font-size:11px;opacity:.8;text-align:center}
.sw32.on i{border-color:var(--acc);box-shadow:0 0 0 3px color-mix(in srgb,var(--acc) 35%,transparent);transform:scale(1.08)}
.sw32:active i{transform:scale(.92)}
.sw32 input[type=color]{position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer}
.pc32{gap:10px;margin:0 0 8px}.pc32 label{flex:1;font-size:12px;opacity:.9;display:flex;flex-direction:column;gap:4px}.pc32 input{width:100%;height:36px;border:0;border-radius:10px;background:transparent;padding:0}
.dim32{display:block;font-size:13px;margin:6px 0}.dim32 input{width:100%}
`;document.head.appendChild(st);
})();

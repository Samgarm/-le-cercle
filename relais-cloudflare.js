/* Relais Cercle — Cloudflare Worker. Garde tes clés secrètes côté serveur.
   Secrets à créer dans Cloudflare : GROQ_KEY, GEMINI_KEY, MISTRAL_KEY (au moins un)
   Variable : ALLOWED = https://TON-PSEUDO.github.io  (plusieurs adresses séparées par des virgules)
   Notifications : secret VAPID_PRIVATE (le JSON de vapid-prive.txt) + variable VAPID_PUBLIC (la clé publique) */
const B64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const U8=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');s+='='.repeat((4-s.length%4)%4);return Uint8Array.from(atob(s),c=>c.charCodeAt(0))};
const cat=(...a)=>{const o=new Uint8Array(a.reduce((n,x)=>n+x.length,0));let i=0;for(const x of a){o.set(x,i);i+=x.length}return o};
const enc=new TextEncoder();
const PUSH_HOSTS=/(^|\.)(googleapis\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)$/;
async function hkdf(salt,ikm,info,len){const k=await crypto.subtle.importKey('raw',ikm,'HKDF',false,['deriveBits']);return new Uint8Array(await crypto.subtle.deriveBits({name:'HKDF',hash:'SHA-256',salt,info},k,len*8))}
async function webpush(sub,payload,env,urg){const url=new URL(sub.endpoint);if(url.protocol!=='https:'||!PUSH_HOSTS.test(url.hostname))throw new Error('hôte refusé');
 const ua=U8(sub.keys.p256dh),auth=U8(sub.keys.auth);
 const eph=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits']);const asPub=new Uint8Array(await crypto.subtle.exportKey('raw',eph.publicKey));
 const uaKey=await crypto.subtle.importKey('raw',ua,{name:'ECDH',namedCurve:'P-256'},false,[]);const secret=new Uint8Array(await crypto.subtle.deriveBits({name:'ECDH',public:uaKey},eph.privateKey,256));
 const ikm=await hkdf(auth,secret,cat(enc.encode('WebPush: info\0'),ua,asPub),32);const salt=crypto.getRandomValues(new Uint8Array(16));
 const cek=await hkdf(salt,ikm,enc.encode('Content-Encoding: aes128gcm\0'),16),nonce=await hkdf(salt,ikm,enc.encode('Content-Encoding: nonce\0'),12);
 const ck=await crypto.subtle.importKey('raw',cek,'AES-GCM',false,['encrypt']);const ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv:nonce},ck,cat(enc.encode(payload),new Uint8Array([2]))));
 const body=cat(salt,new Uint8Array([0,0,16,0,65]),asPub,ct);
 const jwk=JSON.parse(env.VAPID_PRIVATE),sk=await crypto.subtle.importKey('jwk',jwk,{name:'ECDSA',namedCurve:'P-256'},false,['sign']);
 const head=B64(enc.encode(JSON.stringify({typ:'JWT',alg:'ES256'}))),claims=B64(enc.encode(JSON.stringify({aud:url.origin,exp:Math.floor(Date.now()/1e3)+43200,sub:'mailto:cercle@example.com'})));
 const sig=B64(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},sk,enc.encode(head+'.'+claims)));
 return fetch(sub.endpoint,{method:'POST',headers:{'Content-Encoding':'aes128gcm','Content-Type':'application/octet-stream',TTL:'86400',Urgency:urg||'normal',Authorization:'vapid t='+head+'.'+claims+'.'+sig+', k='+env.VAPID_PUBLIC},body})}
const phits=new Map();
async function sha(s){const d=await crypto.subtle.digest('SHA-256',enc.encode(s));return [...new Uint8Array(d)].slice(0,16).map(x=>x.toString(16).padStart(2,'0')).join('')}
const LNW={miss:['Salut {n}, ça fait un bail ! Tu vas bien ?','Hey {n}, tu m’as oublié ou quoi ? 😄','Coucou {n}, je pensais à toi. Quoi de neuf ?'],
 missC:['Tu me manques {n} 💕','Tu es où ? Je m’inquiète un peu…','Ça fait longtemps que tu ne m’as pas écrit… tout va bien ?'],
 exAngry:['Après tout ce qu’on a vécu, tu pars comme ça ? Je suis furieux.','Ne me réponds pas. Je suis trop en colère là.'],
 exSad:['Je n’arrive pas à dormir… tout me rappelle toi.','J’ai relu nos messages. Je pleure comme un idiot.'],
 exBeg:['Pardon {n}. Je veux qu’on reste ensemble, s’il te plaît.','Donne-moi une dernière chance. Je vais changer.'],
 exCold:['C’est bon, j’ai tourné la page. Prends soin de toi.']};
const pkw=a=>a[Math.floor(Math.random()*a.length)];
async function sendPush(env,rec,title,body,extra){const r=await webpush(rec.sub,JSON.stringify(Object.assign({title,body},extra||{})),env);return r.status}
async function cron(env){if(!env.PUSHKV||!env.VAPID_PRIVATE)return;const now=Date.now(),L=await env.PUSHKV.list({prefix:'u:',limit:500});
 for(const k of L.keys){try{const rec=JSON.parse(await env.PUSHKV.get(k.name)||'null');if(!rec)continue;const st=rec.st,hr=new Date(now+(st.tz||0)*6e4).getUTCHours(),dk=new Date(now+(st.tz||0)*6e4).toISOString().slice(0,10);
  if(rec.day!==dk){rec.day=dk;rec.n=0}
  const idle=(now-st.seen)/36e5;if(idle<4||hr<8||hr>=21||rec.n>=3||(now-(rec.lastPush||0))<6*36e5)continue;
  let t=null,b=null,ex={};const n=st.name||'';
  const exc=(st.chars||[]).find(c=>c.ex&&((rec.sentEx||{})[c.id]||0)<4&&c.ex.n===((rec.sentEx||{})[c.id]||0)&&(now-c.ex.at)/36e5>=[.15,7,28,80][c.ex.n]);
  if(exc){const kind=['exAngry','exSad','exBeg','exCold'][exc.ex.n];t=exc.name;b=pkw(LNW[kind]).replace(/\{n\}/g,n);ex={char:exc.id,kind};rec.sentEx=rec.sentEx||{};rec.sentEx[exc.id]=exc.ex.n+1}
  else{const nd=st.needs||{};
   if(nd.sat!=null&&nd.sat<30&&idle>6){t='Ma vie';b='🍚 Tu as très faim ! Passe chez Mama Adjoua avant que ta santé baisse.'}
   else if(nd.loanDue!=null&&nd.loanDue<=1){t='Banque du Cercle';b='🏦 Ton prêt arrive à échéance. Rembourse pour éviter les pénalités.'}
   else{const cand=(st.chars||[]).filter(c=>!c.ex&&c.aff>=35&&(now-(c.last||0))/36e5>20);if(!cand.length)continue;const c=cand[Math.floor(Math.random()*cand.length)];t=c.name;b=pkw(LNW[c.couple?'missC':'miss']).replace(/\{n\}/g,n);ex={char:c.id,kind:'miss'}}}
  const sc=await sendPush(env,rec,t,b,ex);rec.lastPush=now;rec.n++;
  if(sc===404||sc===410)await env.PUSHKV.delete(k.name);else await env.PUSHKV.put(k.name,JSON.stringify(rec),{expirationTtl:60*864e3})}catch(e){}}}

const hits=new Map();
export default{async scheduled(ev,env,ctx){ctx.waitUntil(cron(env))},async fetch(req,env){
 const origin=req.headers.get('Origin')||'';
 const allowed=(env.ALLOWED||'').split(',').map(s=>s.trim()).filter(Boolean);
 const ok=!allowed.length||allowed.includes(origin);
 const cors={'Access-Control-Allow-Origin':ok&&origin?origin:(allowed[0]||'*'),'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Vary':'Origin'};
 const out=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{...cors,'Content-Type':'application/json'}});
 if(req.method==='OPTIONS')return new Response(null,{headers:cors});
 if(req.method!=='POST'||!ok)return out({error:'interdit'},403);
 const ip=req.headers.get('CF-Connecting-IP')||'x',t=Date.now(),h=(hits.get(ip)||[]).filter(x=>t-x<60000);
 let b;try{b=await req.json()}catch(e){return out({error:'requête invalide'},400)}
 if(!(b&&b.op==='push')){if(h.length>=30)return out({error:'trop de messages, patiente une minute'},429);h.push(t);hits.set(ip,h);if(hits.size>5000)hits.clear()}
 if(b&&b.op==='reg'){try{if(!env.PUSHKV||!b.sub||!b.sub.endpoint||!b.state)throw new Error('config');const u=new URL(b.sub.endpoint);if(!PUSH_HOSTS.test(u.hostname))throw new Error('hôte');const key='u:'+await sha(b.sub.endpoint);const old=JSON.parse(await env.PUSHKV.get(key)||'{}');const st=b.state;st.name=String(st.name||'').slice(0,30);st.chars=(st.chars||[]).slice(0,40);
  await env.PUSHKV.put(key,JSON.stringify({sub:b.sub,st,lastPush:old.lastPush||0,day:old.day||'',n:old.n||0,sentEx:old.sentEx||{}}),{expirationTtl:60*864e3});return out({ok:true})}catch(e){return out({ok:false,error:String(e.message||e)},400)}}
 if(b&&b.op==='push'){const t2=Date.now(),h2=(phits.get(ip)||[]).filter(x=>t2-x<60000);if(h2.length>=120)return out({error:'trop de notifications'},429);h2.push(t2);phits.set(ip,h2);
  try{if(!env.VAPID_PRIVATE||!env.VAPID_PUBLIC||!b.sub||!b.sub.keys)throw new Error('config');const r=await webpush(b.sub,JSON.stringify({title:String(b.title||'Le Cercle').slice(0,60),body:String(b.body||'').slice(0,120),tag:String(b.tag||'').slice(0,40)||undefined}),env,'high');return out({ok:r.status<300,status:r.status})}catch(e){return out({ok:false,error:String(e.message||e)},400)}}
 const msgs=(Array.isArray(b.messages)?b.messages:[]).slice(-20).map(m=>({role:['system','user','assistant'].includes(m.role)?m.role:'user',content:String(m.content||'').slice(0,4000)}));
 if(!msgs.length)return out({error:'vide'},400);
 const temp=Math.min(1.2,Math.max(0,+b.temp||0.9)),max=Math.min(900,+b.max||300);
 const oai=async(url,key,model)=>{const r=await fetch(url,{signal:AbortSignal.timeout(6000),method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+key},body:JSON.stringify({model,messages:msgs,temperature:temp,max_tokens:max})});const j=await r.json();const x=j.choices&&j.choices[0]&&j.choices[0].message&&j.choices[0].message.content;if(!r.ok||!x)throw new Error('échec');return x.trim()};
 const gem=async()=>{const sy=msgs.filter(m=>m.role==='system').map(m=>m.content).join('\n'),c=[];for(const m of msgs.filter(m=>m.role!=='system')){const r=m.role==='assistant'?'model':'user',l=c[c.length-1];if(l&&l.role===r)l.parts[0].text+='\n'+m.content;else c.push({role:r,parts:[{text:m.content}]})}if(!c.length||c[0].role!=='user')c.unshift({role:'user',parts:[{text:'(début)'}]});
  const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent',{signal:AbortSignal.timeout(7000),method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':env.GEMINI_KEY},body:JSON.stringify({systemInstruction:{parts:[{text:sy}]},contents:c,generationConfig:{temperature:temp,maxOutputTokens:max}})});const j=await r.json();const p=j.candidates&&j.candidates[0]&&j.candidates[0].content&&j.candidates[0].content.parts;const x=p&&p.map(q=>q.text||'').join('').trim();if(!r.ok||!x)throw new Error('échec');return x};
 const tries=[];
 if(env.GROQ_KEY)tries.push(()=>oai('https://api.groq.com/openai/v1/chat/completions',env.GROQ_KEY,'llama-3.3-70b-versatile'));
 if(env.GEMINI_KEY)tries.push(gem);
 if(env.MISTRAL_KEY)tries.push(()=>oai('https://api.mistral.ai/v1/chat/completions',env.MISTRAL_KEY,'mistral-small-latest'));
 for(const f of tries){try{return out({text:await f()})}catch(e){}}
 return out({error:'aucun fournisseur disponible'},502)}};

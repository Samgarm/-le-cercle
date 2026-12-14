/* life29 — identité visuelle « Cercle » : anneaux, ondes, animations douces, hiérarchie épurée */
(function(){
const $q=(s,r)=>(r||document).querySelector(s),$a=(s,r)=>[...(r||document).querySelectorAll(s)];
/* fond de discussion : cercles concentriques très discrets (signature) */
const wall=c=>"url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220' viewBox='0 0 220 220' fill='none' stroke='"+c+"' stroke-width='1.2'%3E%3Ccircle cx='60' cy='60' r='18'/%3E%3Ccircle cx='60' cy='60' r='38'/%3E%3Ccircle cx='60' cy='60' r='58'/%3E%3Ccircle cx='170' cy='160' r='14'/%3E%3Ccircle cx='170' cy='160' r='30'/%3E%3Ccircle cx='170' cy='160' r='46'/%3E%3C/svg%3E\")";
const css=`
:root{--sun:#ffb020;--vio:#4b2bd6;--ease2:cubic-bezier(.22,1,.36,1)}
/* ---- surfaces ---- */
body[data-mode=dark]{background:#0d0e13!important}
body[data-mode=dark] .tabs{background:#14151c!important}
body[data-mode=light]{background:#fbfaff!important}
body[data-mode=light] #app,body[data-mode=light] .view,body[data-mode=light] #main{background:#fbfaff!important}
body[data-mode=light] .tabs{background:#ffffffee!important;backdrop-filter:blur(10px)}
/* ---- fond de discussion : ondes ---- */
body[data-mode=dark] .chat .msgs,body[data-mode=dark] #rmsgs{background-image:${wall('%23ffffff0d')}!important;background-size:220px}
body[data-mode=light] .chat .msgs,body[data-mode=light] #rmsgs{background-image:${wall('%234b2bd61a')}!important;background-size:220px}
/* ---- bulles ---- */
.chat .b{border-radius:20px!important;transition:transform .15s var(--ease2)}
body[data-mode=light] .chat .b.th{box-shadow:0 1px 2px #4b2bd614}
.chat .b.me{box-shadow:0 2px 8px #4b2bd633}
/* ---- avatars : anneau « soleil » pour les non lus ---- */
.cr .av{transition:box-shadow .3s}
.cr:has(.badge) .av{box-shadow:0 0 0 2px #0d0e13,0 0 0 4.5px var(--sun)}
body[data-mode=light] .cr:has(.badge) .av{box-shadow:0 0 0 2px #fbfaff,0 0 0 4.5px var(--sun)}
.cr .badge,.cr .badge[style]{background:var(--sun)!important;color:#2a1a00!important;font-weight:800}
.cr time.un{color:var(--sun)!important}
.chips button i{background:var(--sun)!important;color:#2a1a00!important}
.chips button.on i{background:#fff!important;color:#4b2bd6!important}
/* ---- bouton flottant : onde ---- */
.fab{overflow:visible}
.fab::after{content:"";position:absolute;inset:0;border-radius:inherit;border:2px solid #4b2bd6;opacity:0;animation:ring 3.6s ease-out infinite}
@keyframes ring{0%{transform:scale(1);opacity:.55}70%,100%{transform:scale(1.55);opacity:0}}
.fab{transition:transform .2s var(--ease2)}.fab:active{transform:scale(.92) rotate(-6deg)}
/* ---- barre d'onglets ---- */
.tabs button span{transition:transform .35s var(--ease2),background .25s}
.tabs button.on span{animation:pop .45s var(--ease2)}
@keyframes pop{0%{transform:scale(.85)}60%{transform:scale(1.08)}100%{transform:scale(1)}}
/* ---- entrées douces ---- */
@keyframes rise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@keyframes bub{from{opacity:0;transform:translateY(8px) scale(.94)}to{opacity:1;transform:none}}
@keyframes slideUp{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
#clist .cr{animation:rise .45s var(--ease2) both}
#clist .cr:nth-child(1){animation-delay:0s}#clist .cr:nth-child(2){animation-delay:.04s}#clist .cr:nth-child(3){animation-delay:.08s}#clist .cr:nth-child(4){animation-delay:.12s}#clist .cr:nth-child(5){animation-delay:.16s}#clist .cr:nth-child(n+6){animation-delay:.2s}
.b.new28{animation:bub .32s var(--ease2) both}
#sheet.on .sh{animation:slideUp .35s var(--ease2) both}#sheet.on .back{animation:fadeIn .25s both}
#ov .page{animation:rise .3s var(--ease2) both}
.sgrp .srow{transition:background .15s}.sgrp .srow:active{background:#7c5cff22}
.srow,.hubt,.cta,.ghost,.fab,.ah{-webkit-tap-highlight-color:transparent}
button:active:not(.fab):not(.ic){transform:scale(.97)}
/* ---- feuille « Joindre / Outils » ---- */
.seg28{display:flex;gap:6px;padding:4px;border-radius:16px;background:#ffffff12;margin:0 0 14px}body[data-mode=light] .seg28{background:#efecff}
.seg28 button{flex:1;border:0;border-radius:12px;padding:10px;background:transparent;color:inherit;font-weight:700;transition:background .25s,color .25s}
.seg28 button.on{background:#4b2bd6;color:#fff;box-shadow:0 3px 10px #4b2bd655}
.pane28:not([hidden]){animation:fadeIn .25s both}
.acc28{border-radius:16px;margin:8px 0;background:#ffffff0d;overflow:hidden}body[data-mode=light] .acc28{background:#f4f2ff}
.ah{display:flex;align-items:center;gap:12px;width:100%;border:0;background:transparent;color:inherit;padding:12px 14px;text-align:left}
.ah i{font-style:normal;font-size:22px;width:40px;height:40px;border-radius:12px;background:#7c5cff26;display:flex;align-items:center;justify-content:center}
.ah span{flex:1}.ah b{display:block;font-size:16px}.ah small{opacity:.6;font-size:12.5px}.ah em{font-style:normal;opacity:.45;font-size:22px;transition:transform .3s var(--ease2)}.ah.op em{transform:rotate(90deg)}
.acc28 .ab:not([hidden]){padding:2px 8px 14px;animation:rise .3s var(--ease2) both}
.atg button{background:transparent!important;border:0!important;box-shadow:none!important}
.atg button i{transition:transform .25s var(--ease2)}.atg button:active i{transform:scale(.88)}
/* ---- ✨ visible seulement quand on écrit ---- */
.t28b{display:none;border:0;background:transparent;font-size:20px;padding:4px 6px}
.comp.has .t28b{display:inline-block;animation:pop .4s var(--ease2)}
/* ---- hub des outils ---- */
.hubg{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;padding:6px 0}
.hubt{display:flex;flex-direction:column;align-items:center;gap:10px;padding:16px 6px 14px;border:0;border-radius:20px;background:#ffffff0d;color:inherit;animation:rise .5s var(--ease2) both;animation-delay:calc(var(--i)*45ms)}
body[data-mode=light] .hubt{background:#f4f2ff}
.hubt i{font-style:normal;width:54px;height:54px;border-radius:18px;display:flex;align-items:center;justify-content:center;font-size:25px;color:#fff;box-shadow:0 6px 14px #0003}
.hubt b{font-size:12.5px;font-weight:700;text-align:center;line-height:1.2}
.hubrow{background:linear-gradient(135deg,#4b2bd622,#e8467c22)}
/* ---- cartes ---- */
.fhit,.gd,.nst{border:1px solid #ffffff10}body[data-mode=light] .fhit,body[data-mode=light] .gd,body[data-mode=light] .nst{border-color:#4b2bd61a}
.gd summary{cursor:pointer;list-style:none}.gd summary::after{content:'+';float:right;opacity:.5;font-size:20px;transition:transform .3s}.gd[open] summary::after{transform:rotate(45deg)}
.gd[open] p{animation:rise .3s var(--ease2) both}
/* ---- sobriété : un seul accent par écran ---- */
.hd2 .brand img{box-shadow:none!important}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
`;
const st=document.createElement('style');st.id='css29';st.textContent=css;document.head.appendChild(st);
/* nouveaux messages : animation uniquement pour les derniers arrivés */
const seen=new WeakMap();
function watch(box){if(!box||box.dataset.w29)return;box.dataset.w29=1;let prev=box.children.length;
 new MutationObserver(()=>{const n=box.children.length;if(n>prev&&prev>0)for(let i=prev;i<n;i++)box.children[i].classList&&box.children[i].classList.add('new28');prev=n}).observe(box,{childList:true})}
setInterval(()=>{watch($q('#msgs'));watch($q('#rmsgs'))},800);
/* garde la barre d'onglets lisible : première visite = titre épuré */
})();

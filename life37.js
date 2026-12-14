/* life37 — filet de sécurité : un message piégé ou illisible ne peut plus faire planter l'affichage d'une discussion */
(function(){
const _b=bub;bub=function(m){try{return _b(m)}catch(e){return '<div class="b th"><i>Message illisible</i></div>'}};
const _r=rbub;rbub=function(m){try{return _r(m)}catch(e){return ''}};
})();

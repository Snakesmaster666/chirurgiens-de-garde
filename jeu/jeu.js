{
const $=i=>document.getElementById(i), q=(s,e=document)=>e.querySelector(s), qa=(s,e=document)=>[...e.querySelectorAll(s)];
const NOMS={chir:'Chirurgien',inst:'Instrumentiste',anes:'Anesthésiste',inte:'Interne'}, ONG={chir:'Chirurgien',inst:'Outils',anes:'Anesthésie',inte:'Manuel'};
const AIDE={chir:'Attends l’outil, puis fais le geste sur la cible annoncée par le manuel.',inst:'Demande quel outil il faut. S’il est sale, lave-le, puis passe-le.',anes:'Garde l’aiguille dans le vert : gaz, berceuse ou café.',inte:'Lis l’étape à voix haute : la cible, puis l’outil. La radio montre où c’est.'};
let opMode='app',niveau=0,vueApp='',G2=null,compte0=0;
let salle=null,moi='',M=null,S=null,vuEv=-1,q0=0,file=[],code='',seul=false,boucle=0,poste=null,gantsFin=0,dodoVu=60,reseau=null,room=null,perdu=0,internet=false,cherche=0,occupe=false,hoteId=null,choisi=null,pageI=0,pairsVus={};
const montre=id=>['titre','salon','jeu','fin'].forEach(k=>$(k).hidden=k!==id);
const mem={lis(k){try{return localStorage.getItem(k)}catch(e){return null}},mets(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const HASARD=['Dr Pantoufle','Dre Moufle','Dr Bobino','Dre Tartine','Dr Presque','Dre Peut-être','Dr Oups','Dre Mitaine'];
$('nom').value=mem.lis('cdg-nom')||HASARD[Math.random()*HASARD.length|0];
const nom=()=>($('nom').value.trim()||'Dr Oups').slice(0,16);

/* ---------- connexion ---------- */
(async()=>{
 const t=setTimeout(()=>{if(!reseau)$('etat').textContent='Pas de connexion entre téléphones pour l’instant. L’entraînement marche quand même.'},9000);
 if(window.claude&&claude.use){try{room=await claude.use('room')}catch(e){} if(room)reseau=c=>Reseau.enligne(room,c)}
 else{try{const r=await fetch('ping');if(r.ok&&(await r.text())==='chirurgiens')reseau=async c=>Reseau.relais(c)}catch(e){}
  for(let i=0;i<30&&!reseau&&!window.claude;i++)await new Promise(r=>setTimeout(r,100));
  if(!reseau&&window.claude&&claude.use){try{room=await claude.use('room')}catch(e){} if(room)reseau=c=>Reseau.enligne(room,c)}
  else if(!reseau&&location.protocol.startsWith('http')){reseau=Reseau.internet;internet=true}}
 clearTimeout(t); if(reseau){$('creer').disabled=$('joindre').disabled=false;$('etat').textContent='Prêt à jouer, de 2 à 4 téléphones. Version 3'}
 else $('etat').textContent='Pas de connexion entre téléphones ici. L’entraînement marche quand même.';
})();
function agir(a,x){ if(M){M.agir(moi,a,x);publier();return} file.push([++q0,a,x]);file=file.slice(-10);salle.dire({q:file}); }
function publier(){const v=M.vue();salle.dire({h:1,s:v});recevoir(v)}
async function entrer(c,hote){
 if(occupe)return; occupe=true;
 Son.reveil(); mem.mets('cdg-nom',nom()); code=c; file=[];q0=0;vuEv=-1;S=null;perdu=0;pairsVus={};
 $('etat').textContent='On ouvre la salle d’opération…';
 try{salle=seul?Reseau.local():await reseau(c,hote)}catch(e){occupe=false;if(e.message==='pris')return entrer(nouveau(),true);$('etat').textContent='La salle ne répond pas. Réessaie dans un instant.';return}
 occupe=false; moi=salle.moi; M=hote?new (opMode==='app'?Operation:Moteur)():null; const faits={};
 $('grandcode').textContent=c; cherche=Date.now();hoteId=null; if(!seul){if(!M)attente();montre('salon')}
 salle.ecouter(P=>{
  if(M){
   for(const k in P){ if(k===moi)continue; const p=P[k]; if(p.nom)M.S.noms[k]=String(p.nom).slice(0,16);
    if(Array.isArray(p.q))for(const x of p.q)if(Array.isArray(x)&&x[0]>(faits[k]||0)){faits[k]=x[0];M.agir(k,x[1],x[2])} }
   for(const k in pairsVus)if(!P[k]&&k!==moi){M.partir(k);delete M.S.noms[k]}
   pairsVus=P; M.S.noms[moi]=nom();
  }else{
   if(!hoteId||!P[hoteId])hoteId=Object.keys(P).find(k=>P[k].h&&P[k].s&&P[k].s.noms)||hoteId;
   const h=P[hoteId]; if(h&&h.s){perdu=0;try{recevoir(h.s)}catch(e){console.warn(e)}}else if(S&&!perdu)perdu=Date.now();
   if(!S)attente();
  }
 });
 salle.dire({nom:nom()});
 clearInterval(boucle); let av=Date.now(),pub=0,sig='';
 boucle=setInterval(()=>{
  if(salle&&salle.liaison&&!$('salon').hidden){const l=salle.liaison();$('liaison').textContent='Liaison : '+l.map(([r,e])=>r.split('.').slice(-2,-1)[0]+' '+e).join(', ')+'. Autres téléphones entendus : '+salle.entendus()+'.'}
  const n=Date.now(),dt=Math.min(.5,(n-av)/1000);av=n;
  if(M){M.tick(dt);const s=JSON.stringify([M.S.ph,M.S.noms,M.S.postes,M.S.etape,M.S.main,M.S.sale,M.n,M.S.gaz]);if(s!==sig||n-pub>380){sig=s;pub=n;publier()}}
  else if(!S&&n-cherche>12000)sortir('Aucune partie avec le code '+code+'. Vérifie les lettres.');
  else if(perdu&&n-perdu>2500&&n-perdu<2700)toast('On attend l’autre téléphone…');
  else if(perdu&&n-perdu>12000){sortir('Le téléphone qui a créé la partie est parti.')}
 },100);
 if(seul){M.S.noms.moi=nom();M.commencer(['moi'],true,niveau);publier()}
}
function attente(){$('consigne').textContent='On cherche la partie…';$('joueurs').replaceChildren();$('partir').hidden=$('inviter').hidden=true}
function sortir(m){clearInterval(boucle);if(salle)salle.quitter();salle=M=S=null;poste=null;seul=false;montre('titre');$('etat').textContent=m||(reseau?'Prêt à jouer, de 2 à 4 téléphones. Version 3':'')}
const LETTRES='BCDFGHJKLMNPRSTVZ',VOY='AEOU';
const nouveau=()=>{const h=a=>a[Math.random()*a.length|0];return h(LETTRES)+h(VOY)+h(LETTRES)+h(VOY)};
$('creer').onclick=()=>{seul=false;entrer(nouveau(),true)};
// un lien d'invitation finit par #CODE
if(/^#[a-z]{4}$/i.test(location.hash)){$('code').value=location.hash.slice(1).toUpperCase();$('accroche').textContent='On t’attend en salle d’opération\u00a0! Touche «\u00a0Rejoindre\u00a0».'}
const lien=()=>location.origin+location.pathname.replace(/index\.html$/,'')+'#'+code;
$('inviter').onclick=async()=>{const t='Viens m’aider à opérer M. Tremblay. Code : '+code;
 try{if(navigator.share)await navigator.share({title:'Chirurgiens de garde',text:t,url:lien()});else{await navigator.clipboard.writeText(lien());toast('Lien copié. Colle-le dans un message.')}}
 catch(e){if(e.name!=='AbortError')toast(lien())}};
$('joindre').onclick=()=>{const c=$('code').value.trim().toUpperCase();if(!/^[A-Z]{4}$/.test(c)){$('etat').textContent='Le code a quatre lettres.';$('code').focus();return}seul=false;entrer(c,false)};
$('seul').onclick=()=>{seul=true;entrer('SEUL',true)};
$('quitter').onclick=$('sortir').onclick=()=>sortir();
$('partir').onclick=$('rejouer').onclick=()=>{if(!M)return;const C=opMode==='app'?Operation:Moteur;
 if(!(M instanceof C)){const n=M.S.noms;M=new C();M.S.noms=n}
 const j=[moi,...Object.keys(pairsVus).filter(k=>k!==moi)];M.commencer(seul?['moi']:j,seul,niveau);publier()};
const OPD={app:'Une appendicectomie, comme en vrai : incision, retrait, ligatures, fermeture plan par plan.',cla:'La version pour rire : il y a un grille-pain dans M. Tremblay.'};
for(const k of['app','cla'])$('op_'+k).onclick=()=>{opMode=k;$('op_app').classList.toggle('on',k==='app');$('op_cla').classList.toggle('on',k==='cla');$('opdesc').textContent=OPD[k];$('niv').hidden=$('etn').hidden=k!=='app';Son.joue('passe')};
$('opdesc').textContent=OPD.app;
const NVD={pru:'Une erreur fait perdre du temps, rien de plus. Pour apprendre les gestes.',rea:'Chaque geste manqué peut blesser : une lame au mauvais endroit, et ça saigne. Il faut alors aspirer, clamper et lier, pendant que la pression chute.'};
for(const k of['pru','rea'])$('n_'+k).onclick=()=>{niveau=k==='rea'?1:0;$('n_pru').classList.toggle('on',!niveau);$('n_rea').classList.toggle('on',!!niveau);$('opdesc').textContent=NVD[k];Son.joue('passe')};

/* ---------- réception de l'état ---------- */
function recevoir(s){
 const avant=S&&S.ph; S=s; if(M)M.S.noms[moi]=nom();
 if(vuEv<0)vuEv=s.ph==='jeu'&&s.ev.length&&s.ev[s.ev.length-1].k!=='debut'?s.ev[s.ev.length-1].n:0;
 if(s.ph==='salon'){montre('salon');const j=Object.entries(s.noms);$('joueurs').replaceChildren(...j.map(([k,n])=>{const l=document.createElement('li');l.textContent=n+(k===moi?' (toi)':'');return l}));
  $('partir').hidden=!M;$('inviter').hidden=!(internet&&M);$('partir').disabled=j.length<2;$('consigne').textContent=M?(j.length<2?'Donne ce code à l’autre joueur.':'Tout le monde est là ? On y va.'):'C’est l’autre téléphone qui commence l’opération.';return}
 for(const e of s.ev||[])if(e.n>vuEv){vuEv=e.n;evenement(e)}
 if(s.ph==='fin'){if(avant!=='fin'){poste=null;$('chanson').hidden=true;bilan()}return}
 if(avant!=='jeu'){montre('jeu');pageI=0;etapeVue=-1;pageVue='';vueApp='';choisi=null;compte0=0;vide();if(M===null||1)poste=null}
 const p=POSTES.find(k=>s.postes[k]===moi)||null; if(seul&&!p){}
 if(p!==poste)changer(p,avant!=='jeu'); dessiner();
}
function changer(p,debut){
 poste=p; qa('.poste').forEach(e=>e.classList.toggle('la',e.id===sec(p))); $('chanson').hidden=true; chant=null; lacher(); 
 const g=$('gants'); g.hidden=false; const d=p?(debut?4500:seul?1000:2000):1e9; gantsFin=Date.now()+d;
 q('h2',g).textContent=p?(debut?'Ton poste : '+NOMS[p]:'Tu enfiles tes gants'):'Choisis un poste libre'; q('p',g).textContent=p?(app()?AIDE2[p]:AIDE[p]):'Touche un onglet en bas.';
 const b=q('div b',g); b.style.transition='none';b.style.width='0';b.offsetWidth; if(p){b.style.transition='width '+d+'ms linear';b.style.width='100%'}
 if(p==='chir')requestAnimationFrame(taille);
}
let tt=0; function toast(m,c=''){if(!m)return;const t=$('toast');t.textContent=m;t.className='vu '+c;clearTimeout(tt);tt=setTimeout(()=>t.className=c,2600)}
function evenement(e){
 const pour=e.pour||{berce:'anes',lave:'inst',cafe:'anes'}[e.k]; if(!pour||pour===poste){Son.joue(e.k);toast(e.m,{ok:'bien',faux:'mal',rate:'mal',coeur:'mal',reveil:'mal'}[e.k]||'')}
 if(e.k==='atchoum'){const j=$('jeu');j.classList.remove('secoue');j.offsetWidth;j.classList.add('secoue')}
 if((e.k==='faux'||e.k==='rate')&&e.c)choquer(e.c); if(e.splat&&poste==='chir')gluer();
 if(e.k==='passe'){const f=$('main');f.classList.remove('neuf');f.offsetWidth;f.classList.add('neuf')}
 if(navigator.vibrate&&/faux|atchoum|reveil/.test(e.k))try{navigator.vibrate(120)}catch(x){}
}

/* ---------- affichage général ---------- */
$('onglets').append(...POSTES.map(k=>{const b=document.createElement('button');b.dataset.p=k;b.append(ONG[k],document.createElement('small'));b.onclick=()=>{if(S&&S.ph==='jeu'&&k!==poste&&(!S.postes[k]))agir('poste',k)};return b}));
const zone=d=>d<10?'reveil':d<32?'chante':d>92?'coeur':d>74?'dodo':'dort';
function dessiner(){
 const t=Math.ceil(S.t);$('temps').textContent=(t/60|0)+':'+String(t%60).padStart(2,'0'); $('nomposte').textContent=poste?NOMS[poste]:'Sans poste'; $('sous').textContent=(app()?'Temps ':'Étape ')+Math.min(S.etape+1,S.plan.length)+' de '+S.plan.length;
 const z=zone(S.dodo);
 qa('nav button').forEach(b=>{const k=b.dataset.p,o=S.postes[k];b.className=k===poste?'moi':o?'pris':k==='anes'&&z!=='dort'?'al':'';q('small',b).textContent=k===poste?'toi':o?(S.noms[o]||'pris'):'libre'});
 if(app()){({chir:dChir2,inst:dInst2,anes:dAnes2,inte:dInte2}[poste]||(()=>{}))();return}
 if(poste==='chir')dChir(z);if(poste==='inst')dInst();if(poste==='anes')dAnes(z);if(poste==='inte')dInte();
}
setInterval(()=>{if(gantsFin&&Date.now()>gantsFin){gantsFin=0;$('gants').hidden=true}},60);

/* ---------- chirurgien ---------- */
const ORDRE=['veine','artere','grillepain','gai','blase','triste','canard'], DESSUS=[...ORDRE].reverse().concat('intestin'), im={}, chocs={}; let faits='';
const place=(el,b)=>{el.style.left=b[0]+'%';el.style.top=b[1]+'%';el.style.width=b[2]+'%';el.style.height=b[3]+'%'};
const pose=(k,f)=>{const n=BOITES[f]?f:k;if(im[k].dataset.f!==n){im[k].dataset.f=n;im[k].src='img/'+n+'.webp';place(im[k],BOITES[n])}};
for(const k of ORDRE){im[k]=new Image;im[k].alt='';$('ventre').append(im[k]);pose(k,k)}
for(const k in BOITES){const i=new Image;i.src='img/'+k+'.webp'}
const MASQUE={};for(const k in MASQUES)MASQUE[k]=[...MASQUES[k]].flatMap(h=>{const n=parseInt(h,16);return[n>>3&1,n>>2&1,n>>1&1,n&1]});
let Z={x:0,y:0,d:300};
function taille(){const c=$('champ'),w=c.clientWidth,h=c.clientHeight;if(!w)return;const d=Math.min(w*1.06,h*1.22);Z={x:(w-d)/2,y:(h-d)/2,d};for(const e of[$('ventre'),$('trace')])Object.assign(e.style,{left:Z.x+'px',top:Z.y+'px',width:d+'px',height:d+'px'})}
new ResizeObserver(taille).observe($('champ'));
function choquer(c){chocs[c]=Date.now()+1500;if(im[c]){im[c].classList.remove('choc');im[c].offsetWidth;im[c].classList.add('choc');setTimeout(()=>im[c].classList.remove('choc'),1100)}}
function dChir(z){
 const n=Date.now(); $('champ').classList.toggle('nuit',z==='coeur');
 for(const k of ORDRE){const o=S.out.includes(k); if(!(g&&g.c===k)&&!im[k].classList.contains('dehors'))im[k].style.visibility=o?'hidden':'visible';
  pose(k,S.coupe.includes(k)?k+'2':chocs[k]>n?k+'_choc':S.soin[k]?k+'_gai':k)}
 const s=JSON.stringify([S.soin,S.out]); if(s!==faits){faits=s;qa('.pansement,.eclat',$('ventre')).forEach(e=>e.remove());
  for(const k in S.soin)if(!S.out.includes(k)){const[x,y]=CENTRES[k];if(S.soin[k]==='ruban'){const e=document.createElement('div');e.className='pansement';e.style.left=x+'%';e.style.top=y+(k==='intestin'?0:-6)+'%';$('ventre').append(e)}else[[-9,-6],[6,-9],[8,3]].forEach(([a,b],i)=>{const e=document.createElement('div');e.className='eclat';e.style.left=x+a+'%';e.style.top=y+b+'%';e.style.animationDelay=-i*.5+'s';$('ventre').append(e)})}}
 const f=$('main'),o=S.main; q('i',f).style.backgroundImage=o?`url(img/o_${o}.webp)`:'none'; q('b',f).textContent=o?OUTILS[o].nom+(S.sale[o]?' (sale)':''):'Rien en main';q('small',f).textContent=o?GESTES[OUTILS[o].acte]:'Demande l’outil de l’étape '+(S.etape+1)+'.';
}
// le ventre bouge quand le patient chante ou se réveille
(function bouge(t){requestAnimationFrame(bouge); if(!S||S.ph!=='jeu')return; dodoVu+=(S.dodo-dodoVu)*.12;
 if(poste==='chir'){const a=dodoVu<32?(32-dodoVu)/32:0,r=.35+a*6;$('ventre').style.transform=$('trace').style.transform=`translate(${Math.sin(t/(a?170:900))*r}px,${Math.cos(t/(a?230:1100))*r}px) rotate(${Math.sin(t/300)*a*3}deg)`}
 if(poste==='anes'){$('jauge').firstElementChild.style.left=Math.max(3,Math.min(97,dodoVu))+'%';ecg(t)}
 if(chant)chanter();
})(0);
let g=null; const champ=$('champ'),ligne=q('#trace polyline'),outil=$('outil');
const pos=e=>{const r=champ.getBoundingClientRect();return[(e.clientX-r.left-Z.x)/Z.d,(e.clientY-r.top-Z.y)/Z.d,e.clientX-r.left,e.clientY-r.top]};
const sous=(x,y)=>{const i=x*48|0,j=y*48|0;if(i<0||j<0||i>47||j>47)return null;return DESSUS.find(k=>!S.out.includes(k)&&!S.coupe.includes(k)&&!(im[k]&&im[k].classList.contains('dehors'))&&MASQUE[k][j*48+i])||null};
function lacher(){if(!g)return;const h=g;g=null;ligne.setAttribute('points','');outil.style.display='none';if(h.c&&h.a==='retirer'){const e=im[h.c];if(e&&!e.classList.contains('dehors')){e.classList.add('retour');e.style.transform='';setTimeout(()=>e.classList.remove('retour'),320)}}}
champ.addEventListener('pointerdown',e=>{
 e.preventDefault(); Son.reveil(); if(!S||S.ph!=='jeu'||gantsFin)return;
 if(e.target.classList.contains('glu')){frotte(e);return}
 if(zone(S.dodo)==='coeur')return toast('Là-dedans aussi, tout le monde dort. Du café !','mal');
 if(!S.main)return toast('Il te faut d’abord un outil.'); const acte=OUTILS[S.main].acte;
 const[x,y,X,Y]=pos(e),c=sous(x,y); try{champ.setPointerCapture(e.pointerId)}catch(z){}
 g={a:acte,c:acte==='couper'?null:c,x,y,X,Y,x0:x,y0:y,l:0,par:{},pts:[],id:e.pointerId}; if(acte==='retirer'&&!im[c]){g.c=null;if(c==='intestin')toast('Le boyau est attaché. Heureusement.')}
 outil.src='img/o_'+S.main+'.webp';outil.style.display='block';suivre(X,Y); if(g.c)Son.joue('tire');
});
const suivre=(X,Y)=>outil.style.transform=`translate(${X-30}px,${Y-100}px)`;
champ.addEventListener('pointermove',e=>{
 if(frot&&e.pointerId===frot.id){frotte(e);return} if(!g||e.pointerId!==g.id)return; const[x,y,X,Y]=pos(e),d=Math.hypot(x-g.x,y-g.y);suivre(X,Y);
 if(g.a==='couper'){g.pts.push(x*100+','+y*100);ligne.setAttribute('points',g.pts.slice(-24).join(' '));const n=Math.max(1,Math.ceil(d*60));for(let i=1;i<=n;i++){const c=sous(g.x+(x-g.x)*i/n,g.y+(y-g.y)*i/n);if(c)g.par[c]=(g.par[c]||0)+d/n}
  const c=Object.keys(g.par).find(k=>g.par[k]>(k==='veine'||k==='artere'?.045:.15));if(c){Son.joue('coupe');agir('geste',{a:'couper',c});lacher()}}
 else if(g.a==='retirer'&&g.c){const el=im[g.c],b=BOITES[el.dataset.f];if(S.dodo<20&&Math.random()<.03){toast('Oups, ça glisse quand il gigote.');lacher();return}
  el.style.transform=`translate(${(x-g.x0)*1e4/b[2]}%,${(y-g.y0)*1e4/b[3]}%) scale(1.08)`;
  if(Math.hypot(x-.5,y-.5)>.40){const c=g.c;el.classList.add('dehors');el.style.transform=`translate(${(x-.5)*4e4/b[2]}%,${(y-.5)*4e4/b[3]}%) rotate(200deg)`;g.c=null;agir('geste',{a:'retirer',c});lacher();setTimeout(()=>{el.style.visibility=S&&S.out.includes(c)?'hidden':'visible';el.classList.remove('dehors');el.style.transform=''},900)}}
 else if(g.a==='soigner'&&g.c){if(sous(x,y)===g.c)g.l+=d;im[g.c]&&(im[g.c].style.transform=`rotate(${Math.sin(g.l*40)*5}deg)`);if(g.l>.75){const c=g.c;if(im[c])im[c].style.transform='';agir('geste',{a:'soigner',c});Son.joue('lave');lacher()}}
 if(g){g.x=x;g.y=y}
});
for(const t of['pointerup','pointercancel'])champ.addEventListener(t,e=>{if(frot&&e.pointerId===frot.id)frot=null;if(g&&e.pointerId===g.id){if(g.a==='soigner'&&im[g.c])im[g.c].style.transform='';lacher()}});
let frot=null;
function gluer(){for(let i=0;i<2;i++){const e=document.createElement('div');e.className='glu';e.dataset.v=1;e.style.left=5+Math.random()*50+'%';e.style.top=5+Math.random()*45+'%';e.style.rotate=Math.random()*360+'deg';if(i)e.style.backgroundImage='url(img/o_glu2.webp)';champ.append(e)}setTimeout(()=>toast('Beurk ! Frotte l’écran avec ton doigt.'),2700)}
function frotte(e){if(!frot)frot={id:e.pointerId,x:e.clientX,y:e.clientY};const d=Math.hypot(e.clientX-frot.x,e.clientY-frot.y);frot.x=e.clientX;frot.y=e.clientY;const el=document.elementsFromPoint(e.clientX,e.clientY).find(k=>k.classList.contains('glu'));if(!el)return;el.dataset.v-=d/420;el.style.opacity=Math.max(.15,el.dataset.v);if(el.dataset.v<=0)el.remove()}
function vide(){qa('.glu').forEach(e=>e.remove());faits='';for(const k in chocs)delete chocs[k];for(const k of ORDRE){im[k].style.transform='';im[k].className=''}}

/* ---------- instrumentiste ---------- */
let ordreVu='';
function dInst(){
 const o=S.ordre.join();if(o!==ordreVu){ordreVu=o;$('plateau').replaceChildren(...S.ordre.map(k=>{const b=document.createElement('button'),i=document.createElement('i'),u=document.createElement('u'),s=document.createElement('span');b.className='o';b.dataset.o=k;i.style.backgroundImage=`url(img/o_${k}.webp)`;s.textContent=OUTILS[k].nom;b.append(i,u,s);b.onclick=()=>{choisi=k;Son.joue('passe');dInst()};return b}))}
 qa('.o').forEach(b=>{const k=b.dataset.o;b.classList.toggle('sale',!!S.sale[k]);b.classList.toggle('sorti',S.main===k);b.classList.toggle('choisi',choisi===k)});
 const dispo=choisi&&S.main!==choisi; $('laver').disabled=!dispo||!S.sale[choisi]; $('passer').disabled=!dispo; $('quoi').textContent=!choisi?'choisis un outil':S.main===choisi?'il l’a déjà en main':S.sale[choisi]?'attention, il est sale':'il est propre';
}
let lav=0; const finLav=()=>{clearTimeout(lav);$('laver').classList.remove('tenu')};
$('laver').addEventListener('pointerdown',()=>{if($('laver').disabled)return;Son.reveil();const k=choisi;$('laver').classList.add('tenu');Son.bruit(1.2,1400,.12,2600);clearTimeout(lav);lav=setTimeout(()=>{agir('laver',k);finLav()},1300)});
for(const t of['pointerup','pointerleave','pointercancel'])$('laver').addEventListener(t,finLav);
$('passer').onclick=()=>{if(choisi){agir('passer',choisi);toast('Outil envoyé !')}};

/* ---------- anesthésiste ---------- */
let ta='',dernier=0,note=0;
function dAnes(z){
 const im0={chante:'tete_chante',reveil:'tete_reveil',dodo:'tete_dodo',coeur:'tete_dodo',dort:'tete_dort'}[z];
 if(ta!==z){ta=z;const e=$('tete');e.className=z;e.style.backgroundImage=`url(img/${im0}.webp)`;q('.bulle').textContent={chante:'« Au clair de la luuune… »',reveil:'« C’est-tu bientôt fini ? »',dodo:'« Zzz… maman… zzz »',coeur:'« … »',dort:'« Zzz »'}[z]}
 $('cafe').disabled=S.cafe>0;q('#cafe span').textContent=S.cafe>0?'La machine chauffe… '+Math.ceil(S.cafe):'Café d’urgence';
 const n=Date.now(); if(z==='chante'&&!chant&&n-dernier>620){dernier=n;Son.voix(AIR[note%11]*.75*(1+(Math.random()-.5)*.09),.55,.35);note++}
}
const gz=x=>{if((!!S?.gaz)!==!!x||x){agir('gaz',x)}$('gaz').classList.toggle('tenu',!!x)};
$('gaz').addEventListener('pointerdown',e=>{Son.reveil();try{$('gaz').setPointerCapture(e.pointerId)}catch(z){}Son.bruit(1.1,2600,.1,1500);gazT=1;gz(1)}); let gazT=0;
for(const t of['pointerup','pointercancel','lostpointercapture'])$('gaz').addEventListener(t,()=>{if(gazT){gazT=0;gz(0)}});
$('cafe').onclick=()=>agir('cafe');
const cx=$('ecg').getContext('2d');
function ecg(t){const w=720,h=140;cx.clearRect(0,0,w,h);const p=dodoVu>92?2600:dodoVu>74?1500:dodoVu<32?480:900,a=dodoVu>92?.35:1;cx.strokeStyle='#4dffa0';cx.lineWidth=5;cx.lineJoin='round';cx.shadowColor='#4dffa0';cx.shadowBlur=14;cx.beginPath();
 for(let x=0;x<=w;x+=5){const u=(((t-(w-x)*4)%p)+p)%p/320;let y=0;if(u<1){y=u<.18?Math.sin(u/.18*Math.PI)*.18:u<.3?0:u<.38?-(u-.3)*2:u<.5?-.16+(u-.38)*9:u<.64?.92-(u-.5)*10:u<.72?-.48+(u-.64)*6:0}cx[x?'lineTo':'moveTo'](x,h*.58-y*h*.46*a)}cx.stroke();
 const b=Math.floor(t/p);if(b!==ecg.b){ecg.b=b;Son.ton(dodoVu>74?500:880,.07,'sine',.05)}}
let chant=null; const BAT=620;
$('berce').onclick=()=>{Son.reveil();if(S.berce>0)return toast('Laisse-le savourer un peu.');$('chanson').hidden=false;$('juste').textContent='';$('paroles').replaceChildren(...PAROLES.map(s=>{const e=document.createElement('span');e.textContent=s;return e}));chant={t0:performance.now()+BAT*3,ok:Array(11).fill(0),bat:-9}};
function chanter(){const n=(performance.now()-chant.t0)/BAT,b=Math.floor(n+.5);if(b!==chant.bat){chant.bat=b;const L=$('paroles').children;[...L].forEach((e,i)=>e.className=(chant.ok[i]?'ok':i<b-0?'non':'')+(i===b?' cou':''));if(b<0)$('juste').textContent='Prépare ta voix… '+-b;else if(b===0)$('juste').textContent='';Son.ton(b<0?700:220,.05,'sine',.08);if(b>11){const k=chant.ok.filter(Boolean).length;chant=null;$('chanson').hidden=true;agir('berce',k)}}}
$('syll').addEventListener('pointerdown',()=>{if(!chant)return;Son.reveil();const n=(performance.now()-chant.t0)/BAT,i=Math.round(n),bon=i>=0&&i<11&&!chant.ok[i]&&Math.abs(n-i)<.36;if(bon){chant.ok[i]=1;$('paroles').children[i].className='ok';$('juste').textContent=['Oui !','Quelle voix !','Il sourit.'][i%3];Son.voix(AIR[i],.5,.5)}else{$('juste').textContent='Aïe, mes oreilles.';Son.voix(AIR[Math.max(0,Math.min(10,i))]*1.07,.3,.5)}});

/* ---------- interne ---------- */
let pageVue='',etapeVue=-1;
function dInte(){
 // le manuel suit l'opération ; on peut regarder d'avance pour préparer l'outil
 if(etapeVue!==S.etape){etapeVue=S.etape;pageI=Math.min(S.etape,S.plan.length-1)}
 const cle=pageI+'|'+S.etape+'|'+S.plan.map(e=>e.c+e.o).join(); if(cle!==pageVue){pageVue=cle; const p=page(S,pageI),f=$('folio');
  f.textContent='Étape '+(pageI+1)+' de '+S.plan.length+(pageI===S.etape?' : maintenant':pageI<S.etape?' : déjà fait':' : plus tard'); f.className=pageI===S.etape?'ici':'';
  $('p1').textContent=p.t; q('#p2 b').textContent=OUTILS[p.o].nom; q('#p2 i').style.backgroundImage=`url(img/o_${p.o}.webp)`;
  const c=q('.film ellipse'),[x,y]=CENTRES[p.c],[a,b]={intestin:[38,15],grillepain:[20,17],canard:[11,12],veine:[17,16],artere:[17,16]}[p.c]||[17,16]; for(const[k,v]of[['cx',(x-10)/.8],['cy',(y-10)/.8],['rx',a],['ry',b]])c.setAttribute(k,v);
  const e=q('.feuille');e.classList.remove('tourne');e.offsetWidth;e.classList.add('tourne')}
 $('prec').disabled=pageI===0;$('suiv').disabled=pageI===S.plan.length-1;
}
$('prec').onclick=()=>{pageI=Math.max(0,pageI-1);Son.bruit(.15,3000,.12);dInte()};$('suiv').onclick=()=>{pageI=Math.min(S.plan.length-1,pageI+1);Son.bruit(.15,3000,.12);dInte()};

/* ---------- opération réaliste : appendicectomie ---------- */
const AIDE2={chir:'Prends l’instrument qu’on te donne, puis fais le geste à l’endroit annoncé par l’interne.',
 inst:'Donne l’instrument demandé, et compte les compresses avant la fermeture.',
 anes:'Garde le patient endormi, relâché et stable. Les cibles sont écrites sous chaque chiffre.',
 inte:'Lis le temps opératoire à voix haute, et tiens les écarteurs pendant que le chirurgien travaille.'};
const app=()=>!!S&&S.op==='app', sec=p=>p&&app()?p+'2':p;
const etA=()=>S.plan[S.etape]||null;
function suture(){const[a,b]=[AP_A,AP_B],d=[(b[0]-a[0])/8,(b[1]-a[1])/8],n=[-d[1]*.55,d[0]*.55];let s='';
 for(let i=1;i<8;i++){const x=a[0]+d[0]*i,y=a[1]+d[1]*i;s+=`M${(x-n[0]).toFixed(1)} ${(y-n[1]).toFixed(1)}L${(x+n[0]).toFixed(1)} ${(y+n[1]).toFixed(1)}`}
 return s}
function dChir2(){
 const e=etA(),fini=!e,f=fini?0:e.f,ov=fini?[]:(e.ov||[]),P=$('plaie');
 $('sang').style.opacity=S.sang||0;
 const cle=f+'|'+ov.join()+'|'+S.etape+'|'+(S.main||'')+fini;
 if(cle===vueApp)return; vueApp=cle;
 q('.f',P).src='img/ap/a'+f+'.webp';
 [q('.v1',P),q('.v2',P)].forEach((el,i)=>{if(ov[i]){el.src='img/ap/'+ov[i]+'.webp';el.style.display='block'}else el.style.display='none'});
 const av=S.plan[S.etape-1];
 q('.su path',P).setAttribute('d',fini||(av&&av.o==='porte')?suture():'');
 const o=S.main,m=$('main2'); q('i',m).style.backgroundImage=o?`url(img/ap/i_${o}.webp)`:'none';
 q('b',m).textContent=o?AP_OUTILS[o].nom:'Rien en main';
 q('small',m).textContent=fini?'Intervention terminée. L’anesthésiste réveille le patient.':o?AP_GESTE[AP_OUTILS[o].g]:'Demande l’instrument du temps en cours.';
}
{const ch=$('champ2'),pl=$('plaie'),tr=q('#tr2 polyline'),ou=$('out2');
 const pc=e=>{const r=pl.getBoundingClientRect();return[(e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100]};
 ch.addEventListener('pointerdown',e=>{e.preventDefault();Son.reveil();
  if(!app()||S.ph!=='jeu'||gantsFin||poste!=='chir')return;
  if(!S.main)return toast('Rien en main. Demande l’instrument.');
  const a=pc(e);G2={a,b:a,l:0,z:0,dir:null,pts:[a],id:e.pointerId};
  try{ch.setPointerCapture(e.pointerId)}catch(x){}
  ou.src='img/ap/i_'+S.main+'.webp';ou.style.display='block';const r=ch.getBoundingClientRect();ou.style.transform=`translate(${e.clientX-r.left-26}px,${e.clientY-r.top-86}px)`;Son.joue('tire')});
 ch.addEventListener('pointermove',e=>{if(!G2||e.pointerId!==G2.id)return;const p=pc(e),d=Math.hypot(p[0]-G2.b[0],p[1]-G2.b[1]);
  const r=ch.getBoundingClientRect();ou.style.transform=`translate(${e.clientX-r.left-26}px,${e.clientY-r.top-86}px)`;
  if(d<1.2)return; G2.l+=d; const dir=[(p[0]-G2.b[0])/d,(p[1]-G2.b[1])/d];
  if(G2.dir&&d>2.5&&G2.dir[0]*dir[0]+G2.dir[1]*dir[1]<-.15)G2.z++;
  if(d>2.5)G2.dir=dir; G2.b=p;G2.pts.push(p);tr.setAttribute('points',G2.pts.slice(-40).map(v=>v[0]+','+v[1]).join(' '))});
 const fini=()=>{if(!G2)return;const g=G2;G2=null;tr.setAttribute('points','');ou.style.display='none';
  if(g.l>3||true)agir('geste',{a:g.a,b:g.b,l:Math.round(g.l),z:g.z})};
 for(const k of['pointerup','pointercancel'])ch.addEventListener(k,e=>{if(G2&&e.pointerId===G2.id)fini()});}
/* instrumentiste */
let trayVu='';
function dInst2(){
 const o=S.ordre.join();
 if(o!==trayVu){trayVu=o;$('tray').replaceChildren(...S.ordre.map(k=>{const b=document.createElement('button'),i=document.createElement('i'),s=document.createElement('span');
  b.className='it';b.dataset.i=k;i.style.backgroundImage=`url(img/ap/i_${k}.webp)`;s.textContent=AP_OUTILS[k].nom;b.append(i,s);
  b.onclick=()=>{choisi=k;Son.joue('passe');dInst2()};return b}))}
 qa('.it').forEach(b=>{b.classList.toggle('pris',choisi===b.dataset.i);b.classList.toggle('sorti',S.main===b.dataset.i)});
 const e=etA(),cpt=e&&e.g==='compte';
 $('comptoir').hidden=!cpt; $('passer2').disabled=!choisi||S.main===choisi;
 $('quoi2').textContent=!choisi?'choisis un instrument':S.main===choisi?'il l’a déjà en main':AP_OUTILS[choisi].nom;
 if(cpt&&$('gazes').children.length!==S.comp){compte0=0;$('gazes').replaceChildren(...Array.from({length:S.comp},()=>{const g=document.createElement('div');g.className='gz';
  g.onclick=()=>{if(!g.classList.contains('vu')){g.classList.add('vu');compte0++;Son.joue('passe');q('#comptoir p').textContent='Compresses comptées : '+compte0}};return g}));q('#comptoir p').textContent='Compte les compresses sorties du champ.'}
}
$('passer2').onclick=()=>{if(choisi){agir('passer',choisi);toast('Instrument passé.')}};
$('c_ok').onclick=()=>agir('compte','ok');
$('c_no').onclick=()=>agir('compte','manque');
/* anesthésiste */
const CHIF=[['bis','BIS','cible 40 à 60',a=>a.bis>62||a.bis<30],['pam','PA moyenne','mmHg, cible > 65',a=>a.pam<65||a.pam>110],
 ['fc','Pouls','/min, cible 50 à 90',a=>a.fc<50||a.fc>95],['co2','EtCO₂','mmHg, cible 35 à 45',a=>a.co2<33||a.co2>46],
 ['spo2','SpO₂','%, cible > 94',a=>a.spo2<94],['tof','TOF','réponses, 0 à 1 pendant les gestes',a=>a.tof>1]];
let chifs=null;
function dAnes2(){const a=S.an;
 if(!chifs){chifs={};$('chiffres').replaceChildren(...CHIF.map(([k,n,u])=>{const d=document.createElement('div');d.className='ch';
  const s=document.createElement('small'),b=document.createElement('b'),y=document.createElement('u');s.textContent=n;y.textContent=u;d.append(s,b,y);chifs[k]=d;return d}))}
 for(const[k,n,u,al]of CHIF){const d=chifs[k];q('b',d).textContent=k==='tof'?a.tof.toFixed(0):Math.round(a[k]);d.classList.toggle('al',al(a))}
 $('vsevo').textContent=a.sevo.toFixed(2).replace('.',',')+' %'; $('vfr').textContent=a.fr+' /min';
 if(document.activeElement!==$('sevo'))$('sevo').value=a.sevo; if(document.activeElement!==$('fr'))$('fr').value=a.fr;
 const t=!etA(); $('extube').disabled=!t; $('antag').disabled=!!a.antag;
 $('opio').disabled=a.op>.75;
 ecg2();
}
{const c=$('ecg2').getContext('2d');let bat=0;
 window.ecg2=function(){const w=720,h=150,a=S.an,p=60000/Math.max(35,a.fc),t=performance.now();
  c.clearRect(0,0,w,h);c.strokeStyle=a.pam<65?'#ff6a4d':'#7ef0b4';c.lineWidth=4;c.lineJoin='round';c.shadowColor=c.strokeStyle;c.shadowBlur=10;c.beginPath();
  for(let x=0;x<=w;x+=4){const u=(((t-(w-x)*4)%p)+p)%p/330;let y=0;
   if(u<1)y=u<.18?Math.sin(u/.18*Math.PI)*.16:u<.3?0:u<.38?-(u-.3)*2:u<.5?-.16+(u-.38)*9:u<.64?.92-(u-.5)*10:u<.72?-.48+(u-.64)*6:0;
   c[x?'lineTo':'moveTo'](x,h*.55-y*h*.42)}
  c.stroke();const b=Math.floor(t/p);if(b!==bat){bat=b;Son.ton(a.spo2<94?620:980,.05,'sine',.045)}}}
{const env=(k,v)=>agir('anes',[k,v]);let der=0;
 $('sevo').addEventListener('input',e=>{const n=Date.now();if(n-der<140)return;der=n;env('sevo',+e.target.value)});
 $('sevo').addEventListener('change',e=>env('sevo',+e.target.value));
 $('fr').addEventListener('input',e=>env('fr',+e.target.value));
 $('opio').onclick=()=>env('op');$('curare').onclick=()=>env('cur');$('ephed').onclick=()=>env('ephe');
 $('antag').onclick=()=>env('antag');$('extube').onclick=()=>env('extube');}
/* interne */
let vu2='';
function dInte2(){
 if(etapeVue!==S.etape){etapeVue=S.etape;pageI=Math.min(S.etape,S.plan.length-1)}
 const cle=pageI+'|'+S.etape+'|'+S.plan.length;
 if(cle!==vu2){vu2=cle;const e=S.plan[pageI],f=$('folio2');
  f.textContent='Temps '+(pageI+1)+' sur '+S.plan.length+(pageI===S.etape?' : maintenant':pageI<S.etape?' : fait':' : plus tard');
  f.className=pageI===S.etape?'ici':'';
  $('t1').textContent=e.t; $('t3').textContent=e.a;
  $('t2').hidden=!e.o; if(e.o)q('#t2 b').textContent=AP_OUTILS[e.o].nom;
  const F=q('#inte2 .film'); q('img.f',F).src='img/ap/a'+e.f+'.webp';
  [q('img.v1',F),q('img.v2',F)].forEach((el,i)=>{const o=(e.ov||[])[i];if(o){el.src='img/ap/'+o+'.webp';el.style.display='block'}else el.style.display='none'});
  const g=e.o?AP_OUTILS[e.o].g:null,z=e.z;
  q('#t4',document).textContent=g?'Geste : '+AP_COURT[g]+', à l’endroit marqué en rouge.':'';
  q('svg',F).innerHTML=marque(g,z);
  const p=q('#inte2 .feuille');p.classList.remove('tourne');p.offsetWidth;p.classList.add('tourne')}
 $('prec2').disabled=pageI===0;$('suiv2').disabled=pageI===S.plan.length-1;
 $('ecarte').classList.toggle('tenu',!!S.ecarte);
}
$('prec2').onclick=()=>{pageI=Math.max(0,pageI-1);vu2='';Son.bruit(.15,3000,.12);dInte2()};
$('suiv2').onclick=()=>{pageI=Math.min(S.plan.length-1,pageI+1);vu2='';Son.bruit(.15,3000,.12);dInte2()};
{const b=$('ecarte');b.addEventListener('pointerdown',e=>{Son.reveil();try{b.setPointerCapture(e.pointerId)}catch(x){}agir('ecarte',1);b.classList.add('tenu')});
 for(const k of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(k,()=>{agir('ecarte',0);b.classList.remove('tenu')});}
function marque(g,z){
 if(!g||!z||!z.length)return '';
 const[a,b]=z.length>1?z:[z[0],z[0]], seg=a[0]!==b[0]||a[1]!==b[1];
 const pt=(p,r)=>`<circle cx="${p[0]}" cy="${p[1]}" r="${r}"/>`;
 if(seg){const u=[(b[0]-a[0]),(b[1]-a[1])],L=Math.hypot(...u),n=[-u[1]/L*3.1,u[0]/L*3.1];
  if(g==='couture'){const N=9;let d=`M${a[0]+n[0]*.8} ${a[1]+n[1]*.8}`;
   for(let i=1;i<=N;i++){const t=i/N,s=i%2?-1:1;d+=`L${a[0]+u[0]*t+n[0]*s*.8} ${a[1]+u[1]*t+n[1]*s*.8}`}
   return `<path class="guide" d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}"/><path d="${d}"/>`+pt(a,1.6)+pt(b,1.6)}
  return `<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}"/>`+pt(a,2)+pt(b,2)}
 const c=a, R=g==='frotte'?8:6.5;
 let s=`<circle cx="${c[0]}" cy="${c[1]}" r="${R}"${g==='frotte'?' class="bat"':''}/>`;
 if(g==='pointe')s+=`<path d="M${c[0]-3.4} ${c[1]}h6.8M${c[0]} ${c[1]-3.4}v6.8"/>`;
 if(g==='tire'){const d=[c[0]-50,c[1]-52],L=Math.hypot(d[0],d[1])||1,u=[d[0]/L,d[1]/L],
  p1=[c[0]+u[0]*8,c[1]+u[1]*8],p2=[c[0]+u[0]*20,c[1]+u[1]*20];
  s+=`<path d="M${p1[0]} ${p1[1]}L${p2[0]} ${p2[1]}"/><path class="plein" d="M${p2[0]+u[0]*4} ${p2[1]+u[1]*4}L${p2[0]-u[1]*2.6} ${p2[1]+u[0]*2.6}L${p2[0]+u[1]*2.6} ${p2[1]-u[0]*2.6}Z"/>`}
 return s}
/* compte rendu */
function bilanApp(){montre('fin');clearTimeout(tt);$('toast').className='';
 $('verdict').textContent=S.ok?'Intervention terminée':'Temps écoulé';
 const e=$('etoiles');e.replaceChildren();for(let i=0;i<5;i++){const s=document.createElement(i<S.note?'b':'i');s.textContent='★';e.append(s)}
 const d=Math.round(AP_DUREE-S.t),f=Object.entries(S.fx);
 $('bilan').textContent=(S.niv?'Mode avec complications. ':'')+(S.ok?`Appendicectomie par voie de McBurney. Durée : ${(d/60|0)} min ${d%60} s. ${S.etape} temps opératoires sur ${S.plan.length}.`
  :`Intervention interrompue : ${S.etape} temps sur ${S.plan.length}.`)+(f.length?' Incidents notés :':' Aucun incident noté.');
 $('effets').replaceChildren(...f.map(([k,n])=>{const l=document.createElement('li');l.textContent=(AP_FX[k]||k)+(n>1?` (${n} fois)`:'');return l}));
 $('rejouer').hidden=!M;$('attends').textContent=M?'':'L’autre téléphone peut relancer une intervention.'}

/* ---------- fin ---------- */
function bilan(){if(S.op==='app')return bilanApp();montre('fin');clearTimeout(tt);$('toast').className='';$('verdict').textContent=S.ok?'M. Tremblay est vivant !':'Votre quart est fini.';const e=$('etoiles');e.replaceChildren();for(let i=0;i<5;i++){const s=document.createElement(i<S.note?'b':'i');s.textContent='★';e.append(s)}
 const t=Math.round(300-S.t),f=Object.entries(S.fx);$('bilan').textContent=S.ok?`Grille-pain retiré en ${t>59?(t/60|0)+' min ':''}${t%60} s. ${f.length?'Effets secondaires observés\u00a0:':'Aucun effet secondaire. L’équipe demande une contre-expertise.'}`:`Le patient va bien, le grille-pain aussi. ${S.etape} étapes faites sur ${S.plan.length}.`;
 $('effets').replaceChildren(...f.map(([k,n])=>{const l=document.createElement('li');l.textContent=EFFETS[k]+(n>1?` (${n} fois)`:'');return l}));$('rejouer').hidden=!M;$('attends').textContent=M?'':'L’autre téléphone peut appeler un nouveau patient.'}
document.addEventListener('pointerdown',()=>Son.reveil(),{passive:true}); document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('gesturestart',e=>e.preventDefault());
let veille=null;setInterval(async()=>{if(S&&S.ph==='jeu'&&!veille&&navigator.wakeLock&&document.visibilityState==='visible')try{veille=await navigator.wakeLock.request('screen');veille.onrelease=()=>veille=null}catch(e){veille=1}},4000);
window.__essai={get S(){return S},get poste(){return poste},get M(){return M},get Z(){return Z}};
}

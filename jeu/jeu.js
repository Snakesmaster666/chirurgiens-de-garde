{
const $=i=>document.getElementById(i), q=(s,e=document)=>e.querySelector(s), qa=(s,e=document)=>[...e.querySelectorAll(s)];
const NOMS={chir:'Chirurgien',inst:'Instrumentiste',anes:'Anesthésiste',inte:'Interne'}, ONG={chir:'Chirurgien',inst:'Outils',anes:'Anesthésie',inte:'Manuel'};
const AIDE={chir:'Attends l’outil, puis fais le geste sur la cible annoncée par le manuel.',inst:'Demande quel outil il faut. S’il est sale, lave-le, puis passe-le.',anes:'Garde l’aiguille dans le vert : gaz, berceuse ou café.',inte:'Lis l’étape à voix haute : la cible, puis l’outil. La radio montre où c’est.'};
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
 clearTimeout(t); if(reseau){$('creer').disabled=$('joindre').disabled=false;$('etat').textContent='Prêt à jouer, de 2 à 4 téléphones. Version 2'}
 else $('etat').textContent='Pas de connexion entre téléphones ici. L’entraînement marche quand même.';
})();
function agir(a,x){ if(M){M.agir(moi,a,x);publier();return} file.push([++q0,a,x]);file=file.slice(-10);salle.dire({q:file}); }
function publier(){const v=M.vue();salle.dire({h:1,s:v});recevoir(v)}
async function entrer(c,hote){
 if(occupe)return; occupe=true;
 Son.reveil(); mem.mets('cdg-nom',nom()); code=c; file=[];q0=0;vuEv=-1;S=null;perdu=0;pairsVus={};
 $('etat').textContent='On ouvre la salle d’opération…';
 try{salle=seul?Reseau.local():await reseau(c,hote)}catch(e){occupe=false;if(e.message==='pris')return entrer(nouveau(),true);$('etat').textContent='La salle ne répond pas. Réessaie dans un instant.';return}
 occupe=false; moi=salle.moi; M=hote?new Moteur():null; const faits={};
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
 if(seul){M.S.noms.moi=nom();M.commencer(['moi'],true);publier()}
}
function attente(){$('consigne').textContent='On cherche la partie…';$('joueurs').replaceChildren();$('partir').hidden=$('inviter').hidden=true}
function sortir(m){clearInterval(boucle);if(salle)salle.quitter();salle=M=S=null;poste=null;seul=false;montre('titre');$('etat').textContent=m||(reseau?'Prêt à jouer, de 2 à 4 téléphones. Version 2':'')}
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
$('partir').onclick=$('rejouer').onclick=()=>{if(!M)return;const j=[moi,...Object.keys(pairsVus).filter(k=>k!==moi)];M.commencer(seul?['moi']:j,seul);publier()};

/* ---------- réception de l'état ---------- */
function recevoir(s){
 const avant=S&&S.ph; S=s; if(M)M.S.noms[moi]=nom();
 if(vuEv<0)vuEv=s.ph==='jeu'&&s.ev.length&&s.ev[s.ev.length-1].k!=='debut'?s.ev[s.ev.length-1].n:0;
 if(s.ph==='salon'){montre('salon');const j=Object.entries(s.noms);$('joueurs').replaceChildren(...j.map(([k,n])=>{const l=document.createElement('li');l.textContent=n+(k===moi?' (toi)':'');return l}));
  $('partir').hidden=!M;$('inviter').hidden=!(internet&&M);$('partir').disabled=j.length<2;$('consigne').textContent=M?(j.length<2?'Donne ce code à l’autre joueur.':'Tout le monde est là ? On y va.'):'C’est l’autre téléphone qui commence l’opération.';return}
 for(const e of s.ev||[])if(e.n>vuEv){vuEv=e.n;evenement(e)}
 if(s.ph==='fin'){if(avant!=='fin'){poste=null;$('chanson').hidden=true;bilan()}return}
 if(avant!=='jeu'){montre('jeu');pageI=0;etapeVue=-1;pageVue='';choisi=null;vide();if(M===null||1)poste=null}
 const p=POSTES.find(k=>s.postes[k]===moi)||null; if(seul&&!p){}
 if(p!==poste)changer(p,avant!=='jeu'); dessiner();
}
function changer(p,debut){
 poste=p; qa('.poste').forEach(e=>e.classList.toggle('la',e.id===p)); $('chanson').hidden=true; chant=null; lacher(); 
 const g=$('gants'); g.hidden=false; const d=p?(debut?4500:seul?1000:2000):1e9; gantsFin=Date.now()+d;
 q('h2',g).textContent=p?(debut?'Ton poste : '+NOMS[p]:'Tu enfiles tes gants'):'Choisis un poste libre'; q('p',g).textContent=p?AIDE[p]:'Touche un onglet en bas.';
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
 const t=Math.ceil(S.t);$('temps').textContent=(t/60|0)+':'+String(t%60).padStart(2,'0'); $('nomposte').textContent=poste?NOMS[poste]:'Sans poste'; $('sous').textContent='Étape '+Math.min(S.etape+1,S.plan.length)+' de '+S.plan.length;
 const z=zone(S.dodo);
 qa('nav button').forEach(b=>{const k=b.dataset.p,o=S.postes[k];b.className=k===poste?'moi':o?'pris':k==='anes'&&z!=='dort'?'al':'';q('small',b).textContent=k===poste?'toi':o?(S.noms[o]||'pris'):'libre'});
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

/* ---------- fin ---------- */
function bilan(){montre('fin');clearTimeout(tt);$('toast').className='';$('verdict').textContent=S.ok?'M. Tremblay est vivant !':'Votre quart est fini.';const e=$('etoiles');e.replaceChildren();for(let i=0;i<5;i++){const s=document.createElement(i<S.note?'b':'i');s.textContent='★';e.append(s)}
 const t=Math.round(300-S.t),f=Object.entries(S.fx);$('bilan').textContent=S.ok?`Grille-pain retiré en ${t>59?(t/60|0)+' min ':''}${t%60} s. ${f.length?'Effets secondaires observés\u00a0:':'Aucun effet secondaire. L’équipe demande une contre-expertise.'}`:`Le patient va bien, le grille-pain aussi. ${S.etape} étapes faites sur ${S.plan.length}.`;
 $('effets').replaceChildren(...f.map(([k,n])=>{const l=document.createElement('li');l.textContent=EFFETS[k]+(n>1?` (${n} fois)`:'');return l}));$('rejouer').hidden=!M;$('attends').textContent=M?'':'L’autre téléphone peut appeler un nouveau patient.'}
document.addEventListener('pointerdown',()=>Son.reveil(),{passive:true}); document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('gesturestart',e=>e.preventDefault());
let veille=null;setInterval(async()=>{if(S&&S.ph==='jeu'&&!veille&&navigator.wakeLock&&document.visibilityState==='visible')try{veille=await navigator.wakeLock.request('screen');veille.onrelease=()=>veille=null}catch(e){veille=1}},4000);
window.__essai={get S(){return S},get poste(){return poste},get M(){return M},get Z(){return Z}};
}

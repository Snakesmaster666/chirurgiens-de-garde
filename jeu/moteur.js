/* Chirurgiens de garde : règles du jeu (aucun affichage ici).
   Un seul téléphone, celui qui crée la partie, fait tourner ce moteur. */
const OUTILS={
 pointu:{nom:'Le pointu',acte:'couper',vu:'un truc long et pas gentil',desc:['Celui qu’on ne prête pas aux enfants.','Le mince qui se croit fin.']},
 pince:{nom:'La pince vexée',acte:'retirer',vu:'un truc à deux branches',desc:['La chose à deux jambes.','Celle qui vous en veut encore.']},
 cuillere:{nom:'Cuillère officielle',acte:'retirer',vu:'un truc à soupe, décoré',desc:['Le diplômé de la soupe.','Celui qui a gagné une médaille.']},
 scie:{nom:'Scie sentimentale',acte:'couper',vu:'un truc avec des dents',desc:['Celui qui a du cœur et des dents.','Le romantique qui mord.']},
 ruban:{nom:'Ruban de confiance',acte:'soigner',vu:'un truc rond qui colle',desc:['Le rond du garagiste.','Celui qui s’attache trop vite.']},
 eponge:{nom:'Éponge à secrets',acte:'soigner',vu:'un truc jaune et mou',desc:['Le jaune qui a toujours soif.','Celle qui absorbe vos problèmes.']}
};
const CIBLES={
 gai:{nom:'le rose',desc:['le monsieur mou qui rit sans raison','le mou content'],fx:'Rit aux enterrements.'},
 triste:{nom:'le bleu',desc:['le petit monsieur mou qui a eu des nouvelles','le mou déçu'],fx:'Pleure devant les infopubs.'},
 blase:{nom:'le mauve',desc:['le mou qui attend la fin de son quart','celui que rien n’étonne'],fx:'Soupire en trois langues.'},
 intestin:{nom:'le boyau',desc:['le long corridor rose','la saucisse sans fin'],fx:'Digère seulement les jours pairs.'},
 canard:{nom:'le canard',desc:['le passager clandestin','celui qui flotte et qui n’a rien payé'],fx:'Fait coin-coin quand on appuie dessus.'},
 veine:{nom:'le tuyau bleu',desc:['le tuyau qui a froid','le tuyau couleur de lundi'],fx:'A toujours un pied froid, jamais le même.'},
 artere:{nom:'le tuyau rouge',desc:['le tuyau qui a honte','le tuyau couleur de colère'],fx:'Rougit quand on dit son nom.'},
 grillepain:{nom:'le grille-pain',desc:['la machine à déjeuner'],fx:'Sent le pain grillé quand il ment.'}
};
const EFFETS={sale:'Goûte le savon, mais pas assez.',outil:'Fait un bruit de vis en marchant.',reveil:'Se souvient de tout et le raconte.',coeur:'Ronfle même réveillé.',cafe:'Ne dormira plus avant le mois de mars.',temps:'Est reparti avec son grille-pain.'};
for(const k in CIBLES)EFFETS[k]=CIBLES[k].fx;
const PHRASES={
 couper:['Coupez {c}.','Séparez {c} de ses ambitions.'],
 retirer:['Retirez avec tendresse {c}.','Invitez {c} à sortir.'],
 soigner:['Réparez {c}, comme pour vrai.','Frottez {c} jusqu’à la confiance.'],
 radio:['Coupez le tuyau que montre la radio.']
};
const NOTES=['Attention : ne pas offenser {n}. Il se vengera.','Si {n} vous regarde, regardez ailleurs.','Ne regardez jamais {n} dans les yeux.','Lavez-vous les mains, ou celles d’un ami.','Si ça fait « pouet », c’est normal.','Ceci n’est pas un jouet. C’est un monsieur.'];
const DUREE=300, POSTES=['chir','inst','anes','inte'];

class Moteur{
 constructor(rnd=Math.random){this.r=rnd;this.n=0;this.S={ph:'salon',noms:{},postes:{}};}
 de(n){return Math.floor(this.r()*n)}
 pige(a){return a[this.de(a.length)]}
 melange(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=this.de(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
 ev(k,m,x){const S=this.S;(S.ev=S.ev||[]).push({n:++this.n,k,m,...x});if(S.ev.length>6)S.ev.shift();}
 fx(id){this.S.fx[id]=(this.S.fx[id]||0)+1}
 plan(){
  const organe=this.pige(['gai','triste','blase']), radio=this.pige(['veine','artere']), autre=radio==='veine'?'artere':'veine';
  const soins=this.melange(['gai','triste','blase','intestin']).slice(0,2);
  const e=(c,a,o,x={})=>({c,a,o:this.pige(o),d:this.de(2),p:this.de(2),q:this.de(2),t:this.de(NOTES.length),l:this.pige(['gai','triste','blase'].filter(k=>k!==c)),...x});
  const C=['pointu','scie'],R=['pince','cuillere'],G=['ruban','eponge'];
  let P=this.melange([e(radio,'couper',C,{radio:1}),e(autre,'couper',C),e('canard','retirer',R),e(soins[0],'soigner',G),e(soins[1],'soigner',G),e(organe,'retirer',R)]);
  // on soigne un organe avant de le sortir
  const i=P.findIndex(s=>s.a==='retirer'&&s.c===organe), j=P.findIndex(s=>s.a==='soigner'&&s.c===organe);
  if(j>i)[P[i],P[j]]=[P[j],P[i]];
  // on ne met jamais en garde contre un organe déjà sorti
  const k=P.findIndex(s=>s.a==='retirer'&&s.c===organe); P.push(e('grillepain','retirer',R));
  P.forEach((s,n)=>{if(n>k&&s.l===organe)s.l=['gai','triste','blase'].find(z=>z!==organe&&z!==s.c)});
  this.S.radio={c:radio,dos:this.r()<.5?1:0}; return P;
 }
 commencer(joueurs,solo){
  const noms=this.S.noms;
  this.S={ph:'jeu',noms,postes:{},solo:solo?1:0,t:DUREE,dodo:64,etape:0,fx:{},out:[],coupe:[],soin:{},main:null,sale:{scie:1,eponge:1},ordre:this.melange(Object.keys(OUTILS)),berce:0,cafe:0,gaz:0,ev:[]};
  this.S.plan=this.plan(); this.v=0; this.coup=0; this.atch=45+this.de(25); this.rev=0; this.cœur=0; this.err=0;
  const ordre=joueurs.length>=4?POSTES:joueurs.length===3?['chir','inst','inte']:['chir','inte'];
  joueurs.slice(0,4).forEach((p,i)=>this.S.postes[ordre[i]]=p);
  this.ev('debut','Le patient est prêt. Vous, on verra.');
 }
 partir(p){for(const k of POSTES)if(this.S.postes[k]===p){delete this.S.postes[k];if(k==='anes')this.S.gaz=0}}
 tient(p,k){return this.S.postes[k]===p}
 zone(){const d=this.S.dodo;return d<10?'reveil':d<32?'chante':d>92?'coeur':d>74?'dodo':'dort'}
 agir(p,a,x){
  const S=this.S; if(a==='nom'){S.noms[p]=String(x||'').slice(0,16);return}
  if(S.ph!=='jeu')return;
  if(a==='poste'){ if(!POSTES.includes(x)||(S.postes[x]&&S.postes[x]!==p))return; this.partir(p); S.postes[x]=p; return }
  if(a==='gaz'){ if(this.tient(p,'anes'))S.gaz=x?1:0; return }
  if(a==='berce'&&this.tient(p,'anes')){ const q=Math.max(0,Math.min(14,+x||0)); S.berce=q*1.4; this.ev('berce',q>7?'Quelle voix. Il est ému.':q>3?'Il dort, surtout par politesse.':'Même le moniteur a grimacé.'); return }
  if(a==='cafe'&&this.tient(p,'anes')&&S.cafe<=0){ S.cafe=12; this.coup=1.3; if(S.dodo<74)this.fx('cafe'); this.ev('cafe',S.dodo<74?'Il dormait très bien, pourtant.':'Un café bien tassé, par le nez.'); return }
  if(a==='laver'&&this.tient(p,'inst')&&S.sale[x]&&S.main!==x){ delete S.sale[x]; this.ev('lave',''); return }
  if(a==='passer'&&this.tient(p,'inst')&&Object.hasOwn(OUTILS,x)&&S.main!==x){ S.main=x; this.ev('passe','Reçu : '+OUTILS[x].vu+'.',{pour:'chir'}); return }
  if(a==='geste'&&x&&this.tient(p,'chir'))this.geste(x.a,x.c);
 }
 geste(a,c){
  const S=this.S,e=S.plan[S.etape],o=S.main; if(!e||!o||!Object.hasOwn(CIBLES,c)||OUTILS[o].acte!==a||this.err>0||S.out.includes(c)||S.coupe.includes(c)||this.zone()==='coeur')return;
  this.err=1;
  if(e.c===c&&e.a===a){
   if(e.o!==o){this.fx('outil');S.sale[o]=1;this.ev('rate','Bon endroit, mauvais outil. Ça a fait « crouïc ».',{c});return}
   if(S.sale[o]){this.fx('sale');}
   const sale=S.sale[o]; S.sale[o]=1; S.main=null; S.etape++;
   if(a==='couper')S.coupe.push(c); if(a==='retirer')S.out.push(c); if(a==='soigner')S.soin[c]=o;
   this.ev('ok',sale?'Réussi, mais l’outil était sale…':this.pige(['Beau travail, docteur.','C’est presque de la médecine.','Même le patient est surpris.','On dirait que vous l’avez déjà fait.']),{c});
   if(S.etape>=S.plan.length)this.finir(true);
   return;
  }
  this.fx(c); S.sale[o]=1;
  this.ev('faux',{gai:'Le rose ne rit plus.',triste:'Le bleu s’en doutait.',blase:'Le mauve a levé un sourcil. C’est grave.',canard:'Coin ?!',intestin:'Le boyau s’est noué.',veine:'Pas ce tuyau-là !',artere:'Pas ce tuyau-là !',grillepain:'Clac ! Les toasts ne sont pas prêtes.'}[c],{c,splat:1});
 }
 finir(ok){const S=this.S; if(!ok)this.fx('temps'); S.gaz=0; S.ph='fin'; S.ok=ok?1:0; const n=Object.values(S.fx).reduce((a,b)=>a+b,0); S.note=!ok?1:n<=1?5:n<=3?4:n<=6?3:2; this.ev('fin','')}
 tick(dt){
  const S=this.S; if(S.ph!=='jeu')return;
  S.t=Math.max(0,S.t-dt); this.err=Math.max(0,this.err-dt); S.cafe=Math.max(0,S.cafe-dt); S.berce=Math.max(0,S.berce-dt);
  if(S.postes.anes===undefined)S.gaz=0;
  const pente=(S.solo?.55:.85)+.45*S.etape/7; let but=S.gaz?13:S.berce>0?(S.dodo<45?3:0):-pente;
  if(this.coup>0){this.coup-=dt;but=-24}
  this.v+=(but-this.v)*Math.min(1,dt*(this.coup>0?6:1.6)); S.dodo=Math.max(0,Math.min(100,S.dodo+this.v*dt));
  const z=this.zone();
  if(z==='reveil'){this.rev+=dt; if(this.rev>3){this.rev=-7;this.fx('reveil');if(S.main){S.sale[S.main]=1;S.main=null;this.ev('reveil','Il a pris l’outil pour se gratter.')}else this.ev('reveil','Il demande si c’est bientôt fini.')}}else this.rev=Math.min(this.rev,0)+(this.rev<0?dt:0);
  if(z==='coeur'){this.cœur+=dt; if(this.cœur>2.5){this.cœur=-6;this.fx('coeur');this.ev('coeur','Bip… bip……… Du café, vite !')}}else this.cœur=0;
  this.atch-=dt; if(this.atch<=0){this.atch=50+this.de(30);S.ordre=this.melange(S.ordre);this.ev('atchoum','ATCHOUM !')}
  if(S.t<=0)this.finir(false);
 }
 vue(){const S=this.S;return JSON.parse(JSON.stringify(S,(k,v)=>typeof v==='number'?Math.round(v*10)/10:v))}
}
function page(S,i){const e=S.plan[i];if(!e)return null;const c=CIBLES[e.c].desc[e.d%CIBLES[e.c].desc.length];
 return{t:(e.radio?PHRASES.radio[0]:PHRASES[e.a][e.p].replace('{c}',c)),n:NOTES[e.t].replace('{n}',CIBLES[e.l].desc[1]),o:OUTILS[e.o].desc[e.q],radio:e.radio}}
if(typeof module!=='undefined')module.exports={Moteur,OUTILS,CIBLES,EFFETS,page,POSTES};

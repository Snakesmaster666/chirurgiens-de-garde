/* Appendicectomie par voie de McBurney : déroulé, instruments et surveillance.
   Opération réaliste, sans fantaisie. Un seul téléphone fait tourner ce moteur. */
const AP_OUTILS={
 bistouri:{nom:'Bistouri lame 10',g:'trait'},
 ciseaux:{nom:'Ciseaux de Mayo',g:'trait'},
 ecarteurs:{nom:'Écarteurs de Farabeuf',g:'tire'},
 kelly:{nom:'Pince de Kelly',g:'pointe'},
 babcock:{nom:'Pince de Babcock',g:'tire'},
 fil:{nom:'Fil résorbable 2-0',g:'frotte'},
 porte:{nom:'Porte-aiguille chargé',g:'couture'},
 tampon:{nom:'Tampon monté',g:'frotte'},
 aspi:{nom:'Aspirateur',g:'frotte'}
};
const AP_COURT={trait:'trace le trait',pointe:'pose la pince',frotte:'noue autour, sans lever le doigt',tire:'attrape, puis tire',couture:'coud en zigzag'};
const AP_GESTE={trait:'Trace le trait d’un seul geste, d’un bout à l’autre.',pointe:'Pose l’instrument sur la cible.',frotte:'Frotte la cible avec le doigt, sans lever.',tire:'Attrape, puis tire vers l’extérieur.',couture:'Zigzague le long du trait, d’un côté puis de l’autre.'};
/* repères dans l’image de la plaie, en % */
const AP_A=[23.9,28.9],AP_B=[76.8,72.8];
const AP_Z={base:[43.5,53.4],meso:[60.8,65.1],cecum:[70.4,54.9]};
const apSeg=(a,b)=>[[AP_A[0]+(AP_B[0]-AP_A[0])*a,AP_A[1]+(AP_B[1]-AP_A[1])*a],[AP_A[0]+(AP_B[0]-AP_A[0])*b,AP_A[1]+(AP_B[1]-AP_A[1])*b]];
const AP_ETAPES=[
 {t:'Incise la peau et le tissu sous-cutané.',o:'bistouri',z:apSeg(.03,.97),f:0,st:.95,
  a:'Incision oblique de 4 cm, centrée sur le point de McBurney : tiers externe de la ligne entre l’épine iliaque antéro-supérieure droite et l’ombilic.'},
 {t:'Ouvre l’aponévrose du grand oblique, dans le sens de ses fibres.',o:'ciseaux',z:apSeg(.06,.94),f:1,st:.5,
  a:'Les fibres du grand oblique descendent en dedans. On les suit, on ne les coupe pas en travers.'},
 {t:'Écarte le petit oblique et le transverse, sans les sectionner.',o:'ecarteurs',z:[[50,49],[50,49]],f:2,st:.5,
  a:'Dissociation des muscles, puis les écarteurs tiennent l’ouverture. C’est l’avantage de cette voie : aucun muscle n’est coupé.'},
 {t:'Ouvre le péritoine entre deux pinces.',o:'ciseaux',z:apSeg(.28,.72),f:3,st:.85,
  a:'On soulève le péritoine pour ne pas blesser l’intestin dessous, puis on l’ouvre.'},
 {t:'Saisis le cæcum, puis l’appendice, et sors-le de la plaie.',o:'babcock',z:[AP_Z.base],f:4,st:.9,
  a:'La Babcock tient sans écraser. L’appendice part de la base du cæcum, là où se rejoignent les bandelettes.'},
 {t:'Clampe le méso-appendice à la pince de Kelly.',o:'kelly',z:[AP_Z.meso],f:4,ov:['ap1'],st:.6,
  a:'Le méso-appendice porte l’artère appendiculaire. On le clampe avant de le couper.'},
 {t:'Lie l’artère appendiculaire et sectionne le méso.',o:'fil',z:[AP_Z.meso],f:4,ov:['ap1','clamp'],st:.5,
  a:'La ligature tient l’artère. Si elle lâche, le saignement se cache derrière le cæcum.'},
 {t:'Lie la base de l’appendice au fil résorbable.',o:'fil',z:[AP_Z.base],f:4,ov:['ap2'],st:.5,
  a:'On serre juste assez pour fermer la lumière. Sur une base très enflammée, on n’écrase pas.'},
 {t:'Sectionne l’appendice juste au-dessus de la ligature.',o:'bistouri',z:[[46,55.5],[55,64.5]],f:4,ov:['ap2'],st:.5,
  a:'La pièce part à l’analyse. Le moignon reste court, au ras du nœud.'},
 {t:'Compte des compresses et des instruments.',o:null,g:'compte',f:4,ov:['moignon'],st:.1,
  a:'Avant de fermer, l’instrumentiste compte à voix haute. Tant que le compte n’est pas bon, on ne ferme pas.'},
 {t:'Ferme le péritoine, au surjet résorbable.',o:'porte',z:apSeg(.28,.72),f:4,ov:['moignon'],st:.35,
  a:'Premier plan refermé. On vérifie qu’aucune anse n’est prise dans le fil.'},
 {t:'Ferme l’aponévrose du grand oblique.',o:'porte',z:apSeg(.06,.94),f:2,st:.3,
  a:'C’est ce plan qui tient la paroi. Les muscles, eux, se replacent seuls.'},
 {t:'Ferme la peau, au surjet intradermique.',o:'porte',z:apSeg(.03,.97),f:1,st:.4,
  a:'Si l’appendice était perforé, on laisse parfois la peau ouverte quelques jours.'}
];
const AP_OUBLI={t:'Une compresse manque au compte. Retrouve-la dans la plaie.',o:'babcock',z:[AP_Z.cecum],f:4,ov:['moignon','compresse'],st:.4,
 a:'On ne ferme jamais sur un compte faux : on cherche, et au besoin on radiographie.'};
const AP_FX={hemo:'Hémorragie peropératoire.',pince:'Pince serrée sur l’intestin : risque de perforation.',
 ligature:'Ligature posée hors de la zone prévue.',anse:'Anse intestinale prise dans la suture.',
 peau:'Incision inutile de la paroi.',choc:'Choc hémorragique (PAM sous 45 mmHg).',arret:'Arrêt circulatoire par hémorragie non contrôlée.',
 memoire:'Profondeur insuffisante : risque de mémorisation peropératoire.',bouge:'Patient insuffisamment curarisé : mouvement pendant un geste.',
 hypo:'Hypotension prolongée (PAM sous 60 mmHg).',co2:'Capnie hors cible de façon prolongée.',instrument:'Instrument inadapté présenté au chirurgien.',
 geste:'Geste porté hors de la zone prévue.',expo:'Geste tenté sans exposition suffisante.',profond:'Anesthésie trop profonde de façon prolongée (BIS sous 25).',
 curare:'Extubation avec curarisation résiduelle (TOF sous 4).',
 reveil:'Extubation avant un réveil suffisant.',compte:'Compte annoncé juste alors qu’il était faux.',corps:'Fermeture sur compte incomplet : compresse laissée en place.',temps:'Durée dépassée, intervention non terminée.'};
const AP_DUREE=600;

class Operation{
 constructor(rnd=Math.random){this.r=rnd;this.n=0;this.S={ph:'salon',op:'app',noms:{},postes:{}};}
 de(n){return Math.floor(this.r()*n)}
 melange(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=this.de(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
 ev(k,m,x){const S=this.S;(S.ev=S.ev||[]).push({n:++this.n,k,m,...x});if(S.ev.length>6)S.ev.shift();}
 fx(id){this.S.fx[id]=(this.S.fx[id]||0)+1}
 commencer(joueurs,solo,niv){
  const noms=this.S.noms;
  this.S={ph:'jeu',op:'app',niv:niv?1:0,noms,postes:{},solo:solo?1:0,t:AP_DUREE,etape:0,fx:{},main:null,ecarte:0,compte:0,saigne:0,sang:0,ordre:this.melange(Object.keys(AP_OUTILS)),ev:[],
   an:{sevo:0,fr:12,bis:96,pam:86,fc:80,co2:38,spo2:99,tof:4,op:0,ephe:0,antag:0,extube:0}};
  this.S.plan=AP_ETAPES.map(e=>({...e})); this.oubli=this.r()<.5; this.S.comp=this.oubli?9:10;
  this.err=0; this.mem=0; this.bas=0; this.gaz=0; this.op=0; this.cur=0; this.ephe=0; this.bouge=0; this.cho=0; this.prof=0; this.choc=0;
  const ordre=joueurs.length>=4?POSTES:joueurs.length===3?['chir','anes','inte']:['chir','anes'];
  joueurs.slice(0,4).forEach((p,i)=>this.S.postes[ordre[i]]=p);
  this.ev('debut','Patient installé, champs posés. Vérification avant incision.');
 }
 partir(p){for(const k of POSTES)if(this.S.postes[k]===p)delete this.S.postes[k]}
 tient(p,k){return this.S.postes[k]===p}
 etape(){return this.S.plan[this.S.etape]}
 /* l’anesthésie : ce que le chirurgien peut faire en dépend */
 pret(){const a=this.S.an;return a.bis<=62&&a.tof<=1}
 agir(p,a,x){
  const S=this.S; if(a==='nom'){S.noms[p]=String(x||'').slice(0,16);return}
  if(S.ph!=='jeu')return;
  if(a==='poste'){if(!POSTES.includes(x)||(S.postes[x]&&S.postes[x]!==p))return;this.partir(p);S.postes[x]=p;return}
  if(a==='ecarte'&&(this.tient(p,'inte')||!S.postes.inte)){S.ecarte=x?1:0;return}
  if(a==='passer'&&(this.tient(p,'inst')||!S.postes.inst)&&Object.hasOwn(AP_OUTILS,x)){S.main=x;this.ev('passe','Reçu : '+AP_OUTILS[x].nom+'.',{pour:'chir'});return}
  if(a==='compte'&&(this.tient(p,'inst')||!S.postes.inst))return this.compte(x);
  if(a==='anes'&&(this.tient(p,'anes')||!S.postes.anes))return this.anes(x);
  if(a==='geste'&&this.tient(p,'chir'))return this.geste(x);
 }
 compte(x){const S=this.S,e=this.etape();
  if(!e||e.g!=='compte')return;
  if(x==='manque'){ if(this.oubli){S.plan.splice(S.etape+1,0,{...AP_OUBLI});this.oubli=0;S.etape++;this.ev('ok','Compte faux annoncé. On cherche la compresse.')}
   else this.ev('rate','Le compte était pourtant bon. On recompte.'); return }
  if(this.oubli){this.fx('compte');this.fx('corps');this.oubli=0}
  S.etape++; this.ev('ok','Compte annoncé juste. On peut fermer.');
  if(S.etape>=S.plan.length)this.fin(true);
 }
 anes(x){const S=this.S,a=S.an,[k,v]=x||[];
  if(k==='sevo')a.sevo=Math.max(0,Math.min(3,Math.round(v*4)/4));
  else if(k==='fr')a.fr=Math.max(8,Math.min(18,v|0));
  else if(k==='op'){this.op=1;a.op=1;this.ev('soin','Morphinique injecté.',{pour:'anes'})}
  else if(k==='cur'){this.cur=1;this.ev('soin','Curare injecté.',{pour:'anes'})}
  else if(k==='ephe'){this.ephe=1;this.ev('soin','Éphédrine injectée.',{pour:'anes'})}
  else if(k==='antag'){a.antag=1;this.ev('soin','Décurarisation en cours.',{pour:'anes'})}
  else if(k==='extube'){
   if(S.etape<S.plan.length)return this.ev('rate','L’intervention n’est pas terminée.',{pour:'anes'});
   if(a.tof<3.9)this.fx('curare'); if(a.bis<80)this.fx('reveil');
   a.extube=1; this.fin(true);
  }
 }
 geste(x){const S=this.S,e=this.etape(),o=S.main;
  if(!e||this.err>0||!x)return; this.err=.6;
  if(e.g==='compte')return this.ev('rate','On attend le compte des compresses.');
  if(!o)return this.ev('rate','Rien en main. Demande l’instrument.');
  if(!this.pret()){const a=S.an;return this.ev('rate',a.bis>62?'Le patient n’est pas assez endormi.':'Le patient n’est pas relâché.',{pour:'chir'})}
  if(S.postes.inte&&S.ecarte<1&&S.etape>=2&&S.etape<11)return this.fx('expo'),this.ev('rate','Exposition insuffisante : l’interne doit tenir les écarteurs.');
  if(o!==e.o){this.fx('instrument');this.ev('rate','Cet instrument ne convient pas à ce temps opératoire.');return this.risque(o,x)}
  if(!this.vise(e,x)){this.fx('geste');this.ev('faux','Geste hors de la zone prévue.');return this.risque(o,x)}
  S.main=null; if(e.t===AP_OUBLI.t)S.comp=10; S.etape++; this.bouge=0;
  if(e.hfin){S.saigne=0;S.sang=0;this.ev('ok','Le saignement est contrôlé.');return}
  this.ev('ok',['Temps terminé.','Bien. Au suivant.','Plan passé.','C’est net.'][this.de(4)]);
  if(S.etape>=S.plan.length)this.ev('fini','Dernier plan fermé. Réveil du patient.',{pour:'anes'});
 }
ancre(p){const d=Math.hypot(p[0]-50,p[1]-52);return d<23?[Math.round(p[0]),Math.round(p[1])]:[Math.round(50+(p[0]-50)*23/d),Math.round(52+(p[1]-52)*23/d)]}
 risque(o,x){const S=this.S; if(!S.niv||!o)return;
  const g=AP_OUTILS[o].g, p=x&&x.a?x.a:[50,52], dedans=Math.hypot(p[0]-50,p[1]-52)<26, r=this.r();
  if(g==='trait'&&dedans&&r<.7)return this.saigner(p,'La lame a ouvert un vaisseau.');
  if(g==='tire'&&r<.5)return this.saigner(p,'Traction trop forte : le méso s’est déchiré.');
  if(g==='trait'&&!dedans&&r<.5){this.fx('peau');return this.ev('al','Incision inutile de la paroi.')}
  if(g==='pointe'&&r<.4){this.fx('pince');return this.ev('al','Pince serrée sur l’intestin.')}
  if(g==='frotte'&&r<.35){this.fx('ligature');return this.ev('al','Ligature posée au mauvais endroit.')}
  if(g==='couture'&&r<.4){this.fx('anse');return this.ev('al','Une anse est prise dans le fil.')}
 }
 saigner(p,m){const S=this.S; if(S.saigne)return this.ev('al',m+' Ça saigne encore.');
  S.saigne=1; S.sang=.3; this.fx('hemo'); const z=[this.ancre(p)], e=S.plan[S.etape]||{f:4};
  const c=k=>({f:e.f,ov:e.ov,st:.5,z,hemo:1,...k});
  S.plan.splice(S.etape,0,
   c({t:'Aspire le sang pour revoir le champ.',o:'aspi',a:'Sans exposition, on clampe à l’aveugle et on aggrave la plaie.'}),
   c({t:'Clampe le vaisseau qui saigne.',o:'kelly',a:'On clampe ce qu’on voit, jamais ce qu’on devine.'}),
   c({t:'Lie le vaisseau, puis retire la pince.',o:'fil',hfin:1,a:'Une fois le vaisseau lié, on vérifie que le champ reste sec.'}));
  this.ev('al',m+' Aspire, clampe, lie.');
 }
 vise(e,x){const g=AP_OUTILS[e.o].g,d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  if(g==='pointe')return d(x.a,e.z[0])<11;
  if(g==='frotte')return d(x.a,e.z[0])<13&&x.l>45;
  if(g==='tire')return d(x.a,e.z[0])<13&&d(x.a,x.b)>22;
  const[A,B]=e.z,L=d(A,B);
  const pres=(p,q)=>d(p,q)<Math.max(11,L*.3);
  const sens=pres(x.a,A)&&pres(x.b,B)||pres(x.a,B)&&pres(x.b,A);
  if(g==='trait')return sens&&x.l>L*.7;
  if(g==='couture')return sens&&x.z>=4;
  return false;
 }
 tick(dt){const S=this.S; if(S.ph!=='jeu')return; const a=S.an,e=this.etape();
  S.t=Math.max(0,S.t-dt); this.err=Math.max(0,this.err-dt);
  if(S.saigne){S.sang=Math.min(1,S.sang+dt*.055);
   if(a.pam<45){this.cho+=dt; if(this.cho>8&&!this.choc){this.choc=1;this.fx('choc');this.ev('al','Choc hémorragique : remplis et accélère.',{pour:'anes'})} if(this.cho>26){this.fx('arret');return this.fin(false)}}
   else this.cho=Math.max(0,this.cho-dt*.6)}
  else if(S.sang>0)S.sang=Math.max(0,S.sang-dt*.25);
  const st=e?e.st:.1, fin=!e;
  // profondeur et analgésie
  this.op=Math.max(0,this.op-dt/190); this.cur=Math.max(0,this.cur-dt/150); this.ephe=Math.max(0,this.ephe-dt/70);
  a.op=Math.round(this.op*100)/100;
  const douleur=st*(1-this.op*.85);
  const bisC=Math.max(8,Math.min(97,97-27*a.sevo-10*this.op+26*douleur));
  a.bis+=(bisC-a.bis)*Math.min(1,dt*.35);
  const pamC=86-8*a.sevo-5*this.op+24*douleur+30*this.ephe-34*(S.sang||0), fcC=78-7*a.sevo-13*this.op+28*douleur+26*this.ephe;
  a.pam+=(pamC-a.pam)*Math.min(1,dt*.5); a.fc+=(fcC-a.fc)*Math.min(1,dt*.5);
  // curarisation : 4 réponses au TOF quand il n’y a plus de curare
  const tofC=a.antag?4:this.cur>.72?0:this.cur>.5?1:this.cur>.3?2:this.cur>.12?3:4;
  a.tof=a.tof<tofC?Math.min(tofC,a.tof+dt*(a.antag?.3:1/22)):tofC;
  // ventilation
  const co2C=38*12/a.fr+(a.sevo?0:2); a.co2+=(co2C-a.co2)*Math.min(1,dt*.25);
  a.spo2+=((a.co2>55?92:99)-a.spo2)*Math.min(1,dt*.2);
  for(const k of['bis','pam','fc','co2','spo2'])a[k]=Math.round(a[k]*10)/10;
  // incidents
  if(a.bis>65&&!fin){this.mem+=dt;if(this.mem>9){this.mem=-14;this.fx('memoire');this.ev('al','BIS élevé : le patient n’est pas assez endormi.',{pour:'anes'})}}else this.mem=Math.min(this.mem,0)+(this.mem<0?dt:0);
  if(a.pam<60){this.bas+=dt;if(this.bas>10){this.bas=-14;this.fx('hypo');this.ev('al','Pression artérielle basse.',{pour:'anes'})}}else this.bas=Math.min(this.bas,0)+(this.bas<0?dt:0);
  if(a.bis<25&&!fin){this.prof=(this.prof||0)+dt;if(this.prof>20){this.prof=-25;this.fx('profond');this.ev('al','Anesthésie trop profonde : allège.',{pour:'anes'})}}else this.prof=Math.min(this.prof||0,0)+((this.prof||0)<0?dt:0);
  if(a.co2<30||a.co2>46){this.gaz+=dt;if(this.gaz>15){this.gaz=-18;this.fx('co2');this.ev('al','Capnie hors cible : règle la fréquence.',{pour:'anes'})}}else this.gaz=Math.min(this.gaz,0)+(this.gaz<0?dt:0);
  if(a.tof>=2&&a.bis<80&&!fin){this.bouge+=dt;if(this.bouge>7){this.bouge=0;this.fx('bouge');this.ev('al','Le patient a bougé. Il faut recurariser.')}}
  if(S.t<=0)this.fin(false);
 }
 fin(ok){const S=this.S; if(!ok)this.fx('temps'); S.ph='fin'; S.ok=ok?1:0;
  const n=Object.values(S.fx).reduce((a,b)=>a+b,0); S.note=!ok?1:n===0?5:n<=1?4:n<=3?3:2; this.ev('fin','')}
 vue(){return JSON.parse(JSON.stringify(this.S,(k,v)=>typeof v==='number'?Math.round(v*10)/10:v))}
}
if(typeof module!=='undefined')module.exports={Operation,AP_OUTILS,AP_GESTE,AP_ETAPES,AP_FX,AP_DUREE};

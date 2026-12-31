/* Quatre façons de relier les téléphones, avec la même forme :
   salle = { moi, dire(objet), ecouter(fonction(pairs)), quitter() }   pairs = { id: objet } */
const Reseau={
 local(){let f=()=>{},o={};return{moi:'moi',dire(x){o={...o,...x};f({moi:o})},ecouter(g){f=g;g({moi:o})},quitter(){f=()=>{}}}},
 // relais Wi-Fi : le petit serveur Python sur le PC
 relais(code){
  const moi=Math.random().toString(36).slice(2,10); let o={},f=()=>{},envoi=false,encore=false;
  const es=new EventSource('flux?code='+code+'&moi='+moi); es.onmessage=e=>f(JSON.parse(e.data));
  const envoyer=async()=>{ if(envoi){encore=true;return} envoi=true; try{await fetch('dire?code='+code+'&moi='+moi,{method:'POST',body:JSON.stringify(o)})}catch(e){encore=true;await new Promise(r=>setTimeout(r,400))} envoi=false; if(encore){encore=false;envoyer()} };
  es.onopen=envoyer;
  return{moi,dire(x){o={...o,...x};envoyer()},ecouter(g){f=g},quitter(){es.close();f=()=>{}}};
 },
 // Internet, sans compte : deux relais publics gratuits à la fois ; il suffit qu'un des deux marche.
 // Ces relais sont publics : on n'y envoie que la partie et le nom choisi.
 async internet(code,hote){
  if(!window.mqtt)await new Promise((ok,non)=>{const s=document.createElement('script');s.src='lib/mqtt.min.js';s.onload=ok;s.onerror=non;document.head.append(s)});
  const moi=Math.random().toString(36).slice(2,10),base='chirurgiens-de-garde/v1/'+code+'/',P={},vu={},num={};
  let o={},n=Date.now(),f=()=>{},parti=false,minut=0,der=0;
  const dit=()=>{if(!parti)f({...P,[moi]:o})};
  const adr=window.RELAIS||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
  const L=[];
  const envoyer=()=>{minut=0;der=Date.now();const t=JSON.stringify({n:++n,o});for(const c of L)if(c.connected)c.publish(base+moi,t,{qos:0})};
  const bientot=()=>{if(!minut)minut=setTimeout(envoyer,Math.max(0,130-(Date.now()-der)))};
  // chaque relais nous renvoie aussi nos propres messages : sans cet écho, la liaison est morte et on la rouvre
  const ouvrir=i=>{
   const c=L[i]=mqtt.connect(adr[i],{clientId:'cdg_'+moi+Math.random().toString(36).slice(2,6),reconnectPeriod:2000,connectTimeout:8000,keepalive:30,clean:true}); c.echo=0;c.debut=Date.now();
   c.on('error',()=>{}); c.on('connect',()=>{c.debut=Date.now();c.subscribe(base+'+',e=>{if(!e)bientot()})});
   c.on('message',(sujet,octets)=>{
    if(L[i]!==c||parti)return; const id=sujet.slice(base.length); if(id===moi){c.echo=Date.now();return} if(octets.length>12000)return;
    let m;try{m=JSON.parse(octets.toString())}catch(e){return}
    if(!m||typeof m!=='object'||!(m.n>(num[id]||0)))return; num[id]=m.n;
    if(m.adieu){delete P[id];delete vu[id];dit();return}
    if(!m.o||typeof m.o!=='object')return; if(!P[id])bientot(); P[id]=m.o;vu[id]=Date.now();dit();
   });
  };
  const sain=c=>c.connected&&Date.now()-c.echo<6000, relancer=i=>{const c=L[i];ouvrir(i);c.end(true)};
  adr.forEach((a,i)=>ouvrir(i));
  const retour=()=>{if(document.visibilityState==='visible'&&Date.now()-der>4000)adr.forEach((a,i)=>relancer(i))};
  document.addEventListener('visibilitychange',retour);
  const pouls=setInterval(()=>{adr.forEach((a,i)=>{const c=L[i];if(c.connected&&Date.now()-Math.max(c.echo,c.debut)>7000)relancer(i)});if(Date.now()-der>1500)bientot();let x=0;for(const k in vu)if(Date.now()-vu[k]>8000){delete vu[k];delete P[k];x=1}if(x)dit()},500);
  const adieu=()=>{for(const c of L)if(c.connected)c.publish(base+moi,JSON.stringify({n:++n,adieu:1}))};
  const quitter=()=>{if(parti)return;adieu();parti=true;clearInterval(pouls);clearTimeout(minut);removeEventListener('pagehide',adieu);document.removeEventListener('visibilitychange',retour);for(const c of L)setTimeout(()=>c.end(true),300)};
  addEventListener('pagehide',adieu);
  for(let i=0;i<100&&!L.some(c=>c.connected);i++)await new Promise(r=>setTimeout(r,100));
  if(!L.some(c=>c.connected)){quitter();throw Error('aucun relais')}
  if(hote){await new Promise(r=>setTimeout(r,1300));if(Object.values(P).some(p=>p.h)){quitter();throw Error('pris')}}
  return{moi,dire(x){o={...o,...x};bientot()},ecouter(g){f=g;dit()},quitter,liaison(){return adr.map((a,i)=>[new URL(a).hostname,sain(L[i])?'oui':L[i].connected?'muet':'non'])},entendus:()=>Object.keys(P).length};
 },
 // page en ligne sur claude.ai : la « salle » de la page
 async enligne(room,code){
  const s=await room.join('cdg-'+code.toLowerCase()); let moi=null,f=()=>{},off=()=>{},parti=false;
  const obj=()=>{const o={};for(const p of s.peers()){if(p.sameTab)moi=p.peer;o[p.peer]=p.presence}return o};
  off=s.onPeers(()=>{const o=obj();if(moi&&!parti)f(o)},()=>{if(!parti)f({})});
  for(let i=0;i<50&&!moi;i++){obj();if(!moi)await new Promise(r=>setTimeout(r,100))}
  if(!moi)throw Error('pas de place');
  return{moi,dire(x){s.presence(x).catch(()=>{})},ecouter(g){f=g;g(obj())},quitter(){parti=true;off();s.leave()}};
 }
};

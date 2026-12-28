import {$,cl,neu,wahl,TINTE} from './basis.js';
import {Blatt} from './blatt.js';
import {Himmel,WETTER,openMeteo,ortSuchen,sonnenzeiten} from './himmel.js';
import {strichfolge,tonwerte,verlauf,auge,mischen,frei} from './uebungen.js';
import {radio,SENDER} from './radio.js';
import {motiv,ausblick,blind,schnell,buehne} from './motiv.js';
import {beispiel} from './vormachen.js';
import {pausen} from './pausen.js';
import {BEISPIELE,ERGAENZEN} from './beispiele.js';
import {ziel,haltung,schraffur,struktur,aquarell,miniaturen,proportion,papier} from './lektionen.js';
import {ETAPPEN,THEMEN,EINHEITEN,GRUND,KARTEI,KUNST,PROBEN,MODELLE,SCHRITTNAME,KATZE} from './daten.js';
import * as wacht from './stift.js';
import {sp,src,lokalLaden,verbinden,sichere,blattNeu,blattWeg,arbeit,ortArt} from './speicher.js';

lokalLaden();
const blatt=new Blatt($('blatt')),himmel=new Himmel;let lauf=null,st=null;

/* ---------- Oberflaeche fuer die Stationen ---------- */
const FARBEN=[['Schwarz','#2b2d42'],['Gelb','#f7cf2f'],['Orange','#f08a2a'],['Rot','#dd3b2a'],['Karmin','#bf2857'],['Violett','#7a42a3'],['Dunkelblau','#27409f'],['Blau','#2f86da'],['Türkis','#2f9f9c'],['Grün','#3f9150'],['Hellgrün','#93b93a'],['Braun','#9c5c2c']];
const TRAYS={blei:{w:['H','HB','4B','radierer']},bunt:{w:['bunt','H','radierer'],f:[1,2,3,5,7,9,10,11]},grund:{w:['pinsel','nass','lappen'],f:[1,3,7],kraft:1},aqua:{w:['H','pinsel','nass','trocken','lappen'],f:'alle',kraft:1},alles:{w:['HB','4B','bunt','pinsel','nass','radierer'],f:'alle',kraft:1}};
const WERK={H:'H, hell',HB:'HB, mittel','4B':'4B, dunkel',bunt:'Buntstift',pinsel:'Pinsel',nass:'Nasser Pinsel',trocken:'Trocken\u00adpinsel',lappen:'Auswischen',radierer:'Radierer'},MALT=['bunt','pinsel','nass','trocken'];
let wz='HB',topf=FARBEN[1][1];
/* Strichprobe auf jedem Werkzeugknopf: So sieht der Strich auf dem Blatt aus */
const KRITZEL='M5 15 14 5 16 15 26 5 28 15 38 5 40 15 50 5 52 15 60 6',BAHN='M9 10H57';
const probeBild=w=>{const f=topf,g=(p,q)=>`<path d="${p}" ${q}/>`;return`<svg viewBox="0 0 66 20" aria-hidden="true">${{
  H:g(KRITZEL,'stroke="#a9abb9" stroke-width="1.5"'),HB:g(KRITZEL,'stroke="#66687e" stroke-width="2.2"'),'4B':g(KRITZEL,'stroke="#2b2d42" stroke-width="3.6"'),bunt:g(KRITZEL,`stroke="${f}" stroke-width="3"`),
  pinsel:g(BAHN,`stroke="${f}" stroke-width="13" opacity=".62"`),nass:[17,12,7,3].map(b=>g(BAHN,`stroke="${f}" stroke-width="${b}" opacity=".22"`)).join(''),trocken:g('M5 6H60M9 10H56M5 14H62','stroke="'+f+'" stroke-width="3" stroke-dasharray="9 3 14 4 5 3" stroke-linecap="butt"'),
  lappen:g(BAHN,`stroke="${f}" stroke-width="15" opacity=".6"`)+g('M22 15 44 5','stroke="#fff" stroke-width="7" opacity=".85"'),radierer:g(KRITZEL,'stroke="#66687e" stroke-width="2.2"')+g('M22 18 40 2','stroke="var(--grund)" stroke-width="11" stroke-linecap="butt"')}[w]}</svg>`};
function nimm(w){wz=w;const g={H:0,HB:1,'4B':2};blatt.werk=w in g||w==='bunt'?'stift':w;blatt.haerte=g[w]??1;blatt.farbe=MALT.includes(w)?topf:TINTE}
const figur=(bild,titel,text)=>neu('figure',{},neu('img',{src:bild,alt:titel}),neu('figcaption',{},neu('b',{text:titel}),text));
const vorbild=u=>{const[t,k,j,o,s]=KUNST[u.kunst],l=[figur(`bilder/kunst/${u.kunst}.webp`,'Vorbild: '+t,neu('span',{text:`${k}, ${j}. ${o}. ${s}`}))];if(PROBEN.includes(u.id))l.unshift(figur(`bilder/probe/${u.id}.webp`,'So kann dein Blatt aussehen',neu('span',{text:'Dieses Beispiel hat das Programm mit denselben Werkzeugen gezeichnet. Dein Blatt darf ganz anders aussehen.'})));return l};
const NAECHSTER=k=>({frei:'Frei zeichnen',papier:'Auf Papier üben',beispiel:'Beispiel ansehen',ergaenzen:'Zeichnung ergänzen',haltung:'Haltung üben',mischen:'Farben mischen',schnell:'Schnellskizzen',aquarell:'Aquarelltechniken'})[k]||SCHRITTNAME[k];
const ui={
  nach:()=>schritt(1),fertig:()=>{if(lauf?.einheit&&sp.papier[lauf.einheit.id])lauf.geschafft=true;schritt(1)},
  bild(b,alt='Holzhand zeigt die Haltung'){ui.slot('bild');$('bild').classList.toggle('ganz',/kunst/.test(b));$('bild-img').alt=alt;$('bild-img').src=b},
  beispiel(u){const t=$('tafel');t.hidden=!u;t.className='';t.replaceChildren(...(u?vorbild(u):[]))},
  papierblatt(u,q){const t=$('tafel');t.hidden=!u;t.className='karteikarte';if(!u)return t.replaceChildren();const p=u.papier;t.replaceChildren(neu('h2',{text:'Deine Aufgabe auf Papier'}),neu('p',{text:p.t}),neu('h3',{text:'Material'}),neu('p',{text:p.m}),neu('h3',{text:'So prüfst du das Ergebnis selbst'}),...p.p.map((x,i)=>neu('label',{className:'haken'},neu('input',{type:'checkbox',id:'p'+i}),neu('span',{text:x}))),neu('h3',{text:'Was auf Papier anders ist'}),neu('p',{text:p.a}))},
  foto(f){fotoMelder=f;$('foto').click()},
  zeige({titel,text,rueck='',marke='',liste=[],zusatz=[],modell=[],knoepfe=[],zuerst=false,hinweis=''}){$('zusatz').style.order=zuerst?'0':'1';$('modellregler').replaceChildren(...modell);
    const eng=t=>t.replace(/(\d) (?=[%×])/g,'$1\u00a0');$('titel').textContent=titel;$('text').textContent=eng(text);const r=$('rueck');r.textContent=eng(rueck);r.dataset.marke=marke||'Ergebnis';r.className=marke?'vorher':'ergebnis';$('liste').replaceChildren(...liste.map(t=>neu('li',{text:t})));$('zusatz').replaceChildren(...zusatz);
    const K=knoepfe.filter(Boolean).map(([t,f,h],i)=>{const z={'Rückgängig':'↶','Schritt wiederholen':'↻'}[t],b=neu('button',{id:'k'+i,text:z||t,ariaLabel:t,title:z?t:'',className:h?'haupt':z?'undo':/berspringen$|^Sofort zeigen$/.test(t)?'leise':''});if(z)b.innerHTML=z==='↶'?'<svg viewBox="0 0 24 24"><path d="M9 7 4 12l5 5M4.5 12H15a5 5 0 0 1 0 10h-3"/></svg>':'<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.5-5.8M18 2v4.6h-4.6"/></svg>';b.onclick=()=>f(b);return b}),da=K.some(b=>b.className==='haupt'),oben=b=>/haupt|undo/.test(b.className)||b.textContent==='Pinsel auswaschen'||!da&&b.className==='leise';
    $('knoepfe').replaceChildren(...K.filter(b=>!oben(b)));const wink=hinweis||(Object.keys(sp.done).length?'':'Hier geht es weiter, sobald du die Übung gemacht hast.');$('los').replaceChildren(...K.filter(b=>b.className==='undo'),...(da?K.filter(b=>b.className==='haupt'):[...(wink?[neu('span',{text:wink})]:[]),...K.filter(b=>b.textContent==='Pinsel auswaschen'),...K.filter(b=>b.className==='leise')]));kasten();mehr();
  },
  weiter(vor,t){const letzt=lauf.i===lauf.plan.length-1;return[t||(lauf.einheit?(letzt?'Einheit abschließen':'Weiter: '+NAECHSTER(lauf.plan[lauf.i+1][0])):letzt?'Zurück ins Atelier':'Weiter: '+(MODELLE[lauf.plan[lauf.i+1][1]]?.n||NAECHSTER(lauf.plan[lauf.i+1][0]))),async()=>{const l=lauf,b=vor?await vor():null;if(lauf!==l)return;if(b)l.bild=b;if(l.i===kern(l.plan)||['motiv','ausblick'].includes(l.plan[l.i][0]))l.geschafft=true;schritt(1)},1]},
  springen(t='Überspringen'){return lauf.i<lauf.plan.length-1&&[t,()=>schritt(1)]},
  async ablegen(name,b){if(b){b.disabled=true;b.textContent='Wird gespeichert …'}try{const r=await blattNeu(name,blatt.jpeg(ortArt()==='claude'?1200:640));arbeit.setze(null);if(b)b.textContent='Gespeichert';return r}catch(e){console.warn(e);const t='Der Speicher ist voll. Lösche im Skizzenbuch ein älteres Blatt.';if(b){b.disabled=false;b.textContent=t}else{$('rueck').textContent=t;$('rueck').dataset.marke='Hinweis'}return null}},
  fortschritt(z){const e=sp.verlauf.find(v=>v.z);sp.verlauf.push({d:Date.now(),z});sichere();if(!e)return'';const p=Math.round((1-z/e.z)*100);return p>=5?` Deine Striche sind ${p} % gleichmäßiger als beim ersten Mal.`:p<=-5?' Heute sind die Striche ungleichmäßiger als beim ersten Mal. Solche Schwankungen sind normal.':' Deine Striche sind so gleichmäßig wie beim ersten Mal.'},
  slot(art,gross){const m=art==='modell',b=art==='bild';$('modell').hidden=!m;$('fenster').hidden=m||b;$('bild').hidden=!b;$('arbeit').classList.toggle('modell',m);$('arbeit').classList.toggle('gross',!!gross);if(!b)himmel.haenge(m?$('luke'):$('fenster'),m?.13:.05);return $(art)},
  merke:()=>merke()
};
let kastenArt='',fotoMelder=null;
/* zeigt am unteren Rand, dass der Zettel weitergeht */
const mehr=()=>{const i=$('inhalt');$('zettel').classList.toggle('mehr',i.scrollHeight-i.scrollTop-i.clientHeight>8)};$('inhalt').addEventListener('scroll',mehr,{passive:true});new ResizeObserver(mehr).observe($('inhalt'));
/* letzter eigentlicher Uebungsschritt vor Papier und freiem Blatt */
const kern=p=>{let i=p.length-1;while(i>0&&['papier','frei'].includes(p[i][0]))i--;return i};
function kasten(){ /* Werkzeuge und Farbnaepfe */
  const k=$('kasten'),roh=st?.tray,t=typeof roh==='string'?TRAYS[roh]:roh;k.hidden=!t;$('arbeit').classList.toggle('mitkasten',!!t);if(!t){$('arbeit').classList.remove('voll');kastenArt='';blatt.haerte=1;return}
  const W=t.w||[],F=!t.f?[]:t.f==='alle'?FARBEN:t.f.map(i=>FARBEN[i]),key=JSON.stringify(t)+(st.schritt||'');
  if(key!==kastenArt){kastenArt=key;if(F.length&&!F.some(f=>f[1]===topf))topf=F[0][1];if(W.length)nimm(st.schritt==='geruest'||st.schritt==='kontur'&&lauf.plan[lauf.i].includes('farbe')&&!lauf.plan[lauf.i].includes('schatten')?'H':W.includes('HB')?'HB':W.includes('pinsel')&&st.i!==0?'pinsel':W[0])}
  k.className=F.length?'':'schmal';$('arbeit').classList.toggle('voll',W.length+(t.kraft?3:0)+F.length/2>11);
  const e=W.map(w=>{const b=neu('button',{id:'w-'+w,className:'werk',title:WERK[w],ariaLabel:WERK[w],ariaPressed:String(wz===w),onclick:()=>{nimm(w);kasten()}});b.innerHTML=probeBild(w)+`<span>${WERK[w].replace(/,.*/,'')}</span>`;return b});
  if(t.kraft&&(!W.length||['pinsel','nass','trocken'].includes(wz)))e.push(...[[.26,'Zart'],[.55,'Mittel'],[.85,'Kräftig']].map(([q,n])=>{const b=neu('button',{className:'werk kraft',ariaPressed:String(blatt.kraft===q),onclick:()=>{blatt.kraft=q;kasten()}},neu('i'),neu('span',{text:n}));b.firstChild.style.cssText=`background:${F.length?topf:st.farbe&&st.farbe!==TINTE?st.farbe:'#2f86da'};opacity:${q}`;return b}));
  e.push(...F.map(([n,f])=>{const b=neu('button',{className:'napf',ariaLabel:n,title:n,ariaPressed:String(topf===f&&MALT.includes(wz)),onclick:()=>{topf=f;nimm(MALT.includes(wz)?wz:W.find(w=>MALT.includes(w)));kasten()}});b.style.setProperty('--c',f);return b}));
  k.replaceChildren(...e);
}
/* ---------- Stift-Check ---------- */
let hinweisUhr=0,zugZeit=0;
function anzeige(d){const g=wacht.grenzen();$('stiftknopf').hidden=false;const i=$('druck');i.style.transform=`scaleX(${cl(d/(g.viel*1.35),.02,1)})`;i.className=d>g.viel?'viel':''}
blatt.beimZug=q=>{if(!q?.n)return;const j=performance.now();if(j-zugZeit<120)return;zugZeit=j;anzeige(q.d/q.n)};
blatt.nachStrich=s=>{const t=wacht.strich(s,st?.kontext||'strich',Math.min(blatt.W,blatt.H));if(s.dr!==undefined&&s.w==='stift')anzeige(s.dr);if(t){$('hinweis').textContent=t;$('hinweis').hidden=false;clearTimeout(hinweisUhr);hinweisUhr=setTimeout(()=>$('hinweis').hidden=true,9000)}};
function stiftCheck(){
  const t=wacht.heute(),g=wacht.grenzen(),pz=v=>Math.round(v*100)+' %',Z=(n,w,x,a)=>neu('div',{className:'wert'+(a?' acht':'')},neu('b',{text:w}),neu('span',{text:n}),neu('p',{text:x})),l=[];
  if(!t?.n)l.push(neu('p',{text:'Für heute gibt es noch keine Messung. Sobald du mit dem Apple Pencil gezeichnet hast, findest du hier deine Werte.'}));
  else{const f=t.f/t.n,d=t.d/t.n;l.push(neu('div',{className:'werte'},
    Z('Striche mit zu viel Druck',pz(f),f>.3?'Fasse den Stift weiter hinten an und zeichne dunkle Flächen in mehreren Lagen.':f>.12?'Das ist noch in Ordnung. Achte vor allem beim Schraffieren auf deinen Druck.':'Dein Druck ist angemessen.',f>.3),
    Z('Druck im Mittel',(d*100).toFixed(0),`Dein normaler Wert liegt bei ${(g.normal*100).toFixed(0)}, die Grenze bei ${(g.viel*100).toFixed(0)} von 100.`,d>g.viel),
    Z('Winkel beim Zeichnen',t.nl?Math.round(t.wl/t.nl)+'°':'–','Für Linien hält man den Stift meist zwischen 45° und 65°.'),
    Z('Winkel beim Schattieren',t.ns?Math.round(t.ws/t.ns)+'°':'–','Für Flächen hältst du ihn unter 45°, damit die Seite der Mine färbt.',t.ns&&t.ws/t.ns>54),
    Z('Zeichenzeit heute',Math.max(1,Math.round(t.z/60000))+' min','Mach alle 25 Minuten eine kurze Pause.')))}
  const R=wacht.reihe().filter(([,x])=>x.n>9);if(R.length>1)l.push(neu('h3',{text:'Zu viel Druck, letzte Tage'}),neu('div',{className:'saeulen'},...R.map(([d,x])=>{const e=neu('div',{},neu('b',{text:pz(x.f/x.n)}),neu('i'),neu('span',{text:d.slice(8)+'.'+d.slice(5,7)+'.'}));e.children[1].style.height=Math.max(3,x.f/x.n*92)+'px';return e})));
  l.push(neu('div',{className:'zeile'},neu('button',{className:'haupt',text:'Druck auf deine Hand einstellen',onclick:()=>starte(null,[['haltung','stift']])})),neu('h3',{text:'Das kann die App nicht messen'}),neu('p',{text:'Diese Punkte kannst nur du selbst prüfen, am besten jedes Mal, bevor du anfängst.'}),...['Ich halte den Stift so locker, dass man ihn mir leicht aus der Hand ziehen könnte.','Meine Schultern sind entspannt, und mein Unterarm kann sich frei bewegen.','Die Unterlage liegt leicht schräg, sodass ich gerade auf das Blatt schaue.','Meine Augen sind etwa eine Unterarmlänge vom Blatt entfernt.','Das Licht kommt von der Seite, die meiner Zeichenhand gegenüberliegt.'].map((x,i)=>neu('label',{className:'haken'},neu('input',{type:'checkbox',id:'s'+i}),neu('span',{text:x}))));
  $('stiftwerte').replaceChildren(...l);$('w-links').checked=!!sp.einst.links;$('d-stift').showModal();
}
$('stiftknopf').onclick=$('n-stift').onclick=stiftCheck;$('vorbildknopf').onclick=()=>{if(!lauf?.einheit)return;$('vorbilder').replaceChildren(...vorbild(lauf.einheit));$('d-vorbild').showModal()};
let merkUhr=0;
blatt.beiStrich=an=>{himmel.halt=an;if(!an&&st?.merkbar){clearTimeout(merkUhr);merkUhr=setTimeout(merke,3500)}};
function merke(){if(!lauf||!st?.merkbar||blatt.akt||!(st.striche.length||st.fest))return;arbeit.setze({e:lauf.einheit?.id||null,plan:lauf.plan,i:lauf.i,t:Date.now(),img:blatt.jpeg(1000,.88),m:{i:st.i,R:st.R&&st.R.map((v,j)=>v/(j%2?blatt.H:blatt.W)),az:st.az,el:st.el,li:st.li,name:st.name}})}

/* ---------- Ablauf einer Einheit ---------- */
const himmelZiele=()=>{const f=himmel.farben||['#469aea','#90caf8','#d8eefc'];return[['der Himmel ganz oben, so wie er jetzt vor dem Fenster steht',f[0]],['der Himmel knapp über den Dächern',f[2]]]};
function baue([art,...a]){
  const u=lauf.einheit;
  if(['linien','boegen','ellipsen','fluchten'].includes(art))return strichfolge(art,ui,blatt);if(art==='ziel')return ziel(ui,blatt,u);if(art==='beispiel')return beispiel(ui,blatt,a[0]);if(art==='pausen')return pausen(ui,blatt,a[0]);if(art==='ergaenzen')return motiv(ui,blatt,a[0],[a[2]||'kontur'],{s:1},ERGAENZEN[a[1]]);if(art==='papier')return papier(ui,blatt,u);if(art==='haltung')return haltung(ui,blatt,a[0]);if(art==='schraffur')return schraffur(ui,blatt);if(art==='struktur')return struktur(ui,blatt,a);if(art==='aquarell')return aquarell(ui,blatt);if(art==='miniaturen')return miniaturen(ui,blatt);if(art==='proportion')return proportion(ui,blatt,a[0]);if(art==='blind')return blind(ui,blatt,a[0]);if(art==='schnell')return schnell(ui,blatt,a);
  if(art==='tonwerte')return tonwerte(ui,blatt);if(art==='verlauf')return verlauf(ui,blatt);if(art==='auge')return auge(ui,blatt,a.length?a:['winkel','mitte','laenge','rahmen','ton']);
  if(art==='mischen')return mischen(ui,blatt,a[0]==='himmel'?himmelZiele():a[0]==='obst'?[['das Orange einer reifen Mandarine','#f0913a'],['das Grün eines Blattes','#6f9f45'],['ein kühles Violett für Schatten','#8d80b5']]:[['Dachziegelrot','#c9573c'],...himmelZiele().slice(0,1),['ein warmes Ocker','#d8a648']]);
  if(art==='motiv')return motiv(ui,blatt,a[0],a.slice(1),u||{});if(art==='ausblick')return ausblick(ui,blatt,a[0],u||{});return frei(ui,blatt,a[0]);
}
function starte(einheit,plan,stand){
  lauf={einheit,plan:plan||[['ziel'],...einheit.a,['papier']],i:stand?.i||0,bild:null,geschafft:!!stand?.g};for(const d of document.querySelectorAll('dialog[open]'))d.close();
  $('atelier').hidden=true;$('arbeit').hidden=false;schritt(0,stand);
}
async function schritt(d,stand){
  st?.ende?.();lauf.i+=d;if(lauf.i>=lauf.plan.length)return abschluss();
  const p=lauf.plan[lauf.i];$('arbeit').dataset.art=p[0];if(lauf.einheit){sp.einst.halt={e:lauf.einheit.id,i:lauf.i,g:!!lauf.geschafft,t:Date.now()};sichere()}$('vorbildknopf').hidden=!lauf.einheit||p[0]==='ziel';$('hinweis').hidden=true;
  $('punkte').replaceChildren(...(lauf.einheit?lauf.plan.map((q,i)=>neu('li',{className:i<lauf.i?'da':i===lauf.i?'jetzt':''},neu('button',{text:i===lauf.i?`${i+1} ${SCHRITTNAME[q[0]]}`:String(i+1),title:SCHRITTNAME[q[0]],ariaLabel:`Schritt ${i+1}: ${SCHRITTNAME[q[0]]}`,onclick:()=>{if(i===lauf.i)return;merke();schritt(i-lauf.i)}}))):[]));
  st=baue(p);st.wartet=true;ui.slot('fenster');blatt.setze(st);st.wartet=false;if(stand?.m)Object.assign(st,{i:stand.m.i||0,...(stand.m.R?{R:stand.m.R.map((v,j)=>v*(j%2?blatt.H:blatt.W))}:{}),...(stand.m.az!==undefined?{az:stand.m.az,el:stand.m.el,li:stand.m.li}:{})});
  await st.start();$('inhalt').scrollTop=0;blatt.groesse();
  if(stand?.img){const b=new Image;b.onload=()=>{blatt.auflegen(b);st.tafel()};b.src=stand.img}
}
async function abschluss(){
  const u=lauf.einheit,b=lauf.bild;arbeit.setze(null);if(u){delete sp.einst.halt;sichere()}
  if(u&&lauf.geschafft){sp.done[u.id]=Date.now();if(u.bild&&b)sp.bilder[u.bild]=b.id;sichere();
    $('f-titel').textContent=u.bild?`Etappenbild ${u.bild} ist fertig`:`„${u.t}“ ist abgeschlossen`;$('f-bild').hidden=!b;if(b)$('f-bild').src=src(b);
    $('f-text').textContent=u.bild&&b?'Dein Bild hängt ab jetzt im Atelier an der Wand.':b?'Du findest das Blatt in deinem Skizzenbuch.':'';const da=sp.papier[u.id];$('f-papier').textContent=da?'Du hast auch auf Papier geübt. Damit ist die Einheit vollständig.':'Die Aufgabe auf Papier ist noch offen. Du findest sie unter „Dein Weg“, wenn du diese Einheit noch einmal öffnest.';$('f-text').hidden=!$('f-text').textContent;insAtelier();$('d-fertig').showModal();return}
  insAtelier();
}
function insAtelier(){if(window.neueFassung&&!radio.sender){sichere(true);setTimeout(()=>{if(!lauf)location.reload()},500)}st?.ende?.();st=null;lauf=null;blatt.st=null;blatt.akt=null;himmel.halt=false;clearTimeout(merkUhr);$('arbeit').hidden=true;$('atelier').hidden=false;himmel.haenge($('luke'),.13);atelier();szene()}
/* Radio */
$('sender').replaceChildren(...SENDER.map(([g,l])=>neu('section',{},neu('h3',{text:g}),neu('div',{className:'karten'},...l.map(([id,n,t,k,v])=>neu('button',{id:'r-'+id,onclick:()=>radio.sender?.[0]===id?radio.aus():radio.starte(id)},neu('b',{text:n}),neu('span',{text:t}),neu('em',{text:`${k}, ${v}`})))))));
radio.beiAenderung(()=>{const s=radio.sender,z=radio.zustand;$('r-status').textContent=z==='laeuft'?`Du hörst „${s[1]}“.`:z==='verbindet'?`Die Verbindung zu „${s[1]}“ wird aufgebaut …`:z==='fehler'?'Der Sender antwortet nicht. Prüfe die Internetverbindung oder wähle einen anderen Sender.':'Das Radio ist ausgeschaltet.';
  $('r-aus').hidden=$('radioknopf').hidden=!s||z==='fehler';$('arbeit').classList.toggle('mitradio',!$('radioknopf').hidden);$('n-radio').classList.toggle('an',!!s&&z!=='fehler');for(const b of $('sender').querySelectorAll('button'))b.setAttribute('aria-pressed',String(z!=='fehler'&&b.id==='r-'+s?.[0]))});
$('r-aus').onclick=()=>radio.aus();$('n-radio').hidden=!!window.claude;$('n-radio').onclick=$('radioknopf').onclick=()=>$('d-radio').showModal();
$('zurueck').onclick=()=>{merke();insAtelier();sichere(true)};$('f-weiter').onclick=()=>$('d-fertig').close();

/* ---------- Atelier ---------- */
const naechste=()=>GRUND.find(u=>!sp.done[u.id])||EINHEITEN.find(u=>!sp.done[u.id])||GRUND[GRUND.length-1],wo=u=>u.thema?`Thema ${u.thema}`:u.bild?`Etappe ${u.etappe+1}, Etappenbild`:`Etappe ${u.etappe+1}, Einheit ${u.nr}`;
function atelier(){
  const a=arbeit.lies(),off=a&&Date.now()-a.t<12096e5&&(a.e?EINHEITEN.find(u=>u.id===a.e):{t:a.plan[0][0]==='motiv'?MODELLE[a.plan[0][1]]?.n:'Freies Blatt'}),h=sp.einst.halt,hu=!off&&h&&h.i>0&&EINHEITEN.find(x=>x.id===h.e),u=off||hu||naechste();
  $('k-etappe').textContent=off?'Angefangenes Blatt':wo(u);$('k-titel').textContent=u.t;$('k-los').textContent=off?'Weiterarbeiten':hu?'Fortsetzen':'Beginnen';
  $('k-los').onclick=()=>off?starte(a.e?off:null,a.plan,a):hu?starte(u,null,{i:Math.min(h.i,u.a.length+1),g:h.g}):starte(u);
  $('rahmen').replaceChildren(...ETAPPEN.map((e,i)=>{const b=sp.blaetter.find(x=>x.id===sp.bilder[i+1]),k=neu('button',{id:'r'+i,className:b?'voll':'',ariaLabel:`Etappenbild ${i+1}: ${e.n}`,onclick:()=>b?zeigeBlatt(b):weg()});k.style.left=[72.69,86.93][i%2]+'%';k.style.top=[16.24,30.83][i>>1]+'%';if(b)k.append(neu('img',{src:src(b),alt:''}));else k.textContent=`Etappe ${i+1}`;return k}));
}
function szene(){const w=innerWidth,h=innerHeight,s=Math.max(w/1600,h/1200),B=1600*s,H=1200*s,f=w<621?.42:w<h?.65:.5,e=$('szene').style;e.width=B+'px';e.height=H+'px';e.left=cl(w/2-f*B,w-B,0)+'px';e.top=cl(h/2-.47*H,h-H,0)+'px'}
addEventListener('resize',szene);
/* Vergroessern verhindern. Ist die Seite doch vergroessert, bleibt das Verkleinern mit zwei Fingern erlaubt. */
const vv=window.visualViewport,gross=()=>!!vv&&vv.scale>1.03;for(const t of['gesturestart','gesturechange'])addEventListener(t,e=>{if(!gross())e.preventDefault()},{passive:false});
if(vv){const f=()=>{const g=gross();document.documentElement.classList.toggle('lupe',g);const l=$('lupe');l.hidden=!g;if(g){l.style.left=vv.offsetLeft+vv.width/2+'px';l.style.top=vv.offsetTop+12/vv.scale+'px';l.style.transform=`translateX(-50%) scale(${1/vv.scale})`}};vv.addEventListener('resize',f);vv.addEventListener('scroll',f);f()}

let raumJetzt='';
himmel.beiLage=()=>{const l=himmel.licht();for(const k of['weich','sonne','abend','nacht'])$('arbeit').classList.toggle(k,k===l);wetterText();if(l===raumJetzt)return;raumJetzt=l;
  const a=$('raumA'),b=$('raumB'),n=a.classList.contains('an')?b:a,v=n===a?b:a;n.onload=()=>{n.classList.add('an');setTimeout(()=>v.classList.remove('an'),v.src?900:0)};n.src=`bilder/raum_${l}.webp`;$('fensterbild').src=`bilder/fenster_${l}.webp`};
let blaseUhr=0;$('katze').onclick=()=>{const b=$('blase');b.textContent=wahl(KATZE.filter(k=>k!==b.textContent));b.hidden=false;clearTimeout(blaseUhr);blaseUhr=setTimeout(()=>b.hidden=true,7000)};

/* ---------- Dialoge ---------- */
for(const d of document.querySelectorAll('dialog')){d.querySelector('.zu')?.addEventListener('click',()=>d.close());d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}})}
function weg(){const n=naechste(),S=(e,titel,sub)=>{const s=neu('section',{},neu('h3',{text:titel}),...(sub?[neu('small',{text:sub})]:[]),...e.u.map(q=>{const u=EINHEITEN.find(x=>x.id===q.id),da=sp.done[u.id],pa=sp.papier[u.id];return neu('button',{id:'u-'+u.id,className:(pa&&da?'voll ':da||pa?'halb ':'')+(u===n?'naechst':''),onclick:()=>starte(u,null,da&&!pa?{i:u.a.length+1,g:1}:null)},neu('i'),neu('b',{text:u.t}),neu('span',{text:da&&!pa?'Die Aufgabe auf Papier ist noch offen.':(u.k||u.idee)+(u.nach?` (${u.nach})`:'')}))}));s.style.setProperty('--c',e.f);return s};
  $('weg').replaceChildren(...ETAPPEN.map((e,i)=>S(e,`${i+1}. ${e.n}`)));$('themen').replaceChildren(...THEMEN.map(e=>S(e,e.n,e.nach)));{const q=o=>GRUND.filter(u=>o[u.id]).length;$('w-stand').textContent=`${q(sp.done)} von ${GRUND.length} am iPad geübt, ${q(sp.papier)} auf Papier`}$('d-weg').showModal()}
const UEB=['','Du übst es besser gleich auf Papier.','Teilweise auf Papier übertragbar','Vollständig auf Papier übertragbar'];
let reiter='ueben';
function zeigeReiter(r){reiter=r;for(const b of $('reiter').children)b.setAttribute('aria-selected',String(b.id==='t-'+r));for(const x of ['ueben','beispiele','motive','papier'])$('g-'+x).hidden=x!==r;$('d-ueben').scrollTop=0}
for(const b of $('reiter').children)b.onclick=()=>zeigeReiter(b.id.slice(2));
const bildknopf=(id,bild,name,plan)=>neu('button',{id,className:'bk',onclick:()=>starte(null,plan)},neu('img',{src:`bilder/klein/${bild}.webp`,alt:'',loading:'lazy',width:240,height:170}),neu('span',{text:name}));
function ueben(){const karte=([n,x,v,p])=>{const k=neu(p?'button':'div',{className:'kk',...(p?{onclick:()=>starte(null,p)}:{})},neu('b',{text:n}),neu('span',{text:x}));if(v){const m=neu('em',{ariaLabel:UEB[v],title:UEB[v]});for(let i=1;i<4;i++)m.append(neu('i',{className:i<=v?'v':''}));k.append(m)}return k},gruppe=([g,l])=>neu('section',{},neu('h3',{text:g}),neu('div',{className:'karten'},...l.map(karte)));
  $('kartei').replaceChildren(...KARTEI.slice(0,-1).map(gruppe));$('nurpapier').replaceChildren(...KARTEI.at(-1)[1].map(karte));
  $('beispiele').replaceChildren(...Object.entries(BEISPIELE).map(([k,b])=>bildknopf('bsp-'+k,'b_'+k,b.n,[['beispiel',k],...(ERGAENZEN[k]?[['ergaenzen',b.m,k,{stuhl:'luecken',kistelicht:'schatten'}[k]||'kontur']]:[])])));$('motive').replaceChildren(...Object.entries(MODELLE).map(([k,m])=>bildknopf('m-'+k,'m_'+k,m.n,[['motiv',k,'rahmen','kontur','schatten','farbe']])));$('d-ueben').showModal();zeigeReiter(reiter)}
function buch(){$('b-info').textContent=sp.blaetter.length?(sp.blaetter.length===1?'Ein Blatt':sp.blaetter.length+' Blätter'):'';if(!sp.blaetter.length)return $('blaetter').replaceChildren(neu('p',{className:'leer',text:'Dein Skizzenbuch ist noch leer. Hier findest du später deine fertigen Zeichnungen und die Fotos deiner Arbeiten auf Papier.'})),$('d-buch').open||$('d-buch').showModal();$('blaetter').replaceChildren(...sp.blaetter.map(b=>neu('button',{onclick:()=>zeigeBlatt(b)},neu('img',{src:src(b),alt:'',loading:'lazy'}),`${b.art}, ${b.d}`)));if(!$('d-buch').open)$('d-buch').showModal()}
function zeigeBlatt(b){$('bl-titel').textContent=`${b.art}, ${b.d}`;$('bl-bild').src=src(b);const w=$('bl-weg');w.textContent='Blatt löschen';w.onclick=async()=>{if(w.textContent==='Blatt löschen'){w.textContent='Wirklich endgültig löschen?';return}$('d-blatt').close();await blattWeg(b);atelier();if($('d-buch').open)buch()};$('d-blatt').showModal()}
$('n-weg').onclick=weg;$('n-ueben').onclick=$('regal').onclick=ueben;$('n-buch').onclick=$('buchfleck').onclick=buch;
$('foto-knopf').onclick=()=>{fotoMelder=null;$('foto').click()};
$('foto').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const M=fotoMelder,melde=t=>M?M(t):$('b-info').textContent=t;melde('Foto wird gespeichert …');
  try{const u=URL.createObjectURL(f),i=new Image;await new Promise((a,b)=>{i.onload=a;i.onerror=b;i.src=u});const k=Math.min(1,(ortArt()==='claude'?1200:640)/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);await blattNeu('Auf Papier',c.toDataURL('image/jpeg',.84));if(M)M('Das Foto liegt im Skizzenbuch.');else buch()}
  catch{melde('Das Foto konnte nicht gespeichert werden. Vielleicht ist der Speicher voll.')}};

/* ---------- Wetter und Ort ---------- */
let probe=null;const ausgelagert=()=>!window.claude;
async function frageClaude(ort){
  const s=await claude.use('sample');if(!s)throw new Error('In dieser Ansicht kann Claude das Wetter nicht abfragen. Wähle es unten selbst.');
  const jetzt=new Date().toLocaleString('de-DE',{dateStyle:'full',timeStyle:'short'});
  const r=await s.json([{role:'user',content:`Ermittle mit der Websuche das aktuelle Wetter in diesem Ort: ${JSON.stringify(ort)}. Jetzt ist ${jetzt}. Nimm die neueste Messung oder die Vorhersage für diese Stunde. Antworte nur mit JSON in dieser Form: {"ort":"Ortsname","lat":Zahl,"lon":Zahl,"wetter":"klar|heiter|wolkig|bedeckt|nebel|regen|schnee|gewitter","temperatur":Zahl in Grad Celsius,"bewoelkung":Prozent 0-100,"wind":km/h,"schneedecke":true oder false,"stand":"Uhrzeit oder Datum der Quelle"}. Wenn du nichts Aktuelles findest, antworte {"fehler":"kurzer Grund"}.`}],{webSearch:true,cache:false});
  if(!r||r.fehler||!WETTER[r.wetter]||!isFinite(+r.lat)||!isFinite(+r.lon)||r.lat===null)throw new Error(r?.fehler?'Claude hat kein aktuelles Wetter gefunden: '+String(r.fehler).slice(0,140):'Die Antwort war unvollständig. Versuch es noch einmal.');
  return{ort:{name:String(r.ort||ort).slice(0,60),lat:cl(+r.lat,-90,90),lon:cl(+r.lon,-180,180)},w:{art:r.wetter,temp:isFinite(+r.temperatur)&&r.temperatur!==null?Math.round(+r.temperatur):null,wolken:cl(+r.bewoelkung||WETTER[r.wetter][1],0,100),wind:cl(+r.wind||8,0,120),liegt:!!r.schneedecke,zeit:Date.now()}};
}
function uebernimm(ort,w){if(ort)sp.einst.ort=ort;if(w)sp.wetter=w;sichere();himmel.setze(sp.wetter,sp.einst.ort)}
async function hole(name,still){
  const s=$('w-status');if(!still)s.textContent='Wetter wird geholt …';$('w-holen').disabled=true;
  try{let o=sp.einst.ort,w;if(ausgelagert()){if(!o||name!==o.name){o=await ortSuchen(name);if(!o)throw new Error('Die App konnte diesen Ort nicht finden. Prüfe bitte die Schreibweise.')}w=await openMeteo(o.lat,o.lon)}else({ort:o,w}=await frageClaude(name));
    uebernimm(o,w);$('w-ort').value=o.name;s.textContent=`Aktuell in ${o.name}: ${WETTER[w.art][0]}${w.temp!=null?`, ${w.temp} °C`:''}.`;$('d-wetter').open&&wahlKnoepfe()}
  catch(e){console.warn(e);const c=e?.code;s.textContent=c==='not_granted'?'Ohne deine Zustimmung kann Claude das Wetter nicht abfragen. Wähle es unten selbst.':c==='rate_limited'?'Dein Nutzungslimit ist gerade erreicht. Wähle das Wetter unten selbst.':e instanceof TypeError?'Der Wetterdienst ist nicht erreichbar. Prüfe die Internetverbindung.':e.message||'Das Wetter ließ sich nicht abrufen.'}
  $('w-holen').disabled=false;
}
const hier=()=>new Promise((a,b)=>navigator.geolocation.getCurrentPosition(p=>a({name:'Dein Standort',lat:p.coords.latitude,lon:p.coords.longitude}),b,{timeout:12000,maximumAge:6e5}));
async function holeHier(still){try{if(!still)$('w-status').textContent='Standort wird bestimmt …';const o=await hier();uebernimm(o,await openMeteo(o.lat,o.lon));sp.einst.hier=true;sichere();$('w-ort').value=o.name;$('w-status').textContent=`Aktuell: ${WETTER[sp.wetter.art][0]}, ${sp.wetter.temp} °C.`;wahlKnoepfe()}catch{if(!still)$('w-status').textContent='Der Standort ist nicht freigegeben. Trag deinen Ort oben ein.'}}
function wetterText(){const w=sp.wetter,o=sp.einst.ort;$('w-temp').textContent=w?.temp!=null&&!w.hand?w.temp+'°':'';$('w-text').textContent=w?`${WETTER[w.art][0]}${o&&!w.hand?' in '+o.name.replace('Dein Standort','deiner Nähe'):''}`:'Ort und Wetter einstellen'}
const wahlKnoepfe=()=>$('w-wahl').replaceChildren(...Object.entries(WETTER).map(([k,[n,b]])=>neu('button',{id:'w-'+k,text:n,ariaPressed:String(sp.wetter?.art===k),onclick:()=>{uebernimm(null,{art:k,wolken:b,wind:k==='gewitter'?35:12,liegt:k==='schnee',temp:null,hand:true,zeit:Date.now()});wahlKnoepfe();$('w-status').textContent='Selbst gewählt: '+n+'.'}})));
function zeitAnzeige(){const d=himmel.jetzt();$('w-zeit').value=d.getHours()*60+d.getMinutes();$('w-uhr').textContent=himmel.versatz?d.toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})+' Uhr':'jetzt'}
$('wetter').onclick=()=>{$('w-ort').value=sp.einst.ort?.name||'';$('w-auto').checked=!!sp.einst.auto;$('w-hier').hidden=!ausgelagert()||!navigator.geolocation;const o=sp.einst.ort;if(o){const z=sonnenzeiten(new Date(),o.lat,o.lon),f=x=>x?.toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});$('w-status').textContent=z.auf&&z.unter?`Sonne heute: ${f(z.auf)} bis ${f(z.unter)} Uhr.`:''}else $('w-status').textContent='Wenn du deinen Ort angibst, passen Sonnenstand und Wetter vor dem Fenster zur Wirklichkeit.';wahlKnoepfe();zeitAnzeige();$('d-wetter').showModal()};
$('w-form').onsubmit=e=>{e.preventDefault();const n=$('w-ort').value.trim();if(!n){$('w-status').textContent='Trag zuerst deinen Ort ein.';return}sp.einst.hier=false;hole(n)};$('w-hier').onclick=()=>holeHier();
$('w-auto').onchange=e=>{sp.einst.auto=e.target.checked;sichere()};$('w-links').onchange=e=>{sp.einst.links=e.target.checked;$('arbeit').classList.toggle('linkshand',e.target.checked);sichere()};
$('w-zeit').oninput=e=>{const d=new Date();himmel.versatz=(+e.target.value-d.getHours()*60-d.getMinutes())*60000;zeitAnzeige();clearTimeout(probe);probe=setTimeout(()=>himmel.lage(),60)};
$('w-jetzt').onclick=()=>{himmel.versatz=0;zeitAnzeige();himmel.lage()};$('d-wetter').addEventListener('close',()=>{if(himmel.versatz){himmel.versatz=0;himmel.lage()}});

/* ---------- Start ---------- */
const alt=()=>!sp.wetter||Date.now()-sp.wetter.zeit>54e5;
function anwenden(){$('arbeit').classList.toggle('linkshand',!!sp.einst.links);himmel.setze(sp.wetter||{},sp.einst.ort||undefined)}
szene();himmel.haenge($('luke'),.13);anwenden();atelier();
const auto=()=>{if(!alt()||sp.wetter?.hand)return;if(ausgelagert()){if(sp.einst.hier||!sp.einst.ort)holeHier(true);else if(sp.einst.auto)hole(sp.einst.ort.name,true)}else if(sp.einst.auto&&sp.einst.ort)hole(sp.einst.ort.name,true)};
/* neue Fassung der Seite: laufende Einheit fortsetzen */
window.claude?.hot?.snapshot?.(()=>{merke();return lauf?{plan:lauf.plan,e:lauf.einheit?.id||null,i:lauf.i}:{}});
const fort=d=>{if(!d?.plan||lauf)return;const a=arbeit.lies(),u=EINHEITEN.find(x=>x.id===d.e)||null;starte(u,d.plan,a&&a.e===d.e&&a.i===d.i&&Date.now()-a.t<9e5?a:{i:d.i})};
if(window.claude?.hot)window.claude.hot.ready?window.claude.hot.ready(fort):fort(window.claude.hot.data);
verbinden().then(da=>{if(da){anwenden();if(!lauf)atelier()}auto()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){merke();sichere(true)}else{himmel.lage();auto()}});
if(window.__pruefen)Object.assign(window.__pruefen,{buehne,ablauf:{abschluss},wacht,nimm,topf:f=>{topf=f},kasten,sp,schritt,blatt,himmel,starte,EINHEITEN,station:()=>st,lauf:()=>lauf});

/* Neue Fassung: Sie laedt im Hintergrund und gilt ab dem naechsten Besuch im Atelier. Eine laufende Uebung wird nicht unterbrochen. */
window.neuLaden=()=>{if(!lauf&&!radio.sender&&!document.querySelector('dialog[open]'))location.reload()};if(window.neueFassung)window.neuLaden();

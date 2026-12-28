/* Lektionen: Ziel und Vorbild, Stift- und Pinselhaltung, Schraffur, Oberflaechen, Aquarelltechniken, Miniaturen, Proportionen, Papier */
import {hyp,cl,mix,mittel,median,GRAD,TINTE,BLAU,ROT,neu,zuf} from './basis.js';
import {KUNST} from './daten.js';
import {sp,sichere} from './speicher.js';
import {heute} from './stift.js';
const SCH='"Nunito Sans",system-ui,sans-serif';
const kasten=(c,f,W,H,an,t)=>{const x=f[0]*W,y=f[1]*H,w=f[2]*W,h=f[3]*H;c.save();c.strokeStyle=an?BLAU:'#d3d7e4';c.lineWidth=an?2.5:1.5;c.strokeRect(x,y,w,h);if(t){c.fillStyle=an?BLAU:'#7d8196';c.font='600 16px '+SCH;c.fillText(t,x+2,y-8)}c.restore();return[x,y,w,h]};
const inFeld=(s,f,W,H)=>{const m=s.p[s.p.length>>1];return m[0]>f[0]*W&&m[0]<(f[0]+f[2])*W&&m[1]>f[1]*H&&m[1]<(f[1]+f[3])*H};
/* mittlere Schwaerzung in einem Feld */
const ton=(t,f,p=.06)=>{const x0=(f[0]+f[2]*p)*t.w|0,x1=(f[0]+f[2]*(1-p))*t.w|0,y0=(f[1]+f[3]*p)*t.h|0,y1=(f[1]+f[3]*(1-p))*t.h|0;let s=0,n=0;for(let y=y0;y<y1;y+=2)for(let x=x0;x<x1;x+=2){s+=t.d[y*t.w+x];n++}return n?s/n:0};
/* Strich an Umkehrpunkten in einzelne Zuege teilen */
const zuege=s=>{const o=[];let a=0;const p=s.p;for(let i=4;i<p.length-3;i++){const u=[p[i][0]-p[i-4][0],p[i][1]-p[i-4][1]],v=[p[i+3][0]-p[i][0],p[i+3][1]-p[i][1]];if(u[0]*v[0]+u[1]*v[1]<-.25*hyp(...u)*hyp(...v)){if(i-a>4)o.push(p.slice(a,i+1));a=i;i+=3}}if(p.length-a>2)o.push(p.slice(a));return o.filter(q=>hyp(q[q.length-1][0]-q[0][0],q[q.length-1][1]-q[0][1])>12)};
const winkel=q=>{let a=Math.atan2(q[q.length-1][1]-q[0][1],q[q.length-1][0]-q[0][0])*GRAD;return a<0?a+180:a>=180?a-180:a};
const wdiff=(a,b)=>{const d=Math.abs(a-b)%180;return Math.min(d,180-d)};

/* ---------- Ziel der Einheit mit Vorbild und erreichbarem Ergebnis ---------- */
export function ziel(ui,blatt,u){return{striche:[],darf(){return false},strich(){},start(){ui.beispiel(u,true);this.tafel();blatt.neu()},ende(){ui.beispiel(null)},
  tafel(){ui.zeige({titel:u.t,text:u.idee,marke:'Wozu',rueck:u.nutzen,knoepfe:[['Los geht’s',()=>ui.nach(),1]]})}}}

/* ---------- Stift und Pinsel halten ---------- */
const SEITEN={
 stift:[
  {b:'schreiben',t:'Schreibgriff',x:'Für Einzelheiten und kurze Linien. Fasse den Stift etwa drei Fingerbreit hinter der Spitze. Er liegt locker auf dem Mittelfinger, der Zeigefinger führt.',a:'Zieh im Feld fünf kurze, senkrechte Striche.',f:[[.2,.24,.6,.5,'Kurze Linien']],n:5,
   p(l){const w=median(l.map(s=>s.win));return l[0].win===undefined?'':w<40?`Dein Stift liegt mit ${w.toFixed(0)}° recht flach. Für feine Linien richte ihn etwas auf.`:`Gut, dein Stift steht mit etwa ${w.toFixed(0)}° zum Blatt.`}},
  {b:'zeichnen',t:'Zeichengriff',x:'Für lange Linien und breite Schattierung. Der Stift liegt flach unter der Hand: Daumen auf der einen Seite, Finger auf der anderen. Die Bewegung kommt aus dem Arm.',a:'Fülle das Feld mit breiten Strichen.',f:[[.12,.2,.76,.6,'Breite Fläche']],n:6,kontext:'ton',
   p(l){const w=median(l.map(s=>s.win));return l[0].win===undefined?'':w>44?`Dein Stift steht noch bei ${w.toFixed(0)}°. Leg ihn flacher, bis der Strich breit und körnig wird.`:`Gut, mit etwa ${w.toFixed(0)}° färbt die Seite der Mine breite Flächen.`}},
  {b:'haerte',t:'Härtegrade',x:'H steht für hart: heller, feiner Strich. B (englisch „black“) ist weich: dunkler, breiter Strich. HB liegt dazwischen. Je höher die Zahl vor dem B, desto dunkler.',a:'Fülle die drei Felder mit gleichem Druck. In jedem Feld zeichnest du mit dem angegebenen Bleistift.',f:[[.06,.26,.27,.44,'H, hell'],[.365,.26,.27,.44,'HB, mittel'],[.67,.26,.27,.44,'4B, dunkel']],n:15,je:5,grade:1,kontext:'ton',
   p:()=>'Gleicher Druck, drei Tonwerte. Nimm H für das Gerüst, HB für die Kontur und 4B für dunkle Schatten.'},
  {b:'fest',t:'Wie viel Druck?',x:'Viele Anfänger drücken zu fest. Auf Papier entstehen dann Rillen, die Linie lässt sich nicht mehr radieren und die Hand ermüdet. Diese Übung stellt den Stift-Check auf deine Hand ein.',a:'Zieh in jedes Feld fünf Striche: zuerst kaum spürbar, dann so wie beim Schreiben, dann kräftig.',f:[[.06,.26,.27,.44,'zart'],[.365,.26,.27,.44,'normal'],[.67,.26,.27,.44,'kräftig']],n:15,je:5,kontext:'frei',
   p(l,G){const d=G.map(g=>median(g.map(s=>s.dr??0)));if(l[0].dr===undefined)return'';if(d[1]-d[0]<.04||d[2]-d[1]<.06)return'Die drei Felder unterscheiden sich kaum. Wiederhole die Übung mit größeren Unterschieden.';sp.einst.druck={zart:d[0],normal:d[1],fest:d[2]};sichere();return`Eingestellt. Die App meldet sich ab jetzt, wenn du über längere Zeit deutlich stärker drückst als in der Mitte. ${d[1]>.5?'Schon dein normaler Druck ist hoch. Übe öfter das zarte Feld.':''}`}},
  {b:'zeichnen',t:'Handgelenk, Ellbogen, Schulter',x:'Kurze Striche kommen aus dem Handgelenk, mittlere aus dem Ellbogen, lange aus der Schulter. Je länger die Linie, desto weiter oben beginnt die Bewegung.',a:'Zieh vier lange Linien über das ganze Blatt, ohne die Hand abzulegen.',f:[[.03,.12,.94,.78,'']],n:4,
   p(l,G,W){const g=mittel(l.map(s=>Math.abs(s.p[s.p.length-1][0]-s.p[0][0])/W));return g<.6?'Noch zu kurz. Beginne an einem Rand und zieh bis zum anderen.':'Lange, durchgehende Linien aus dem ganzen Arm.'}}],
 pinsel:[
  {b:'pinsel',t:'Den Pinsel weit hinten fassen',x:'Halte den Pinsel in der Mitte des Stiels oder noch weiter hinten. So bewegt sich der ganze Arm und deine Hand verdeckt das Bild nicht. Die Haare liegen mit der breiten Seite auf, nicht mit der Spitze.',a:'Zieh vier breite Bahnen über das Blatt.',f:[[.05,.14,.9,.72,'']],n:4,werk:'pinsel',p:()=>'Breite Bahnen decken schnell. Auf Papier nimmst du für jede Bahn neue Farbe auf.'},
  {b:'pinselspitz',t:'Dünn und breit mit einem Pinsel',x:'Steht der Pinsel senkrecht und berührt nur die Spitze das Papier, wird die Linie dünn. Mit mehr Druck spreizen sich die Haare und der Strich wird breit.',a:'Zieh drei Striche, die dünn beginnen, in der Mitte breit werden und dünn enden.',f:[[.05,.14,.9,.72,'']],n:3,werk:'pinsel',
   p(l){if(l[0].dr===undefined)return'';const g=l.filter(s=>{const p=s.p.map(q=>q[2]),n=p.length;return n>8&&mittel(p.slice(n*.35|0,n*.65|0))-Math.max(mittel(p.slice(0,n*.12|0||1)),mittel(p.slice(n*.88|0)))>.10}).length;return g>=2?'Der Strich schwillt an und wieder ab. Genau so entstehen Blätter und Gräser.':'Der Unterschied ist noch gering. Beginne fast ohne Druck und werde erst in der Mitte kräftig.'}}],
 visieren:[{b:'visieren',t:'Visieren',x:'',liste:['Arm strecken, ein Auge schließen.','Stiftspitze an die Oberkante, Daumen an die Unterkante legen.','Stift drehen: Wie oft passt die Höhe in die Breite?'],a:'Miss einen Gegenstand in deiner Nähe und zeichne seinen Rahmen.',f:[],n:0,p:()=>''}]
};
export function haltung(ui,blatt,art){
  const S=SEITEN[art];return{striche:[],i:0,rm:'',erg:false,tray:null,
    get werk(){return S[this.i].werk||'stift'},get farbe(){return S[this.i].werk?'#4f7cc4':TINTE},get kontext(){return S[this.i].kontext||'strich'},
    /* Haertegrad richtet sich nach dem Feld, in dem der Strich beginnt */
    grad(p){const q=S[this.i],i=q.grade?q.f.findIndex(f=>p[0]>=(f[0]-.02)*blatt.W&&p[0]<(f[0]+f[2]+.02)*blatt.W):-1;return i<0?undefined:i},
    start(){ui.bild(`bilder/hand_${S[this.i].b}.webp`);this.striche=[];this.rm='';this.erg=false;this.tafel();blatt.neu()},
    gruppen(){return S[this.i].f.map(f=>this.striche.filter(s=>inFeld(s,f,blatt.W,blatt.H)))},
    darf(){return true},strich(s){const q=S[this.i];this.striche.push(s);const G=this.gruppen(),voll=q.n&&(q.je?G.every(g=>g.length>=q.je):this.striche.length>=q.n);if(voll){this.rm=q.p(this.striche,G,blatt.W)||'Den Winkel und den Druck misst die App nur mit dem Apple Pencil.';this.erg=true}this.tafel();blatt.neu()},
    tafel(){const q=S[this.i],l=this.i===S.length-1,fertig=this.erg||!q.n;ui.zeige({titel:q.t+(S.length>1?` (${this.i+1}/${S.length})`:''),text:q.x,marke:this.rm?'':'Aufgabe',rueck:this.rm||q.a,liste:q.liste,knoepfe:[fertig&&(l?ui.weiter():['Weiter: '+S[this.i+1].t,()=>{this.i++;this.start()},1]),this.striche.length&&['Noch einmal',()=>this.start()],!fertig&&(l?ui.springen():['Überspringen',()=>{this.i++;this.start()}])]})},
    unter(c,W,H){for(const f of S[this.i].f)kasten(c,f,W,H,true,f[4])}
  };
}

/* ---------- Schraffur ---------- */
const FS=[[.06,.10,.41,.36],[.53,.10,.41,.36],[.06,.58,.41,.36],[.53,.58,.41,.36]],NS=['Parallelschraffur','Enge Schraffur','Kreuzschraffur','Formschraffur'];
export function schraffur(ui,blatt){
  const T=['Fülle das Feld mit parallelen Strichen in gleichem Abstand. Lass zwischen den Strichen Papier stehen.','Gleiche Richtung, aber engere Striche. Dieses Feld soll dunkler werden als das erste, ohne stärker zu drücken.','Zeichne eine Lage Striche und lege eine zweite quer darüber. Durch die Kreuzung wird der Tonwert dunkler.','Das ist ein Zylinder. Zeichne leicht gebogene Striche quer zu seiner Achse, wie Ringe um eine Rolle.'];
  return{striche:[],kontext:'ton',farbe:TINTE,tray:'blei',i:0,rm:'',t:[],start(){this.striche=[];this.i=0;this.rm='';this.t=[];this.tafel();blatt.neu()},darf(){return this.i<4},strich(s){s.fe=this.i;this.striche.push(s);if(this.striche.filter(q=>q.fe===this.i).length<4)this.tafel();blatt.neu()},
    pruefen(){const l=this.striche.filter(q=>q.fe===this.i&&inFeld(q,FS[this.i],blatt.W,blatt.H)),z=l.flatMap(zuege),v=ton(blatt.tinte(),FS[this.i]);if(z.length<6){this.rm='Das Feld ist noch fast leer. Fülle es ganz.';return this.tafel()}
      const w=z.map(winkel),m=w.map(a=>[a,mittel(w.map(b=>wdiff(a,b)))]).sort((a,b)=>a[1]-b[1])[0][0],st=mittel(w.map(a=>wdiff(a,m)));let ok=false;
      if(this.i===0){ok=st<9;this.rm=ok?'Die Striche verlaufen gleichmäßig in eine Richtung.':`Die Striche schwanken um etwa ${st.toFixed(0)}° in der Richtung. Dreh das iPad so, dass sich dein Arm frei bewegen kann.`}
      if(this.i===1){const d=v-(this.t[0]||0);ok=d>.03;this.rm=ok?'Der Tonwert ist dunkler, weil die Striche enger liegen. Mehr Druck ist dafür nicht nötig.':'Kaum dunkler als das erste Feld. Setze weitere Striche in die Zwischenräume.'}
      if(this.i===2){const q=w.filter(a=>wdiff(a,m)>35).length/w.length;ok=q>.18;this.rm=ok?'Zwei Strichrichtungen ergeben einen dunklen, dichten Tonwert.':'Die zweite Richtung fehlt noch. Zeichne sie deutlich schräg zur ersten.'}
      if(this.i===3){const b=mittel(z.map(q=>{const a=q[0],e=q[q.length-1],k=q[q.length>>1],L=hyp(e[0]-a[0],e[1]-a[1]);return Math.abs((e[0]-a[0])*(k[1]-a[1])-(e[1]-a[1])*(k[0]-a[0]))/L/L}));ok=b>.035;this.rm=ok?'Durch die gebogenen Striche wirkt der Zylinder rund.':'Die Striche sind noch gerade. Biege sie leicht, alle in dieselbe Richtung.'}
      if(ok){this.t[this.i]=v;this.i++}this.tafel();blatt.neu()},
    tafel(){if(this.i>3)return ui.zeige({titel:'Vier Schraffuren',text:'Diese vier Schraffuren genügen für die meisten Schatten.',rueck:this.rm,knoepfe:[ui.weiter(),['Ins Skizzenbuch',b=>ui.ablegen('Schraffur',b)],['Noch einmal',()=>this.start()]]});
      const n=this.striche.filter(q=>q.fe===this.i).length;ui.zeige({titel:`${NS[this.i]} (${this.i+1}/4)`,text:T[this.i],rueck:this.rm,knoepfe:[n>1&&['Feld prüfen',()=>this.pruefen(),1],n>1&&this.rm&&['Trotzdem weiter',()=>{this.t[this.i]=ton(blatt.tinte(),FS[this.i]);this.i++;this.rm='';this.tafel();blatt.neu()}],n&&['Rückgängig',()=>{this.striche.pop();this.tafel();blatt.neu()}],ui.springen()]})},
    unter(c,W,H){FS.forEach((f,i)=>{const[x,y,w,h]=kasten(c,f,W,H,i===this.i,NS[i]);if(i===3){c.save();c.strokeStyle='#9aa3bb';c.lineWidth=2;const cx=x+w/2,r=w*.27,e=h*.07;c.beginPath();c.ellipse(cx,y+h*.16,r,e,0,0,7);c.moveTo(cx-r,y+h*.16);c.lineTo(cx-r,y+h*.84);c.ellipse(cx,y+h*.84,r,e,0,Math.PI,0,true);c.lineTo(cx+r,y+h*.16);c.stroke();c.restore()}})}
  };
}

/* ---------- Oberflaechen ---------- */
const MUSTER={
  Laub(c,x,y,w,h){for(let i=0;i<150;i++){const a=zuf(.06,.94),b=zuf(.06,.94);if(Math.random()>.25+a*.35+b*.5)continue;const r=w*.028;c.moveTo(x+a*w-r,y+b*h);c.quadraticCurveTo(x+a*w,y+b*h-r*1.7,x+a*w+r,y+b*h)}},
  Holz(c,x,y,w,h){const ay=.52;for(let i=0;i<13;i++){const q=(i+.5)/13;c.moveTo(x+w*.03,y+q*h);for(let t=.03;t<=.97;t+=.04){const d=Math.exp(-(((t-.58)/.13)**2)),k=Math.sign(q-ay)*d*.07*Math.exp(-(((q-ay)/.22)**2));c.lineTo(x+t*w,y+(q+k+.006*Math.sin(t*11+i))*h)}}for(const r of[.02,.045]){c.moveTo(x+(.58+r*1.6)*w,y+ay*h);c.ellipse(x+.58*w,y+ay*h,r*1.6*w,r*h,0,0,6.3)}},
  Stein(c,x,y,w,h){let q=[.05,.45];for(let i=0;i<9;i++){const n=[q[0]+.1,cl(q[1]+zuf(-.09,.09),.2,.7)];c.moveTo(x+q[0]*w,y+q[1]*h);c.lineTo(x+n[0]*w,y+n[1]*h);q=n}for(let i=0;i<95;i++){const a=zuf(.05,.95),b=zuf(.05,.95),r=zuf(1,3);if(Math.random()>.3+b*.7)continue;c.moveTo(x+a*w+r,y+b*h);c.arc(x+a*w,y+b*h,r,0,6.3)}for(let i=0;i<14;i++){const a=zuf(.1,.85),b=zuf(.6,.92);c.moveTo(x+a*w,y+b*h);c.lineTo(x+(a+.06)*w,y+(b-.03)*h)}},
  Fell(c,x,y,w,h){for(let i=0;i<230;i++){const a=zuf(.05,.92),b=zuf(.05,.88);if(Math.random()>.35+b*.6)continue;const l=w*zuf(.05,.08);c.moveTo(x+a*w,y+b*h);c.quadraticCurveTo(x+a*w+l*.5,y+b*h+l*.15,x+a*w+l*.8,y+b*h+l*.7)}}
},TM={Laub:'Kleine Bögen, unten rechts dichter, im Licht nur wenige.',Holz:'Lange, gleichmäßige Linien, die um ein Astloch herumführen.',Stein:'Ein Riss, Punkte und kurze Striche, im Schatten mehr davon.',Fell:'Kurze, leicht gebogene Striche in Wuchsrichtung, die ohne Druck auslaufen.'};
export function struktur(ui,blatt,nur=[]){
  const N=nur.length?nur:Object.keys(MUSTER),F=[.55,.18,.40,.64],V=[.05,.18,.40,.64];
  return{striche:[],kontext:'strich',farbe:TINTE,tray:'blei',i:0,rm:'',start(){this.striche=[];this.vorlage=null;this.tafel();blatt.neu()},darf(){return true},strich(s){this.striche.push(s);if(this.striche.length===6)this.tafel();blatt.neu()},
    umbruch(){this.vorlage=null},
    bau(W,H){const n=document.createElement('canvas');n.width=W;n.height=H;const c=n.getContext('2d');c.strokeStyle=TINTE;c.lineWidth=1.7;c.lineCap='round';c.beginPath();MUSTER[N[this.i]](c,V[0]*W,V[1]*H,V[2]*W,V[3]*H);c.stroke();const d=c.getImageData(V[0]*W,V[1]*H,V[2]*W,V[3]*H).data;let s=0;for(let i=3;i<d.length;i+=16)s+=d[i];this.soll=s/255/(d.length/16)*.83;return n},
    pruefen(){const v=ton(blatt.tinte(),F,.02),q=v/this.soll;this.rm=q<.55?'Dein Feld wirkt heller und leerer als die Vorlage. Setze dichtere Stellen im Schatten.':q>1.9?'Dein Feld ist deutlich dunkler. Bei Oberflächen genügt es, einen Teil anzudeuten.':'Etwa gleich dicht wie die Vorlage. Vergleiche jetzt noch die Richtung der Striche.';this.tafel()},
    tafel(){const l=this.i===N.length-1;ui.zeige({titel:`${N[this.i]} (${this.i+1}/${N.length})`,text:'Übertrage die Oberfläche in das leere Feld. Kopiere nicht jeden Strich, sondern die Strichart.',marke:this.rm?'':'Tipp',rueck:this.rm||TM[N[this.i]],knoepfe:[this.striche.length>5&&(l?ui.weiter():['Weiter: '+N[this.i+1],()=>{this.i++;this.rm='';this.start()},1]),this.striche.length>5&&['Vergleichen',()=>this.pruefen()],this.striche.length&&['Rückgängig',()=>{this.striche.pop();this.tafel();blatt.neu()}],ui.springen()]})},
    unter(c,W,H){this.vorlage??=this.bau(W,H);c.drawImage(this.vorlage,0,0,W,H);kasten(c,V,W,H,false,'Vorlage');kasten(c,F,W,H,true,'Dein Feld')}
  };
}

/* ---------- Aquarelltechniken: Anschauung, geuebt wird auf Papier ---------- */
const AQ=[
 {n:'Lasur',w:'pinsel',x:'Eine Lasur ist eine dünne Farbschicht über einer trockenen. Male eine Bahn, warte drei Sekunden und lege eine zweite quer darüber. Ohne Pause fließen beide ineinander.',p:'Warte, bis die erste Schicht matt ist und sich am Handrücken nicht mehr kühl anfühlt.'},
 {n:'Nass-in-nass',w:'nass',x:'Farbe auf nasses Papier. Sie läuft aus und bekommt weiche Ränder. Geeignet für Wolken, Dunst und entfernte Hügel.',p:'Befeuchte die Fläche. Warte, bis das Wasser nicht mehr steht und das Papier nur noch matt glänzt. Setze dann die Farbe hinein.'},
 {n:'Trockenpinsel',w:'trocken',x:'Wenig Wasser, rasch über das Papier gezogen. Die Farbe bleibt nur auf den Erhebungen haften. Geeignet für Rinde, Gras und glitzerndes Wasser.',p:'Streif den Pinsel am Küchenpapier ab und halte ihn flach.'},
 {n:'Auswischen',w:'lappen',vor:1,x:'So nimmst du Farbe wieder auf. Das Feld ist schon gefärbt: Zieh mit dem feuchten, sauberen Pinsel eine helle Wolke hinein.',p:'Solange die Farbe feucht ist, genügt ein sauberer Pinsel. Später hilft Küchenpapier nur noch teilweise.'}];
export function aquarell(ui,blatt){
  return{striche:[],i:0,tray:{kraft:1},get werk(){return AQ[this.i]?.w||'pinsel'},farbe:'#2f6fb8',kontext:'frei',start(){this.striche=[];this.i=0;this.tafel();blatt.neu()},darf(){return this.i<4},strich(s){s.fe=this.i;s.clip=this.i;this.striche.push(s);this.tafel();blatt.neu()},
    get clipNr(){return this.i},clip(i){const p=new Path2D,f=FS[i];p.rect(f[0]*blatt.W,f[1]*blatt.H,f[2]*blatt.W,f[3]*blatt.H);return p},
    immer(c,W,H){const f=FS[3];if(this.i<3)return;c.fillStyle='#8fb4dc';c.fillRect(f[0]*W,f[1]*H,f[2]*W,f[3]*H)},
    tafel(){if(this.i>3)return ui.zeige({titel:'Vier Techniken im Vergleich',text:'Die fünfte Technik ist das Aussparen. Weiß ist im Aquarell das unbemalte Papier. Du entscheidest vor dem ersten Pinselstrich, was frei bleibt.',marke:'Hinweis',rueck:'Der Bildschirm zeigt nur die Wirkung. Den Umgang mit Wasser und Trockenzeit lernst du im nächsten Schritt mit echter Farbe.',knoepfe:[ui.weiter(),['Ins Skizzenbuch',b=>ui.ablegen('Aquarelltechniken',b)],['Noch einmal',()=>this.start()]]});
      const q=AQ[this.i],da=this.striche.some(s=>s.fe===this.i);ui.zeige({titel:`${q.n} (${this.i+1}/4)`,text:q.x,marke:'Auf Papier',rueck:q.p,knoepfe:[da&&['Weiter',()=>{this.i++;this.tafel();blatt.neu()},1],da&&['Rückgängig',()=>{this.striche.pop();this.tafel();blatt.neu()}],ui.springen()]})},
    unter(c,W,H){FS.forEach((f,i)=>kasten(c,f,W,H,i===this.i,AQ[i].n))}
  };
}

/* ---------- Miniaturen ---------- */
export function miniaturen(ui,blatt){
  const F=[[.05,.12,.42,.33],[.53,.12,.42,.33],[.20,.58,.26,.36]],N=['Quer, Horizont tief','Quer, Horizont hoch','Hochformat'];
  return{striche:[],tray:'blei',farbe:TINTE,kontext:'kontur',merkbar:true,darfFest:true,start(){ui.slot('fenster',true);this.tafel();blatt.neu()},darf(){return true},strich(s){this.striche.push(s);if(this.striche.length%6===1)this.tafel();blatt.neu()},
    tafel(){const G=F.map(f=>this.striche.filter(s=>inFeld(s,f,blatt.W,blatt.H)).length),n=G.filter(g=>g>2).length;ui.zeige({titel:'Drei Miniaturen',text:'Miniaturen sind kleine Kompositionsskizzen. Zeichne den Blick aus dem Fenster dreimal, je höchstens zwei Minuten: nur große Flächen in drei Tonwerten.',marke:'Tipp',rueck:n===3?'Kneif die Augen zusammen. Welche Miniatur ist am besten zu erkennen? Nimm sie für das große Bild.':'Setze das Hauptmotiv nicht in die Mitte, sondern auf eine der Drittellinien.',knoepfe:[n===3&&ui.weiter(()=>ui.ablegen('Miniaturen')),this.striche.length&&['Rückgängig',()=>{this.striche.pop();this.tafel();blatt.neu()}],ui.springen()]})},
    immer(c,W,H){F.forEach((f,i)=>{const[x,y,w,h]=kasten(c,f,W,H,true,N[i]);c.save();c.strokeStyle='#dfe5f2';c.lineWidth=1;c.beginPath();for(const t of[1/3,2/3]){c.moveTo(x+w*t,y);c.lineTo(x+w*t,y+h);c.moveTo(x,y+h*t);c.lineTo(x+w,y+h*t)}c.stroke();c.restore()})}
  };
}

/* ---------- Proportionen: Lage schaetzen, dann erscheint die Figur ---------- */
const PRO={
 figur:{t:'Die Figur messen',schluss:'Der Kopf passt etwa siebeneinhalbmal in die Körperhöhe. Die Mitte liegt am Schritt, nicht am Bauch.',teile:[['der Schritt, also der Ansatz der Beine',3.8/7.5],['die Knie',5.55/7.5],['die Schulterlinie',1.4/7.5],['die Taille',2.75/7.5]],
  male(c,x,y,h){const k=h/7.5,E=(a,b,rx,ry,w=0)=>{c.beginPath();c.ellipse(x+a*k,y+b*k,rx*k,ry*k,w,0,7);c.stroke()},L=(...p)=>{c.beginPath();c.moveTo(x+p[0]*k,y+p[1]*k);for(let i=2;i<p.length;i+=2)c.lineTo(x+p[i]*k,y+p[i+1]*k);c.stroke()};E(0,.5,.36,.5);L(0,1,0,1.35);E(0,2.05,.62,.72);E(0,3.35,.56,.45);L(-.85,1.4,.85,1.4);for(const s of[-1,1]){L(s*.85,1.4,s*1.05,2.8,s*1.0,3.9);E(s*1.0,4.12,.12,.24);L(s*.34,3.75,s*.40,5.55,s*.42,7.25);E(s*.55,7.38,.26,.1);for(const[a,b]of[[s*1.05,2.8],[s*.40,5.55],[s*.85,1.4]]){c.beginPath();c.arc(x+a*k,y+b*k,.09*k,0,7);c.stroke()}}}},
 kopf:{t:'Den Kopf messen',schluss:'Die Augen liegen auf halber Höhe des ganzen Kopfes. Stirn und Haare nehmen also die ganze obere Hälfte ein. Anfänger zeichnen sie oft zu klein.',teile:[['die Augenlinie',.5],['die Unterkante der Nase',.71],['die Mundlinie',.81],['der Haaransatz',.17]],
  male(c,x,y,h){const E=(a,b,rx,ry)=>{c.beginPath();c.ellipse(x+a*h,y+b*h,rx*h,ry*h,0,0,7);c.stroke()};c.beginPath();c.moveTo(x-.34*h,y+.42*h);c.bezierCurveTo(x-.36*h,y-.14*h,x+.36*h,y-.14*h,x+.34*h,y+.42*h);c.bezierCurveTo(x+.33*h,y+.74*h,x+.17*h,y+h,x,y+h);c.bezierCurveTo(x-.17*h,y+h,x-.33*h,y+.74*h,x-.34*h,y+.42*h);c.stroke();
    for(const s of[-1,1]){c.beginPath();c.moveTo(x+s*.075*h,y+.505*h);c.quadraticCurveTo(x+s*.145*h,y+.455*h,x+s*.215*h,y+.5*h);c.quadraticCurveTo(x+s*.145*h,y+.535*h,x+s*.075*h,y+.505*h);c.stroke();E(s*.145,.498,.026,.026);c.beginPath();c.moveTo(x+s*.06*h,y+.425*h);c.quadraticCurveTo(x+s*.15*h,y+.385*h,x+s*.24*h,y+.43*h);c.stroke();E(s*.362,.585,.035,.095)}
    c.beginPath();c.moveTo(x-.075*h,y+.69*h);c.quadraticCurveTo(x-.04*h,y+.725*h,x,y+.71*h);c.quadraticCurveTo(x+.04*h,y+.725*h,x+.075*h,y+.69*h);c.moveTo(x-.115*h,y+.81*h);c.quadraticCurveTo(x,y+.825*h,x+.115*h,y+.81*h);c.moveTo(x-.07*h,y+.85*h);c.quadraticCurveTo(x,y+.875*h,x+.07*h,y+.85*h);c.moveTo(x-.31*h,y+.30*h);c.quadraticCurveTo(x-.2*h,y+.15*h,x,y+.17*h);c.quadraticCurveTo(x+.2*h,y+.15*h,x+.31*h,y+.30*h);c.stroke()}}
};
export function proportion(ui,blatt,art){
  const Q=PRO[art];return{striche:[],i:0,ab:[],rm:'',kontext:'strich',werk:'stift',farbe:TINTE,start(){this.striche=[];this.i=0;this.ab=[];this.rm='';this.warte=false;this.tafel();blatt.neu()},mass(){const h=blatt.H*.86,y=blatt.H*.07;return{x:blatt.W*.5,y,h}},darf(){return this.i<Q.teile.length&&!this.warte},
    strich(s){const m=this.mass(),y=mittel(s.p.map(p=>p[1])),f=((y-m.y)/m.h-Q.teile[this.i][1])*100;if(Math.max(...s.p.map(p=>p[0]))-Math.min(...s.p.map(p=>p[0]))<25){this.rm='Zieh einen waagrechten Strich quer über die Mittellinie.';this.tafel();blatt.neu();return}this.striche.push(s);this.ab.push(Math.abs(f));this.warte=true;this.rm=Math.abs(f)<2.5?'Sehr genau geschätzt.':`${Math.abs(f).toFixed(0)} % der Höhe zu weit ${f>0?'unten':'oben'}. Blau zeigt die übliche Lage.`;this.tafel();blatt.neu()},
    tafel(){const n=Q.teile.length;if(this.i>=n)return ui.zeige({titel:Q.t,text:Q.schluss,rueck:`Mittlere Abweichung: ${mittel(this.ab).toFixed(0)} %. Die Angaben sind Durchschnittswerte. Bei einem echten Menschen misst du nach.`,knoepfe:[ui.weiter(),['Noch einmal',()=>this.start()]]});
      ui.zeige({titel:`${Q.t} (${this.i+1}/${n})`,text:`Oben ist der Scheitel, unten ${art==='figur'?'sind die Fußsohlen':'das Kinn'}. Wo liegt ${Q.teile[this.i][0]}? Zieh dort einen waagrechten Strich.`.replace('Wo liegt die Knie','Wo liegen die Knie'),rueck:this.rm,knoepfe:[this.warte&&[this.i+1<n?'Weiter':'Ergebnis',()=>{this.i++;this.warte=false;this.rm='';this.tafel();blatt.neu()},1],!this.warte&&ui.springen()]})},
    unter(c){const m=this.mass(),e=this.i>=Q.teile.length;c.save();c.strokeStyle='#9fb4e6';c.lineWidth=2;const b=art==='figur'?m.h*.17:m.h*.38;c.beginPath();for(const t of[0,1]){c.moveTo(m.x-b,m.y+m.h*t);c.lineTo(m.x+b,m.y+m.h*t)}c.moveTo(m.x,m.y);c.lineTo(m.x,m.y+m.h);c.stroke();if(art==='figur'){c.setLineDash([4,5]);c.beginPath();c.ellipse(m.x,m.y+m.h/15,m.h/21,m.h/15,0,0,7);c.stroke();c.setLineDash([])}
      c.strokeStyle=BLAU;c.lineWidth=2.5;c.font='600 16px '+SCH;c.fillStyle=BLAU;Q.teile.forEach(([n,t],i)=>{if(i<this.i||i===this.i&&this.warte){c.beginPath();c.moveTo(m.x-b,m.y+m.h*t);c.lineTo(m.x+b,m.y+m.h*t);c.stroke();const q=n.replace(/^(der|die|das) /,'').replace(/,.*/,'').replace('Unterkante der Nase','Nase'),w=c.measureText(q).width;c.fillText(q,Math.min(m.x+b+8,blatt.W-w-8),m.y+m.h*t-7)}});if(e){c.strokeStyle=TINTE;c.lineWidth=2.4;c.lineCap='round';Q.male(c,m.x,m.y,m.h)}c.restore()}
  };
}

/* ---------- Uebertrag auf Papier ---------- */
export function papier(ui,blatt,u){
  return{striche:[],ja:new Set,darf(){return false},strich(){},start(){ui.papierblatt(u,this);this.tafel();blatt.neu()},ende(){ui.papierblatt(null)},
    tafel(h){const f=sp.papier[u.id];ui.zeige({titel:'Jetzt auf Papier',text:'Auf Papier lernst du den Umgang mit dem echten Material. Nimm dir dafür mindestens so viel Zeit wie am iPad.',marke:'Hinweis',rueck:h||(f?'Diese Aufgabe hast du schon auf Papier gemacht. Eine Wiederholung festigt die Technik.':''),knoepfe:[['Auf Papier gemacht',()=>{sp.papier[u.id]=Date.now();sichere();ui.fertig()},1],['Foto ins Skizzenbuch',()=>ui.foto(t=>this.tafel(t))],['Später machen',()=>ui.fertig()]]})}
  };
}

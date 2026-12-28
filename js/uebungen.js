/* Uebungen: Striche, Boegen, Ellipsen, Tonwerte, Verlauf, Augenmass, Farben mischen */
import {hyp,cl,mix,GRAD,zuf,wahl,misch,mittel,median,TINTE,BLAU,ROT,GELB,hex,zuhex,wasch,kreis,ruhig,neu} from './basis.js';

/* ---------- Motive aus einzelnen Strichen ---------- */
const LINIEN=[
 {n:'Ein Segelboot',l:[[50,8,50,72],[24,66,47,66],[80,66,53,14],[18,72,30,88],[47,20,24,66],[82,72,18,72],[53,66,80,66],[70,88,82,72],[30,88,70,88]],f:[['#8fd3f4',[2,84,98,81,98,98,2,98]],[ROT,[54,16,80,65,54,65]],[GELB,[46,22,25,65,46,65]],[BLAU,[19,73,81,73,69,87,31,87]],['#ffb03a',null,[15,18,8]]]},
 {n:'Ein Haus',l:[[25,48,25,86],[56,86,56,62],[50,14,16,48],[75,86,25,86],[44,62,56,62],[84,48,50,14],[75,48,75,86],[16,48,84,48],[44,86,44,62]],f:[['#a9d977',[0,85,100,87,100,98,0,98]],[ROT,[50,15,83,47,17,47]],['#ffe08a',[26,49,74,49,74,85,26,85]],[BLAU,[45,63,55,63,55,85,45,85]],['#ffb03a',null,[88,16,7]]]},
 {n:'Ein Papierdrachen',l:[[24,34,50,78],[50,6,50,78],[76,34,50,6],[50,78,64,86],[24,34,76,34],[50,6,24,34],[64,86,50,95],[76,34,50,78]],f:[['#bfe6fa',[2,4,98,2,98,70,2,60]],[ROT,[50,7,50,33,26,33]],[GELB,[50,7,75,33,50,33]],[BLAU,[25,35,50,35,50,76]],['#ff9ab0',[50,35,75,35,50,76]]]},
 {n:'Ein Zelt in den Bergen',l:[[24,30,42,64],[50,50,68,86],[96,74,78,22],[32,86,50,50],[4,74,24,30],[78,22,60,68],[68,86,32,86],[50,50,50,86]],f:[['#cfe6f7',[2,4,98,4,98,60,2,60]],['#9db7d8',[24,31,41,64,46,72,5,74]],['#7f9cc9',[78,23,95,74,64,76,60,68]],['#a9d977',[0,74,100,74,100,98,0,98]],['#f0953a',[50,51,67,85,33,85]],['#ffd469',null,[45,14,6]]]},
 {n:'Ein Stern',l:[[8,38,92,38],[76,88,8,38],[50,8,76,88],[24,88,50,8],[92,38,24,88]],f:[['#33508f',[2,2,98,2,98,98,2,98]],[GELB,[50,9,60,38,91,38,66,57,75,87,50,69,25,87,34,57,9,38,40,38]]]}
];
/* Bogen: Anfang, Durchgangspunkt, Ende */
const BOEGEN=[
 {n:'Ein Wal',l:[[14,56,46,24,84,54],[84,54,92,48,96,34],[44,28,38,14,28,16],[84,54,46,84,14,56],[84,54,86,44,82,33],[96,34,90,38,89,43],[44,28,48,12,58,15],[82,33,86,38,89,43]],f:[['#bfe6fa',[2,62,98,60,98,98,2,98]],['#4f7cc4',[14,56,20,44,31,35,46,31,62,34,75,43,84,54,75,63,62,69,46,71,31,68,20,62]],['#4f7cc4',[84,54,86,44,82,34,89,43,96,35,92,48]]],plus:(c,X)=>{c.fillStyle=TINTE;c.beginPath();c.arc(...X(27,52),4,0,7);c.fill();c.lineWidth=2.5;c.strokeStyle=TINTE;c.beginPath();c.moveTo(...X(17,60));c.quadraticCurveTo(...X(24,66),...X(33,61));c.stroke()}},
 {n:'Ein Regenbogen',l:[[8,84,50,12,92,84],[17,84,50,28,83,84],[26,84,50,43,74,84],[35,84,50,58,65,84]],f:[['#ff8f7a',3,[0,1]],['#ffd469',3,[1,2]],['#7fb8f0',3,[2,3]],['#a9d977',[0,84,100,84,100,97,0,97]]]},
 {n:'Eine Tulpe',l:[[34,22,24,46,50,60],[50,60,47,79,50,97],[66,22,57,32,50,14],[50,92,30,80,24,56],[66,22,76,46,50,60],[50,92,60,76,76,58],[34,22,43,32,50,14],[50,92,40,72,24,56],[50,92,70,82,76,58]],f:[['#e4577a',[34,23,40,27,46,24,50,15,54,24,60,27,66,23,70,36,68,47,60,55,50,59,40,55,32,47,30,36]],['#6fae5a',[50,92,40,87,31,78,26,67,24,57,32,63,40,73,46,83]],['#6fae5a',[50,92,60,88,69,80,74,69,76,59,67,66,59,76,53,85]]]}
];
const ELLIPSEN=[
 {n:'Ein Schneemann',l:[[50,79,21,17],[50,48,15,14],[50,22,11,11]],f:[['#dfeffc',[2,86,98,84,98,98,2,98]]],plus:(c,X,k)=>{c.fillStyle=TINTE;for(const[x,y]of[[46,20],[54,20],[50,43],[50,51],[50,72]]){c.beginPath();c.arc(...X(x,y),1.3*k,0,7);c.fill()}c.fillStyle='#f0852d';c.beginPath();c.moveTo(...X(50,23));c.lineTo(...X(62,25));c.lineTo(...X(50,26));c.fill();c.strokeStyle='#7a5a3a';c.lineWidth=.9*k;c.lineCap='round';c.beginPath();c.moveTo(...X(64,44));c.lineTo(...X(82,32));c.moveTo(...X(36,44));c.lineTo(...X(18,34));c.stroke();c.fillStyle=TINTE;c.fillRect(...X(37,11),26*k,2.4*k);c.fillRect(...X(42,1),16*k,11*k)}},
 {n:'Eine Raupe',l:[[16,66,10,10],[33,58,11,11],[51,64,11,11],[68,56,11,11],[84,42,13,13]],f:[['#a9d977',[0,74,100,74,100,97,0,97]],['#ffd469',null,[16,66,9.5]],['#ff9d6b',null,[33,58,10.5]],['#ffd469',null,[51,64,10.5]],['#ff9d6b',null,[68,56,10.5]],['#e4577a',null,[84,42,12.5]]],plus:(c,X,k)=>{c.strokeStyle=c.fillStyle=TINTE;c.lineWidth=.9*k;c.lineCap='round';c.beginPath();for(const[x,y]of[[13,76],[19,76],[30,69],[36,69],[48,75],[54,75],[65,67],[71,67]]){c.moveTo(...X(x,y));c.lineTo(...X(x,y+5))}c.moveTo(...X(79,30));c.lineTo(...X(74,19));c.moveTo(...X(89,30));c.lineTo(...X(94,20));c.moveTo(...X(80,47));c.quadraticCurveTo(...X(85,52),...X(90,46));c.stroke();for(const[x,y,r]of[[74,18,1.8],[94,19,1.8],[80,39,1.6],[89,39,1.6]]){c.beginPath();c.arc(...X(x,y),r*k,0,7);c.fill()}}},
 {n:'Luftballons',l:[[26,30,12,15],[50,20,12,15],[74,31,12,15],[38,52,11,14],[63,53,11,14]],f:[['#cfe9fa',[2,2,98,2,98,97,2,97]],[ROT,null,[26,30,11.5,14.5]],[GELB,null,[50,20,11.5,14.5]],[BLAU,null,[74,31,11.5,14.5]],['#6fae5a',null,[38,52,10.5,13.5]],['#b47bd6',null,[63,53,10.5,13.5]]],plus:(c,X,k)=>{c.strokeStyle=TINTE;c.lineWidth=.45*k;c.beginPath();for(const[x,y]of[[26,45],[50,35],[74,46],[38,66],[63,67]]){c.moveTo(...X(x,y));c.quadraticCurveTo(...X((x+50)/2+3,(y+96)/2),...X(50,96))}c.stroke()}}
];
/* Fluchtlinien: Startpunkt und Fluchtpunkt sind gegeben, die Richtung ist die Aufgabe */
const FP=[50,40],zu=(x,y,t)=>[x,y,x+(FP[0]-x)*t,y+(FP[1]-y)*t];
const GASSEN=[
 {n:'Eine Gasse',l:[zu(16,98,.80),zu(84,98,.80),zu(4,8,.72),zu(96,16,.68),zu(4,86,.72),zu(96,84,.68),zu(4,46,.72),zu(96,50,.68)],f:[['#cfe9fa',[4,2,96,2,96,16,64.7,32.3,37.1,31,4,8]],['#f3c9a0',[4,8,37.1,31,37.1,52.9,4,86]],['#e9a58f',[96,16,64.7,32.3,64.7,54.1,96,84]],['#e6dcc6',[16,98,43.2,51.6,56.8,51.6,84,98]],['#a9d977',[37.1,53,43.2,51.6,56.8,51.6,64.7,54.1,56.8,46,43.2,46]],['#ffb03a',null,[50,12,5]]],
  plus:(c,X,k)=>{c.strokeStyle=TINTE;c.lineWidth=.6*k;c.lineCap='round';c.beginPath();const y=(x0,y0,x)=>y0+(FP[1]-y0)*(x-x0)/(FP[0]-x0);for(const x of[4,37.1]){c.moveTo(...X(x,y(4,8,x)));c.lineTo(...X(x,y(4,86,x)))}for(const x of[96,64.7]){c.moveTo(...X(x,y(96,16,x)));c.lineTo(...X(x,y(96,84,x)))}c.stroke();
   c.fillStyle='#5f86a8';for(const[a,b]of[[9,15],[20,24.5],[28,31]]){c.beginPath();c.moveTo(...X(a,y(4,22,a)));c.lineTo(...X(b,y(4,22,b)));c.lineTo(...X(b,y(4,38,b)));c.lineTo(...X(a,y(4,38,a)));c.fill()}for(const[a,b]of[[91,85],[80,76],[72,69.5]]){c.beginPath();c.moveTo(...X(a,y(96,26,a)));c.lineTo(...X(b,y(96,26,b)));c.lineTo(...X(b,y(96,40,b)));c.lineTo(...X(a,y(96,40,a)));c.fill()}}},
 {n:'Eine Eisenbahnstrecke',l:[zu(22,98,.84),zu(78,98,.84),zu(8,98,.84),zu(92,98,.84),zu(97,4,.76),zu(97,18,.76)],f:[['#bfe6fa',[2,2,98,2,98,47,2,47]],['#a9d977',[2,47,98,47,98,98,2,98]],['#d8c7a8',[8,98,43.3,49.3,56.7,49.3,92,98]],['#ffb03a',null,[22,16,6]]],
  plus:(c,X,k)=>{c.strokeStyle='#7a5a3a';c.lineCap='butt';for(const t of[.06,.2,.33,.45,.55,.63,.7,.76]){const a=zu(15,98,t),b=zu(85,98,t);c.lineWidth=(1-t)*3.4*k;c.beginPath();c.moveTo(...X(a[2],a[3]));c.lineTo(...X(b[2],b[3]));c.stroke()}c.strokeStyle='#5a4a3e';for(const t of[.0,.32,.55,.70]){const a=zu(97,1,t),b=zu(97,84,t);c.lineWidth=(1-t)*1.8*k;c.beginPath();c.moveTo(...X(a[2],a[3]));c.lineTo(...X(b[2],b[3]));c.stroke()}}}
];
const bez=(i,t)=>{const[a,b,c,d,e,f]=i,cx=2*c-(a+e)/2,cy=2*d-(b+f)/2,u=1-t;return[u*u*a+2*u*t*cx+t*t*e,u*u*b+2*u*t*cy+t*t*f]};
export function misst(p,A,B){
  const L=hyp(B[0]-A[0],B[1]-A[1]),a=p[0],b=p[p.length-1],l=hyp(b[0]-a[0],b[1]-a[1])||1,ux=(b[0]-a[0])/l,uy=(b[1]-a[1])/l;
  const q=p.map(z=>[((z[0]-a[0])*ux+(z[1]-a[1])*uy)/l,(z[1]-a[1])*ux-(z[0]-a[0])*uy]).filter(z=>z[0]>.03&&z[0]<.97);
  /* Ausgleichsparabel trennt den Bogen (Kruemmung) vom Zittern (Rest) */
  const S=[0,0,0,0,0],R=[0,0,0];for(const[t,y]of q){let u=1;for(let i=0;i<5;i++){S[i]+=u;if(i<3)R[i]+=u*y;u*=t}}
  const M=[[S[0],S[1],S[2],R[0]],[S[1],S[2],S[3],R[1]],[S[2],S[3],S[4],R[2]]],k=[0,0,0];
  if(q.length>4){for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){const f=M[j][i]/M[i][i];for(let m=i;m<4;m++)M[j][m]-=f*M[i][m]}for(let i=2;i>=0;i--){let s=M[i][3];for(let j=i+1;j<3;j++)s-=M[i][j]*k[j];k[i]=s/M[i][i]}}
  const zpx=q.length>4?Math.sqrt(mittel(q.map(([t,y])=>(y-k[0]-k[1]*t-k[2]*t*t)**2))):0,dr=p.slice(Math.floor(p.length*.15),Math.max(1,Math.ceil(p.length*.85))).map(z=>z[2]),dm=mittel(dr);
  return{zitter:zpx/L,zpx,bogen:Math.abs(k[2])/4/L,start:hyp(a[0]-A[0],a[1]-A[1])/L,ziel:hyp(b[0]-B[0],b[1]-B[1])/L,vor:((b[0]-B[0])*(B[0]-A[0])+(b[1]-B[1])*(B[1]-A[1]))/L/L,lang:l/L,druck:Math.max(...dr)-Math.min(...dr)<.02?0:Math.sqrt(mittel(dr.map(z=>(z-dm)**2)))/dm};
}
const lob=()=>wahl(['Gleichmäßig gezogen.','Genau getroffen.','Richtig: ein Zug, ein Strich.','Sicher gezogen.']);
const ARTEN={
  linien:{titel:'Gerade Linien',motive:LINIEN,text:n=>`Verbinde die beiden Punkte mit einem einzigen Strich. Führe den Stift vorher zweimal dicht über dem Blatt an der Strecke entlang. Nach ${n} Strichen siehst du, was entsteht.`,
    punkte:i=>[[i[0],i[1]],[i[2],i[3]]],pfad:(c,X,i)=>{c.moveTo(...X(i[0],i[1]));c.lineTo(...X(i[2],i[3]))},
    werte(p,i,X){let A=X(i[0],i[1]),B=X(i[2],i[3]);const a=p[0];if(hyp(a[0]-B[0],a[1]-B[1])<hyp(a[0]-A[0],a[1]-A[1]))[A,B]=[B,A];const m=misst(p,A,B);
      if(m.start>.35||m.lang<.4||m.lang>1.8)return{nein:'Setze an einem der beiden Punkte an und zieh in einem Zug bis zum anderen.'};
      if(m.zitter>.008&&m.zpx>1)return{z:m.zitter,k:'zittern',t:'Die Linie zittert. Zieh zügiger und bewege den ganzen Arm statt nur das Handgelenk.'};
      if(m.bogen>.025)return{z:m.zitter,k:'einen Bogen machen',t:'Die Linie macht einen Bogen. Schau beim Ziehen auf den Zielpunkt, nicht auf die Stiftspitze.'};
      if(m.ziel>.07)return{z:m.zitter,k:'das Ziel verfehlen',t:m.vor>.03?'Gleichmäßig gezogen, aber über das Ziel hinaus.':m.vor<-.03?'Gleichmäßig gezogen, aber etwas zu kurz.':'Gleichmäßig gezogen, aber knapp neben dem Ziel.'};
      if(m.druck>.35)return{z:m.zitter,t:'Gerade Linie. Achte noch auf gleichmäßigen Druck.'};return{z:m.zitter,t:lob()}},
    rat:{zittern:'Zieh zügiger und aus dem ganzen Arm.','einen Bogen machen':'Schau auf den Zielpunkt statt auf die Stiftspitze.','das Ziel verfehlen':'Führe den Stift vorher öfter über dem Blatt an der Strecke entlang.'}},
  boegen:{titel:'Bögen aus dem Arm',motive:BOEGEN,text:n=>`Zieh einen Bogen durch alle drei Punkte, der kleine liegt in der Mitte. Zieh ihn in einem Zug. Nach ${n} Bögen ist das Motiv fertig.`,
    punkte:i=>[[i[0],i[1]],[i[2],i[3],1],[i[4],i[5]]],pfad:(c,X,i)=>{c.moveTo(...X(i[0],i[1]));for(let t=1;t<=24;t++)c.lineTo(...X(...bez(i,t/24)))},
    werte(p,i,X){const id=Array.from({length:41},(_,t)=>X(...bez(i,t/40))),a=p[0],b=p[p.length-1],A=id[0],B=id[40],um=hyp(a[0]-B[0],a[1]-B[1])<hyp(a[0]-A[0],a[1]-A[1]),L=id.reduce((s,q,j)=>j?s+hyp(q[0]-id[j-1][0],q[1]-id[j-1][1]):0,0);
      const st=hyp(a[0]-(um?B:A)[0],a[1]-(um?B:A)[1])/L,en=hyp(b[0]-(um?A:B)[0],b[1]-(um?A:B)[1])/L;if(st>.3||en>.4)return{nein:'Beginne an einem äußeren Punkt, geh durch den kleinen Punkt und ende am anderen.'};
      const ab=id.map(q=>Math.min(...p.map(z=>hyp(z[0]-q[0],z[1]-q[1])))),m=mittel(ab)/L,mi=ab[20]/L;
      let ri=0,w=0;for(let j=6;j<p.length;j+=3){const u=p[j-6],v=p[j-3],q=p[j],k=(v[0]-u[0])*(q[1]-v[1])-(v[1]-u[1])*(q[0]-v[0]);if(Math.abs(k)>6){if(ri&&Math.sign(k)!==ri)w++;ri=Math.sign(k)}}
      if(w>2)return{k:'unruhig verlaufen',t:'Der Bogen verläuft unruhig. Zieh ihn etwas schneller, dann wird die Linie glatter.'};
      if(mi>.07)return{k:'den mittleren Punkt verfehlen',t:'Der Bogen geht am mittleren Punkt vorbei. Führe den Stift vorher einmal über dem Blatt am Bogen entlang.'};
      if(m>.05)return{k:'ungleichmäßig krümmen',t:'Die Krümmung ist noch ungleichmäßig. Dreh das iPad so, dass sich dein Arm frei bewegen kann.'};return{t:lob()}},
    rat:{'unruhig verlaufen':'Zieh sie etwas schneller, dann werden sie glatter.','den mittleren Punkt verfehlen':'Führe den Stift vorher einmal über dem Blatt am Bogen entlang.','ungleichmäßig krümmen':'Dreh das iPad so, dass sich dein Arm frei bewegen kann.'}},
  fluchten:{titel:'Linien in die Tiefe',motive:GASSEN,text:n=>`Alle Kanten, die nach hinten laufen, treffen sich in einem Punkt auf Augenhöhe, dem Fluchtpunkt (Kreuz). Zieh vom Startpunkt eine Linie in Richtung Fluchtpunkt, etwa zwei Drittel weit. Insgesamt ${n} Linien.`,
    punkte:i=>[[i[0],i[1]],[...FP,2]],pfad:(c,X,i)=>{c.moveTo(...X(i[0],i[1]));c.lineTo(...X(...FP))},
    werte(p,i,X){const A=X(i[0],i[1]),V=X(...FP),L=hyp(V[0]-A[0],V[1]-A[1]);let a=p[0],b=p[p.length-1];if(hyp(b[0]-A[0],b[1]-A[1])<hyp(a[0]-A[0],a[1]-A[1]))[a,b]=[b,a];const l=hyp(b[0]-a[0],b[1]-a[1]);if(hyp(a[0]-A[0],a[1]-A[1])>.25*L||l<.3*L)return{nein:'Beginne am blauen Startpunkt und zieh mindestens ein Drittel des Weges in Richtung Kreuz.'};
      const w=Math.atan2(b[1]-a[1],b[0]-a[0])-Math.atan2(V[1]-A[1],V[0]-A[0]),g=Math.abs(Math.atan2(Math.sin(w),Math.cos(w)))*GRAD;if(g>4)return{k:'am Fluchtpunkt vorbeilaufen',t:`${g.toFixed(0)}° daneben. Schau beim Ziehen auf das Kreuz, nicht auf die Stiftspitze.`};return{t:g<1.5?'Genau auf den Fluchtpunkt.':'Gut gezielt.'}},
    rat:{'am Fluchtpunkt vorbeilaufen':'Halte den Stift vor dem Zeichnen über Startpunkt und Fluchtpunkt.'}},
  ellipsen:{titel:'Runde Formen',motive:ELLIPSEN,text:n=>`Zeichne eine runde Form, die alle vier Marken berührt. Du darfst zweimal herumfahren. Nach ${n} Formen ist das Motiv fertig.`,
    punkte:i=>[[i[0],i[1]-i[3],1],[i[0]+i[2],i[1],1],[i[0],i[1]+i[3],1],[i[0]-i[2],i[1],1]],pfad:(c,X,i,k)=>{const[x,y]=X(i[0],i[1]);c.ellipse(x,y,i[2]*k,i[3]*k,0,0,6.2832)},
    werte(p,i,X,k){const[x,y]=X(i[0],i[1]),q=p.map(z=>[(z[0]-x)/i[2]/k,(z[1]-y)/i[3]/k]),r=q.map(z=>hyp(...z));let w=0;for(let j=1;j<q.length;j++){let d=Math.atan2(q[j][1],q[j][0])-Math.atan2(q[j-1][1],q[j-1][0]);if(d>Math.PI)d-=6.2832;if(d<-Math.PI)d+=6.2832;w+=d}
      if(Math.abs(w)<4.6||mittel(r)>1.7||mittel(r)<.5)return{nein:'Fahre einmal ganz herum und berühre dabei die vier Marken.'};
      const m=mittel(r),s=Math.sqrt(mittel(r.map(v=>(v-m)**2)));if(s>.11)return{k:'eckig oder eiförmig werden',t:'Die Form wird eckig. Halte die Bewegung gleichmäßig, ohne an den Marken zu bremsen.'};if(Math.abs(m-1)>.12)return{k:m>1?'zu groß werden':'zu klein werden',t:m>1?'Etwas zu groß. Die Marken liegen auf der Linie, nicht darin.':'Etwas zu klein. Die Form soll die Marken berühren.'};return{t:lob()}},
    rat:{'eckig oder eiförmig werden':'Bremse an den Marken nicht ab.','zu groß werden':'Führe den Stift vorher einmal über dem Blatt um die Form herum.','zu klein werden':'Führe den Stift vorher einmal über dem Blatt um die Form herum.'}}
};
export function strichfolge(art,ui,blatt){
  const A=ARTEN[art];
  const st={kontext:'strich',striche:[],mess:[],mot:null,fertig:false,al:0,rm:'',werk:'stift',farbe:TINTE,
    start(){this.mot=wahl(A.motive.filter(m=>m!==A.zuletzt));A.zuletzt=this.mot;this.striche=[];this.mess=[];this.fertig=false;this.rm='';this.tafel();blatt.neu()},
    darf(){return!this.fertig},
    raum(){const s=Math.min(blatt.W,blatt.H)*.9,x=(blatt.W-s)/2,y=(blatt.H-s)/2;this.k=s/100;return(a,b)=>[x+a*s/100,y+b*s/100]},
    strich(s){const X=this.raum(),e=A.werte(s.p,this.mot.l[this.striche.length],X,this.k);if(e.nein){this.rm=e.nein;this.tafel();blatt.neu();return}
      this.striche.push(s);this.mess.push(e);this.rm=e.t;if(this.striche.length<this.mot.l.length){this.tafel();blatt.neu();return}
      this.fertig=true;const n=this.mess.length,z={};for(const m of this.mess)if(m.k)z[m.k]=(z[m.k]||0)+1;const g=Object.entries(z).sort((a,b)=>b[1]-a[1])[0];
      this.rm=!g||g[1]<2?'Durchgehend sicher gezeichnet.':`${g[1]} von ${n} Strichen ${g[0]} noch. ${A.rat[g[0]]}`;
      const zi=this.mess.map(m=>m.z).filter(v=>v!==undefined);if(zi.length)this.rm+=ui.fortschritt(median(zi));
      this.tafel();const t0=performance.now(),f=t=>{this.al=ruhig?1:cl((t-t0)/1500,0,1);if(blatt.st===this)blatt.neu();if(this.al<1)requestAnimationFrame(f)};this.al=0;requestAnimationFrame(f)},
    tafel(){const n=this.mot.l.length,i=this.striche.length;
      if(this.fertig)return ui.zeige({titel:this.mot.n+'!',text:'Alle Linien sind von dir gezeichnet. Die App hat nur die Farbe ergänzt.',rueck:this.rm,knoepfe:[ui.weiter(),['Ins Skizzenbuch',b=>ui.ablegen(this.mot.n,b)],['Anderes Motiv',()=>this.start()]]});
      ui.zeige({titel:A.titel,text:i?`Strich ${i+1} von ${n}. Was entsteht hier?`:A.text(n),rueck:this.rm,knoepfe:[i&&['Letzten Strich wiederholen',()=>{this.striche.pop();this.mess.pop();this.rm='';this.tafel();blatt.neu()}],ui.springen()]})},
    unter(c){if(!this.fertig)return;const X=this.raum(),k=this.k;
      for(const[f,p,r]of this.mot.f){let pts;if(p===3){const a=this.mot.l[r[0]],b=this.mot.l[r[1]];pts=[...Array.from({length:25},(_,t)=>X(...bez(a,t/24))),...Array.from({length:25},(_,t)=>X(...bez(b,1-t/24)))]}else if(r)pts=kreis(...X(r[0],r[1]),r[2]*k,(r[3]||r[2])*k);else pts=Array.from({length:p.length/2},(_,i)=>X(p[2*i],p[2*i+1]));wasch(c,f,pts,this.al)}},
    ueber(c){const X=this.raum(),k=this.k;if(this.fertig){if(this.mot.plus){c.save();c.globalAlpha=this.al;this.mot.plus(c,X,k);c.restore()}return}
      const i=this.striche.length;if(i){c.save();c.strokeStyle=ROT;c.globalAlpha=.7;c.lineWidth=1.5;c.setLineDash([6,6]);c.beginPath();A.pfad(c,X,this.mot.l[i-1],k);c.stroke();c.restore()}
      for(const[x,y,klein]of A.punkte(this.mot.l[i])){const P=X(x,y),r=klein?5:9;if(klein===2){c.strokeStyle=ROT;c.lineWidth=3;c.beginPath();c.moveTo(P[0]-9,P[1]);c.lineTo(P[0]+9,P[1]);c.moveTo(P[0],P[1]-9);c.lineTo(P[0],P[1]+9);c.stroke();continue}c.fillStyle='#fff';c.strokeStyle=BLAU;c.lineWidth=klein?2.5:3;c.beginPath();c.arc(P[0],P[1],r,0,7);c.fill();c.stroke();if(!klein){c.fillStyle=BLAU;c.beginPath();c.arc(P[0],P[1],3,0,7);c.fill()}}}
  };return st;
}

/* ---------- Tonwerte: Berge im Dunst ---------- */
export function tonwerte(ui,blatt){
  const K=[[ .30,.10,2.1,.4],[.44,.09,2.9,2.2],[.58,.08,3.7,4.1],[.73,.07,2.6,5.6]];
  const pf=i=>{const[y,a,f,p]=K[i],w=blatt.W,h=blatt.H,q=new Path2D;q.moveTo(0,h);for(let x=0;x<=w+8;x+=8){const u=x/w;q.lineTo(x,h*(y+a*(.6*Math.sin(u*6.28*f*.5+p)+.4*Math.sin(u*6.28*f*1.3+p*2))-0))}q.lineTo(w,h);q.closePath();return q};
  return{kontext:'ton',striche:[],tray:'blei',farbe:TINTE,darfFest:false,nr:0,wert:[],rm:'',fertig:false,get clipNr(){return this.nr},
    start(){this.striche=[];this.nr=0;this.wert=[];this.fertig=false;this.rm='';this.tafel();blatt.neu()},
    clip(i){const q=pf(i);return q},darf(){return!this.fertig},strich(s){this.striche.push(s);if(this.striche.filter(z=>z.clip===this.nr).length===1)this.tafel();blatt.neu()},
    dunkel(i){const{w,h,d}=blatt.tinte(),a=pf(i),b=i<3?pf(i+1):null,c=document.createElement('canvas').getContext('2d');let s=0,n=0;for(let y=4;y<h;y+=7)for(let x=4;x<w;x+=7)if(c.isPointInPath(a,x*2,y*2)&&!(b&&c.isPointInPath(b,x*2,y*2))){let q=0;for(let j=-2;j<3;j++)for(let k=-2;k<3;k++)q+=d[Math.min(h-1,y+j)*w+Math.min(w-1,x+k)]||0;s+=q/25;n++}return n?s/n:0},
    pruefen(){const v=this.dunkel(this.nr),vor=this.wert[this.nr-1]??0;
      if(v<.035)this.rm='Noch sehr hell. Leg den Stift flach und schraffiere die ganze Bergkette.';
      else if(v-vor<.055)this.rm=v>.5&&blatt.haerte<2?'Der Unterschied ist kaum zu sehen, und dieser Bleistift wird nicht mehr dunkler. Nimm 4B: Weiche Stifte erreichen dunklere Tonwerte.':'Der Unterschied zur Kette dahinter ist kaum zu sehen. Leg noch eine Schicht darüber.';
      else{this.wert.push(v);this.nr++;this.rm=['Heller Tonwert: Der Berg wirkt weit entfernt.','Gut zu unterscheiden. Die nächste Kette liegt näher, also dunkler.','Die Abstufung stimmt. Der Vordergrund wird am dunkelsten.','Vier klar getrennte Tonwerte. Allein dadurch entsteht Tiefe.'][this.nr-1];if(this.nr===4)this.fertig=true}
      this.tafel();blatt.neu()},
    tafel(){if(this.fertig)return ui.zeige({titel:'Berge im Dunst!',text:'Fernes ist heller, Nahes dunkler. Der Fachbegriff heißt Luftperspektive.',rueck:this.rm,knoepfe:[ui.weiter(),['Ins Skizzenbuch',b=>ui.ablegen('Berge im Dunst',b)]]});
      const eig=this.striche.some(z=>z.clip===this.nr);
      ui.zeige({titel:'Tonwerte',text:`Bergkette ${this.nr+1} von 4: Schraffiere sie ${this.nr?'dunkler als die Kette dahinter':'ganz zart'}. Du darfst über den Rand hinaus zeichnen, die App begrenzt die Fläche. Halte den Stift flach${this.nr>1?', 4B wird am dunkelsten':''}.`,rueck:this.rm,
        knoepfe:[eig&&['Tonwert prüfen',()=>this.pruefen(),1],eig&&['Rückgängig',()=>{this.striche.pop();this.tafel();blatt.neu()}],ui.springen()]})},
    unter(c){for(let i=0;i<4;i++){const q=pf(i);c.fillStyle='#fff';c.fill(q);if(i<this.nr||this.fertig)continue;c.strokeStyle=i===this.nr?BLAU:'#d9dce8';c.lineWidth=i===this.nr?2.5:1.5;c.stroke(q)}},
    ueber(c){/* naehere Ketten decken die ferneren ab */ if(this.fertig)return;for(let i=this.nr+1;i<4;i++){const q=pf(i);c.fillStyle='#fff';c.fill(q);c.strokeStyle='#d9dce8';c.lineWidth=1.5;c.stroke(q)}},
    umbruch(){this.start()}
  };
}

/* ---------- Verlauf: Abendhimmel ---------- */
export function verlauf(ui,blatt){
  return{striche:[],kontext:'frei',werk:'nass',farbe:'#2f55c8',tray:{kraft:1},darfFest:false,rm:'',fertig:false,al:0,
    start(){this.striche=[];this.fertig=false;this.rm='';this.tafel();blatt.neu()},darf(){return!this.fertig},strich(s){this.striche.push(s);if(this.striche.length===3)this.tafel();blatt.neu()},
    pruefen(){const{w,h,d}=blatt.tinte(),B=8,v=[];for(let i=0;i<B;i++){let s=0,n=0;for(let y=Math.floor(h*(.04+i*.115));y<h*(.04+(i+1)*.115);y+=3)for(let x=Math.floor(w*.08);x<w*.92;x+=4){s+=d[y*w+x];n++}v.push(s/n)}
      let sp=0,wo=0,rauf=0;for(let i=1;i<B;i++){const q=v[i-1]-v[i];if(q>sp){sp=q;wo=i}if(q<-.03)rauf++}
      const ort=['','ganz oben','oben','im oberen Drittel','in der Mitte','unterhalb der Mitte','im unteren Drittel','ganz unten'][wo];
      if(v[0]-v[B-1]<.14)this.rm='Oben und unten sind fast gleich hell. Leg oben weitere Schichten an und lass den unteren Teil fast weiß.';
      else if(rauf>1)this.rm='Unten ist es stellenweise dunkler als darüber. Arbeite von oben nach unten und wechsle dabei zu „Mittel“ und „Zart“.';
      else if(sp>.62*(v[0]-v[B-1]))this.rm=`Der Übergang springt ${ort}. Überlappe die Pinselzüge dort stärker.`;
      else{this.rm='Ein gleichmäßiger Verlauf von kräftig zu zart. So beginnt ein gemalter Himmel.';this.fertig=true;const t0=performance.now(),f=t=>{this.al=ruhig?1:cl((t-t0)/1600,0,1);if(blatt.st===this)blatt.neu();if(this.al<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
      this.tafel();blatt.neu()},
    tafel(){if(this.fertig)return ui.zeige({titel:'Abend am See!',text:'Dein Verlauf ist jetzt der Himmel.',rueck:this.rm,knoepfe:[ui.weiter(),['Ins Skizzenbuch',b=>ui.ablegen('Abend am See',b)]]});
      ui.zeige({titel:'Der Verlauf',text:'Das Papier ist hier feucht, die Farbe läuft weich aus. Beginne oben mit „Kräftig“ und breiten, waagrechten Zügen. Wechsle nach unten zu „Mittel“ und „Zart“. Der unterste Teil bleibt fast weiß.',rueck:this.rm,knoepfe:[this.striche.length>2&&['Verlauf prüfen',()=>this.pruefen(),1],this.striche.length&&['Rückgängig',()=>{this.striche.pop();this.tafel();blatt.neu()}],ui.springen()]})},
    ueber(c,w,h){if(!this.fertig)return;c.save();c.globalAlpha=this.al;c.fillStyle='#fff1b8';c.beginPath();c.arc(w*.68,h*.62,h*.055,0,7);c.fill();c.fillStyle='#2b3557';c.beginPath();c.moveTo(0,h*.74);for(let x=0;x<=w;x+=10)c.lineTo(x,h*(.72-.05*Math.abs(Math.sin(x/w*5+.6))-.02*Math.sin(x/w*17)));c.lineTo(w,h*.76);c.lineTo(0,h*.76);c.fill();
      c.fillStyle='rgba(47,85,200,.35)';c.fillRect(0,h*.76,w,h*.24);c.fillStyle='rgba(255,241,184,.7)';for(let i=0;i<6;i++)c.fillRect(w*(.68-.05+i*.006),h*(.785+i*.032),w*(.1-i*.012),3);
      c.fillStyle='#1d2540';c.beginPath();c.moveTo(w*.22,h*.86);c.lineTo(w*.40,h*.86);c.lineTo(w*.375,h*.885);c.lineTo(w*.245,h*.885);c.fill();c.fillRect(w*.305,h*.70,3,h*.16);c.beginPath();c.moveTo(w*.312,h*.71);c.lineTo(w*.385,h*.845);c.lineTo(w*.312,h*.845);c.fill();c.restore()},
    umbruch(){if(!this.fertig)this.rm=''}
  };
}

/* ---------- Augenmass ---------- */
function leiter(c,x1,y1,x2,y2,f){const l=hyp(x2-x1,y2-y1),nx=-(y2-y1)/l*7,ny=(x2-x1)/l*7;c.strokeStyle=f;c.lineCap='round';c.lineWidth=4;for(const s of[-1,1]){c.beginPath();c.moveTo(x1+s*nx,y1+s*ny);c.lineTo(x2+s*nx,y2+s*ny);c.stroke()}c.lineWidth=3;for(let d=14;d<l-6;d+=18){const x=x1+(x2-x1)*d/l,y=y1+(y2-y1)*d/l;c.beginPath();c.moveTo(x-nx,y-ny);c.lineTo(x+nx,y+ny);c.stroke()}}
const boden=(c,y,W,H)=>{c.fillStyle='#d9ecb4';c.fillRect(0,y,W,H-y)};
const AUFG={
  winkel:{n:'Winkel',e:'°',m:18,t:'Lehne rechts eine zweite Leiter genauso schräg an die Wand. Ein Strich genügt.',neu:()=>({a:zuf(46,80),r:wahl([-1,1])}),
    geo(d,W,H){const L=Math.min(W*.4,H*.66),g=H*.86,c=Math.cos(d.a/GRAD),s=Math.sin(d.a/GRAD),m=W*.25;return{L,g,c,s,fx:m-d.r*L*c/2,tx:m+d.r*L*c/2}},
    bild(c,d,W,H){const g=this.geo(d,W,H);boden(c,g.g,W,H);c.fillStyle='#f3b49b';const w=W*.07;for(const o of[0,W/2]){const x=g.tx+o;c.fillRect(d.r>0?x+4:x-4-w,H*.08,w,g.g-H*.08)}leiter(c,g.fx,g.g,g.tx,g.g-g.L*g.s,'#8a4b16')},
    werte(d,p){let a=p[0],b=p[p.length-1];if(a[1]<b[1])[a,b]=[b,a];const s=Math.atan2(a[1]-b[1],Math.abs(b[0]-a[0]))*GRAD;d.m=[(a[0]+b[0])/2,(a[1]+b[1])/2,hyp(a[0]-b[0],a[1]-b[1])];if(d.m[2]<30)return null;const f=s-d.a,seite=Math.sign(b[0]-a[0])===d.r||s>84;
      return{b:Math.abs(f),t:!seite?'Die Leiter lehnt in die andere Richtung.':Math.abs(f)<=2.5?`Fast genau: nur ${Math.abs(f).toFixed(0)}° Unterschied.`:`${Math.abs(f).toFixed(0)}° zu ${f>0?'steil':'flach'}.`+(Math.abs(f)>7?' Halte den Stift wie ein Lineal an die linke Leiter und übertrage die Neigung.':'')}},
    loes(c,d,W,H){const g=this.geo(d,W,H),l=d.m[2]/2;c.globalAlpha=.8;leiter(c,d.m[0]-d.r*g.c*l,d.m[1]+g.s*l,d.m[0]+d.r*g.c*l,d.m[1]-g.s*l,ROT);c.globalAlpha=1}},
  mitte:{n:'Mitte',e:' %',m:12,t:'Halbiere das Baguette mit einem Schnitt genau in der Mitte.',neu:()=>({a:zuf(-22,22)/GRAD,l:zuf(.5,.78),v:zuf(-.08,.08),r:wahl([-1,1])}),
    geo(d,W,H){return{x:W*(.5+d.v),y:H*.5,L:W*d.l,h:Math.min(34,W*.05)}},
    bild(c,d,W,H){const g=this.geo(d,W,H),l=g.L/2,h=g.h;c.save();c.translate(g.x,g.y);c.rotate(d.a);c.scale(d.r,1);c.fillStyle='#e0953c';c.beginPath();c.moveTo(-l,0);c.bezierCurveTo(-l*.9,-h*.7,-l*.5,-h,0,-h);c.bezierCurveTo(l*.6,-h,l*.97,-h*1.05,l,-h*.1);c.bezierCurveTo(l*.97,h,l*.6,h,0,h);c.bezierCurveTo(-l*.5,h,-l*.9,h*.7,-l,0);c.fill();c.strokeStyle='#ffdf9e';c.lineWidth=5;c.lineCap='round';for(const t of[-.62,-.3,.12,.4,.7]){c.beginPath();c.moveTo(l*t-h*.45,h*.4);c.lineTo(l*t+h*.45,-h*.5);c.stroke()}c.restore()},
    werte(d,p,W,H){const g=this.geo(d,W,H),mx=mittel(p.map(q=>q[0])),my=mittel(p.map(q=>q[1])),f=((mx-g.x)*Math.cos(d.a)+(my-g.y)*Math.sin(d.a))/g.L*100;if(Math.abs(f)>50)return null;return{b:Math.abs(f),t:Math.abs(f)<=1.5?'Zwei gleiche Hälften!':`${Math.abs(f).toFixed(0)} % der Länge zu weit ${f>0?'rechts':'links'}.`}},
    loes(c,d,W,H){const g=this.geo(d,W,H);c.save();c.translate(g.x,g.y);c.rotate(d.a);c.strokeStyle=ROT;c.lineWidth=4;c.setLineDash([8,6]);c.beginPath();c.moveTo(0,-g.h*1.9);c.lineTo(0,g.h*1.9);c.stroke();c.restore()}},
  laenge:{n:'Länge',e:' %',m:25,t:'Zeichne den Schatten des Leuchtturms vom Punkt aus waagrecht nach rechts, genau so lang, wie der Turm hoch ist.',neu:()=>({h:zuf(.36,.66)}),
    geo(d,W,H){return{x:W*.17,g:H*.8,h:Math.min(H*d.h,W*.9*d.h)}},
    bild(c,d,W,H){const g=this.geo(d,W,H),h=g.h,b=h*.12;boden(c,g.g,W,H);const teil=(a,e,f)=>{const w=t=>b*(1-t*.45);c.fillStyle=f;c.beginPath();c.moveTo(g.x-w(a),g.g-h*a);c.lineTo(g.x-w(e),g.g-h*e);c.lineTo(g.x+w(e),g.g-h*e);c.lineTo(g.x+w(a),g.g-h*a);c.fill()};for(let i=0;i<5;i++)teil(i*.16,(i+1)*.16+.003,i%2?'#fff':ROT);c.strokeStyle=TINTE;c.lineWidth=1.5;c.beginPath();c.moveTo(g.x-b,g.g);c.lineTo(g.x-b*.64,g.g-h*.8);c.moveTo(g.x+b,g.g);c.lineTo(g.x+b*.64,g.g-h*.8);c.stroke();c.fillStyle='#ffc629';c.fillRect(g.x-b*.5,g.g-h*.9,b,h*.1);c.fillStyle=TINTE;c.fillRect(g.x-b*.85,g.g-h*.815,b*1.7,h*.02);c.beginPath();c.moveTo(g.x-b*.75,g.g-h*.9);c.lineTo(g.x,g.g-h);c.lineTo(g.x+b*.75,g.g-h*.9);c.fill();c.fillStyle=BLAU;c.beginPath();c.arc(g.x,g.g+14,6,0,7);c.fill()},
    werte(d,p,W,H){const g=this.geo(d,W,H),w=Math.max(...p.map(q=>q[0]))-g.x,f=(w/g.h-1)*100;if(w<20)return null;return{b:Math.abs(f),t:Math.abs(f)<=4?`Sehr genau: ${Math.abs(f).toFixed(0)} % Unterschied.`:`${Math.abs(f).toFixed(0)} % zu ${f>0?'lang. Senkrechte Strecken wirken oft länger, als sie sind.':'kurz.'}`}},
    loes(c,d,W,H){const g=this.geo(d,W,H),b=g.h*.12;c.save();c.globalAlpha=.4;c.fillStyle=ROT;c.beginPath();c.moveTo(g.x,g.g+14-b*.5);c.lineTo(g.x+g.h,g.g+14);c.lineTo(g.x,g.g+14+b*.5);c.fill();c.globalAlpha=1;c.strokeStyle=ROT;c.lineWidth=3;c.beginPath();c.moveTo(g.x+g.h,g.g);c.lineTo(g.x+g.h,g.g+28);c.stroke();c.restore()}},
  rahmen:{n:'Verhältnis',e:' %',m:30,t:'Zeichne rechts mit einem Strich ein Rechteck, in das die Flasche genau hineinpasst. Die Größe ist frei, nur das Verhältnis von Breite zu Höhe zählt.',neu:()=>({v:zuf(.24,.62),f:wahl(['#6fae9a','#4f7cc4','#d9814f'])}),
    geo(d,W,H){let h=H*.66,b=h*d.v;const k=Math.min(1,W*.36/b);h*=k;b*=k;return{x:W*.25,y:H*.82,h,b}},
    bild(c,d,W,H){const{x,y,h,b}=this.geo(d,W,H);boden(c,y,W,H);c.fillStyle=d.f;c.beginPath();c.moveTo(x-b/2,y);c.lineTo(x-b/2,y-h*.5);c.bezierCurveTo(x-b/2,y-h*.68,x-b*.17,y-h*.66,x-b*.17,y-h*.8);c.lineTo(x-b*.17,y-h*.95);c.lineTo(x-b*.22,y-h*.95);c.lineTo(x-b*.22,y-h);c.lineTo(x+b*.22,y-h);c.lineTo(x+b*.22,y-h*.95);c.lineTo(x+b*.17,y-h*.95);c.lineTo(x+b*.17,y-h*.8);c.bezierCurveTo(x+b*.17,y-h*.66,x+b/2,y-h*.68,x+b/2,y-h*.5);c.lineTo(x+b/2,y);c.fill();c.fillStyle='rgba(255,255,255,.75)';c.fillRect(x-b*.36,y-h*.38,b*.72,h*.2)},
    werte(d,p){const x=p.map(q=>q[0]),y=p.map(q=>q[1]),w=Math.max(...x)-Math.min(...x),h=Math.max(...y)-Math.min(...y);if(w<25||h<25)return null;d.m=[(Math.max(...x)+Math.min(...x))/2,(Math.max(...y)+Math.min(...y))/2,h];const f=(w/h/d.v-1)*100;return{b:Math.abs(f),t:Math.abs(f)<=6?'Das Verhältnis stimmt.':`Das Rechteck ist ${Math.abs(f).toFixed(0)} % zu ${f>0?'breit':'schmal'}. Miss am Stift ab, wie oft die Breite in die Höhe passt.`}},
    loes(c,d){const h=d.m[2],b=h*d.v;c.save();c.strokeStyle=ROT;c.lineWidth=3;c.setLineDash([8,6]);c.strokeRect(d.m[0]-b/2,d.m[1]-h/2,b,h);c.restore()}},
  ton:{n:'Tonwert',e:' Stufen',m:3,t:'Welches der sieben Felder hat denselben Tonwert wie der Kreis? Tippe es an.',neu:()=>({z:Math.floor(zuf(1,6)),u:wahl([.95,.08])}),
    g:i=>{const v=Math.round(245-i*34);return`rgb(${v},${v},${v+3})`},
    geo(d,W,H){const b=Math.min(W*.86/7,H*.18);return{b,x:W/2-b*3.5,y:H*.72}},
    bild(c,d,W,H){const v=Math.round(d.u*255);c.fillStyle=`rgb(${v},${v},${v})`;c.fillRect(W*.2,H*.08,W*.6,H*.5);c.strokeStyle='#d9dce8';c.strokeRect(W*.2,H*.08,W*.6,H*.5);c.fillStyle=this.g(d.z);c.beginPath();c.arc(W/2,H*.33,H*.12,0,7);c.fill();const g=this.geo(d,W,H);for(let i=0;i<7;i++){c.fillStyle=this.g(i);c.fillRect(g.x+i*g.b,g.y,g.b-3,g.b*.9)}},
    werte(d,p,W,H){const g=this.geo(d,W,H),i=Math.floor((mittel(p.map(q=>q[0]))-g.x)/g.b),y=mittel(p.map(q=>q[1]));if(i<0||i>6||y<g.y-20)return null;d.w=i;const f=i-d.z;return{b:Math.abs(f),t:!f?'Genau getroffen.':`${Math.abs(f)} ${Math.abs(f)>1?'Stufen':'Stufe'} zu ${f>0?'dunkel':'hell'}. Ein ${d.u>.5?'heller':'dunkler'} Grund lässt den Kreis ${d.u>.5?'dunkler':'heller'} wirken, als er ist.`}},
    loes(c,d,W,H){const g=this.geo(d,W,H);c.strokeStyle=ROT;c.lineWidth=4;c.strokeRect(g.x+d.z*g.b+2,g.y+2,g.b-7,g.b*.9-4);c.fillStyle=this.g(d.z);c.fillRect(W/2,H*.33,g.x+d.z*g.b+g.b/2-W/2||1,6);c.fillRect(g.x+d.z*g.b+g.b/2-3,H*.33,6,g.y-H*.33)}}
};
export function auge(ui,blatt,arten){
  const plan=[...arten,...misch(arten)].slice(0,6);while(plan.length<4)plan.push(wahl(arten));
  return{kontext:'strich',striche:[],werk:'stift',farbe:TINTE,r:-1,res:[],d:null,erg:null,
    start(){this.r=-1;this.res=[];this.naechste()},naechste(){this.r++;this.striche=[];this.erg=null;if(this.r<plan.length)this.d=AUFG[plan[this.r]].neu();this.tafel();blatt.neu()},
    umbruch(){this.striche=[];if(this.erg)this.erg.ohne=1},darf(){return!this.erg&&this.r<plan.length},
    strich(s){const e=AUFG[plan[this.r]].werte(this.d,s.p,blatt.W,blatt.H);if(!e){this.striche=[];this.tafel('Das ging daneben. Versuch es noch einmal.');blatt.neu();return}this.striche=plan[this.r]==='ton'?[]:[s];this.erg=e;this.res.push({art:plan[this.r],b:e.b});this.tafel();blatt.neu()},
    tafel(h=''){const n=plan.length;
      if(this.r>=n)return ui.zeige({titel:'Dein Augenmaß',text:'Die Balken zeigen deine mittlere Abweichung. Je kürzer der Balken, desto genauer hast du geschätzt.',rueck:'Augenmaß entsteht durch Schätzen und sofortiges Nachprüfen. Auf Papier prüfst du mit dem Stift nach.',knoepfe:[ui.weiter(),['Noch eine Runde',()=>this.start()]]});
      ui.zeige({titel:'Augenmaß',text:`Aufgabe ${this.r+1} von ${n}. `+AUFG[plan[this.r]].t,rueck:this.erg?this.erg.t:h,knoepfe:[this.erg&&[this.r+1<n?'Nächste Aufgabe':'Auswertung',()=>this.naechste(),1],!this.erg&&ui.springen()]})},
    unter(c,W,H){if(this.r<plan.length)return AUFG[plan[this.r]].bild(c,this.d,W,H);[...new Set(plan)].forEach((a,i,l)=>{const q=AUFG[a],w=mittel(this.res.filter(x=>x.art===a).map(x=>x.b)),y=H*(.16+i*.78/l.length),b=cl(w/q.m,.02,1)*W*.8;c.fillStyle='#eceff8';c.fillRect(W*.1,y,W*.8,26);c.fillStyle=[ROT,BLAU,GELB,'#6fae5a'][i%4];c.fillRect(W*.1,y,b,26);c.fillStyle=TINTE;c.font='600 18px "Nunito Sans",system-ui,sans-serif';c.fillText(q.n+': '+w.toFixed(q.m<5?1:0).replace('.',',')+q.e,W*.1,y-10)})},
    ueber(c,W,H){if(this.erg&&!this.erg.ohne)AUFG[plan[this.r]].loes(c,this.d,W,H)}
  };
}

/* ---------- Farben mischen: lasierende Farbschichten auf weissem Papier ---------- */
const PIG=[[.98,.78,.04],[.86,.06,.12],[.03,.22,.66]],NAM=['Gelb','Rot','Blau'],PF=['#fbdf2a','#e0304f','#2b7fd6'];
const lin=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4,srgb=v=>v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055;
export const gemisch=t=>{const p=t[0]+t[1]+t[2];if(!p)return'#ffffff';const d=1.7*p/(p+t[3]);return zuhex([0,1,2].map(i=>255*srgb(Math.exp(PIG.reduce((s,q,j)=>s+t[j]/p*Math.log(q[i]),0)*d))))};
const lab=h=>{const[r,g,b]=hex(h).map(v=>lin(v/255)),f=t=>t>.008856?Math.cbrt(t):7.787*t+.138,x=f((.4124*r+.3576*g+.1805*b)/.9505),y=f(.2126*r+.7152*g+.0722*b),z=f((.0193*r+.1192*g+.9505*b)/1.089);return[116*y-16,500*(x-y),200*(y-z)]};
const abstand=(a,b)=>{const p=lab(a),q=lab(b);return hyp(p[0]-q[0],p[1]-q[1],p[2]-q[2])};
export function mischen(ui,blatt,ziele){
  return{striche:[],i:0,t:[0,0,0,0],kl:[],rm:'',ok:false,
    start(){this.i=0;this.leer()},leer(){this.t=[0,0,0,0];this.kl=[];this.ok=false;this.rm='';this.tafel();blatt.neu()},
    darf(){return false},strich(){},
    tropfen(j,n=1){if(this.ok)return;this.t[j]+=n;this.kl.push([j,zuf(-.5,.5),zuf(-.5,.5)]);const z=ziele[this.i][1],e=abstand(gemisch(this.t),z);
      if(this.t[0]+this.t[1]+this.t[2]===0)this.rm='';else if(e<9){this.ok=true;this.rm=`Getroffen. Dein Rezept: ${this.t.map((v,k)=>v?`${v} × ${[...NAM,'Wasser'][k]}`:'').filter(Boolean).join(', ')}.`}
      else{let b=-1,m=e-.4;for(let k=0;k<4;k++){const q=[...this.t];q[k]++;const f=abstand(gemisch(q),z);if(f<m){m=f;b=k}}this.rm=b<0?'Diese Mischung lässt sich kaum noch korrigieren. Wasch den Pinsel aus und überlege: Welche der drei Farben kommt im Ziel nicht vor?':e<20?`Fast getroffen. Es fehlt noch etwas ${[...NAM,'Wasser'][b]}.`:b===3?'Zu kräftig. Mehr Wasser hellt die Farbe auf.':`Mehr ${NAM[b]} bringt dich dem Ziel näher.`}
      this.tafel();blatt.neu()},
    tafel(){const n=ziele.length,z=ziele[this.i],tr=neu('div',{className:'mischpult'},...[...NAM,'Wasser'].map((t,j)=>{const b=neu('button',{id:'m'+j,onclick:()=>this.tropfen(j),disabled:this.ok},neu('i'),t);b.firstChild.style.background=[...PF,'#dff1fb'][j];return b}));
      ui.zeige({titel:'Farben mischen',text:`Farbe ${this.i+1} von ${n}: ${z[0]}. Gib Tropfen für Tropfen auf die Palette, bis dein Farbfleck dem Ziel gleicht. Beginne mit der hellsten Farbe, die du im Ziel erkennst.`,rueck:this.rm,zusatz:[tr],zuerst:true,
        knoepfe:[this.ok&&(this.i+1<n?['Nächste Farbe',()=>{this.i++;this.leer()},1]:ui.weiter()),!this.ok&&['Pinsel auswaschen',()=>this.leer()],!this.ok&&ui.springen()]})},
    unter(c,W,H){const z=ziele[this.i],f=gemisch(this.t),r=Math.min(W*.3,H*.27),x=W/2,y=H*.5;
      c.fillStyle='#fbf8f1';c.beginPath();c.ellipse(x,y,W*.46,H*.44,0,0,7);c.fill();c.strokeStyle='#e4ddcd';c.lineWidth=3;c.stroke();
      const fl=(cx,far,s)=>{wasch(c,far,Array.from({length:44},(_,i)=>{const a=i/44*6.283,q=r*(1+.05*Math.sin(a*3+s)+.04*Math.sin(a*7+s*2));return[cx+q*Math.cos(a),y+q*.94*Math.sin(a)]}),0);c.save();c.fillStyle=far;c.beginPath();for(let i=0;i<=44;i++){const a=i/44*6.283,q=r*(1+.05*Math.sin(a*3+s)+.04*Math.sin(a*7+s*2));c.lineTo(cx+q*Math.cos(a),y+q*.94*Math.sin(a))}c.fill();c.globalCompositeOperation='multiply';c.globalAlpha=.25;c.lineWidth=5;c.strokeStyle=far;c.stroke();c.restore()};
      fl(x-r*.72,z[1],1);if(this.kl.length)fl(x+r*.72,f,3);else{c.setLineDash([7,8]);c.strokeStyle='#b9b6c6';c.lineWidth=2.5;c.beginPath();c.arc(x+r*.72,y,r*.94,0,7);c.stroke();c.setLineDash([])}
      c.fillStyle=TINTE;c.textAlign='center';c.font='600 17px "Nunito Sans",system-ui,sans-serif';c.fillText('Ziel',x-r*.95,y+r*1.28);c.fillText('Deine Mischung',x+r*.95,y+r*1.28);c.textAlign='start';
      this.kl.slice(-40).forEach(([j,a,b],i)=>{c.fillStyle=[...PF,'#cfe8f6'][j];c.beginPath();c.arc(W*.12+(i%20)*W*.04,H*.94+(i>19?14:0)-6,5,0,7);c.fill()})}
  };
}
/* ---------- Freies Blatt ---------- */
const WER=['Eine Teekanne','Ein Fahrrad','Ein Kaktus','Ein Regenschirm','Ein Paar alte Schuhe','Eine Schreibtischlampe','Ein Koffer','Ein Käsebrot','Eine Gießkanne','Ein Wecker'],WIE=['im Urlaub am Meer','bei starkem Wind','am Montagmorgen','auf dem Weg zum Mond','beim Mittagsschlaf','kurz vor dem großen Auftritt','im ersten Schnee','auf der Flucht vor dem Abwasch','beim Tanzen'];
export function frei(ui,blatt,kasten='alles'){
  return{striche:[],tray:kasten,kontext:'frei',darfFest:true,merkbar:true,idee:wahl(WER)+' '+wahl(WIE),
    start(){this.tafel();blatt.neu()},darf(){return true},strich(s){this.striche.push(s);if(this.striche.length===1)this.tafel();blatt.neu()},
    tafel(){const da=this.striche.length||this.fest;ui.zeige({titel:'Freies Blatt',text:'Dieses Blatt wird nicht ausgewertet. Zeichne ein eigenes Motiv oder nimm den Vorschlag.',marke:'Vorschlag',rueck:this.idee+'.',knoepfe:[da&&ui.weiter(()=>ui.ablegen('Freies Blatt'),'Blatt behalten'),this.striche.length&&['Rückgängig',()=>{this.striche.pop();this.tafel();blatt.neu()}],['Anderer Vorschlag',()=>{this.idee=wahl(WER)+' '+wahl(WIE);this.tafel()}],da&&['Neues Blatt',()=>{this.striche=[];this.fest=null;this.tafel();blatt.neu()}],ui.springen()]})}};
}

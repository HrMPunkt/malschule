/* Zeichenblatt: Bleistift mit Papierkorn, Pinsel mit Lasur, Radierer. Ausgelegt auf iPad 6 / iPadOS 17 / Apple Pencil 1 */
import {hyp,cl,mix,TINTE,hex} from './basis.js';
const N=256;
/* Papierkorn als Rangkarte 0..1: Wert < Deckung -> Stelle nimmt Farbe an */
const korn=(()=>{
  const r=new Float32Array(N*N),z=new Float32Array(N*N);
  const weich=(a,k)=>{const o=new Float32Array(N*N);for(let y=0;y<N;y++)for(let x=0;x<N;x++){let s=0;for(let j=-k;j<=k;j++)for(let i=-k;i<=k;i++)s+=a[((y+j+N)%N)*N+(x+i+N)%N];o[y*N+x]=s/((2*k+1)**2)}return o};
  for(let i=0;i<N*N;i++)z[i]=Math.random();
  const a=weich(z,1),b=weich(a,2);for(let i=0;i<N*N;i++)r[i]=z[i]*.18+a[i]*.9+b[i]*1.6;
  const o=Array.from(r.keys()).sort((p,q)=>r[p]-r[q]),g=new Float32Array(N*N);o.forEach((p,i)=>g[p]=i/(N*N));return g;
})();
const DECK=[.27,.48,.76,1.06],kacheln={};
/* Graphit: jede Haerte hat ihren eigenen dunkelsten Ton, auch viele Lagen kommen nicht darueber hinaus */
const GRAPHIT=['#8b8e9f','#53566a','#23253a'],graphit=s=>s.h===undefined||s.c!==TINTE?s.c:GRAPHIT[s.h];
function kachel(c,f,i,sanft){
  const k=f+i+(sanft||'');if(!kacheln[k]){
    const cv=document.createElement('canvas');cv.width=cv.height=N;const x=cv.getContext('2d'),d=x.createImageData(N,N),[r,g,b]=hex(f);
    for(let p=0;p<N*N;p++){const a=sanft?cl((DECK[i]+.16-korn[p])/.75+.42,.06,1):cl((DECK[i]-korn[p])/.16+.5,0,1);d.data[p*4]=r;d.data[p*4+1]=g;d.data[p*4+2]=b;d.data[p*4+3]=a*(sanft?255:i===3?240:215)}
    x.putImageData(d,0,0);kacheln[k]=c.createPattern(cv,'repeat')}
  return kacheln[k];
}
const WEICH={nass:1,lappen:1},DRK=[.62,1,1.45],DICK=[-.35,0,.9]; /* Haertegrade H, HB, 4B */
const breite=(s,p,k)=>s.w==='pinsel'?9+p*40:s.w==='nass'?24+p*46:s.w==='lappen'?22+p*38:s.w==='trocken'?10+p*36:s.w==='radierer'?16+p*34:1.3+(DICK[s.h??1])+p*2.3*DRK[s.h??1]+k*19;
const neigung=e=>{ /* Winkel des Stifts zum Blatt; PointerEvent kennt ihn erst ab Safari 18.2, Touch schon lange */
  if(e.pointerType!=='pen')return 1.2;if(e.altitudeAngle!==undefined)return e.altitudeAngle;
  if(e.tiltX||e.tiltY){const a=Math.tan(e.tiltX*Math.PI/180),b=Math.tan(e.tiltY*Math.PI/180);return Math.atan(1/Math.hypot(a,b))}
  return touchWinkel;
};
let touchWinkel=1.2;

export class Blatt{
  constructor(cv){
    this.cv=cv;this.c=cv.getContext('2d');this.tmp=document.createElement('canvas');this.t=this.tmp.getContext('2d');this.bas=document.createElement('canvas');this.b=this.bas.getContext('2d');
    this.W=this.H=0;this.D=1;this.st=null;this.akt=null;this.stift=false;this.bild=0;this.werk='stift';this.farbe=TINTE;this.kraft=.55;this.haerte=1;this.sonde=null;this.nass=null;this.gz=Date.now();this.beiStrich=null;
    this.ro=new ResizeObserver(()=>this.groesse());this.ro.observe(cv.parentElement);
    const t=e=>{const q=e.touches[0]||e.changedTouches[0];if(q&&q.touchType==='stylus'&&q.altitudeAngle!==undefined)touchWinkel=q.altitudeAngle;e.preventDefault()};
    cv.addEventListener('touchstart',t,{passive:false});cv.addEventListener('touchmove',t,{passive:false});
    cv.addEventListener('pointerdown',e=>this.runter(e));cv.addEventListener('pointermove',e=>this.zug(e));
    for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>this.hoch(e));
  }
  setze(st){this.akt=null;this.st=st;st.striche??=[];this.groesse()}
  groesse(){
    const r=this.cv.parentElement.getBoundingClientRect(),st=this.st;if(!r.width||!r.height)return;
    const w=Math.round(r.width),h=Math.round(r.height),D=Math.min(devicePixelRatio||1,2);
    if(w!==this.W||h!==this.H||D!==this.D){this.W=w;this.H=h;this.D=D;for(const c of[this.cv,this.tmp,this.bas]){c.width=w*D;c.height=h*D}}
    if(st){
      if(st.gr&&(st.gr[0]!==w||st.gr[1]!==h)){
        const[ow,oh]=st.gr,k=Math.min(w,h)/Math.min(ow,oh),f=(x,y)=>[(x-ow/2)*k+w/2,(y-oh/2)*k+h/2];
        for(const s of st.striche)for(const p of s.p)[p[0],p[1]]=f(p[0],p[1]);
        if(st.fest){const n=document.createElement('canvas');n.width=w*D;n.height=h*D;const x=n.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,n.width,n.height);const[a,b]=f(0,0);x.drawImage(st.fest,a*D,b*D,ow*k*D,oh*k*D);st.fest.width=0;st.fest=n}
        st.umbruch?.(k,f);
      }
      st.gr=[w,h];this.neu();
    }
  }
  punkt(e){const r=this.cv.getBoundingClientRect(),w=neigung(e);if(e.pointerType==='pen'&&this.sonde){const q=this.sonde;q.n++;q.d+=e.pressure||0;q.w+=w;q.max=Math.max(q.max,e.pressure||0)}return[e.clientX-r.left,e.clientY-r.top,e.pointerType==='touch'?.4:(e.pressure||.5),cl((.74-w)/.32,0,1)]}
  runter(e){
    if(e.button>0||!this.st)return;
    if(e.pointerType==='pen'){this.stift=true;if(this.akt?.typ==='touch'){this.akt=null;this.neu()}}
    if(this.akt||(this.stift&&e.pointerType==='touch')||!this.st.darf())return;
    e.preventDefault();try{this.cv.setPointerCapture(e.pointerId)}catch{}
    const w=this.st.werk||this.werk,p0=this.punkt(e);this.sonde={n:0,d:0,w:0,max:0,t:performance.now()};
    this.akt={w,c:this.st.farbe||this.farbe,k:this.kraft,...(w==='stift'&&!this.st.farbe||w==='stift'&&this.st.farbe===TINTE?{h:this.st.grad?.(p0)??this.haerte}:{}),v:[Math.random()*N|0,Math.random()*N|0],p:[p0],typ:e.pointerType,id:e.pointerId,clip:this.st.clipNr,...(w==='pinsel'?{t0:performance.now()}:{})};if(w==='stift'&&this.akt.p[0][3]>.08)this.akt.fl=1;
    if(w==='pinsel'||WEICH[w]||this.akt.fl){const D=this.D;this.b.setTransform(1,0,0,1,0,0);this.b.drawImage(this.cv,0,0);this.t.setTransform(D,0,0,D,0,0);this.t.clearRect(0,0,this.W,this.H);this.kasten=[1e9,1e9,-1e9,-1e9]}
    this.beiStrich?.(true);
  }
  zug(e){
    const a=this.akt;if(!a||e.pointerId!==a.id)return;
    const n=a.p.length;let l=e.getCoalescedEvents?.()||[];if(!l.length)l=[e];
    for(const x of l){const p=this.punkt(x),v=a.p[a.p.length-1];if(hyp(p[0]-v[0],p[1]-v[1])<.7)continue;p[2]=mix(v[2],p[2],.45);p[3]=mix(v[3],p[3],.35);a.p.push(p)}
    if(a.p.length===n)return;
    this.beimZug?.(this.sonde);if(a.w!=='pinsel'&&!WEICH[a.w]&&!a.fl){this.mitClip(this.c,a,c=>this.linie(c,a,n));return}
    this.linie(this.t,a,n);
    for(const p of a.p.slice(n-1)){const k=this.kasten;k[0]=Math.min(k[0],p[0]);k[1]=Math.min(k[1],p[1]);k[2]=Math.max(k[2],p[0]);k[3]=Math.max(k[3],p[1])}
    this.bild||=requestAnimationFrame(()=>{this.bild=0;if(!this.akt)return;const c=this.c,D=this.D,[x0,y0,x1,y1]=this.rand(this.kasten,WEICH[this.akt.w]?60:32);
      c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(this.bas,x0*D,y0*D,(x1-x0)*D,(y1-y0)*D,x0*D,y0*D,(x1-x0)*D,(y1-y0)*D);c.restore();this.mitClip(c,this.akt,q=>this.auftrag(q,this.akt,x0,y0,x1,y1))});
  }
  hoch(e){
    const s=this.akt;if(!s||e.pointerId!==s.id)return;this.akt=null;this.beiStrich?.(false);delete s.typ;delete s.id;s.zu=1;const q=this.sonde;if(q?.n){s.dr=q.d/q.n;s.win=q.w/q.n*180/Math.PI;s.zeit=performance.now()-q.t}
    if(e.type==='pointercancel'){this.neu();return}
    if(s.w==='stift'&&!s.fl&&!s.p.some(p=>p[3]>.02))for(const p of s.p)p[3]=0;
    /* nasse Farbe: gleiche Farbe kurz hintereinander verschmilzt zu einer Schicht */
    if(s.w==='pinsel'){const l=this.nass,j=performance.now();s.g=l&&l.c===s.c&&l.k===s.k&&l.clip===s.clip&&s.t0-l.t<3000&&this.st.striche.at(-1)===l.s?l.s.g:++this.gz;delete s.t0;this.nass={c:s.c,k:s.k,clip:s.clip,t:j,s}}
    this.nachStrich?.(s);this.st.strich(s);this.festigen();
  }
  /* Aeltere Striche in ein Bild uebernehmen, damit Rueckgaengig schnell bleibt */
  festigen(){
    const st=this.st;if(!st.darfFest||st.striche.length<70)return;
    let n_=35;while(n_>5&&st.striche[n_].g&&st.striche[n_].g===st.striche[n_-1].g)n_--;const alt=st.striche.splice(0,n_),da=st.fest,n=da||document.createElement('canvas'),x=n.getContext('2d');if(!da){n.width=this.W*this.D;n.height=this.H*this.D;x.fillStyle='#fff';x.fillRect(0,0,n.width,n.height)}
    x.setTransform(this.D,0,0,this.D,0,0);this.maleAlle(x,alt);st.fest=n;
  }
  mitClip(c,s,f){const p=s.clip!==undefined&&this.st.clip?.(s.clip);if(!p)return f(c);c.save();c.clip(p);f(c);c.restore()}
  rand(k,r=32){return[Math.floor(cl(k[0]-r,0,this.W)),Math.floor(cl(k[1]-r,0,this.H)),Math.ceil(cl(k[2]+r,0,this.W)),Math.ceil(cl(k[3]+r,0,this.H))]}
  linie(c,s,von=1){
    const q=s.p,stift=s.w==='stift';c.lineCap=c.lineJoin='round';
    const stil=(p,k)=>{if(s.w==='radierer'||s.w==='lappen')return'#fff';if(s.w==='trocken'){const m=kachel(c,s.c,1);m.setTransform?.(new DOMMatrix([1/this.D,0,0,1/this.D,s.v?.[0]||0,s.v?.[1]||0]));return m}if(!stift)return s.c;p*=DRK[s.h??1];const i=k>.05?(p<.22?0:p<.5?1:2):(p<.14?1:p<.3?2:3),m=kachel(c,graphit(s),i,s.fl?'s':'');m.setTransform?.(new DOMMatrix([1/this.D,0,0,1/this.D,s.v?.[0]||0,s.v?.[1]||0]));return m};
    if(q.length<2){c.fillStyle=stil(q[0][2],q[0][3]);c.beginPath();c.arc(q[0][0],q[0][1],breite(s,q[0][2],q[0][3])/2+.3,0,7);c.fill();return}
    for(let i=Math.max(1,von);i<q.length;i++){
      const a=q[i-1],b=q[i],v=q[i-2]||a;c.lineWidth=breite(s,(a[2]+b[2])/2,(a[3]+b[3])/2);c.strokeStyle=stil(b[2],b[3]);
      c.beginPath();c.moveTo((v[0]+a[0])/2,(v[1]+a[1])/2);c.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2);if(i===q.length-1&&s.zu)c.lineTo(b[0],b[1]);c.stroke();
    }
  }
  auftrag(c,s,x0,y0,x1,y1){if(x1<=x0||y1<=y0)return;const D=this.D;c.save();c.globalCompositeOperation=s.w==='lappen'||s.fl?'source-over':'multiply';c.globalAlpha=s.w==='lappen'?.75:s.fl?cl(.2+.75*DRK[s.h??1]*(s.p.reduce((a,p)=>a+p[2],0)/s.p.length),.12,.85):s.k??.55;c.drawImage(this.tmp,x0*D,y0*D,(x1-x0)*D,(y1-y0)*D,x0,y0,x1-x0,y1-y0);c.restore()}
  lasur(c,s){ /* fertiger Pinselstrich: Rand dunkler, Kern heller, wie getrocknetes Aquarell */
    const G=Array.isArray(s)?s:[s];s=G[0];const k=[1e9,1e9,-1e9,-1e9];for(const q of G)for(const p of q.p){k[0]=Math.min(k[0],p[0]);k[1]=Math.min(k[1],p[1]);k[2]=Math.max(k[2],p[0]);k[3]=Math.max(k[3],p[1])}
    const w=WEICH[s.w],[x0,y0,x1,y1]=this.rand(k,w?90:32),t=this.t,D=this.D;if(x1<=x0||y1<=y0)return;
    t.setTransform(D,0,0,D,0,0);t.clearRect(x0,y0,x1-x0,y1-y0);
    if(w){ /* weicher Rand aus mehreren Lagen: Farbe laeuft in die feuchte Umgebung aus */
      const b=breite(s,s.p.reduce((a,p)=>a+p[2],0)/s.p.length,0);t.save();t.lineCap=t.lineJoin='round';t.strokeStyle=s.w==='lappen'?'#fff':s.c;t.globalAlpha=.105;t.beginPath();t.moveTo(s.p[0][0],s.p[0][1]);for(const p of s.p)t.lineTo(p[0]+.01,p[1]);for(let f=2.35;f>.3;f-=.14){t.lineWidth=b*f;t.stroke()}t.restore();this.auftrag(c,s,x0,y0,x1,y1);return}
    for(const q of G)this.linie(t,q);if(s.fl){this.auftrag(c,s,x0,y0,x1,y1);return}
    if(s.p.length>1){let m=99;for(const q of G)for(const p of q.p)m=Math.min(m,breite(q,p[2],0));t.save();t.globalCompositeOperation='destination-out';t.globalAlpha=G.length>2?.09:.30;t.lineCap=t.lineJoin='round';t.lineWidth=Math.max(3,m-5);t.beginPath();for(const q of G){t.moveTo(q.p[0][0],q.p[0][1]);for(const p of q.p)t.lineTo(p[0],p[1])}t.stroke();t.restore()}
    this.auftrag(c,s,x0,y0,x1,y1);
  }
  male(c,s){this.mitClip(c,s,q=>s.w==='pinsel'||WEICH[s.w]||s.fl?this.lasur(q,s):this.linie(q,s))}
  maleAlle(c,l){for(let i=0;i<l.length;){const s=l[i];let j=i+1;if(s.g)while(j<l.length&&l[j].g===s.g)j++;if(j-i>1)this.mitClip(c,s,q=>this.lasur(q,l.slice(i,j)));else this.male(c,s);i=j}}
  neu(ohne){
    const c=this.c,st=this.st;if(!st||!this.W||st.wartet)return;c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.fillStyle='#fff';c.fillRect(0,0,this.cv.width,this.cv.height);
    if(st.fest)c.drawImage(st.fest,0,0);c.setTransform(this.D,0,0,this.D,0,0);
    if(!ohne)st.unter?.(c,this.W,this.H);st.immer?.(c,this.W,this.H);this.maleAlle(c,st.striche);if(!ohne)st.ueber?.(c,this.W,this.H);
  }
  /* Schwaerzung 0..1 der eigenen Striche, halbe Aufloesung, ohne Hilfslinien */
  tinte(){
    const w=Math.round(this.W/2),h=Math.round(this.H/2),n=document.createElement('canvas');n.width=this.W;n.height=this.H;const x=n.getContext('2d'),D=this.D;x.fillStyle='#fff';x.fillRect(0,0,n.width,n.height);
    if(this.st.fest)x.drawImage(this.st.fest,0,0,this.W,this.H);
    this.D=1;const G=[];for(const s of this.st.striche)s.g&&G.at(-1)?.[0].g===s.g?G.at(-1).push(s):G.push([s]);for(const g of G){const s=g[0];if(s.w==='pinsel'||WEICH[s.w]||s.fl){this.D=D;this.mitClip(x,s,q=>this.lasur(q,g));this.D=1}else this.mitClip(x,s,q=>this.linie(q,s))}this.D=D;
    const k=document.createElement('canvas');k.width=w;k.height=h;const y=k.getContext('2d');y.imageSmoothingQuality='high';y.drawImage(n,0,0,w,h);const d=y.getImageData(0,0,w,h).data,o=new Float32Array(w*h);
    n.width=n.height=0;for(let i=0;i<o.length;i++)o[i]=1-(d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11)/255;return{w,h,d:o};
  }
  jpeg(max=640,q=.84,rein=this.st.rein){if(rein)this.neu(true);const k=Math.min(1,max/Math.max(this.W,this.H)),c=document.createElement('canvas');c.width=Math.round(this.W*k);c.height=Math.round(this.H*k);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.imageSmoothingQuality='high';g.drawImage(this.cv,0,0,c.width,c.height);if(rein)this.neu();const u=c.toDataURL('image/jpeg',q);c.width=c.height=0;return u}
  /* gespeicherten Arbeitsstand wieder auflegen */
  auflegen(bild){const st=this.st,n=document.createElement('canvas');n.width=this.W*this.D;n.height=this.H*this.D;const x=n.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,n.width,n.height);const k=Math.min(this.W/bild.width,this.H/bild.height);x.imageSmoothingQuality='high';x.drawImage(bild,(this.W-bild.width*k)/2*this.D,(this.H-bild.height*k)/2*this.D,bild.width*k*this.D,bild.height*k*this.D);st.fest=n;this.neu()}
}

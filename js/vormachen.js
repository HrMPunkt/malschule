/* Loesungsbeispiele: Die App zeichnet Schritt fuer Schritt vor und begruendet jeden Schritt.
   vorfuehren() zeigt einen einzelnen Handgriff innerhalb einer Uebung. */
import {cl,BLAU,ruhig} from './basis.js';
import {MODELLE} from './daten.js';
import {BEISPIELE} from './beispiele.js';
import {aufstellen,blick,buehne} from './motiv.js';
import {Hand,laenge} from './hand.js';
/* Stift oder Pinsel, der ueber das Blatt laeuft */
let zg=null;
function zeiger(blatt,s,p){
  if(!zg){zg=document.createElement('div');zg.id='zeiger';zg.innerHTML='<svg viewBox="0 0 40 150" width="40" height="150"><path class="holz" d="M20 0 9 30h22z"/><path class="mine" d="M20 0l-4 11h8z"/><path class="schaft" d="M9 30h22v112q-11 8-22 0z"/></svg>'}
  if(!s){zg.remove();return}if(zg.parentElement!==blatt.cv.parentElement)blatt.cv.parentElement.append(zg);
  zg.className=s.w==='stift'?'':'pinsel';zg.style.setProperty('--f',s.w==='lappen'?'#fff':s.c);zg.style.transform=`translate(${p[0]-20}px,${p[1]}px) rotate(-42deg)`;
}
/* Striche nacheinander zeichnen; fertig(l) am Ende */
function ablauf(blatt,st,l,fertig,{px=620,min=900,max=6500}={}){
  const c=blatt.c,ges=l.reduce((s,q)=>s+(q.len=laenge(q)+18),0),A={l,i:0,n:1,weg:0,ziel:0,halt:false,schnell(){this.ziel=1e9}};let G=null,gz=0;
  const t0=performance.now(),d=cl(ges/px*1000,min,max);
  const gruppe=erzwingen=>{if(!G||!erzwingen&&performance.now()-gz<110)return;gz=performance.now();c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(blatt.bas,0,0);c.restore();blatt.mitClip(c,G[0],q=>blatt.lasur(q,G))};
  const ab=()=>{const s=A.l[A.i];if(s.g){if(!G||G[0].g!==s.g){gruppe(true);G=[];blatt.b.setTransform(1,0,0,1,0,0);blatt.b.drawImage(blatt.cv,0,0)}G.push(s);if(A.l[A.i+1]?.g!==s.g){gruppe(true);G=null}else gruppe()}else if(s.fl||s.w!=='stift')blatt.male(c,s);else blatt.mitClip(c,s,q=>blatt.linie(q,s,A.n));st.striche.push(s);A.weg+=s.len;A.i++;A.n=1};
  const tick=t=>{if(blatt.st!==st||A.halt){zeiger(blatt);return}const ziel=Math.max(A.ziel,ruhig?1e9:(t-t0)/d*ges),bis=performance.now()+(A.ziel?26:11);let s;
    while((s=A.l[A.i])&&A.weg+s.len<=ziel){ab();if(performance.now()>bis)break}
    s=A.l[A.i];if(!s){zeiger(blatt);fertig();return}
    const m=Math.min(s.p.length-1,Math.max(1,Math.round((ziel-A.weg)/s.len*s.p.length)));if(A.weg<ziel){if(s.w==='stift'&&!s.fl&&m>A.n){blatt.mitClip(c,s,q=>blatt.linie(q,{...s,zu:0,p:s.p.slice(0,m)},A.n));A.n=m}zeiger(blatt,s,s.p[m])}
    requestAnimationFrame(tick)};
  requestAnimationFrame(tick);return A;
}
/* Einzelner Handgriff: zeichnen, kurz stehen lassen, wieder entfernen */
export function vorfuehren(blatt,st,l){
  if(st.zeigt||!l.length)return;st.zeigt=true;const alt=st.striche;st.striche=[];const weg=()=>{if(blatt.st!==st)return;st.striche=alt;st.zeigt=false;blatt.neu();st.tafel()};st.striche=[...alt];st.tafel();ablauf(blatt,st,l,()=>setTimeout(weg,ruhig?2500:1700),{px:360,min:1100,max:5000});
}
export function beispiel(ui,blatt,id){
  const B=BEISPIELE[id],S=B.s,M=B.m&&{...MODELLE[B.m],...B};
  return{striche:[],i:0,kontext:'frei',tray:null,laeuft:false,frage:false,offen:false,
    async start(){this.i=0;this.fehlt=false;this.fest=null;this.vor=null;this.striche=[];this.frage=false;this.tafel();blatt.neu();
      if(M){const f=await aufstellen(ui,this,B.m);if(blatt.st!==this)return;if(!f){this.fehlt=true;this.tafel();return}this.f=f;this.ro=new ResizeObserver(()=>this.zeichne());this.ro.observe(f);buehne().r.domElement.style.cursor='default'}else if(B.bild)ui.bild(`bilder/${B.bild}.webp`);else ui.slot('fenster',B.gross);
      await new Promise(r=>setTimeout(r,60));if(blatt.st!==this)return;blatt.groesse();this.richte();this.bereit=true;this.spiele()},
    ende(){this.ro?.disconnect();if(this.A)this.A.halt=true;zeiger(blatt);this.frei(this.vor);this.frei(this.fest);this.vor=this.fest=null},
    frei(c){if(c)c.width=c.height=0}, /* gibt den Bildspeicher auf dem iPad sofort zurueck */darf(){return false},strich(){},clip(i){return this.hand?.pfad(i)},
    richte(){if(M){this.zeichne(true);this.ka=buehne().karte(this.f.clientWidth/this.f.clientHeight);const v=this.ka.v;let h=blatt.H*(B.h||.74),b=h*v;const k=Math.min(1,blatt.W*(B.b||.78)/b);h*=k;b*=k;this.R=[(blatt.W-b)/2+(B.dx||0)*blatt.W,(blatt.H-h)/2,b,h]}this.hand=new Hand(blatt.W,blatt.H,{B:M&&buehne(),ka:this.ka,R:this.R});this.zeichne()},
    zeichne(roh){if(!M||!this.f?.clientWidth)return;const g=blick(this.f,M.az??.55,M.el??.34,M.li??.95,M.fov);if(!g||roh||!this.ka)return;const s=S[this.i],[w,h]=g,k=h/this.ka.h,c=buehne().o;if(s?.ov&&!this.frage){c.strokeStyle=c.fillStyle=BLAU;c.lineWidth=2;c.font='700 15px "Nunito Sans",system-ui,sans-serif';s.ov(c,[this.ka.x0*k,this.ka.y0*k,this.ka.bw*k,this.ka.bh*k],this.ka)}},
    spiele(){const s=S[this.i];this.laeuft=true;this.zeichne();this.tafel();this.A=ablauf(blatt,this,s.z?[s.z(this.hand)].flat(4).filter(Boolean):[],()=>{this.laeuft=false;this.A=null;this.fest=this.kopie();this.striche=[];this.tafel()},s.tempo)},
    kopie(){const n=document.createElement('canvas');n.width=blatt.cv.width;n.height=blatt.cv.height;n.getContext('2d').drawImage(blatt.cv,0,0);return n},
    /* beim Drehen des iPads wandern offene Striche und Rahmen mit */
    umbruch(k,f){if(this.vor)this.vor=null;for(const s of this.A?.l.slice(this.A.i)||[])for(const p of s.p)[p[0],p[1]]=f(p[0],p[1]);if(this.R){const[a,b]=f(this.R[0],this.R[1]);this.R=[a,b,this.R[2]*k,this.R[3]*k];this.hand.R=this.R}if(this.hand){this.hand.W=blatt.W;this.hand.H=blatt.H}},
    weiter(){if(this.i<S.length-1){if(this.vor!==this.fest)this.frei(this.vor);this.vor=this.fest;this.i++;this.spiele()}else{this.frage=true;this.offen=false;this.zeichne();this.tafel()}},
    nochmal(){if(this.vor!==this.fest)this.frei(this.fest);this.fest=this.vor;this.striche=[];blatt.neu();this.spiele()},
    tafel(){const s=S[this.i],n=S.length,T=t=>typeof t==='function'?t(this.hand||{ka:{v:1}}):t;
      if(this.frage)return ui.zeige({titel:'Überlege kurz',text:B.frage,marke:'Antwort',rueck:this.offen?B.antwort:'',knoepfe:[ui.weiter(),!this.offen&&['Antwort zeigen',()=>{this.offen=true;this.tafel()}],['Beispiel von vorn',()=>this.start()]]});
      if(this.fehlt)return ui.zeige({titel:B.n,text:'Für dieses Beispiel braucht die App ein 3D-Modell, das gerade nicht verfügbar ist.',knoepfe:[ui.weiter()]});
      ui.zeige({titel:`${s.t} (${this.i+1}/${n})`,text:T(s.x),marke:'Warum',rueck:T(s.w),hinweis:this.bereit?'Die App zeichnet diesen Schritt vor.':'Das Beispiel wird vorbereitet.',
        knoepfe:this.laeuft||!this.bereit?[this.laeuft&&['Sofort zeigen',()=>this.A?.schnell()]]:[[this.i<n-1?'Weiter: '+S[this.i+1].t:'Weiter',()=>this.weiter(),1],(!this.i||this.vor)&&['Schritt wiederholen',()=>this.nochmal()],ui.springen('Beispiel überspringen')]})},
    unter(c,W,H){B.unter?.(c,W,H)}
  };
}

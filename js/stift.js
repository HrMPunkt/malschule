/* Stift-Check. Gemessen wird nur, was der Apple Pencil liefert: Druck, Winkel, Strichlaenge, Zeit. */
import {cl,mittel} from './basis.js';
import {sp,sichere} from './speicher.js';
const tag=()=>{const d=new Date();return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
/* Grenzen: Startwerte, bis die Uebung "Stifthaltung und Druck" die eigenen Werte liefert */
export const grenzen=()=>{const e=sp.einst.druck,n=e?.normal??.32;return{normal:n,viel:cl(e?Math.max(n*1.55,n+(e.fest-n)*.62):.56,.4,.85),eigen:!!e}};
let letzte=[],anfang={},zuletzt=0,start=0,melde={};
const darf=(k,min=4)=>{const j=Date.now();if(melde[k]&&j-melde[k]<min*60000)return false;melde[k]=j;return true};
export const heute=()=>sp.stift[tag()];
/* wird nach jedem Strich gerufen; gibt hoechstens einen Hinweis zurueck */
export function strich(s,kontext,mass){
  const j=Date.now(),t=sp.stift[tag()]??={n:0,d:0,f:0,wl:0,nl:0,ws:0,ns:0,z:0};
  if(j-zuletzt>180000){start=j;anfang={};letzte=[]}else t.z+=Math.min(j-zuletzt,60000);zuletzt=j;
  const K=Object.keys(sp.stift).sort();while(K.length>60)delete sp.stift[K.shift()];
  if(j-start>25*60000&&darf('pause',25))return'Du zeichnest jetzt seit 25 Minuten. Mach eine kurze Pause, lockere deine Hand und schau aus dem Fenster.';
  if(s.dr===undefined||s.w!=='stift'){sichere();return null}
  const g=grenzen();t.n++;t.d+=s.dr;if(s.dr>g.viel)t.f++;const ton=kontext==='ton';if(ton){t.ws+=s.win;t.ns++}else{t.wl+=s.win;t.nl++}
  let l=0;for(let i=1;i<s.p.length;i++)l+=Math.hypot(s.p[i][0]-s.p[i-1][0],s.p[i][1]-s.p[i-1][1]);
  letzte.push({d:s.dr,w:s.win,l:l/mass,k:kontext});if(letzte.length>24)letzte.shift();const an=anfang[kontext]??=[];if(an.length<16)an.push(s.dr);sichere();
  if(kontext==='frei'||kontext==='geruest')return null;
  const a=letzte.slice(-8);
  if(a.length===8&&a.filter(x=>x.d>g.viel).length>=6&&darf('druck'))return ton?'Du drückst gerade sehr stark auf, und auf Papier würden dabei Rillen entstehen. Zeichne lieber mehrere Lagen übereinander, wenn die Fläche dunkler werden soll.':'Du drückst gerade sehr stark auf. Lockere den Griff und fasse den Stift weiter hinten an.';
  if(ton&&a.length>=6&&a.every(x=>x.k==='ton')&&mittel(a.map(x=>x.w))>54&&darf('flach'))return`Du hältst den Stift mit etwa ${Math.round(mittel(a.map(x=>x.w)))}° recht steil. Wenn du ihn flacher hältst, füllst du die Fläche schneller und gleichmäßiger.`;
  const b=letzte.slice(-14);if(kontext==='kontur'&&b.length===14&&b.every(x=>x.k==='kontur')&&b.filter(x=>x.l<.05).length>=12&&darf('kurz',6))return'Du setzt gerade viele kurze Striche aneinander. Probiere die Bewegung einmal über dem Blatt aus und zieh die Linie dann in einem Zug.';
  const c=letzte.slice(-12);if(an.length===16&&c.length===12&&c.every(x=>x.k===kontext)&&mittel(c.map(x=>x.d))>Math.max(mittel(an)*1.35,g.normal*1.25)&&darf('muede',15))return'Du drückst inzwischen deutlich stärker als am Anfang. Vielleicht ist deine Hand müde, mach deshalb eine kurze Pause.';
  return null;
}
export const reihe=()=>Object.entries(sp.stift).sort(([a],[b])=>a<b?-1:1).slice(-14);

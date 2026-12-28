/* Abpausen: Die blaue Vorlage verschwindet in drei Runden. Meisterzeichnungen werden frei nachgezogen. */
import {hyp,cl,mittel,TINTE} from './basis.js';
import {MODELLE,KUNST} from './daten.js';
import {MEISTER,VORLAGEN} from './beispiele.js';
import {aufstellen,blick,buehne} from './motiv.js';
import {Hand} from './hand.js';
const PAPIER='#eef4fe',PAUSE='#5b8fdc';
export function pausen(ui,blatt,was){return was in MEISTER?meister(ui,blatt,was):modell(ui,blatt,was)}
const RUNDEN=[
 ['Abpausen','Die blauen Linien zeigen dir die Vorlage. Zieh sie in langen, gleichmäßigen Zügen nach.','Schau beim Zeichnen immer ein Stück voraus und nicht auf die Stiftspitze. Dadurch wird die Linie gleichmäßiger.'],
 ['Mit Punkten','Von der Vorlage sind nur noch einzelne Punkte zu sehen. Verbinde sie zu derselben Form.','Vergleiche zwischendurch mit dem Modell, wie stark sich die Linie zwischen zwei Punkten biegt.'],
 ['Ohne Vorlage','Zeichne die Form jetzt ohne Pauspapier in den Rahmen. Das Modell hilft dir dabei.','Du hast die Form schon zweimal gezeichnet. Beginne an derselben Stelle wie vorher.']];
function modell(ui,blatt,name){
  const M=MODELLE[name];
  return{striche:[],i:0,rm:'',erg:null,zeigen:true,kontext:'kontur',tray:'blei',farbe:TINTE,rein:true,vor:null,
    async start(){this.i=0;this.tafel();blatt.neu();const f=await aufstellen(ui,this,name);if(!f||blatt.st!==this)return;this.f=f;this.ro=new ResizeObserver(()=>this.zeichne());this.ro.observe(f);await new Promise(r=>setTimeout(r,60));if(blatt.st!==this)return;
      this.zeichne();const ka=buehne().karte(f.clientWidth/f.clientHeight);let h=blatt.H*.8,b=h*ka.v;const k=Math.min(1,blatt.W*.8/b);h*=k;b*=k;this.R=[(blatt.W-b)/2,(blatt.H-h)/2,b,h];
      const hd=new Hand(blatt.W,blatt.H,{B:buehne(),ka,R:this.R});this.vor=(VORLAGEN[name]?.(hd)||hd.kontur(null,{z:0,min:8})).flat().map(s=>s.p.map(p=>[p[0],p[1]]));this.bereit=true;this.tafel();blatt.neu()},
    ende(){this.ro?.disconnect()},zeichne(){if(this.f?.clientWidth)blick(this.f,M.az??.55,M.el??.34,M.li??.95,M.fov)},
    darf(){return!!this.bereit&&!this.erg},strich(s){this.striche.push(s);if(this.striche.length===1)this.tafel();blatt.neu()},
    umbruch(k,f){for(const l of this.vor||[])for(const p of l)[p[0],p[1]]=f(p[0],p[1]);if(this.R){const[a,b]=f(this.R[0],this.R[1]);this.R=[a,b,this.R[2]*k,this.R[3]*k]}},
    pruefen(){const{w,h,d}=blatt.tinte(),D=hyp(this.R[2],this.R[3])/2,r=Math.max(3,Math.round(D*[.012,.02,.03][this.i])),P=this.vor.flatMap(l=>l.filter((_,i)=>i%2===0)),nah=([x,y],q)=>{x=x/2|0;y=y/2|0;for(let b=Math.max(0,y-q);b<=Math.min(h-1,y+q);b++)for(let a=Math.max(0,x-q);a<=Math.min(w-1,x+q);a++)if(d[b*w+a]>.07)return true;return false};
      const t=P.filter(p=>nah(p,r)).length/P.length,fehlt=P.filter(p=>!nah(p,r*4)).length/P.length,z=this.striche.filter(s=>s.w==='stift').length,soll=this.vor.length;
      this.rm=fehlt>.25?`Ein Teil der Form fehlt noch. Bisher hast du etwa ${Math.round((1-fehlt)*100)} % gezeichnet.`:`${Math.round(t*100)} % deiner Linien liegen auf der Vorlage. `+(t<.6?'Zeichne beim nächsten Mal langsamer und vergleiche öfter mit der Vorlage.':z>soll*2.2+4?`Du hast ${z} Striche gebraucht. Versuch es noch einmal mit weniger und dafür längeren Zügen.`:'Du hast die Form sicher wiedergegeben.');
      if(fehlt<=.25)this.erg={t};this.zeigen=true;this.tafel();blatt.neu()},
    runde(d){this.i+=d;this.striche=[];this.fest=null;this.erg=null;this.rm='';this.zeigen=true;this.tafel();blatt.neu()},
    tafel(){const q=RUNDEN[this.i],l=this.i===2,da=this.striche.length;
      ui.zeige({titel:`${q[0]} (${this.i+1}/3)`,text:this.erg?'Blau siehst du die Vorlage und dunkel deine eigenen Linien.':q[1],marke:this.rm?'':'Tipp',rueck:this.rm||q[2],knoepfe:[
        this.erg?(l?ui.weiter(()=>ui.ablegen('Abgepaust: '+M.n)):['Weiter: '+RUNDEN[this.i+1][0],()=>this.runde(1),1]):da&&['Vergleichen',()=>this.pruefen(),1],
        da&&(this.i===0||this.erg)&&[this.zeigen?'Pauspapier abheben':'Pauspapier auflegen',()=>{this.zeigen=!this.zeigen;this.tafel();blatt.neu()}],
        da&&!this.erg&&['Rückgängig',()=>{this.striche.pop();this.tafel();blatt.neu()}],da&&['Noch einmal',()=>this.runde(0)],!da&&ui.springen()]})},
    unter(c,W,H){if(!this.vor)return;const voll=this.i===0||this.erg;if(this.zeigen&&voll){c.fillStyle=PAPIER;c.fillRect(0,0,W,H)}c.save();c.lineCap=c.lineJoin='round';c.strokeStyle=c.fillStyle=PAUSE;
      if(this.zeigen&&voll){c.lineWidth=2.6;c.globalAlpha=.8;for(const l of this.vor){c.beginPath();l.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke()}}
      else if(this.i===1&&!this.erg){const G=[];for(const l of this.vor){let s=1e9;l.forEach((p,i)=>{if(i)s+=hyp(p[0]-l[i-1][0],p[1]-l[i-1][1]);if((s>Math.max(30,blatt.H*.058)||i===l.length-1&&s>16)&&!G.some(q=>hyp(q[0]-p[0],q[1]-p[1])<15)){G.push(p);c.beginPath();c.arc(p[0],p[1],4,0,7);c.fill();s=0}})}}
      else if(this.i===2&&!this.erg){c.strokeStyle='#8fb0ee';c.lineWidth=1.4;c.strokeRect(...this.R)}c.restore()}
  };
}
function meister(ui,blatt,id){
  const Q=MEISTER[id],[titel,wer]=KUNST[id];
  return{striche:[],i:0,zeigen:true,bild:null,kontext:'kontur',tray:'blei',farbe:TINTE,rein:true,darfFest:true,merkbar:true,
    start(){ui.bild(`bilder/kunst/${id}.webp`,`${titel}, ${wer}`);const b=new Image;b.onload=()=>{this.bild=b;if(blatt.st===this)blatt.neu()};b.src=`bilder/pause/${id}.webp`;this.tafel();blatt.neu()},
    darf(){return!!this.bild},strich(s){this.striche.push(s);if(this.striche.length===1)this.tafel();blatt.neu()},
    tafel(){const q=Q[this.i],l=this.i===Q.length-1,da=this.striche.length||this.fest;ui.zeige({titel:`${q[0]} (${this.i+1}/${Q.length})`,text:q[1],marke:'Tipp',rueck:q[2],knoepfe:[
      l?da&&ui.weiter(()=>ui.ablegen(`Nach ${wer}`),'Fertig'):da&&['Weiter: '+Q[this.i+1][0],()=>{this.i++;this.tafel()},1],
      da&&[this.zeigen?'Pauspapier abheben':'Pauspapier auflegen',()=>{this.zeigen=!this.zeigen;this.tafel();blatt.neu()}],this.striche.length&&['Rückgängig',()=>{this.striche.pop();this.tafel();blatt.neu()}],!da&&ui.springen()]})},
    /* Pauspapier liegt unter den eigenen Strichen, auch wenn aeltere Striche schon zu einem Bild verschmolzen sind */
    ueber(c,W,H){if(!this.bild||!this.zeigen)return;const k=Math.min(W*.96/this.bild.width,H*.96/this.bild.height),b=this.bild.width*k,h=this.bild.height*k;c.save();c.globalCompositeOperation='multiply';c.fillStyle=PAPIER;c.fillRect(0,0,W,H);c.drawImage(this.bild,(W-b)/2,(H-h)/2,b,h);c.restore()}
  };
}

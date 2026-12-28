/* Ausblick: Himmel nach Sonnenstand, Wetter, Jahreszeit; Landschaft und Wolken stammen aus Blender */
import {cl,mix,hex,mischhex,zuf,ruhig,GRAD} from './basis.js';
export const BW=1080,BH=900;
const UHR={x:.63306*BW,y:.49105*BH,r:.0355*BH};
const sin=g=>Math.sin(g/GRAD),cos=g=>Math.cos(g/GRAD),um=g=>((g%360)+360)%360;
const tage=d=>d.getTime()/864e5-10957.5;
function hoehe(ra,de,d,lat,lon){const h=um(280.46062+360.98564737*d+lon-ra),a=Math.asin(sin(lat)*sin(de)+cos(lat)*cos(de)*cos(h))*GRAD,z=Math.atan2(-sin(h)*cos(de),sin(de)*cos(lat)-cos(de)*sin(lat)*cos(h))*GRAD;return{alt:a,az:um(z)}}
const aequ=(l,b)=>{const e=23.439;return[um(Math.atan2(sin(l)*cos(e)-Math.tan(b/GRAD)*sin(e),cos(l))*GRAD),Math.asin(sin(b)*cos(e)+cos(b)*sin(e)*sin(l))*GRAD]};
export function gestirne(datum,lat,lon){
  const d=tage(datum),g=um(357.529+.98560028*d),l=um(280.459+.98564736*d+1.915*sin(g)+.02*sin(2*g)),s=hoehe(...aequ(l,0),d,lat,lon);
  const L=218.316+13.176396*d,M=134.963+13.064993*d,F=93.272+13.22935*d,ml=um(L+6.289*sin(M)),m=hoehe(...aequ(ml,5.128*sin(F)),d,lat,lon);
  return{sonne:s,mond:{...m,phase:um(ml-l)}};
}
export function sonnenzeiten(datum,lat,lon){let auf=null,unter=null,v=null;const t=new Date(datum);t.setHours(0,0,0,0);for(let i=0;i<=288;i++){const z=new Date(t.getTime()+i*3e5),a=gestirne(z,lat,lon).sonne.alt+.83;if(v!==null){if(v<0&&a>=0)auf=z;if(v>=0&&a<0)unter=z}v=a}return{auf,unter}}
const FARBEN=[[-18,'#0c1536','#182454','#27356b'],[-9,'#18265a','#34457f','#6a6796'],[-4,'#33508f','#8f84b4','#f2ab8c'],[0,'#5688c6','#cdb0c2','#ffb980'],[5,'#66a4e0','#bcd7ec','#ffe2b8'],[12,'#5fabee','#a9d7f7','#e6f3fb'],[40,'#469aea','#90caf8','#d8eefc']];
function himmelsfarben(alt,wolken){
  let i=0;while(i<FARBEN.length-2&&alt>FARBEN[i+1][0])i++;const a=FARBEN[i],b=FARBEN[i+1],t=cl((alt-a[0])/(b[0]-a[0]),0,1),hell=cl((alt+8)/14,0,1),g=cl((wolken/100)**1.6*.92,0,1);
  return[1,2,3].map(k=>mischhex(mischhex(a[k],b[k],t),mischhex(['#1a2140','#232b4d','#2e385c'][k-1],['#b9c8d6','#ced9e2','#e2e9ee'][k-1],hell),g));
}
const laden=u=>new Promise((ok,nein)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=nein;i.src=u});
const bilder={};const bild=n=>bilder[n]??=laden('bilder/'+n+'.webp').catch(()=>{delete bilder[n];return null});
export const WETTER={klar:['Klar',5],heiter:['Heiter',35],wolkig:['Wolkig',65],bedeckt:['Bedeckt',100],nebel:['Nebel',90],regen:['Regen',95],schnee:['Schneefall',95],gewitter:['Gewitter',100]};

export class Himmel{
  constructor(){
    this.cv=document.createElement('canvas');this.cv.className='himmel';this.c=this.cv.getContext('2d');this.w={art:'heiter',wolken:35,wind:10,liegt:false};this.ort={lat:51.2,lon:10.4};this.versatz=0;this.halt=false;this.t0=performance.now();
    this.stat=document.createElement('canvas');this.stat.width=BW;this.stat.height=BH;this.land=document.createElement('canvas');this.land.width=BW;this.land.height=BH;this.wolk=[];
    this.sterne=Array.from({length:110},()=>[zuf(0,BW),zuf(0,BH*.5),zuf(.6,1.9)]);this.tropf=Array.from({length:150},()=>[Math.random(),Math.random(),zuf(.7,1.3)]);this.scheibe=Array.from({length:26},()=>[Math.random()*BW,Math.random()*BH,zuf(3,8),zuf(0,1)]);
    this.ro=new ResizeObserver(()=>this.mass());this.blitz=0;this.letzte=0;
    const lauf=t=>{requestAnimationFrame(lauf);if(this.halt||document.hidden||!this.cv.isConnected||!this.cv.width)return;const schnell=['regen','schnee','gewitter'].includes(this.w.art)&&!ruhig;if(t-this.letzte<(schnell?62:240))return;this.letzte=t;this.zeichne(t)};requestAnimationFrame(lauf);
    setInterval(()=>this.lage(),60000);
  }
  haenge(el,tief=0){this.tief=tief;el.prepend(this.cv);this.ro.disconnect();this.ro.observe(el);this.mass()}
  mass(){const r=this.cv.parentElement?.getBoundingClientRect();if(!r?.width)return;const k=Math.min(1.5,devicePixelRatio||1);this.cv.width=Math.round(r.width*k);this.cv.height=Math.round(r.height*k);this.zeichne(performance.now())}
  jetzt(){return new Date(Date.now()+this.versatz)}
  setze(w,ort){if(w)this.w={...this.w,...w};if(ort)this.ort=ort;return this.lage()}
  jahreszeit(d=this.jetzt()){let m=d.getMonth();if(this.ort.lat<0)m=(m+6)%12;return m===11||m<3?'w':m>8?'h':'g'}
  async lage(){ /* Standbild aus Himmel, Gestirnen und getoenter Landschaft; gilt eine Minute */
    const d=this.jetzt(),g=gestirne(d,this.ort.lat,this.ort.lon),a=g.sonne.alt,w=this.w,wo=w.wolken/100,nr=this.nr=(this.nr||0)+1;this.g=g;
    const z=w.liegt||w.art==='schnee'?'s':this.jahreszeit(d),nacht=cl((-a-1)/7,0,1),sonnig=cl((a-1)/5,0,1)*cl((.8-wo)/.5,0,1);
    const[lw,ls,ln,...wk]=await Promise.all([bild(`land_${z}_weich`),sonnig>0?bild(`land_${z}_sonne`):null,nacht>0?bild(`land_${z==='h'?'g':z}_nacht`):null,bild('wolke1'),bild('wolke2'),bild('wolke3')]);
    if(nr!==this.nr)return;
    this.farben=himmelsfarben(a,w.wolken);const s=this.stat.getContext('2d'),gr=s.createLinearGradient(0,0,0,BH*.52);this.farben.forEach((f,i)=>gr.addColorStop([0,.55,1][i],f));s.fillStyle=gr;s.fillRect(0,0,BW,BH);
    const klar=1-wo,px=o=>BW*(.5+(o.az-180)/150*(this.ort.lat<0?-1:1)),py=o=>BH*(.45-o.alt/56*.45);
    if(nacht>.4){s.fillStyle='#fff';for(const[x,y,r]of this.sterne){s.globalAlpha=nacht*klar*(.35+r*.3);s.beginPath();s.arc(x,y,r,0,7);s.fill()}s.globalAlpha=1}
    if(g.mond.alt>0&&a<4){const x=px(g.mond),y=py(g.mond),r=25,p=g.mond.phase/GRAD;s.save();s.globalAlpha=cl(.25+nacht,0,1)*cl(1.15-wo,.12,1);const h=s.createRadialGradient(x,y,r*.8,x,y,r*4.5);h.addColorStop(0,'rgba(255,248,220,.35)');h.addColorStop(1,'rgba(255,248,220,0)');s.fillStyle=h;s.fillRect(x-r*5,y-r*5,r*10,r*10);
      s.fillStyle='#fff6d8';s.beginPath();const zu=p<Math.PI,q=Math.cos(p);s.arc(x,y,r,-Math.PI/2,Math.PI/2,!zu);s.ellipse(x,y,r*Math.abs(q),r,0,Math.PI/2,-Math.PI/2,zu?q>0:q<0);s.fill();s.restore()}
    if(a>-3){const x=px(g.sonne),y=py(g.sonne),t=cl(a/14,0,1),f=mischhex('#ff9a4d','#fff3c4',t),k=cl(1.1-wo,.0,1),h=s.createRadialGradient(x,y,10,x,y,330);h.addColorStop(0,f+'cc');h.addColorStop(.2,f+'66');h.addColorStop(1,f+'00');s.globalAlpha=k;s.fillStyle=h;s.fillRect(0,0,BW,BH);s.globalAlpha=cl(k*1.3,0,1);s.fillStyle=mischhex('#ffc27a','#fffdf0',t);s.beginPath();s.arc(x,y,mix(40,30,t),0,7);s.fill();s.globalAlpha=1}
    const l=this.land.getContext('2d');l.globalCompositeOperation='source-over';l.globalAlpha=1;l.clearRect(0,0,BW,BH);
    if(lw){l.drawImage(lw,0,0,BW,BH);if(ls){l.globalAlpha=sonnig;l.globalCompositeOperation='source-atop';l.drawImage(ls,0,0,BW,BH)}
      l.globalCompositeOperation='source-atop';l.globalAlpha=cl((9-Math.abs(a-1))/9,0,1)*.34*(1-wo*.8);l.fillStyle='#ff9a55';l.fillRect(0,0,BW,BH);
      l.globalAlpha=wo*.16*(1-nacht);l.fillStyle='#8fa0b2';l.fillRect(0,0,BW,BH);l.globalAlpha=cl((4-a)/9,0,.55);l.fillStyle='#2c3a6e';l.fillRect(0,0,BW,BH);
      if(ln){l.globalAlpha=nacht*.86;l.drawImage(ln,0,0,BW,BH)}l.globalAlpha=1;l.globalCompositeOperation='source-over'}
    /* Turmuhr mit echter Uhrzeit */
    l.save();l.translate(UHR.x,UHR.y);l.strokeStyle=nacht>.5?'#27304f':'#33405e';l.lineCap='round';for(let i=0;i<12;i++){l.rotate(Math.PI/6);l.lineWidth=2;l.beginPath();l.moveTo(0,-UHR.r*.92);l.lineTo(0,-UHR.r*.78);l.stroke()}
    const mi=d.getMinutes(),st=d.getHours()%12+mi/60;for(const[win,len,b]of[[st*30,.5,5],[mi*6,.76,3.5]]){l.save();l.rotate(win/GRAD);l.lineWidth=b;l.beginPath();l.moveTo(0,4);l.lineTo(0,-UHR.r*len);l.stroke();l.restore()}l.restore();
    /* Wolken einfaerben und verteilen */
    const ton=mischhex(mischhex('#ffffff','#9fadbd',cl((wo-.55)*1.6,0,['regen','gewitter'].includes(w.art)?1:.55)),'#26315c',nacht*.88),abend=cl((8-Math.abs(a-1))/8,0,1)*(1-wo*.6);
    const altS=this.sprites||[];this.sprites=wk.filter(Boolean).map((b,i)=>{const c=altS[i]||document.createElement('canvas');c.width=b.width;c.height=b.height;const x=c.getContext('2d');x.drawImage(b,0,0);x.globalCompositeOperation='multiply';x.fillStyle=ton;x.fillRect(0,0,c.width,c.height);if(abend){x.globalAlpha=abend*.55;x.fillStyle='#ffb48a';x.fillRect(0,0,c.width,c.height);x.globalAlpha=1}x.globalCompositeOperation='destination-in';x.drawImage(b,0,0);return c});
    const n=w.art==='nebel'?3:Math.round(cl(wo*13,w.art==='klar'?0:1,13));if(this.wolk.length!==n)this.wolk=Array.from({length:n},(_,i)=>({x:(i+zuf(.1,.9))/n*1.5,y:zuf(.0,wo>.8?.30:.33),s:zuf(.6,1.15)*(wo>.85?1.7:1),i:i%3,v:zuf(.6,1.2)}));
    this.bereit=true;this.zeichne(performance.now());this.beiLage?.(g);
  }
  zeichne(t){
    if(!this.bereit||!this.cv.width)return;const c=this.c,cw=this.cv.width,ch=this.cv.height,k=Math.max(cw/BW,ch/BH),ox=(cw-BW*k)/2,oy=(ch-BH*k)*.6,w=this.w,s=(t-this.t0)/1000,wind=6+w.wind*.9;
    c.setTransform(k,0,0,k,ox,oy);c.globalAlpha=1;if(this.tief){c.fillStyle=this.farben[0];c.fillRect(0,0,BW,BH*.2);c.setTransform(k,0,0,k,ox,oy+this.tief*BH*k)}c.drawImage(this.stat,0,0);
    if(this.sprites?.length)for(const q of this.wolk){const b=this.sprites[q.i%this.sprites.length],br=b.width*q.s*.9,x=((q.x*BW+(ruhig?0:s*wind*q.v*.35))%(BW+br*1.1))-br;c.globalAlpha=w.wolken>85?.8:.94;c.drawImage(b,x,(q.y-(this.tief||0)*.8)*BH-20,br,b.height*q.s*.9)}
    c.globalAlpha=1;const nacht=this.g?.sonne.alt<-4;
    if(!nacht&&!ruhig&&!['regen','gewitter','schnee','nebel'].includes(w.art)){const p=(s%46)/14;if(p<1){c.strokeStyle='#4a5470';c.lineWidth=2.4;c.lineCap='round';for(let i=0;i<5;i++){const x=BW*(1.05-p*1.2)+i*26+(i%2)*9,y=BH*(.2+.05*Math.sin(p*5))+Math.abs(i-2)*13,f=5+4*Math.sin(s*9+i);c.beginPath();c.moveTo(x-11,y-f);c.quadraticCurveTo(x-4,y-f*.2,x,y);c.quadraticCurveTo(x+4,y-f*.2,x+11,y-f);c.stroke()}}}
    c.drawImage(this.land,0,0);
    if(w.art==='nebel'){const g=c.createLinearGradient(0,BH*.2,0,BH);const f=nacht?'58,68,104':'233,239,243';g.addColorStop(0,`rgba(${f},.35)`);g.addColorStop(.4,`rgba(${f},.88)`);g.addColorStop(.75,`rgba(${f},.55)`);g.addColorStop(1,`rgba(${f},.2)`);c.fillStyle=g;c.fillRect(0,0,BW,BH)}
    const schraeg=cl(w.wind/60,.04,.6);
    if(w.art==='regen'||w.art==='gewitter'){c.strokeStyle=nacht?'rgba(190,205,240,.42)':'rgba(255,255,255,.62)';c.lineWidth=1.8;c.beginPath();const n=w.art==='gewitter'?150:105;for(let i=0;i<n;i++){const[a,b,v]=this.tropf[i],y=((b+s*v*1.35)%1)*(BH+60)-40,x=((a*1.4+y/BH*schraeg*-.6)%1.2)*BW;c.moveTo(x,y);c.lineTo(x-schraeg*22,y+26*v)}c.stroke()}
    if(w.art==='schnee'){c.fillStyle='rgba(255,255,255,.95)';c.beginPath();for(let i=0;i<120;i++){const[a,b,v]=this.tropf[i],y=((b+s*v*.085)%1)*(BH+20)-10,x=((a+Math.sin(s*.6*v+i)*.012+s*schraeg*.03)%1)*BW,r=2+v*2.4;c.moveTo(x+r,y);c.arc(x,y,r,0,7)}c.fill()}
    if(['regen','gewitter'].includes(w.art)){for(const q of this.scheibe){if(!ruhig&&q[3]>.72){q[1]+=q[2]*.35;if(q[1]>BH+10){q[1]=-10;q[0]=Math.random()*BW}}c.fillStyle='rgba(255,255,255,.34)';c.beginPath();c.ellipse(q[0],q[1],q[2]*.8,q[2],0,0,7);c.fill();c.fillStyle='rgba(255,255,255,.8)';c.beginPath();c.arc(q[0]-q[2]*.25,q[1]-q[2]*.35,q[2]*.22,0,7);c.fill()}}
    if(w.art==='gewitter'&&!ruhig){if(!this.blitz)this.blitz=t+zuf(6000,16000);const d=t-this.blitz;if(d>0){if(d<220){c.fillStyle=`rgba(255,255,255,${.3*(1-d/220)})`;c.fillRect(0,0,BW,BH)}else this.blitz=0}}
  }
  licht(){const a=this.g?.sonne.alt??20;return a<-4?'nacht':a<9&&this.w.wolken<75?'abend':this.w.wolken<50?'sonne':'weich'}
}
/* Wetterdaten: ausserhalb von Claude direkt von Open-Meteo */
const wmo=(k,b)=>k>=95?'gewitter':[71,73,75,77,85,86].includes(k)?'schnee':k>=51?'regen':k>=45&&k<=48?'nebel':b<15?'klar':b<50?'heiter':b<85?'wolkig':'bedeckt';
export async function openMeteo(lat,lon){
  const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(3)}&longitude=${lon.toFixed(3)}&current=temperature_2m,weather_code,cloud_cover,wind_speed_10m,snow_depth&timezone=auto`);if(!r.ok)throw new Error('Wetterdienst '+r.status);
  const c=(await r.json()).current;return{art:wmo(c.weather_code,c.cloud_cover),wolken:c.cloud_cover,wind:c.wind_speed_10m,temp:Math.round(c.temperature_2m),liegt:(c.snow_depth||0)>.01,zeit:Date.now()};
}
export async function ortSuchen(name){const r=await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1&language=de`);const q=(await r.json()).results?.[0];return q&&{name:q.name,lat:q.latitude,lon:q.longitude}}

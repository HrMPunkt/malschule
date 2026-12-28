/* Motiv: 3D-Modell aus Blender drehen, messen, Kontur zeichnen, schattieren, kolorieren */
import {hyp,cl,mix,mittel,TINTE,BLAU,ROT,neu,hex} from './basis.js';
import {MODELLE} from './daten.js';
import {Hand} from './hand.js';
let T=null,D3=null,lad=null;
const three=()=>lad??=Promise.all([new Promise((ok,nein)=>{const s=document.createElement('script');s.src='lib/three.min.js';s.onload=()=>ok(window.THREE);s.onerror=nein;document.head.append(s)}),fetch('modelle.json').then(r=>r.json())]).then(([t,m])=>{T=t;return m}).catch(e=>{lad=null;throw e});
class Buehne{ /* eine gemeinsame 3D-Buehne, rechnet nur bei Aenderung */
  constructor(daten){
    this.daten=daten;const r=this.r=new T.WebGLRenderer({antialias:true,alpha:true});r.setPixelRatio(Math.min(devicePixelRatio||1,2));r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
    this.s=new T.Scene;this.cam=new T.PerspectiveCamera(26,1,.1,80);this.amb=new T.HemisphereLight('#f4f7ff','#e8d8bf',.62);this.s.add(this.amb);
    const l=this.l=new T.DirectionalLight('#fff4e2',.72);l.castShadow=true;l.shadow.mapSize.set(1024,1024);l.shadow.bias=-.0012;l.shadow.normalBias=.012;Object.assign(l.shadow.camera,{left:-3,right:3,top:3,bottom:-3,near:1,far:20});this.s.add(l);
    const b=this.boden=new T.Mesh(new T.PlaneGeometry(40,40),new T.ShadowMaterial({opacity:.24}));b.rotation.x=-Math.PI/2;b.receiveShadow=true;this.s.add(b);this.g=null;this.ov=document.createElement('canvas');this.ov.className='hilfslinien';this.o=this.ov.getContext('2d');
  }
  lade(name){
    if(this.g){this.s.remove(this.g);this.g.traverse(m=>m.geometry?.dispose())}const g=this.g=new T.Group;this.teile=[];
    for(const[n,x,z,ry,sk=1]of MODELLE[name].t){const u=new T.Group;for(const t of this.daten[n]){const q=new T.BufferGeometry;q.setAttribute('position',new T.Float32BufferAttribute(t.p.map(v=>v/1000),3));q.setIndex(t.i);q.computeVertexNormals();const m=new T.Mesh(q,new T.MeshPhongMaterial({color:t.f,shininess:18,specular:'#222222',side:T.DoubleSide}));m.castShadow=m.receiveShadow=true;u.add(m);this.teile.push(m)}u.position.set(x,0,z);u.rotation.y=ry;u.scale.setScalar(sk);g.add(u)}
    this.s.add(g);const k=new T.Box3().setFromObject(g),c=k.getCenter(new T.Vector3);g.position.x-=c.x;g.position.z-=c.z;this.m=(k.max.y-k.min.y)/2;const z=k.getSize(new T.Vector3);this.qu=hyp(z.x,z.z)/2;
  }
  stelle(az,el,li,w,h,fov=26){ /* Kamera blickt immer waagrecht, der Bildausschnitt ist verschoben: Senkrechte bleiben senkrecht */
    const c=this.cam,a=w/h,f=Math.tan(fov*Math.PI/360),te=Math.tan(el),d=Math.max(this.qu/a,this.m+this.qu*te*.8)/f*1.1+this.qu*.75,n=.1,y=this.m+te*d;c.aspect=a;c.position.set(Math.sin(az)*d,y,Math.cos(az)*d);c.lookAt(0,y,0);c.updateMatrixWorld();
    c.projectionMatrix.makePerspective(-f*a*n,f*a*n,(f-te)*n,(-f-te)*n,n,90);c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    const b=az+li;this.l.position.set(Math.sin(b)*4.6,5.4,Math.cos(b)*4.6);
  }
  zeichne(w,h){this.r.setSize(w,h,false);this.r.render(this.s,this.cam)}
  lies(w,h){const t=new T.WebGLRenderTarget(w,h),p=new Uint8Array(w*h*4);this.r.setRenderTarget(t);this.r.clear();this.r.render(this.s,this.cam);this.r.readRenderTargetPixels(t,0,0,w,h,p);this.r.setRenderTarget(null);t.dispose();const o=new Uint8Array(w*h*4);for(let y=0;y<h;y++)o.set(p.subarray((h-1-y)*w*4,(h-y)*w*4),y*w*4);return o}
  karte(asp){ /* Kontur aus Koerpernummern und Flaechenrichtungen; Tonwerte des Modells */
    const h=260,w=Math.round(h*asp),al=this.teile.map(m=>m.material);this.boden.visible=false;
    const nm=new T.MeshNormalMaterial({side:T.DoubleSide});this.teile.forEach(m=>m.material=nm);const N=this.lies(w,h);
    this.teile.forEach((m,i)=>m.material=new T.MeshBasicMaterial({color:new T.Color((i*37%200+40)/255,(i*91%200+40)/255,(i*53%200+40)/255),side:T.DoubleSide}));const I=this.lies(w,h);
    const gr=new T.MeshPhongMaterial({color:'#ffffff',shininess:5,side:T.DoubleSide});this.teile.forEach(m=>m.material=gr);const L=this.lies(w,h);this.teile.forEach((m,i)=>m.material=al[i]);this.boden.visible=true;
    const p=[];let x0=1e9,y0=1e9,x1=-1,y1=-1;const inn=(x,y)=>I[(y*w+x)*4+3]>100;
    for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=(y*w+x)*4;if(inn(x,y)){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
      for(const j of[i+4,i+w*4]){const a=Math.abs(I[i+3]-I[j+3])>90,b=a?0:(I[i+3]>100?Math.abs(I[i]-I[j])+Math.abs(I[i+1]-I[j+1])+Math.abs(I[i+2]-I[j+2]):0),n=a||I[i+3]<100?0:Math.abs(N[i]-N[j])+Math.abs(N[i+1]-N[j+1])+Math.abs(N[i+2]-N[j+2]);if(a||b>12||n>86){p.push([x,y,a?1:0]);break}}}
    const bw=Math.max(1,x1-x0),bh=Math.max(1,y1-y0),ton=[];for(let y=y0;y<=y1;y+=5)for(let x=x0;x<=x1;x+=5)if(inn(x,y))ton.push([(x-x0)/bw,(y-y0)/bh,L[(y*w+x)*4]/255]);
    const aus=[];for(let y=y0+3;y<y1-2;y+=5)for(let x=x0+3;x<x1-2;x+=5){let f=true;for(let q=-3;q<4&&f;q+=3)for(let p=-3;p<4;p+=3)if(inn(x+p,y+q)){f=false;break}if(f)aus.push([(x-x0)/bw,(y-y0)/bh])}
    return{w,h,x0,y0,bw,bh,v:bw/bh,aus,p:p.map(q=>[(q[0]-x0)/bw,(q[1]-y0)/bh,q[2]]),ton};
  }
  hell(ka,h=560){const al=this.teile.map(m=>m.material),gr=new T.MeshPhongMaterial({color:'#ffffff',shininess:4,side:T.DoubleSide});this.teile.forEach(m=>m.material=gr);this.boden.visible=false;const w=Math.round(h*ka.w/ka.h),o=this.lies(w,h);this.teile.forEach((m,i)=>m.material=al[i]);this.boden.visible=true;const k=h/ka.h;return(u,v)=>{const X=Math.round((ka.x0+u*ka.bw)*k),Y=Math.round((ka.y0+v*ka.bh)*k);if(X<0||Y<0||X>=w||Y>=h)return null;const i=(Y*w+X)*4;return o[i+3]<200?null:o[i]/255}}
  bildpunkte(ka,h=420){const w=Math.round(h*ka.w/ka.h),o=this.lies(w,h),k=h/ka.h;return(u,v)=>{const X=Math.round((ka.x0+u*ka.bw)*k),Y=Math.round((ka.y0+v*ka.bh)*k);return X<0||Y<0||X>=w||Y>=h?null:o.subarray((Y*w+X)*4,(Y*w+X)*4+4)}}
  farben(ka){const f=this.bildpunkte(ka);return(u,v)=>{const q=f(u,v);return!q||q[3]<250?null:q}}
  schlag(ka){const f=this.bildpunkte(ka);return(u,v)=>{const q=f(u,v);return q&&q[3]>14&&q[3]<150?.9:null}}
  dreiToene(w,h,az,el,li){ /* vereinfachte Helligkeiten: Blick mit zusammengekniffenen Augen */
    const al=this.teile.map(m=>m.material),gr=new T.MeshPhongMaterial({color:'#ffffff',shininess:2,side:T.DoubleSide});this.teile.forEach(m=>m.material=gr);const b=300,a=Math.round(b*w/h),p=this.lies(a,b);this.teile.forEach((m,i)=>m.material=al[i]);
    const g=[];for(let i=0;i<a*b;i++)if(p[i*4+3]>200)g.push(p[i*4]);g.sort((x,y)=>x-y);const s1=g[Math.floor(g.length*.36)]||90,s2=g[Math.floor(g.length*.70)]||180,c=document.createElement('canvas');c.width=a;c.height=b;const x=c.getContext('2d'),d=x.createImageData(a,b);
    for(let i=0;i<a*b;i++){const v=p[i*4],al=p[i*4+3];let t,o=255;if(al<30)o=0;else if(al<250)t=150;else t=v<=s1?84:v<=s2?168:250;d.data[i*4]=t;d.data[i*4+1]=t;d.data[i*4+2]=t+4;d.data[i*4+3]=o}x.putImageData(d,0,0);return c;
  }
}
const ORT=(x,y)=>{const a=y<.36?'oben':y>.64?'unten':'',b=x<.36?'links':x>.64?'rechts':'';return a&&b?`${b} ${a}`:a||b||'in der Mitte'};
const cap=t=>t[0].toUpperCase()+t.slice(1);
/* gemeinsamer Aufbau: Modell in die linke Ansicht stellen */
export async function aufstellen(ui,st,name){
  const f=ui.slot('modell');f.replaceChildren(neu('p',{className:'laedt',text:'Das Modell wird aufgestellt …'}));
  try{const d=await three();D3??=new Buehne(d)}catch{f.replaceChildren(neu('p',{className:'laedt',text:T?'Dieser Browser kann keine 3D-Modelle anzeigen. Öffne die Malschule in Safari auf dem iPad.':'Das Modell konnte nicht geladen werden. Prüfe die Internetverbindung und öffne die Übung noch einmal.'}));return null}
  D3.lade(name);f.replaceChildren(D3.r.domElement,D3.ov);return f;
}
export const buehne=()=>D3;
export const blick=(f,az,el,li,fov)=>{const w=f.clientWidth,h=f.clientHeight;if(!w||!h)return null;D3.stelle(az,el,li,w,h,fov);D3.zeichne(w,h);const k=Math.min(devicePixelRatio||1,2);D3.ov.width=w*k;D3.ov.height=h*k;D3.o.setTransform(k,0,0,k,0,0);return[w,h]};
const TITEL={rahmen:'Rahmen',geruest:'Gerüst',kontur:'Kontur',luecken:'Zwischenräume',schatten:'Schatten',flaeche:'Oberfläche',farbe:'Farbe',akzent:'Farbakzent',stil:'Im Stil'},FREI=['flaeche','farbe','akzent','stil'],TON=['schatten','luecken'];
export function motiv(ui,blatt,name,schritte,u={},vg=null){ /* vg = vorgezeichneter Teil beim Ergaenzen */
  const M=MODELLE[name],tipp=u.tipp||{},stufe=u.s||1,ohne=stufe===3&&!schritte.includes('rahmen');
  const st={striche:[],ger:[],fest:null,name,i:0,az:M.az??.55,el:M.el??.34,li:M.li??.95,R:null,ka:null,erg:null,rm:'',drei:false,hilfe:false,versuch:0,get schritt(){return schritte[this.i]},
    merkbar:true,get rein(){return![...FREI,...TON].includes(this.schritt)},get farbe(){return FREI.includes(this.schritt)&&this.schritt!=='flaeche'?null:TINTE},get kontext(){const s=this.schritt;return s==='schatten'||s==='luecken'?'ton':s==='kontur'?'kontur':s==='geruest'?'geruest':'strich'},
    get tray(){const s=this.schritt;return s==='farbe'?'grund':s==='akzent'?'bunt':s==='stil'?{...u.stil}:'blei'},get darfFest(){return[...FREI,'schatten'].includes(this.schritt)},
    async start(){
      this.tafel();blatt.neu();const f=await aufstellen(ui,this,this.name);if(!f||blatt.st!==this)return;this.f=f;this.ro=new ResizeObserver(()=>this.zeichne());this.ro.observe(f);const e=D3.r.domElement;
      let g=null;e.ontouchstart=q=>q.preventDefault();e.onpointerdown=q=>{if(M.fest){this.tafel('Dieses Modell lässt sich nicht drehen, damit du Breite und Höhe direkt vergleichen kannst.');return}if(this.R&&!u.stil?.drehen){this.tafel('Während du zeichnest, bleibt der Blickwinkel gleich. Wenn du ihn ändern möchtest, tippe auf „Von vorn“.');return}g=[q.clientX,q.clientY];try{e.setPointerCapture(q.pointerId)}catch{}};e.onpointermove=q=>{if(!g)return;this.az-=(q.clientX-g[0])*.009;this.el=cl(this.el+(q.clientY-g[1])*.006,0,.62);g=[q.clientX,q.clientY];this.zeichne()};e.onpointerup=e.onpointercancel=()=>g=null;
      this.bereit=true;if(this.schritt!=='rahmen'&&!this.R)this.freierRahmen=true;this.zeichne();if(this.R)this.karteNeu();if(vg&&!this.fest)this.vorgeben();this.tafel();
    },
    vorgeben(){this.freierRahmen=false;this.beginnRahmen();const l=[vg.z(new Hand(blatt.W,blatt.H,{B:D3,ka:this.ka,R:this.R}))].flat(4),D=blatt.D,n=document.createElement('canvas');n.width=blatt.W*D;n.height=blatt.H*D;const x=n.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,n.width,n.height);x.setTransform(D,0,0,D,0,0);blatt.maleAlle(x,l);this.fest=n;this.zeichne();blatt.neu();
      /* bewertet wird spaeter nur, was noch fehlt */
      const{w,h,d}=blatt.tinte(),R=this.R;this.da=new Set;for(const[u,v]of this.ka.p){const X=(R[0]+u*R[2])/2|0,Y=(R[1]+v*R[3])/2|0;let j=0;for(let b=-2;b<3;b++)for(let a=-2;a<3;a++)if(d[(Y+b)*w+X+a]>.07)j=1;if(j)this.da.add((u*80|0)+','+(v*80|0))}},
    ende(){this.ro?.disconnect()},
    zeichne(){if(!this.bereit||!D3||!this.f?.clientWidth)return;const b_=blick(this.f,this.az,this.el,this.li,M.fov);if(!b_)return;const[w,h]=b_,c=D3.o,s0=this.schritt;
      if(this.drei){c.imageSmoothingEnabled=true;c.drawImage(D3.dreiToene(w,h),0,0,w,h)}
      if(s0==='rahmen'||!ohne&&this.R&&['geruest','kontur','luecken'].includes(s0)||this.hilfe&&this.R){const q=s0==='rahmen'||!this.ka?(this.ka=D3.karte(w/h)):this.ka,s=h/q.h,x=q.x0*s,y=q.y0*s,b=q.bw*s,a=q.bh*s;if(!ohne){c.strokeStyle=BLAU;c.lineWidth=1.6;c.globalAlpha=.75;c.strokeRect(x,y,b,a);c.setLineDash([5,5]);c.beginPath();c.moveTo(x+b/2,y);c.lineTo(x+b/2,y+a);c.moveTo(x,y+a/2);c.lineTo(x+b,y+a/2);c.stroke();c.setLineDash([]);c.globalAlpha=1}
        if(this.hilfe){c.fillStyle=ROT;for(const p of q.p)c.fillRect(x+p[0]*b-.8,y+p[1]*a-.8,1.8,1.8)}}},
    karteNeu(){this.ka=D3.karte(this.f.clientWidth/this.f.clientHeight)},
    darf(){return!!this.bereit&&!this.erg},
    beginnRahmen(){ /* Einheiten ohne Rahmenschritt: Blick festhalten, Rahmen in ruhiger Groesse */ this.karteNeu();const v=this.ka.v;let h=blatt.H*.62,b=h*v;const k=Math.min(1,blatt.W*.74/b);h*=k;b*=k;this.R=[(blatt.W-b)/2,(blatt.H-h)/2,b,h]},
    strich(s){this.striche.push(s);if(this.freierRahmen){this.freierRahmen=false;this.beginnRahmen();this.zeichne()}if(this.striche.length===1)this.tafel();blatt.neu()},
    umbruch(k,f){for(const s of this.ger)for(const p of s.p)[p[0],p[1]]=f(p[0],p[1]);if(this.erg)for(const p of this.erg.P)[p[0],p[1]]=f(p[0],p[1]);if(this.R){const[a,b]=f(this.R[0],this.R[1]);this.R=[a,b,this.R[2]*k,this.R[3]*k]}},
    zurueck(){this.striche.pop();this.erg=null;this.tafel();blatt.neu()},
    vonVorn(){this.striche=[];this.ger=[];this.fest=null;this.R=null;this.erg=null;this.rm='';this.hilfe=false;this.versuch=0;this.i=0;this.freierRahmen=schritte[0]!=='rahmen';if(vg)this.vorgeben();this.tafel();this.zeichne();blatt.neu()},
    kasten(){const a=this.striche.filter(s=>s.w==='stift').flatMap(s=>s.p);if(a.length<4)return null;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const p of a){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}return[x0,y0,x1-x0,y1-y0]},
    pruefeRahmen(){this.karteNeu();const B=this.kasten();if(!B)return;const[x0,y0,b,h]=B;if(b<40||h<40||h<blatt.H*.22&&b<blatt.W*.22){this.rm='Dein Rahmen ist sehr klein. Zeichne ihn so groß, dass er das Blatt gut füllt.';this.striche=[];this.tafel();blatt.neu();return}
      const v=this.ka.v,q=(b/h/v-1)*100,g=Math.abs(q);this.versuch++;
      if(stufe>1&&g>10&&this.versuch<3){this.rm=`Dein Rahmen ist ${g.toFixed(0)} % zu ${q>0?'breit':'schmal'}. Miss noch einmal, wie oft die ${v<1?'Breite in die Höhe':'Höhe in die Breite'} passt, und zeichne ihn dann neu.`;this.striche=[];this.tafel();blatt.neu();return}
      this.rm=g<=6?'Das Verhältnis stimmt. ':`Dein Rahmen war ${g.toFixed(0)} % zu ${q>0?'breit':'schmal'}. Die App hat ihn angepasst. `;
      let nh=Math.sqrt(b*h/v),nb=nh*v;const k=Math.min(1.6,Math.max(1,blatt.H*.4/nh),blatt.W*.92/nb,blatt.H*.92/nh);nh*=Math.min(k,blatt.W*.92/nb,blatt.H*.92/nh);nb=nh*v;this.R=[cl(x0+b/2-nb/2,8,blatt.W-nb-8),cl(y0+h/2-nh/2,8,blatt.H-nh-8),nb,nh];this.striche=[];this.vor();},
    vor(){const alt=this.schritt;if(alt==='geruest'){this.ger=this.striche;this.striche=[]}this.i++;this.erg=null;this.hilfe=false;this.drei=false;if(alt!=='rahmen')this.rm='';this.tafel();this.zeichne();blatt.neu();ui.merke?.()},
    pruefeGeruest(){const d=mittel(this.striche.map(s=>mittel(s.p.map(p=>p[2])))),B=this.kasten();let t=d>.45?'Dein Gerüst ist recht kräftig. Nimm den Bleistift H und drücke kaum auf, damit die Linien später nicht stören. ':'Dein Gerüst ist zart genug und stört später nicht. ';
      if(ohne&&B){this.karteNeu();const q=(B[2]/B[3]/this.ka.v-1)*100;t+=Math.abs(q)<9?'Breite und Höhe stimmen.':`Es ist etwa ${Math.abs(q).toFixed(0)} % zu ${q>0?'breit':'schmal'}. Jetzt lässt sich das noch leicht ändern.`}this.rm=t;this.tafel()},
    pruefeKontur(){
      let vor='';if(ohne){const B=this.kasten();if(!B||B[2]<30||B[3]<30){this.rm='Zeichne bitte zuerst die ganze Kontur.';this.tafel();return}this.karteNeu();const v=this.ka.v,q=(B[2]/B[3]/v-1)*100,nh=Math.sqrt(B[2]*B[3]/v),nb=nh*v;this.R=[B[0]+B[2]/2-nb/2,B[1]+B[3]/2-nh/2,nb,nh];vor=Math.abs(q)<=7?'Das Verhältnis von Breite und Höhe stimmt. ':`Deine Zeichnung ist ${Math.abs(q).toFixed(0)} % zu ${q>0?'breit':'schmal'}. `}
      const{w,h,d}=blatt.tinte(),R=this.R,q=2,mx=new Int32Array(w*h).fill(-1),di=new Float32Array(w*h).fill(1e9);
      for(let i=0;i<w*h;i++)if(d[i]>.07){mx[i]=i;di[i]=0}
      const nim=(x,y,X,Y)=>{if(X<0||Y<0||X>=w||Y>=h)return;const j=mx[Y*w+X];if(j<0)return;const a=hyp(x-j%w,y-(j/w|0)),i=y*w+x;if(a<di[i]){di[i]=a;mx[i]=j}};
      for(let y=0;y<h;y++){for(let x=0;x<w;x++){nim(x,y,x-1,y);nim(x,y,x,y-1);nim(x,y,x-1,y-1);nim(x,y,x+1,y-1)}for(let x=w-1;x>=0;x--)nim(x,y,x+1,y)}
      for(let y=h-1;y>=0;y--){for(let x=w-1;x>=0;x--){nim(x,y,x+1,y);nim(x,y,x,y+1);nim(x,y,x+1,y+1);nim(x,y,x-1,y+1)}for(let x=0;x<w;x++)nim(x,y,x-1,y)}
      const dg=hyp(R[2],R[3])/q,tol=[.028,.024,.02][stufe-1],zel={},P=[],KP=vg?.pr?this.ka.p.filter(p=>vg.pr(p[0],p[1])):this.da?this.ka.p.filter(p=>!this.da.has((p[0]*80|0)+','+(p[1]*80|0))):this.ka.p;for(const[a_,v,a]of KP){const x=cl(Math.round((R[0]+a_*R[2])/q),0,w-1),y=cl(Math.round((R[1]+v*R[3])/q),0,h-1),i=y*w+x,ab=di[i]/dg,o=mx[i];P.push([x*q,y*q,ab<tol?0:ab<.085?1:2]);const k=(a_*3|0)+','+(v*3|0),z=zel[k]??={n:0,s:0,f:0,x:0,y:0,r:0};z.n++;z.x+=a_;z.y+=v;if(ab>=.085)z.f++;else if(ab>=tol){z.s++;z.r+=hyp(o%w*q-R[0]-R[2]/2,(o/w|0)*q-R[1]-R[3]/2)-hyp(x*q-R[0]-R[2]/2,y*q-R[1]-R[3]/2)}}
      const gut=P.filter(p=>!p[2]).length/P.length,fehl=P.filter(p=>p[2]===2).length/P.length,Z=Object.values(zel).filter(z=>z.n>P.length*.03);
      const f=[...Z].sort((a,b)=>b.f-a.f)[0],s=[...Z].sort((a,b)=>b.s-a.s)[0];this.erg={P,gut};
      /* Gegenprobe: Striche abseits der Kontur und Gesamtgroesse */
      const nah=new Uint8Array(w*h),g=Math.max(2,Math.round(dg*.055));for(const p of this.ka.p){const X=(R[0]+p[0]*R[2])/q|0,Y=(R[1]+p[1]*R[3])/q|0;for(let b=Math.max(0,Y-g);b<=Math.min(h-1,Y+g);b+=1)nah.fill(1,b*w+Math.max(0,X-g),b*w+Math.min(w-1,X+g)+1)}
      let alle=0,fremd=0,bx=[1e9,1e9,-1,-1];for(let i=0;i<w*h;i++)if(d[i]>.07){alle++;if(!nah[i])fremd++;const x=i%w*q,y=(i/w|0)*q;if(x<bx[0])bx[0]=x;if(x>bx[2])bx[2]=x;if(y<bx[1])bx[1]=y;if(y>bx[3])bx[3]=y}
      const kw=(bx[2]-bx[0])/R[2],kh=(bx[3]-bx[1])/R[3],pr=vor+Math.round(gut*100)+(vg?' % der ergänzten Kontur stimmen. ':' % der Kontur stimmen. ');
      const soll=this.ka.p.length*R[3]/q/this.ka.bh;
      if(alle&&(fremd/alle>.38||alle>soll*8))this.rm=vor+'Viele Striche liegen abseits der Kontur. Radiere alles weg, was du nicht brauchst, und prüfe die Form dann noch einmal.';
      else if(fehl>.45)this.rm=vor+(vg?'Es fehlt noch ein großer Teil. Ergänze die Kontur erst ganz und prüfe sie dann noch einmal.':'Ein großer Teil der Kontur fehlt noch. Zeichne sie erst fertig und prüfe sie dann noch einmal.');
      else if(!ohne&&!vg&&kw<.94&&kh<.94)this.rm='Deine Zeichnung ist insgesamt etwas zu klein. Sie soll den Rahmen oben, unten und an beiden Seiten berühren.';
      else if(!ohne&&kw>1.08&&kh>1.08)this.rm='Deine Zeichnung ragt über den Rahmen hinaus. Prüfe zuerst, wo sie ihn berühren soll.';
      else if(f&&fehl>.08&&f.f>f.n*.3)this.rm=pr+`${cap(ORT(f.x/f.n,f.y/f.n))} fehlt noch eine Linie oder sie liegt weit daneben.`;
      else if(s&&s.s>s.n*.3)this.rm=pr+(gut>.86?'Das ist sehr genau. Nur '+ORT(s.x/s.n,s.y/s.n):cap(ORT(s.x/s.n,s.y/s.n)))+` liegt deine Linie etwas zu weit ${s.r>0?'außen':'innen'}.`;
      else this.rm=pr+'Das ist sehr genau beobachtet.';
      this.tafel();blatt.neu()},
    stelle(l,T){const{w,h,d}=T,R=this.R;return mittel(l.map(([u,v])=>{const x=(R[0]+u*R[2])/2|0,y=(R[1]+v*R[3])/2|0;let s=0;for(let j=-2;j<3;j++)for(let k=-2;k<3;k++)s+=d[cl(y+j,0,h-1)*w+cl(x+k,0,w-1)];return s/25}))},
    pruefeSchatten(){const T=blatt.tinte(),t=[...this.ka.ton].filter(p=>p[0]>.04&&p[0]<.96&&p[1]>.04&&p[1]<.96).sort((a,b)=>a[2]-b[2]),n=t.length/3|0,du=this.stelle(t.slice(0,n),T),mi=this.stelle(t.slice(n,2*n),T),he=this.stelle(t.slice(-n),T);
      this.rm=du<.10?'Die Schattenseite ist noch sehr hell. Halte den Stift flach und zeichne mehrere Lagen übereinander.':du-he<.09?'Licht- und Schattenseite sind fast gleich. Lass die Lichtseite frei und verstärke die Schattenseite.':du-mi<.02?'Die hellste und die dunkelste Stelle stimmen. Der mittlere Tonwert ist aber noch genauso dunkel wie der Schatten. Lass ihn etwas heller.':'Der helle, der mittlere und der dunkle Tonwert unterscheiden sich deutlich. Dadurch wirkt der Körper räumlich.';this.geprueft=true;this.tafel()},
    pruefeLuecken(){const T=blatt.tinte(),F=l=>vg?.pr?l.filter(p=>vg.pr(p[0],p[1])):l,a=this.stelle(F(this.ka.aus),T),i=this.stelle(F(this.ka.ton),T);this.rm=a<.09?'Du hast noch zu wenig gefüllt. Man erkennt den Stuhl erst, wenn alle Zwischenräume grau sind.':i>a*.72?'Zwischenräume und Stuhl sind fast gleich dunkel. Radiere die Teile des Stuhls frei und verstärke die Zwischenräume.':'Man erkennt den Stuhl, obwohl du nur den Negativraum gezeichnet hast.';this.geprueft=true;this.tafel()},
    fertig(){ui.weiter(()=>ui.ablegen(M.n))[1]()},
    tafel(h){
      const s=this.schritt,zu=[],K=[],letzter=this.i===schritte.length-1,da=this.striche.length||!vg&&this.fest,weiter=(haupt=1)=>letzter?vg?[ui.weiter()[0],ui.weiter()[1],haupt]:['Fertig',()=>this.fertig(),haupt]:['Weiter: '+TITEL[schritte[this.i+1]],()=>this.vor(),haupt];
      const regler=neu('label',{className:'regler',title:'Licht'},neu('span'),neu('input',{id:'licht',ariaLabel:'Richtung des Lichts',type:'range',min:-3.1,max:3.1,step:.05,value:this.li,oninput:e=>{this.li=+e.target.value;this.zeichne()},onchange:()=>{if(this.R&&s==='schatten')this.karteNeu()}}));regler.firstChild.innerHTML='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.500v2.500M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300 7 7M17 17l1.700 1.700M18.700 5.300 17 7M7 17l-1.700 1.700"/></svg>';const knopf=(t,an,f)=>neu('button',{text:t,ariaPressed:String(an),onclick:f}),kneif=()=>knopf('3 Tonwerte',this.drei,()=>{this.drei=!this.drei;this.zeichne();this.tafel()});
      const mehr=/zusammen/.test(M.a),dreh=M.fest?'':'Dreh das Modell, bis dir der Blickwinkel gefällt. ',undo=()=>{if(this.striche.length&&(!ohne||!['kontur','schatten'].includes(s)))K.push(['Rückgängig',()=>this.zurueck()])};let text;
      if(s==='rahmen'){text=(this.striche.length?'':dreh)+`Zeichne ein Rechteck auf das Blatt, in das ${M.a} genau hineinpass${mehr?'en':'t'}. Wie groß du es zeichnest, ist egal, solange das Verhältnis stimmt.`;zu.push(regler);if(this.striche.length)K.push(['Rahmen prüfen',()=>this.pruefeRahmen(),1]);undo()}
      if(s==='geruest'){text=(this.R?'':dreh)+`Zeichne ${M.a.replace(/^der /,'den ')} zart aus einfachen Grundformen. Einzelheiten lässt du noch weg.`;if(!this.R)zu.push(regler);if(this.striche.length)K.push(weiter(),['Gerüst prüfen',()=>this.pruefeGeruest()]);undo()}
      if(s==='kontur'){text=this.erg?'Wo du Blau siehst, stimmt deine Linie. Bei Rot weicht sie ab, und bei roten Punkten fehlt sie noch.':this.ger.length?'Zeichne jetzt die endgültige Kontur mit kräftigeren Linien über das Gerüst.':ohne?(this.R?'':dreh)+'Zeichne die Kontur frei auf das Blatt. Einen Rahmen und „Rückgängig“ gibt es hier nicht.':this.R?`Zeichne die Kontur in den Rahmen. Vergleiche dabei, an welchen Stellen sie das Kreuz${stufe>1?' am Modell':''} schneidet.`:dreh+'Zeichne dann die Kontur.';if(!this.R)zu.push(regler);
        if(this.erg)K.push(weiter(),['Verbessern',()=>{this.erg=null;this.rm='';this.tafel();blatt.neu()}]);
        else{if(this.striche.length)K.push(['Kontur prüfen',()=>this.pruefeKontur(),1]);if(this.R&&!ohne)K.push([this.hilfe?'Hilfe aus':'Kontur am Modell zeigen',()=>{this.hilfe=!this.hilfe;this.zeichne();this.tafel()}]);undo()}}
      if(s==='luecken'){text='Fülle die Flächen zwischen den Teilen des Stuhls und die Flächen bis zum Rahmen. Den Stuhl selbst lässt du weiß.';if(this.striche.length)K.push(['Zwischenräume prüfen',()=>this.pruefeLuecken(),!this.geprueft],weiter(this.geprueft));undo()}
      if(s==='schatten'){text='Schraffiere mit flach gehaltenem Stift zuerst den Eigenschatten auf dem Motiv und danach den Schlagschatten auf der Unterlage.';zu.push(regler,kneif());if(da)K.push(['Schatten prüfen',()=>this.pruefeSchatten(),!this.geprueft],weiter(this.geprueft));undo()}
      if(s==='flaeche'){text='Deute die Oberfläche mit der passenden Strichart an. Dafür genügen der Schatten und die Ränder, denn die Lichtseite bleibt leer.';zu.push(kneif());if(da)K.push(weiter());undo()}
      if(s==='farbe'){text='Male in dünnen Schichten. Mit „Pinsel“ bekommst du klare Ränder und mit „Nasser Pinsel“ weiche Übergänge.';zu.push(kneif());if(da)K.push(weiter());undo()}
      if(s==='akzent'){text='Wenn du möchtest, setzt du jetzt noch einen Farbakzent. Eine kleine farbige Fläche fällt sofort auf.';K.push(weiter());undo()}
      if(s==='stil'){text=u.idee||'';if(da)K.push(weiter());undo()}
      if(this.R&&!letzter||this.R&&s==='kontur')K.push(['Von vorn',()=>this.vonVorn()]);
      const nr=schritte.length>1?` (${this.i+1}/${schritte.length})`:'';
      if(vg&&!this.erg)text=vg.x;/* nach der Auswertung zaehlt nur noch das Ergebnis */if(this.rm&&['geruest','luecken','schatten'].includes(s))text='';ui.zeige({titel:vg?'Ergänze die Zeichnung':(s==='stil'?u.t:TITEL[s])+nr,text,marke:h||this.rm?'':'Tipp',rueck:h||this.rm||vg?.tipp||tipp[s]||'',modell:zu,knoepfe:[...K,!da&&ui.springen()]});
    },
    immer(c){if(!this.ger.length)return;c.save();c.globalAlpha=.55;for(const s of this.ger)blatt.male(c,s);c.restore()},
    unter(c){const R=this.R;if(!R||ohne||!['geruest','kontur','luecken'].includes(this.schritt))return;c.save();c.strokeStyle='#8fb0ee';c.lineWidth=1.4;c.strokeRect(...R);if(stufe===1){c.setLineDash([5,6]);c.beginPath();c.moveTo(R[0]+R[2]/2,R[1]);c.lineTo(R[0]+R[2]/2,R[1]+R[3]);c.moveTo(R[0],R[1]+R[3]/2);c.lineTo(R[0]+R[2],R[1]+R[3]/2);c.stroke()}c.restore()},
    ueber(c){if(!this.erg)return;c.save();for(const[x,y,a]of this.erg.P){if(a===2&&((x+y)/6|0)%2)continue;c.fillStyle=a?ROT:BLAU;c.globalAlpha=a?.85:.55;c.fillRect(x-1.2,y-1.2,a?3:2.2,a?3:2.2)}c.restore()}
  };return st;
}

/* Blindzeichnung: Blick nur auf den Gegenstand, das Blatt bleibt waehrenddessen leer */
export function blind(ui,blatt,name='tasse'){
  const M=MODELLE[name];return{striche:[],auf:false,kontext:'frei',werk:'stift',farbe:TINTE,
    async start(){this.striche=[];this.auf=false;blatt.cv.style.opacity=0;this.tafel();blatt.neu();const f=await aufstellen(ui,this,name);if(!f||blatt.st!==this)return;this.f=f;this.ro?.disconnect();this.ro=new ResizeObserver(()=>blick(f,M.az??.55,M.el??.3,.95,M.fov));this.ro.observe(f);blick(f,M.az??.55,M.el??.3,.95,M.fov);this.bereit=true},
    ende(){this.ro?.disconnect();blatt.cv.style.opacity=1},darf(){return!!this.bereit&&!this.auf},strich(s){this.striche.push(s);this.tafel();blatt.neu()},
    tafel(){const da=this.striche.length;ui.zeige({titel:'Blind zeichnen',text:this.auf?'Es ist normal, dass die Zeichnung verzerrt aussieht. Du hast geübt, genau hinzusehen und Auge und Hand gleich schnell zu bewegen.':'Schau nur auf den Gegenstand. Folge seiner Kontur langsam mit den Augen und zeichne gleichzeitig mit. Du siehst deine Zeichnung erst, wenn du sie aufdeckst.',marke:'Tipp',rueck:this.auf?'Such die Stelle, die am besten gelungen ist. Dort hast du besonders genau hingesehen.':'Nimm dir dafür mindestens eine Minute Zeit.',knoepfe:[da&&!this.auf&&['Aufdecken',()=>{this.auf=true;blatt.cv.style.opacity=1;this.tafel()},1],this.auf&&ui.weiter(),this.auf&&['Ins Skizzenbuch',b=>ui.ablegen('Blindzeichnung',b)],this.auf&&['Noch einmal',()=>this.start()],!da&&ui.springen()]})}};
}

/* Schnellskizzen mit Uhr: Gesamtform zuerst, danach Vergleich der Verhaeltnisse */
export function schnell(ui,blatt,namen){
  const Z=namen.some(n=>['puppe','laeufer','sitzer'].includes(n))?[60,45,30,30,20]:[90,60,60,45,30];
  return{striche:[],i:0,rest:Z[0],lauft:false,aus:false,kontext:'kontur',farbe:TINTE,tray:'blei',merkbar:false,rm:'',ab:[],
    async start(){this.striche=[];this.aus=false;this.lauft=false;this.rest=Z[Math.min(this.i,Z.length-1)];this.dauer=this.rest;this.tafel();blatt.neu();const M=MODELLE[namen[this.i]],f=await aufstellen(ui,this,namen[this.i]);if(!f||blatt.st!==this)return;this.f=f;this.az=(M.az??.55)+(M.halt||M.fest?0:(this.i%2?-.5:.35));this.el=M.el??.25;this.ro?.disconnect();this.ro=new ResizeObserver(()=>blick(f,this.az,this.el,.95,M.fov));this.ro.observe(f);blick(f,this.az,this.el,.95,M.fov);this.v=D3.karte(f.clientWidth/f.clientHeight).v;this.bereit=true},
    ende(){this.ro?.disconnect();clearInterval(this.uhr)},darf(){return!!this.bereit&&!this.aus},
    strich(s){this.striche.push(s);if(!this.lauft){this.lauft=true;const t0=Date.now();clearInterval(this.uhr);this.uhr=setInterval(()=>{if(blatt.st!==this)return clearInterval(this.uhr);this.rest=Math.max(0,this.dauer-(Date.now()-t0)/1000);const b=document.getElementById('uhr');if(b)b.style.width=this.rest/this.dauer*100+'%';if(!this.rest&&!blatt.akt)this.schluss()},250);this.tafel()}blatt.neu()},
    schluss(){clearInterval(this.uhr);this.aus=true;this.lauft=false;const a=this.striche.flatMap(s=>s.p),x=a.map(p=>p[0]),y=a.map(p=>p[1]),b=Math.max(...x)-Math.min(...x),h=Math.max(...y)-Math.min(...y),q=(b/Math.max(1,h)/this.v-1)*100;this.ab.push(Math.abs(q));this.rm=(Math.abs(q)<12?'Die Gesamtform stimmt.':`Die Skizze ist ${Math.abs(q).toFixed(0)} % zu ${q>0?'breit':'schmal'}.`)+(Math.max(b/blatt.W,h/blatt.H)<.35?' Zeichne sie beim nächsten Mal größer.':'');this.tafel();blatt.neu()},
    tafel(){const l=this.i===namen.length-1,M=MODELLE[namen[this.i]],fig=['puppe','laeufer','sitzer'].includes(namen[this.i]),bal=neu('div',{className:'uhr'},neu('i',{id:'uhr'}));if(this.aus)bal.firstChild.style.width='0%';else bal.firstChild.style.width=this.rest/this.dauer*100+'%';
      ui.zeige({titel:`${M.n} (${this.i+1}/${namen.length})`,text:this.aus?'Vergleiche deine Skizze kurz mit dem Vorbild.':`Du hast ${this.dauer} Sekunden Zeit, sobald du den ersten Strich zeichnest. ${fig?'Beginne mit einer Linie vom Kopf bis zum Fuß und ergänze danach Brustkorb und Becken.':'Beginne mit der Gesamtform und lass die Einzelheiten weg.'}`,rueck:this.aus?this.rm:'',zusatz:[bal],zuerst:true,knoepfe:[this.aus&&(l?ui.weiter():['Nächste Skizze',()=>{this.i++;this.start()},1]),this.aus&&['Ins Skizzenbuch',b=>ui.ablegen('Skizze: '+M.n,b)],this.aus&&['Noch einmal',()=>this.start()],this.lauft&&['Fertig',()=>this.schluss()],!this.aus&&!this.lauft&&ui.springen()]})}};
}

/* Malen nach dem Fensterblick: kein Vergleich, nur Etappen des Vorgehens */
const AUSBLICK={
 himmel:{n:'Himmel',tray:{w:['pinsel','nass','lappen'],f:[7,6],kraft:1},s:[['Himmel malen','Schau aus dem Fenster und vergleiche, wo der Himmel am hellsten und wo er am kräftigsten ist. Male ihn danach nur mit Blau.','Beginne oben mit breiten Pinselzügen und nimm nach unten immer weniger Farbe.'],['Wolken und Licht','Wolken entstehen, wenn du das Papier an diesen Stellen weiß lässt. Mit „Nasser Pinsel“ bekommen sie weiche Ränder.','Hör lieber früh auf, denn mit jeder weiteren Schicht wird der Himmel trüber.']]},
 stadt:{n:'Blick aus dem Atelier',tray:'aqua',s:[['Aufteilen','Zeichne mit dem Bleistift H zuerst die Horizontlinie und danach Hügel, Dächer und Turm. Übernimm dafür die Aufteilung deiner besten Miniatur.','Verwende den Turm als Maßstab und vergleiche alles andere mit seiner Höhe.'],['Himmel','Beginne mit dem Himmel, weil sich die Helligkeit aller anderen Flächen nach ihm richtet.','Arbeite von oben nach unten und lass die Wolken weiß.'],['Große Flächen','Male Hügel, Dächer und Wände als einfache Farbflächen. Einzelheiten lässt du noch weg.','Nimm für alles, was weit entfernt ist, zartere Farben als für den Vordergrund.'],['Dunkle Stellen','Male zum Schluss die Schatten, die Fenster und die Balken.','Kneif die Augen zusammen und male nur das, was dir dann noch auffällt.']]},
 land:{n:'Landschaft',tray:'aqua',s:[['Himmel und Ferne','Male den Himmel mit „Nasser Pinsel“ und darunter die fernen Hügel in blassem Blau.','Flächen mit weichen Rändern wirken weiter entfernt.'],['Mittelgrund','Male Hügel und Dächer mit „Pinsel“, etwas kräftiger und in wärmeren Farben.','Lass zwischen den Flächen schmale weiße Streifen stehen, damit die Farben nicht ineinanderlaufen.'],['Vordergrund','Setze vorn kräftige Farben. Nimm für Gras und Rinde „Trockenpinsel“.','Male Einzelheiten nur im Vordergrund.'],['Licht','Helle mit „Auswischen“ ein oder zwei Stellen auf, auf die das Licht fällt.','Beschränke dich auf wenige helle Stellen, damit sie auffallen.']]},
 impression:{n:'Impression',tray:null,s:[['Farbflecken','Schau aus dem Fenster und male nur Farbflecken. Setze dafür kurze Pinselstriche nebeneinander und verzichte auf Konturen.','Impressionisten malten Schatten in Blau, Grün oder Violett und fast nie in Schwarz.'],['Licht','Setze zum Schluss die hellsten und wärmsten Farbflecken.','Betrachte das Bild aus zwei Metern Abstand. Dann sollten sich die Flecken zu einem Motiv verbinden.']]}
};
export function ausblick(ui,blatt,art,u={}){
  const A=AUSBLICK[art],S=A.s;
  return{striche:[],i:0,tray:A.tray||{...u.stil,kraft:1},kontext:'frei',darfFest:true,merkbar:true,start(){ui.slot('fenster',true);this.tafel();blatt.neu()},darf(){return true},strich(s){this.striche.push(s);if(this.striche.length===1)this.tafel();blatt.neu()},
    tafel(){const s=S[this.i],l=this.i===S.length-1,da=this.striche.length||this.fest;ui.zeige({titel:`${s[0]} (${this.i+1}/${S.length})`,text:s[1],marke:'Tipp',rueck:s[2],knoepfe:[l?da&&ui.weiter(()=>ui.ablegen(A.n),'Fertig'):[`Weiter: ${S[this.i+1][0]}`,()=>{this.i++;this.tafel()},1],this.i&&['Zurück: '+S[this.i-1][0],()=>{this.i--;this.tafel()}],this.striche.length&&['Rückgängig',()=>{this.striche.pop();this.tafel();blatt.neu()}],l&&!da&&ui.springen()]})}};
}

/* Zeichnende Hand: erzeugt Striche fuer Loesungsbeispiele und fuer vorgezeichnete Teile */
import {hyp,cl,zuf,TINTE} from './basis.js';
const N=256;let grp=1e6;
/* Punktfolge -> fertiger Strich mit Druckverlauf; alt = Winkel des Stifts zum Blatt in Grad */
export function strich(pts,{w='stift',h=1,d=.32,alt=58,c=TINTE,k=.55,rand=true,g}={}){
  const q=[pts[0]];for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],m=Math.max(1,Math.ceil(hyp(b[0]-a[0],b[1]-a[1])/6));for(let j=1;j<=m;j++){const t=j/m;q.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]===undefined?undefined:a[2]+(b[2]-a[2])*t])}}
  const n=q.length-1||1,f=w==='stift'?cl((.74-alt*Math.PI/180)/.32,0,1):0;
  const p=q.map((z,i)=>{const t=i/n;return[z[0],z[1],cl((z[2]??(typeof d==='function'?d(t):d))*(rand?Math.min(1,.55+t*4,.45+(1-t)*4):1),.02,1),f]});
  return{w,c,k,...(w==='stift'&&c===TINTE?{h}:{}),v:[Math.random()*N|0,Math.random()*N|0],p,zu:1,...(f>.08?{fl:1}:{}),...(g?{g}:{})};
}
export const laenge=s=>{let l=0;for(let i=1;i<s.p.length;i++)l+=hyp(s.p[i][0]-s.p[i-1][0],s.p[i][1]-s.p[i-1][1]);return l};
/* Konturpunkte der Karte zu Zuegen verketten */
function ketten(pt){
  const frei=new Set(pt.keys()),g=new Map,K=(x,y)=>(x>>1)+','+(y>>1);pt.forEach((p,i)=>{const k=K(p[0]|0,p[1]|0);(g.get(k)||g.set(k,[]).get(k)).push(i)});
  const nb=(p,dir)=>{let b=-1,m=1e9;for(let a=-2;a<3;a++)for(let c=-2;c<3;c++)for(const i of g.get(((p[0]|0)>>1)+a+','+(((p[1]|0)>>1)+c))||[]){if(!frei.has(i))continue;const q=pt[i],dx=q[0]-p[0],dy=q[1]-p[1],l=hyp(dx,dy);if(l>3.4)continue;const s=l-(dir?1.6*(dx*dir[0]+dy*dir[1])/(l||1):0);if(s<m){m=s;b=i}}return b};
  const o=[];while(frei.size){const s=frei.values().next().value;frei.delete(s);const lauf=v=>{const l=[];let p=pt[v],d=null;for(;;){const i=nb(p,d);if(i<0)break;frei.delete(i);const q=pt[i],n=[q[0]-p[0],q[1]-p[1]],L=hyp(...n)||1;d=d?[d[0]*.7+n[0]/L*.3,d[1]*.7+n[1]/L*.3]:[n[0]/L,n[1]/L];l.push(q);p=q}return l};const a=lauf(s),b=lauf(s),k=[...b.reverse(),pt[s],...a];if(k.length>7)o.push(k)}
  return o;
}
const glatt=(k,r)=>k.map((_,i)=>{let x=0,y=0,n=0;for(let j=-r;j<=r;j++){const q=k[Math.min(k.length-1,Math.max(0,i+j))];x+=q[0];y+=q[1];n++}return[x/n,y/n]});
/* an Ecken teilen, damit gerade Kanten einzelne Striche werden */
function ecken(k,grad=42,w=7){
  if(k.length<w*2+4)return[k];const r=i=>{const a=k[Math.max(0,i-w)],b=k[i],c=k[Math.min(k.length-1,i+w)],u=[b[0]-a[0],b[1]-a[1]],v=[c[0]-b[0],c[1]-b[1]];return Math.acos(cl((u[0]*v[0]+u[1]*v[1])/(hyp(...u)*hyp(...v)||1),-1,1))*180/Math.PI};
  const s=[];for(let i=w;i<k.length-w;i++){const a=r(i);if(a>grad){let m=i;for(let j=i;j<Math.min(k.length-w,i+w);j++)if(r(j)>r(m))m=j;s.push(m);i=m+w}}
  const o=[];let a=0;for(const m of[...s,k.length-1]){if(m-a>4)o.push(k.slice(a,m+1));a=m}return o;
}
export class Hand{
  constructor(W,H,{B,ka,R}={}){this.W=W;this.H=H;this.B=B;this.ka=ka;this.R=R;this.pfade=[null]}
  /* Schablone aus Vielecken: Farbe bleibt innerhalb; Rueckgabe = Nummer fuer strich.clip */
  schablone(l,R=this.R){this.pfade.push([l,R===this.R]);return this.pfade.length-1}
  pfad(i){const[l,am]=this.pfade[i],R=am?this.R:this.blatt(),p=new Path2D;for(const q of l){q.forEach(([u,v],j)=>p[j?'lineTo':'moveTo'](R[0]+u*R[2],R[1]+v*R[3]));p.closePath()}return p}
  /* Umriss einer Maske als geglaettete Vielecke; Loecher laufen andersherum */
  umriss(M,n=170){
    const m=Math.round(n*Math.min(2,this.R[3]/this.R[2])),F=(i,j)=>i>=0&&j>=0&&i<n&&j<m&&f[j*n+i],f=new Uint8Array(n*m);for(let j=0;j<m;j++)for(let i=0;i<n;i++)f[j*n+i]=M((i+.5)/n,(j+.5)/m)?1:0;
    const e=new Map,K=(a,b)=>a*4096+b,add=(a,b,c,d)=>e.set(K(a,b),[c,d]);for(let j=0;j<m;j++)for(let i=0;i<n;i++)if(F(i,j)){F(i,j-1)||add(i,j,i+1,j);F(i+1,j)||add(i+1,j,i+1,j+1);F(i,j+1)||add(i+1,j+1,i,j+1);F(i-1,j)||add(i,j+1,i,j)}
    const o=[];while(e.size){let k=e.keys().next().value,l=[];for(;;){const z=e.get(k);if(!z)break;e.delete(k);l.push(z);k=K(...z)}if(l.length<14)continue;for(let g=0;g<4;g++)l=l.map((p,i)=>{const a=l.at(i-1),b=l[(i+1)%l.length];return[(a[0]+p[0]+b[0])/3,(a[1]+p[1]+b[1])/3]});o.push(l.map(p=>[p[0]/n,p[1]/m]))}return o;
  }
  X(u,v){const R=this.R;return[R[0]+u*R[2],R[1]+v*R[3]]}            /* Koordinaten im Rahmen des Motivs */
  Q(u,v){return[u*this.W,v*this.H]}                                  /* Koordinaten auf dem Blatt */
  zitter(p,z=.8){const s=zuf(0,9);return p.map((q,i)=>[q[0]+Math.sin(i*.21+s)*z,q[1]+Math.cos(i*.17+s)*z,...q.slice(2)])}
  linie(a,b,o={}){const n=Math.max(4,hyp(b[0]-a[0],b[1]-a[1])/9|0);return strich(this.zitter(Array.from({length:n+1},(_,i)=>[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n]),o.z??.7),o)}
  l(a,b,o){return this.linie(this.X(...a),this.X(...b),o)}
  /* weiche Kurve durch Punkte im Rahmen */
  b(p,o={}){const q=(o.blatt?p.map(z=>this.Q(...z)):p.map(z=>this.X(...z))),r=[];for(let i=0;i<q.length-1;i++){const a=q[i-1]||q[i],b=q[i],c=q[i+1],d=q[i+2]||c;for(let j=0;j<12;j++){const t=j/12,t2=t*t,t3=t2*t,f=k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t2+(3*b[k]-a[k]-3*c[k]+d[k])*t3);r.push([f(0),f(1)])}}r.push(q[q.length-1]);return strich(this.zitter(r,o.z??.6),o)}
  ellipse(x,y,rx,ry,o={}){const dr=o.dreh||0,c=Math.cos(dr),s=Math.sin(dr),a0=o.von??-1.9,a1=o.bis??4.9;return strich(Array.from({length:56},(_,i)=>{const a=a0+(a1-a0)*i/55,X=rx*Math.cos(a),Y=ry*Math.sin(a);return[x+X*c-Y*s,y+X*s+Y*c]}),o)}
  e(u,v,ru,rv,o){const[x,y]=this.X(u,v);return this.ellipse(x,y,ru*this.R[2],rv*this.R[3],o)}
  rahmen(o={}){const[x,y,b,a]=this.R,p={h:0,d:.26,...o};return[this.linie([x,y],[x+b,y],p),this.linie([x,y],[x,y+a],p),this.linie([x+b,y],[x+b,y+a],p),this.linie([x,y+a],[x+b,y+a],p)]}
  kreuz(o={}){const p={h:0,d:.14,...o};return[this.l([.5,0],[.5,1],p),this.l([0,.5],[1,.5],p)]}
  /* Kontur des Modells; m = Auswahl im Rahmen, sort = Reihenfolge */
  kontur(m,{d=.42,h=1,z=.8,teilen=true,sort,min=10,...o}={}){
    const k=this.ka,w=k.bw,g=k.bh,pt=(m?k.p.filter(p=>m(p[0],p[1])):k.p).map(p=>[p[0]*w,p[1]*g]);let l=ketten(pt);if(teilen)l=l.flatMap(q=>ecken(q));
    l=l.filter(q=>q.length>min).map(q=>glatt(glatt(q,2),2).filter((_,i,a)=>i%3===0||i===a.length-1).map(p=>[p[0]/w,p[1]/g]));l.sort(sort||((a,b)=>b.length-a.length));
    return l.map(q=>strich(this.zitter(q.map(p=>this.X(...p)),z),{h,d:t=>d*(.85+.3*Math.sin(t*3.1)),alt:60,...o}));
  }
  /* Helligkeit des Modells ohne Eigenfarbe, 0 = hellste, 1 = dunkelste Stelle, null = daneben */
  dunkel(){
    if(this._d)return this._d;const L=this.B.hell(this.ka,560),a=[];for(let v=0;v<1;v+=.014)for(let u=0;u<1;u+=.014){const l=L(u,v);if(l!==null)a.push(l)}a.sort((x,y)=>x-y);const lo=a[a.length*.03|0],hi=a[a.length*.95|0];
    return this._d=(u,v)=>{const l=L(u,v);return l===null?null:cl((hi-l)/(hi-lo||1),0,1)};
  }
  farbbild(){return this._f??=this.B.farben(this.ka)}
  /* Schraffur in Lagen [Winkel, Schwelle, Druck]: gezeichnet wird nur, wo es dunkel genug ist */
  schraff(D,{lagen=[[-52,.16,.3]],abst=7,alt=36,rand=.012,R=this.R,h=1,c=TINTE,w='stift',dicht=true}={}){
    const o=[];for(const[wi,ab,st]of lagen){const a=wi*Math.PI/180,dx=Math.cos(a),dy=Math.sin(a),L=hyp(R[2],R[3])/2;
      for(let q=-L;q<L;q+=abst+zuf(-.8,.8)){let l=[];const cx=R[0]+R[2]/2-dy*q,cy=R[1]+R[3]/2+dx*q,ende=()=>{if(l.length>2)o.push(strich(l,{alt,h,c,w}));l=[]};
        for(let t=-L;t<L;t+=6){const x=cx+dx*t,y=cy+dy*t,u=(x-R[0])/R[2],v=(y-R[1])/R[3];let d=D(u,v);if(d!==null&&rand)for(const[p,r]of[[rand,0],[-rand,0],[0,rand],[0,-rand]])if(D(u+p,v+r)===null){d=null;break}
          if(d!==null&&d>ab)l.push([x+zuf(-.5,.5),y+zuf(-.5,.5),st*(dicht?.45+.75*(d-ab)/(1-ab):1)]);else ende()}ende()}}
    return o;
  }
  /* Formschraffur: Boegen quer zur Achse */
  formschraff(D,{ab=.3,st=.3,abst=8,kr=.05,um=.4,hw=.45,h=1}={}){
    const R=this.R,o=[];for(let y=0;y<R[3];y+=abst+zuf(-.7,.7)){let l=[];const ende=()=>{if(l.length>2)o.push(strich(l,{alt:44,h}));l=[]};for(let x=0;x<=R[2];x+=6){const u=x/R[2],k=(u-um)/hw,v=y/R[3]+kr*(1-k*k)-kr*.5,d=D(u,v);if(d!==null&&D(u+.012,v)!==null&&D(u-.012,v)!==null&&d>ab)l.push([R[0]+x,R[1]+v*R[3],st*(.5+.7*(d-ab)/(1-ab))]);else ende()}ende()}return o;
  }
  /* Schlagschatten auf der Unterlage */
  boden({st=.3,h=1,abst=7,nass}={}){const S=this.B.schlag(this.ka),R=this.R,G=[R[0]-R[2]*.6,R[1]-R[3]*.1,R[2]*2.2,R[3]*1.35],E=(u,v)=>S((G[0]+u*G[2]-R[0])/R[2],(G[1]+v*G[3]-R[1])/R[3]);return nass?this.fuell(E,{w:'nass',b:.02,abst:20,wi:-4,rand:.012,R:G,...nass}):this.schraff(E,{lagen:[[-8,.1,st],[-20,.1,st*.8]],abst,rand:.003,R:G,h})}
  /* Flaeche mit Pinselbahnen fuellen; alle Bahnen einer Flaeche trocknen als eine Schicht */
  fuell(M,{b=.1,abst=8,wi=-35,rand=.02,R=this.R,w='pinsel',c,k=.55,clip}={}){
    const o=[],g=w==='pinsel'?++grp:0,a=wi*Math.PI/180,dx=Math.cos(a),dy=Math.sin(a),L=hyp(R[2],R[3])/2;for(let q=-L;q<L;q+=abst){let l=[];const cx=R[0]+R[2]/2-dy*q,cy=R[1]+R[3]/2+dx*q,ende=()=>{if(l.length>2){const s=strich(l,{w,c,k,g,rand:false});if(clip)s.clip=clip;o.push(s)}l=[]};
      for(let t=-L;t<L;t+=6){const x=cx+dx*t,y=cy+dy*t,u=(x-R[0])/R[2],v=(y-R[1])/R[3];(rand<0?M(u,v)||M(u+rand,v)||M(u-rand,v)||M(u,v+rand)||M(u,v-rand):M(u,v)&&M(u+rand,v)&&M(u-rand,v)&&M(u,v+rand)&&M(u,v-rand))?l.push([x,y,b*zuf(.9,1.1)]):ende()}ende()}return o;
  }
  /* nur die Teile von Strichen behalten, die in der Auswahl liegen, grau */
  teil(l,m){const R=this.R;return l.flat(3).flatMap(s=>{const o=[];let q=[];const e=()=>{if(q.length>3)o.push(strich(q,{h:0,d:.62}));q=[]};for(const p of s.p)m((p[0]-R[0])/R[2],(p[1]-R[1])/R[3])?q.push([p[0],p[1]]):e();e();return o})}
  blatt(){return[0,0,this.W,this.H]}
  poly(p){return(u,v)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>v)!==(p[j][1]>v)&&u<(p[j][0]-p[i][0])*(v-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c}}
  /* Farbflaeche auf dem Blatt aus einem Vieleck */
  wasche(p,c,k,o={}){return this.fuell(this.poly(p),{R:this.blatt(),b:.35,abst:15,wi:-4,rand:-.012,c,k,clip:this.schablone([p],null),...o})}
  bahn(y,c,k,o={}){return strich(this.zitter(Array.from({length:14},(_,i)=>[this.W*(-.02+1.04*i/13),this.H*y]),2),{w:'nass',c,k,d:.42,rand:false,...o})}
}

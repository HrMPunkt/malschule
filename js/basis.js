/* Gemeinsame Hilfen */
export const $=i=>document.getElementById(i), hyp=Math.hypot, cl=(v,a,b)=>Math.min(b,Math.max(a,v)), GRAD=180/Math.PI, mix=(a,b,t)=>a+(b-a)*t;
export const zuf=(a,b)=>a+Math.random()*(b-a), wahl=a=>a[Math.floor(Math.random()*a.length)];
export const misch=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
export const mittel=a=>a.reduce((s,x)=>s+x,0)/(a.length||1), median=a=>[...a].sort((x,y)=>x-y)[Math.floor(a.length/2)];
export const ruhig=matchMedia('(prefers-reduced-motion:reduce)').matches;
export const TINTE='#2b2d42',BLAU='#2f55c8',ROT='#e0452f',GELB='#f5b921';
export const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)), zuhex=r=>'#'+r.map(v=>Math.round(cl(v,0,255)).toString(16).padStart(2,'0')).join('');
export const mischhex=(a,b,t)=>{const x=hex(a),y=hex(b);return zuhex(x.map((v,i)=>mix(v,y[i],t)))};
export const neu=(tag,attr={},...kinder)=>{const e=document.createElement(tag);for(const[k,v]of Object.entries(attr)){if(k==='text')e.textContent=v;else if(k.startsWith('on'))e[k]=v;else if(k in e&&k!=='list')e[k]=v;else e.setAttribute(k,v)}e.append(...kinder);return e};
/* Flaeche mit weicher Aquarellkante */
export const wasch=(c,f,pts,a=1)=>{c.save();c.globalCompositeOperation='multiply';c.fillStyle=c.strokeStyle=f;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.globalAlpha=.6*a;c.fill();c.globalAlpha=.3*a;c.lineWidth=4;c.lineJoin='round';c.stroke();c.restore()};
export const kreis=(x,y,rx,ry=rx,n=40)=>Array.from({length:n},(_,i)=>[x+rx*Math.cos(i/n*6.2832),y+ry*Math.sin(i/n*6.2832)]);

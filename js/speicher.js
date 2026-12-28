/* Speicher: in Claude dauerhaft und geraeteuebergreifend, sonst im Browser dieses Geraets */
export const sp={done:{},papier:{},stift:{},verlauf:[],bilder:{},einst:{},wetter:null,blaetter:[]};
const FELDER=['done','papier','stift','verlauf','bilder','einst','wetter'];
let art='lokal',db=null,assets=null,pfad='',uhr=0;
const KEY='malschule';
const lies=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch{return{}}},stand=()=>({...Object.fromEntries(FELDER.map(k=>[k,sp[k]])),verlauf:sp.verlauf.slice(-200),importiert:!!sp.importiert});
const frist=(p,ms)=>Promise.race([p,new Promise((_,n)=>setTimeout(()=>n(new Error('Zeit')),ms))]);
const blob=u=>{const[k,d]=u.split(','),b=atob(d),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new Blob([a],{type:k.match(/:(.*?);/)[1]})};
export const src=b=>b.asset?'/_blob/'+b.asset:b.img;
export const ortArt=()=>art;
export function lokalLaden(){const l=lies();for(const k of[...FELDER,'blaetter'])if(l[k])sp[k]=l[k]}
export async function verbinden(){ /* true, wenn der Stand aus Claude uebernommen wurde */
  if(!window.claude?.use)return false;
  try{
    const[d,a,u]=await frist(Promise.all([claude.use('db'),claude.use('assets'),claude.use('user')]),15000);if(!d||!a||!u)return false;const id=await u.id();if(!id)return false;
    pfad='data/users/'+id;const s=await frist(d.collection(pfad).get(),10000);if(s.metadata?.fromCache&&!s.docs.length)return false;
    const alt=lies();db=d;assets=a;art='claude';sp.blaetter=[];let da=null;for(const q of s.docs){if(q.id==='stand')da=q.data();else if(q.id.startsWith('blatt-'))sp.blaetter.push({id:q.id,...q.data()})}
    sp.blaetter.sort((x,y)=>y.t-x.t);if(da)for(const k of[...FELDER,'importiert'])if(da[k])sp[k]=structuredClone(da[k]);
    if(!da?.importiert&&alt.blaetter?.length){for(const b of alt.blaetter.slice(0,30).reverse())try{await blattNeu(b.art,b.img,b.d)}catch{break}}sp.importiert=true;return true;
  }catch(e){console.warn('Speicher in Claude nicht erreichbar',e);art='lokal';return false}
}
export function sichere(sofort){clearTimeout(uhr);uhr=setTimeout(async()=>{
  if(art==='claude'){try{await db.doc(pfad+'/stand').set(JSON.parse(JSON.stringify(stand())))}catch(e){console.warn(e)}}
  else try{localStorage.setItem(KEY,JSON.stringify({...stand(),blaetter:sp.blaetter}))}catch{}},sofort?0:400)}
export async function blattNeu(name,img,datum){
  const t=Date.now(),b={id:'blatt-'+t+'-'+Math.floor(Math.random()*1e4),art:name,t,d:datum||new Date().toLocaleDateString('de-DE')};
  if(art==='claude'){const r=await assets.upload(blob(img));b.asset=r.id;await db.doc(pfad+'/'+b.id).set({art:b.art,t:b.t,d:b.d,asset:b.asset});sp.blaetter.unshift(b);return b}
  b.img=img;sp.blaetter.unshift(b);try{localStorage.setItem(KEY,JSON.stringify({...stand(),blaetter:sp.blaetter}))}catch{sp.blaetter.shift();throw new Error('voll')}return b;
}
export async function blattWeg(b){sp.blaetter=sp.blaetter.filter(x=>x!==b);for(const k in sp.bilder)if(sp.bilder[k]===b.id)delete sp.bilder[k];sichere();if(art==='claude'){try{await db.doc(pfad+'/'+b.id).delete();await assets.delete(b.asset)}catch(e){console.warn(e)}}}
export const arbeit={lies(){try{return JSON.parse(localStorage.getItem('malschule-arbeit'))}catch{return null}},setze(a){try{a?localStorage.setItem('malschule-arbeit',JSON.stringify(a)):localStorage.removeItem('malschule-arbeit')}catch{}}};

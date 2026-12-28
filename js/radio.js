/* Radio: Sender, die ihre Stream-Adressen selbst fuer andere Abspielgeraete veroeffentlichen.
   Verbunden wird erst nach dem Antippen; beim Ausschalten endet auch die Uebertragung. */
const YC='YourClassical',RP='Radio Paradise',ST='Stereoscenic';
export const SENDER=[
 ['Klassik',[
  ['klavier','Ruhiges Klavier','Langsame Klavierstücke','Peaceful Piano',YC,'https://peacefulpiano.stream.publicradio.org/peacefulpiano.aac'],
  ['klassik','Entspannte Klassik','Ruhige Stücke für Orchester und kleine Besetzungen','Relax',YC,'https://relax.stream.publicradio.org/relax.aac'],
  ['gitarre','Klassische Gitarre','Gitarrenmusik aus aller Welt','Guitar',YC,'https://guitar.stream.publicradio.org/guitar.aac'],
  ['kammer','Kammermusik','Streichquartette, Trios und Duos','Chamber Music',YC,'https://chambermusic.stream.publicradio.org/chambermusic.aac']]],
 ['Klangflächen und Lieder',[
  ['hell','Helle Klangflächen','Ruhige elektronische Musik für den Tag','a.m. ambient',ST,'https://radio.stereoscenic.com/ama-s'],
  ['tief','Tiefe Klangflächen','Sehr ruhige Musik ohne Rhythmus','Ambient Sleeping Pill',ST,'https://radio.stereoscenic.com/asp-s'],
  ['weite','Weite Klänge','Langsame, schwebende Klänge','Serenity',RP,'https://stream.radioparadise.com/serenity'],
  ['lieder','Ruhige Lieder','Sanfte Lieder aus Pop, Folk und Rock','Mellow Mix',RP,'https://stream.radioparadise.com/mellow-128']]]];
const ALLE=SENDER.flatMap(g=>g[1]),WARTE=15000;
let ton=null,akt=null,zustand='aus',uhr=0,versuch=0,letzter=null,melde=()=>{};
const setze=z=>{zustand=z;melde()};
function verbinde(){clearTimeout(uhr);setze('verbindet');uhr=setTimeout(nochmal,WARTE);ton.src=akt[5];ton.play().catch(e=>{if(akt&&e.name==='NotAllowedError'){clearTimeout(uhr);trenne();setze('fehler')}})}
/* Livestreams reissen gelegentlich ab: zweimal neu verbinden, dann melden */
function nochmal(){if(!akt)return;clearTimeout(uhr);if(++versuch>2){trenne();setze('fehler');return}setze('verbindet');uhr=setTimeout(()=>akt&&verbinde(),1500)}
function trenne(){if(!ton)return;const t=ton;ton=null;t.onplaying=t.onerror=t.onended=t.onpause=t.onwaiting=null;t.pause();t.removeAttribute('src');t.load()}
export const radio={
  get sender(){return akt},get zustand(){return zustand},beiAenderung(f){melde=f},
  starte(id){const s=ALLE.find(q=>q[0]===id);if(!s)return;trenne();akt=letzter=s;versuch=0;ton=new Audio;ton.preload='none';
    ton.onplaying=()=>{clearTimeout(uhr);versuch=0;setze('laeuft')};ton.onerror=ton.onended=()=>nochmal();ton.onwaiting=()=>{if(zustand==='laeuft'){setze('verbindet');clearTimeout(uhr);uhr=setTimeout(nochmal,WARTE)}};
    ton.onpause=()=>{if(zustand==='laeuft')radio.aus()}; /* Pause ueber den Sperrbildschirm oder Kopfhoerer */
    if('mediaSession'in navigator)try{navigator.mediaSession.metadata=new MediaMetadata({title:s[1],artist:`${s[3]}, ${s[4]}`,artwork:[{src:'symbol-512.png',sizes:'512x512',type:'image/png'}]});navigator.mediaSession.setActionHandler('play',()=>letzter&&radio.starte(letzter[0]));navigator.mediaSession.setActionHandler('pause',()=>radio.aus())}catch{}
    verbinde()},
  aus(){clearTimeout(uhr);akt=null;trenne();setze('aus')}
};

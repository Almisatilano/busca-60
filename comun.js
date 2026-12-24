// Lo que comparten La ovejita, Lluvia de números y ¿Qué había?: guardar avance, sonidos y avisos
const $=i=>document.getElementById(i);
const lee=(k,b)=>{try{return Object.assign(b,JSON.parse(localStorage.getItem(k)||'{}'))}catch(e){return b}};
const graba=(k,o)=>{try{localStorage.setItem(k,JSON.stringify(o))}catch(e){}};
const ri=n=>Math.floor(Math.random()*n);
const revuelve=a=>{for(let k=a.length-1;k>0;k--){const z=ri(k+1);[a[k],a[z]]=[a[z],a[k]]}return a};

// Sonidos hechos por el propio juego. La opción de apagarlos vale para todos los juegos
let son=lee('busca60',{}).son!==false,ac=null;
function despierta(){if(!son)return;try{if(navigator.audioSession)navigator.audioSession.type='playback';ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume().catch(()=>{})}catch(e){ac=null}}
for(const x of['pointerdown','pointerup','click','keydown','touchend'])document.addEventListener(x,despierta,true);
// Al volver de otra app, iPhone a veces deja mudo el audio: se crea de nuevo en el siguiente toque
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ac){try{ac.close()}catch(e){}ac=null}});
function nota(f,en,dur,vol,tipo,f2){
  const t=ac.currentTime+en,o=ac.createOscillator(),v=ac.createGain();
  o.type=tipo||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);
  v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(vol,t+.012);v.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(v);v.connect(ac.destination);o.start(t);o.stop(t+dur+.02);
}
const SON={
  inicio:()=>[392,523,659].forEach((f,k)=>nota(f,.06+k*.09,.18,.13,'triangle')),
  record:()=>[784,784,784,1047,988,1047,1568].forEach((f,k)=>nota(f,.5+k*.12,k===6?.6:.13,.13,'triangle')),
  boton:()=>nota(520,0,.07,.1,'sine',680),
  mal:()=>{nota(190,0,.16,.16,'square',120);nota(140,.13,.2,.16,'square',80)},
  pierde:()=>[392,349,311,233].forEach((f,k)=>nota(f,k*.22,k===3?.8:.24,.2,'triangle',k===3?150:0)),
  gana:()=>[523,659,784,1047,784,1047,1319].forEach((f,k)=>{nota(f,k*.11,k===6?.7:.2,.2,'triangle');nota(f/2,k*.11,k===6?.7:.2,.09)})
};
function suena(x,a){if(son&&ac)try{SON[x](a)}catch(e){}}
// Clic de los botones de menús y avisos
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b.closest('#menu,#top')&&b.id!=='son')suena('boton')},true);
function cambiaSon(){son=!son;const o=lee('busca60',{});o.son=son;graba('busca60',o);if(son){despierta();suena('boton')}}
const txSon=()=>son?'Sonido: activado':'Sonido: apagado';

// Avisos a pantalla completa. bs: lista de [texto, función]
document.body.insertAdjacentHTML('beforeend','<div id="aviso" role="dialog" aria-modal="true" hidden><div><h2 id="at"></h2><p id="ap"></p><div id="bot"></div></div></div>');
function aviso(t,x,bs){
  $('at').textContent=t;$('ap').textContent=x;$('bot').innerHTML='';
  bs.forEach(([y,f],k)=>{const b=document.createElement('button');b.textContent=y;if(!k)b.className='p';b.onclick=()=>{suena('boton');f(b)};$('bot').append(b)});
  const c=document.createElement('button');c.textContent='Todos los juegos';c.onclick=()=>{alSalir();location.href='./'};$('bot').append(c);
  $('aviso').hidden=false;$('bot').firstChild.focus();
}
// Cada juego puede guardar su récord antes de salir
let alSalir=()=>{};
const cierra=()=>$('aviso').hidden=true;
const botonSon=()=>[txSon(),b=>{cambiaSon();b.textContent=txSon()}];

// January 1, 2027 at 00:00 in Cairo (UTC+02:00).
// Static-only countdown: uses the visitor's device clock.
const REVEAL_AT = Date.parse('2026-12-31T22:00:00.000Z');
const $ = id => document.getElementById(id);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pad = n => String(n).padStart(2,'0');
let unlocked = false, timer, typingFrame = 0, typingToken = 0;
const status = m => { $('connection').textContent = m; };
function remaining(now = Date.now()) { return Math.max(0, REVEAL_AT - now); }
function renderCount(){
 if(unlocked) return;
 const ms=remaining(), s=Math.ceil(ms/1000);
 $('days').textContent=pad(Math.floor(s/86400));
 $('hours').textContent=pad(Math.floor(s%86400/3600));
 $('minutes').textContent=pad(Math.floor(s%3600/60));
 $('seconds').textContent=pad(s%60);
 $('locked').classList.toggle('final-ten',s<=10);
 if(ms===0){unlocked=true;clearInterval(timer);startReveal();}
}
function spawnWeather(){
 if(reduced)return;
 const count=innerWidth<650?37:63;
 const snow=document.createDocumentFragment();
 for(let i=0;i<count;i++){
   const n=document.createElement('i');n.className='snowflake';n.style.setProperty('--x',Math.random()*100+'%');n.style.setProperty('--size',(1.2+Math.random()*4.5)+'px');n.style.setProperty('--duration',(10+Math.random()*15)+'s');n.style.setProperty('--delay',(-Math.random()*24)+'s');n.style.setProperty('--drift',(Math.random()*130-65)+'px');n.style.setProperty('--opacity',(.3+Math.random()*.6).toFixed(2));snow.append(n);
 }
 $('snow').append(snow);
 for(let i=0;i<8;i++){
  const h=document.createElement('i');h.className='heart-particle';h.textContent='♡';h.style.setProperty('--x',(6+Math.random()*88)+'%');h.style.setProperty('--size',(16+Math.random()*18)+'px');h.style.setProperty('--duration',(15+Math.random()*13)+'s');h.style.setProperty('--delay',(-Math.random()*22)+'s');h.style.setProperty('--drift',(Math.random()*100-50)+'px');$('hearts').append(h)
 }
 for(let i=0;i<12;i++){
  const g=document.createElement('i');g.className='glint';g.style.left=(i<6?3+Math.random()*14:83+Math.random()*14)+'%';g.style.top=(18+Math.random()*55)+'%';g.style.animationDelay=(-Math.random()*4)+'s';$('hearts').append(g);
 }
}
function burst(){
 if(reduced)return;
 const holder=$('celebration');holder.replaceChildren();
 for(let i=0;i<62;i++){
  const p=document.createElement('i');p.className='burst';p.textContent=i%3===0?'♡':i%3===1?'✦':'·';const a=Math.random()*Math.PI*2,r=100+Math.random()*Math.min(innerWidth,innerHeight)*.8;p.style.setProperty('--dx',Math.cos(a)*r+'px');p.style.setProperty('--dy',Math.sin(a)*r+'px');p.style.setProperty('--rot',Math.random()*360+'deg');p.style.setProperty('--size',(12+Math.random()*29)+'px');p.style.setProperty('--color',i%2?'#ffd1ec':'#fff9ff');p.style.setProperty('--delay',Math.random()*.25+'s');holder.append(p)
 }
 setTimeout(()=>holder.replaceChildren(),3200)
}
function startReveal(){
 $('countdown').querySelectorAll('strong').forEach(n=>n.textContent='00');
 $('sealStatus').textContent='Happy New Year! ♡';
 status('Your surprise is ready.');
 $('locked').classList.remove('final-ten');$('envelopeStage').classList.add('opening');
 burst();
 setTimeout(()=>{ $('locked').hidden=true;$('revealed').hidden=false;document.title='Happy New Year, Silvy!';window.scrollTo(0,0);typeLetter() },reduced?10:1470);
}
function segment(text){
 return typeof Intl.Segmenter==='function'?Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(text),s=>s.segment):Array.from(text);
}
function createParts(){
 const article=$('letter');article.replaceChildren();
 return letterData.map(part=>{
  const n=document.createElement(part.type==='heading'?'h2':'p');
  n.dir=part.type==='body'||part.text.startsWith('وعايزك')?'rtl':'ltr';
  if(part.type==='signature')n.className='signature';article.append(n);
  return {node:n,chars:segment(part.text),text:part.text};
 })
}
function displayComplete(){
 ++typingToken;cancelAnimationFrame(typingFrame);
 if(!letterData)return;
 createParts().forEach(p=>p.node.textContent=p.text);
 $('showAll').hidden=true;$('replay').hidden=false;
}
function typeLetter(){
 if(!letterData)return;
 ++typingToken;const id=typingToken;cancelAnimationFrame(typingFrame);
 const parts=createParts();if(reduced){displayComplete();return}
 $('showAll').hidden=false;$('replay').hidden=true;
 // Type at a steady readable speed and use graphemes so emoji and Arabic stay intact.
 let partIndex=0,offset=0;const started=performance.now();let last=started;let budget=0;
 const tick=now=>{
  if(id!==typingToken)return;
  budget+=Math.min(110,now-last)*.047;last=now;
  while(budget>=1&&partIndex<parts.length){
   const p=parts[partIndex],take=Math.min(Math.floor(budget),p.chars.length-offset);offset+=take;budget-=take;
   p.node.textContent=p.chars.slice(0,offset).join('');
   if(offset>=p.chars.length){partIndex++;offset=0}
  }
  if(partIndex<parts.length)typingFrame=requestAnimationFrame(tick);
  else{$('showAll').hidden=true;$('replay').hidden=false;}
 };
 typingFrame=requestAnimationFrame(tick);
}
$('showAll').addEventListener('click',displayComplete);
$('replay').addEventListener('click',()=>{$('letter').scrollIntoView({block:'start',behavior:reduced?'auto':'smooth'});typeLetter()});
const player=$('piano');
player.volume=.5;
let waitingForGesture=true;
function musicState(playing){
 $('music').setAttribute('aria-pressed',String(playing));
 $('musicLabel').textContent=playing?'Pause piano':'Play piano';
 $('musicSymbol').textContent=playing?'Ⅱ':'♫';
}
async function tryPlay(){
 try{await player.play();waitingForGesture=false;musicState(true);}
 catch{waitingForGesture=true;musicState(false);$('musicLabel').textContent='Tap anywhere for music';}
}
function firstGesture(event){
 if(!waitingForGesture || event.target.closest?.('#music')) return;
 tryPlay();
}
document.addEventListener('pointerdown',firstGesture,{passive:true});
document.addEventListener('keydown',firstGesture);
document.addEventListener('touchend',firstGesture,{passive:true});
$('music').addEventListener('click',()=>{
 if(!player.paused){waitingForGesture=false;player.pause();return;}
 tryPlay();
});
player.addEventListener('play',()=>{waitingForGesture=false;musicState(true)});
player.addEventListener('pause',()=>musicState(false));
spawnWeather();
timer=setInterval(renderCount,200);
renderCount();
window.addEventListener('focus',renderCount);
window.addEventListener('pageshow',renderCount);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)renderCount()});
tryPlay();

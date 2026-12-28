// Timeline toolbar: one scrollable row of buttons in labelled sections (Add, Magic, Create, Edit, View),
// and the "Timeline" title moved into the empty corner to the left of the ruler. Runs after every
// other script has put its buttons in the bar; buttons added later are sorted in the same way.
(()=>{
const bar=document.querySelector('.timebar');if(!bar)return;
const label=b=>(b.textContent||'').trim(),act=b=>b.getAttribute('onclick')||'';
const st=document.createElement('style');st.textContent=`
.timebar{flex-wrap:nowrap!important;overflow-x:auto;overflow-y:hidden;gap:0!important;padding:4px 10px 5px!important;align-items:stretch!important;scrollbar-width:thin;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain}
.tb-sec{display:flex;flex-direction:column;gap:2px;flex:none;padding:0 10px;border-left:1px solid var(--ts-border,#8a7aa855)}
.tb-sec:first-child{border-left:0;padding-left:4px}.tb-sec:last-child{padding-right:0}
.tb-lab{font-size:8px;font-weight:800;letter-spacing:.09em;text-transform:uppercase;opacity:.55;line-height:1.2}
.tb-btns{display:flex;gap:4px;align-items:flex-start;flex:1}
html .timebar .tb-btns button.tb-btn{display:flex;flex-direction:column;align-items:center;gap:3px;width:52px;flex:none;padding:1px 0 0!important;margin:0;border:0!important;background:none!important;box-shadow:none!important;border-radius:0!important;color:inherit;min-height:0;cursor:pointer}
.tb-ic{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;font-size:16px;line-height:1;background:var(--ts-hover,#3a3a44);border:1px solid var(--ts-border,#8a7aa855);transition:background .15s,transform .1s}
html .timebar button.tb-btn:hover:not(:disabled) .tb-ic{background:var(--ts-border-strong,#55505f)}html .timebar button.tb-btn:active:not(:disabled) .tb-ic{transform:scale(.92)}
html .timebar button.tb-btn:disabled{opacity:.4;cursor:default}html .timebar button.tb-btn:focus-visible{outline:none}html .timebar button.tb-btn:focus-visible .tb-ic{outline:2px solid var(--ts-pink,#e3125c);outline-offset:2px}
.tb-tx{display:block;width:100%;overflow:hidden;white-space:nowrap;font-size:10px;font-weight:600;line-height:1.2;text-align:center}.tb-tx>span{display:inline-block}
.tb-tx.run{text-align:left;-webkit-mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent);mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)}
.tb-tx.run>span{padding:0 3px;animation:tb-tick var(--dur,5s) ease-in-out infinite alternate}
@keyframes tb-tick{0%,15%{transform:translateX(0)}85%,100%{transform:translateX(var(--over,0px))}}
@media (prefers-reduced-motion:reduce){.tb-tx.run>span,.strip-name.run>span{animation:none}.tb-tx.run{text-overflow:ellipsis}}
.strip-name>span{display:inline-block}.strip-name.run{text-overflow:clip;-webkit-mask-image:linear-gradient(90deg,transparent,#000 8%,#000 88%,transparent);mask-image:linear-gradient(90deg,transparent,#000 8%,#000 88%,transparent)}
.strip-name.run>span{padding:0 2px;animation:tb-tick var(--dur,5s) ease-in-out infinite alternate}
.tb-sec[data-sec=view] .tb-btns{align-self:center;padding-top:4px}
.tb-btns .status{white-space:nowrap;font-size:11px;opacity:.7}.tb-btns .timeline-zoom{width:110px;flex:none;margin:0}.tb-zoomlab{font-size:11px;white-space:nowrap;opacity:.8}
.tracks{position:relative}.tl-title{position:absolute;left:4px;display:flex;align-items:center;font-weight:800;font-size:12px;letter-spacing:.02em;pointer-events:none;z-index:2;overflow:hidden;white-space:nowrap}
@media (pointer:coarse){.timebar{scroll-snap-type:x proximity}.tb-sec{scroll-snap-align:start}}`;document.head.appendChild(st);

const SECTIONS=[
 ['add','Add',b=>/^(📹|🎵|🔊|🔤|🔶|🌈)/.test(label(b))||/openVideoDialog|addTrack\(|addGraphicTrack\(/.test(act(b))],
 ['magic','Magic',b=>!!b.dataset.pro],
 ['create','Create',b=>/Graphics|Review|Captions|Brand|Smart tools/.test(label(b))],
 ['edit','Edit',b=>/Undo|Redo|Split|Duplicate|Delete/.test(label(b))||/moveClip|undo\(|redo\(|splitClip|duplicateClip|removeClip/.test(act(b))],
];
const secs={};
for(const [k,n] of [...SECTIONS,['view','View']]){let s=document.createElement('div');s.className='tb-sec';s.dataset.sec=k;s.setAttribute('role','group');s.setAttribute('aria-label',n);s.innerHTML=`<span class="tb-lab">${n}</span><div class="tb-btns"></div>`;secs[k]=s.lastElementChild}
function sort(){
  for(const el of [...bar.children]){if(el.classList.contains('tb-sec'))continue;
    if(el.tagName==='B'||el.classList.contains('spacer')){el.remove();continue}
    if(el.classList.contains('strip-help')){secs.view.parentElement.title=el.textContent;el.hidden=true;secs.view.appendChild(el);continue}
    if(el.id==='clipCount'||el.classList.contains('timeline-zoom')){secs.view.appendChild(el);continue}
    if(el.tagName!=='BUTTON'){secs.view.appendChild(el);continue}
    let s=SECTIONS.find(([,,test])=>test(el));secs[s?s[0]:'create'].appendChild(el)}
  {let c=[...secs.create.children],rv=c.find(b=>/Review/.test(label(b))),cap=c.find(b=>/Captions/.test(label(b)));if(rv&&cap&&rv.nextElementSibling!==cap)rv.after(cap)}
  for(const k of ['add','magic','create','edit','view'])if(secs[k].parentElement.parentElement!==bar)bar.appendChild(secs[k].parentElement);
  let z=secs.view.querySelector('.timeline-zoom');if(z&&!z.previousElementSibling?.classList.contains('tb-zoomlab')){let l=document.createElement('span');l.className='tb-zoomlab';l.textContent='🔍 Zoom';l.setAttribute('aria-hidden','true');z.before(l);z.setAttribute('aria-label','Zoom the timeline')}
}
// Quick-settings look: a round icon with the name under it. Names too long for the space scroll
// sideways like a ticker. Buttons whose text is replaced later are rebuilt by the observer.
const ICONS={Delete:'🗑',Duplicate:'⧉','Cut out':'<svg class="ic-cut" aria-hidden="true"><use href="#icCutOut"/></svg>'},MOVE={'moveClip(-1)':['◀','Move left'],'moveClip(1)':['▶','Move right']};
function circle(b){if(b.querySelector(':scope>.tb-ic'))return;let raw=label(b),ic='',tx=raw,mv=MOVE[act(b)];
  if(mv)[ic,tx]=mv;else{let m=raw.match(/^(\p{Extended_Pictographic}️?|[^\p{L}\p{N}\s]+)\s*(.*)$/u);if(m&&m[2]){ic=m[1];tx=m[2]}else ic=ICONS[raw]||raw.slice(0,1)}
  if(!b.title)b.title=tx;if(!b.getAttribute('aria-label'))b.setAttribute('aria-label',tx);b.classList.add('tb-btn');
  b.innerHTML=`<span class="tb-ic" aria-hidden="true">${ic}</span><span class="tb-tx" aria-hidden="true"><span>${tx.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))}</span></span>`;ticker(b)}
function ticker(b){let box=b.querySelector('.tb-tx'),t=box?.firstElementChild;if(!t)return;requestAnimationFrame(()=>{let over=t.scrollWidth-box.clientWidth;box.classList.toggle('run',over>1);if(over>1){box.style.setProperty('--over',(-over-6)+'px');box.style.setProperty('--dur',Math.max(3,over/12+2.5)+'s')}})}
function circles(){bar.querySelectorAll('.tb-btns button').forEach(circle)}
new MutationObserver(ms=>{for(const m of ms){let b=m.target.closest?.('button')||m.target.parentElement?.closest?.('button');if(b&&bar.contains(b)&&!b.querySelector(':scope>.tb-ic'))circle(b)}}).observe(bar,{subtree:true,childList:true,characterData:true});
sort();circles();addEventListener('resize',()=>bar.querySelectorAll('.tb-btn').forEach(ticker));if(document.fonts)document.fonts.ready.then(()=>bar.querySelectorAll('.tb-btn').forEach(ticker));
new MutationObserver(()=>{if([...bar.children].some(c=>!c.classList.contains('tb-sec'))){sort();circles()}}).observe(bar,{childList:true});

// "Timeline" sits in the corner left of the ruler (above the track names).
const tracks=document.querySelector('.tracks'),ruler=document.getElementById('ruler');
if(tracks&&ruler){let t=document.createElement('div');t.className='tl-title';t.textContent='Timeline';ruler.parentElement.appendChild(t);
  const place=()=>{let w=ruler.offsetLeft-4;t.style.top=ruler.offsetTop+'px';t.style.height=ruler.offsetHeight+'px';t.style.width=Math.max(0,w)+'px';t.hidden=w<50};
  place();if(window.ResizeObserver)new ResizeObserver(place).observe(tracks);addEventListener('resize',place);setTimeout(place,300)}

// Track names left of the lanes: names too long for the column slide back and forth like the buttons.
function nameTicker(n){let t=n.firstElementChild;if(!t){t=document.createElement('span');t.textContent=n.textContent;n.textContent='';n.appendChild(t);n.title=t.textContent}
  let over=t.scrollWidth-(n.clientWidth-6);n.classList.toggle('run',over>1);if(over>1){n.style.setProperty('--over',(-over-4)+'px');n.style.setProperty('--dur',Math.max(3,over/12+2.5)+'s')}}
const tl=document.querySelector('.timeline');let nameQ=0;
const names=()=>{nameQ=0;tl.querySelectorAll('.strip-name').forEach(nameTicker)};
const queueNames=()=>{if(!nameQ)nameQ=requestAnimationFrame(names)};
if(tl){new MutationObserver(ms=>{if(ms.some(m=>[...m.addedNodes].some(x=>x.nodeType===1&&!x.matches('.strip-name>span'))))queueNames()}).observe(tl,{childList:true,subtree:true});
  queueNames();addEventListener('resize',queueNames);if(document.fonts)document.fonts.ready.then(queueNames)}


// The first time the editor shows, the toolbar glides to its far end and back, so people see every tool.
// Skipped when everything already fits, when the device asks for less motion, and as soon as the person touches it.
{let done=false,stop=false;
  const glide=(to,ms)=>new Promise(res=>{let from=bar.scrollLeft,t0=performance.now();const f=now=>{if(stop)return res();let k=Math.min(1,(now-t0)/ms),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;bar.scrollLeft=from+(to-from)*e;k<1?requestAnimationFrame(f):res()};requestAnimationFrame(f)});
  const peek=async()=>{if(done)return;let start=document.getElementById('veStart');if(start&&!start.hidden)return;if(!bar.offsetParent)return;done=true;
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    await new Promise(r=>setTimeout(r,700));let far=bar.scrollWidth-bar.clientWidth;if(far<8||stop)return;
    for(const ev of ['pointerdown','wheel','touchstart'])bar.addEventListener(ev,()=>stop=true,{once:true,passive:true});
    bar.style.scrollSnapType='none'; // snapping would make the glide jump between sections
    await glide(far,Math.min(2600,900+far*1.6));if(!stop){await new Promise(r=>setTimeout(r,450));await glide(0,Math.min(2200,800+far*1.3))}
    bar.style.scrollSnapType=''};
  let start=document.getElementById('veStart');if(start)new MutationObserver(peek).observe(start,{attributes:true,attributeFilter:['hidden']});
  if(document.readyState==='complete')setTimeout(peek,300);else addEventListener('load',()=>setTimeout(peek,300))}
})();


// ---------- What each tool does ----------
// A small card with the tool's name and one plain sentence: on hover with a mouse (or with the keyboard's focus), and
// with press and hold on touch screens, where the hold only explains and never opens the tool. Every new toolbar
// button needs a line in ABOUT (by the name under its icon); without one the card falls back to the button's title.
(()=>{
const bar=document.querySelector('.timebar');if(!bar)return;
const ABOUT={
 'Video':'Add a video from your device, your camera or your Media Vault.',
 'Audio':'Add a song or recording, or pick from the free music.',
 'Sound FX':'Add a short sound, like a whoosh, pop or cha-ching, where the pink line is.',
 'Text':'Put words on your video. Pick the font, colour and animation.',
 'Shapes & Stickers':'800 stickers that move: sale tags, follow buttons, emotes, arrows and shapes. Change any word or colour.',
 'Effects':'Add a visual effect over part of your video.',
 'Transitions':'Choose how one clip changes into the next, like a fade or a slide.',
 'Keyframes':'Make something move, grow or turn over time. Set where it starts and where it ends.',
 'Speed':'Speed a clip up, slow it down, freeze it or play it backwards.',
 'Green screen':'Remove a plain green (or any colour) background from a clip.',
 'Cut out':'Remove, blur, darken or recolour what’s behind a person, or put a picture there. You can also remove the person instead. No green screen needed.',
 'Mask':'Show only part of a clip, inside a shape like a circle.',
 'Mix':'Blend a clip with the picture under it for a creative look.',
 'Build My Video':'Never made a video before? Start here. AI writes your script, guides your filming and puts it all together.',
 'Voiceover':'Record your voice while your script scrolls on screen. AI can write the script for you.',
 'Graphics':'Add ready-made moving graphics: hooks, price tags, “link in bio”, star ratings and more.',
 'B-roll Video':'Drop in your clips and get a finished video, with a story, words on screen and music.',
 'Reviews Video':'Turn screenshots of customer reviews into an animated video.',
 'Captions':'Listens to your video and writes what you say on screen, word by word.',
 'Brand':'Add your logo, or text in your own brand fonts and colours.',
 'Smart tools':'Quick fixes: cut out silent parts, clean up the sound, find scene changes or make it vertical.',
 'From Vault':'Bring in videos, music or a saved project from your Media Vault.',
 'Sound':'Make voices and music sound better with one-tap sound styles.',
 'Undo':'Take back the last thing you did.',
 'Redo':'Bring back what you just undid.',
 'Split':'Cut the selected item in two where the pink line is.',
 'Duplicate':'Make a copy of the selected item, right after it.',
 'Delete':'Remove the selected item. Undo brings it back.',
 'Move left':'Move the selected item a little earlier. Hold to keep moving.',
 'Move right':'Move the selected item a little later. Hold to keep moving.'};
const st=document.createElement('style');st.textContent=`
.tool-tip{position:fixed;z-index:9997;left:0;top:0;box-sizing:border-box;width:max-content;max-width:min(260px,calc(100vw - 16px));padding:10px 13px;border-radius:14px;border:1.5px solid var(--ts-pink,#e3125c);background:var(--ts-surface,#1b1922);color:var(--ts-text,#f4f1f7);box-shadow:0 12px 32px #0006;font:13px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;pointer-events:none;animation:toolTipIn .14s ease-out}
.tool-tip[hidden]{display:none}.tool-tip b{display:block;font-size:14px;margin-bottom:2px}
.tool-tip i{position:absolute;left:var(--ax,50%);bottom:-7px;width:11px;height:11px;margin-left:-6px;transform:rotate(45deg);background:inherit;border:solid var(--ts-pink,#e3125c);border-width:0 1.5px 1.5px 0}
.tool-tip.under i{bottom:auto;top:-7px;border-width:1.5px 0 0 1.5px}
@keyframes toolTipIn{from{opacity:0}}@media(prefers-reduced-motion:reduce){.tool-tip{animation:none}}
.timebar button.tb-btn{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}`;document.head.appendChild(st);
const tip=document.createElement('div');tip.className='tool-tip';tip.id='toolTip';tip.setAttribute('role','tooltip');tip.hidden=true;document.body.appendChild(tip);
const nameOf=b=>(b.querySelector('.tb-tx')?.textContent||b.getAttribute('aria-label')||'').trim();
// The browser's own hover text would show on top of the card, so it's kept aside and read out from the description.
const about=b=>{const n=nameOf(b);if(b.title){b.dataset.about=b.title;b.removeAttribute('title')}const t=ABOUT[n]||(b.dataset.about!==n&&b.dataset.about)||'';if(t)b.setAttribute('aria-description',t);return [n,t]};
let held=false,shown=null,waiting=null,timer=0,hideT=0,lastHide=0;
function hide(){clearTimeout(timer);clearTimeout(hideT);timer=0;if(!shown)return;shown=null;tip.hidden=true;lastHide=performance.now()}
function show(b){clearTimeout(timer);clearTimeout(hideT);timer=0;if(!b.isConnected)return;const [n,t]=about(b);if(!t)return;shown=b;
  tip.innerHTML='<b></b><span></span><i aria-hidden="true"></i>';tip.children[0].textContent=n;tip.children[1].textContent=t;tip.hidden=false;place(b)}
function place(b){const r=b.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight,mid=r.left+r.width/2,x=Math.max(8,Math.min(innerWidth-w-8,mid-w/2)),under=r.top-h-10<4;
  tip.classList.toggle('under',under);tip.style.left=x+'px';tip.style.top=(under?r.bottom+10:r.top-h-10)+'px';tip.style.setProperty('--ax',Math.max(16,Math.min(w-16,mid-x))+'px')}
const btnOf=e=>e.target.closest?.('.timebar button.tb-btn');
// Mouse: a short wait before the first card, then the next ones show at once while going along the row.
bar.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||e.buttons)return;const b=btnOf(e);if(!b){hide();return}if(b===shown||timer&&waiting===b)return;
  const soon=shown||performance.now()-lastHide<300;hide();about(b);if(soon)show(b);else{waiting=b;timer=setTimeout(()=>{waiting=null;show(b)},350)}});
bar.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch'){waiting=null;hide()}});
bar.addEventListener('focusin',e=>{const b=btnOf(e);if(b?.matches(':focus-visible'))show(b)});bar.addEventListener('focusout',()=>{if(!held)hide()});
// The row can still settle into place under a held card: the card follows its button, and goes once that's out of view.
bar.addEventListener('scroll',()=>{if(!held||!shown){hide();return}const r=shown.getBoundingClientRect(),x=r.left+r.width/2;if(x<0||x>innerWidth)hide();else place(shown)},{passive:true});addEventListener('keydown',e=>{if(e.key==='Escape')hide()});addEventListener('blur',hide);
// Touch: press and hold. The card stays a few seconds after letting go, until the next touch. ← and → keep their own
// hold (it keeps moving the strip).
let hold=null;
addEventListener('pointerdown',e=>{waiting=null;hide();held=false;hold=null;if(e.pointerType==='mouse'||!e.isPrimary)return;if(!e.target.closest?.('.timebar'))return;hold={x:e.clientX,y:e.clientY};
  const b=btnOf(e);if(!b||/\bmoveClip/.test(b.getAttribute('onclick')||''))return;timer=setTimeout(()=>{timer=0;if(!hold)return;held=true;show(b)},450)},true);
addEventListener('pointermove',e=>{if(hold&&!held&&Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>10){const along=Math.abs(e.clientX-hold.x)>Math.abs(e.clientY-hold.y);hold=null;clearTimeout(timer);timer=0;if(along)hint()}},true);
const letGo=()=>{if(!hold)return;hold=null;if(held)hideT=setTimeout(hide,4000);else{clearTimeout(timer);timer=0}};
addEventListener('pointerup',letGo,true);
addEventListener('pointercancel',()=>{if(hold&&!held)hint();letGo()},true);
bar.addEventListener('click',e=>{if(held){held=false;e.preventDefault();e.stopImmediatePropagation()}},true);
bar.addEventListener('contextmenu',e=>{if(held||hold)e.preventDefault()});
// The first two times someone swipes along the tools on a touch screen, a message tells them about it.
function hint(){let n=0;try{n=+localStorage.getItem('tapshop-tool-hint')||0;if(n<2)localStorage.setItem('tapshop-tool-hint',String(n+1))}catch{return}if(n<2)toast('Tip: tap and hold any tool to see what it does.')}
bar.querySelectorAll('button.tb-btn').forEach(about);
})();

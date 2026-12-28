// Shapes & stickers: the 800 moving stickers and the window they're picked from. A sticker is a shape track with shape
// 'stk:<id>' (an id in STK.all) that keeps its own words (st) and colours (sc), plus stickerEdge (white edge, missing =
// the sticker's own) and stickerStill (hold still). Always replace st and sc, never change them in place: Undo keeps the
// old ones. Shapes and emoji from before (shape 'cat:…', 'emoji:…', 'rect'…) still draw and edit as they did; only their
// window is gone. The drawings are sticker-kit.js (helpers and the first 116), sticker-designs.js, sticker-list.js and
// sticker-shapes.js: loaded the first time the window opens or a video needs one, so the editor opens as fast as before.
(()=>{
const FILES=['sticker-kit.js','sticker-designs.js','sticker-list.js','sticker-shapes.js'],SETTLED=1.24,FPS=33;
const isStk=t=>t?.type==='shape'&&String(t.shape).startsWith('stk:'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let by=null,loading=null,dirty=true;

// ---------- The drawings
function load(){if(by)return Promise.resolve();return loading||(loading=(async()=>{
  if(!document.querySelector('link[href="sticker-fonts.css"]')){const l=document.createElement('link');l.rel='stylesheet';l.href='sticker-fonts.css';document.head.appendChild(l)}
  for(const f of FILES)await new Promise((ok,no)=>{const s=document.createElement('script');s.src=f;s.onload=ok;s.onerror=()=>{s.remove();no(new Error('sticker files'))};document.head.appendChild(s)});
  // The first 116 made come last in each group.
  const all=[...STK.all.slice(116),...STK.all.slice(0,116)];for(const s of all){s.t0=[...s.t];s.c0=[...s.c]}STK.list=all;
  by=Object.fromEntries(all.map(s=>[s.id,s]));let due=0;const again=()=>{dirty=true;if(!due)due=setTimeout(()=>{due=0;if(!playing&&!exporting&&graphicTracks.some(isStk))draw()},60)};
  // A picture or a font has arrived.
  STK.onload=again;document.fonts.addEventListener('loadingdone',again);again()})().catch(e=>{loading=null;throw e}))}
const baseOf=t=>by?.[t.shape.slice(4)];
const faceOf=t=>{const b=baseOf(t);return Object.assign(Object.create(b),{t:b.t0.map((w,i)=>t.st?.[i]??w),c:b.c0.map((c,i)=>t.sc?.[i]||c),edge:t.stickerEdge===true&&!b.die?'#ffffff':null,die:t.stickerEdge===false?null:b.die})};
// Each sticker is drawn upright on a canvas of its own first, so turning, mirroring and see-through act on the whole
// sticker. px = how many pixels 100 of its units take.
const sheets={};function paint(face,L,px){const need=px*1.26,q=Math.min(1,1536/need),side=[256,512,768,1024,1536].find(x=>x>=need*q-.01),c=sheets[side]||(sheets[side]=document.createElement('canvas'));
  if(c.width!==side)c.width=c.height=side;const g=c.getContext('2d'),k=px*q/100;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,side,side);g.setTransform(k,0,0,k,side/2,side/2);STK.render(g,face,L);return {c,size:side/q}}

// ---------- On the video
{const base=shapeSize;shapeSize=function(t,w){if(!isStk(t))return base(t,w);const h=t.size*w/1280*2;return {w:h*(t.sx||1),h:h*(t.sy||1),base:h,aspect:1}}}
{const base=shapeReady;shapeReady=function(t){if(!isStk(t))return base(t);if(!by){load().catch(()=>{});return false}return !!baseOf(t)}}
{const base=shapePath;shapePath=function(kind,cx,cy,W,H){if(!String(kind).startsWith('stk:'))return base(kind,cx,cy,W,H);const p=new Path2D();p.rect(cx-W/2,cy-H/2,W,H);return p}}
{const base=shapeLabel;shapeLabel=function(k){return String(k).startsWith('stk:')?by?.[k.slice(4)]?.n||'Sticker':base(k)}}
// The picked sticker keeps moving while the video is paused, past any fade or way in, so its words and colours can be
// judged as they'll be seen.
let liveId=null,liveAt=0,timer=0;
function clock(t,local){if(playing||exporting||veRendering||selectedTextId!==t.id){if(liveId===t.id)liveId=null;return local}
  const now=performance.now()/1000;if(liveId!==t.id){liveId=t.id;liveAt=now-SETTLED}if(calm)return SETTLED;
  if(!timer&&!document.hidden)timer=setTimeout(()=>{timer=0;if(!playing&&!exporting&&selectedTextId===liveId)document.querySelector('dialog[open]')?(liveAt+=.3,timer=setTimeout(()=>{timer=0;draw()},300)):draw()},FPS);
  return now-liveAt}
{const base=drawShapeTrack;drawShapeTrack=function(t,local,w,h){if(!isStk(t))return base(t,local,w,h);if(!shapeReady(t))return;
  const L=clock(t,local);if(liveId===t.id)local=Math.max(0,Math.min(Math.max(local,1),t.length-.5));
  const s=shapeSize(t,w),cx=w*t.x/100,cy=h*t.y/100+(t.animation==='slide'?Math.max(0,1-local/.4)*h*.07:0),fade=t.animation==='fade'?Math.min(1,local/.35,(t.length-local)/.35):1;
  STK.exact=exporting||veRendering;const p=paint(faceOf(t),t.stickerStill?SETTLED:L,Math.max(s.w,s.h));STK.exact=false;
  ctx.globalAlpha*=Math.max(0,Math.min(1,t.opacity??1))*Math.max(0,fade);applyTextMotion(t,local,w,h);ctx.translate(cx,cy);ctx.rotate((t.rotation||0)*Math.PI/180);ctx.scale(t.flipH?-1:1,t.flipV?-1:1);
  const k=Math.max(s.w,s.h);ctx.scale(s.w/k,s.h/k);ctx.drawImage(p.c,-p.size/2,-p.size/2,p.size,p.size)}}
// Before a video is saved: every font, picture and colour its stickers use has to be there, for each moment of them.
async function prepare(){const list=graphicTracks.filter(t=>isStk(t)&&!t.hidden);if(!list.length)return;await load();
  await STK.fonts(list.flatMap(t=>t.st||[]).join(' '));const wait=()=>Promise.race([STK.settled(),new Promise(r=>setTimeout(r,15000))]);
  for(let pass=0;pass<2;pass++){for(const t of list){const b=baseOf(t);if(!b)continue;const f=faceOf(t);STK.exact=true;for(let L=0;L<Math.min(t.length,8);L+=.2)paint(f,L,60);STK.exact=false}await wait()}}
{const base=exportVideo;exportVideo=async function(){try{await prepare()}catch{toast('The stickers couldn’t load. Check your internet and try again.');return}return base.apply(this,arguments)}}

// ---------- Its controls (video-editmenu.js puts them in tabs)
const set=(id,fn,refresh)=>{const t=graphicTracks.find(x=>x.id===id);if(!t||exporting||!baseOf(t))return;fn(t,baseOf(t));if(refresh)renderGraphicTracks();draw()};
const nameFor=(b,words)=>words.join(' ').replace(/\s+/g,' ').trim().slice(0,40)||b.n;
window.stkWord=(id,i,v,done)=>set(id,(t,b)=>{t.st=b.t0.map((w,j)=>j===i?v:t.st?.[j]??w);t.name=nameFor(b,t.st)},done);
window.stkColour=(id,i,v)=>set(id,(t,b)=>{t.sc=b.c0.map((c,j)=>j===i?v:t.sc?.[j]||c)});
window.stkReset=id=>set(id,(t,b)=>{t.st=[...b.t0];t.sc=STK.swap(b,b.c0,pink());t.name=nameFor(b,t.st);delete t.stickerEdge;delete t.stickerStill},true);
{const base=shapeExtraFields;shapeExtraFields=function(t){if(!isStk(t))return base(t);const b=baseOf(t),id=t.id;let own='';
  if(b){const f=faceOf(t),n=f.t.length,pics=b.slots?.length||0,plain=f.c.length-pics;
    own=f.t.map((w,i)=>`<label class="font-field">${n>1?'Words '+(i+1):'Words'}<input type="text" maxlength="60" value="${esc(w)}" oninput="stkWord('${id}',${i},this.value)" onchange="stkWord('${id}',${i},this.value,true)"></label>`).join('')
      +f.c.map((c,i)=>`<label>${i<plain?'Colour'+(plain>1?' '+(i+1):''):'Picture colour'+(pics>1?' '+(i-plain+1):'')}<input type="color" value="${/^#[0-9a-f]{6}$/i.test(c)?c:'#000000'}" oninput="stkColour('${id}',${i},this.value)"></label>`).join('');
    const edge=t.stickerEdge??!!b.die;own+=`<label>White edge<button type="button" class="graphic-toggle" aria-pressed="${edge}" onclick="editGraphic('${id}','stickerEdge',${!edge})">${edge?'On':'Off'}</button></label><label>Moves<button type="button" class="graphic-toggle" aria-pressed="${!t.stickerStill}" onclick="editGraphic('${id}','stickerStill',${!t.stickerStill})">${t.stickerStill?'Off':'On'}</button></label><label>Start over<button type="button" class="graphic-toggle" onclick="stkReset('${id}')">↺ Its own words and colours</button></label>`}
  return vePositionFields(t)+own+`<label>Sticker<button type="button" class="graphic-toggle" onclick="veOpenCatalog('${id}')">🔶 Pick another</button></label>`+veRange(t,'opacity','See-through',0,100,1,Math.round((t.opacity??1)*100),100)}}
// Reopened videos draw their controls before the stickers are here.
const reload=()=>{if(graphicTracks.some(isStk))renderGraphicTracks()};

// ---------- Putting one on the video
const store=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k)||'';v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch{return ''}};
const pink=()=>{const c=store('tapshop-stk-pink');return /^#[0-9a-f]{6}$/i.test(c)?c:''},recent=()=>store('tapshop-stk-recent').split(' ').filter(id=>by[id]);
function add(b){if(exporting)return;store('tapshop-stk-recent',[b.id,...recent().filter(x=>x!==b.id)].slice(0,24).join(' '));
  const look={shape:'stk:'+b.id,st:[...b.t0],sc:STK.swap(b,b.c0,pink()),name:nameFor(b,b.t0),background:false,outline:false,points:null};let t=target&&graphicTracks.find(x=>x.id===target);
  if(t){for(const k of ['inner','innerColor','innerFilled','stickerEdge','stickerStill','textEffect','borderOn'])delete t[k];
    // Its size is its height: a wide old shape becomes a sticker about as wide.
    if(!isStk(t))t.size=Math.min(3000,Math.max(t.size,Math.round(shapeSize(t,canvas.width).w*1280/canvas.width/2)));Object.assign(t,look,{sx:1,sy:1})}
  else{const T=total();createGraphicTrack('shape');t=graphicTracks.at(-1);Object.assign(t,look,{length:4,animation:'none',size:Math.round(Math.min(canvas.width,canvas.height)*.55*640/canvas.width)});
    // It never makes the video longer: near the end it's shorter, at the very end it goes over the last seconds.
    const room=T-t.offset;if(T>.5&&room<.5){t.offset=Math.max(0,Math.round((T-4)*10)/10);t.length=Math.round((T-t.offset)*100)/100}else if(room>=.5&&room<4)t.length=Math.round(room*100)/100}
  selectedTextId=t.id;liveId=t.id;liveAt=performance.now()/1000;try{pickedStrip={kind:'graphic',id:t.id};expandedStrip=null}catch{}
  if(playhead<t.offset||playhead>=t.offset+t.length)seekTimeline(t.offset);renderGraphicTracks();draw();
  if(b.t0.length&&window.veOpenPreviewEditor)veOpenPreviewEditor({kind:'graphic',id:t.id});toast(target?'Sticker changed.':b.t0.length?'Added. Change its words and colours here.':'Added. Double-tap it to change its colours.')}
function drawOwn(){dlg.close();createGraphicTrack('shape');const t=graphicTracks.at(-1);t.name='My own shape';startShapeDraw(t.id,true)}

// ---------- The window
let dlg=null,target=null,cat='sale',query='',raf=0,last=0;const seen=new Set();
const css=document.createElement('style');css.textContent=`#veCatalog{width:min(880px,96vw);max-width:none;height:min(860px,92dvh);max-height:none;padding:0;overflow:hidden}#veCatalog[open]{display:flex;flex-direction:column}#veCatalog::backdrop{background:#0008}
.sk-top{flex:none;padding:8px 14px 0;border-bottom:1px solid var(--ts-border,#8a7aa855)}html body #veCatalog .sk-top h2{margin:0;height:44px;font-size:19px;padding-right:52px;line-height:44px}html body #veCatalog .dialog-x{position:absolute;top:8px;right:10px;left:auto;margin:0;z-index:2;width:44px;height:44px}
.sk-find{display:flex;gap:8px;margin-top:8px}html body #veCatalog input[type=search]{flex:1;min-width:0;min-height:44px;margin:0;padding:0 14px;font-size:16px;border-radius:22px}
.sk-row{display:flex;gap:7px;overflow-x:auto;margin:0 -14px;padding:9px 14px;overscroll-behavior-x:contain;scrollbar-width:none}.sk-row::-webkit-scrollbar{display:none}html body .sk-row button{flex:none;min-height:44px;margin:0;padding:0 14px!important;border-radius:20px!important;font-size:14px;white-space:nowrap}
.sk-pink{flex:none;display:flex;align-items:center;gap:8px;min-height:44px;margin:0;padding:0 8px 0 12px;border-radius:22px;font-size:13px;font-weight:800;line-height:1.1;box-shadow:var(--neu-sm);cursor:pointer}html body .sk-pink input{width:30px;height:30px;min-height:0;padding:0;margin:0;border:0;border-radius:50%;overflow:hidden;background:none}.sk-pink input::-webkit-color-swatch-wrapper{padding:0}.sk-pink input::-webkit-color-swatch{border:0;border-radius:50%}
.sk-body{flex:1;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y pinch-zoom;padding:12px 14px 18px}.sk-body h3{margin:14px 0 8px;font-size:16px}.sk-body h3:first-child{margin-top:0}
.sk-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(94px,1fr));gap:9px}@media(min-width:760px){.sk-grid{grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:11px}}
html body .sk-grid button.sk-card{display:block;margin:0;padding:0!important;min-width:0;overflow:hidden;border-radius:16px!important}.sk-card canvas{display:block;width:100%;aspect-ratio:1;background:#f4e8ee}html.ts-dark .sk-card canvas{background:#1d1620}
.sk-card span{display:block;padding:5px 7px 7px;font-size:12px;font-weight:700;line-height:1.2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.sk-note{padding:28px 6px;text-align:center}.sk-foot{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}html body .sk-foot button{min-height:44px;margin:0}#veCatalog [hidden]{display:none!important}
@media(max-height:520px) and (orientation:landscape){#veCatalog{height:97dvh}.sk-top{display:grid;grid-template-columns:auto 1fr;column-gap:14px;padding-top:6px}.sk-top h2{padding:0;line-height:44px}.sk-find{margin:0 48px 0 0}.sk-row{grid-column:1/-1;padding-block:6px}}`;document.head.appendChild(css);
const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){seen.add(e.target);dirty=true}else{seen.delete(e.target);const c=e.target.firstChild;if(c.width>1)c.width=c.height=1}},{rootMargin:'40px'});
function build(){dlg=document.createElement('dialog');dlg.id='veCatalog';dlg.setAttribute('aria-labelledby','skName');
  dlg.innerHTML=`<button type="button" class="dialog-x" aria-label="Close" title="Close">×</button><div class="sk-top"><h2 id="skName">Shapes &amp; stickers</h2><div class="sk-find"><input type="search" placeholder="🔍 Search: thank you, cart…" aria-label="Search stickers" autocomplete="off"><label class="sk-pink">Swap all pink<input type="color" aria-label="Swap all pink for this colour"></label></div><div class="sk-row"></div></div><div class="sk-body"></div>`;document.body.appendChild(dlg);
  dlg.querySelector('.dialog-x').onclick=()=>dlg.close();dlg.onclick=e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}};
  dlg.addEventListener('close',()=>{cancelAnimationFrame(raf);io.disconnect();seen.clear();dlg.querySelector('.sk-body').replaceChildren()});
  let wait;dlg.querySelector('[type=search]').oninput=e=>{clearTimeout(wait);wait=setTimeout(()=>{query=e.target.value.trim().toLowerCase();fill()},150)};
  const p=dlg.querySelector('.sk-pink input');p.value=pink()||'#ff2e86';p.oninput=()=>{store('tapshop-stk-pink',p.value);recolour()}}
// The colours a sticker is offered in: its own, with the pink swapped if they chose to.
function recolour(){const to=pink();for(const s of STK.list)s.c=STK.swap(s,s.c0,to);const b=dlg.querySelector('.sk-back');if(b)b.hidden=!to;dirty=true}
const found=s=>query.split(/\s+/).every(w=>(s.n+' '+s.t0.join(' ')+' '+(s.a||'')+' '+(s.ds||'')).toLowerCase().includes(w));
function fill(){if(!dlg?.open||!by)return;const row=dlg.querySelector('.sk-row'),body=dlg.querySelector('.sk-body'),used=recent();if(cat==='recent'&&!used.length)cat='sale';
  row.innerHTML=[...(used.length?[['recent','🕘 Recent']]:[]),...STK.cats].map(([k,n])=>`<button type="button" data-cat="${k}" aria-pressed="${!query&&k===cat}">${esc(n)}</button>`).join('');
  row.onclick=e=>{const b=e.target.closest('[data-cat]');if(!b)return;cat=b.dataset.cat;query='';dlg.querySelector('[type=search]').value='';fill()};if(!query)row.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'center'});
  const groups=query?STK.cats.map(([k,n])=>[n,STK.list.filter(s=>s.cat===k&&found(s))]).filter(g=>g[1].length):[['',cat==='recent'?used.map(id=>by[id]):STK.list.filter(s=>s.cat===cat)]];
  io.disconnect();seen.clear();body.scrollTop=0;body.innerHTML=(groups.map(([n,l])=>`${n?`<h3>${esc(n)}</h3>`:''}<div class="sk-grid">${l.map(s=>`<button type="button" class="sk-card" data-id="${s.id}" title="${esc(s.n)}"><canvas width="1" height="1" aria-hidden="true"></canvas><span>${esc(s.n)}</span></button>`).join('')}</div>`).join('')||'<p class="sk-note">No sticker matches that. Try another word.</p>')
    +`<div class="sk-foot"><button type="button" class="sk-back">↺ Back to pink</button><button type="button" class="sk-draw">✏️ Draw my own shape</button></div>`;
  body.querySelectorAll('.sk-card').forEach(c=>io.observe(c));body.onclick=e=>{const c=e.target.closest('.sk-card');if(c){dlg.close();add(by[c.dataset.id])}else if(e.target.closest('.sk-draw'))drawOwn();else if(e.target.closest('.sk-back')){store('tapshop-stk-pink','');dlg.querySelector('.sk-pink input').value='#ff2e86';recolour()}};
  body.querySelector('.sk-draw').hidden=!!target;recolour()}
function tick(now){raf=requestAnimationFrame(tick);if(now-last<FPS-2||calm&&!dirty)return;last=now;dirty=false;const d=Math.max(1.5,Math.min(2.5,devicePixelRatio||1));
  for(const card of seen){const s=by[card.dataset.id],c=card.firstChild,w=Math.round(c.clientWidth*d);if(!w)continue;if(c.width!==w)c.width=c.height=w;const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,w);g.setTransform(w/108,0,0,w/108,w/2,w/2);STK.render(g,s,calm?SETTLED:now/1000+s.id.length*.37)}}
window.veOpenCatalog=async function(id){if(exporting)return;pause();target=id||null;if(!dlg)build();if(!dlg.open)dlg.showModal();const body=dlg.querySelector('.sk-body');
  if(!by){body.innerHTML='<p class="sk-note" role="status">Getting the stickers…</p>';try{await load();reload()}catch{body.innerHTML='<p class="sk-note" role="alert">The stickers couldn’t load. Check your internet, then close this and open it again.</p>';return}}
  if(!dlg.open)return;fill();cancelAnimationFrame(raf);raf=requestAnimationFrame(tick)};
{const base=addGraphicTrack;addGraphicTrack=function(type){return type==='shape'?veOpenCatalog():base(type)}}
{const base=renderGraphicTracks;renderGraphicTracks=function(){if(!by&&graphicTracks.some(isStk))load().then(reload,()=>{});return base.apply(this,arguments)}}
})();

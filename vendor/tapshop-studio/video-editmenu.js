// The editing menu of shapes, stickers, text and effects: the same controls as before, sorted into tabs with plain
// names, showing only what does something right now. Nothing is drawn twice: after every render the controls made by
// renderGraphicTracks (and the sound effect and keyframe buttons other files add) are moved into place, so their
// own handlers keep working. A control is known by the setting it changes (keyOf); one that isn't listed below still
// shows, under "More" in the Place tab. Loaded after every file that adds something to .strip-options.
(()=>{
const picture=t=>t.type==='shape'&&/^(emoji|brand):/.test(t.shape||'');
const kindOf=t=>t.type==='shape'?((t.shape||'').startsWith('stk:')?(t.st?.length?'stk':'stkPlain'):picture(t)?'sticker':'shape'):t.type==='text'?'text':t.type==='effect'?'effect':null;
// Effects that use the effect colour, and ones that bring their own colours.
const USES=new Set(['longShadow','outline','doubleOutline','neon','neonPulse','glow','extrude','highlight','underline','echo','soft']);
const OWN=new Set(['gold','silver','sunset','ocean','rainbow','fire','ice','neon','neonPulse']);
const hasWords=t=>!!String(t.inner||'').trim(),grad=t=>/^#[0-9a-f]{6}$/i.test(t.gradTo||'');
const TABS={words:'🔤 Words',look:'🎨 Look',motion:'✨ Motion',place:'📐 Place'};
const WHEN=['When it shows',[['offset','Starts at (seconds)'],['length','Stays for (seconds)']]];
const MOTION=[['How it comes in',[['animation','Animation','wide'],['sfx']]],WHEN,['Your own movement',[['keys']]]];
const PLACE=size=>[['Where',[['place','Snap to','wide'],['x','Left ↔ right (%)'],['y','Up ↕ down (%)'],['snap','Guide lines while dragging']]],
  ['Size',[...size,['sx','Width (%)'],['sy','Height (%)']]],['Turn and flip',[['rotation','Turn (degrees)'],['flipH','Mirror sideways'],['flipV','Mirror upside down']]],
  ['Layer',[['head']]]];
const FILL=[['gradTo','Solid or gradient'],['gradTo#','Second colour'],['gradAngle','Gradient direction'],['veGradPreset','Ready-made gradients','wide']];
const EFFECT=['Special effect',[['textEffect','Effect','wide'],['effectColor','Effect colour']]];
// The moving stickers (video-stickers.js): with words, and without.
const STKLOOK=[['Sticker',[['stickerEdge','White edge'],['stickerStill','Keeps moving'],['opacity','How solid','wide'],['catalog','Different sticker','wide'],['stkReset','Start over','wide']]]],STKMOTION=[['How it comes in',[['animation','Extra animation','wide'],['sfx']]],...MOTION.slice(1)];
const PLANS={
 shape:{words:[['What it says',[['inner','Words in the shape','wide'],['innerColor','Word colour'],['innerSize','Word size (0 = auto)'],['innerFont','Font','wide'],['innerAlign','Line up','wide'],['innerBold','Bold'],['innerItalic','Italic']]]],
  look:[['Shape',[['outline','Style','wide'],['color',t=>t.outline?'Line colour':'Shape colour'],...FILL,['catalog','Different shape','wide']]],
   ['Border',[['borderOn','Border around it'],['borderColor','Border colour'],['borderW','Border thickness'],['lineStyle','Border line']]],EFFECT,
   ['See-through and backdrop',[['opacity','How solid','wide'],['background','Dark box behind it','wide']]],
   ['+Reshape it yourself',[['points','Move its points'],['drawShape','Draw your own'],['corners','Corners'],['resetShape','Undo reshaping']]]],
  motion:MOTION,place:PLACE([['size','Size']])},
 sticker:{look:[['Sticker',[['catalog','Different sticker','wide'],['logo','Logo'],['stickerEdge','White edge'],['opacity','How solid','wide'],['background','Dark box behind it','wide']]]],motion:MOTION,place:PLACE([['size','Size']])},
 stk:{words:[['What it says',[['stkWord',null,'wide']]],['Colours',[['stkColour']]]],look:STKLOOK,motion:STKMOTION,place:PLACE([['size','Size']])},
 stkPlain:{look:[['Colours',[['stkColour']]],...STKLOOK],motion:STKMOTION,place:PLACE([['size','Size']])},
 text:{words:[['What it says',[['text'],['color','Text colour'],['size','Text size'],['font','Font','wide'],['align','Line up','wide'],['bold','Thickness','wide'],['italic','Italic'],['underline','Underline']]],
   ['+Spacing',[['lineH','Between lines','wide'],['letter','Between letters','wide']]],['+Bend the text',[['warp','Bend with a box'],['clearTextWarp','Undo bending'],['drawPath','Write along a line'],['path','Move the line'],['setPathCorners','Line corners'],['clearTextPath','Back to straight']]]],
  look:[['Colour',FILL],EFFECT,['Box behind the text',[['boxColor','Box','wide'],['boxColor#','Box colour'],['boxOpacity','How solid the box is','wide'],['boxPad','Space around the text','wide'],['boxRadius','Round corners','wide'],['boxBorder','Box border','wide'],['boxBorderW','Border thickness'],['boxBorderColor','Border colour'],['background','Dark box behind each line','wide']]],
   ['See-through',[['opacity','How solid','wide']]]],motion:MOTION,place:PLACE([])},
 effect:{look:[['Effect',[['effect','Effect','wide'],['strength','How strong','wide']]],WHEN,['Your own movement',[['keys']]],['Layer',[['head']]]]}};
// Controls that would do nothing right now stay out of the way.
const idle={
 shape:(k,t)=>k==='effectColor'&&!USES.has(t.textEffect)&&t.animation!=='glowPulse'||k==='shape'||k==='color'&&OWN.has(t.textEffect)||/^gradTo|^gradAngle|^veGrad/.test(k)&&OWN.has(t.textEffect)||/^border/.test(k)&&t.outline&&!t.borderOn||['innerColor','innerSize','innerFont','innerAlign','innerBold','innerItalic'].includes(k)&&!hasWords(t),
 sticker:k=>['color','shape','textEffect','effectColor','outline'].includes(k)||/^grad|^veGrad/.test(k),
 stk:k=>/^(color|shape|textEffect|effectColor|outline|background)$/.test(k)||/^grad|^veGrad/.test(k),
 text:(k,t)=>k==='effectColor'&&!USES.has(t.textEffect)&&t.animation!=='glowPulse'||k==='color'&&OWN.has(t.textEffect)||/^gradTo|^gradAngle|^veGrad/.test(k)&&OWN.has(t.textEffect)||k==='background'&&!!(t.boxColor||(t.boxBorder&&t.boxBorder!=='none')),
 effect:()=>false};
const CALLS={changeTrackFont:'font',vePlace:'place',veSetSnap:'snap',veOpenCatalog:'catalog',startShapeEdit:'points',endShapeEdit:'points',startShapeDraw:'drawShape',setShapeCorners:'corners',resetShapePoints:'resetShape',startTextDraw:'drawPath',veRefreshLogo:'logo'};
const codeOf=x=>x.getAttribute('onchange')||x.getAttribute('oninput')||x.getAttribute('onclick')||'';
function keyOf(label){const x=label.querySelector('input,select,textarea,button');if(!x)return '';const code=codeOf(x),m=/editGraphic\('[^']+','(\w+)'/.exec(code);
  if(m)return m[1]+(x.type==='color'&&['gradTo','boxColor'].includes(m[1])?'#':'');
  if(/startTextEdit\('[^']+','(\w+)'/.test(code))return RegExp.$1;if(/endTextModes/.test(code))return /path/i.test(x.textContent+label.textContent)?'path':'warp';
  const f=/^\s*(?:const |if\()?(\w+)\(/.exec(code)?.[1];return CALLS[f]||f||''}
idle.stkPlain=idle.stk;
const tabOf={};let openMore=new Set();

// A short choice becomes buttons side by side; the menu it came from stays (hidden) and still does the work.
const SEG={outline:['Filled in','Outline only'],background:null,align:null,innerAlign:null,bold:null,boxColor:null};
function segment(label,key){const s=label.querySelector('select');if(!s)return;const box=document.createElement('span');box.className='em-seg';box.setAttribute('role','group');
  const opts=[...s.options];if(key==='background')opts.reverse();
  for(const o of opts){const b=document.createElement('button');b.type='button';b.textContent=SEG[key]?.[[...s.options].indexOf(o)]||(key==='background'?(o.value==='true'?'On':'Off'):o.text);b.setAttribute('aria-pressed',o.selected);b.onclick=e=>{e.preventDefault();s.value=o.value;s.dispatchEvent(new Event('change',{bubbles:true}))};box.appendChild(b)}
  s.hidden=true;s.tabIndex=-1;label.appendChild(box)}
// On or off, said the same way everywhere.
const ONOFF=new Set(['innerBold','innerItalic','italic','underline','borderOn','stickerEdge','stickerStill','flipH','flipV','snap']);
function onOff(label){const b=label.querySelector('button');if(!b)return;const on=b.getAttribute('aria-pressed')==='true';b.classList.add('em-onoff');b.textContent=on?'✓ On':'Off'}
// Sliders say where they are.
function readout(label,key){const r=label.querySelector('input[type=range]');if(!r)return;const o=document.createElement('output'),show=()=>o.textContent=key==='strength'?Math.round(r.value*100)+'%':['opacity','boxOpacity'].includes(key)?r.value+'%':r.value;show();r.addEventListener('input',show);label.firstChild.after(o)}
// Words in a shape can have more than one line, and the word settings show up once there are words.
function wordBox(label,t){const i=label.querySelector('input');if(!i)return;const a=document.createElement('textarea');a.rows=2;a.value=t.inner||'';a.placeholder='Type here';a.setAttribute('oninput',i.getAttribute('oninput'));const had=hasWords(t);
  a.addEventListener('change',()=>{if(had!==hasWords(t))renderGraphicTracks()});i.replaceWith(a)}

function arrange(box,t){const kind=kindOf(t),fields=box.querySelector('.extra-track-fields');
  if(!kind||!fields)return;const parts=new Map(),put=(k,el)=>{if(!parts.has(k))parts.set(k,[]);parts.get(k).push(el)};
  let menu=box.querySelector(':scope>.em');
  if(menu){for(const [cls,k] of [['sfx-pick','sfx'],['pro-quick','keys']]){const el=box.querySelector(':scope>.'+cls),to=menu.querySelector(`[data-slot="${k}"]`);if(el&&to){to.appendChild(el);to.closest('.em-g').hidden=false}}return}
  for(const l of [...fields.children])put(keyOf(l),l);
  const text=box.querySelector(':scope>.graphic-text');if(text){text.placeholder='Type your text';put('text',text)}
  const head=box.querySelector(':scope>.extra-track-head');if(head){head.querySelectorAll('b,span').forEach(x=>x.remove());head.querySelectorAll('button').forEach(b=>{const c=codeOf(b);if(/raise/.test(c))b.textContent='⬆ Bring to front';if(/lower/.test(c))b.textContent='⬇ Send to back';if(/hidden/.test(c))b.textContent=t.hidden?'👁 Show':'🙈 Hide'});put('head',head)}
  const plan=PLANS[kind],tabs=Object.keys(plan);menu=document.createElement('div');menu.className='em em-'+kind;
  // A shape with no words opens on its look.
  let on=tabOf[kind];if(!tabs.includes(on))on=kind==='shape'&&!hasWords(t)?'look':tabs[0];
  if(tabs.length>1){const bar=document.createElement('div');bar.className='em-tabs';bar.setAttribute('role','tablist');for(const k of tabs){const b=document.createElement('button');b.type='button';b.textContent=TABS[k];b.dataset.tab=k;b.setAttribute('role','tab');b.setAttribute('aria-selected',k===on);b.onclick=()=>{tabOf[kind]=k;menu.querySelectorAll('.em-page').forEach(p=>p.hidden=p.dataset.page!==k);bar.querySelectorAll('button').forEach(x=>x.setAttribute('aria-selected',x===b));const sc=menu.closest('.pv-body');if(sc)sc.scrollTop=0};bar.appendChild(b)}menu.appendChild(bar)}
  const group=(page,title,items)=>{const more=title[0]==='+',g=document.createElement(more?'details':'section');g.className='em-g';const h=document.createElement(more?'summary':'h4');h.textContent=more?title.slice(1):title;g.appendChild(h);
    if(more){const id=kind+title;g.open=openMore.has(id);g.addEventListener('toggle',()=>openMore[g.open?'add':'delete'](id))}
    const grid=document.createElement('div');grid.className='em-grid';g.appendChild(grid);let n=0;
    for(const [k,name,wide] of items){if(k==='sfx'||k==='keys'){const slot=document.createElement('div');slot.dataset.slot=k;slot.className='em-wide';grid.appendChild(slot);if(k==='keys'&&!box.querySelector(':scope>.pro-quick'))g.dataset.wait='';const el=box.querySelector(k==='sfx'?':scope>.sfx-pick':':scope>.pro-quick');if(el){slot.appendChild(el);n++}continue}
      for(const el of parts.get(k)||[]){if(idle[kind](k,t))continue;
        if(el.tagName==='LABEL'){const nm=typeof name==='function'?name(t):name;if(nm&&el.firstChild)el.firstChild.nodeType===3?el.firstChild.textContent=nm:el.prepend(nm);if(k==='inner')wordBox(el,t);if(k in SEG)segment(el,k);if(ONOFF.has(k))onOff(el);readout(el,k);const nb=el.querySelector('input[type=number]');if(nb&&nb.value)nb.value=Math.round(nb.value*100)/100}
        if(wide||el.tagName!=='LABEL')el.classList.add('em-wide');grid.appendChild(el);n++}
      if(!idle[kind](k,t))parts.delete(k)}
    if(OWN.has(t.textEffect)&&(title==='Shape'||title==='Colour')){const p=document.createElement('p');p.className='em-note em-wide';p.textContent='This special effect brings its own colours. Pick “Plain” under Special effect to choose yours.';grid.appendChild(p);n++}
    g.hidden=!n;page.appendChild(g)};
  for(const k of tabs){const page=document.createElement('div');page.className='em-page';page.dataset.page=k;page.hidden=k!==on;for(const [title,items] of plan[k])group(page,title,items);menu.appendChild(page)}
  const left=[...parts].filter(([k])=>!idle[kind](k,t));if(left.length)group(menu.lastElementChild,'More',left.map(([k])=>[k]));
  fields.hidden=true;fields.replaceChildren();box.appendChild(menu)}

function arrangeAll(){for(const row of document.querySelectorAll('#graphicTracks>.strip-row')){const t=graphicTracks.find(x=>x.id===row.dataset.trackid),box=row.querySelector(':scope>.strip-options');if(t&&box)arrange(box,t)}
  // The one that's open on the preview, too (its options live in the pop-up).
  const pb=document.querySelector('.pv-pop .strip-options'),id=document.querySelector('.pv-pop')?.dataset.id,t=id&&graphicTracks.find(x=>x.id===id);if(pb&&t)arrange(pb,t)}
{const base=renderGraphicTracks;renderGraphicTracks=function(){const r=base.apply(this,arguments);arrangeAll();return r}}
{const base=decorateStrips;decorateStrips=function(){const r=base.apply(this,arguments);arrangeAll();return r}}

// On a computer too, a double-tap on a strip opens the menu over the editor: under the timeline it was mostly hidden.
window.veStripMenu=(kind,id)=>{const t=kind==='graphic'&&graphicTracks.find(x=>x.id===id);if(!t||!kindOf(t)||!window.veOpenPreviewEditor)return false;show(t);return true};
{const base=selectStrip;selectStrip=function(kind,id){return veStripMenu(kind,id)||base.apply(this,arguments)}}
function show(t){expandedStrip=null;hideSplit();if(!(playhead>=t.offset&&playhead<t.offset+t.length))seekTimeline(t.offset+Math.min(.5,t.length/2));if(t.type!=='effect')selectedTextId=t.id;veOpenPreviewEditor({kind:'graphic',id:t.id})}

const st=document.createElement('style');st.textContent=`.em{font-size:13px}.em [hidden]{display:none!important}
.em-tabs{position:sticky;top:-4px;z-index:2;display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:4px;padding:4px;margin:0 0 12px;border-radius:14px;background:var(--ts-soft,#25252c)}
html body .em .em-tabs button:not(#_):not(#_){min-height:44px;padding:4px 2px!important;border:0!important;border-radius:10px!important;background:transparent!important;box-shadow:none!important;color:inherit!important;font-weight:700;font-size:13px;white-space:nowrap}
html body .em .em-tabs button[aria-selected=true]:not(#_):not(#_){background:var(--ts-pink,#e3125c)!important;color:#fff!important}
.em-g{margin:0 0 14px;padding:0 0 14px;border-bottom:1px solid var(--ts-border,#8a7aa833)}.em-g:last-child{border-bottom:0;margin-bottom:0;padding-bottom:4px}
.em-g>h4,.em-g>summary{margin:0 0 9px;font-size:14px;font-weight:800;line-height:1.3}.em-g>summary{cursor:pointer;min-height:44px;display:flex;align-items:center;margin:0}.em-g>summary::before{content:'▸';margin-right:8px;color:var(--ts-pt,#bf0b4b)}.em-g[open]>summary::before{content:'▾'}
.em-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 10px;align-items:end}.em-grid>.em-wide{grid-column:1/-1}
html body .em-grid>label{display:flex;flex-direction:row;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:5px 8px;width:auto;min-width:0;margin:0;font-size:12.5px;line-height:1.3;color:inherit}
html body .em-grid>label>:is(input,select,textarea,button,span){flex:1 0 100%;width:100%;min-width:0;box-sizing:border-box;margin:0}
html body .em-grid>label>:is(input:not([type=range]):not([type=checkbox]),select,button){height:44px;min-height:44px;font-size:16px}html body .em-grid>label>button{font-size:14px}
html body .em-grid textarea{width:100%;min-height:64px;margin:0;font-size:16px;box-sizing:border-box}
html body .em-grid>label>input[type=range]{height:32px;accent-color:var(--ts-pink,#e3125c)}.em-grid output{font-weight:700;color:var(--ts-muted,#a1a1ad)}
html body .em-grid>label>.em-seg,html body .em-grid .ve-gbtns{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:6px}
html body .em-grid :is(.em-seg,.ve-gbtns) button{min-height:44px;margin:0;padding:4px!important;font-size:13px;border-radius:10px!important}
html body .em-grid :is(.em-seg button[aria-pressed=true],.ve-gb.on,label>.graphic-toggle[aria-pressed=true]):not(#_):not(#_){background:color-mix(in srgb,var(--ts-pink,#e3125c) 15%,transparent)!important;border-color:var(--ts-pink,#e3125c)!important;box-shadow:inset 0 0 0 1px var(--ts-pink,#e3125c)!important}
html body .em-grid .ve-posrow>span:not(.em-seg){display:grid;grid-template-columns:repeat(6,1fr);gap:6px}html body .em-grid .ve-posrow button{min-height:44px;margin:0;padding:0!important;font-size:18px}
html body .em .extra-track-head{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0;padding:0}html body .em .extra-track-head button{min-height:44px;margin:0;font-size:13px}
.em .sfx-pick{border:0;padding:0;margin:0}.em .sfx-pick select,html body .em .sfx-pick button{height:44px;min-height:44px}html body .em .sfx-pick button{width:48px}.em .sfx-pick select{font-size:16px}.em .pro-quick{margin:0}html body .em .pro-quick button{min-height:44px}
.em-note{margin:0;font-size:12.5px;opacity:.75}
.pv-pop.em-pop{height:min(54dvh,560px);max-height:none}
@media(min-width:1000px) and (min-height:560px){.pv-pop.em-pop{left:auto;right:18px;top:62px;bottom:auto;transform:none;width:360px;height:auto;max-height:calc(100dvh - 82px);animation:none}}
@media(max-height:520px) and (orientation:landscape){.pv-pop.em-pop{left:auto;right:6px;top:6px;bottom:6px;transform:none;width:min(400px,52vw);height:auto;animation:none}}`;document.head.appendChild(st);
renderGraphicTracks();
})();

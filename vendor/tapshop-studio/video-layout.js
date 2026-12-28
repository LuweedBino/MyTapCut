// Small screens: the whole editor fits on one screen, so nobody has to scroll up or down to reach a part of it.
// Upright phones stack preview → play row → tools → timeline; phones on their side put the preview left and the
// tools and timeline right. Only the timeline's own rows scroll. A strip's editing menu opens as a sheet over the
// timeline (video-frame.js's pop-up) instead of unfolding inside it. The start screen turns into short pages
// (home → quick makers / 1-2-3 steps / tips) with a ← Back, instead of one long scroll. Loaded last.
(()=>{
const SMALL='(max-width:750px)',FLAT='(max-height:520px) and (orientation:landscape)';
const small=matchMedia(SMALL),flat=matchMedia(FLAT),compact=()=>small.matches||flat.matches;
window.veCompact=compact;
// The page can be pinch-zoomed anywhere. Inside the dashboard the zoom belongs to the page around the iframe.
window.veZoomed=()=>{try{const w=window.parent!==window?window.parent:window;return (w.visualViewport?.scale||1)>1.02}catch{return false}};

// Pinching to zoom starts with one finger, which may already have begun dragging a video, text or strip. When the
// second finger lands (anywhere), that drag stops and everything goes back to how it was before the first one touched.
// `before` belongs to the finger that's down now: it's dropped when that finger lifts, so a pinch never takes back an
// earlier tap (such as a new spot picked on the ruler). A second finger never starts anything itself.
{let before=null;const hosts=[canvas,document.querySelector('.tracks')].filter(Boolean),hostOf=e=>hosts.find(h=>h.contains(e.target));
  window.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;const host=hostOf(e);
    if(!e.isPrimary){if(host)e.stopPropagation();return}
    before=host?{host,st:editState(),n:history.length,at:performance.now(),head:playhead}:null},true);
  window.addEventListener('pointerup',e=>{if(e.pointerType==='touch'&&e.isPrimary)before=null},true);
  for(const t of ['touchend','touchcancel'])window.addEventListener(t,e=>{if(!e.touches.length)before=null},{passive:true,capture:true});
  window.addEventListener('touchstart',e=>{if(e.touches.length<2||!before||exporting)return;const b=before;before=null;if(performance.now()-b.at>1500)return;
    playheadDrag=false;b.host.dispatchEvent(new PointerEvent('pointercancel',{bubbles:true,pointerType:'touch'}));
    const now=editState();if(now.s!==b.st.s||now.extra.some(([t,o],i)=>{const was=b.st.extra[i]?.[1];return !was||['x','y','scale','offset','start','end'].some(k=>o[k]!==was[k])})){history.length=Math.min(history.length,b.n);restoreEdit(b.st)}
    if(Math.abs(playhead-b.head)>.01)seekTimeline(b.head)},{passive:true,capture:true})}

const both=`
html,body{height:100%;overflow:hidden!important;overscroll-behavior:none}
html body header.top.vt-bar{height:40px!important}
html body header.top.vt-bar .vl-start{display:none!important}
html body .layout{height:calc(100vh - 40px)!important;height:calc(100dvh - 40px)!important;min-height:0!important;overflow:hidden!important}
html body .layout .panel-divider,html body .layout .panel{display:none!important}
html body .layout>.preview{min-width:0!important;min-height:0!important;height:auto!important;padding:4px 8px 0!important}
html body .canvaswrap{padding:2px!important}html body .canvaswrap canvas{max-width:calc(100% - 4px)!important;max-height:calc(100% - 4px)!important}
html body .transport{padding:3px 0 5px!important;gap:8px!important;flex-wrap:nowrap!important}
html body .transport button{width:46px;height:40px;padding:0!important;flex:none}
html body .transport #aspect{margin-left:auto;height:40px;padding:0 6px!important;font-size:12px!important;max-width:104px}
html body .transport #time{font-size:12px;white-space:nowrap}html body .transport #status{display:none}
html body .scrubber{height:22px;flex:none}
html body .layout>.timeline{min-height:0!important;overflow:hidden!important}
html body .timebar{padding:3px 6px 4px!important}html body .timebar .tb-lab{display:none}html body .timebar .tb-sec{padding:0 6px}
html body .timeline .tracks{--tl-top:4px;padding-bottom:4px!important}
`;
const st=document.createElement('style');st.textContent=`
@media (pointer:coarse){html body header.top.vt-bar :is(.vt-row1,.vt-end)>button{height:34px!important;position:relative;overflow:visible!important}html body header.top.vt-bar #vtMore{width:44px!important;align-items:center;line-height:1!important}
html body header.top.vt-bar :is(.vt-row1,.vt-end)>button::after{content:'';position:absolute;inset:-4px -2px -7px}
html body .transport button{position:relative;overflow:visible!important}html body .transport button::after{content:'';position:absolute;inset:-4px -2px}}
html body .previewtop{display:none!important}html body .preview{padding-top:8px;padding-bottom:4px}html body .transport #aspect{height:34px;padding:0 8px!important}html body .canvaswrap{padding:6px}html body .canvaswrap canvas{max-width:calc(100% - 12px);max-height:calc(100% - 12px)}
@media ${SMALL}{${both}
html body .layout{display:flex!important;flex-direction:column!important}
html body .layout>.preview{flex:1 1 0!important;order:0}
html body .layout>.timeline{flex:0 0 clamp(172px,36%,300px)!important;height:auto!important;order:1}}
@media ${FLAT}{${both}
html body .layout{display:flex!important;flex-direction:row!important}
html body .layout>.preview{flex:0 0 44%!important;order:0}
html body .layout>.timeline{flex:1 1 0!important;height:auto!important;order:1;border-top:0!important;border-left:1px solid var(--ts-border,#8883)}}
`;document.head.appendChild(st);

// At the very end no clip is under the playhead any more, so the preview would go black: keep showing the last picture.
{const base=draw;draw=function(){const T=playhead,end=total();if(exporting||playing||!(end>0)||T<end-.001)return base.apply(this,arguments);
  playhead=Math.max(0,end-1/30);try{return base.apply(this,arguments)}finally{playhead=T}}}

// The frame-shape menu sits in the play row at every size, so the preview gets the space its title row used.
{const aspect=document.getElementById('aspect'),play=document.querySelector('.transport');if(aspect&&play)play.appendChild(aspect)}
// Inside the dashboard its own slim header already has ⌂ Start, so the bar's copy makes room for the name on phones.
{let inside=false;try{inside=window.parent!==window&&window.parent.location.origin===location.origin}catch{}
 if(inside)document.querySelectorAll('header.top button').forEach(b=>{if(/Start/.test(b.textContent)&&!b.getAttribute('onclick'))b.classList.add('vl-start')})}

// Double-tap a strip: its menu opens as a sheet, because there's no room for it inside the timeline.
// toggleStripMenu and selectStrip are the two ways in (double-tap, Enter).
{const base=selectStrip;selectStrip=function(kind,id){if(compact()&&window.veOpenPreviewEditor){expandedStrip=null;const m=stripModel(kind,id);if(!m)return;if(kind==='main'){selected=m.i;inspector()}
  if(!(playhead>=m.offset&&playhead<m.offset+m.length))seekTimeline(m.offset+Math.min(.5,m.length/2));veOpenPreviewEditor({kind,id});return}return base.apply(this,arguments)};
 const tap=tapStrip;tapStrip=function(kind,id){if(!compact())return tap.apply(this,arguments);const now=performance.now(),dbl=lastTap.id===id&&now-lastTap.t<400;if(!dbl)return tap.apply(this,arguments);lastTap={id:null,t:0};selectStrip(kind,id)}}

// ---------- The start screen as short pages ----------
const start=document.getElementById('veStart');if(!start)return;
const css=document.createElement('style');css.textContent=`
#veStart .vl-back,#veStart .vl-tabs,#veStart .vl-tipbtn{display:none}
@media ${SMALL},${FLAT}{
#veStart .vs-wrap{padding:10px 14px 14px;min-height:100%;box-sizing:border-box;display:flex;flex-direction:column}
#veStart .vs-top{margin-bottom:6px;flex:none}#veStart h1{font-size:23px;margin:0 0 8px;flex:none}
#veStart[data-page=home] :is(#vsQuick,#vsSteps,.vs-tipsec),#veStart:not([data-page=home]) :is(h1,.vs-lead,#vsRecentSec){display:none!important}
#veStart[data-page=quick] :is(#vsSteps,.vs-tipsec),#veStart[data-page=steps] :is(#vsQuick,.vs-tipsec),#veStart[data-page=tips] :is(#vsQuick,#vsSteps){display:none!important}
#veStart:not([data-page=home]) .vl-back,#veStart[data-page=home] .vl-tipbtn{display:inline-flex}
#veStart .vs-lead{margin:0 0 10px;padding:10px}#veStart .vs-intro{margin:0 0 8px;font-size:13.5px}#veStart .vs-paths button{padding:10px 12px!important}
#veStart .vs-pt small{font-size:12px}#veStart .vs-recentlink{display:none!important}
#veStart #vsRecentSec{margin:0;padding:8px 12px}#veStart #vsRecentSec>h2{margin:0 0 6px!important;font-size:15px}#veStart #vsRecentSec>.vs-help{display:none}
#veStart .vs-rec{width:104px!important;padding:6px!important}#veStart .vs-rec .th{height:76px!important}#veStart .vs-rec b{margin-top:5px!important;font-size:12px!important}
#veStart :is(#vsQuick,#vsSteps,.vs-tipsec){margin:0!important;padding:8px 12px 12px!important}
#veStart #vsQuick{gap:8px!important}#veStart #vsQuick .vs-qh h2{margin:2px 0 0!important}#veStart #vsQuick .vs-reviews{padding:10px 12px!important}#veStart #vsQuick .vs-qh .vs-help{display:none}#veStart #vsQuick .vs-reviews{font-size:12px;line-height:1.3}#veStart #vsQuick .vs-reviews .ag-star{padding:6px 9px!important;margin-top:6px!important}#veStart .vs-drop{padding:14px 12px}
#veStart .vl-tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:8px 0 4px}#veStart .vl-tabs button{padding:9px 4px!important;font-size:13px}
#veStart #vsSteps>.vs-qh{display:none}#veStart #vsSteps .vl-step>h2{margin:10px 0 2px!important;font-size:16px}#veStart #vsSteps .vl-step>.vs-help{margin-bottom:8px;font-size:12.5px}
#veStart #vsSteps[data-step="1"] .vl-step:not([data-n="1"]),#veStart #vsSteps[data-step="2"] .vl-step:not([data-n="2"]),#veStart #vsSteps[data-step="3"] .vl-step:not([data-n="3"]){display:none}
#veStart .vs-plat{min-height:50px!important;padding:7px 9px!important}#veStart .vs-plat small{font-size:10.5px}#veStart .vs-plats{gap:7px}@media(max-height:560px){#veStart .vs-tpls{grid-auto-columns:78px!important}#veStart .vs-file,#veStart .vs-file .th{width:66px}#veStart .vs-file .th{height:88px}#veStart .vs-files{padding-top:8px}#veStart .vs-plat small{display:none}#veStart #vsQuick .vs-reviews{padding:7px 12px!important}#veStart #vsQuick .vs-reviews>span:not(.ag-star){display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden}#veStart .vs-plat{min-height:44px!important}}
#veStart .vs-tpls{grid-auto-columns:clamp(84px,17vh,130px)!important}#veStart .vs-tpl small{display:none}#veStart .vs-tpl b{font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#veStart:not([data-page=steps]) .vs-go{display:none}
#veStart .vs-go{padding:6px 14px calc(9px + env(safe-area-inset-bottom))}#veStart .vs-go .in{flex-wrap:wrap;gap:4px 10px}#veStart .vs-go .sum{min-height:30px;display:flex;align-items:center;gap:4px;flex-wrap:wrap}#veStart .vs-go .primary{flex:1 0 100%;max-width:none;min-height:46px;padding:10px 14px}html body #veStart #vsSkip{padding:4px 0!important}
html body #veStart .vl-tabs button[aria-pressed=true]{background:color-mix(in srgb,var(--ts-pink,#e3125c) 13%,transparent)!important;border-color:var(--ts-pink,#e3125c)!important;color:inherit!important;box-shadow:0 0 0 1px var(--ts-pink,#e3125c)!important}
html body #veStart .vl-tabs button.ok:not([aria-pressed=true]){color:#16a34a!important;border-color:#16a34a!important}
#veStart[data-page=steps] .vs-wrap{padding-bottom:104px}
}
@media ${FLAT}{#veStart .vs-wrap{padding-top:6px}#veStart .vs-top{margin-bottom:4px}#veStart .vs-paths{display:grid;grid-template-columns:repeat(3,1fr)}#veStart .vs-paths .vs-or,#veStart .vs-pa{display:none}#veStart h1{font-size:19px;margin-bottom:4px}
#veStart #vsQuick{grid-template-columns:repeat(3,1fr)!important}#veStart #vsQuick .vs-qh{display:none}#veStart #vsQuick .vs-reviews{align-items:flex-start}#veStart #vsRecentSec>h2{display:none}
#veStart .vl-tabs{margin:0 0 4px}#veStart .vl-tabs button{padding:6px 4px!important}#veStart #vsSteps .vl-step>h2,#veStart #vsSteps .vl-step>.vs-help{display:none}#veStart .vs-drop .big,#veStart .vs-drop p{display:none}#veStart .vs-drop{padding:7px!important}#veStart .vs-files{padding:5px 2px 0}#veStart .vs-file,#veStart .vs-file .th{width:52px!important}#veStart .vs-file .th{height:58px!important}#veStart .vs-file small,#veStart .vs-file .k{display:none}
#veStart .vs-cats{padding-bottom:6px}#veStart .vs-cats button{padding:5px 11px!important}#veStart .vs-tpls{grid-auto-columns:clamp(52px,20vh,90px)!important}#veStart .vs-tpl b{display:none}#veStart .vs-go{padding-top:5px;padding-bottom:5px}#veStart .vs-go .in{flex-wrap:nowrap}#veStart .vs-go .primary{flex:none;max-width:60%;min-height:38px;padding:7px 16px}#veStart[data-page=steps] .vs-wrap{padding-bottom:50px}}
`;document.head.appendChild(css);
const steps=document.getElementById('vsSteps');
if(steps){ // Wrap each numbered step so one can show at a time.
  let box=null;for(const el of [...steps.children]){if(el.tagName==='H2'){box=document.createElement('div');box.className='vl-step';box.dataset.n=String(steps.querySelectorAll('.vl-step').length+1);el.before(box)}if(box)box.appendChild(el)}
  const tabs=document.createElement('div');tabs.className='vl-tabs';tabs.innerHTML='<button type="button" data-n="1">1 · Shape</button><button type="button" data-n="2">2 · Clips</button><button type="button" data-n="3">3 · Template</button>';steps.prepend(tabs);
  // video-start.js keeps track of the step and calls this whenever it, or what's finished, changes.
  const names=['Shape','Clips','Template'];
  window.veStepShown=(n,done)=>{steps.dataset.step=n;tabs.querySelectorAll('button').forEach((b,i)=>{b.setAttribute('aria-pressed',String(i+1===n));b.classList.toggle('ok',!!done[i+1]);b.textContent=(done[i+1]?'✓ ':(i+1)+' · ')+names[i]})};
  window.veStepShown(1,{});tabs.onclick=e=>{const b=e.target.closest('button');if(b)veGoStep(+b.dataset.n)}}
const top=start.querySelector('.vs-top');
const go=page=>{start.dataset.page=page;start.scrollTop=0};go('home');
if(top){const back=document.createElement('button');back.type='button';back.className='vl-back';back.textContent='← Back';back.onclick=()=>go('home');top.prepend(back);
  const tips=document.createElement('button');tips.type='button';tips.className='vl-tipbtn';tips.textContent='💡 Tips';tips.onclick=()=>go('tips');top.prepend(tips)}
start.querySelector('.vs-paths')?.addEventListener('click',e=>{const p=e.target.closest('[data-path]')?.dataset.path;if(compact()&&(p==='quick'||p==='steps')){go(p);e.stopImmediatePropagation();if(p==='steps')veGoStep(+steps.dataset.step||1)}},true);
new MutationObserver(()=>{if(!start.hidden)go('home')}).observe(start,{attributes:true,attributeFilter:['hidden']});
})();

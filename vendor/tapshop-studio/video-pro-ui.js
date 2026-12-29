// The Magic tools' buttons and panels: Transitions, Keyframes, Speed, Green screen, Cut out, Mask and Mix.
// Each opens in the timeline's own place, so the preview stays in view while you change things (on phones too).
// What they switch on is worked out and drawn by video-pro.js. Loaded before video-toolbar.js, which files the buttons.
(()=>{
const P=VePro,host=document.querySelector('.timeline'),bar=document.querySelector('.timebar');if(!host||!bar)return;
const h=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// Cut out has a drawn icon (the #icCutOut symbol in video.html), so tool icons are HTML, not plain text.
const CUT_IC='<svg class="ic-cut" aria-hidden="true"><use href="#icCutOut"/></svg>';
const TOOLS={trans:['🔀','Transitions'],keys:['💠','Keyframes'],speed:['⏩','Speed'],green:['🟩','Green screen'],cut:[CUT_IC,'Cut out'],mask:['🎭','Mask'],mix:['🎨','Mix']};
const css=document.createElement('style');css.textContent=`
.pro-panel{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;background:var(--ts-surface,#1b1922);color:var(--ts-text,#f4f1f7);font:13px/1.35 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.pro-panel[hidden]{display:none!important}.timeline.pro-open>*:not(.pro-panel){display:none!important}
.pro-head{display:flex;align-items:center;gap:8px;padding:6px 10px;border-bottom:1px solid var(--ts-border,#8883);flex:none}
.pro-head b{font-size:15px;white-space:nowrap}.pro-head small{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px}
html body .pro-panel button{min-height:34px;padding:6px 12px!important;border-radius:999px!important;font-size:13px;white-space:nowrap;margin:0}
html.ts body .pro-panel button:not(#_)[aria-pressed=true]{background:var(--ts-primary)!important;color:var(--ts-on-primary)!important;border-color:var(--ts-primary)!important}
html.ts body .pro-panel button.pro-done:not(#_){background:var(--ts-pink,#e3125c)!important;border-color:var(--ts-pink,#e3125c)!important;color:#fff!important;font-weight:800}
.pro-body{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:8px 10px 12px;display:flex;flex-direction:column;gap:9px}
.pro-row{display:flex;gap:7px;align-items:center;flex:none}.pro-row.wrap{flex-wrap:wrap}
.pro-row.go{overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:none;padding:2px;margin:-2px;-webkit-overflow-scrolling:touch}.pro-row.go::-webkit-scrollbar{display:none}.pro-row.go>*{flex:none}
.pro-lab{font-size:11px;font-weight:700;opacity:.65;flex:none}
.pro-sl{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:6px 14px;flex:none}
html body .pro-panel label.pro-s{display:grid;grid-template-columns:1fr auto;gap:0 6px;margin:0;font-size:12px;font-weight:600;color:inherit;align-items:center}
.pro-s input[type=range]{grid-column:1/-1;width:100%;margin:0;height:24px;accent-color:var(--ts-pink,#e3125c)}.pro-s output{font-weight:700;color:var(--ts-pt,#bf0b4b);font-variant-numeric:tabular-nums}
html body .pro-panel label.pro-c{display:flex;align-items:center;gap:8px;margin:0;font-size:12px;font-weight:600;color:inherit;flex:none}.pro-c input[type=color]{width:42px;height:30px;margin:0;padding:2px}
html body .pro-panel label.pro-t{display:flex;align-items:center;gap:7px;margin:0;font-size:12.5px;font-weight:600;color:inherit;flex:none;min-height:34px;cursor:pointer}.pro-t input{width:20px;height:20px;margin:0;accent-color:var(--ts-pink,#e3125c)}
.pro-note{font-size:12.5px;opacity:.75;margin:0;flex:none}
html body .pro-panel button.pro-card{display:flex;flex-direction:column;align-items:center;gap:3px;padding:4px!important;border-radius:12px!important;width:92px;font-size:11px;font-weight:600;min-height:0}
.pro-card span{max-width:84px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pro-card small{display:block;font-size:10px;font-weight:500;line-height:1.2;opacity:.75}
.pro-card canvas,.pro-card i{display:grid;place-items:center;width:82px;height:48px;border-radius:8px;background:#0003;font-style:normal;font-size:20px}
html.ts body .pro-panel button.pro-card:not(#_):not(#_)[aria-pressed=true]{background:color-mix(in srgb,var(--ts-pink,#e3125c) 13%,transparent)!important;color:inherit!important;border-color:var(--ts-pink,#e3125c)!important;box-shadow:0 0 0 1px var(--ts-pink,#e3125c)!important}
@media(pointer:fine){.pro-row.go.pro-trs{flex-wrap:wrap;max-height:250px;overflow-y:auto;scrollbar-width:thin}}
html body .pro-panel input.pro-w{width:170px;min-height:34px;margin:0;padding:6px 10px;font-size:16px}html body .pro-panel input.pro-tc{width:44px;height:36px;margin:0;padding:2px;flex:none}
.pro-lane{position:relative;height:34px;border-radius:9px;background:var(--ts-hover,#8882);flex:1;min-width:120px;cursor:pointer;touch-action:pan-y pinch-zoom}
.pro-lane i{position:absolute;top:0;bottom:0;width:2px;background:var(--ts-pink,#e3125c);margin-left:-1px;pointer-events:none}
.pro-dia{position:absolute;top:50%;width:14px;height:14px;transform:translate(-50%,-50%) rotate(45deg);background:#ffd84d;border:2px solid #0008;border-radius:3px;pointer-events:none}.pro-dia.on{background:var(--ts-pink,#e3125c);border-color:#fff}
.pro-graph{width:100%;height:clamp(110px,20vh,170px);border-radius:12px;background:var(--ts-hover,#8882);flex:none;touch-action:pinch-zoom;cursor:pointer}
.pro-prog{height:10px;border-radius:9px;background:#8883;overflow:hidden;flex:1}.pro-prog i{display:block;height:100%;width:0;background:var(--ts-pink,#e3125c)}
.pro-picking canvas#canvas{cursor:crosshair!important;outline:3px solid var(--ts-pink,#e3125c)}
.cut-btn{position:absolute;top:50%;transform:translate(-50%,-50%);z-index:4;display:grid;place-items:center;cursor:pointer}
html body button.cut-btn{width:20px;height:20px;min-height:0;padding:0!important;border-radius:6px!important;border:1.5px solid #fff!important;color:#17171c!important;font:800 12px/1 system-ui;box-shadow:0 1px 5px #0008}
@media(pointer:coarse){html body button.cut-btn{width:26px;height:22px}}
.duration-strip .kf-dot{position:absolute;bottom:1px;width:7px;height:7px;transform:translateX(-50%) rotate(45deg);background:#ffd84d;border:1px solid #0009;pointer-events:none;z-index:2}
@media(max-width:750px){html body .layout>.timeline.pro-open{flex-basis:clamp(248px,57%,470px)!important}
html body .layout:has(>.timeline.pro-open) .transport{display:none!important}
.pro-sl{grid-template-columns:repeat(auto-fit,minmax(104px,1fr));gap:4px 12px}html body .pro-panel label.pro-s{font-size:11.5px}.pro-body{gap:7px;padding-top:7px}}
.pro-quick{display:flex;flex-wrap:wrap;gap:6px;flex-basis:100%;margin:2px 0 10px}html body .pro-quick button{padding:7px 11px!important;font-size:12px;border-radius:999px!important}
`;document.head.appendChild(css);

const panel=document.createElement('section');panel.className='pro-panel';panel.hidden=true;host.appendChild(panel);
let tool=null,item=null,armed=false,cutK=0,cat='All',tab='normal',picking=false,busyNow=null,hold=1.5,clip=null;
const isMain=()=>item&&'assetId' in item,video=it=>it&&('assetId' in it||(it.type==='video'&&it.media));
const byPick=()=>{const p=pickedStrip;return p&&(p.kind==='main'?clips:p.kind==='extra'?extraTracks:graphicTracks).find(x=>x.id===p.id)};
const alive=it=>it&&(clips.includes(it)||extraTracks.includes(it)||graphicTracks.includes(it));
const under=()=>at(playhead)?.c||clips[Math.max(0,selected)]||clips[0]||null;
function target(){const p=byPick();if(tool==='keys')return p&&P.canKey(p)?p:under();if(tool==='trans')return null;return video(p)?p:under()||extraTracks.find(video)||null}
const nameOf=it=>!it?'':'assetId' in it?(it.still?'❄️ Freeze':asset(it)?.name||'Clip'):it.name||'Strip';
const refreshAll=()=>{render();renderGraphicTracks();draw()};
// One Undo step per change; a slider drag counts once.
const edit=fn=>{if(exporting||busyNow)return;pause();snapshot();fn();refreshAll();paint()};
const set=(k,v)=>{item[k]=v};

// ---------- Building blocks ----------
const sl=(label,k,min,max,step,v,unit='')=>`<label class="pro-s"><span>${label}</span><output>${k==='spd'?fmt(10**v)+'×':fmt(v)+unit}</output><input type="range" data-k="${k}" data-u="${unit}" min="${min}" max="${max}" step="${step}" value="${v}" aria-label="${label}"></label>`;
const fmt=v=>String(Math.round(v*100)/100);
const chip=(act,label,on)=>`<button type="button" data-do="${act}" aria-pressed="${!!on}">${label}</button>`;
const card=(act,icon,label,on)=>`<button type="button" class="pro-card" data-do="${act}" aria-pressed="${!!on}">${icon}<span>${label}</span></button>`;
const tick=(k,label,on)=>`<label class="pro-t"><input type="checkbox" data-t="${k}" ${on?'checked':''}>${label}</label>`;
const colour=(k,label,v)=>`<label class="pro-c">${label}<input type="color" data-c="${k}" value="${v}"></label>`;

function open(t){if(exporting)return;pause();const again=tool===t&&!panel.hidden;tool=t;picking=false;document.body.classList.remove('pro-picking');item=target();if(t==='trans'){cutK=nearCut();for(const p of Object.values(P.PACKS))p.failed=false}if(t==='speed'&&item?.still)tab='freeze';
  document.querySelector('.pv-pop .pv-x')?.click();panel.hidden=false;host.classList.add('pro-open');paint();if(t==='cut'&&item?.cut?.on)needCut();if(!again)setTimeout(()=>dispatchEvent(new Event('resize')),0)}
function shut(){tool=null;picking=false;document.body.classList.remove('pro-picking');panel.hidden=true;host.classList.remove('pro-open');refreshAll();setTimeout(()=>dispatchEvent(new Event('resize')),0)}
window.veMagic=open;window.veMagicClose=()=>{if(tool)shut()};

function paint(){if(!tool)return;if(tool!=='trans'&&(!alive(item)))item=target();const keep=panel.querySelector('.pro-body')?.scrollTop||0,rows=[...panel.querySelectorAll('.pro-row.go')].map(r=>[r.scrollLeft,r.scrollTop]);
  const [ic,nm]=TOOLS[tool];panel.innerHTML=`<div class="pro-head"><b>${ic} ${nm}</b><small>${tool==='trans'?'':h(nameOf(item))}</small><button type="button" data-do="play" aria-label="Play or pause">${playing?'Ⅱ':'▶'}</button><button type="button" class="pro-done" data-do="done">✓ Done</button></div><div class="pro-body">${VIEWS[tool]()}</div>`;
  panel.querySelector('.pro-body').scrollTop=keep;[...panel.querySelectorAll('.pro-row.go')].forEach((r,i)=>[r.scrollLeft,r.scrollTop]=rows[i]||[0,0]);AFTER[tool]?.()}
const none=`<p class="pro-note">Add a video first, then come back here.</p>`;

// ---------- Views ----------
const nearCut=()=>{const l=P.cuts();let b=0;l.forEach((x,i)=>{if(Math.abs(x.cut-playhead)<Math.abs(l[b].cut-playhead))b=i});return b};
// Where every transition shows, by what you see on screen: category|subcategory|ids. Each id is listed once, whatever set
// it comes from (the set is only the label under its card). A new transition needs its id here; one that's missing shows under All.
const SORT=`
Basic|Fades|fade black white blur glow pixels real:rackfocus real:doubleexp
Basic|Slides|left right up down over peel whipL whipR whipU real:whippan
Basic|Wipes|wipeR wipeL wipeU wipeD clock tiles
Basic|Zoom & spin|zoomIn zoomOut punch spin flip tumble real:zoomblast real:cube
Basic|Speed & impact|fx:colorlag fx:shutterdrag fx:slitscan fx:jellycam fx:dronedive fx:bassthump fx:tunnelrush fx:motionstudy fx:sonicboom fx:hardbrake
Selling & social|Shopping|toon:bag toon:tags toon:cart toon:truck toon:unbox toon:barcode toon:receipt toon:saletape toon:swipecard toon:coins toon:bills art:starrating art:codescan
Selling & social|Words|toon:wow toon:marquee toon:through toon:count toon:neon toon:before toon:stamp toon:echo toon:flap toon:ransom art:checklist art:searchbar art:waitforit
Selling & social|Social & phone|toon:swipeup toon:doubletap toon:notifs toon:chat toon:loading toon:play toon:windows toon:phone art:storybars art:filterswipe art:poll art:cardflick art:cropframe art:editortimeline
Fun & comic|Party|toon:confetti toon:balloons toon:hearts toon:gift toon:donuts toon:emoji toon:wand toon:disco toon:gum
Fun & comic|Comic|toon:speed toon:panels toon:poof toon:lightning toon:slash toon:iris toon:bomb toon:blink
Fun & comic|Manga & anime|art:mangapage art:powerup art:cleancut art:shockframe art:ribbonspin art:thoughtbubble art:smearframe art:cutinstrip art:celstack
Fun & comic|Pixel & arcade|art:dither art:brickbreaker art:battleswirl art:clawmachine art:pinball art:knockout art:coderain art:cartridge art:sidescroller art:blaster
Fun & comic|Everyday life|art:toaster art:latteart art:pizzaslice art:compact art:closetrail art:suitcase art:maproute art:weightdrop art:jumprope art:fridge
Fun & comic|Crafts & toys|art:crossstitch art:quilt art:fusebeads art:toybricks art:clay art:jigsaw art:stringart art:picturereel art:beadbracelet art:slime
Fun & comic|Games & music|toon:vinyl toon:blocks toon:snake toon:synth toon:slots
Shapes|Open-ups|circle heart star toon:bigstar toon:rings
Shapes|Patterns|toon:stripes toon:dots toon:checker toon:triangles toon:memphis toon:halftone toon:sunburst toon:honey toon:squares
Shapes|Shapes & moving words|art:lavalamp art:bauhaus art:chevrons art:wordring art:worddrop art:stretchword art:sliceshift art:bento art:elasticedge art:hypnospiral
Shapes|3D & unreal places|fx:lidar fx:pinart fx:worldfold fx:tinyplanet fx:carousel fx:dominoes fx:droste fx:ironfilings fx:wireframe fx:zerogravity
Shapes|Doors & walls|doors blinds toon:shutter real:marbledoors real:vault real:concrete real:planks
Paint & smoke|Paint|toon:roller toon:brush toon:drips toon:splat toon:spray toon:marker toon:lipstick toon:rainbow real:drip real:pour real:marbling
Paint & smoke|Ink|toon:inkdrop toon:water real:inkbloom real:inkblue real:redink
Paint & smoke|Print & ink|art:dotportrait art:risoprint art:screenprint art:frontpage art:linocut art:popquad art:letterpress art:blueprint art:banknote art:typewriter
Paint & smoke|Sketch & art supplies|art:highlighter art:chalkboard art:crayon art:pencilsketch art:eraser art:paintbynumbers art:swatches art:knifedabs art:doodles art:stipple
Paint & smoke|Smoke & powder|real:smokebomb real:blacksmoke real:powder real:holi real:dustaway
Paper & fabric|Torn paper|toon:tear toon:ribbons toon:scissors real:tear real:strips real:crumple real:poster art:tearstub
Paper & fabric|Folded & cut paper|art:papercrane art:popupbook art:papercanyon art:paperfan art:paperweave art:holepunch
Paper & fabric|Pages & notes|toon:sticky toon:curl toon:washi toon:polaroid toon:envelope toon:planes real:pagecurl real:foldpaper art:scrapspread art:calendar art:flipbook
Paper & fabric|Stickers, tape & stamps|art:stickerbomb art:vinylpeel art:tapelift art:labelmaker art:stampmarch art:passport art:scratchcard art:postagestamp art:waxseal art:tattoo
Paper & fabric|Materials & unboxing|fx:filmpeel fx:bubblewrap fx:denimrip fx:zipper fx:knitunravel fx:kineticsand fx:waxmelt fx:pressedpowder fx:featherbrush fx:laseretch
Paper & fabric|Fabric & curtains|toon:curtain real:curtain real:redsilk real:blacksatin real:goldsatin real:ribbon
Nature|Fire|toon:fire real:firewall real:burnholes real:burncorner real:lavacrack real:lavaflow real:embers real:heat real:boom real:firering real:jet
Nature|Water|toon:wave toon:soap real:wave real:splash real:dive real:ripple real:rainglass real:wiper real:bubbles real:steam real:whirl real:falls real:tide
Nature|Liquids & foam|fx:poolcaustics fx:colddrink fx:puddleflip fx:squeegee fx:ferrofluid fx:quicksilver fx:gelswipe fx:soapfilm fx:honeydrip fx:bathfoam
Nature|Weather|toon:snow toon:clouds real:clouds real:blizzard real:sandstorm real:dunes real:lightning real:stormsky real:frostferns real:freeze
Nature|Sky, weather & flame|fx:aurora fx:daynight fx:dandelion fx:cloudshadow fx:startrails fx:torchcut fx:twister fx:murmuration fx:gardenmist fx:candleout
Nature|Leaves & flowers|toon:leaves toon:petals toon:butterflies real:leaves real:petals
Nature|Space|toon:rocket toon:warp real:blackhole real:hyperspace real:nebula real:eclipse real:moon real:wormhole
Light & luxury|Light & glow|flash leak real:lightleak real:flare real:bokeh real:fireworks real:plasma real:godrays real:citylights real:prism
Light & luxury|Flash & beams|fx:paparazzi fx:ringlight fx:lightpaint fx:uvtorch fx:blindlight fx:torchsearch fx:laserscan fx:powercut
Light & luxury|Glass & mirrors|toon:shatter real:shatter real:bullet real:reeded real:frosted real:crystalball real:mirrortiles real:glassblocks real:kaleido fx:stainedglass
Light & luxury|Crystal & reflections|fx:infinitymirror fx:funhouse fx:shopwindow fx:liquidglass fx:mirrorball fx:iridescent fx:geode fx:tripleprism fx:snowglobe fx:privacyglass
Light & luxury|Gold & glitter|real:goldglitter real:foilreveal real:liquidgold real:silverglitter real:sequins real:kintsugi real:rosedust real:diamond real:goldleaf real:chrome
Film & TV|Film & camera|burn toon:film toon:clap toon:shot toon:rec real:filmburn real:filmroll real:shutter real:oldfilm fx:slideshow
Film & TV|Film & darkroom|fx:splice fx:darkroom fx:colornegative fx:solarize fx:contactsheet fx:sunprint fx:tintype fx:copier fx:zoetrope fx:runout
Film & TV|Lens & focus|fx:tinytown fx:swirlbokeh fx:squeeze fx:splitfocus fx:loupe fx:fisheye fx:dollyzoom fx:filterslide fx:splitprism fx:tunnelexit
Film & TV|Screens & signals|fx:datamosh fx:pixelsort fx:pixeldive fx:degauss fx:eink fx:ledwall fx:moire fx:thermal fx:hologram fx:lcdbleed
Film & TV|Glitch & old TV|glitch shake toon:vhs toon:tv real:tape real:tvoff`.trim().split('\n').map(l=>{const [c,n,ids]=l.split('|');return {c,n,ids:ids.split(' ')}});
const CATS=['All',...new Set(SORT.map(s=>s.c))],setName=id=>P.packOf(id)?.name||'Classic';
// Going from one kind of transition to another also takes on its natural length, unless the length was changed by hand.
const natural=id=>P.transInfo(id)?.dur||.6;
const swapTo=(t,id)=>{const o={...t,type:id,dur:!t||Math.abs(t.dur-natural(t.type))<.01?natural(id):t.dur};delete o.col;delete o.txt;return o};
// The ids showing now, also the ones whose set isn't here yet: their cards hold their place, so nothing jumps when it arrives.
let sub='all';const idsIn=()=>{const l=SORT.filter(s=>cat==='All'||s.c===cat&&(sub==='all'||s.n===sub)).flatMap(s=>s.ids);return cat==='All'?[...new Set([...l,...P.transById.keys()])]:l};
const here=id=>P.transById.has(id),cantDraw=id=>here(id)&&P.packOf(id)?.kit().can?.()===false;
const trCard=(id,on)=>here(id)?card('tr:'+id,`<canvas width="82" height="48" data-tr="${id}"></canvas>`,h(P.transById.get(id)[1])+`<small>${setName(id)}</small>`,on):P.packOf(id)?.failed?'':'<button type="button" class="pro-card" disabled><i></i><span>…</span></button>';
// A set that couldn't load is tried again the next time Transitions is opened.
function needPack(){for(const p of Object.values(P.PACKS))if(!p.asked&&!p.failed){p.asked=true;P.packArt(p).then(()=>{if(tool==='trans'&&!armed)paint()},e=>{p.asked=false;p.failed=true;console.warn('Transitions:',e);if(tool==='trans'&&!armed)paint()})}}
const BACK=()=>{if(!isMain())return `<p class="pro-note">This is a layer, so whatever is under it on the timeline shows through.</p>`;const b=item.bg,t=b?.type;
  return `<div class="pro-row go"><span class="pro-lab">Behind it</span>${chip('bg:','Nothing',!t)}${chip('bg:blur','Blurred copy',t==='blur')}${chip('bg:color','Colour',t==='color')}${chip('bg:fade','Two colours',t==='fade')}${chip('bg:image','🖼 Picture',t==='image')}</div>`
   +(t==='color'?`<div class="pro-row">${colour('bg.c1','Colour',b.c1)}</div>`:t==='fade'?`<div class="pro-row wrap">${colour('bg.c1','From',b.c1)}${colour('bg.c2','To',b.c2)}</div>`:t==='blur'?`<div class="pro-sl">${sl('Blur','bg.amount',0,1,.05,b.amount??.5)}</div>`:'')
   +`<p class="pro-note">Want a moving video behind you? Drag this clip up on the timeline to make it a layer, then put the other video on the main row.</p>`};
// A graphic transition's own words and colours.
const colsOf=t=>t.col||P.transInfo(t.type).colors,wordsOf=t=>String(t.txt??P.transInfo(t.type).text).split('|');
const ownLook=t=>{const q=P.transInfo(t.type);if(!q||!q.text&&!q.colors.length)return '';return `<div class="pro-row wrap">${q.text?`<span class="pro-lab">Words</span>${wordsOf(t).map((w,i)=>`<input class="pro-w" type="text" maxlength="28" data-tw="${i}" value="${h(w)}" aria-label="Words on the transition${i?' '+(i+1):''}">`).join('')}`:''}${colsOf(t).length?'<span class="pro-lab">Colors</span>':''}${colsOf(t).map((c,i)=>`<input type="color" class="pro-tc" data-tc="${i}" value="${c}" aria-label="Color ${i+1}">`).join('')}${t.col||t.txt!=null?'<button type="button" data-do="plain">↺ As it was</button>':''}</div>`};
const VIEWS={
 trans(){const l=P.cuts();if(!l.length)return `<p class="pro-note">A transition goes where two clips touch. Add another video, or split this one, and it’ll show up here.</p><div class="pro-row wrap"><button type="button" data-do="addvideo">📹 Add a video</button><button type="button" data-do="split">✂ Split at the playhead</button></div>`;
  cutK=P.clamp(cutK,0,l.length-1);const x=l[cutK],t=x.B.trans,max=Math.max(.2,Math.min(3,Math.min(P.lengthOf(x.A),P.lengthOf(x.B))*.96)),ids=idsIn(),lost=[...new Set(ids.filter(id=>!here(id)&&P.packOf(id)?.failed).map(setName))].join(' and ');
  return `<div class="pro-row"><button type="button" data-do="cut:-1" ${cutK?'':'disabled'} aria-label="Cut before">◀</button><b style="flex:1;text-align:center">Cut ${cutK+1} of ${l.length}</b><button type="button" data-do="cut:1" ${cutK<l.length-1?'':'disabled'} aria-label="Next cut">▶</button></div>
  <div class="pro-row go">${CATS.map(c=>chip('cat:'+c,h(c),cat===c)).join('')}</div>
  ${cat==='All'?'':`<div class="pro-row go">${[['all','All '+SORT.filter(s=>s.c===cat).flatMap(s=>s.ids).length],...SORT.filter(s=>s.c===cat).map(s=>[s.n,s.n])].map(([k,n])=>chip('sub:'+k,h(n),sub===k)).join('')}</div>`}
  <div class="pro-row go pro-trs">${card('tr:','<i>🚫</i>','None',!t)}${ids.map(id=>trCard(id,t?.type===id)).join('')}</div>${lost?`<p class="pro-note">The ${lost} ones couldn’t load. Check your internet, then open Transitions again.</p>`:''}${ids.some(cantDraw)?'<p class="pro-note">This browser can’t draw the Realistic ones, so they would only fade. Try the newest Chrome, Edge or Safari.</p>':''}`
  +(t?`<div class="pro-sl">${sl('Length','dur',.1,Math.round(max*10)/10,.1,Math.min(t.dur,max),'s')}</div><div class="pro-row go"><span class="pro-lab">Feel</span>${[['smooth','Smooth'],['steady','Steady'],['snappy','Snappy']].map(([k,n])=>chip('feel:'+k,n,(t.feel||(P.transInfo(t.type)?'steady':'smooth'))===k)).join('')}${tick('sound','Blend the sound too',t.sound!==false)}</div>`+ownLook(t):'')
  +`<div class="pro-row go">${t?'<button type="button" data-do="again">▶ Watch it</button><button type="button" data-do="every">Use on every cut</button>':''}<button type="button" data-do="mixup">🎲 Surprise me on every cut</button><button type="button" data-do="clear">Remove all</button></div>`},
 keys(){if(!item)return none;const kf=item.kf||[],len=P.lengthOfItem(item),t=P.kfTime(item,playhead),here=kf.find(k=>Math.abs(k.t-t)<.05),kind=P.kindOf(item),v=P.valuesOf(item),before=kf.filter(k=>k.t<=t+.05).at(-1);
  const S={main:[['Left / right','px',-150,150,1,v.px*100,'%'],['Up / down','py',-150,150,1,v.py*100,'%'],['Size','zoom',5,500,1,v.zoom*100,'%'],['Turn','rot',-360,360,1,v.rot,'°'],['Visible','op',0,100,1,v.op*100,'%'],['Volume','volume',0,100,1,v.volume*100,'%']],
   layer:[['Left / right','x',-50,150,1,v.x,'%'],['Up / down','y',-50,150,1,v.y,'%'],['Size','scale',5,400,1,v.scale,'%'],['Turn','rot',-360,360,1,v.rot,'°'],['Visible','opacity',0,100,1,(v.opacity??1)*100,'%'],['Volume','volume',0,100,1,v.volume*100,'%']],
   text:[['Left / right','x',-50,150,1,v.x,'%'],['Up / down','y',-50,150,1,v.y,'%'],['Size','size',12,600,1,v.size,''],['Turn','rotation',-360,360,1,v.rotation,'°'],['Visible','opacity',0,100,1,(v.opacity??1)*100,'%']],
   gfx:[['Left / right','x',-50,150,1,v.x,'%'],['Up / down','y',-50,150,1,v.y,'%'],['Size','scale',10,400,1,v.scale*100,'%'],['Turn','rotation',-360,360,1,v.rotation,'°']],effect:[['Strength','strength',0,100,1,v.strength*100,'%']]};S.shape=S.text;
  return `<div class="pro-row"><button type="button" data-do="kgo:-1" aria-label="Keyframe before">◀</button><div class="pro-lane" data-lane>${kf.map(k=>{const p=(P.kfPlace(item,k.t)-P.startOfItem(item))/len*100;return p<-1||p>101?'':`<span class="pro-dia ${k===here?'on':''}" style="left:${P.clamp(p,1.5,98.5)}%"></span>`}).join('')}<i style="left:${P.clamp((playhead-P.startOfItem(item))/len*100,0,100)}%"></i></div><button type="button" data-do="kgo:1" aria-label="Next keyframe">▶</button><button type="button" data-do="${here?'kdel':'kadd'}" aria-pressed="${!!here}">${here?'◆ Remove':'◇ Add here'}</button></div>
  <p class="pro-note">${kf.length?'Move the playhead, then drag it on the preview or use the sliders. Each change makes a keyframe by itself.':'Tap a ready-made move, or: tap ◇ Add here, move the playhead, then change something. It moves by itself in between.'}</p>
  <div class="pro-row go"><span class="pro-lab">Ready-made</span>${Object.entries(MOVES).filter(([,m])=>!m.only||m.only.includes(kind)).map(([k,m])=>chip('move:'+k,m.n)).join('')}</div>
  <div class="pro-sl">${S[kind].map(a=>sl(a[0],a[1],a[2],a[3],a[4],Math.round(a[5]*10)/10,a[6])).join('')}</div>
  ${kf.length>1&&before&&before!==kf.at(-1)?`<div class="pro-row go"><span class="pro-lab">To the next one</span>${Object.entries(P.EASES).map(([k,e])=>chip('ease:'+k,e[0],(before.e||'smooth')===k)).join('')}</div>`:''}
  <div class="pro-row go">${kf.length?'<button type="button" data-do="kcopy">Copy moves</button>':''}${clip&&clip.kind===kindGroup(kind)?'<button type="button" data-do="kpaste">Paste moves</button>':''}${kf.length?'<button type="button" data-do="kclear">Clear all keyframes</button>':''}</div>`},
 speed(){if(!item)return none;const tabs=[['normal','Normal'],['curve','Curve'],['freeze','❄️ Freeze'],['back','⏪ Backwards']],len=P.lengthOf(item);let b='';
  if(item.still&&tab!=='freeze')b=`<p class="pro-note">This is a freeze, so it has no speed. Pick a moving clip, or change how long it holds under ❄️ Freeze.</p>`;
  else if(tab==='normal')b=`<div class="pro-sl">${sl('Speed','spd',-1,1,.01,Math.log10(item.speed||1))}</div><div class="pro-row go">${[.25,.5,.75,1,1.5,2,3,5].map(v=>chip('spd:'+v,v+'×',!item.ramp&&Math.abs((item.speed||1)-v)<.005)).join('')}</div><p class="pro-note">This clip now lasts ${len.toFixed(1)}s. Everything after it moves along to fit, and voices keep their normal pitch.</p>`;
  else if(tab==='curve')b=`<div class="pro-row go">${Object.entries(CURVES).map(([k,c])=>chip('curve:'+k,c[0],item.ramp&&JSON.stringify(item.ramp)===JSON.stringify(c[1]))).join('')}</div><canvas class="pro-graph" data-graph></canvas><p class="pro-note">Higher is faster, lower is slower. Drag the dots; double-tap to add or take away a dot. Lasts ${len.toFixed(1)}s.</p>`;
  else if(tab==='freeze')b=isMain()?(item.still?`<div class="pro-sl">${sl('Holds for','hold',.2,10,.1,item.hold,'s')}</div>`:`<div class="pro-sl">${sl('Freeze for','fz',.2,10,.1,hold,'s')}</div><div class="pro-row wrap"><button type="button" data-do="freeze">❄️ Freeze the picture at the playhead</button><button type="button" data-do="freeze:zoom">❄️ Freeze + slow zoom</button><button type="button" data-do="freeze:flash">📸 Freeze like a photo</button></div><p class="pro-note">The video stops on that picture, then carries on. Text and music after it move along to fit.</p>`):`<p class="pro-note">Freezes work on the main row. Drag this layer down onto it first.</p>`;
  else b=busyNow?`<div class="pro-row"><div class="pro-prog"><i style="width:${Math.round(busyNow*100)}%"></i></div><button type="button" data-do="stoprev">Cancel</button></div><p class="pro-note">Turning it round on your device. Keep this page open.</p>`:`<div class="pro-row wrap"><button type="button" data-do="reverse">${item.revOf?'▶ Play it forwards again':'⏪ Play this clip backwards'}</button></div>${tick('mute','Silence its sound',(item.volume??1)===0)}<p class="pro-note">Your device makes a turned-round copy of just the part you kept. Short clips take a few seconds; long ones take longer.</p>`;
  return `<div class="pro-row go">${tabs.map(([k,n])=>chip('tab:'+k,n,tab===k)).join('')}${item.ramp||Math.abs((item.speed||1)-1)>.001?'<button type="button" data-do="spd:1">↺ Back to normal</button>':''}</div>${b}`},
 green(){if(!item)return none;const k=item.key;return `<div class="pro-row wrap">${tick('key','Green screen on',k?.on)}${k?.on?`${chip('pick','💧 Tap the colour on the preview',picking)}<button type="button" data-do="auto">✨ Find it for me</button>${colour('key.color','Colour to remove',k.color)}`:''}</div>`
  +(k?.on?`<div class="pro-sl">${sl('How much to remove','key.tol',0,1,.01,k.tol??.35)}${sl('Soft edge','key.soft',0,1,.01,k.soft??.25)}${sl('Clean up colour glow','key.spill',0,1,.05,k.spill??.8)}${sl('Trim the edge','key.edge',0,1,.05,k.edge??.2)}</div>${BACK()}`:`<p class="pro-note">Filmed in front of one plain colour? Turn this on and it disappears. Green and blue work best, but any even colour can work. No green screen? Use ${CUT_IC} Cut out instead.</p>`)},
 cut(){if(!item)return none;const c=item.cut,m=c?.flip?'flip':c?.mode||'remove',st=P.cutReady()?'':P.cutError()?'<p class="pro-note">⚠️ The cut-out tool couldn’t load. Check your internet. <button type="button" data-do="cutretry">Try again</button></p>':'<p class="pro-note">⏳ Getting the cut-out tool ready… (the first time downloads a few megabytes)</p>';
  return `<div class="pro-row wrap">${tick('cut','Turn on Cut out',c?.on)}</div>`+(c?.on?`${st}<div class="pro-row go">${[['remove','Remove background'],['blur','Blur background'],['gray','Black & white background'],['dark','Darken background'],['color','Colour background'],['flip','Remove the person']].map(([k,n])=>chip('cm:'+k,n,m===k)).join('')}</div>
  <div class="pro-sl">${m==='blur'||m==='dark'?sl('How strong','cut.amount',0,1,.05,c.amount??.5):''}${sl('Soft edge','cut.soft',0,1,.05,c.soft??.3)}${sl('Tighter / wider','cut.grow',-1,1,.05,c.grow??0)}${m!=='flip'?sl('Outline','cut.line',0,100,1,c.line??0):''}</div>
  <div class="pro-row wrap">${m==='color'?colour('cut.color','Background',c.color||'#ff3ea5'):''}${c.line>0?colour('cut.lineColor','Outline',c.lineColor||'#ffffff'):''}${m!=='flip'?tick('cutshadow','Shadow',c.shadow):''}</div>${m==='remove'||m==='flip'?BACK():''}`:`<p class="pro-note">Finds people in your clip and cuts them out, with no green screen. It all happens on your device; your video isn’t uploaded. Best with one or two people, good light and a head-and-shoulders view.</p>`)},
 mask(){if(!item)return none;const m=item.mask;return `<div class="pro-row go">${card('mk:','<i>🚫</i>','None',!m)}${Object.entries(P.MASKS).map(([k,x])=>card('mk:'+k,`<i>${x[1]}</i>`,x[0],m?.type===k)).join('')}</div>`
  +(m?`${m.type==='words'?`<div class="pro-row"><input type="text" data-words value="${h(m.text)}" maxlength="60" aria-label="Words" style="flex:1;min-width:0;font-size:16px"></div>`:''}<div class="pro-sl">${m.type!=='split'&&m.type!=='band'?sl('Width','mask.w',5,250,1,m.w):''}${m.type!=='split'&&m.type!=='words'?sl('Height','mask.h',5,250,1,m.h):''}${sl('Across','mask.x',-20,120,1,m.x)}${sl('Down','mask.y',-20,120,1,m.y)}${sl('Turn','mask.rot',-180,180,1,m.rot||0,'°')}${sl('Soft edge','mask.feather',0,100,1,m.feather||0)}${m.type==='box'?sl('Round corners','mask.round',0,100,1,m.round??20):''}${sl('Outline','mask.line',0,100,1,m.line||0)}</div>
  <div class="pro-row wrap">${tick('mflip','Flip: hide the inside',m.flip)}${m.line>0?colour('mask.lineColor','Outline',m.lineColor||'#ffffff'):''}<span class="pro-note">Drag on the preview to move the shape.</span></div>${BACK()}`:`<p class="pro-note">Show your video inside a shape, or even inside words.</p>`)},
 mix(){if(!item)return none;const b=item.blend||'normal',ok=isMain()?'op':'opacity';return `<div class="pro-row go"><span class="pro-lab">Mix</span>${BLENDS.map(([k,n])=>chip('bl:'+k,n,b===k)).join('')}</div><p class="pro-note">${h(BLENDS.find(x=>x[0]===b)?.[2]||'')}</p>
  <div class="pro-sl">${sl('Visible',ok,0,100,1,Math.round((item[ok]??1)*100),'%')}${sl('Turn','rot',-180,180,1,item.rot||0,'°')}</div>${BACK()}`}};
const BLENDS=[['normal','Normal','No mixing. It simply sits on top.'],['screen','Screen','Black disappears. Great for smoke, sparks, fire and light leaks.'],['lighter','Glow','Adds the light together. Bright and dreamy.'],['multiply','Multiply','White disappears. Great for ink, drawings and paper.'],['overlay','Overlay','Rich, punchy contrast.'],['soft-light','Soft light','A gentle version of Overlay.'],['hard-light','Hard light','A stronger version of Overlay.'],['lighten','Lighten','Keeps whichever is brighter.'],['darken','Darken','Keeps whichever is darker.'],['color-dodge','Dodge','Blown-out, bright highlights.'],['color-burn','Burn','Deep, dark and dramatic.'],['difference','Difference','Trippy, upside-down colours.'],['exclusion','Exclusion','A softer Difference.'],['hue','Hue','Takes its tint only.'],['saturation','Saturation','Takes how colourful it is.'],['color','Colour','Tints what’s underneath.'],['luminosity','Brightness','Takes light and dark only.']];
const CURVES={montage:['Montage',[{x:0,v:3},{x:.35,v:.6},{x:.65,v:.6},{x:1,v:3}]],hero:['Hero moment',[{x:0,v:1.6},{x:.4,v:.35},{x:.6,v:.35},{x:1,v:1.6}]],bullet:['Bullet time',[{x:0,v:5},{x:.42,v:5},{x:.5,v:.2},{x:.58,v:5},{x:1,v:5}]],jumpin:['Rush in',[{x:0,v:5},{x:.4,v:1},{x:1,v:1}]],jumpout:['Rush out',[{x:0,v:1},{x:.6,v:1},{x:1,v:5}]],slowend:['Slow ending',[{x:0,v:1.2},{x:.6,v:1},{x:1,v:.3}]],slowstart:['Slow start',[{x:0,v:.3},{x:.4,v:1},{x:1,v:1.2}]],wave:['Wave',[{x:0,v:1},{x:.2,v:3},{x:.4,v:.5},{x:.6,v:3},{x:.8,v:.5},{x:1,v:1}]]};

// ---------- Ready-made moves ----------
// Each lists points: [seconds from the start (or a function of the length), changes, how it moves on].
// Changes: X, Y in frame widths / heights, S × size, R degrees, O × visibility.
const beat=(len,step,f)=>{const o=[];for(let i=0,t=0;t<=len+.001&&i<80;i++,t+=step)o.push([Math.min(t,len),f(i),'smooth']);return o};
const MOVES={zin:{n:'Slow zoom in',p:l=>[[0,{},'linear'],[l,{S:1.35}]]},zout:{n:'Slow zoom out',p:l=>[[0,{S:1.35},'linear'],[l,{}]]},pop:{n:'Pop in',p:()=>[[0,{S:.02},'over'],[.45,{}]]},left:{n:'Slide in from left',p:()=>[[0,{X:-1.1},'out'],[.6,{}]]},right:{n:'Slide in from right',p:()=>[[0,{X:1.1},'out'],[.6,{}]]},up:{n:'Slide up',p:()=>[[0,{Y:1.1},'out'],[.6,{}]]},
 drop:{n:'Drop and bounce',p:()=>[[0,{Y:-1.1},'bounce'],[.9,{}]]},spin:{n:'Spin in',p:()=>[[0,{R:-360,S:.05,O:0},'out'],[.8,{}]]},swing:{n:'Swing',p:()=>[[0,{R:-22},'spring'],[1.4,{}]]},fadein:{n:'Fade in',p:()=>[[0,{O:0}],[.6,{}]],only:['main','layer','text','shape']},
 fadeout:{n:'Fade out',p:l=>[[Math.max(0,l-.6),{}],[l,{O:0}]],only:['main','layer','text','shape']},outr:{n:'Slide out',p:l=>[[Math.max(0,l-.5),{},'in'],[l,{X:1.1}]]},shrink:{n:'Shrink away',p:l=>[[Math.max(0,l-.4),{},'in'],[l,{S:.02}]]},
 pulse:{n:'Heartbeat',loop:true,p:l=>beat(l,.35,i=>i%2?{S:1.1}:{})},wiggle:{n:'Wiggle',loop:true,p:l=>beat(l,.14,i=>({R:i%2?4:-4}))},float:{n:'Float',loop:true,p:l=>beat(l,1.1,i=>({Y:i%2?.025:-.025}))},shake:{n:'Shake',loop:true,p:l=>beat(Math.min(l,.9),.06,i=>({X:i>13?0:(i%2?.015:-.015),Y:i>13?0:(i%3-1)*.012}))}};
const kindGroup=k=>k==='shape'?'text':k;
function move(id){const m=MOVES[id],kind=P.kindOf(item),len=P.lengthOfItem(item),o=P.startOfItem(item),main=kind==='main';if(kind==='effect')return;if(m.loop)item.kf=[];
  const base={...P.valuesOf(item)},f=main?{X:'px',Y:'py',S:'zoom',R:'rot',O:'op'}:{X:'x',Y:'y',S:kind==='layer'||kind==='gfx'?'scale':'size',R:kind==='layer'?'rot':'rotation',O:'opacity'},k=main?1:100;let l=(item.kf||[]).slice();
  const plan=m.p(len).map(([t,c,e])=>{t=P.clamp(t,0,len);const at=P.kfTime(item,o+(t>=len?len-.001:t)),v={...(l.length?P.kfAt({...item,kf:l,assetId:item.assetId},at)||base:base)};return {t:at,e,c,v}});
  for(const p of plan){const v=p.v;if(p.c.X)v[f.X]+=p.c.X*k;if(p.c.Y)v[f.Y]+=p.c.Y*k;if(p.c.S)v[f.S]*=p.c.S;if(p.c.R)v[f.R]+=p.c.R;if(p.c.O!=null&&f.O in v)v[f.O]*=p.c.O;P.putKf(item,p.t,v);item.kf=item.kf.map(q=>Math.abs(q.t-p.t)<.05?{...q,e:p.e||'smooth'}:q)}
  P.forget();const at=m.loop||plan[0].t<=P.kfTime(item,o)+.01?o:o+Math.max(0,len-1.4);setTimeout(()=>watch(at,Math.min(o+len,at+(id==='zin'||id==='zout'||m.loop?3:1.6))),60)}

// ---------- Making room: everything after a clip moves along when its length changes ----------
function pushAfter(T,d){const E=.02;clips.forEach(c=>{if(Number.isFinite(c.offset)&&c.offset>=T-E)c.offset+=d});
  for(const g of graphicTracks){const s=g.offset||0;if(s>=T-E)g.offset=s+d;else if(s+(g.length||0)>T+E&&g.type==='captions'){g.words=(g.words||[]).map(w=>s+w.s>=T-E?{...w,s:w.s+d,e:w.e+d}:w);g.length+=d}}
  for(const t of extraTracks)if((t.offset||0)>=T-E)t.offset+=d}
function retime(fn){if(!item)return;const main=isMain(),was=P.lengthOf(item),s=P.startOfItem(item);if(main){const st=baseStarts();clips.forEach((c,i)=>{if(!Number.isFinite(c.offset))c.offset=st[i]})}
  fn();const now=P.lengthOf(item);if(!main)return;const keep=item.offset;if(now>was)pushAfter(s+was,now-was);else if(was-now>.001)rippleGap(s+now,was-now,true);item.offset=keep}
const setSpeed=v=>retime(()=>{delete item.ramp;item.speed=P.clamp(v,.1,10)});
const setRamp=r=>retime(()=>{item.ramp=r;item.speed=P.avgSpeed(r)});
function freeze(how){const p=at(playhead);if(!p||p.c.still){toast('Move the playhead onto a moving clip first.');return}const T=playhead,src=p.source,c=p.c,st=baseStarts(),l=T-p.start,len=P.lengthOf(c);clips.forEach((x,i)=>{if(!Number.isFinite(x.offset))x.offset=st[i]});
  const F={...c,id:uid(),still:true,hold,in:Math.min(src,(asset(c).duration||src)-.04),volume:0,speed:1,text:c.text};F.out=F.in+.03;for(const k of ['ramp','kf','trans','intro','motion','pulse','revOf'])delete F[k];if(how==='zoom')F.motion='zoomIn';if(how==='flash'){F.intro='flash';F.motion='slowIn'}
  const i=clips.indexOf(c);if(l>.05&&len-l>.05){const [a,b]=P.splitParts(c,l),N={...c,id:uid(),...b,offset:T};delete N.trans;Object.assign(c,a);clips.splice(i+1,0,N);pushAfter(T,hold);F.offset=T;clips.splice(i+1,0,F)}
  else{const e=l<=.05?p.start:p.start+len;pushAfter(e,hold);F.offset=e;clips.splice(l<=.05?i:i+1,0,F);if(l<=.05&&c.trans){F.trans=c.trans;delete c.trans}}
  item=F;selected=clips.indexOf(F);pickedStrip={kind:'main',id:F.id};activeId=null;toast('Frozen for '+hold.toFixed(1)+'s.')}
async function turnRound(){if(busyNow||!item||item.still)return;pause();const st=editState();busyNow=.001;paint();let last=0;
  try{const how=await P.reverse(item,k=>{busyNow=k;const b=panel.querySelector('.pro-prog i');if(b)b.style.width=Math.round(k*100)+'%'});history.push(st);if(history.length>35)history.shift();redoStack=[];syncUndoButtons();P.forget();activeId=null;busyNow=null;refreshAll();paint();await seekTimeline(P.startOfItem(item));toast(how==='back'?'Playing forwards again.':'Now it plays backwards.')}
  catch(e){busyNow=null;paint();if(e.message!=='stopped'){console.warn('Reverse:',e);toast(e.message||'That didn’t work on this device.')}}}
// Plays a short stretch so you see what you just did.
let stopAt=null;async function watch(a,b){if(exporting)return;pause();await seekTimeline(Math.max(0,a));stopAt=b;if(!playing)togglePlay()}
// Words and colours are judged on the transition itself, so the playhead goes there first.
const showIt=()=>{const x=P.cuts()[cutK];if(Math.abs(playhead-x.cut)>=P.half(x)*.9)seekTimeline(x.cut);else draw()};
const watchCut=x=>{const d=P.half(x);return watch(x.cut-d-.5,x.cut+d+.4)};

// ---------- What each control does ----------
const PCT=new Set(['px','py','zoom','op','opacity','volume','strength']);
const scaleOf=k=>k==='scale'?(P.kindOf(item)==='gfx'?100:1):PCT.has(k)?100:1;
const put=(path,v)=>{const [a,b]=path.split('.');if(b)item[a]={...item[a],[b]:v};else item[a]=v};
const ACT={done:shut,play(){stopAt=null;togglePlay()},addvideo(){shut();openVideoDialog()},async split(){await splitClip();paint()},
 cut(d){cutK+=+d;const x=P.cuts()[cutK];if(x)seekTimeline(x.cut);paint()},cat(k){cat=k;sub='all';panel.querySelectorAll('.pro-row.go').forEach((r,i)=>{if(i)r.scrollLeft=r.scrollTop=0});paint()},sub(k){sub=k;paint();const r=panel.querySelector('.pro-trs');r.scrollLeft=r.scrollTop=0},plain(){edit(()=>{const x=P.cuts()[cutK],t={...x.B.trans};delete t.col;delete t.txt;x.B.trans=t})},
 tr(id){const x=P.cuts()[cutK];if(!x)return;edit(()=>{if(id)x.B.trans=swapTo(x.B.trans,id);else delete x.B.trans});if(id)watchCut(P.cuts()[cutK])},
 feel(k){const x=P.cuts()[cutK];edit(()=>{x.B.trans={...x.B.trans,feel:k}});watchCut(x)},again(){watchCut(P.cuts()[cutK])},
 every(){const l=P.cuts(),t=l[cutK].B.trans;edit(()=>l.forEach(x=>{x.B.trans={...t}}));toast(`On all ${l.length} cut${l.length>1?'s':''}.`)},
 mixup(){const l=P.cuts(),from=idsIn().filter(id=>here(id)&&!cantDraw(id));let last='';if(from.length<2)return;edit(()=>l.forEach(x=>{let t;do t=from[Math.floor(Math.random()*from.length)];while(t===last);last=t;x.B.trans=swapTo(x.B.trans,t)}));watchCut(P.cuts()[cutK])},clear(){edit(()=>clips.forEach(c=>delete c.trans))},
 kadd(){const s=P.startOfItem(item);if(playhead<s||playhead>s+P.lengthOfItem(item)){toast('Move the playhead onto this strip first.');return}edit(()=>P.putKf(item,P.kfTime(item,playhead),P.valuesOf(item)))},kdel(){const t=P.kfTime(item,playhead);edit(()=>{item.kf=item.kf.filter(k=>Math.abs(k.t-t)>=.05);if(!item.kf.length)delete item.kf;P.forget()})},
 kgo(d){const l=(item.kf||[]).map(k=>P.kfPlace(item,k.t)).sort((a,b)=>a-b),n=+d>0?l.find(t=>t>playhead+.03):l.filter(t=>t<playhead-.03).at(-1);if(n!=null)seekTimeline(n).then(paint)},
 kclear(){edit(()=>{delete item.kf;P.forget()})},ease(k){const t=P.kfTime(item,playhead),b=item.kf.filter(q=>q.t<=t+.05).at(-1);edit(()=>{item.kf=item.kf.map(q=>q===b?{...q,e:k}:q)})},
 move(k){edit(()=>move(k))},kcopy(){const s=P.startOfItem(item);clip={kind:kindGroup(P.kindOf(item)),kf:item.kf.map(k=>({...k,t:P.kfPlace(item,k.t)-s}))};toast('Copied. Pick another strip, then Paste moves.');paint()},
 kpaste(){edit(()=>{const s=P.startOfItem(item),l=P.lengthOfItem(item);item.kf=clip.kf.filter(k=>k.t<=l+.01).map(k=>({...k,t:P.kfTime(item,s+Math.min(k.t,l-.001))}));P.forget()})},
 tab(k){tab=k;paint()},spd(v){edit(()=>setSpeed(+v))},curve(k){edit(()=>setRamp(CURVES[k][1].map(p=>({...p}))));watch(P.startOfItem(item),P.startOfItem(item)+Math.min(6,P.lengthOf(item)))},freeze(how){edit(()=>freeze(how));const s=P.startOfItem(item);watch(s-.6,s+hold+.5)},reverse:turnRound,stoprev(){P.stopReverse()},
 pick(){picking=!picking;document.body.classList.toggle('pro-picking',picking);paint()},auto(){edit(()=>{put('key.color',findColour()||item.key.color)})},
 cm(k){edit(()=>{item.cut={...item.cut,flip:k==='flip',mode:k==='flip'?'remove':k}})},cutretry(){needCut()},
 mk(k){edit(()=>{if(!k)delete item.mask;else item.mask={x:50,y:50,w:70,h:k==='band'?40:70,rot:0,feather:0,...item.mask,type:k,...(k==='words'&&!item.mask?.text?{text:'HELLO',w:90}:{})}})},bl(k){edit(()=>{if(k==='normal')delete item.blend;else item.blend=k})},
 bg(t){if(t==='image'){file.click();return}edit(()=>{if(!t)delete item.bg;else item.bg={c1:'#ff3ea5',c2:'#5b5bff',amount:.5,...(item.bg?.src?{}:item.bg),type:t}})}};
const TICKS={sound(v){const x=P.cuts()[cutK];x.B.trans={...x.B.trans,sound:v}},key(v){item.key={tol:.35,soft:.25,spill:.8,edge:.2,...item.key,color:item.key?.color||findColour()||'#00c040',on:v};if(v&&!P.glOk())toast('This browser can’t do green screen. Try Chrome or Safari.')},cut(v){item.cut={mode:'remove',...item.cut,on:v};if(v)setTimeout(needCut)},cutshadow(v){put('cut.shadow',v)},mflip(v){put('mask.flip',v)},mute(v){item.volume=v?0:1}};
function needCut(){if(P.cutReady())return;paint();P.loadCut().then(()=>{draw();if(tool==='cut')paint()},e=>{console.warn('Cut out:',e);if(tool==='cut')paint()})}
const LATE=new Set(['spd','hold']);// worked out when the slider is let go, because the whole timeline moves
panel.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(b&&!b.disabled){const [a,...r]=b.dataset.do.split(':');ACT[a]?.(r.join(':'));return}
  const L=e.target.closest('[data-lane]');if(L){const r=L.getBoundingClientRect(),s=P.startOfItem(item),l=P.lengthOfItem(item),T=s+P.clamp((e.clientX-r.left)/r.width,0,1)*l,near=(item.kf||[]).map(k=>P.kfPlace(item,k.t)).find(t=>Math.abs(t-T)<l*.025);seekTimeline(P.clamp(near??T,s,s+l-.02)).then(paint)}});
panel.addEventListener('input',e=>{const el=e.target;if(exporting||busyNow)return;const k=el.dataset.k;
  if(k){const v=+el.value,o=el.parentElement.querySelector('output');if(o)o.textContent=(k==='spd'?fmt(10**v)+'×':fmt(v)+(el.dataset.u||''));if(k==='fz'){hold=v;return}if(LATE.has(k))return;if(!armed){pause();snapshot();armed=true}
    if(k==='dur'){const x=P.cuts()[cutK];x.B.trans={...x.B.trans,dur:v}}else put(k,k.includes('.')?v:v/scaleOf(k));draw();return}
  if(el.dataset.tc||el.dataset.tw){const x=P.cuts()[cutK];if(!x?.B.trans)return;if(!armed){pause();snapshot();armed=true}const t={...x.B.trans};
    if(el.dataset.tc){t.col=colsOf(t).slice();t.col[+el.dataset.tc]=el.value}else{const w=wordsOf(t),q=P.transInfo(t.type).text.split('|');w[+el.dataset.tw]=el.value.replaceAll('|','')||q[+el.dataset.tw];t.txt=w.join('|')}x.B.trans=t;showIt();return}
  if(el.dataset.c){if(!armed){pause();snapshot();armed=true}put(el.dataset.c,el.value);draw();return}
  if('words' in el.dataset){if(!armed){pause();snapshot();armed=true}put('mask.text',el.value);draw()}});
panel.addEventListener('change',e=>{const el=e.target,k=el.dataset.k;if(el.dataset.t){edit(()=>TICKS[el.dataset.t](el.checked));return}
  if(LATE.has(k)){edit(()=>k==='spd'?setSpeed(Math.abs(+el.value)<.02?1:Math.round(10**+el.value*100)/100):retime(()=>{item.hold=+el.value}));return}
  // While the colour picker is open, every colour tried is one change: the panel redraws and Undo gets its step when it closes.
  if((el.dataset.c||el.dataset.tc)&&window.cpkSession)return;
  if(armed){armed=false;refreshAll();if(k==='dur')watchCut(P.cuts()[cutK]);paint()}});
document.addEventListener('cpk-close',()=>{if(armed&&tool){armed=false;refreshAll();paint()}});
P.onChange=()=>{armed=false;if(tool)setTimeout(paint)};P.onKf=()=>{if(tool==='keys')clearTimeout(P._t),P._t=setTimeout(()=>{if(!armed)paint()},120)};

// ---------- Pictures behind a clip ----------
const file=document.createElement('input');file.type='file';file.accept='image/*';file.hidden=true;document.body.appendChild(file);
file.onchange=()=>{const f=file.files[0];file.value='';if(!f||!item)return;const u=URL.createObjectURL(f),i=new Image();i.onload=()=>{const k=Math.min(1,1280/Math.max(i.naturalWidth,i.naturalHeight)),c=P.newCanvas(i.naturalWidth*k,i.naturalHeight*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);edit(()=>{item.bg={type:'image',src:c.toDataURL('image/jpeg',.82)}})};i.onerror=()=>{URL.revokeObjectURL(u);toast('That picture couldn’t be opened. Try a JPG or PNG.')};i.src=u};

// ---------- On the preview: pick a colour, move a mask ----------
// The colour is read from the clip itself, not from the finished picture.
function raw(){const v=isMain()?asset(item)?.video:item?.media;if(!v||v.readyState<2)return null;const c=P.newCanvas(160,160*(v.videoHeight||9)/(v.videoWidth||16));c.getContext('2d',{willReadFrequently:true}).drawImage(v,0,0,c.width,c.height);return c}
const hex=(r,g,b)=>'#'+[r,g,b].map(x=>P.clamp(Math.round(x),0,255).toString(16).padStart(2,'0')).join('');
function findColour(){const c=raw();if(!c)return null;const g=c.getContext('2d'),w=c.width,H=c.height,d=g.getImageData(0,0,w,H).data,bins=new Map();
  for(let y=0;y<H;y++)for(let x=0;x<w;x++){if(x>w*.14&&x<w*.86&&y>H*.16)continue;const i=(y*w+x)*4,r=d[i],G=d[i+1],b=d[i+2],sat=Math.max(r,G,b)-Math.min(r,G,b);if(sat<40)continue;const k=(r>>5)+','+(G>>5)+','+(b>>5),q=bins.get(k)||[0,0,0,0];q[0]++;q[1]+=r;q[2]+=G;q[3]+=b;bins.set(k,q)}
  const best=[...bins.values()].sort((a,b)=>b[0]-a[0])[0];return best?hex(best[1]/best[0],best[2]/best[0],best[3]/best[0]):null}
function box(){if(isMain()){const p=at(playhead);if(!p||p.c!==item)return null;const v=asset(item).video,W=canvas.width,H=canvas.height,f=item.fit==='cover'?Math.max(W/v.videoWidth,H/v.videoHeight):Math.min(W/v.videoWidth,H/v.videoHeight),m=clipMotion(p,playhead,W,H),w=v.videoWidth*f*m.s,hh=v.videoHeight*f*m.s;return {cx:W/2+m.dx,cy:H/2+m.dy,w,h:hh}}
  const v=item.media,w=canvas.width*item.scale/100;return {cx:canvas.width*item.x/100,cy:canvas.height*item.y/100,w,h:w*v.videoHeight/v.videoWidth}}
const inside=(e,b)=>{const p=canvasPoint(e),a=-(item.rot||0)*Math.PI/180,x=p.x-b.cx,y=p.y-b.cy;return {x:(x*Math.cos(a)-y*Math.sin(a))/b.w+.5,y:(x*Math.sin(a)+y*Math.cos(a))/b.h+.5}};
let drag=null;const stage=canvas.parentElement;
stage.addEventListener('pointerdown',e=>{if(e.target!==canvas||!tool||!item||exporting||e.button)return;
  if(tool==='green'&&picking){e.stopPropagation();e.preventDefault();const b=box(),c=raw();if(!b||!c)return;const q=inside(e,b),g=c.getContext('2d'),x=P.clamp(Math.round(q.x*c.width)-1,0,c.width-3),y=P.clamp(Math.round(q.y*c.height)-1,0,c.height-3),d=g.getImageData(x,y,3,3).data;let r=0,G=0,B=0;for(let i=0;i<36;i+=4){r+=d[i];G+=d[i+1];B+=d[i+2]}picking=false;document.body.classList.remove('pro-picking');edit(()=>put('key.color',hex(r/9,G/9,B/9)));return}
  if(tool==='mask'&&item.mask){const b=box();if(!b)return;e.stopPropagation();e.preventDefault();pause();drag={q:inside(e,b),b,x:item.mask.x,y:item.mask.y,id:e.pointerId,snap:false};try{canvas.setPointerCapture(e.pointerId)}catch{}}},true);
stage.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;e.stopPropagation();const q=inside(e,drag.b);if(!drag.snap){if(Math.hypot(q.x-drag.q.x,q.y-drag.q.y)<.006)return;snapshot();drag.snap=true}item.mask={...item.mask,x:Math.round(drag.x+(q.x-drag.q.x)*100),y:Math.round(drag.y+(q.y-drag.q.y)*100)};draw()},true);
for(const ev of ['pointerup','pointercancel'])stage.addEventListener(ev,e=>{if(!drag)return;const d=drag;drag=null;e.stopPropagation();if(d.snap)paint()},true);

// ---------- Live pictures inside the panels ----------
const thumbs=new Map(),thumb=a=>{if(!a)return null;let i=thumbs.get(a.thumb);if(!i){i=new Image();i.src=a.thumb;thumbs.set(a.thumb,i)}return i.complete&&i.naturalWidth?i:null};
const demo=[P.newCanvas(82,48),P.newCanvas(82,48)];let demoFor='';
function demos(){const x=P.cuts()[cutK];if(!x)return;const key=x.A.id+x.B.id+!!thumb(asset(x.A))+!!thumb(asset(x.B));if(key===demoFor)return;demoFor=key;const same=x.A.assetId===x.B.assetId;[x.A,x.B].forEach((c,i)=>{const g=demo[i].getContext('2d'),t=thumb(asset(c)),q=g.createLinearGradient(0,0,82,48);q.addColorStop(0,i?'#19c2ff':'#ff8a3d');q.addColorStop(1,i?'#5b5bff':'#d81b60');g.fillStyle=q;g.fillRect(0,0,82,48);if(t){g.globalAlpha=same?.45:1;g.drawImage(t,0,0,82,48);g.globalAlpha=1}})}
let graph=null;const GY=v=>1-(Math.log10(v)+1)/2,GV=y=>10**(P.clamp(1-y,0,1)*2-1);
const AFTER={trans(){needPack();demoFor='';lastDemo=0;demoDone=false;const on=panel.querySelector('.pro-trs [aria-pressed=true]'),r=on?.closest('.pro-row');if(r&&!r.scrollLeft&&on.offsetLeft>r.clientWidth-90)r.scrollLeft=on.offsetLeft-r.clientWidth/2;if(r&&!r.scrollTop&&on.offsetTop-r.offsetTop>r.clientHeight-40)r.scrollTop=on.offsetTop-r.offsetTop-60},speed(){const c=panel.querySelector('[data-graph]');if(c)drawGraph(c)}};
const pointsNow=()=>graph?.pts||item.ramp||[{x:0,v:item.speed||1},{x:.5,v:item.speed||1},{x:1,v:item.speed||1}];
function drawGraph(c){const r=c.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1),W=c.width=Math.round(r.width*d),H=c.height=Math.round(r.height*d),g=c.getContext('2d'),pts=pointsNow(),px=14*d,X=x=>px+x*(W-px*2),Y=v=>10*d+GY(v)*(H-20*d),txt=getComputedStyle(panel).color;g.font=`600 ${10*d}px system-ui`;g.textBaseline='bottom';
  for(const v of [.1,.3,1,3,10]){g.globalAlpha=v===1?.6:.22;g.strokeStyle=g.fillStyle=txt;g.lineWidth=d;g.beginPath();g.moveTo(0,Y(v));g.lineTo(W,Y(v));g.stroke();g.globalAlpha=.6;g.fillText(v+'×',3*d,Y(v)-1*d)}g.globalAlpha=1;
  g.strokeStyle='#ff3ea5';g.lineWidth=3*d;g.beginPath();for(let i=0;i<=80;i++){const x=i/80,y=Y(P.speedAt(pts,x));i?g.lineTo(X(x),y):g.moveTo(X(x),y)}g.stroke();
  const len=P.lengthOf(item),l=playhead-P.startOfItem(item);if(l>=0&&l<=len){const s=P.span(item),x=(P.srcOf(item,l)-s[0])/(s[1]-s[0]);g.strokeStyle='#ff5b83';g.lineWidth=2*d;g.beginPath();g.moveTo(X(x),0);g.lineTo(X(x),H);g.stroke()}
  for(const p of pts){g.fillStyle='#fff';g.strokeStyle='#ff3ea5';g.lineWidth=3*d;g.beginPath();g.arc(X(p.x),Y(p.v),7*d,0,7);g.fill();g.stroke()}}
let tapG={t:0,x:0};
panel.addEventListener('pointerdown',e=>{const c=e.target.closest('[data-graph]');if(!c||exporting)return;e.preventDefault();pause();const r=c.getBoundingClientRect(),X=P.clamp((e.clientX-r.left-14)/(r.width-28),0,1),Yp=(e.clientY-r.top-10)/(r.height-20),pts=pointsNow().map(p=>({...p})),i=pts.findIndex(p=>Math.hypot((p.x-X)*(r.width-28),(GY(p.v)-Yp)*(r.height-20))<24),now=performance.now(),dbl=now-tapG.t<380&&Math.abs(e.clientX-tapG.x)<24;tapG={t:dbl?0:now,x:e.clientX};
  if(dbl){if(i>0&&i<pts.length-1&&pts.length>2)pts.splice(i,1);else if(i<0&&pts.length<9){pts.push({x:X,v:GV(Yp)});pts.sort((a,b)=>a.x-b.x)}else return;graph=null;edit(()=>setRamp(pts));return}
  if(i<0)return;graph={pts,i,c,id:e.pointerId,moved:false};try{c.setPointerCapture(e.pointerId)}catch{}});
panel.addEventListener('pointermove',e=>{if(!graph||e.pointerId!==graph.id)return;const {c,pts,i}=graph,r=c.getBoundingClientRect(),X=P.clamp((e.clientX-r.left-14)/(r.width-28),0,1),v=GV((e.clientY-r.top-10)/(r.height-20));graph.moved=true;pts[i].v=Math.abs(Math.log10(v))<.045?1:Math.round(v*100)/100;if(i>0&&i<pts.length-1)pts[i].x=Math.round(P.clamp(X,pts[i-1].x+.04,pts[i+1].x-.04)*1000)/1000;drawGraph(c)});
panel.addEventListener('pointerup',()=>{if(!graph)return;const g=graph;graph=null;if(g.moved)edit(()=>setRamp(g.pts))});panel.addEventListener('pointercancel',()=>{graph=null;const c=panel.querySelector('[data-graph]');if(c)drawGraph(c)});
// More pictures arrived, or the list was scrolled: still thumbnails are drawn again.
P.onArt=()=>{demoDone=false};panel.addEventListener('scroll',()=>{demoDone=false},true);
let demoDone=false,lastDemo=0,wasPlaying=false,shownAt=-1;const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function loop(now){requestAnimationFrame(loop);if(stopAt!==null&&(!playing?false:playhead>=stopAt)){stopAt=null;pause()}
  if(!tool||exporting)return;if(playing!==wasPlaying){wasPlaying=playing;const b=panel.querySelector('[data-do=play]');if(b)b.textContent=playing?'Ⅱ':'▶';if(!playing&&tool==='keys'&&!armed)paint()}
  if(tool==='keys'&&item&&shownAt!==playhead){shownAt=playhead;const i=panel.querySelector('.pro-lane i');if(i)i.style.left=P.clamp((playhead-P.startOfItem(item))/P.lengthOfItem(item)*100,0,100)+'%'}
  if(tool==='speed'&&playing){const c=panel.querySelector('[data-graph]');if(c)drawGraph(c)}
  if(tool==='trans'&&!playing&&(calm?demoFor===''||!demoDone:now-lastDemo>55)){lastDemo=now;demos();const r=panel.querySelector('.pro-trs')?.getBoundingClientRect();if(!r)return;demoDone=!!thumb(asset(P.cuts()[cutK]?.A));let first=true;const k=calm?.45:P.clamp((now%1900)/1200-.1,0,1);panel.querySelectorAll('canvas[data-tr]').forEach(c=>{const b=c.getBoundingClientRect();if(b.right<r.left||b.left>r.right||b.bottom<r.top||b.top>r.bottom)return;const own=P.transInfo(c.dataset.tr),cold=own&&P.coldTrans(c.dataset.tr);if(cold&&!first)demoDone=false;P.runTrans(c.getContext('2d'),c.dataset.tr,demo[0],demo[1],cold&&!first?0:k,82,48,own?'steady':'smooth');if(cold)first=false})}}
requestAnimationFrame(loop);

// ---------- On the timeline: + on every cut, little diamonds, icons and shortcuts in each strip's menu ----------
{const base=decorateStrips;decorateStrips=function(){const r=base.apply(this,arguments);try{marks()}catch(e){console.warn(e)}return r}}
function marks(){tracksHost.querySelectorAll('.cut-btn').forEach(b=>b.remove());const lane=document.querySelector('#clips > .strip-row:not(.merged) .strip-lane');
  if(lane&&!exporting)P.cuts().forEach((x,k)=>{const b=document.createElement('button'),t=x.B.trans;b.type='button';b.className='cut-btn';b.style.background=t?'#ff3ea5':'#fff';b.textContent=t?'⋈':'+';b.style.left=x.cut*timelineScale+'px';b.title=t?'Change this transition':'Add a transition here';b.setAttribute('aria-label',b.title);b.addEventListener('pointerdown',e=>e.stopPropagation());b.onclick=e=>{e.stopPropagation();cutK=k;seekTimeline(x.cut).then(()=>open('trans'))};lane.appendChild(b)});
  for(const s of tracksHost.querySelectorAll('.duration-strip')){const it=(s.dataset.model==='main'?clips:s.dataset.model==='extra'?extraTracks:graphicTracks).find(x=>x.id===s.dataset.id);if(!it)continue;
    const L=s.querySelector('.strip-label');if(L){const ic=[it.still&&'❄️',it.revOf&&'⏪',(it.ramp||(it.speed&&it.speed!==1&&!it.still))&&'⏩',it.key?.on&&'🟩',it.mask&&'🎭'].filter(Boolean).join('');if(it.still)L.textContent='Freeze · '+it.hold.toFixed(1)+'s';if(ic)L.textContent=ic+' '+L.textContent;if(it.cut?.on)L.insertAdjacentHTML('afterbegin',CUT_IC+' ')}
    s.querySelectorAll('.kf-dot').forEach(d=>d.remove());if(it.kf&&P.canKey(it)){const len=P.lengthOfItem(it),o=P.startOfItem(it);for(const k of it.kf){const l=P.kfPlace(it,k.t)-o;if(l<-.01||l>len+.01)continue;const d=document.createElement('span');d.className='kf-dot';d.style.left=P.clamp(l*timelineScale,4,Math.max(4,len*timelineScale-6))+'px';s.appendChild(d)}}}
  for(const row of document.querySelectorAll('#clips .strip-row,#extraTracks .strip-row,#graphicTracks .strip-row')){const it=[...clips,...extraTracks,...graphicTracks].find(x=>x.id===row.dataset.trackid),box=row.querySelector('.strip-options');if(!it||!box||box.querySelector('.pro-quick')||!P.canKey(it))continue;
    const q=document.createElement('div');q.className='pro-quick';const list=video(it)?['keys','speed','green','cut','mask','mix']:['keys'];if('assetId' in it&&clips.length>1)list.unshift('trans');for(const t of list){const b=document.createElement('button');b.type='button';b.innerHTML=TOOLS[t].join(' ');b.onclick=()=>{pickedStrip={kind:'assetId' in it?'main':extraTracks.includes(it)?'extra':'graphic',id:it.id};if('assetId' in it)selected=clips.indexOf(it);open(t)};q.appendChild(b)}box.prepend(q);
    // The old speed menu only knows a few speeds.
    const sp=[...box.querySelectorAll('select')].find(s=>/'speed'/.test(s.getAttribute('onchange')||''));if(sp&&(it.ramp||![...sp.options].some(o=>+o.textContent===it.speed||+o.value===it.speed))){const o=new Option(it.ramp?'Curve':Math.round(it.speed*100)/100+'×',it.speed,true,true);sp.add(o,0);sp.selectedIndex=0}}}
// Picking another strip while a panel is open moves the panel to it.
{const base=tapStrip;tapStrip=function(){const r=base.apply(this,arguments);if(tool){item=target();paint()}return r}}

for(const [k,[ic,n]] of Object.entries(TOOLS)){const b=document.createElement('button');b.type='button';b.dataset.pro=k;b.innerHTML=ic+' '+n;b.onclick=()=>open(k);bar.appendChild(b)}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&tool&&!document.querySelector('dialog[open]'))shut()});
render();
})();

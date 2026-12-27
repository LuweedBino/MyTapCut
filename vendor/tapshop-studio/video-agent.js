// 🪄 Build My Video With AI: a guided maker that walks the creator from a product to a finished, editable video.
// It reuses the editor's own tools: the AI Script Writer (/api/generate-script, streamed), the camera (VideoCamera),
// the voiceover teleprompter (veVoiceover with onTake), captions (veClipWords / vePlaceCaptions / veAutoCaptions),
// text animations, sound effects (TapSFX) and free music (veMakeBeat). What it builds is ordinary clips and tracks,
// so everything stays editable. The scene plan (S.scenes) is the backbone: each step fills in its words, footage,
// voice timing, graphic and sound. Choices and words are kept as a draft (tapshop-agent-draft); clips and the voice
// take live in memory only.
(()=>{
const KEY='tapshop-agent-draft';
const byId=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const STEPS=[['about','About'],['story','Story'],['script','Script'],['voice','Voice'],['footage','Footage'],['parts','Text + FX'],['build','Build']];
const PLATFORMS=[['tiktok','TikTok','9:16'],['shorts','YouTube Shorts','9:16'],['reels','Instagram Reels','9:16'],['stories','Stories','9:16'],['youtube','YouTube video','16:9'],['square','Square post','1:1'],['feed','Feed post','4:5']];
const TONES=['Casual & Authentic','High Energy','ASMR / Calm','Storytime'];
// [id, group, label, blurb, music style]. Ids match STORY_TYPES in src/types/script.ts.
const STORIES=[['AUTO','','✨ Pick for me','The AI picks the best story for your product.','auto'],
  ['PAS','Sell it','Problem → Agitate → Solve','Name the pain, twist the knife, reveal the fix.','hook'],
  ['3_REASONS','Sell it','3 Reasons Why','Three fast, punchy reasons to buy.','haul'],
  ['TIKTOK_SHOP_HOOK','Sell it','TikTok Shop Hook','Deal-driven, urgent, grab-it-now energy.','flash'],
  ['BEFORE_AFTER','Sell it','Before / After','Life without it, then with it.','reveal'],
  ['THIS_VS_THAT','Sell it','This vs That','Beat the usual way of doing it.','fitness'],
  ['PRICE_REVEAL','Sell it','Price Reveal','Build value, then reveal the price.','flash'],
  ['HONEST_REVIEW','Build trust','Honest Review','What\'s good, one real con, a verdict.','story'],
  ['SKEPTIC_UNBOXING','Build trust','Skeptic Unboxing','"I didn\'t think this would work…" then proof.','unbox'],
  ['STORYTIME','Build trust','Storytime','A personal story that leads to the product.','story'],
  ['MYTH_VS_TRUTH','Build trust','Myth vs Truth','Bust a common myth.','tech'],
  ['DEINFLUENCING','Build trust','De-influencing','Skip the hype, get this instead.','story'],
  ['DONT_BUY_UNTIL','Build trust','Don\'t Buy Until…','Warn, then show what to look for.','tech'],
  ['UNBOXING','Show it','Unboxing','Open it on camera, first look.','unbox'],
  ['HOW_TO_USE','Show it','How to Use It','Step by step.','tutorial'],
  ['HACK','Show it','Hack / Tutorial','A clever trick with the product.','tutorial'],
  ['DAY_IN_LIFE','Show it','Day in My Life','The product inside a real day.','unbox'],
  ['GRWM','Show it','GRWM / Routine','Get ready with me, product as the star.','luxe'],
  ['ASMR_DEMO','Show it','ASMR Demo','Sounds and textures, few words.','luxe'],
  ['POV','Hook-first','POV','A relatable moment.','story'],
  ['MISTAKES','Hook-first','Mistakes You\'re Making','Call out a mistake, fix it.','tech'],
  ['WISH_I_KNEW','Hook-first','Things I Wish I Knew','What I\'d tell my past self.','story'],
  ['TOP_3','Hook-first','Top 3 List','Countdown with the product at #1.','haul'],
  ['WAIT_FOR_IT','Hook-first','Wait for It… Reveal','Build up to a satisfying reveal.','reveal'],
  ['PUT_TO_TEST','Hook-first','Put It to the Test','Stress-test it on camera.','fitness']];
const GROUPS=['Sell it','Build trust','Show it','Hook-first'];
// Default look for each part of the story: text animation, sound effect, height on screen (%).
// Word looks: every scene's words get their own style (font, colours, box, effect, or a shape with the words inside),
// so the video doesn't feel samey. Fonts are the editor's bundled TapFont* ones, so phones without Impact look the same.
// t = a text strip's fields, s = a shape strip's fields (inner text). SUIT lists the looks that fit each scene type.
const BOLD='TapFont17',TLOOKS={
  pill:['💗 Bold pill',{t:{color:'#ffffff',font:BOLD,boxColor:'#ff3ea5',boxOpacity:1,boxPad:30,boxRadius:60,textEffect:'shadow'}}],
  marker:['🖍️ Highlighter',{t:{color:'#111111',font:BOLD,boxColor:'#ffe14d',boxOpacity:1,boxPad:22,boxRadius:6,rotation:-2}}],
  neon:['💡 Neon sign',{t:{color:'#39ff14',font:BOLD,textEffect:'neon',effectColor:'#39ff14',boxColor:'#0b0b12',boxOpacity:.8,boxBorder:'solid',boxBorderW:4,boxBorderColor:'#39ff14',boxPad:26,boxRadius:20}}],
  sticker:['🏷️ Sticker',{t:{color:'#111111',font:BOLD,boxColor:'#ffffff',boxOpacity:1,boxBorder:'solid',boxBorderW:7,boxBorderColor:'#111111',boxPad:24,boxRadius:22,rotation:3}}],
  sunset:['🌅 Sunset 3D',{t:{color:'#ff8a00',gradTo:'#ff3ea5',gradAngle:90,textEffect:'extrude',effectColor:'#2a0f3d',font:BOLD}}],
  retro:['🕹️ Retro',{t:{color:'#ffd23f',textEffect:'retro',effectColor:'#ff3ea5',font:'TapFont9'}}],
  glass:['🧊 Frosted glass',{t:{color:'#ffffff',font:'TapFont16',boxColor:'#ffffff',boxOpacity:.22,boxBorder:'solid',boxBorderW:2,boxBorderColor:'#ffffff',boxPad:28,boxRadius:30,textEffect:'shadow'}}],
  gold:['🏆 Gold',{t:{color:'#ffd27a',textEffect:'gold',boxColor:'#111111',boxOpacity:.75,boxPad:24,boxRadius:10,font:'TapFont3'}}],
  fire:['🔥 Fire',{t:{color:'#ffcc00',textEffect:'fire',font:BOLD}}],
  comic:['💥 Comic',{t:{color:'#ffffff',textEffect:'doubleOutline',effectColor:'#7c3aed',font:BOLD,rotation:-3}}],
  ocean:['🌊 Ocean',{t:{color:'#38bdf8',textEffect:'ocean',font:BOLD,boxColor:'#0b1b33',boxOpacity:.7,boxPad:22,boxRadius:40}}],
  burst:['⭐ Starburst',{s:{shape:'burst',color:'#ffcc00',innerColor:'#1a1a1a'}}],
  speech:['💬 Speech bubble',{s:{shape:'cat:speech',color:'#ffffff',innerColor:'#111111'}}],
  shout:['📣 Shout bubble',{s:{shape:'cat:shout',color:'#ff2d55',innerColor:'#ffffff'}}],
  tag:['🏷️ Price tag',{s:{shape:'cat:tag',color:'#22c55e',innerColor:'#ffffff'}}],
  banner:['🎀 Ribbon',{s:{shape:'cat:banner',color:'#7c3aed',innerColor:'#ffffff'}}],
  seal:['🔴 Badge',{s:{shape:'cat:seal',color:'#ff3b30',innerColor:'#ffffff'}}],
  classic:['⬛ Simple box',{t:{color:'#ffffff',boxColor:'#000000',boxOpacity:.55,boxPad:24,boxRadius:16}}]};
const SUIT={Hook:['pill','sticker','sunset','comic','shout','neon','fire'],Problem:['marker','shout','comic','neon','retro'],Agitate:['fire','shout','marker','comic','retro'],
  'Demo/Solution':['glass','speech','ocean','pill','gold','banner'],'Social Proof':['gold','speech','banner','seal','glass'],CTA:['burst','tag','seal','pill','banner']};
// Break words into up to n lines as even as they get.
function inLines(text,n){const words=text.split(/\s+/),k=Math.min(n,words.length);if(k<2)return [text];const memo=new Map();
  const go=(i,left)=>{if(left===1)return [words.slice(i).join(' ')];const key=i+'|'+left;if(memo.has(key))return memo.get(key);let best=null,low=Infinity;
    for(let j=i+1;j<=words.length-left+1;j++){const l=[words.slice(i,j).join(' '),...go(j,left-1)],m=l.reduce((n,x)=>n+x.length**2,0);if(m<low){low=m;best=l}}memo.set(key,best);return best};return go(0,k)}
// Size a shape so its words fit inside at a readable size: long words go on two balanced lines (more if they'd be tiny), then the shape is made
// big and wide enough for its own text area (veTextBox, SHAPE_ASPECT in video.js) to hold them, within the frame.
function shapeFit(g,text,W,H){const tb=(typeof veTextBox==='function'&&veTextBox(g))||[.15,.15,.85,.85],bw=tb[2]-tb[0],bh=tb[3]-tb[1],ar=(typeof SHAPE_ASPECT!=='undefined'&&SHAPE_ASPECT[g.shape])||1,F=.075*W;
  const fit=lines=>{const m=Math.max(...lines.map(l=>l.length),1),sw=m*.58*F/bw,sh=lines.length*1.2*F/bh,k=Math.min(1,.86*W/sw,.3*H/sh);return {lines,sw:sw*k,sh:sh*k,k}};
  let best=fit(inLines(text,text.length>11?2:1));for(const n of [3,4])if(best.k<.8){const f=fit(inLines(text,n));if(f.k>best.k)best=f}
  const {lines,sw,sh}=best;Object.assign(g,{inner:lines.join('\n'),size:sh*1280/(2*W),sx:Math.max(.6,Math.min(4,sw/(sh*ar))),sy:1})}
// Resolve "🎲 Surprise me" scenes: a look that fits the scene type, never the same as the one before it.
function chooseLooks(){let last='';return S.scenes.map(s=>{let k=s.look;if(!TLOOKS[k]){const pool=(SUIT[s.type]||Object.keys(TLOOKS).filter(x=>x!=='classic')).filter(x=>x!==last);k=pool[Math.floor(Math.random()*pool.length)]}last=k;return k})}
const LOOK={Hook:['pop','whoosh',30],Problem:['shake','buzz',22],Agitate:['wobble','scratch',22],'Demo/Solution':['slide','ding',22],'Social Proof':['bounce','sparkle',22],CTA:['elastic','click',72]};
const CAPS=[['pop','Word pop'],['karaoke','Karaoke'],['classic','Classic'],['boxed','Bold box'],['bounce','Bounce'],['reveal','Type on'],['neon','Neon'],['highlight','Highlight']];

// Scene length from its words, not the AI's guess: syllables at a natural UGC pace (about 4.8 a second),
// a short pause at each comma and full stop, and a breath at the end. With no voice, time to read the words
// on screen. A length the creator set themselves (own) is never changed.
const sylls=w=>{w=w.toLowerCase().replace(/[^a-z0-9]/g,'');if(!w)return 0;if(/^\d+$/.test(w))return Math.min(6,1+w.length);
  const g=(w.replace(/(?:[^laeiouy]es|[^laeiouy]ed|[^laeiouy]e)$/,'').replace(/^y/,'').match(/[aeiouy]{1,2}/g)||[]).length;return Math.max(1,g)};
const sayTime=t=>{t=String(t||'').trim();if(!t)return 0;const n=t.split(/\s+/).reduce((a,w)=>a+sylls(w),0),
  commas=(t.match(/[,;:—–]/g)||[]).length,stops=Math.max(0,(t.match(/[.!?]+(\s|$)/g)||[]).length-1);return n/4.8+commas*.25+stops*.35+.6};
const readTime=t=>{const n=String(t||'').split(/\s+/).filter(Boolean).length;return n?n/3.3+1.2:0};
function fitSecs(x,mode){const v=(mode||(typeof S!=="undefined"&&S?S.scriptMode:"ai"))!=='none'&&sayTime(x.say)||readTime(x.text)||3;return Math.min(60,Math.max(1.5,Math.ceil(v*2)/2))}
const fresh=()=>({order:2,step:0,max:0,brief:{product:'',benefits:'',audience:'',platform:'tiktok',length:30,tone:'Casual & Authentic'},
  story:'AUTO',group:'',scriptMode:'ai',ownLines:'',title:'',hookOptions:[],hook:0,extra:[],scenes:[],
  footage:'clips',voice:'record',captions:true,capStyle:'pop',brand:true,music:'auto',built:false,work:0,fit:1,mix:1,noCart:1});
// Drafts from before the AI stopped saying "orange cart" are cleaned once (the routes do it with noCart in lib/scriptChecks.ts).
const noCart=t=>typeof t==='string'?t.replace(/\b((in|inside|from)\s+)?((the|that|this|your|my|an?)\s+)?((little|tiny|small|big|bright)\s+)*(orange|yellow)[\s-]+(shopping\s+)?(cart|basket)\b(\s+(icon|button|link)\b)?/gi,(m,x)=>{const to=x?'at the link':'the link';return m===m.toUpperCase()?to.toUpperCase():/^[A-Z]/.test(m)?to[0].toUpperCase()+to.slice(1):to}):t;
let S=(()=>{try{const d=JSON.parse(localStorage.getItem(KEY)||'null');if(!d||!d.brief)return fresh();if(d.order!==2){if(d.step===3||d.step===4)d.step=7-d.step;d.order=2}const o={...fresh(),...d,footage:'clips'};if(!d.mix)o.mix=0;if(!d.noCart){o.noCart=1;for(const x of [...(o.scenes||[]),...(o.extra||[])])for(const k of ['say','text','shot'])x[k]=noCart(x[k]);o.hookOptions=(o.hookOptions||[]).map(noCart);o.prev=null}if(!d.fit){o.fit=1;for(const x of o.scenes||[])if(!x.own)x.secs=fitSecs(x,o.scriptMode)}return o}catch{return fresh()}})();
const files=new Map(),hookTakes=new Map();let take=null,busy=false,musicPlayer=null;
let saveT=0;const save=()=>{clearTimeout(saveT);saveT=setTimeout(()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}},300)};
const scene=x=>{const n={type:x.sectionType||'Demo/Solution',secs:3,say:String(x.voiceoverLine||''),text:String(x.onScreenText||''),shot:String(x.visualDirection||''),anim:'',sfx:null,claims:x.claims?.length?x.claims:undefined};n.secs=fitSecs(n);return n};
// Something the AI claimed that isn't in the product details (found by src/lib/scriptChecks.ts); gone once the line is changed.
const claimNote=x=>x.claims?.length?`<p class="ag-claim" role="note">⚠️ Check this: ${x.claims.map(c=>`“${esc(c)}”`).join(', ')} isn't in your product details. Keep it only if it's true.</p>`:'';
// One video, up to 3 hooks. Scene 1 is Hook A; S.extra holds the other openings ({id, opt, say, text, secs}, opt = its place
// in S.hookOptions). Everything keyed by scene (files, data-i, the phone's QR codes) uses the scene's number, or the extra
// hook's id ('h…'), so the rest of the video is written, filmed and said only once. build() makes one video per hook.
const MAX_HOOKS=3,isH=k=>typeof k==='string'&&k[0]==='h',keyOf=v=>/^h/.test(v)?v:+v;
const hookAt=k=>S.extra.find(x=>x.id===k),itemAt=k=>isH(k)?hookAt(k):S.scenes[k];
const sceneAt=k=>{if(!isH(k))return S.scenes[k];const x=hookAt(k);return x&&{...S.scenes[0],...x,shot:'A new opening that looks different from Hook A',type:'Hook'}};
const hookName=k=>'Hook '+'ABC'[isH(k)?S.extra.findIndex(x=>x.id===k)+1:0];
const isHook=k=>isH(k)||k===0&&S.extra.length>0,sceneName=k=>isHook(k)?hookName(k):'scene '+(k+1),sceneTag=k=>isHook(k)?'🎣 '+hookName(k):`${k+1} · ${esc(S.scenes[k].type)}`;
// Filming order: every hook first, then the scenes they share.
const allKeys=()=>S.scenes.length?[0,...S.extra.map(x=>x.id),...S.scenes.map((s,i)=>i).slice(1)]:[];
// Reading order (teleprompter and phone): the whole script, then the extra hooks.
const readList=()=>[...S.scenes.map((s,i)=>({key:i,say:s.say})),...S.extra.map(x=>({key:x.id,say:x.say}))];
const shortText=l=>{const w=String(l||'').trim().split(/\s+/).filter(Boolean),c=String(l||'').split(/[,.!?;:—]/)[0].trim(),n=c.split(/\s+/).length;
  return w.length<=7?w.join(' ').replace(/\.$/,''):n>1&&n<=7?c:w.slice(0,6).join(' ')+'…'};
function setOptions(list){S.hookOptions=[S.scenes[0]?.say||'',...S.extra.map(x=>x.say),...(list||[]).filter(h=>h&&!S.extra.some(x=>x.say===h))];S.hook=0;S.extra.forEach((x,j)=>{x.opt=j+1})}
function addHook(opt,say){const x={id:'h'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),opt,say,text:shortText(say),secs:3,claims:S.optClaims?.[say],vk:take?.list?.find(y=>(y.key===0||isH(y.key))&&y.say===say)?.key};x.secs=fitSecs(x);S.extra.push(x);
  status(`🎣 Added as ${hookName(x.id)}. You'll get ${S.extra.length+1} videos. Tap it again to take it out.`);return x}
// Takes a hook out (0 = Hook A: the next hook moves up into scene 1). Asks first when something was filmed or recorded for it.
function dropHook(k){const n=hookName(k),had=(files.get(k)||[]).length;if(had&&!confirm(`Take out ${n}? What you filmed just for it goes too.`))return;
  (files.get(k)||[]).forEach(dropTake);files.delete(k);let x=hookAt(k);
  if(!isH(k)){x=S.extra[0];const s=S.scenes[0];if(s.claims)S.optClaims={...S.optClaims,[s.say]:s.claims};S.hook=x.opt;s.say=x.say;s.text=x.text;s.claims=x.claims;s.vk=vkOf(x.id);delete s.own;refit(0);
    if(files.has(x.id)){files.set(0,files.get(x.id));files.delete(x.id)}}
  S.extra=S.extra.filter(y=>y!==x);S.lineUndo=null;
  status(S.extra.length?`${n} is out. You'll get ${S.extra.length+1} videos.`:`${n} is out. You'll get one video.`)}
function tapHook(i){if(i===S.hook){if(S.extra.length)dropHook(0);else status('This is your opening line now. Tap another one to get a second video.');return}
  const x=S.extra.find(y=>y.opt===i);if(x)return dropHook(x.id);
  if(S.extra.length>=MAX_HOOKS-1)return status('That\'s 3 hooks, the most for one video. Tap a picked one to take it out first.');addHook(i,S.hookOptions[i])}
function ownHook(){if(S.extra.length>=MAX_HOOKS-1)return status('That\'s 3 hooks, the most for one video. Tap a picked one to take it out first.');
  if(!S.hookOptions.length){S.hookOptions=[S.scenes[0]?.say||''];S.hook=0}S.hookOptions.push('');const x=addHook(S.hookOptions.length-1,'');save();paint();
  const el=body.querySelector(`[data-i="${x.id}"]`);el?.scrollIntoView({block:'center'});el?.focus();status(`Write ${hookName(x.id)}, then tap Next.`)}
// Where a hook's voice is: under its own key, or (vk) the key it was recorded with, when hooks swapped places since.
const vkOf=k=>itemAt(k)?.vk??k,noVk=()=>{for(const x of [...S.scenes,...S.extra])delete x.vk};
const hasVoice=id=>{const v=vkOf(id);if(hookTakes.has(v))return true;const j=(take?.list||[]).findIndex(x=>x.key===v);return j>=0&&take.marks?.[j]!=null};
// What still keeps the extra hooks from being built, as {step, msg}, or null.
function hookGap(step){for(const x of S.extra){const n=hookName(x.id),none=S.scriptMode==='none';
    if(!(none?x.text:x.say).trim())return {step:'script',msg:`Write ${none?'the words for':'a line for'} ${n}, or take it out.`};
    if(step==='script')continue;
    if(S.voice==='record'&&take&&!hasVoice(x.id))return {step:'voice',msg:`${n} isn't recorded yet. Tap Record next to it.`};
    if(step==='voice')continue;
    if(S.voice==='talking'&&(files.get(0)||[]).length&&!(files.get(x.id)||[]).length)return {step:'footage',msg:`Film ${n} first, or take it out in the Script step.`}}return null}
const refit=(i,live)=>{const x=itemAt(i);if(!x||x.own)return;x.secs=fitSecs(x);if(live){const el=body.querySelector(`input[data-k="secs"][data-i="${i}"]`),t=document.getElementById('agTotal');if(el&&document.activeElement!==el)el.value=x.secs;if(t)t.innerHTML=totalLen()}};
// ✨ Pick for me: an animation and a sound effect for every scene, chosen at random from the ones that suit its type
// (MIX), or the calm ones for a calm video. Words on the scene can call for a sound (CUES, about half the time). Nothing
// repeats inside a video while there's something unused left, and the last few picks for each type (remembered on
// this device) are skipped, so every video and every tap on Pick for me comes out different.
const MIX={Hook:[['pop','bounce','zoomIn','zoomOut','elastic','dropBounce','tada','flipX','rubber'],['whoosh','drop','impact','swoosh','zap','whip','alarm','knock','riseup']],
  Problem:[['shake','wobble','swing','dropBounce','left','jello','zoomOut'],['buzz','wahwah','powerdown','thud','scratch','glitch','tension']],
  Agitate:[['wobble','shake','heartbeat','swing','jello','right','pulse'],['scratch','tension','heartbeat','tick','glitch','rewind','thud']],
  'Demo/Solution':[['slide','left','right','down','riseFade','wipeLeft','wipeUp','flipY','pop','float'],['ding','sparkle','swipe','snap','levelup','powerup','pop','shutter','blip','swoosh']],
  'Social Proof':[['bounce','riseFade','breathe','float','pop','slide','tada','zoomIn'],['sparkle','chime','applause','tada','clap','notify','fairy','ding']],
  CTA:[['elastic','pulse','heartbeat','tada','bounce','rubber','jello','glowPulse'],['click','shopbell','notify','coin','cash','ding','snap','bass']]};
const CALM=[['fade','riseFade','float','breathe','wipeLeft','wipeUp','slide'],['chime','sparkle','fairy','harp','bubbles','pop','pageturn','click','swipe']];
const CUES=[[/[$€£]|\b(price|deal|sale|save|saving|cheap|discount|% off)\b/i,['cash','coin']],[/\b(water|drink|splash|hydrat\w*|juice|shak(e|er|es))\b/i,['splash','bubbles']],[/\b(clean|wash|soap|skin|foam)\w*/i,['bubbles','sparkle']],
  [/\b(wait|stop)\b/i,['scratch','alarm']],[/\b(app|phone|text|message|dm)\b/i,['blip','notify']],[/\b(link|cart|tap|shop|order)\b/i,['click','shopbell']],[/\b(fast|quick|instant|power\w*|energy|charge\w*)\b/i,['zap','powerup']],
  [/\b(hurry|limited|today|minutes?|seconds?)\b/i,['tick']],[/\b(magic|glow\w*|shin(y|e))\b/i,['fairy','sparkle']],[/\b(finally|introducing|meet)\b/i,['tada','drumroll']]];
const FXKEY='tapshop-agent-recent-fx',KEEP=3;
function pickParts(all){const want=S.scenes.filter(s=>all||!s.anim||s.sfx==null);if(!want.length)return;
  let past={};try{past=JSON.parse(localStorage.getItem(FXKEY)||'{}')||{}}catch{}
  const calm=/calm/i.test(S.brief.tone),has=[new Set(anims().map(a=>a[0])),new Set(sfxList().map(a=>a[0]))],used=[{},{}],last=['',''];
  const count=(j,k)=>{if(k)used[j][k]=(used[j][k]||0)+1};
  if(!all)for(const s of S.scenes){count(0,s.anim);count(1,s.sfx)}
  const choose=(j,pool,type)=>{const old=past[type]?.[j]||[],real=pool.filter(k=>!has[j].size||has[j].has(k));
    const cost=k=>(used[j][k]||0)*100+(k===last[j]?50:0)+(old.indexOf(k)+1),low=Math.min(...real.map(cost)),best=real.filter(k=>cost(k)===low),k=best[Math.floor(Math.random()*best.length)]||'';
    count(j,k);past[type]=past[type]||[[],[]];past[type][j]=[...old.filter(x=>x!==k),k].slice(-KEEP);return k};
  for(const s of S.scenes){const type=MIX[s.type]?s.type:'Demo/Solution',m=calm?CALM:MIX[type];
    if(all||!s.anim)s.anim=choose(0,m[0],type);
    if(all||s.sfx==null){const cue=!calm&&Math.random()<.5&&CUES.find(([r])=>r.test(s.text+' '+s.say))?.[1].filter(k=>!used[1][k]&&!(past[type]?.[1]||[]).includes(k));s.sfx=choose(1,cue?.length?cue:m[1],type)}
    last[0]=s.anim;last[1]=s.sfx}
  try{localStorage.setItem(FXKEY,JSON.stringify(past))}catch{}}
const sfxList=()=>window.TapSFX?TapSFX.list:[];
const anims=()=>typeof TEXT_ANIMATIONS!=='undefined'?TEXT_ANIMATIONS.filter(([k])=>!/^giant/.test(k)):[['fade','Fade in / out']];
// Drafts from when every scene type had one fixed animation and sound get a fresh mix once, if nothing was changed.
if(!S.mix){S.mix=1;if(S.scenes.length&&S.scenes.every(s=>{const l=LOOK[s.type]||LOOK['Demo/Solution'];return s.anim===l[0]&&s.sfx===l[1]}))addEventListener('load',()=>{pickParts(true);save()})}
const hasBrand=()=>{try{return (typeof veBrandColors==='function'&&veBrandColors().length>0)||(typeof veBk==='function'&&!!veBk('tapshop-brand-fonts',null))}catch{return false}};

// ---------- dialog ----------
const css=document.createElement('style');
css.textContent=`#agDialog{width:min(720px,96vw);padding:14px 16px}
#agDialog[open]{display:flex;flex-direction:column;gap:8px;overflow:hidden;height:min(88vh,88dvh);max-height:min(88vh,88dvh)}
.ag-head{display:flex;align-items:flex-start;justify-content:space-between;gap:8px}
.ag-head h2{margin:0;font-size:20px}.ag-sub{margin:2px 0 0;font-size:13px;opacity:.7}
.ag-x{flex:none;width:40px;height:40px;padding:0!important;border-radius:50%!important;font-size:22px;line-height:1}
.ag-steps{display:flex;gap:6px;overflow-x:auto;padding-bottom:2px;scrollbar-width:none}.ag-steps::-webkit-scrollbar{display:none}
.ag-steps button{flex:none;border-radius:999px!important;padding:4px 10px!important;font-size:12px;opacity:.55}
.ag-steps button.on{opacity:1;background:var(--ts-pink,#e3125c)!important;color:#fff!important;border-color:var(--ts-pink,#e3125c)!important}.ag-steps button.done{opacity:.9}
.ag-steps button:disabled{opacity:.3}
/* Only the middle scrolls; the header, steps and buttons never shrink. contain + pan-y keep a finger swipe inside the window
   instead of scrolling the page behind it (big touch screens like a folded-open phone). */
.ag-head,.ag-steps,.ag-status,.ag-bar{flex:none}
.ag-body{flex:1 1 auto;min-height:0;overflow:auto;padding:2px 2px 8px;overscroll-behavior:contain;touch-action:pan-y pinch-zoom;-webkit-overflow-scrolling:touch}
.ag-body h3{margin:6px 0 4px;font-size:17px}.ag-help{margin:0 0 10px;font-size:13px;opacity:.75}.ag-help.ag-tip{opacity:1;color:var(--ts-pt,#bf0b4b);font-weight:600;margin:4px 0 6px}
.ag-body label.ag-f{display:block;margin:10px 0;font-size:13px;font-weight:600}
.ag-body label.ag-f input,.ag-body label.ag-f textarea,.ag-body label.ag-f select{display:block;width:100%;margin-top:4px;font-weight:400}
.ag-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin:6px 0 10px}
.ag-card{text-align:left!important;padding:10px 12px!important;border-radius:12px!important;line-height:1.3}
.ag-card b{display:block;font-size:14px}.ag-card small{display:block;opacity:.7;font-size:12px;font-weight:400;margin-top:2px}
.ag-card.on{border-color:var(--ts-pink,#e3125c)!important;box-shadow:inset 0 0 0 1px var(--ts-pink,#e3125c);background:color-mix(in srgb,var(--ts-pink,#e3125c) 10%,transparent)!important}
.ag-chips{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px}.ag-chips button{border-radius:999px!important;padding:5px 12px!important;font-size:13px}
.ag-chips button.on{background:var(--ts-pink,#e3125c)!important;color:#fff!important;border-color:var(--ts-pink,#e3125c)!important}
.ag-sec{border:1px solid #8884;border-radius:16px;padding:12px;margin:14px 0;background:#ffffff06}
.ag-sh{display:flex;align-items:center;gap:8px;margin-bottom:8px;font-size:15px}.ag-sh b{flex:1}.ag-sh{flex-wrap:wrap}.ag-sh>b{flex:1 1 55%;min-width:0}.ag-sh .ag-sum{margin:0;padding:0;white-space:normal}.ag-claim{margin:8px 0 0;padding:8px 10px;border-radius:10px;border:1px solid #f59e0b;background:#f59e0b1f;font-size:13px;line-height:1.4}
.ag-num{flex:none;display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:var(--ts-pink,#e3125c);color:#fff;font-weight:800;font-size:13px}
.ag-opt .ag-num{background:#8888}.ag-sum{font-size:12px;opacity:.75;white-space:nowrap}.ag-sum b{color:var(--ts-pt,#bf0b4b)}
.ag-sc{border:1px solid #8886!important;border-radius:14px!important;padding:0 12px 10px!important;margin:12px 0!important;overflow:hidden}
.ag-sch{display:flex;align-items:center;gap:8px;margin:0 -12px 8px;padding:8px 12px;background:#8881;border-bottom:1px solid #8884}
.ag-snum{flex:none;display:grid;place-items:center;min-width:28px;height:28px;border-radius:9px;background:var(--ts-pink,#e3125c);color:#fff;font-weight:800}
.ag-type{flex:1;min-width:0;font-size:12px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;line-height:1.2;overflow-wrap:anywhere}
.ag-sc input,.ag-sc textarea{box-sizing:border-box}.ag-sc .ag-len input{width:52px}
.t-hook{color:var(--ts-pt,#bf0b4b)}.t-cta{color:#22c55e}.t-prob{color:#f59e0b}.t-sol{color:#38bdf8}.t-mid{color:#a78bfa}
.ag-rm{flex:none;padding:4px 8px!important;font-size:14px;border-radius:9px}
.ag-fl{display:block;font-size:12px;font-weight:700;opacity:.9;margin-top:8px}
.ag-fold{border:1px dashed #8886;border-radius:12px;padding:8px 10px;margin-top:10px}.ag-fold[open]{border-style:solid}
.ag-fold summary{cursor:pointer;font-weight:700;font-size:14px;list-style-position:inside}.ag-fold summary small{display:block;font-weight:500;opacity:.7;margin-left:18px;font-size:12px}
.ag-linefold{border:0;padding:0;margin-top:8px}.ag-linefold summary{font-size:13px;color:var(--ts-pt,#bf0b4b)}
.ag-g{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;opacity:.7;margin:12px 0 0}
.ag-scene{border:1px solid #8885;border-radius:12px;padding:10px 12px;margin:8px 0}
.ag-scene.next{border-color:var(--ts-pink,#e3125c);box-shadow:inset 0 0 0 1px var(--ts-pink,#e3125c)}
.ag-tag{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--ts-pt,#bf0b4b)}
.ag-tag button{font-size:12px;padding:2px 8px!important;text-transform:none;letter-spacing:0}
.ag-tag>span:first-child{flex:1}.ag-addrow{align-items:center}.ag-total{margin-left:auto;font-size:15px;text-align:right}.ag-total b{color:var(--ts-pt,#bf0b4b);font-size:18px}
.ag-len{display:inline-flex;align-items:center;gap:4px;text-transform:none;letter-spacing:0;font-size:13px;color:inherit}.ag-len button{min-width:30px;font-size:16px!important;font-weight:800;padding:2px 0!important}.ag-len input{width:54px;padding:3px 4px;text-align:center;font:inherit;font-weight:700;border-radius:8px}
.ag-scene input,.ag-scene textarea,.ag-scene select{width:100%;margin-top:4px}
.ag-scene .ag-row{display:flex;gap:8px;align-items:flex-end;flex-wrap:wrap;margin-top:6px}.ag-scene .ag-row>label{flex:1 1 140px;font-size:12px}
.ag-shot{font-size:13px;opacity:.85;margin:4px 0}.ag-need{display:block;margin:2px 0 8px;font-size:13px;line-height:1.45;color:var(--ts-pt,#bf0b4b)}.ag-move{margin:0 4px;padding:2px 4px;font-size:12px;border-radius:8px;max-width:96px}.ag-retake{margin:0 4px;padding:2px 8px!important;font-size:12px;border-radius:8px;color:var(--ts-pt,#bf0b4b)}.ag-hooks .ag-card small{white-space:normal;font-size:13px;line-height:1.35}.ag-ai{display:flex;gap:6px;overflow-x:auto;align-items:center;margin:8px 0 2px;padding-bottom:2px;scrollbar-width:thin}.ag-ai span{flex:none;font-size:12px;font-weight:700;color:var(--ts-pt,#bf0b4b)}.ag-ai button{flex:none;font-size:12px;padding:5px 10px;border-radius:999px;white-space:nowrap}.ag-ai button.on{border-color:var(--ts-pink,#e3125c);color:var(--ts-pt,#bf0b4b)}
.ag-files{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.ag-file{display:inline-flex;align-items:center;gap:6px;font-size:12px;border:1px solid #8886;border-radius:999px;padding:3px 4px 3px 10px;max-width:100%}
.ag-file span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:180px}.ag-file button{width:24px;height:24px;padding:0!important;border-radius:50%!important;font-size:13px}
.ag-btns{display:flex;flex-wrap:wrap;gap:8px;margin-top:6px}
.ag-meter{margin:6px 0 2px;padding:10px 12px;border-radius:14px;border:2px solid var(--ts-pink,#e3125c);background:color-mix(in srgb,var(--ts-pink,#e3125c) 8%,transparent)}.ag-meter.ok{border-color:#22c55e;background:#22c55e14}
.ag-mtop{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:4px 10px}.ag-mtop b{font-size:16px}.ag-mtop span{font-size:12px;opacity:.8}
.ag-stats{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px;margin:10px 0}.ag-stat{border:1px solid #8884;border-radius:14px;padding:10px 12px;display:flex;flex-direction:column;gap:2px;text-align:left;min-width:0}.ag-stat span{font-size:12px;opacity:.75}.ag-stat b{font-size:18px;line-height:1.2;overflow-wrap:anywhere}.ag-done .ag-stat b{display:block;font-size:18px;margin:0}.ag-stat small{font-size:12px;opacity:.7}.ag-stat:first-child{border:2px solid var(--ts-pink,#e3125c);background:color-mix(in srgb,var(--ts-pink,#e3125c) 8%,transparent)}.ag-stat:first-child b{color:var(--ts-pt,#bf0b4b);font-size:22px}
.ag-total{position:sticky;top:-2px;z-index:3;margin:0 -2px 10px;padding:8px 2px 10px;background:var(--ts-surface,#16161a)}.ag-total .ag-meter{margin:0}.ag-total .ag-mtop b{font-size:15px}
.ag-mbar{height:8px;margin-top:8px;border-radius:99px;background:#8883;overflow:hidden}.ag-mbar i{display:block;height:100%;border-radius:inherit;background:var(--ts-pink,#e3125c);transition:width .3s}.ag-meter.ok .ag-mbar i{background:#22c55e}.ag-meter.ok .ag-mtop span{color:#22c55e;opacity:1;font-weight:700}
.ag-clipname em{flex:none;font-style:normal;font-size:12px;font-weight:700;padding:2px 8px;border-radius:99px;background:#8882}
.ag-clip{margin:10px 0 0;padding:10px;border:1px solid #8886;border-radius:14px;background:#8881}
.ag-clipname{display:flex;align-items:center;gap:6px;font-size:13px;min-width:0}.ag-clipname span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;opacity:.85}
.ag-clipbtns{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}.ag-clipbtns button{min-height:44px;border-radius:12px!important;font-weight:700;font-size:14px}
.ag-clipbtns button[data-act=rmFile]{color:#f87171}
.ag-ex{margin:2px 0 6px;font-size:13px;line-height:1.4;opacity:.85}
.ag-shotlist{display:block;margin:4px 0 12px;padding:14px 16px;border-radius:16px;border:2px solid var(--ts-pink,#e3125c);background:color-mix(in srgb,var(--ts-pink,#e3125c) 10%,transparent)}.ag-shotlist b{display:block;font-size:18px;margin-bottom:4px}.ag-shotlist span{display:block;font-size:14px;line-height:1.45;opacity:.85}
.ag-action{display:block;width:100%;margin-top:10px;min-height:50px;border-radius:14px!important;border:none!important;background:linear-gradient(135deg,var(--ts-pink,#e3125c),var(--ts-pink,#e3125c))!important;color:#fff!important;font:800 16px system-ui,sans-serif!important;box-shadow:0 4px 14px color-mix(in srgb,var(--ts-pink,#e3125c) 33%,transparent);cursor:pointer}
.ag-action:active{transform:scale(.98)}
.ag-phone{display:block;width:100%;margin-top:8px;min-height:44px;border-radius:14px!important;border:2px dashed color-mix(in srgb,var(--ts-pink,#e3125c) 67%,transparent)!important;background:transparent!important;color:inherit!important;font:700 15px system-ui,sans-serif!important;cursor:pointer}.ag-phone.on{border-style:solid!important;background:color-mix(in srgb,var(--ts-pink,#e3125c) 8%,transparent)!important}
.ag-qr{display:flex;gap:14px;align-items:center;margin-top:8px;padding:12px;border-radius:16px;border:2px solid var(--ts-pink,#e3125c);background:color-mix(in srgb,var(--ts-pink,#e3125c) 8%,transparent)}.ag-qr img,.ag-qr .ag-qrph{width:148px;height:148px;flex:none;border-radius:10px;background:#fff;padding:6px;box-sizing:border-box}.ag-qr .ag-qrph{display:grid;place-items:center;color:#555;font-size:13px;text-align:center}.ag-qr b{display:block;font-size:16px;margin-bottom:4px}.ag-qr span{display:block;font-size:14px;line-height:1.45;opacity:.85}.ag-qr small{display:block;margin-top:8px;font-size:13px;color:var(--ts-pt,#bf0b4b);font-weight:700}.ag-qr small i{display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--ts-pink,#e3125c);margin-right:6px;animation:agBlink 1.2s infinite}@keyframes agBlink{50%{opacity:.25}}
@media (max-width:520px){.ag-qr{flex-direction:column;text-align:center}}
.ag-best{position:relative;border:2px solid var(--ts-pink,#e3125c)!important;background:color-mix(in srgb,var(--ts-pink,#e3125c) 15%,transparent)!important;font-weight:700}.ag-best::after{content:'⭐ Best';position:absolute;top:-9px;right:-6px;padding:1px 7px;border-radius:999px;background:var(--ts-pink,#e3125c);color:#fff;font-size:10px;font-weight:800;line-height:16px}
.ag-rec{margin:4px 0 12px;padding:12px 14px;border-radius:14px;border:2px solid var(--ts-pink,#e3125c);background:linear-gradient(90deg,color-mix(in srgb,var(--ts-pink,#e3125c) 13%,transparent),#fbbf2418);font-size:14px;line-height:1.45}.ag-rec b{color:var(--ts-pt,#bf0b4b)}
.ag-take{display:flex;align-items:center;gap:10px;margin:2px 0 10px}.ag-take b{display:block;font-size:15px}.ag-take small{display:block;font-size:12px;opacity:.7;margin-top:1px}
.ag-ok{flex:none;display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:#22c55e;color:#fff;font-weight:800;font-size:17px}
.ag-audio{display:block;width:100%;margin:0 0 4px}
.ag-fxpill{display:inline-block;margin:6px 0 0;padding:4px 10px;border-radius:999px;background:color-mix(in srgb,var(--ts-pink,#e3125c) 12%,transparent);color:var(--ts-pt,#bf0b4b);font-size:12px;font-weight:700}
.ag-row2{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}.ag-row2.ag-one{grid-template-columns:1fr}.ag-row2 button{min-height:46px;border-radius:12px!important;font-weight:700}
.ag-note{margin:12px 0 0;padding:10px 12px;border-radius:12px;background:#8881;font-size:13px;line-height:1.45;opacity:.9}
#agHooks .ag-btns button{min-height:44px}.ag-hookrow{display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid #8883;font-size:14px}.ag-hookrow>div{flex:1;min-width:0}.ag-hookrow small{display:block;opacity:.7;font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ag-hookrow button{min-height:44px;border-radius:12px!important}
.ag-vid{border:1px solid #8884;border-radius:14px;padding:12px;margin:10px 0;text-align:left}.ag-vid b.ag-vn{font-size:15px;margin:0 0 2px}.ag-vid p{margin:0;font-size:13px;line-height:1.45;opacity:.8}
.ag-dim{font-size:12px;opacity:.6;font-weight:400}.ag-sec .ag-cards{margin:0}.ag-sec .ag-check{margin:2px 0 4px}.ag-sec label.ag-f{margin-bottom:0}
.ag-check{display:flex!important;align-items:center;gap:8px;font-size:14px;margin:10px 0}.ag-check input{width:20px;height:20px;flex:none}
.ag-sum{margin:6px 0;padding-left:18px;line-height:1.7}.ag-done{text-align:center;padding:24px 8px}.ag-done b{display:block;font-size:22px;margin-bottom:6px}
.ag-status{margin:0;font-size:13px;min-height:1.2em;opacity:.85}
.ag-bar{display:flex;gap:8px}.ag-bar button{flex:1 1 0;min-width:0;min-height:48px;font-size:16px;font-weight:700}.ag-bar button[hidden]{display:none}
.ag-card.on b::after{content:' ✓';color:var(--ts-pt,#bf0b4b)}
/* The editor theme paints every pressed button in its own colours; the agent's picks must stay pink in light and dark. */
html body #agDialog .ag-card.on{background:color-mix(in srgb,var(--ts-pink,#e3125c) 12%,transparent)!important;color:inherit!important;border-color:var(--ts-pink,#e3125c)!important;box-shadow:inset 0 0 0 2px var(--ts-pink,#e3125c)!important}
html body #agDialog .ag-chips button.on,html body #agDialog .ag-steps button.on{background:var(--ts-pink,#e3125c)!important;color:#fff!important;border-color:var(--ts-pink,#e3125c)!important}
@media (max-width:700px),(pointer:coarse){#agDialog[open]{width:100vw;max-width:100vw;height:100vh;height:100dvh;max-height:100dvh;margin:0;inset:0;border-radius:0;border:0;padding:10px 12px calc(10px + env(safe-area-inset-bottom))}}`;
document.head.appendChild(css);

const dlg=document.createElement('dialog');dlg.id='agDialog';dlg.className='closable';dlg.setAttribute('aria-labelledby','agTitle');
dlg.innerHTML=`<div class="ag-head"><div><h2 id="agTitle">🪄 Build My Video With AI</h2><p class="ag-sub">Your footage, your voice. AI helps put it together.</p></div><button type="button" class="ag-x" aria-label="Close" title="Close">×</button></div>
<nav class="ag-steps" id="agSteps" aria-label="Steps"></nav>
<div class="ag-body" id="agBody"></div>
<p class="ag-status" id="agStatus" role="status"></p>
<div class="ag-bar"><button type="button" id="agBack">← Back</button><button type="button" class="primary" id="agNext">Next →</button></div>
<input type="file" id="agFile" accept="video/*" multiple hidden>`;
document.body.appendChild(dlg);
const body=byId('agBody'),status=s=>byId('agStatus').textContent=s,nextBtn=byId('agNext'),backBtn=byId('agBack'),fileIn=byId('agFile');
let fileTarget=-1;

// ---------- each step ----------
const card=(act,v,on,title,sub='',extra='')=>`<button type="button" class="ag-card${on?' on':''}" data-act="${act}" data-v="${esc(v)}" aria-pressed="${!!on}" ${extra}><b>${title}</b>${sub?`<small>${sub}</small>`:''}</button>`;
const chip=(act,v,on,label)=>`<button type="button" class="${on?'on':''}" data-act="${act}" data-v="${esc(v)}" aria-pressed="${!!on}">${label}</button>`;
const opts=(list,cur)=>list.map(([k,v])=>`<option value="${esc(k)}"${k===cur?' selected':''}>${esc(v)}</option>`).join('');

// A quick, real-life way to film each kind of scene: two per type (alternating so scenes next to each other differ),
// one set for b-roll and one for talking to the camera. P = the product's name.
const EXAMPLES={
  'Hook':[['Start close on {P}, then pull back fast so it fills the frame','Drop {P} onto the table or into your hand, in one quick move'],['Lean into the camera and say your line like you\'re telling a friend a secret','Hold {P} up next to your face and say your line with a big reaction']],
  'Problem':[['Show the old way going wrong: the mess, the struggle, the thing that annoys you','Film your hands trying (and failing) with what you used before'],['Shake your head and say it with a tired, been-there face','Hold up the old thing and say your line like you\'re fed up with it']],
  'Agitate':[['A slow close-up of the worst part: the stain, the smell, the clutter','Film it twice in a row, a little closer each time, so it feels like it keeps happening'],['Count on your fingers as you list what goes wrong','Say it a little louder and faster, like you\'ve had enough']],
  'Demo/Solution':[['Show {P} working from start to finish, hands only, close up','Film the before and after in the same spot, so the change is easy to see'],['Hold {P} up and show the one thing you love most while you talk','Use {P} on camera and talk us through it as you go']],
  'Social Proof':[['Scroll through real reviews or messages on your phone screen','Show {P} being used at home: on the shelf, in your bag, every day'],['Say it like a friend sharing a real result, with a smile','Point at {P} and say your line with total confidence']],
  'CTA':[['Hold {P} toward the camera, then point down to the link','End on {P} sitting nicely in the frame, with space for the words'],['Smile, point down at the link and say your line clearly','Hold {P} next to your face, nod and say your line']]};
const example=(s,i)=>{const t=EXAMPLES[s.type]||EXAMPLES['Demo/Solution'],l=t[S.voice==='talking'?1:0][i%2],p=(S.brief.product||'').trim();return l.replace(/\{P\}/g,p||'it')};
// Voice step: every extra hook with whether it's recorded, and a button to record just that one.
const hookRows=()=>S.extra.map(x=>{const n=hookName(x.id),ok=hasVoice(x.id),own=hookTakes.get(vkOf(x.id));return `<div class="ag-hookrow"><div><b>${ok?'✅':'🎣'} ${n}</b><small>${esc(x.say)}</small>${own?`<audio controls src="${esc(own.url)}" class="ag-audio"></audio>`:''}</div><button type="button" class="${ok?'':'primary'}" data-act="recHook" data-i="${x.id}">${ok?'↺ Redo':'🎙️ Record'}</button></div>`}).join('');
const VIEWS={
about(){const b=S.brief;return `<h3>Tell me about it</h3><p class="ag-help">What are you making a video for? Only use claims the brand approved.</p>
  <label class="ag-f">Product name *<input data-k="brief.product" maxlength="120" value="${esc(b.product)}" placeholder="e.g. GlowDrop Vitamin C Serum"></label>
  <label class="ag-f">Key benefits *<textarea data-k="brief.benefits" rows="4" maxlength="1500" placeholder="Fades dark spots, lightweight, no sticky feel">${esc(b.benefits)}</textarea></label>
  <label class="ag-f">Who it's for (optional)<input data-k="brief.audience" maxlength="400" value="${esc(b.audience)}" placeholder="Busy moms, gym beginners…"></label>
  <div class="ag-g">Where will you post it?</div><div class="ag-chips">${PLATFORMS.map(([id,n,a])=>chip('platform',id,b.platform===id,`${esc(n)} · ${a}`)).join('')}</div>
  <div class="ag-g">How long?</div><div class="ag-chips">${[15,30,60].map(n=>chip('length',n,b.length===n,n+' s')).join('')}</div>
  <label class="ag-f">Tone<select data-k="brief.tone">${opts(TONES.map(t=>[t,t]),b.tone)}</select></label>`},
story(){const list=STORIES.slice(1).filter(s=>!S.group||s[1]===S.group);
  return `<h3>Pick a story</h3><p class="ag-help">The shape of your video. Not sure? Let the AI pick.</p>
  <div class="ag-cards">${card('story','AUTO',S.story==='AUTO','✨ Pick for me','The AI picks the best story for your product.')}</div>
  <div class="ag-chips">${chip('group','',!S.group,'All 24')}${GROUPS.map(g=>chip('group',g,S.group===g,g)).join('')}</div>
  ${(S.group?[S.group]:GROUPS).map(g=>`<div class="ag-g">${g}</div><div class="ag-cards">${list.filter(s=>s[1]===g).map(s=>card('story',s[0],S.story===s[0],esc(s[2]),esc(s[3]))).join('')}</div>`).join('')}`},
script(){const m=S.scriptMode,n=S.scenes.length;
  // Three numbered sections: how to write it, the scenes themselves, then optional AI help folded away.
  let h=`<h3>Your script</h3><p class="ag-help">What you'll say in each scene. Write it, check your scenes, then tap <b>Next</b>.</p>
  <section class="ag-sec"><div class="ag-sh"><span class="ag-num">1</span><b>How do you want your script?</b></div>
  <div class="ag-cards">${card('mode','ai',m==='ai','✨ Write it for me','AI writes it from your product')}${card('mode','own',m==='own','I have my own','Paste your lines')}${card('mode','none',m==='none','No talking','Words on screen only')}</div>`;
  if(m==='own')h+=`<label class="ag-f">One line per scene. The first is your hook, the last your call to action.<textarea data-k="ownLines" rows="6" placeholder="Stop scrolling if your shakes are chalky.&#10;Mine always were…&#10;Then I found this bottle.&#10;Tap the link to get yours.">${esc(S.ownLines)}</textarea></label><div class="ag-btns"><button type="button" class="primary" data-act="own">Use my lines</button></div>`;
  else h+=`<div class="ag-btns"><button type="button" class="primary" data-act="write" ${busy?'disabled':''}>${busy?'Writing…':n?'↻ Write a new one':'✨ Write my script'}</button></div>`;
  h+=`</section>`;
  if(!n)return h;
  h+=`<section class="ag-sec"><div class="ag-sh"><span class="ag-num">2</span><b>${esc(S.title||'Your scenes')}</b><span class="ag-sum">${n} scene${n>1?'s':''} · ⏱️ <span id="agTotal">${totalLen()}</span></span></div>
  <p class="ag-help">✏️ Tap any text to change it. Each scene lasts as long as its words take to say, and follows along as you type. <b>− / +</b> sets it yourself.</p>${S.scenes.some(x=>x.own)?'<div class="ag-btns"><button type="button" data-act="fitAll">⏱️ Fit every scene to its words</button></div>':''}`+
  S.scenes.map((s,i)=>`<div class="ag-scene ag-sc"><div class="ag-sch"><span class="ag-snum">${i+1}</span><span class="ag-type ${typeTone(s.type)}">${esc(s.type||'Scene')}</span>
    <span class="ag-len" title="How long this scene lasts"><button type="button" data-act="secs" data-i="${i}" data-v="-0.5" aria-label="Shorter">−</button><input type="number" inputmode="decimal" min="1" max="60" step="0.5" data-k="secs" data-i="${i}" value="${s.secs}" aria-label="Scene ${i+1} length in seconds">s<button type="button" data-act="secs" data-i="${i}" data-v="0.5" aria-label="Longer">+</button></span>
    <button type="button" class="ag-rm" data-act="rmScene" data-i="${i}" aria-label="Remove scene ${i+1}" title="Remove this scene">🗑</button></div>
    ${m==='none'?'':`<label class="ag-fl">🗣️ What you say<textarea data-k="say" data-i="${i}" rows="2">${esc(s.say)}</textarea></label>`}
    <label class="ag-fl">🔤 Words on screen<input data-k="text" data-i="${i}" maxlength="120" value="${esc(s.text)}"></label>${claimNote(s)}${lineAI(i)}</div>`).join('')+
  `<div class="ag-btns ag-addrow"><button type="button" data-act="addScene">＋ Add a scene</button></div></section>`;
  {const c=1+S.extra.length,none=m==='none';
    h+=`<section class="ag-sec" id="agHooks"><div class="ag-sh"><span class="ag-num">3</span><b>🎣 One video, 3 hooks</b><span class="ag-sum">${c>1?`<b>${c} videos</b>`:'optional'}</span></div>
    <p class="ag-help">Your hook is how the video starts. ${none?'Add':'Pick'} up to 3 and you get <b>a finished video for each one</b>. Everything after the hook you film just once.</p>`;
    if(!none&&S.hookOptions.length>1)h+=`<div class="ag-cards ag-hooks">${S.hookOptions.map((o,i)=>{if(!o)return '';const x=S.extra.find(y=>y.opt===i),on=i===S.hook||!!x;return card('hook',i,on,on?(i===S.hook?'Hook A':hookName(x.id)):'＋ Add this hook',esc(o))}).join('')}</div>`;
    h+=S.extra.map(x=>`<div class="ag-scene ag-sc"><div class="ag-sch"><span class="ag-type t-hook">🎣 ${hookName(x.id)}</span><button type="button" class="ag-rm" style="margin-left:auto;min-width:44px;min-height:44px" data-act="dropHook" data-i="${x.id}" aria-label="Take out ${hookName(x.id)}" title="Take this hook out">🗑</button></div>
      ${none?'':`<label class="ag-fl">🗣️ What you say<textarea data-k="say" data-i="${x.id}" rows="2" maxlength="300">${esc(x.say)}</textarea></label>`}
      <label class="ag-fl">🔤 Words on screen<input data-k="text" data-i="${x.id}" maxlength="120" value="${esc(x.text)}"></label>${claimNote(x)}</div>`).join('');
    h+=`<div class="ag-btns">${none?'':`<button type="button" data-act="newHooks" ${busy?'disabled':''}>↻ 3 new hooks</button>`}${c<MAX_HOOKS?`<button type="button" data-act="ownHook">✏️ Write my own</button>`:''}</div></section>`}
  h+=`<section class="ag-sec ag-opt"><div class="ag-sh"><span class="ag-num">4</span><b>Extra AI help</b><span class="ag-sum">optional</span></div>`;
  h+=`<details class="ag-fold" data-fold="ask" ${UI.ask||S.prev?'open':''}><summary>💬 Change the whole script <small>Tell the AI what to change</small></summary><p class="ag-help">Like you'd tell a friend. It keeps everything else.</p>
    <div class="ag-chips">${ASKS.map(a=>`<button type="button" data-act="ask" data-v="${esc(a)}" ${busy?'disabled':''}>${esc(a)}</button>`).join('')}</div>
    <label class="ag-f"><textarea data-k="ask" rows="2" maxlength="500" placeholder="e.g. make it funnier, or mention it's dishwasher safe">${esc(S.ask||'')}</textarea></label>
    <div class="ag-btns"><button type="button" class="primary" data-act="askGo" ${busy?'disabled':''}>✨ Change it</button>${S.prev?`<button type="button" data-act="undoAsk" ${busy?'disabled':''}>↩ Undo last change</button>`:''}</div></details></section>`;
  return h},
footage(){let h=`<div class="ag-shotlist"><b>🎬 Your shot list</b><span>Film scene by scene with shot ideas and use scripts as guides every step of the way.${phoneOK()?' 📱 Rather use your phone? Tap <b>Film on my phone</b> under a scene and scan the QR code.':''}</span></div>`+totalMeter();if(phoneOK())phoneStart();
  const keys=allKeys(),talk=S.voice==='talking',nextI=keys.find(k=>!(files.get(k)||[]).length&&(!isH(k)||talk));
  h+=keys.map((i,n)=>{const s=sceneAt(i),fl=files.get(i)||[];return `<div class="ag-scene${i===nextI?' next':''}"><div class="ag-tag"><span>${sceneTag(i)}${i===nextI?' · next to film':''}</span></div>
    <p class="ag-shot">🎥 <b>Shot idea:</b> ${esc(s.shot||'Anything that shows: '+(s.text||s.say))}</p>
    <p class="ag-ex">💡 <b>Example:</b> ${esc(example(s,n))}</p>
    <p class="ag-need">⏱️ <b>About ${filmSecs(s)} seconds</b> ${S.voice==='talking'?'· say your line in one take, with a breath before and after':'· a little extra is fine, we trim it to fit'}</p>
    ${isH(i)&&!fl.length?`<p class="ag-help">${talk?`Say this opening on camera, just like Hook A.`:`Want a different start? Film one. If you skip it, ${hookName(i)} starts with Hook A's clip.`}</p>`:''}${filmed(fl,filmSecs(s))}
    ${fl.map((x,j)=>`<div class="ag-clip"><div class="ag-clipname">🎞️ <span>${esc(x.name)}</span>${clipDur(x)?`<em>${fmtS(clipDur(x))}</em>`:''}</div><div class="ag-clipbtns">${window.VideoCamera?`<button type="button" data-act="retake" data-i="${i}" data-j="${j}" aria-label="Retake this clip">↺ Retake</button>`:''}<button type="button" data-act="rmFile" data-i="${i}" data-j="${j}" aria-label="Remove this clip">✕ Remove</button></div></div>`).join('')}
    <button type="button" class="ag-action" data-act="${touch()?'filmLine':'film'}" data-i="${i}" style="${fl.length?'background:transparent!important;color:var(--ts-pt,#bf0b4b)!important;border:2px solid var(--ts-pink,#e3125c)!important;box-shadow:none':'background:linear-gradient(135deg,var(--ts-pink,#e3125c),var(--ts-pink,#e3125c))!important;color:#fff!important;border:none!important'}">${fl.length?(isFull(fl,filmSecs(s))?'🎬 Bonus take':'🎬 Film more'):'🎬 Lights, camera, action!'}</button>${phoneBox(i)}</div>`}).join('');
  return h},
voice(){const v=S.voice,none=S.scriptMode==='none';
  const sec=(n,title,body,sum='')=>`<section class="ag-sec"><div class="ag-sh"><span class="ag-num">${n}</span><b>${title}</b>${sum}</div>${body}</section>`;
  let h=`<h3>Voice + captions</h3><p class="ag-help">${none?'You picked no talking, so music and words on screen carry the video.':'How will people hear your script?'}</p>`;
  h+=sec(1,'How you\'ll be heard',`<div class="ag-cards">${card('voice','record',v==='record','🎙️ Record a voiceover','With a teleprompter')}${card('voice','talking',v==='talking','🗣️ I\'ll talk while I film','Use the sound from my filming')}${card('voice','none',v==='none','🔇 No voice','Music and text only')}</div>`);
  let n=2;
  if(v==='record')h+=sec(n++,'Your voiceover',take
    ?`<div class="ag-take"><span class="ag-ok">✓</span><div><b>Voiceover ready</b><small>${take.dur.toFixed(1)} s · ${take.list?.some(x=>isH(x.key))?'we split it into your videos for you':'scenes line up with when you said them'}</small></div></div>
      <audio controls src="${esc(take.url)}" class="ag-audio"></audio>
      ${take.fx?`<p class="ag-fxpill">🎚️ ${esc(fxLabel(take.fx))}</p>`:''}
      <div class="ag-row2">${window.veVoiceStudio?`<button type="button" class="primary" data-act="voiceFx">🎚️ Edit my voice</button>`:''}<button type="button" data-act="record">↺ Record again</button></div>${voicePhoneBox()}
      ${window.veVoiceStudio&&!take.fx?`<p class="ag-note">🎚️ <b>Edit my voice</b> removes fan and AC noise and adds effects like podcast, reverb or echo. You can listen before you keep it.</p>`:''}${hookRows()}`
    :`<p class="ag-help ag-tip">👇 Tap <b>Open the teleprompter</b> to record. Your script scrolls on screen while you read it out loud.${S.extra.length?` ${S.extra.map(x=>hookName(x.id)).join(' and ')} ${S.extra.length>1?'come':'comes'} right after your script, so you record everything in one go.`:''}</p><div class="ag-row2 ag-one"><button type="button" class="primary" data-act="record">🎙️ Open the teleprompter</button></div>${voicePhoneBox()}`);
  if(v==='record'&&phoneOK())phoneStart();
  if(v!=='none')h+=sec(n,'Captions',`<label class="ag-check"><input type="checkbox" data-k="captions" ${S.captions?'checked':''}> ✨ Auto captions <small class="ag-dim">words appear as you speak</small></label>${S.captions?`<label class="ag-f">Caption style<select data-k="capStyle">${opts(CAPS,S.capStyle)}</select></label>`:''}`);
  return h},
parts(){const sx=[['','None'],...sfxList().map(([k,e,n])=>[k,e+' '+n])],an=anims(),groups=window.veMusicGroups?veMusicGroups():[];
  const music=[['auto','✨ Pick for me'],['','No music'],...groups.flatMap(([l,ks])=>ks.filter(k=>window.veMoods?.[k]).map(k=>[k,l.split(' ')[0]+' '+veMoods[k].name]))];
  return `<h3>🎨 Text, graphics + sounds</h3><p class="ag-help">This step adds the fun stuff on top of your video: words on screen, emoji, call-to-action buttons (like “Shop now”), animations, sound effects and music. Tap ✨ Pick for me, or choose each part yourself. 🎲 Surprise me gives every part its own eye-catching style. You can change anything later in the editor.</p>
  <div class="ag-btns"><button type="button" data-act="pick">✨ Pick for me</button></div>
  ${hasBrand()?`<label class="ag-check"><input type="checkbox" data-k="brand" ${S.brand?'checked':''}> ★ Use my brand kit (fonts and colours)</label>`:''}
  ${S.scenes.map((s,i)=>`<div class="ag-scene"><div class="ag-tag"><span>${sceneTag(i)}</span></div>
    <label>Words on screen<input data-k="text" data-i="${i}" maxlength="120" value="${esc(s.text)}" placeholder="Leave empty for no text"></label>
    <div class="ag-row"><label>Look<select data-k="look" data-i="${i}">${opts([['','🎲 Surprise me'],...Object.entries(TLOOKS).map(([k,[n]])=>[k,n])],s.look||'')}</select></label>
    <label>Animation<select data-k="anim" data-i="${i}">${opts(an,s.anim||'fade')}</select></label>
    <label>Sound effect<select data-k="sfx" data-i="${i}">${opts(sx,s.sfx)}</select></label><button type="button" data-act="sfxPlay" data-i="${i}" aria-label="Play sound">▶</button></div></div>`).join('')}
  ${S.extra.map(x=>`<div class="ag-scene"><div class="ag-tag"><span>${sceneTag(x.id)}</span></div><label>Words on screen<input data-k="text" data-i="${x.id}" maxlength="120" value="${esc(x.text)}"></label><p class="ag-help" style="margin:6px 0 0">Same look, animation and sound as Hook A.</p></div>`).join('')}
  <div class="ag-g">Music</div><div class="ag-row" style="display:flex;gap:8px;align-items:center"><select data-k="music" style="flex:1">${opts(music,S.music)}</select><button type="button" data-act="musicPlay" aria-label="Listen">▶ Listen</button></div>`},
build(){const st=STORIES.find(s=>s[0]===S.story);
  if(S.built&&S.videos?.length>1)return `<div class="ag-done"><b>🎉 Your ${S.videos.length} videos are ready!</b><p class="ag-help">Same video, different start. You'll also find them under ⌂ Start → Recent videos, and you can still change anything.</p></div>
  ${S.videos.map(v=>`<div class="ag-vid"><b class="ag-vn">🎣 ${esc(v.name)} · ${fmtS(v.len)}</b><p>${esc(v.line)}</p><div class="ag-row2"><button type="button" class="primary" data-act="watchVid" data-v="${esc(v.id)}">▶ Watch</button><button type="button" data-act="editVid" data-v="${esc(v.id)}">✏️ Edit</button></div></div>`).join('')}
  <div class="ag-row2"><button type="button" class="primary" data-act="saveAll">💾 Save all ${S.videos.length}</button><button type="button" data-act="restart">🪄 Make another</button></div>${statTiles(true)}`;
  if(S.built)return `<div class="ag-done"><b>🎉 Your video is ready!</b><p class="ag-help">It's in the editor now: every clip, word, sound and caption can still be changed.</p>
  ${statTiles(true)}
  <div class="ag-btns" style="justify-content:center"><button type="button" class="primary" data-act="watch">▶ Watch it</button><button type="button" data-act="edit">✏️ Edit it</button><button type="button" data-act="restart">🪄 Make another</button></div></div>`;
  return `<h3>Ready to build</h3><p class="ag-help"><b style="color:var(--ts-pt,#bf0b4b)">${esc(S.brief.product)}</b> · ${esc(st?st[2]:S.story)}. Here's what goes into your video:</p>${S.extra.length?`<p class="ag-note">🎣 You'll get <b>${S.extra.length+1} videos</b>: ${[0,...S.extra.map(x=>x.id)].map(hookName).join(', ')}. Each has its own start, captions and music.</p>`:''}
  ${statTiles(false)}
  <p class="ag-help">If you already have a video open, it's kept in Recent videos.</p>`}};

// ---------- film on my phone ----------
// On a computer each scene can show a QR code (/film/<shoot>?s=<scene>). The phone films with its own camera
// app and uploads into the Vault (📱 Phone takes); here we ask /api/phone-film/<shoot> every 3 s and drop new
// clips into their scene. S.phone keeps the shoot, S.dropTakes the phone clips removed here, so a reload
// brings back the others but not those.
const PH={open:new Set(),vo:false,seen:new Set(),sig:'',busy:null,err:''};
const phoneOK=()=>hasVault()&&!touch()&&typeof fetch==='function';
function phoneScenes(){const talk=S.voice==='talking';return readList().map(({key})=>[key,sceneAt(key)]).map(([k,s])=>({label:isHook(k)?hookName(k):String(s.type||'').slice(0,80),line:(talk?(s.say||s.text):(s.shot||'Anything that shows: '+(s.text||s.say)))||'',say:talk?'':(s.say||''),shot:s.shot||'',secs:filmSecs(s),talk,vline:String(s.say||'').slice(0,600),vsecs:Math.min(60,+s.secs||0)}))}
const phoneIdx=k=>isH(k)?S.scenes.length+S.extra.findIndex(x=>x.id===k):k;
function phoneStart(){const sc=phoneScenes(),list=readList(),sig=JSON.stringify(sc),p=S.phone;
  if(PH.busy||!sc.length||(p&&p.id&&PH.sig===sig&&Date.parse(p.exp)-Date.now()>15*60e3))return;
  PH.busy=fetch('/api/phone-film',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:p?.id,scenes:sc.map(x=>({...x,line:x.line.slice(0,600),say:x.say.slice(0,600),shot:x.shot.slice(0,600)}))})})
    .then(r=>r.ok?r.json():Promise.reject()).then(d=>{const fresh=d.id!==p?.id;S.phone={id:d.id,exp:d.expiresAt,list};PH.sig=sig;PH.err='';save();if(fresh&&(PH.open.size||PH.vo))repaintFootage()})
    .catch(()=>{PH.err='Couldn\'t make the QR code. Check your connection and try again.';if(PH.open.size||PH.vo)repaintFootage()}).finally(()=>{PH.busy=null})}
function phoneBox(i){if(!phoneOK())return '';return qrBox(PH.open.has(i),`data-act="phone" data-i="${i}"`,'Film on my phone',String(phoneIdx(i)),`QR code to film ${sceneName(i)} on your phone`,
  `Your phone shows this scene's ${S.voice==='talking'?'line':'shot'} and opens the camera with it on screen. Film it, and the clip shows up right here.`)}
function voicePhoneBox(){if(!phoneOK())return '';return qrBox(PH.vo,'data-act="phoneVo"',take?'Record again on my phone':'Record on my phone','voice','QR code to record your voiceover on your phone',
  'Your phone opens the same teleprompter. Record, tap ✓ Use this take, and your voiceover shows up right here.')}
function qrBox(on,attrs,label,s,alt,text){const id=S.phone?.id;
  let h=`<button type="button" class="ag-phone${on?' on':''}" ${attrs} aria-expanded="${on}">📱 ${on?'Hide the QR code':label}</button>`;
  if(on)h+=`<div class="ag-qr">${id?`<img src="/api/phone-film/${encodeURIComponent(id)}/qr?s=${s}" alt="${alt}">`:`<div class="ag-qrph">${PH.err?'⚠️':'Making your QR code…'}</div>`}
    <div><b>Scan with your phone's camera</b><span>${text}</span>
    <small>${PH.err?esc(PH.err):'<i></i>Waiting for your phone… keep this open'}</small></div></div>`;
  return h}
// Only a box being typed in holds the repaint back (it would lose what's typed); a clicked button keeps
// focus too, and must not, or clips from the phone arrive without showing. The held repaint runs on leaving the box.
const typingIn=el=>el&&body.contains(el)&&/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName);
let repaintLater=false;
body.addEventListener('focusout',()=>{if(repaintLater)setTimeout(()=>{if(!typingIn(document.activeElement)){repaintLater=false;repaintFootage()}})});
function repaintFootage(){if(typingIn(document.activeElement)){repaintLater=true;return}if(dlg.open&&['footage','voice'].includes(STEPS[S.step][0])){const y=body.scrollTop;paint();body.scrollTop=y}}
let phPoll=false;
async function phoneCheck(){const id=S.phone?.id;if(phPoll||!id||!dlg.open||document.hidden||!phoneOK())return;phPoll=true;
  try{const r=await fetch(`/api/phone-film/${encodeURIComponent(id)}`,{cache:'no-store'});if(!r.ok){if(r.status===404){S.phone=null;save()}return}
    const d=await r.json(),drop=new Set(S.dropTakes||[]);
    for(const t of d.takes||[]){if(PH.seen.has(t.id)||drop.has(t.id)||S.phone?.id!==id)continue;PH.seen.add(t.id);
      if(t.kind==='voice'){await phoneVoice(t,id);continue}
      // A hook's clip stays with its hook, also after scenes were added or removed.
      let k=S.hookClips?.[t.id];if(!k){k=S.phone.list?.[t.scene]?.key;if(isH(k))S.hookClips={...S.hookClips,[t.id]:k};else k=t.scene}
      if(!sceneAt(k))continue;
      try{const res=await fetch(`/api/vault/${encodeURIComponent(t.vaultId)}?raw=1`);if(!res.ok)throw 0;const b=await res.blob();
        const f=new File([b],t.name,{type:b.type||t.contentType||'video/mp4'});f._take=t.id;files.set(k,[...(files.get(k)||[]),f]);
        repaintFootage();status(`📱 New clip from your phone in ${sceneName(k)}.`);toast(`📱 Clip for ${sceneName(k)} arrived`)}
      catch{PH.seen.delete(t.id)}}
    if(d.expired&&dlg.open){S.phone=null;save()}}
  catch{}finally{phPoll=false}}
setInterval(phoneCheck,3000);
// The phone's voiceover replaces the current take (the newest one wins); its scene starts (marks) line the
// video up just like a take recorded here, and lengths changed on the phone's teleprompter come along too.
async function phoneVoice(t,id){try{const res=await fetch(`/api/vault/${encodeURIComponent(t.vaultId)}?raw=1`);if(!res.ok)throw 0;const b=await res.blob();
    if(S.phone?.id!==id)return;const m=t.meta||{},f=new File([b],t.name,{type:b.type||t.contentType||'audio/wav'});
    if(take){dropTake(take);if(take.url)URL.revokeObjectURL(take.url)}
    take={file:f,marks:Array.isArray(m.marks)?m.marks:[],dur:+m.dur||0,url:URL.createObjectURL(f),_take:t.id,list:S.phone.list};hookTakes.clear();noVk();
    if(!take.dur){const a=new Audio(take.url);a.onloadedmetadata=()=>{if(isFinite(a.duration)&&take?._take===t.id){take.dur=a.duration;repaintFootage()}}}
    for(const [k,v] of Object.entries(m.lens||{})){const lk=take.list?.[+k]?.key,sc=itemAt(isH(lk)?lk:+k);if(sc&&+v>0){sc.secs=+v;sc.own=true}}
    if(S.voice!=='record')S.voice='record';PH.vo=false;save();repaintFootage();status('📱 Your voiceover from your phone is here. Tap ▶ to hear it.');toast('📱 Voiceover arrived from your phone')}
  catch{PH.seen.delete(t.id)}}
const dropTake=f=>{if(f&&f._take){S.dropTakes=[...(S.dropTakes||[]),f._take].slice(-300);save()}};

function paint(){const i=S.step;
  byId('agSteps').innerHTML=STEPS.map(([k,l],j)=>`<button type="button" data-step="${j}" class="${j===i?'on':j<i?'done':''}" ${j>S.max?'disabled':''}>${j+1} ${l}</button>`).join('');
  body.innerHTML=VIEWS[STEPS[i][0]]();
  backBtn.hidden=i===0||(S.built&&i===STEPS.length-1);nextBtn.hidden=S.built&&i===STEPS.length-1;
  nextBtn.disabled=busy;nextBtn.textContent=i===STEPS.length-1?(S.extra.length?`🎬 Build my ${S.extra.length+1} videos`:'🎬 Build my video'):'Next →';
  byId('agSteps').querySelector('.on')?.scrollIntoView({inline:'nearest',block:'nearest'});try{fitScreen()}catch{}}

function check(){const k=STEPS[S.step][0];
  if(k==='about'&&(!S.brief.product.trim()||!S.brief.benefits.trim()))return 'Add the product name and its key benefits first.';
  if(k==='script'&&!S.scenes.length)return S.scriptMode==='own'?'Type your lines, then tap Use my lines.':'Tap ✨ Write my script first.';
  if(k==='script'){const g=hookGap('script');if(g)return g.msg}
  if(k==='voice'&&S.voice==='record'&&!take)return 'Tap 🎙️ Open the teleprompter to record your voiceover, or pick another option.';
  if(k==='voice'){const g=hookGap('voice');if(g)return g.msg}
  return ''}
function go(to){if(busy)return;if(to>S.step){const e=check();if(e){status(e);return}}
  stopMusic();S.step=Math.max(0,Math.min(STEPS.length-1,to));S.max=Math.max(S.max,S.step);
  if(STEPS[S.step][0]==='parts')pickParts(false);
  status('');save();paint();body.scrollTop=0}

// ---------- the script ----------
async function readStream(res,onProgress){const reader=res.body.getReader(),dec=new TextDecoder();let buf='',result=null;
  for(;;){const {done,value}=await reader.read();if(value)buf+=dec.decode(value,{stream:true});let nl;
    while((nl=buf.indexOf('\n'))>=0){const line=buf.slice(0,nl).trim();buf=buf.slice(nl+1);if(!line)continue;
      try{const ev=JSON.parse(line);if(ev.type==='progress')onProgress(ev.chars||0,!!ev.busy);else if(ev.type==='result')result=ev}catch{}}
    if(done)return result}}
async function writeScript(){if(busy)return;busy=true;paint();const b=S.brief,t0=Date.now(),secs=()=>Math.round((Date.now()-t0)/1000);
  // A live counter so a slow answer never looks frozen, and a time limit so it can't wait forever
  // (a backup: the server stops 5 s sooner, see WRITE_LIMIT_MS and EDIT_LIMIT_MS in src/lib/gemini.ts).
  let chars=0,busyAI=false;const tick=()=>status(busyAI&&!chars?`The AI is busy, trying another one… ${secs()} s`:chars?`Writing your script… ${Math.min(95,Math.round(chars/(900+b.length*60)*100))}%`:`Thinking… ${secs()} s${secs()>30?' (almost there)':''}`);
  const timer=setInterval(tick,1000),ctl=new AbortController(),limit=setTimeout(()=>ctl.abort(),65000);tick();
  try{const res=await fetch('/api/generate-script',{method:'POST',headers:{'Content-Type':'application/json'},signal:ctl.signal,
      body:JSON.stringify({productName:b.product,keyBenefits:b.benefits,targetAudience:b.audience||undefined,framework:S.story,durationSeconds:b.length,tone:b.tone,platform:b.platform,textOnly:S.scriptMode==='none'})});
    const data=(res.headers.get('content-type')||'').includes('ndjson')&&res.body
      ?await readStream(res,(ch,b)=>{chars=ch;busyAI=b;tick()})
      :await res.json().catch(()=>null);
    if(!data){status(res.status===504?'The AI took too long. Please try again.':'The connection dropped before the script finished. Please try again.');return}
    if(!data.ok){status(data.error||'Couldn\'t write the script. Please try again.');return}
    const sc=data.script;S.title=sc.title||'';S.scenes=sc.scenes.map(scene);S.extra=[];S.hookClips={};S.optClaims={};hookTakes.clear();setOptions(sc.hookVariations);
    S.sugg=null;S.lineUndo=null;pickParts(true);files.clear();S.phone=null;S.dropTakes=[];PH.seen.clear();PH.open.clear();status('Script ready. Edit any line, remove scenes with ✕ or add more, then tap Next.')}
  catch(e){status(e?.name==='AbortError'?'The AI is very busy right now. Try again in a minute.':'Network error. Check your connection and try again.')}
  finally{clearInterval(timer);clearTimeout(limit);busy=false;save();paint()}}
// Phase 4: change the script by asking (or get 3 fresh hooks) through /api/edit-script. The scenes keep their
// look, animation and sound when the change leaves them at the same place; ↩ Undo restores the last version.
// Per-scene AI: a row of chips under each scene; one tap asks for 3 rewrites of just that scene's line in that
// style, shown as cards to tap; ↩ puts the line back. Only one scene's options are open at a time (S.sugg).
const LINE_STYLES=[['better','✨ Better','make it better: more scroll-stopping and clear'],['simple','🧸 Simpler','simpler words, easy to say'],['natural','🗣️ More natural','more natural flowing, like real talk'],['punchy','⚡ Punchier','punchier and more energetic'],['funny','😂 Funnier','add a little humor'],['short','✂️ Shorter','shorter'],['emotional','💗 More emotional','more emotional and relatable'],['specific','🎯 More specific','more specific and concrete, sensory details']];
function lineAI(i){const g=S.sugg,open=g&&g.i===i,undo=S.lineUndo&&S.lineUndo.i===i;let h=`<details class="ag-fold ag-linefold" ${open||undo||UI['line'+i]?'open':''} data-fold="line${i}"><summary>✨ Rewrite this line with AI</summary><div class="ag-ai"><span>✨ AI:</span>${LINE_STYLES.map(([k,l])=>`<button type="button" data-act="lineAI" data-i="${i}" data-v="${k}" class="${open&&g.style===k?'on':''}" ${busy?'disabled':''}>${l}</button>`).join('')}</div>`;
  if(open&&g.options)h+=`<div class="ag-cards ag-hooks">${g.options.map((o,j)=>`<button type="button" class="ag-card" data-act="useLine" data-i="${i}" data-v="${j}"><b>Option ${j+1}</b><small>${esc(o.say)}${o.text?`<br><i>On screen: ${esc(o.text)}</i>`:''}</small></button>`).join('')}</div><div class="ag-btns"><button type="button" data-act="lineAI" data-i="${i}" data-v="${g.style}" ${busy?'disabled':''}>↻ 3 more</button><button type="button" data-act="closeLine">Close</button></div>`;
  if(undo)h+=`<div class="ag-btns"><button type="button" data-act="undoLine" data-i="${i}">↩ Put back my old line</button></div>`;return h+'</details>'}
// Which folded boxes are open, so a repaint doesn't snap them shut.
const UI={};
const typeTone=t=>/hook/i.test(t)?'t-hook':/cta|call/i.test(t)?'t-cta':/problem|agitat|pain|myth|before/i.test(t)?'t-prob':/solution|demo|result|after|proof|benefit/i.test(t)?'t-sol':'t-mid';
async function lineEdit(i,style){if(busy||!S.scenes[i])return;const st=LINE_STYLES.find(x=>x[0]===style);if(!st)return;busy=true;S.sugg={i,style};paint();const b=S.brief,t0=Date.now();
  let chars=0,busyAI=false;const timer=setInterval(()=>status(busyAI&&!chars?`The AI is busy, trying another one… ${Math.round((Date.now()-t0)/1000)} s`:`✨ Rewriting scene ${i+1} (${st[1].slice(2).trim()})… ${Math.round((Date.now()-t0)/1000)} s`),1000),ctl=new AbortController(),limit=setTimeout(()=>ctl.abort(),50000);
  try{const res=await fetch('/api/edit-script',{method:'POST',headers:{'Content-Type':'application/json'},signal:ctl.signal,body:JSON.stringify({mode:'line',index:i,request:st[2],product:b.product,benefits:b.benefits,tone:b.tone,title:S.title,
        scenes:S.scenes.map(x=>({sectionType:x.type,durationSeconds:x.secs,visualDirection:x.shot,voiceoverLine:x.say,onScreenText:x.text}))})});
    const data=(res.headers.get('content-type')||'').includes('ndjson')&&res.body?await readStream(res,(ch,b)=>{chars=ch;busyAI=b}):await res.json().catch(()=>null);
    if(!data){status('The connection dropped before the AI finished. Please try again.');S.sugg=null;return}
    if(!data.ok){status(data.error||'Couldn’t rewrite that line. Please try again.');S.sugg=null;return}
    S.sugg={i,style,options:data.options};status(`✨ ${data.options.length} option${data.options.length===1?'':'s'} for scene ${i+1}. Tap one to use it.`)}
  catch(e){S.sugg=null;status(e?.name==='AbortError'?'The AI is very busy right now. Your script hasn’t changed. Try again in a minute.':'Network error. Check your connection and try again.')}
  finally{clearInterval(timer);clearTimeout(limit);busy=false;paint()}}
const ASKS=['Make the hook punchier','Make it shorter','More casual and fun','Stronger call to action','Add a little humor','More about the benefits'];
async function editScript(mode,request){if(busy||!S.scenes.length)return;if(mode==='edit'&&!request){status('Type what you’d like to change first.');return}
  busy=true;paint();const b=S.brief,t0=Date.now();let chars=0,busyAI=false;const tick=()=>status(busyAI&&!chars?`The AI is busy, trying another one… ${Math.round((Date.now()-t0)/1000)} s`:mode==='hooks'?`Writing new hooks… ${Math.round((Date.now()-t0)/1000)} s`:chars?`Changing your script… ${Math.min(95,Math.round(chars/(400+S.scenes.length*260)*100))}%`:`Thinking… ${Math.round((Date.now()-t0)/1000)} s`);
  const timer=setInterval(tick,1000),ctl=new AbortController(),limit=setTimeout(()=>ctl.abort(),50000);tick();
  try{const res=await fetch('/api/edit-script',{method:'POST',headers:{'Content-Type':'application/json'},signal:ctl.signal,body:JSON.stringify({mode,request,product:b.product,benefits:b.benefits,tone:b.tone,title:S.title,
        hooks:S.hookOptions.slice(1),scenes:S.scenes.map(x=>({sectionType:x.type,durationSeconds:x.secs,visualDirection:x.shot,voiceoverLine:x.say,onScreenText:x.text}))})});
    const data=(res.headers.get('content-type')||'').includes('ndjson')&&res.body?await readStream(res,(ch,b)=>{chars=ch;busyAI=b;tick()}):await res.json().catch(()=>null);
    if(!data){status('The connection dropped before the AI finished. Please try again.');return}
    if(!data.ok){status(data.error||'Couldn’t change the script. Please try again.');return}
    const sc=data.script;S.prev={scenes:S.scenes.map(x=>({...x})),hookOptions:S.hookOptions.slice(),hook:S.hook,extra:S.extra.map(x=>({...x})),title:S.title};
    if(mode==='hooks'){setOptions(sc.hookVariations);status(`🎣 ${sc.hookVariations.length} fresh hook${sc.hookVariations.length===1?'':'s'}. Tap the ones you want.`)}
    else{const old=S.scenes;S.scenes=sc.scenes.map((x,i)=>{const n=scene(x),o=old[i];if(o&&o.type===n.type){n.anim=o.anim;n.sfx=o.sfx;n.look=o.look}return n});
      if(sc.title)S.title=sc.title;setOptions(sc.hookVariations);pickParts(false);S.ask='';
      for(const k of [...files.keys()])if(k>=S.scenes.length)files.delete(k);status('✨ '+(data.summary||'Done.')+' Tap ↩ Undo last change if you liked it better before.')}}
  catch(e){status(e?.name==='AbortError'?'The AI is very busy right now. Your script hasn’t changed. Try again in a minute.':'Network error. Check your connection and try again.')}
  finally{clearInterval(timer);clearTimeout(limit);busy=false;save();paint()}}
function useOwn(){const lines=S.ownLines.split('\n').map(l=>l.trim()).filter(Boolean).slice(0,20);if(!lines.length){status('Type at least one line.');return}
  const n=lines.length;S.scenes=lines.map((l,i)=>({type:i===0?'Hook':i===n-1&&n>1?'CTA':i===1&&n>=4?'Problem':'Demo/Solution',
    secs:fitSecs({say:l,text:l}),say:l,text:l.split(/\s+/).slice(0,7).join(' '),shot:'',anim:'',sfx:null}));
  S.title='';S.extra.length?setOptions():S.hookOptions=[];pickParts(true);save();paint();status('Got it. Edit any line, remove scenes with ✕ or add more, then tap Next.')}

// ---------- footage ----------
function addTo(i,list){const vids=[...(list||[])].filter(f=>/^video\//.test(f.type)||/\.(mp4|mov|webm|m4v|mkv)$/i.test(f.name));if(!vids.length)return;
  if(i<0){let k=0;for(const f of vids){let t=S.scenes.findIndex((s,j)=>!(files.get(j)||[]).length);if(t<0)t=k++%S.scenes.length;files.set(t,[...(files.get(t)||[]),f])}}
  else files.set(i,[...(files.get(i)||[]),...vids]);
  paint();status(`${vids.length} clip${vids.length>1?'s':''} added.`)}
fileIn.onchange=()=>{addTo(fileTarget,fileIn.files);fileIn.value=''};

// ---------- voice ----------
const FX_NAMES={none:'',podcast:'🎙️ Podcast',crisp:'✨ Crisp & clear',warm:'☕ Warm',radio:'📻 Radio host',phone:'☎️ Phone call',megaphone:'📢 Megaphone',room:'🏠 Room',reverb:'🌌 Reverb',hall:'⛪ Concert hall',echo:'🔁 Echo',stadium:'🏟️ Stadium',robot:'🤖 Robot',underwater:'🌊 Underwater',whisper:'🌙 ASMR'};
const fxLabel=f=>[f.noise!=='off'?`Background noise removed (${f.noise})`:'',FX_NAMES[f.fx]||''].filter(Boolean).join(' · ');
// Voice studio (video-voicefx.js): always edits the untouched take, so trying again never stacks effects.
async function editVoice(){if(!take||!window.veVoiceStudio)return;const r=await veVoiceStudio(take.original||take.file,take.fx);if(!r||!take)return;
  if(!take.original)take.original=take.file;take.file=r.plain?take.original:r.file;take.fx=r.plain?null:r.settings;
  URL.revokeObjectURL(take.url);take.url=URL.createObjectURL(take.file);paint();status(r.plain?'Back to your original recording.':'🎚️ Voice updated. Tap ▶ to hear it.')}
function record(){if(!window.veVoiceover){status('The voiceover recorder isn\'t available here.');return}
  const list=readList();veVoiceover({scenes:list.map(({key})=>[key,sceneAt(key)]).map(([k,s])=>({sectionType:isH(k)?hookName(k)+' · another start':isHook(k)?'Hook A':s.type,durationSeconds:s.secs,voiceoverLine:s.say,onScreenText:''}))},
    {onLength:(i,v)=>{const x=itemAt(list[i]?.key);if(x){x.secs=v;x.own=true;save()}},onTake:t=>{if(take?._take)dropTake(take);if(take?.url)URL.revokeObjectURL(take.url);take={...t,list,url:URL.createObjectURL(t.file)};hookTakes.clear();noVk();paint();status('Voiceover saved for this video.')}})}
// Records one extra hook by itself, for a hook added later or a line to say again.
function recordHook(id){const x=hookAt(id);if(!x||!window.veVoiceover)return;
  veVoiceover({scenes:[{sectionType:hookName(id),durationSeconds:x.secs,voiceoverLine:x.say,onScreenText:''}]},{onLength:(i,v)=>{x.secs=v;x.own=true;save()},
    onTake:t=>{const old=hookTakes.get(id);if(old)URL.revokeObjectURL(old.url);delete x.vk;hookTakes.set(id,{...t,url:URL.createObjectURL(t.file)});save();paint();status(`${hookName(id)} is recorded.`)}})}

// ---------- music preview ----------
function stopMusic(){try{musicPlayer?.stop()}catch{}musicPlayer=null}
async function playMusic(){if(musicPlayer){stopMusic();return}const k=musicKey();const item=k&&window.AUDIO_LIBRARY?.find(x=>x.id===k);
  if(!item){status(k?'Can\'t preview this one.':'No music picked.');return}status('Playing a preview… tap ▶ again to stop.');try{musicPlayer=await item.play(10)}catch{status('Couldn\'t play the preview.')}}
function musicKey(){if(S.music!=='auto')return S.music;const st=STORIES.find(s=>s[0]===S.story);let k=st&&st[4]!=='auto'?st[4]:(S.voice==='none'?'hook':'story');
  return window.veMoods?.[k]?k:(window.veCreatorMoods?Object.keys(veCreatorMoods)[0]:Object.keys(window.veMoods||{})[0])||''}

// How long to film a scene: as long as its line takes to say (about 2.5 words a second) or the planned length,
// whichever is longer, plus 2 s to trim from. Talking to camera: the line's own length plus a breath.
const nWords=t=>String(t||'').split(/\s+/).filter(Boolean).length;
// How long each filmed clip is. Browser recordings often don't state their length until the video is
// sought to the end, so a hidden <video> is asked once per file; the shot list repaints when it knows.
const DUR=new WeakMap();
function clipDur(f){if(DUR.has(f))return DUR.get(f);DUR.set(f,null);
  const v=document.createElement('video'),url=URL.createObjectURL(f);let done=false;
  const end=d=>{if(done)return;done=true;URL.revokeObjectURL(url);v.removeAttribute('src');DUR.set(f,d>0&&isFinite(d)?d:0);if(STEPS[S.step][0]==='footage'&&dlg.open){const b=body.scrollTop;paint();body.scrollTop=b}};
  v.preload='metadata';v.muted=true;
  v.onloadedmetadata=()=>{if(isFinite(v.duration)&&v.duration>0)end(v.duration);else{v.ontimeupdate=()=>{if(isFinite(v.duration)){v.ontimeupdate=null;end(v.duration)}};try{v.currentTime=1e9}catch{end(0)}}};
  v.onerror=()=>end(0);setTimeout(()=>end(0),8000);v.src=url;return null}
const fmtS=x=>x>=60?Math.floor(x/60)+':'+String(Math.round(x%60)).padStart(2,'0'):(Math.round(x*10)/10)+' s';
const isFull=(fl,goal)=>{const ds=fl.map(clipDur);return ds.length>0&&ds.every(d=>d!==null)&&ds.reduce((a,d)=>a+d,0)>goal-1};
// Stats for the Build step: what the video holds and how long making it took (active time with the maker open).
const fmtT=ms=>{const m=Math.round(ms/60000);return ms<60000?Math.max(1,Math.round(ms/1000))+' s':m<60?m+' min':Math.floor(m/60)+' h '+(m%60)+' min'};
const wordsIn=t=>(String(t||'').match(/[\p{L}\p{N}']+/gu)||[]).length;
// How long the voiceover is without the extra hooks read after it.
const mainDur=()=>{const j=(take.list||[]).findIndex(x=>isH(x.key));return j>0&&take.marks?.[j]>0?take.marks[j]:take.dur};
function statTiles(done){const pf=PLATFORMS.find(p=>p[0]===(S.brief.platform||'tiktok'))||PLATFORMS[0],M=S.made||{};
  const all=[...files.values()].flat(),ds=all.map(clipDur),known=ds.every(d=>d!==null),film=ds.reduce((a,d)=>a+(d||0),0);
  const plan=S.scenes.reduce((a,x)=>a+(+x.secs||0),0),voice=S.voice==='record'&&take?.dur?mainDur():0;
  const len=done&&M.len?M.len:voice||plan,nClips=done&&M.clips!=null?M.clips:all.length;
  const say=S.scenes.reduce((a,x)=>a+wordsIn(x.say),0),onScr=S.scenes.filter(x=>String(x.text||'').trim()).length,fx=S.scenes.filter(x=>x.sfx).length;
  const music=S.music==='auto'?'Picked for you':S.music?(window.veMoods?.[S.music]?.name||S.music):'None';
  const T=[...(S.extra.length?[['🎣','Videos',S.extra.length+1,'one for each hook']]:[]),['🎬',done?'Video length':'About this long',fmtS(len),done?'':(voice?'from your voiceover':'from your script')],
    ['📐','Made for',esc(pf[1]),esc(pf[2])+' frame'],
    ['🎞️','Scenes',S.scenes.length,'you picked '+S.brief.length+' s'],
    ['📹','Clips filmed',nClips,known&&film?fmtS(film)+' of footage':''],
    ['🎙️','Voice',S.voice==='record'?(take?'Voiceover ✓':'Not recorded'):S.voice==='talking'?'In your clips':'None',voice?fmtS(voice)+(S.captions?' · captions':''):(S.voice!=='none'&&S.captions?'auto captions':'')],
    ['✍️','Script',say+' words',voice&&say?Math.round(say/voice*60)+' words a minute':''],
    ['💬','Words on screen',onScr+' of '+S.scenes.length,'scenes'],
    ['🔊','Sound effects',fx,fx===1?'sound':'sounds'],
    ['🎵','Music',esc(music),''],
    ['⏱️','Time making it',fmtT(done&&M.work?M.work:S.work||0),done?'start to finish':'so far'],
    ...(done&&M.buildMs?[['⚡','Built in',fmtT(M.buildMs),'by AI']]:[])];
  return `<div class="ag-stats">${T.map(([i,l,v,sub])=>`<div class="ag-stat"><span>${i} ${l}</span><b>${v}</b>${sub?`<small>${sub}</small>`:''}</div>`).join('')}</div>`}
function totalMeter(){const ks=allKeys().filter(k=>!isH(k)||S.voice==='talking'||(files.get(k)||[]).length),n=ks.length;if(!n)return '';let tot=0,need=0,got=0,done=0,known=true;
  ks.forEach(i=>{const s=sceneAt(i),fl=files.get(i)||[],g=filmSecs(s),ds=fl.map(clipDur);if(ds.some(d=>d===null))known=false;const t=ds.reduce((a,d)=>a+(d||0),0);
    tot+=t;need+=g;got+=Math.min(t,g);if(isFull(fl,g))done++});
  const ok=done===n,pct=need?Math.min(100,got/need*100):0;
  return `<div class="ag-total"><div class="ag-meter${ok?' ok':''}"><div class="ag-mtop"><b>🎬 Whole video: ${known?fmtS(tot):'…'} of about ${fmtS(need)}</b><span>${ok?'✓ every scene filmed':done+' of '+n+' scenes done'}</span></div><div class="ag-mbar"><i style="width:${pct}%"></i></div></div></div>`}
function filmed(fl,goal){if(!fl.length)return '';const ds=fl.map(clipDur),known=ds.every(d=>d!==null),tot=ds.reduce((a,d)=>a+(d||0),0),ok=known&&tot>=goal,pct=Math.min(100,goal?tot/goal*100:100);
  return `<div class="ag-meter${ok?' ok':''}"><div class="ag-mtop"><b>🎞️ Filmed: ${known?fmtS(tot):'…'}</b><span>${fl.length} clip${fl.length===1?'':'s'} · ${known?(ok?'✓ enough for this scene':'about '+fmtS(Math.max(.1,goal-tot))+' more to go'):'checking…'}</span></div><div class="ag-mbar"><i style="width:${pct}%"></i></div></div>`}
function filmSecs(s){const say=nWords(s.say)/2.5;return S.voice==='talking'?Math.max(2,Math.ceil(say+1)):Math.ceil(Math.max(s.secs||0,say,2)+2)}
// Footage helpers: the Media Vault (inside MyTapCut only), and the in-page camera with the scene's line on screen:
// talking to camera shows what to say on the front camera; b-roll shows what to film on the back camera.
const hasVault=()=>typeof VaultPicker!=='undefined'&&VaultPicker.inTapShop;
const touch=()=>matchMedia('(pointer:coarse)').matches;
// The recording countdown is what's still missing for the scene: its full length minus the clips already filmed
// (leaving out the clip being retaken). Once a scene has enough, an extra take gets the full length again.
function camPrompt(i,skip=-1){const s=sceneAt(i)||{},talk=S.voice==='talking',goal=filmSecs(s);
  const had=(files.get(i)||[]).reduce((a,f,j)=>a+(j===skip?0:(clipDur(f)||0)),0),left=goal-had,bonus=had>0&&left<1,secs=bonus?0:had>0?Math.ceil(left):goal;
  return {facing:talk?'user':'environment',prompt:{bonus,label:(talk?'🗣️ Say':'🎥 Film')+(isHook(i)?' · '+hookName(i):` · scene ${i+1} of ${S.scenes.length}`)+(bonus?' · bonus take':secs<goal?` · ${secs} s left`:''),line:talk?(s.say||s.text||''):(s.shot||'Anything that shows: '+(s.text||s.say||'')),say:talk?'':(s.say||''),secs}}}
function pickVault(i){VaultPicker.open({title:`Clip for scene ${i+1}`,kinds:['video'],onPick:async it=>{try{toast('Loading '+it.name+'…');addTo(i,[await VaultPicker.file(it)])}catch(e){toast(e.message)}if(!dlg.open)dlg.showModal()}})}
// Moving one clip to another scene with the menu next to it.
body.addEventListener('toggle',e=>{const f=e.target.dataset?.fold;if(f)UI[f]=e.target.open},true);
body.addEventListener('change',e=>{const m=e.target.closest?.('.ag-move');if(!m)return;const i=+m.dataset.i,j=+m.dataset.j,to=+m.value,l=(files.get(i)||[]).slice(),[f]=l.splice(j,1);
  if(!f||to===i)return;files.set(i,l);files.set(to,[...(files.get(to)||[]),f]);paint();status(`Moved to scene ${to+1}.`)});
// Phase 3: sort every added clip into the scene it fits best. The clip reader (CLIP, in video-broll.js's worker)
// scores three frames of each clip against every scene's shot description; when the creator talks in their clips,
// Whisper also listens to the first seconds and words shared with a scene's line add to its score. Then every
// scene gets its best clip first (best pairs first), and the rest go to their best scene, keeping their order.
const nrm=w=>String(w).toLowerCase().replace(/[^a-z0-9]/g,'');
async function clipLen(f){const v=document.createElement('video');v.preload='metadata';v.muted=true;const u=URL.createObjectURL(f);v.src=u;
  try{await new Promise((r,j)=>{v.onloadedmetadata=r;v.onerror=j;setTimeout(r,6000)});let d=v.duration;if(!Number.isFinite(d)){v.currentTime=1e9;await new Promise(r=>{v.ontimeupdate=r;setTimeout(r,3000)});d=v.duration}return {url:u,secs:Number.isFinite(d)&&d>0?d:3}}catch{return {url:u,secs:3}}}
async function clipSound(f){try{let b=await new OfflineAudioContext(1,1,16000).decodeAudioData(await f.arrayBuffer());const n=Math.min(b.length,Math.ceil(b.duration*16000)),oc=new OfflineAudioContext(1,Math.min(n,28*16000)||1,16000),s=oc.createBufferSource();s.buffer=b;s.connect(oc.destination);s.start();b=await oc.startRendering();return b.getChannelData(0).slice()}catch{return null}}
async function sortClips(){if(busy||!window.veClipReader)return;const R=veClipReader,all=[];for(const [i,l] of files)for(const f of l)all.push({f,from:i,order:all.length});if(all.length<2)return;
  busy=true;paint();const say=m=>status(m),dl=m=>say(`Downloading the clip reader (one time only)… ${Math.round(m.loaded/1e6)} of ${Math.round(m.total/1e6)} MB`),talk=S.voice==='talking';
  const labels=S.scenes.map(s=>String(s.shot||s.text||s.say||s.type).slice(0,120)),lines=S.scenes.map(s=>new Set(String(s.say||'').split(/\s+/).map(nrm).filter(w=>w.length>3)));
  try{for(let k=0;k<all.length;k++){const c=all[k];say(`✨ Watching clip ${k+1} of ${all.length}…`);const {url,secs}=await clipLen(c.f);
      try{const res=await R.see(await R.frames(url,secs),labels,dl);c.score=labels.map(l=>res.reduce((n,r)=>n+(r.find(x=>x.label===l)?.score||0),0)/res.length)}finally{URL.revokeObjectURL(url)}
      if(talk){say(`✨ Listening to clip ${k+1} of ${all.length}…`);const a=await clipSound(c.f);if(a&&a.length>8000){const r=await R.hear(a,dl),heard=new Set(String(r.text||'').split(/\s+/).map(nrm).filter(w=>w.length>3));
          lines.forEach((L,j)=>{let n=0;for(const w of heard)if(L.has(w))n++;c.score[j]+=L.size?1.5*n/L.size:0})}}}
    // Best pairs first, so every scene gets a clip while there are enough; then the rest to their best scene.
    const out=S.scenes.map(()=>[]),left=new Set(all),pairs=[];for(const c of all)c.score.forEach((v,j)=>pairs.push([v,c,j]));pairs.sort((a,b)=>b[0]-a[0]);
    for(const [,c,j] of pairs){if(!left.has(c)||out[j].length)continue;out[j].push(c);left.delete(c)}
    for(const c of left){const j=c.score.indexOf(Math.max(...c.score));out[j].push(c)}
    files.clear();out.forEach((l,j)=>{if(l.length)files.set(j,l.sort((a,b)=>a.order-b.order).map(c=>c.f))});
    const moved=all.filter(c=>out.findIndex(l=>l.includes(c))!==c.from).length;busy=false;paint();
    status(`✨ Sorted ${all.length} clips into ${out.filter(l=>l.length).length} scenes${moved?` (${moved} moved)`:''}. Check them, and move any with the menu next to it.`)}
  catch(e){console.warn(e);busy=false;paint();status('The clip reader couldn’t run here ('+(e.message||e)+'). Your clips stay where they are.')}}
// ---------- building ----------
const textSize=(s,W,H)=>{let f=.055,px=f*H,w=s.length*.6*px;if(w>W*.84)f=W*.84/(s.length*.6)/H;return Math.max(24,f*H*1280/W)};
// Words too long for one readable line (under 6% of the frame's width) go on two to four lines.
const textLines=(s,W,H)=>{const size=n=>{const l=inLines(s,n);return [l.join('\n'),Math.min(...l.map(x=>textSize(x,W,H)))]};let best=size(1);for(const n of [2,3,4])if(best[1]<.06*1280){const b=size(n);if(b[1]>best[1])best=b}return best};
// Each scene's start in the voiceover, from the words heard (w.s in seconds): the script's words are matched to the
// heard ones in order (longest common run), a scene starts at its first matched word, less the words before it that
// weren't caught. Scenes with no match sit between their neighbours by word count. Null when too little matched.
const norm=w=>String(w).toLowerCase().replace(/[^a-z0-9]/g,'');
function alignMarks(scenes,words,dur){const sw=[];scenes.forEach((s,k)=>String(s.say||'').split(/\s+/).map(norm).filter(Boolean).forEach((w,p)=>sw.push([w,k,p])));
  const hw=words.map(w=>norm(w.w)),n=hw.length,m=sw.length;if(!n||!m)return null;
  const L=Array.from({length:n+1},()=>new Uint16Array(m+1));
  for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)L[i][j]=hw[i]&&hw[i]===sw[j][0]?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
  if(L[0][0]<Math.max(2,m*.3))return null;
  const at=scenes.map(()=>null);let i=0,j=0;
  while(i<n&&j<m){if(hw[i]&&hw[i]===sw[j][0]){const [,k,p]=sw[j];if(at[k]==null)at[k]=Math.max(0,words[i].s-p*.32);i++;j++}else if(L[i+1][j]>=L[i][j+1])i++;else j++}
  const cnt=scenes.map(s=>String(s.say||'').split(/\s+/).filter(Boolean).length||1);at[0]=0;
  for(let k=1;k<at.length;k++)if(at[k]!=null)at[k]=Math.max(0,at[k]-.15);
  for(let k=1;k<at.length;k++){if(at[k]!=null)continue;let a=k-1,b=k;while(b<at.length&&at[b]==null)b++;
    const tb=b<at.length?at[b]:dur,wa=cnt.slice(a,b).reduce((x,y)=>x+y,0);let w=0;for(let q=a;q<k;q++)w+=cnt[q];at[k]=at[a]+(tb-at[a])*w/wa}
  for(let k=1;k<at.length;k++)at[k]=Math.min(Math.max(at[k],at[k-1]+.4),dur-.3);return at}
// Cutting the voiceover up for several hooks. The take is the script plus the extra hooks read after it (take.list says which
// line is which); each video gets its own hook followed by the shared rest. Cuts go at the quietest spot around the moment
// a line starts, and a hook loses the silence around it. Resolves to key → {file, dur, words, marks}.
const VSR=48000;
async function pcmOf(file){const b=await new OfflineAudioContext(1,1,VSR).decodeAudioData(await file.arrayBuffer()),n=b.numberOfChannels,x=b.getChannelData(0).slice();
  for(let c=1;c<n;c++){const y=b.getChannelData(c);for(let i=0;i<x.length;i++)x[i]+=y[i]}if(n>1)for(let i=0;i<x.length;i++)x[i]/=n;return x}
function wavOf(x,name){const n=x.length,v=new DataView(new ArrayBuffer(44+n*2)),s=(o,t)=>{for(let i=0;i<t.length;i++)v.setUint8(o+i,t.charCodeAt(i))};
  s(0,'RIFF');v.setUint32(4,36+n*2,true);s(8,'WAVE');s(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,VSR,true);v.setUint32(28,VSR*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);s(36,'data');v.setUint32(40,n*2,true);
  for(let i=0;i<n;i++){const a=Math.max(-1,Math.min(1,x[i]));v.setInt16(44+i*2,a<0?a*32768:a*32767,true)}return new File([v.buffer],name,{type:'audio/wav'})}
const FR=VSR/100,envOf=x=>{const e=new Float32Array(Math.ceil(x.length/FR));for(let i=0;i<e.length;i++){let q=0,n=0;for(let j=i*FR;j<Math.min(x.length,(i+1)*FR);j++,n++)q+=x[j]*x[j];e[i]=Math.sqrt(q/(n||1))}return e};
const quietAt=(e,a,b)=>{let best=(a+b)/2,low=Infinity;for(let i=Math.max(1,Math.round(a*100));i<=Math.min(e.length-2,Math.round(b*100));i++){const v=e[i-1]+e[i]+e[i+1];if(v<low){low=v;best=i/100+.005}}return best};
// Start and end of the talking between a and b, with a little air kept on both sides.
function talkIn(e,a,b){const s=[...e].sort((x,y)=>x-y),lo=Math.max(s[Math.floor(s.length*.15)]*2.5,s[Math.floor(s.length*.95)]*.1,.004);let i=Math.round(a*100),j=Math.min(e.length,Math.round(b*100))-1;
  while(i<j&&e[i]<lo)i++;while(j>i&&e[j]<lo)j--;return [Math.max(a,i/100-.08),Math.min(b,(j+1)/100+.18)]}
async function splitVoice(keys,say){const hear=async(file,dur,scr)=>{if(!window.veClipWords)return null;const a={id:uid(),name:'Voiceover',file,duration:dur};assets.push(a);
    try{let w=await veClipWords({assetId:a.id,in:0,out:dur},say);if(w?.length&&window.veSpellWords)w=veSpellWords(w,scr,[S.brief.product]);return w}catch(e){console.warn('Listening skipped:',e);return null}finally{assets=assets.filter(x=>x!==a)}};
  const list=take.list||S.scenes.map((s,i)=>({key:i,say:s.say})),n=list.filter(x=>!isH(x.key)).length,x=await pcmOf(take.file),dur=x.length/VSR,e=envOf(x);
  const words=await hear(take.file,dur,list.map(l=>l.say).join('\n')),heard=words?.length?alignMarks(list,words,dur):null,at=list.map((l,j)=>heard?heard[j]:take.marks?.[j]);
  // A cut at line j: the words put it within a third of a second; the prompter's own time is looser.
  const cut=j=>j<=0?0:j>=list.length||at[j]==null?dur:quietAt(e,Math.max(0,at[j]-(heard?.2:.4)),Math.min(dur,at[j]+(heard?.14:.4)));
  const end=talkIn(e,0,cut(n))[1],rest=n>1&&at[1]!=null?talkIn(e,cut(1),end):null;
  const wordsIn=(ws,a,b,off)=>(ws||[]).filter(w=>(w.s+w.e)/2>=a&&(w.s+w.e)/2<b).map(w=>({...w,s:Math.max(0,w.s-a)+off,e:Math.min(b,w.e)-a+off}));
  const out=new Map();
  for(const k of keys){const v=vkOf(k),scs=S.scenes.map((s,i)=>i?s:sceneAt(k));let hx,hw,h,own=hookTakes.get(v);
    if(!own&&v===0){// Hook A as it was read: one piece, only without the hooks after it.
      const y=x.slice(0,Math.round(end*VSR)),ws=words&&wordsIn(words,0,end,0);out.set(k,{file:wavOf(y,'Voiceover.wav'),dur:end,words:ws,marks:ws?.length&&alignMarks(scs,ws,end)||at.slice(0,n)});continue}
    if(own){let f=own.file;if(take.fx&&window.veVoiceApply)f=await veVoiceApply(f,take.fx);hx=await pcmOf(f);const he=envOf(hx);h=talkIn(he,0,hx.length/VSR);hw=await hear(f,hx.length/VSR,itemAt(k).say)}
    else{const j=list.findIndex(l=>l.key===v);if(j<0||at[j]==null)throw Error(`${hookName(k)} isn't recorded yet. Record it in the Voice step.`);hx=x;hw=words;h=talkIn(e,cut(j),cut(j+1))}
    if(h[1]-h[0]<.4)throw Error(`We couldn't hear ${hookName(k)}. Record it again in the Voice step.`);
    const gap=.12,hl=h[1]-h[0]+(rest?gap:0),total=hl+(rest?rest[1]-rest[0]:0),y=new Float32Array(Math.round(total*VSR));
    const put=(src,a,b,to)=>{const p=src.subarray(Math.round(a*VSR),Math.round(b*VSR)),o=Math.round(to*VSR),fd=VSR*.006;for(let i=0;i<p.length&&o+i<y.length;i++)y[o+i]=p[i]*Math.min(1,i/fd,(p.length-i)/fd)};
    put(hx,h[0],h[1],0);if(rest)put(x,rest[0],rest[1],hl);
    const ws=[...wordsIn(hw,h[0],h[1],0),...(rest?wordsIn(words,rest[0],rest[1],hl):[])];
    out.set(k,{file:wavOf(y,'Voiceover.wav'),dur:total,words:words||hw?ws:null,marks:ws.length&&alignMarks(scs,ws,total)||S.scenes.map((s,i)=>i?(at[i]==null?null:Math.max(.4,at[i]-rest[0]+hl)):0)})}
  return out}
// Lets the phone have its video players back: it only has a few.
const freeAssets=l=>{for(const a of l){if(assets.includes(a))continue;try{a.video.pause();a.video.removeAttribute('src');a.video.load()}catch{}}};
// One video, or one per hook: the extra hooks are built and saved to Recent videos first, so Hook A is the one left open.
async function build(){if(busy||(typeof exporting!=='undefined'&&exporting))return;busy=true;paint();const t0=Date.now(),keys=[...S.extra.map(x=>x.id),0],many=keys.length>1,made=[],loaded=new Map();
  try{let voices=null;if(S.voice==='record'&&take&&(many||vkOf(0)!==0||take.list?.some(x=>isH(x.key)))){status('Splitting your voiceover…');voices=await splitVoice(keys,m=>status(m))}
    const looks=chooseLooks();let note='';
    for(const [n,k] of keys.entries()){const say=m=>status(many?`🎬 Video ${n+1} of ${keys.length} (${hookName(k)}): ${m}`:m);
      note=await buildOne(k,{say,looks,loaded,many,voice:S.voice==='record'&&take?voices?.get(k)||take:null});
      if(many){say('saving…');const id=await window.veSaveVideo?.();if(!id)throw Error('there wasn\'t enough space on this device to keep all your videos. Hook versions need Recent videos to work.');
        made.push({id,name:hookName(k),line:S.scriptMode==='none'?sceneAt(k).text:sceneAt(k).say||sceneAt(k).text,len:total()})}}
    if(many){made.sort((a,b)=>a.name<b.name?-1:1);freeAssets(new Set(loaded.values()))}
    S.videos=many?made:null;S.made={len:typeof total==='function'?total():0,clips:[...files.values()].flat().length,work:S.work||0,buildMs:Date.now()-t0};S.built=true;save();status('Done!'+note);toast((many?`🎉 Your ${keys.length} videos are ready!`:'🪄 Your video is ready! Press ▶ to watch it.')+note)}
  catch(e){console.error(e);status('Couldn\'t build the video: '+(e.message||e)+(made.length?` ${made.map(m=>m.name).join(' and ')} ${made.length>1?'are':'is'} saved in Recent videos.`:''))}
  finally{busy=false;paint()}}
async function buildOne(key,{say,looks,loaded,many,voice}){const scenes=S.scenes.map((s,i)=>i?s:sceneAt(key)),filesOf=i=>i===0&&isH(key)&&(files.get(key)||[]).length?files.get(key):files.get(i)||[];
  {if(clips.length||graphicTracks.length||extraTracks.length){say(many?'getting ready…':'Saving your current video to Recent videos…');if(window.veNewProject)await veNewProject();else{clips=[];graphicTracks=[];extraTracks=[]}}
    const st=byId('veStart');if(st)st.hidden=true;
    const asp=PLATFORMS.find(p=>p[0]===S.brief.platform)?.[2]||'9:16';const sel=byId('aspect');if(sel){sel.value=asp;setAspect()}const W=canvas.width,H=canvas.height;
    // Load every clip first (talking clips set their scene's length).
    const A=new Map();if(S.footage!=='none'){let n=0,all=scenes.reduce((c,s,i)=>c+filesOf(i).length,0);
      for(let i=0;i<scenes.length;i++){const got=[];for(const f of filesOf(i)){say(`Loading clip ${++n} of ${all}…`);
          // Clips already loaded for another hook's video are used again.
          let a=loaded.get(f);if(a){if(!assets.includes(a))assets.push(a)}else try{a=await loadAsset(f);loaded.set(f,a)}catch(e){toast(e.message)}if(a)got.push(a)}A.set(i,got)}}
    // When each scene starts and how long it lasts: the voiceover's real timing, the clips' own length when talking, else the plan.
    const talk=S.voice==='talking',spoken=scenes.map(s=>s.say.trim()).filter(Boolean).join('\n');
    // Listen to the voiceover once: its words line each scene up with when it was really said (the prompter's
    // timer only says when the line was highlighted), and they become the captions later.
    // (With several hooks splitVoice has listened already.)
    let vw=voice?.words||null,marks=voice?voice.marks:null;if(voice&&!('words' in voice)&&window.veClipWords){const a={id:uid(),name:'Voiceover',file:voice.file,duration:voice.dur};assets.push(a);
      try{vw=await veClipWords({assetId:a.id,in:0,out:voice.dur},m=>say(m))}catch(e){console.warn('Listening skipped:',e)}finally{assets=assets.filter(x=>x!==a)}
      if(vw?.length&&window.veSpellWords)vw=veSpellWords(vw,spoken,[S.brief.product]);
      const al=vw&&alignMarks(scenes,vw,voice.dur);if(al)marks=al}
    const spans=[];let cur=0;
    scenes.forEach((s,i)=>{let start,len;
      if(voice&&marks[i]!=null){start=marks[i];const nx=marks.slice(i+1).find(x=>x!=null);len=(nx??voice.dur)-start}
      else if(talk&&(A.get(i)||[]).length){start=cur;len=A.get(i).reduce((n,a)=>n+a.duration,0)}
      else{start=voice?Math.max(cur,voice.dur):cur;len=Math.max(1.5,s.secs)}
      start=Math.round(start*100)/100;len=Math.max(.5,Math.round(len*100)/100);spans.push([start,len]);cur=Math.max(cur,start+len)});
    // Clips: each scene's clips share its time, trimmed from the start or gently slowed if a bit short.
    let mv=0;scenes.forEach((s,i)=>{const list=A.get(i)||[];if(!list.length)return;const [start,len]=spans[i],piece=len/list.length;
      list.forEach((a,j)=>{const cl=makeClip(a),at=start+j*piece;cl.fit=asp==='16:9'?'contain':'cover';
        if(talk){cl.in=0;cl.out=a.duration}
        else{if(a.duration>=piece){const lead=a.duration>piece+.4?Math.min(.2,a.duration-piece):0;cl.in=lead;cl.out=lead+piece}
          else{cl.in=0;cl.out=a.duration;if(a.duration>=piece*.5)cl.speed=Math.max(.5,a.duration/piece)}
          cl.motion=mv++%2?'slowOut':'slowIn';cl.volume=voice?0:.5}
        cl.offset=talk?Math.round((start+list.slice(0,j).reduce((n,x)=>n+x.duration,0))*100)/100:Math.round(at*100)/100;clips.push(cl)})});
    // The voiceover: the voice everything else ducks under.
    if(voice){say('Adding your voiceover…');addTrack('audio');const t=extraTracks.at(-1);Object.assign(t,{name:'🎙️ Voiceover',duck:false,fadeIn:0,fadeOut:0,voiceover:true,script:spoken,offset:0});targetTrack=t.id;
      const beat=window.veAutoBeat;window.veAutoBeat=null;try{await loadTrackMedia(voice.file)}finally{window.veAutoBeat=beat}t.offset=0}
    // Words on screen, animated, with their sound effect.
    say('Adding your graphics…');const brand=S.brand&&hasBrand(),fonts=brand&&typeof veBrandFonts==='function'?veBrandFonts():null,cols=brand&&typeof veBrandColors==='function'?veBrandColors():[];
    const placed=[];scenes.forEach((s,i)=>{const text=s.text.trim();if(!text)return;const [start,len]=spans[i],l=LOOK[s.type]||LOOK['Demo/Solution'],lk=TLOOKS[looks[i]][1];
      const base={name:s.type+': '+text.slice(0,18),x:50,y:l[2],animation:s.anim||l[0],offset:start,length:Math.max(.8,len)};
      if(lk.s){createGraphicTrack('shape');const g=graphicTracks.at(-1);
        Object.assign(g,base,{...lk.s,text:'',innerBold:true,innerFont:fonts?.heading||BOLD,points:null,outline:false,background:false,textEffect:'shadow'},
          brand&&cols.length?{color:cols[1]||cols[0],innerColor:cols[1]?cols[0]:'#ffffff'}:{});shapeFit(g,text,W,H);window.veAutoSpot?.(g);placed.push([g,s.sfx]);return}
      createGraphicTrack('text');const g=graphicTracks.at(-1);
      const [lines,size]=textLines(text,W,H);Object.assign(g,base,{text:lines,size,bold:true,background:false,textEffect:'plain'},lk.t,
        brand&&cols.length?{color:cols[0],...(lk.t.boxColor?{boxColor:cols[1]||lk.t.boxColor}:{})}:{},fonts?{font:fonts.heading}:{});window.veAutoSpot?.(g);placed.push([g,s.sfx])});
    if(window.TapSFX)for(const [g,k] of placed)if(k)try{await TapSFX.add(k,{at:g.offset,forId:g.id,noSnap:1,quiet:1})}catch{}
    // Music for the whole video, dipping under the voice.
    const mk=musicKey(),len=total();if(mk&&window.veMakeBeat&&len>0){say('Making your music…');try{const file=await veMakeBeat(len,mk,{bare:1});addTrack('audio');const t=extraTracks.at(-1);
      t.name='🎵 '+(veMoods[mk]?.name||'Music');Object.assign(t,window.veMusicTrackMeta?veMusicTrackMeta(mk):{});targetTrack=t.id;await loadTrackMedia(file);t.volume=voice||talk?.6:.8}catch(e){console.warn('Music skipped:',e)}}
    byId('projectName').value='🪄 '+(many?hookName(key)+' · ':'')+S.brief.product.slice(0,60);selected=-1;render();renderTracks();renderGraphicTracks();await seekTimeline(0);
    // Captions last, from the voiceover or the clips' own sound.
    let capNote='';if(S.voice!=='none'&&S.captions&&(voice||clips.length)){try{let s={};try{s=JSON.parse(localStorage.getItem('tapshop-captions')||'{}')}catch{}localStorage.setItem('tapshop-captions',JSON.stringify({...s,style:S.capStyle}))}catch{}
      try{if(voice&&window.veClipWords){const words=vw||[];
          capNote=words.length&&vePlaceCaptions(words.map(w=>({w:w.w,s:Math.round(w.s*100)/100,e:Math.round(w.e*100)/100})),spoken,[S.brief.product])?'':' We didn\'t hear any words for captions.'}
        else if(window.veAutoCaptions){say('Listening for captions…');capNote=await veAutoCaptions(say,spoken,[S.brief.product])?'':' We didn\'t hear any words for captions.'}}
      catch(e){console.warn('Captions skipped:',e);capNote=' Captions didn\'t work here; try ✨ Captions in the toolbar.'}
      renderGraphicTracks();draw()}
    // Words on screen step out of the captions' way (video-captions.js), before anything is saved.
    await window.veKeepClear?.();draw();
    return capNote}}

// 💾 Save all: makes each hook's video one after another, then sends them to the Vault or this device together.
function saveAll(){if(busy||exporting)return;const run=vault=>async()=>{const vids=S.videos.slice(),out=[];dlg.close();window.veCollect=out;
    try{for(const [n,v] of vids.entries()){const old=assets.slice();if(!await window.veOpenSaved(v.id)){toast(`${v.name} isn't on this device any more.`);return}freeAssets(old);
        openExport();if(!byId('exportDialog').open)return;byId('exportDialog').querySelector('h2').textContent=`Saving ${v.name} (${n+1} of ${vids.length})`;
        await exportVideo();for(let i=0;exporting||(out.length<=n&&i<30);i++)await new Promise(r=>setTimeout(r,100));
        if(byId('exportDialog').open)byId('exportDialog').close();if(out.length<=n){toast('Stopped. Nothing was saved.');return}}
      window.veCollect=null;if(vault)sendToVault(out);else for(const f of out){download(f.blob,f.name);await new Promise(r=>setTimeout(r,900))}
      toast(vault?`Sending your ${out.length} videos to your Media Vault…`:`Your ${out.length} videos are saved to this device.`)}
    catch(e){console.error(e);toast('Couldn’t save them all: '+(e.message||e))}finally{window.veCollect=null;if(byId('exportDialog').open&&!exporting)byId('exportDialog').close()}};
  if(!inTapShop())return run(false)();
  askChoice(`Save all ${S.videos.length} videos`,'Each one is made in full, so this can take a few minutes. Keep this page open.',[{label:'⛁ Media Vault',hint:'Open them from any device you sign in on',run:run(true)},{label:'📱 This device',hint:'Downloads every video. Say yes if your browser asks',run:run(false)}])}

// ---------- events ----------
const secsOf=v=>Math.min(60,Math.max(1,Math.round((+v||1)*2)/2));
const totalLen=()=>{const t=S.scenes.reduce((a,s)=>a+(+s.secs||0),0);return `Total: <b>${t}s</b>${S.brief?.length?` (you picked ${S.brief.length}s)`:''}`};
function setK(k,v,i){if(k==='secs'){if(v===''||!(+v>0))return;v=secsOf(v);const t=document.getElementById('agTotal');if(i!=null&&itemAt(i)){itemAt(i).secs=v;itemAt(i).own=true}if(t)t.innerHTML=totalLen();save();return}if(k.startsWith('brief.'))S.brief[k.slice(6)]=v;else if(i!=null&&itemAt(i)){const x=itemAt(i);x[k]=v;if(k==='say'&&(i===0||isH(i))&&S.hookOptions.length)S.hookOptions[isH(i)?x.opt:S.hook]=v;if(k==='say'||k==='text'){if(x.claims){delete x.claims;body.querySelector(`.ag-sc [data-k="text"][data-i="${i}"]`)?.closest('.ag-sc').querySelector('.ag-claim')?.remove()}refit(i,true)}}else S[k]=v;
  if(k==='captions')paint();if(k==='music')stopMusic();save()}
const onField=e=>{const el=e.target;if(!el.dataset?.k)return;setK(el.dataset.k,el.type==='checkbox'?el.checked:el.value,el.dataset.i!=null?keyOf(el.dataset.i):null)};
body.addEventListener('input',onField);body.addEventListener('change',onField);
body.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||busy&&b.dataset.act!=='musicPlay')return;const v=b.dataset.v,i=keyOf(b.dataset.i);
  switch(b.dataset.act){
    case 'platform':S.brief.platform=v;break;case 'length':S.brief.length=+v;break;case 'story':S.story=v;break;case 'group':S.group=v;break;
    case 'mode':S.scriptMode=v;if(v==='none')S.voice='none';else if(S.voice==='none')S.voice='record';break;
    case 'write':writeScript();return;
    case 'voiceFx':editVoice();return;
    case 'secs':if(S.scenes[i]){S.scenes[i].secs=secsOf((+S.scenes[i].secs||0)+(+v));S.scenes[i].own=true}break;
    case 'fitAll':for(const x of S.scenes)delete x.own;S.scenes.forEach((x,j)=>refit(j));status('⏱️ Every scene now lasts as long as its words take to say.');break;
    case 'newHooks':editScript('hooks');return;
    case 'lineAI':lineEdit(i,v);return;
    case 'closeLine':S.sugg=null;break;
    case 'useLine':{const o=S.sugg?.options?.[+v],sc=S.scenes[i];if(o&&sc){S.lineUndo={i,say:sc.say,text:sc.text,claims:sc.claims};sc.say=o.say;if(o.text)sc.text=o.text;sc.claims=o.claims?.length?o.claims:undefined;refit(i);if(i===0&&S.hookOptions.length)S.hookOptions[S.hook]=o.say;S.sugg=null;status(`Scene ${i+1} updated. ↩ puts your old line back.`)}}break;
    case 'undoLine':{const u=S.lineUndo,sc=S.scenes[i];if(u&&sc&&u.i===i){sc.say=u.say;sc.text=u.text;if(i===0&&S.hookOptions.length)S.hookOptions[S.hook]=u.say;refit(i);S.lineUndo=null;status('Old line back.')}}break;
    case 'ask':editScript('edit',v);return;
    case 'askGo':editScript('edit',(S.ask||'').trim());return;
    case 'undoAsk':if(S.prev){Object.assign(S,S.prev);S.prev=null;status('Back to how it was.')}break;case 'own':useOwn();return;
    case 'hook':tapHook(+v);break;case 'dropHook':dropHook(i);break;case 'ownHook':ownHook();return;case 'recHook':recordHook(i);return;
    case 'rmScene':if(i===0&&S.extra.length){dropHook(0);break}S.scenes.splice(i,1);{const m=new Map();for(const [k,l] of files)if(k!==i)m.set(!isH(k)&&k>i?k-1:k,l);files.clear();for(const [k,l] of m)files.set(k,l)}break;
    case 'addScene':S.scenes.push({type:'Demo/Solution',secs:3,say:'',text:'',shot:'',anim:'',sfx:null});pickParts(false);break;
    case 'footage':S.footage=v;break;
    case 'sortClips':sortClips();return;
    case 'addAll':fileTarget=-1;fileIn.click();return;case 'add':fileTarget=i;fileIn.click();return;
    case 'vault':pickVault(i);return;
    // Reshoot one clip: the same camera with the scene's line on screen; the new take replaces this clip in place.
    case 'retake':{const j=+b.dataset.j;VideoCamera.open(list=>{const v=[...(list||[])].find(f=>/^video\//.test(f.type)||/\.(mp4|mov|webm|m4v)$/i.test(f.name));const l=(files.get(i)||[]).slice();
        if(!v||j>=l.length)return;dropTake(l[j]);l[j]=v;files.set(i,l);paint();status(`↺ New take is in ${sceneName(i)}.`)},toast,{only:'video',inApp:touch(),...camPrompt(i,j)});return}
    case 'filmLine':if(window.VideoCamera){VideoCamera.open(list=>addTo(i,list),toast,{only:'video',inApp:true,...camPrompt(i)});return}
    // falls through: no in-page camera here
    case 'film':if(window.VideoCamera&&!touch()){VideoCamera.open(list=>addTo(i,list),toast,{only:'video',...camPrompt(i)});return}toast(`🎬 Film about ${filmSecs(sceneAt(i)||{})} seconds for this scene.`);if(window.VideoCamera)VideoCamera.open(list=>addTo(i,list),toast,{only:'video'});else{fileTarget=i;fileIn.click()}return;
    case 'rmFile':{const l=(files.get(i)||[]).slice();dropTake(l.splice(+b.dataset.j,1)[0]);files.set(i,l)}break;
    case 'phone':{const opening=!PH.open.has(i);if(opening){PH.open.add(i);phoneStart()}else PH.open.delete(i);const y=body.scrollTop;paint();body.scrollTop=y;if(opening)body.querySelectorAll('.ag-scene')[allKeys().indexOf(i)]?.querySelector('.ag-qr')?.scrollIntoView({block:'nearest',behavior:'smooth'})}return;
    case 'voice':S.voice=v;break;case 'record':record();return;
    case 'phoneVo':PH.vo=!PH.vo;if(PH.vo)phoneStart();{const y=body.scrollTop;paint();body.scrollTop=y;if(PH.vo)body.querySelector('.ag-qr')?.scrollIntoView({block:'nearest',behavior:'smooth'})}return;
    case 'pick':pickParts(true);S.music='auto';status('A fresh mix, picked for you. Tap again for another, or change anything you like.');break;
    case 'sfxPlay':{const k=S.scenes[i]?.sfx;if(k&&window.TapSFX)TapSFX.play(k)}return;
    case 'musicPlay':playMusic();return;
    case 'watch':dlg.close();seekTimeline(0).then(()=>{try{if(!playing)togglePlay()}catch{}});return;
    case 'edit':dlg.close();return;
    case 'watchVid':case 'editVid':{const go=b.dataset.act==='watchVid';dlg.close();window.veOpenSaved?.(v).then(async ok=>{if(!ok)return;await seekTimeline(0);if(go&&!playing)togglePlay()}).catch(x=>toast('Couldn’t open that video: '+(x.message||x)))}return;
    case 'saveAll':saveAll();return;
    case 'restart':S=fresh();files.clear();hookTakes.clear();take=null;status('');break}
  save();paint()});
byId('agSteps').addEventListener('click',e=>{const b=e.target.closest('[data-step]');if(b&&!b.disabled)go(+b.dataset.step)});
nextBtn.onclick=()=>{if(S.step!==STEPS.length-1)return go(S.step+1);
  // A draft reopened after a reload has its words but not its clips or voice take, which live in memory only.
  if(!S.scenes.length){S.step=2;paint();return status('Your script is missing. Write or paste it first.')}
  if(S.voice==='record'&&!take){S.step=STEPS.findIndex(x=>x[0]==='voice');paint();return status('Tap 🎙️ Open the teleprompter to record your voiceover, or pick another option.')}
  const g=hookGap();if(g){S.step=STEPS.findIndex(x=>x[0]===g.step);paint();return status(g.msg)}
  build()};
backBtn.onclick=()=>go(S.step-1);
dlg.querySelector('.ag-x').onclick=()=>dlg.close();
dlg.addEventListener('close',()=>{stopMusic();save()});
setInterval(()=>{if(dlg.open&&!document.hidden&&!S.built&&!busy){S.work=(S.work||0)+5000;if(STEPS[S.step][0]==='build'&&!body.contains(document.activeElement)){const y=body.scrollTop;paint();body.scrollTop=y}}},5000);
// Phones: inside the dashboard the editor is an iframe that can reach past the bottom of the screen (browser bars,
// a scrolled page), so a full-screen dialog's Back / Next bar ended up out of reach. Fit the dialog to the part of
// the iframe that is really on screen, read from the dashboard page's visual viewport (same origin).
const fullMQ=matchMedia('(max-width:700px),(pointer:coarse)');
function fitScreen(){const set=(k,v)=>v?dlg.style.setProperty(k,v,'important'):dlg.style.removeProperty(k);let top=0,h=0;
  if(dlg.open&&fullMQ.matches&&!window.veZoomed?.())try{const pw=window.parent,pv=pw!==window&&pw.visualViewport,fe=window.frameElement;
    if(pv&&fe){const r=fe.getBoundingClientRect();top=Math.max(0,pv.offsetTop-r.top);h=Math.min(innerHeight,pv.offsetTop+pv.height-r.top)-top}
    else if(window.visualViewport){top=visualViewport.offsetTop;h=visualViewport.height}}catch{}
  const fit=h>=200&&(top>1||h<innerHeight-1);
  set('top',fit?top+'px':'');set('bottom',fit?'auto':'');set('margin',fit?'0':'');set('height',fit?h+'px':'');set('max-height',fit?h+'px':'')}
for(const [w,evs] of [[window,['resize','focus']],[window.visualViewport,['resize','scroll']],[(()=>{try{return window.parent!==window?window.parent:null}catch{return null}})(),['resize','scroll']],[(()=>{try{return window.parent!==window&&window.parent.visualViewport}catch{return null}})(),['resize','scroll']]])
  if(w)for(const ev of evs)w.addEventListener(ev,()=>{if(dlg.open)fitScreen()},{passive:true});
document.addEventListener('visibilitychange',()=>{if(dlg.open)setTimeout(fitScreen,300)});
dlg.addEventListener('close',()=>fitScreen());

window.veBuildMyVideo=function(){if(typeof exporting!=='undefined'&&exporting)return;
  // With several videos made, the maker opens on them, so each one stays a tap away; 🪄 Make another starts over.
  if(S.built&&S.videos?.length>1)S.step=S.max=STEPS.length-1;else if(S.built){S=fresh();files.clear();hookTakes.clear();take=null}
  const st=byId('veStart');if(st&&!st.hidden){st.hidden=true;try{render();draw()}catch{}}
  status(S.built?'':S.step||S.brief.product?'Picked up where you left off.':'');paint();if(!dlg.open)dlg.showModal();fitScreen();setTimeout(fitScreen,400)};

// Clips and a voice recording that aren't on the timeline yet, so a page refresh would lose them.
window.veAgentHeld=()=>!S.built&&!!(take||[...files.values()].flat().length);

// ---------- ways in ----------
{const bar=document.querySelector('.timebar');if(bar){const b=document.createElement('button');b.type='button';b.id='agButton';b.textContent='🪄 Build My Video';b.title='Build My Video With AI: a guided path from your product to a finished video';b.onclick=()=>window.veBuildMyVideo();
  const t=bar.querySelector('b');t?t.after(b):bar.prepend(b)}}
// A card at the top of the start screen's quick makers (video-broll.js builds that box).
function startCard(){const box=byId('vsQuick');if(!box||byId('vsAgent'))return;const b=document.createElement('button');b.type='button';b.id='vsAgent';b.className='vs-reviews';
  b.innerHTML='<b>🪄 Build My Video With AI</b><span>Your footage, your voice. AI helps put it together: a script for your product, guided filming, a voiceover with a teleprompter, animated words and sounds for each part, music and captions. Everything stays editable.</span><span class="ag-star">⭐ Must try: <em>start from nothing</em>. AI writes your script and walks you through filming it, scene by scene.</span>';
  if(!byId('agStarCss')){const st=document.createElement('style');st.id='agStarCss';st.textContent='#vsAgent .ag-star{display:block;margin-top:8px;padding:7px 10px;border-radius:10px;background:color-mix(in srgb,var(--ts-pink,#e3125c) 20%,transparent);font-size:13px;font-weight:600}#vsAgent .ag-star em{display:inline;font-style:normal;font-weight:800;color:var(--ts-pt,#bf0b4b)}';document.head.appendChild(st)}
  b.onclick=()=>window.veBuildMyVideo();const h=box.querySelector('.vs-qh');h?h.after(b):box.prepend(b)}
new MutationObserver(startCard).observe(document.body,{childList:true,subtree:true});startCard();
// video.html#agent (the Studio home's Build My Video banner) opens the maker straight away.
if(/(^|[#&])agent\b/.test(location.hash)){window.history.replaceState(null,'',location.pathname+location.search);setTimeout(()=>window.veBuildMyVideo?.(),0)}
// Dashboard → editor: tapshop:open-agent (the dashboard's "🪄 Build My Video With AI" button).
window.addEventListener('message',e=>{if(e.source!==window.parent||e.origin!==location.origin)return;const m=e.data;if(m&&m.version===1&&m.type==='tapshop:open-agent')window.veBuildMyVideo()});
})();

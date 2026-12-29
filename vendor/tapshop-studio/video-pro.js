// The engine behind Transitions, Keyframes, Speed (curves, freeze, reverse), Green screen, Cut out, Mask and Mix.
// It only works things out and draws them; the buttons and panels are in video-pro-ui.js. Everything is worked out
// from the playhead, so the preview and both exports draw the same thing. Loaded right after video-frame.js.
//
// Optional fields (missing = off). Main clips and video layers: `ramp` [{x: 0–1 of the clip, v: speed}], where
// `speed` is then the average, so every length sum elsewhere stays right; `kf` keyframes; `key` green screen;
// `cut` person cut-out; `mask`; `blend`; `rot`. Main clips only: `still` + `hold` (a freeze: one frame for `hold`
// seconds), `trans` (how this clip comes in from the one before it), `bg` (what shows behind), `op`.
// Never change these objects in place: Undo keeps the old ones, so always put a new object or array there.
const VePro=(()=>{
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k;
const newCanvas=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
const fit=(c,w,h)=>{w=Math.max(1,Math.round(w));h=Math.max(1,Math.round(h));if(c.width!==w)c.width=w;if(c.height!==h)c.height=h;return c};

// ---------- Time: speed curves and freezes ----------
const N=240,ramps=new Map();
function speedAt(r,x){const p=r;if(x<=p[0].x)return p[0].v;for(let i=1;i<p.length;i++)if(x<=p[i].x){const a=p[i-1],b=p[i],k=(x-a.x)/Math.max(1e-6,b.x-a.x),s=k*k*(3-2*k);return Math.exp(lerp(Math.log(a.v),Math.log(b.v),s))}return p.at(-1).v}
// How much of the finished time has gone by at each point of the source; K = seconds shown per second of source.
function table(r){const key=JSON.stringify(r);let t=ramps.get(key);if(t)return t;const cum=new Float64Array(N+1);for(let i=0;i<N;i++)cum[i+1]=cum[i]+1/N/speedAt(r,(i+.5)/N);t={cum,K:cum[N]};if(ramps.size>300)ramps.clear();ramps.set(key,t);return t}
const avgSpeed=r=>1/table(r).K;
function srcPart(r,q){const {cum,K}=table(r),want=clamp(q,0,1)*K;let a=0,b=N;while(b-a>1){const m=(a+b)>>1;cum[m]<=want?a=m:b=m}return clamp((a+(want-cum[a])/Math.max(1e-9,cum[b]-cum[a]))/N,0,1)}
function timePart(r,x){const {cum,K}=table(r),f=clamp(x,0,1)*N,i=Math.min(N-1,Math.floor(f));return (cum[i]+(cum[i+1]-cum[i])*(f-i))/K}
const span=c=>'in' in c?[c.in,c.out]:[c.start,c.end];
const lengthOf=c=>c.still?c.hold:(span(c)[1]-span(c)[0])/(c.speed||1);
// Seconds into the clip → seconds into its file (carries on past the ends, for transitions), and back.
function srcOf(c,l){const [a,b]=span(c);if(c.still)return a;const len=lengthOf(c);if(c.ramp){if(l<0)return a+l*speedAt(c.ramp,0);if(l>len)return b+(l-len)*speedAt(c.ramp,1);return a+(b-a)*srcPart(c.ramp,l/len)}return a+l*(c.speed||1)}
function localOf(c,src){const [a,b]=span(c);if(c.still)return 0;if(c.ramp)return lengthOf(c)*timePart(c.ramp,(src-a)/Math.max(1e-6,b-a));return (src-a)/(c.speed||1)}
const rateOf=(c,l)=>c.still?0:c.ramp?speedAt(c.ramp,(srcOf(c,clamp(l,0,lengthOf(c)))-span(c)[0])/Math.max(1e-6,span(c)[1]-span(c)[0])):c.speed||1;
// The part of a curve between two points of the clip, stretched back to 0–1 (used when a clip is split).
function rampPart(r,a,b){const out=[{x:0,v:speedAt(r,a)}];for(const p of r)if(p.x>a+.01&&p.x<b-.01)out.push({x:(p.x-a)/(b-a),v:p.v});out.push({x:1,v:speedAt(r,b)});return out}
duration=lengthOf;
{const base=at;at=function(t){const p=base(t);if(p)p.source=clamp(srcOf(p.c,t-p.start),p.c.in,p.c.out);return p}}

// ---------- Keyframes ----------
// kf: [{t, e, …values}]. t is in the file's own seconds for clips and layers (so trims and splits keep each keyframe
// on its picture), and seconds from the strip's start for text, stickers, graphics and freezes. e = how it moves on.
const EASES={smooth:['Smooth',k=>k*k*(3-2*k)],linear:['Steady',k=>k],in:['Slow start',k=>k*k*k],out:['Slow finish',k=>1-(1-k)**3],hold:['Jump',k=>k<1?0:1],
  over:['Overshoot',k=>{const c=1.9;return 1+(c+1)*(k-1)**3+c*(k-1)**2}],bounce:['Bounce',k=>{const n=7.5625,d=2.75;if(k<1/d)return n*k*k;if(k<2/d)return n*(k-=1.5/d)*k+.75;if(k<2.5/d)return n*(k-=2.25/d)*k+.9375;return n*(k-=2.625/d)*k+.984375}],
  spring:['Springy',k=>k<=0?0:k>=1?1:2**(-9*k)*Math.sin((k*9-.75)*2*Math.PI/3)+1]};
const ease=(e,k)=>(EASES[e]||EASES.smooth)[1](clamp(k,0,1));
const KEYS={main:{px:0,py:0,zoom:1,rot:0,op:1,volume:1},layer:{x:50,y:50,scale:45,rot:0,opacity:1,volume:1},text:{x:50,y:50,size:64,rotation:0,opacity:1},shape:{x:50,y:50,size:80,rotation:0,opacity:1},gfx:{x:50,y:50,scale:1,rotation:0},effect:{strength:.5}};
const kindOf=it=>'assetId' in it?'main':extraTracks.includes(it)?'layer':it.type;
const canKey=it=>!!KEYS[kindOf(it)]&&!(kindOf(it)==='layer'&&it.type!=='video');
const startOfItem=it=>'assetId' in it?startOf(clips.indexOf(it)):it.offset;
const lengthOfItem=it=>'assetId' in it||extraTracks.includes(it)?lengthOf(it):it.length;
const ownTime=it=>'assetId' in it?!!it.still:!extraTracks.includes(it);
const kfTime=(it,T)=>{const l=T-startOfItem(it);return ownTime(it)?l:srcOf(it,l)};
const kfPlace=(it,t)=>startOfItem(it)+(ownTime(it)?t:localOf(it,t));
function kfAt(it,t){const l=it.kf;if(!l?.length)return null;const names=Object.keys(KEYS[kindOf(it)]);let i=l.findIndex(k=>k.t>t);if(i===0)return pick(l[0],names);if(i<0)return pick(l.at(-1),names);
  const a=l[i-1],b=l[i],k=ease(a.e,(t-a.t)/Math.max(1e-6,b.t-a.t)),o={};for(const n of names)if(n in a&&n in b)o[n]=typeof a[n]==='number'?lerp(a[n],b[n],k):a[n];if(o.zoom)o.zoom=Math.max(.02,o.zoom);if('op' in o)o.op=clamp(o.op,0,1);if('opacity' in o)o.opacity=clamp(o.opacity,0,1);if('volume' in o)o.volume=clamp(o.volume,0,1);if(o.size)o.size=Math.max(1,o.size);return o}
const pick=(k,names)=>{const o={};for(const n of names)if(n in k)o[n]=k[n];return o};
const valuesOf=it=>{const o={};for(const [n,d] of Object.entries(KEYS[kindOf(it)]))o[n]=typeof it[n]==='number'?it[n]:d;return o};
// The strip's own fields always hold the value at the playhead, so dragging on the preview, corner handles, sliders and
// number boxes all keep working. If one changed since we last wrote it, the person moved something: that becomes a keyframe.
let written=new WeakMap();
const close=(a,b)=>Math.abs(a-b)<1e-4;
function applyKf(it,T,quiet){if(!it.kf?.length||!canKey(it))return;const t=kfTime(it,T),last=written.get(it);
  if(!quiet&&last&&close(last.T,T)){const now=valuesOf(it),diff=Object.keys(last.v).some(n=>!close(now[n],last.v[n]));if(diff)putKf(it,t,now)}
  const v=kfAt(it,t);Object.assign(it,v);written.set(it,{T,v})}
function putKf(it,t,v){const l=(it.kf||[]).slice(),i=l.findIndex(k=>Math.abs(k.t-t)<.05);if(i>=0)l[i]={...l[i],...v};else{const before=l.filter(k=>k.t<t).at(-1);l.push({t:Math.round(t*1000)/1000,e:before?.e||'smooth',...v});l.sort((a,b)=>a.t-b.t)}it.kf=l;api.onKf?.()}
const forget=()=>{written=new WeakMap()};
const FIELDS=['ramp','kf','key','cut','mask','blend','rot','still','hold','trans','bg','op','revOf'];
{const base=restoreEdit;restoreEdit=function(st){forget();for(const [t,p] of st.extra||[])for(const k of FIELDS)if(!(k in p))delete t[k];const r=base.apply(this,arguments);forget();api.onChange?.();return r}}

// ---------- Green screen (WebGL, so it keeps up on phones) ----------
let gl=null,prog,uni,tex,glc;
const FRAG=`precision mediump float;varying vec2 p;uniform sampler2D s;uniform vec3 key;uniform float tol,soft,spill;uniform vec2 px;
vec2 cc(vec3 c){return vec2(-.1687*c.r-.3313*c.g+.5*c.b,.5*c.r-.4187*c.g-.0813*c.b);}
float al(vec2 q){return smoothstep(tol,tol+soft,distance(cc(texture2D(s,q).rgb),cc(key)));}
void main(){vec3 c=texture2D(s,p).rgb;float a=al(p);a=min(a,min(min(al(p+vec2(px.x,0.)),al(p-vec2(px.x,0.))),min(al(p+vec2(0.,px.y)),al(p-vec2(0.,px.y)))));
vec2 k=cc(key),q=cc(c);float n=max(length(k),.001);k/=n;float over=max(0.,dot(q,k));q-=k*over*spill;float y=dot(c,vec3(.299,.587,.114));
c=clamp(vec3(y+1.402*q.y,y-.3441*q.x-.7141*q.y,y+1.772*q.x),0.,1.);gl_FragColor=vec4(c*a,a);}`;
function glInit(){if(gl&&!gl.isContextLost())return true;glc=newCanvas(2,2);gl=glc.getContext('webgl',{premultipliedAlpha:true,preserveDrawingBuffer:true,antialias:false});if(!gl)return false;
  const sh=(t,src)=>{const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);return s};prog=gl.createProgram();
  gl.attachShader(prog,sh(gl.VERTEX_SHADER,'attribute vec2 a;varying vec2 p;void main(){p=a*.5+.5;gl_Position=vec4(a,0.,1.);}'));gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,FRAG));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS)){console.warn(gl.getProgramInfoLog(prog));gl=null;return false}
  gl.useProgram(prog);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);const a=gl.getAttribLocation(prog,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);for(const [k,v] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);uni={};for(const n of ['key','tol','soft','spill','px'])uni[n]=gl.getUniformLocation(prog,n);return true}
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
function chroma(W,k){if(!glInit())return;fit(glc,W.width,W.height);gl.viewport(0,0,W.width,W.height);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,W);
  gl.uniform3fv(uni.key,rgb(k.color||'#00d000'));gl.uniform1f(uni.tol,.02+.4*(k.tol??.35));gl.uniform1f(uni.soft,.01+.25*(k.soft??.25));gl.uniform1f(uni.spill,k.spill??.8);const e=(k.edge??.2)*4;gl.uniform2f(uni.px,e/W.width,e/W.height);
  gl.drawArrays(gl.TRIANGLE_STRIP,0,4);const g=W.getContext('2d');g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='copy';g.drawImage(glc,0,0);g.restore()}

// ---------- Cut out people (on the device; nothing is uploaded) ----------
// selfie.tflite is Google's selfie segmentation model (Apache-2.0, from @mediapipe/selfie_segmentation 0.1.1675465747) with the
// input/output description MediaPipe Tasks asks for added to it. The engine itself comes from jsDelivr, like the caption tools.
const CUT={vision:'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0',model:new URL('selfie.tflite',location.href).href};
let seg=null,segP=null,segErr=null;const segIn=newCanvas(256,256),segMask=newCanvas(256,256);
function loadCut(){if(seg)return Promise.resolve(seg);return segP||(segP=(async()=>{try{const base=window.VE_CUT||CUT,m=await import(base.vision+'/vision_bundle.mjs'),fs=await m.FilesetResolver.forVisionTasks(base.vision+'/wasm');
    const make=d=>m.ImageSegmenter.createFromOptions(fs,{baseOptions:{modelAssetPath:base.model,delegate:d},runningMode:'IMAGE',outputCategoryMask:false,outputConfidenceMasks:true});
    let s;try{s=await make('GPU');probe(s)}catch{s=await make('CPU');probe(s)}segErr=null;return seg=s}catch(e){segP=null;segErr=e;throw e}})())}
function probe(s){const g=segIn.getContext('2d');g.fillStyle='#888';g.fillRect(0,0,256,256);s.segment(segIn,()=>{})}
const steady=new Map();// each item's last outline, blended in a little so the edge doesn't flicker
function personMask(W,c,id,t){if(!seg)return null;segIn.getContext('2d').drawImage(W,0,0,256,256);let data=null,mw=256,mh=256;
  seg.segment(segIn,r=>{const m=r.confidenceMasks,k=m[m.length-1];mw=k.width;mh=k.height;data=k.getAsFloat32Array().slice();});if(!data)return null;
  const was=steady.get(id);if(was&&was.d.length===data.length&&Math.abs(t-was.t)<.12&&t!==was.t)for(let i=0;i<data.length;i++)data[i]=data[i]*.65+was.d[i]*.35;steady.set(id,{d:data,t});
  fit(segMask,mw,mh);const g=segMask.getContext('2d'),im=g.createImageData(mw,mh),mid=.5-(c.grow||0)*.4,s=.04+(c.soft??.3)*.45,lo=mid-s,hi=mid+s;
  for(let i=0;i<data.length;i++){let k=clamp((data[i]-lo)/(hi-lo),0,1);k=k*k*(3-2*k);im.data[i*4+3]=(c.flip?1-k:k)*255}g.putImageData(im,0,0);return segMask}

// ---------- Masks ----------
const heart=(p,w,h)=>{p.moveTo(0,h*.5);p.bezierCurveTo(-w*.75,-h*.02,-w*.42,-h*.62,0,-h*.26);p.bezierCurveTo(w*.42,-h*.62,w*.75,-h*.02,0,h*.5)};
const poly=(p,pts)=>{pts.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath()};
const starPts=(n,w,h,inner)=>Array.from({length:n*2},(_,i)=>{const a=-Math.PI/2+i*Math.PI/n,r=i%2?inner:1;return [Math.cos(a)*w/2*r,Math.sin(a)*h/2*r]});
const MASKS={circle:['Circle','●',(p,w,h)=>p.ellipse(0,0,w/2,h/2,0,0,7)],box:['Box','▬',(p,w,h,m)=>{const r=(m.round??20)/100*Math.min(w,h)/2;p.roundRect?p.roundRect(-w/2,-h/2,w,h,r):p.rect(-w/2,-h/2,w,h)}],
  split:['Split','◧',(p,w,h,m,D)=>p.rect(-D,0,D*2,D)],band:['Band','▤',(p,w,h,m,D)=>p.rect(-D,-h/2,D*2,h)],heart:['Heart','♥',heart],star:['Star','★',(p,w,h)=>poly(p,starPts(5,w,h,.42))],
  diamond:['Diamond','◆',(p,w,h)=>poly(p,[[0,-h/2],[w/2,0],[0,h/2],[-w/2,0]])],hex:['Hexagon','⬢',(p,w,h)=>poly(p,[0,1,2,3,4,5].map(i=>[Math.cos(i*Math.PI/3)*w/2,Math.sin(i*Math.PI/3)*h/2]))],
  burst:['Burst','✹',(p,w,h)=>poly(p,starPts(14,w,h,.78))],arch:['Arch','∩',(p,w,h)=>{const r=Math.min(w/2,h/2);p.moveTo(-w/2,h/2);p.lineTo(-w/2,-h/2+r);p.ellipse(0,-h/2+r,w/2,r,0,Math.PI,0);p.lineTo(w/2,h/2);p.closePath()}],words:['Words','🔤',null]};
const maskC=newCanvas(2,2);
function mask(W,m){const w=W.width,h=W.height,s=Math.min(w,h),D=Math.hypot(w,h)*2,M=fit(maskC,w,h),g=M.getContext('2d'),f=(m.feather||0)/100*s*.5;g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.shadowBlur=0;g.shadowColor='transparent';g.clearRect(0,0,w,h);
  const mw=(m.w??60)/100*s*(w>h&&m.type==='words'?1.6:1),mh=(m.h??60)/100*s,shape=(MASKS[m.type]||MASKS.circle)[2];
  // A soft edge is the shape's own shadow, with the shape itself drawn far off to the side (works in every browser).
  const off=f>0?w*3+D:0;if(f>0){g.shadowColor='#fff';g.shadowBlur=f;g.shadowOffsetX=off;g.shadowOffsetY=0}
  const put=(g,dx,how)=>{g.save();g.translate(w*(m.x??50)/100-dx,h*(m.y??50)/100);g.rotate((m.rot||0)*Math.PI/180);
    if(m.type==='words'){const lines=String(m.text||'HELLO').split('\n');g.textAlign='center';g.textBaseline='middle';g.font=`900 100px "${m.font||'system-ui'}",system-ui,sans-serif`;const wide=Math.max(...lines.map(l=>g.measureText(l).width))||1,z=mw/wide*100;g.font=`900 ${z}px "${m.font||'system-ui'}",system-ui,sans-serif`;lines.forEach((l,i)=>{const y=(i-(lines.length-1)/2)*z*1.02;how==='stroke'?g.strokeText(l,0,y):g.fillText(l,0,y)})}
    else{g.beginPath();shape(g,mw,mh,m,D);how==='stroke'?g.stroke():g.fill()}g.restore()};
  g.fillStyle='#fff';put(g,off);g.shadowColor='transparent';g.shadowBlur=0;g.shadowOffsetX=0;
  const o=W.getContext('2d');o.save();o.setTransform(1,0,0,1,0,0);o.globalCompositeOperation=m.flip?'destination-out':'destination-in';o.drawImage(M,0,0);
  if(m.line>0){o.globalCompositeOperation='source-over';o.strokeStyle=m.lineColor||'#fff';o.lineWidth=m.line/100*s*.12;o.lineJoin='round';put(o,0,'stroke')}o.restore()}

// ---------- One picture: video → green screen → cut out → mask → onto the frame ----------
const busy=it=>!!(it.key?.on||it.cut?.on||it.mask),store=new WeakMap(),tmp=newCanvas(2,2),small=newCanvas(2,2);
function softCopy(g,src,w,h,amount){const k=clamp(1/(1+amount*26),.03,1);fit(small,w*k,h*k);const s=small.getContext('2d');s.drawImage(src,0,0,small.width,small.height);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(small,0,0,w,h)}
function treated(it,v,w,h,t){const vw=v.videoWidth||16,vh=v.videoHeight||9,cap=veRendering||exporting?1920:960,k=Math.min(1,cap/Math.max(vw,vh),Math.max(w/vw,h/vh)*(veRendering?1.2:1.5));let c=store.get(it);
  const sig=JSON.stringify([it.key,it.cut,it.mask,Math.round(vw*k),!!seg]);if(c&&c.sig===sig&&c.t===t&&!v._frame&&c.v===v)return c.W;if(!c)store.set(it,c={W:newCanvas(2,2)});
  const W=fit(c.W,vw*k,vh*k),g=W.getContext('2d',{willReadFrequently:false});g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,W.width,W.height);paintVideo(v,0,0,W.width,W.height,g);c.sig=sig;c.t=t;c.v=v;
  if(it.key?.on)chroma(W,it.key);
  // A reopened project with a cut-out in it fetches the tool the first time it's drawn.
  if(it.cut?.on&&!seg&&!segP&&!segErr)loadCut().then(()=>draw(),e=>console.warn('Cut out:',e));
  if(it.cut?.on){const m=personMask(W,it.cut,it.id,t);if(m)cutOut(W,g,m,it.cut)}
  if(it.mask)mask(W,it.mask);return W}
const cutC=newCanvas(2,2),tint=newCanvas(2,2);
function cutOut(W,g,m,c){const w=W.width,h=W.height,P=fit(cutC,w,h),p=P.getContext('2d');p.globalCompositeOperation='source-over';p.clearRect(0,0,w,h);p.drawImage(W,0,0);p.globalCompositeOperation='destination-in';p.imageSmoothingQuality='high';p.drawImage(m,0,0,w,h);
  const mode=c.mode||'remove';if(mode==='remove')g.clearRect(0,0,w,h);
  else if(mode==='blur'){fit(tmp,w,h).getContext('2d').drawImage(W,0,0);softCopy(g,tmp,w,h,.25+(c.amount??.5))}
  else if(mode==='gray'){g.globalCompositeOperation='saturation';g.fillStyle='#000';g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over'}
  else if(mode==='dark'){g.fillStyle=`rgba(0,0,0,${.25+(c.amount??.5)*.65})`;g.fillRect(0,0,w,h)}
  else if(mode==='color'){g.fillStyle=c.color||'#ff3ea5';g.fillRect(0,0,w,h)}
  if(c.line>0){const T=fit(tint,w,h),q=T.getContext('2d');q.globalCompositeOperation='source-over';q.clearRect(0,0,w,h);q.drawImage(P,0,0);q.globalCompositeOperation='source-in';q.fillStyle=c.lineColor||'#fff';q.fillRect(0,0,w,h);const r=c.line/100*Math.min(w,h)*.06;for(let i=0;i<20;i++){const a=i/20*Math.PI*2;g.drawImage(T,Math.cos(a)*r,Math.sin(a)*r)}}
  if(c.shadow){g.save();g.shadowColor='#000a';g.shadowBlur=Math.min(w,h)*.04;g.shadowOffsetY=Math.min(w,h)*.015;g.drawImage(P,0,0);g.restore()}else g.drawImage(P,0,0)}
const mediaTime=v=>v._frame?-1:v.currentTime;
// Puts one video on the frame at x, y, w, h (before turning), with everything it has switched on.
function paint(g,it,v,x,y,w,h,alpha,filter,T){g.save();g.globalAlpha=alpha;if(it.blend&&it.blend!=='normal')g.globalCompositeOperation=it.blend;if(filter&&filter!=='none')g.filter=filter;g.translate(x+w/2,y+h/2);if(it.rot)g.rotate(it.rot*Math.PI/180);
  if(busy(it))g.drawImage(treated(it,v,w,h,v._frame?T:mediaTime(v)),-w/2,-h/2,w,h);else paintVideo(v,-w/2,-h/2,w,h,g);g.restore()}
const pics=new Map();const picture=src=>{let i=pics.get(src);if(!i){i=new Image();i.src=src;pics.set(src,i)}return i.complete&&i.naturalWidth?i:null};
const cover=(g,s,sw,sh,w,h)=>{const k=Math.max(w/sw,h/sh);g.drawImage(s,(w-sw*k)/2,(h-sh*k)/2,sw*k,sh*k)};
function backdrop(g,c,v,w,h){const b=c.bg;if(!b)return;if(b.type==='color'){g.fillStyle=b.c1||'#fff';g.fillRect(0,0,w,h)}
  else if(b.type==='fade'){const a=(b.angle??90)*Math.PI/180,dx=Math.cos(a)*w/2,dy=Math.sin(a)*h/2,q=g.createLinearGradient(w/2-dx,h/2-dy,w/2+dx,h/2+dy);q.addColorStop(0,b.c1||'#ff3ea5');q.addColorStop(1,b.c2||'#5b5bff');g.fillStyle=q;g.fillRect(0,0,w,h)}
  else if(b.type==='blur'){const vw=v.videoWidth||16,vh=v.videoHeight||9,k=(b.amount??.5),sw=Math.round(lerp(90,14,k)),S=fit(small,sw,sw*h/w),s=S.getContext('2d'),f=Math.max(S.width/vw,S.height/vh);paintVideo(v,(S.width-vw*f)/2,(S.height-vh*f)/2,vw*f,vh*f,s);g.save();g.imageSmoothingQuality='high';g.drawImage(S,0,0,w,h);g.fillStyle='#0003';g.fillRect(0,0,w,h);g.restore()}
  else if(b.type==='image'){const i=picture(b.src);if(i)cover(g,i,i.naturalWidth,i.naturalHeight,w,h)}}
// One main clip as it looks at time T, over its own backdrop.
function paintClip(g,c,v,start,T,w,h){const vw=v.videoWidth||16,vh=v.videoHeight||9,p={c,start};backdrop(g,c,v,w,h);const f=c.fit==='cover'?Math.max(w/vw,h/vh):Math.min(w/vw,h/vh),m=clipMotion(p,T,w,h),W=vw*f*m.s,H=vh*f*m.s;
  paint(g,c,v,(w-W)/2+m.dx,(h-H)/2+m.dy,W,H,clamp(c.op??1,0,1),c.filter,T);if(m.flash>0){g.save();g.fillStyle=`rgba(255,255,255,${m.flash})`;g.fillRect(0,0,w,h);g.restore()}}

// ---------- Transitions ----------
// Drawn around the cut: half before it, half after it, so nothing on the timeline moves. Each side carries on into the
// part of its file that was trimmed off (or holds its last / first picture when there isn't any).
const FEEL={smooth:k=>k*k*(3-2*k),steady:k=>k,snappy:k=>k<.5?8*k**4:1-8*(1-k)**4};
const tA=newCanvas(2,2);
// Drawn with mirrored copies on each side, so a fast move never shows an empty edge.
const tiled=(g,s,x,y,w,h,dx,dy)=>{g.drawImage(s,x,y,w,h);for(const d of [-1,1]){g.save();if(dx){g.translate(x+(d>0?2*w:0),y);g.scale(-1,1)}else{g.translate(x,y+(d>0?2*h:0));g.scale(1,-1)}g.drawImage(s,0,0,w,h);g.restore()}};
const smear=(g,s,dx,dy,w,h,n=8)=>{for(let i=0;i<n;i++){g.globalAlpha=1/(i+1);const k=i/(n-1)-.5;tiled(g,s,dx*k,dy*k,w,h,dx,dy)}g.globalAlpha=1};
const clipTo=(g,path,draw)=>{g.save();g.beginPath();path(g);g.clip();draw();g.restore()};
const turn=(g,w,h,s,r,draw)=>{g.save();g.translate(w/2,h/2);g.rotate(r);g.scale(s,s);g.translate(-w/2,-h/2);draw();g.restore()};
const rnd=n=>{const x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x)};
const slide=(dx,dy)=>(g,A,B,k,w,h)=>{g.drawImage(A,-dx*k*w,-dy*k*h);g.drawImage(B,dx*(1-k)*w,dy*(1-k)*h)};
const whip=(dx,dy)=>(g,A,B,k,w,h)=>{const v=Math.sin(Math.PI*k)*.35+.001;g.save();if(k<.5){g.translate(-dx*k*2*w*.6,-dy*k*2*h*.6);smear(g,A,dx*v*w,dy*v*h,w,h)}else{g.translate(dx*(1-k)*2*w*.6,dy*(1-k)*2*h*.6);smear(g,B,dx*v*w,dy*v*h,w,h)}g.restore()};
// A wipe with a soft edge: B with a see-through gradient at its front.
const wipe=(dx,dy)=>(g,A,B,k,w,h)=>{g.drawImage(A,0,0);const T=fit(tA,w,h),t=T.getContext('2d'),e=.14,p=k*(1+e);t.globalCompositeOperation='copy';t.drawImage(B,0,0);t.globalCompositeOperation='destination-in';const q=dx?t.createLinearGradient(dx>0?0:w,0,dx>0?w:0,0):t.createLinearGradient(0,dy>0?0:h,0,dy>0?h:0);q.addColorStop(clamp(p-e,0,1),'#fff');q.addColorStop(clamp(p,0,1),'#fff0');t.fillStyle=q;t.fillRect(0,0,w,h);g.drawImage(T,0,0)};
const hole=(path)=>(g,A,B,k,w,h)=>{g.drawImage(A,0,0);clipTo(g,c=>{c.translate(w/2,h/2);path(c,k,w,h);c.translate(-w/2,-h/2)},()=>g.drawImage(B,0,0))};
const through=color=>(g,A,B,k,w,h)=>{g.drawImage(k<.5?A:B,0,0);g.globalAlpha=1-Math.abs(k*2-1);g.fillStyle=color;g.fillRect(0,0,w,h);g.globalAlpha=1};
// Each is [id, name, drawing]. Which category it shows under is in SORT (video-pro-ui.js).
const TRANS=[
 ['fade','Soft fade',(g,A,B,k,w,h)=>{g.drawImage(A,0,0);g.globalAlpha=k;g.drawImage(B,0,0);g.globalAlpha=1}],
 ['black','Through black',through('#000')],['white','Through white',through('#fff')],
 ['blur','Blur',(g,A,B,k,w,h)=>{const a=Math.sin(Math.PI*k);softCopy(g,A,w,h,a);if(k>.3){g.globalAlpha=clamp((k-.3)/.4,0,1);softCopy(g,B,w,h,a);g.globalAlpha=1}}],
 ['glow','Glow',(g,A,B,k,w,h)=>{g.drawImage(A,0,0);g.globalAlpha=k;g.drawImage(B,0,0);const a=Math.sin(Math.PI*k);g.globalCompositeOperation='screen';g.globalAlpha=a*.9;softCopy(g,k<.5?A:B,w,h,1);g.globalAlpha=a*.3;g.fillStyle='#fff';g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over';g.globalAlpha=1}],
 ['pixels','Pixels',(g,A,B,k,w,h)=>{const a=Math.sin(Math.PI*k),n=Math.max(8,Math.round(w/(1+a*w/14)));fit(small,n,n*h/w);const s=small.getContext('2d');s.drawImage(k<.5?A:B,0,0,small.width,small.height);g.imageSmoothingEnabled=false;g.drawImage(small,0,0,w,h);g.imageSmoothingEnabled=true}],
 ['left','Slide left',slide(1,0)],['right','Slide right',slide(-1,0)],['up','Slide up',slide(0,1)],['down','Slide down',slide(0,-1)],
 ['over','Slide over',(g,A,B,k,w,h)=>{g.drawImage(A,-k*w*.25,0);g.fillStyle=`rgba(0,0,0,${k*.5})`;g.fillRect(0,0,w,h);g.shadowColor='#000b';g.shadowBlur=w*.05;g.drawImage(B,(1-k)*w,0);g.shadowBlur=0;g.shadowColor='transparent'}],
 ['peel','Pull away',(g,A,B,k,w,h)=>{g.drawImage(B,0,0);g.fillStyle=`rgba(0,0,0,${(1-k)*.5})`;g.fillRect(0,0,w,h);g.shadowColor='#000b';g.shadowBlur=w*.05;g.save();g.translate(0,-k*h*1.15);g.rotate(-k*.12);g.drawImage(A,0,0);g.restore();g.shadowBlur=0;g.shadowColor='transparent'}],
 ['whipL','Whip left',whip(1,0)],['whipR','Whip right',whip(-1,0)],['whipU','Whip up',whip(0,1)],
 ['wipeR','Wipe right',wipe(1,0)],['wipeL','Wipe left',wipe(-1,0)],['wipeD','Wipe down',wipe(0,1)],['wipeU','Wipe up',wipe(0,-1)],
 ['circle','Circle open',hole((c,k,w,h)=>c.arc(0,0,Math.max(.01,k*Math.hypot(w,h)/2),0,7))],
 ['heart','Heart open',hole((c,k,w,h)=>{const s=Math.hypot(w,h)*2.6*k;c.translate(0,s*.05);heart(c,s,s);c.translate(0,-s*.05)})],
 ['star','Star open',hole((c,k,w,h)=>{const s=Math.hypot(w,h)*2.7*k;poly(c,starPts(5,s,s,.45))})],
 ['clock','Clock sweep',hole((c,k,w,h)=>{const r=Math.hypot(w,h);c.moveTo(0,0);c.arc(0,0,r,-Math.PI/2,-Math.PI/2+Math.max(.001,k)*Math.PI*2);c.closePath()})],
 ['blinds','Blinds',(g,A,B,k,w,h)=>{g.drawImage(A,0,0);clipTo(g,c=>{const n=7,s=h/n;for(let i=0;i<n;i++)c.rect(0,i*s,w,s*k)},()=>g.drawImage(B,0,0))}],
 ['tiles','Tiles',(g,A,B,k,w,h)=>{g.drawImage(A,0,0);const n=w>h?8:5,s=w/n,r=Math.ceil(h/s);clipTo(g,c=>{for(let y=0;y<r;y++)for(let x=0;x<n;x++){const q=clamp(k*1.9-rnd(x*7+y*13+1)*.9,0,1),z=s*q;if(z>0)c.rect(x*s+(s-z)/2,y*s+(s-z)/2,z+.5,z+.5)}},()=>g.drawImage(B,0,0))}],
 ['doors','Doors',(g,A,B,k,w,h)=>{turn(g,w,h,1.12-.12*k,0,()=>g.drawImage(B,0,0));g.drawImage(A,0,0,w/2,h,-k*w/2,0,w/2,h);g.drawImage(A,w/2,0,w/2,h,w/2+k*w/2,0,w/2,h)}],
 ['zoomIn','Zoom in',(g,A,B,k,w,h)=>{turn(g,w,h,1+k*1.6,0,()=>g.drawImage(A,0,0));g.globalAlpha=clamp(k*2-.5,0,1);turn(g,w,h,.6+.4*k,0,()=>g.drawImage(B,0,0));g.globalAlpha=1}],
 ['zoomOut','Zoom out',(g,A,B,k,w,h)=>{turn(g,w,h,2.2-1.2*k,0,()=>g.drawImage(B,0,0));g.globalAlpha=clamp(1.5-k*2,0,1);turn(g,w,h,1-k*.5,0,()=>g.drawImage(A,0,0));g.globalAlpha=1}],
 ['punch','Punch zoom',(g,A,B,k,w,h)=>{const a=k<.5,S=a?A:B,z=a?1+(k*2)**3*1.8:1+(1-(k-.5)*2)**3*1.2,n=6;for(let i=0;i<n;i++){g.globalAlpha=1/(i+1);turn(g,w,h,z*(1+i*.03*Math.sin(Math.PI*k)),0,()=>g.drawImage(S,0,0))}g.globalAlpha=1}],
 ['spin','Spin',(g,A,B,k,w,h)=>{const a=k<.5,S=a?A:B,q=a?k*2:(1-k)*2,r=(a?1:-1)*q*q*Math.PI*.9,n=6;for(let i=0;i<n;i++){g.globalAlpha=1/(i+1);turn(g,w,h,1+q*1.5,r*(1+i*.05),()=>g.drawImage(S,0,0))}g.globalAlpha=1}],
 ['flip','Card flip',(g,A,B,k,w,h)=>{const a=k<.5,x=Math.abs(Math.cos(Math.PI*k)),z=1-.18*Math.sin(Math.PI*k);g.save();g.translate(w/2,h/2);g.scale(Math.max(.002,x*z),z);g.drawImage(a?A:B,-w/2,-h/2);g.fillStyle=`rgba(0,0,0,${(1-x)*.55})`;g.fillRect(-w/2,-h/2,w,h);g.restore()}],
 ['tumble','Tumble',(g,A,B,k,w,h)=>{g.drawImage(B,0,0);g.save();g.translate(w*.5+k*w*.35,h*.5+k*k*h*1.3);g.rotate(k*1.1);g.scale(1-k*.35,1-k*.35);g.drawImage(A,-w/2,-h/2);g.restore()}],
 ['flash','Camera flash',(g,A,B,k,w,h)=>{g.drawImage(k<.42?A:B,0,0);const a=k<.42?(k/.42)**3:(1-(k-.42)/.58)**2;g.fillStyle=`rgba(255,255,255,${a})`;g.fillRect(0,0,w,h)}],
 ['glitch','Glitch',(g,A,B,k,w,h)=>{const a=Math.sin(Math.PI*k),f=Math.floor(k*14),S=rnd(f+3)<k?B:A;g.drawImage(S,0,0);for(let i=0;i<10;i++){const y=rnd(f*31+i)*h,hh=h*(.02+rnd(f*17+i)*.09),dx=(rnd(f*13+i)-.5)*w*.32*a;g.drawImage(rnd(f+i*5)<k?B:A,0,y,w,hh,dx,y,w,hh)}g.globalCompositeOperation='screen';g.globalAlpha=.45*a;const T=fit(tA,w,h),t=T.getContext('2d');for(const [c,d] of [['#ff0040',1],['#00e5ff',-1]]){t.globalCompositeOperation='copy';t.drawImage(S,0,0);t.globalCompositeOperation='multiply';t.fillStyle=c;t.fillRect(0,0,w,h);g.drawImage(T,d*w*.025*a,0)}g.globalAlpha=1;g.globalCompositeOperation='source-over'}],
 ['shake','Shake',(g,A,B,k,w,h)=>{const a=Math.sin(Math.PI*k),t=k*30,dx=Math.sin(t*1.7)*w*.05*a,dy=Math.cos(t*2.3)*h*.03*a;turn(g,w,h,1+.14*a,Math.sin(t)*.04*a,()=>{g.translate(dx,dy);g.drawImage(A,0,0);g.globalAlpha=clamp((k-.35)/.3,0,1);g.drawImage(B,0,0);g.globalAlpha=1})}],
 ['leak','Light leak',(g,A,B,k,w,h)=>{g.drawImage(A,0,0);g.globalAlpha=FEEL.smooth(clamp((k-.25)/.5,0,1));g.drawImage(B,0,0);g.globalAlpha=1;const a=Math.sin(Math.PI*k);g.globalCompositeOperation='screen';for(const [c,x,y,r] of [['255,120,30',-.2+k*1.5,.25,.8],['255,40,110',1.2-k*1.3,.8,.7],['255,220,120',k,.5,.45]]){const R=r*Math.max(w,h),q=g.createRadialGradient(x*w,y*h,0,x*w,y*h,R);q.addColorStop(0,`rgba(${c},${a})`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.fillRect(0,0,w,h)}g.globalCompositeOperation='source-over'}],
 ['burn','Film burn',(g,A,B,k,w,h)=>{g.drawImage(A,0,0);const pts=[[.2,.3],[.75,.2],[.5,.7],[.9,.85],[.1,.9]],R=Math.max(w,h);g.globalCompositeOperation='screen';for(const [x,y] of pts){const r=Math.max(1,k*k*R*.75),q=g.createRadialGradient(x*w,y*h,r*.55,x*w,y*h,r*1.15);q.addColorStop(0,'#ff6a0000');q.addColorStop(.35,'#ffb347');q.addColorStop(.6,'#ff4500aa');q.addColorStop(1,'#ff450000');g.fillStyle=q;g.fillRect(0,0,w,h)}g.globalCompositeOperation='source-over';clipTo(g,c=>{for(const [x,y] of pts){const r=k*k*R*.66;c.moveTo(x*w+r,y*h);c.arc(x*w,y*h,r,0,7)}},()=>g.drawImage(B,0,0))}],
];
const transById=new Map(TRANS.map(t=>[t[0],t]));
// Graphic transitions: whole sets of drawings, each in a file of its own that's fetched the first time the Transitions panel
// opens or a video needs one, so the editor opens as fast as before. Their ids start with the set's key ('toon:splat');
// a clip's `trans` can also hold `col` (its colours) and `txt` (its words), replaced as a whole, never changed in place.
// `name` is the small label under each of its cards. A `lazy` set has far too many pictures to fetch at once: each transition fetches its own.
const PACKS={toon:{file:'trans-cartoon.js',kit:()=>window.TG,name:'Cartoon',base:'/stickers/'},
  real:{file:'trans-real.js',kit:()=>window.TR,name:'Realistic',base:'/transitions/',lazy:true},
  // Newer sets, drawn with the tools of the set named in `after`, which is fetched first.
  fx:{file:'trans-fx.js',after:'real',kit:()=>window.TX,name:'Realistic',base:'/transitions/',lazy:true},
  art:{file:'trans-art.js',after:'toon',kit:()=>window.TA,name:'Graphic',base:'/stickers/'}};
const packOf=id=>PACKS[String(id).split(':')[0]],usedPacks=()=>[...new Set(clips.map(c=>c.trans&&packOf(c.trans.type)).filter(Boolean))];
let packDraw=0;const packAgain=()=>{if(!packDraw)packDraw=setTimeout(()=>{packDraw=0;if(!playing&&!exporting&&usedPacks().length)draw();api.onArt?.()},80)};
function loadPack(p){return p.ready||(p.ready=(async()=>{
  if(p.after)await loadPack(PACKS[p.after]);
  if(!p.lazy&&!document.querySelector('link[href="sticker-fonts.css"]')){const l=document.createElement('link');l.rel='stylesheet';l.href='sticker-fonts.css';document.head.appendChild(l)}
  await new Promise((ok,no)=>{const s=document.createElement('script');s.src=p.file;s.onload=ok;s.onerror=()=>{s.remove();no(new Error(p.file))};document.head.appendChild(s)});
  const kit=p.kit(),key=Object.keys(PACKS).find(k=>PACKS[k]===p);kit.base=p.base;kit.onload=packAgain;
  for(const q of kit.LIST){const t=[key+':'+q.id,q.name,(g,A,B,k,w,h,tr)=>kit.run(g,q.id,A,B,k,w,h,tr?.col,tr?.txt)];t.info=q;TRANS.push(t);transById.set(t[0],t)}
  packAgain()})().catch(e=>{p.ready=null;throw e}))}
// Every picture and font a set draws with. The browser keeps them after the first time.
const packArt=p=>p.art||(p.art=(async()=>{await loadPack(p);if(p.lazy)return packAgain();const kit=p.kit(),t0=performance.now();kit.need.forEach(kit.pic);while(kit.waiting&&performance.now()-t0<20000)await new Promise(r=>setTimeout(r,60));
  if(kit.need.some(n=>!kit.pic(n)))throw new Error('pictures');await Promise.all(Object.values(kit.F).map(f=>document.fonts.load('700 40px '+f)));packAgain()})().catch(e=>{p.art=null;p.wait=performance.now()+5000;throw e}));
// Asked for on every picture drawn, so after a failure (no internet) it takes a break before trying again.
const askArt=p=>{if(!p.art&&!(performance.now()<p.wait))packArt(p).catch(()=>{})};
// The pictures of the lazy transitions in this video, fetched ahead of the playhead so the first play already shows them.
const lazyUsed=()=>clips.filter(c=>c.trans&&packOf(c.trans.type)?.lazy).map(c=>[packOf(c.trans.type),c.trans.type.split(':')[1]]);
const warm=()=>{for(const [p,id] of lazyUsed()){if(!p.art)askArt(p);else if(p.kit())p.kit().need(id,Math.max(canvas.width,canvas.height)<=520).forEach(p.kit().pic)}};
const transInfo=id=>transById.get(id)?.info||null;
const coldTrans=id=>!!packOf(id)?.lazy&&packOf(id).kit().cold(id.split(':')[1],true);
function runTrans(g,id,A,B,k,w,h,feel,tr){const t=transById.get(id),p=packOf(id);if(p)askArt(p);if(k<=0||k>=1){g.drawImage(k<=0?A:B,0,0,w,h);return}g.save();g.fillStyle='#000';g.fillRect(0,0,w,h);(t||TRANS[0])[2](g,A,B,(FEEL[feel]||(p?FEEL.steady:FEEL.smooth))(clamp(k,0,1)),w,h,tr);g.restore()}
// Every cut between two main clips that touch: {i, A, B, cut}. i is B's place in clips.
function cuts(){const st=startsOf(),o=clips.map((c,i)=>({c,i,a:st[i],b:st[i]+lengthOf(c)})).sort((x,y)=>x.a-y.a),out=[];for(let k=1;k<o.length;k++)if(Math.abs(o[k].a-o[k-1].b)<.06)out.push({i:o[k].i,A:o[k-1].c,aStart:o[k-1].a,B:o[k].c,cut:o[k].a});return out}
const startsOf=()=>baseStarts();
const half=x=>Math.min((x.B.trans?.dur||0)/2,lengthOf(x.A)*.48,lengthOf(x.B)*.48);
const live=()=>clips.some(c=>c.trans)?cuts().filter(x=>x.B.trans&&half(x)>.02):[];
const transAt=T=>live().find(x=>Math.abs(T-x.cut)<half(x))||null;
// The file time each side shows at T.
const sideTime=(x,c,T)=>{const s=c===x.A?x.aStart:x.cut;return clamp(srcOf(c,T-s),0,Math.max(0,(asset(c)?.duration||1e9)-.03))};
// In the preview the side that isn't under the playhead needs a player of its own: its own video if it's another file,
// else one of two spare silent ones. Phones limit how many can be open, so if one can't start, the last picture stays.
const spares=[{},{}];
function spare(c,want){const a=asset(c);if(!a?.url)return null;let s=spares.find(s=>s.id===c.id)||(want?spares.reduce((x,y)=>(x.used||0)<=(y.used||0)?x:y):null);if(!s)return null;s.used=performance.now();
  if(s.id!==c.id||s.url!==a.url){s.id=c.id;if(s.url!==a.url){if(!s.v){s.v=document.createElement('video');s.v.muted=true;s.v.playsInline=true;s.v.preload='auto'}s.v.src=a.url;s.url=a.url}s.seeking=false}return s}
function follow(s,src,rate,run){const v=s.v;if(!v||v.readyState<1)return;v.muted=true;if(rate>0)setRate(v,rate);if(!s.seeking&&Math.abs(v.currentTime-src)>(run?.18:.02)){s.seeking=true;const done=()=>{s.seeking=false};v.addEventListener('seeked',done,{once:true});setTimeout(done,1200);v.currentTime=src}
  if(run&&rate>0&&v.paused)v.play().catch(()=>{});if((!run||!rate)&&!v.paused)v.pause()}
const setRate=(v,r)=>{r=clamp(Math.round(r*20)/20,.1,16);if(v.playbackRate!==r)try{v.playbackRate=r}catch{}};
const ready=v=>v&&(v._frame||(v.readyState>=2&&!v.seeking));
const bufs=[newCanvas(2,2),newCanvas(2,2)],bufFor=[null,null],slots=new Map();
function sidePlayer(x,c,p,T){if(typeof veRendering!=='undefined'&&veRendering){const v=p.c===c?asset(c).video:slots.get(x.B.id+'>'+c.id);return v?._frame?v:null}
  const a=asset(c),src=sideTime(x,c,T);if(p.c===c){if(ready(a.video)&&(Math.abs(a.video.currentTime-src)<.25||c.still))return a.video;const s=spares.find(s=>s.id===c.id);return s&&ready(s.v)?s.v:null}
  if(asset(p.c)!==a)return ready(a.video)&&Math.abs(a.video.currentTime-src)<.4?a.video:null;const s=spare(c,true);return s&&ready(s.v)&&Math.abs(s.v.currentTime-src)<.4?s.v:null}
function drawMain(p,w,h){const T=playhead,x=transAt(T);if(!exporting)warm();applyKf(p.c,T,exporting||x);
  if(!x){paintClip(ctx,p.c,asset(p.c).video,p.start,T,w,h);return true}
  const pair=[x.A,x.B];pair.forEach((c,i)=>{const v=sidePlayer(x,c,p,T);if(!v)return;const B=fit(bufs[i],w,h),g=B.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.fillStyle='#111118';g.fillRect(0,0,w,h);
    const s=i?x.cut:x.aStart,t=clamp(T,s,s+lengthOf(c)-.001),keep=c===p.c?null:valuesOf(c);if(keep&&c.kf?.length)Object.assign(c,kfAt(c,kfTime(c,t)));paintClip(g,c,v,s,t,w,h);if(keep&&c.kf?.length)Object.assign(c,keep);bufFor[i]=c.id});
  if(bufFor[0]!==x.A.id||bufFor[1]!==x.B.id){const v=asset(p.c).video;paintClip(ctx,p.c,v,p.start,T,w,h);return true}
  for(const b of bufs)fit(b,w,h);const d=half(x);runTrans(ctx,x.B.trans.type,bufs[0],bufs[1],(T-x.cut+d)/(d*2),w,h,x.B.trans.feel,x.B.trans);return true}
// Whether the picture under the playhead can be drawn while its own player is still finding its place.
const covered=p=>{const x=transAt(playhead);return !!x&&!!sidePlayer(x,p.c,p,playhead)};
function drawLayer(t,v,w,h){const W=canvas.width,H=canvas.height;paint(ctx,t,v,W*t.x/100-w/2,H*t.y/100-h/2,w,h,clamp(t.opacity??1,0,1),t.filter,playhead)}

// Sound level of a main clip at T: its volume (with keyframes) and the cross-fade at each end.
function fadeAt(c,T,list=live()){let g=1;for(const x of list){if(x.B.trans.sound===false)continue;const d=half(x),k=clamp((T-x.cut+d)/(d*2),0,1);if(x.B===c)g*=Math.sin(k*Math.PI/2);else if(x.A===c)g*=Math.cos(k*Math.PI/2)}return g}
syncPrimary=function(){const T=playhead,p=at(T),x=p&&transAt(T),used=new Set();
  if(p){const a=asset(p.c),l=T-p.start,vol=(p.c.muted?0:p.c.volume??1)*fadeAt(p.c,T);used.add(a);activeId=p.c.id;
    if(p.c.still){if(a.gain)a.gain.gain.value=0;if(!a.video.paused)a.video.pause();if(Math.abs(a.video.currentTime-p.source)>.03&&!a.video.seeking)a.video.currentTime=p.source}
    else{const r=rateOf(p.c,l);syncMedia(a.video,p.source,clamp(Math.round(r*20)/20||.1,.1,16),vol,a)}
    if(x){const c=p.c===x.A?x.B:x.A,b=asset(c),src=sideTime(x,c,T),r=rateOf(c,T-(c===x.A?x.aStart:x.cut));
      if(b!==a){used.add(b);if(c.still||!r)follow({v:b.video},src,0,false);else syncMedia(b.video,src,clamp(Math.round(r*20)/20,.1,16),x.B.trans.sound===false?0:(c.muted?0:c.volume??1)*fadeAt(c,T),b)}
      else{const s=spare(c,true);if(s)follow(s,src,r,playing)}
      const s=spares.find(s=>s.id===p.c.id);if(s&&p.c===x.B)follow(s,sideTime(x,p.c,T),r,playing)}
    // Get the next transition's players ready a moment early.
    if(playing)for(const n of live()){const d=half(n),wait=n.cut-d-T;if(wait>0&&wait<1.4&&asset(n.A)!==asset(n.B)){const b=asset(n.B);if(b!==a){used.add(b);if(b.gain)b.gain.gain.value=0;const src=sideTime(n,n.B,n.cut-d);if(!b.video.paused)b.video.pause();if(Math.abs(b.video.currentTime-src)>.05&&!b.video.seeking)b.video.currentTime=src}}
      else if(asset(n.A)===asset(n.B)){if(wait>0&&wait<1.4){const s=spare(n.B,true);if(s)follow(s,sideTime(n,n.B,n.cut-d),1,false)}if(T>n.cut-d-1&&T<n.cut){const s=spare(n.A,true);if(s)follow(s,sideTime(n,n.A,n.cut),1,false)}}}}
  for(const a of assets)if(!used.has(a))a.video.pause()};
{const base=pause;pause=function(){for(const s of spares)s.v?.pause();return base.apply(this,arguments)}}
// Standing still inside a transition: find both sides' exact pictures.
{const base=seekTimeline;seekTimeline=async function(t){const r=await base.apply(this,arguments);const p=at(playhead),x=p&&transAt(playhead);if(x&&!exporting){const c=p.c===x.A?x.B:x.A,src=sideTime(x,c,playhead);try{if(asset(c)!==asset(p.c))await seekMedia(asset(c).video,src);else{const s=spare(c,true);if(s){if(s.v.readyState<1)await new Promise(ok=>{s.v.addEventListener('loadedmetadata',ok,{once:true});setTimeout(ok,4000)});await seekMedia(s.v,src)}}}catch{}draw()}return r}}

// Keyframes on layers, text, stickers and graphics are put in place before anything is drawn.
{const base=draw;draw=function(){const T=playhead;for(const t of extraTracks)if(t.kf?.length&&T>=t.offset&&T<t.offset+lengthOf(t))applyKf(t,T,exporting);for(const t of graphicTracks)if(t.kf?.length&&T>=t.offset&&T<t.offset+t.length)applyKf(t,T,exporting);return base.apply(this,arguments)}}

// ---------- Splitting, copying and turning clips into layers keep all of this ----------
function splitParts(c,l){const len=lengthOf(c);if(c.still){const kf=c.kf;return [{hold:l,...(kf&&{kf:kf.filter(k=>k.t<=l+.01)})},{hold:len-l,...(kf&&{kf:kf.filter(k=>k.t>l-.01).map(k=>({...k,t:k.t-l}))})}]}
  const [a,b]=span(c),s=srcOf(c,l),x=(s-a)/(b-a),main='in' in c,A=main?{out:s}:{end:s},B=main?{in:s}:{start:s};if(c.ramp){A.ramp=rampPart(c.ramp,0,x);A.speed=avgSpeed(A.ramp);B.ramp=rampPart(c.ramp,x,1);B.speed=avgSpeed(B.ramp)}
  return [A,B]}
const carry=t=>{const o={};for(const k of FIELDS)if(k in t)o[k]=t[k];return o};
// A new strip starting where another one ended never brings that one's way in along.
{const base=duplicateClip;duplicateClip=async function(){const had=new Set(clips.map(c=>c.id)),r=await base.apply(this,arguments);let n=0;for(const c of clips)if(!had.has(c.id)&&c.trans){delete c.trans;n++}if(n)render();return r}}
splitClip=async function(){if(exporting)return;const k=pickedStrip,m=k&&k.kind!=='main'&&stripModel(k.kind,k.id);if(m&&playhead>m.offset&&playhead<m.offset+m.length)return splitStripAt(k.kind,k.id,playhead);const p=at(playhead);if(!p){toast('Move the playhead inside a clip before splitting.');return}return splitStripAt('main',p.c.id,playhead)};

// ---------- Playing backwards ----------
// Browsers can't play a video backwards, so the trimmed part is turned round once into a new file (on this device),
// and the clip uses that. revOf remembers where it came from, so switching back is instant.
let stopRev=false;
async function reverseFile(file,from,to,say){stopRev=false;if(!window.VideoEncoder||!window.VideoDecoder)throw Error('This browser can’t turn videos round. Try Chrome, Edge or an up-to-date Safari.');
  if(!window.Mediabunny)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='mediabunny.js';s.onload=ok;s.onerror=()=>no(Error('Couldn’t load the video tools. Check your internet.'));document.head.append(s)});
  const M=Mediabunny,input=new M.Input({source:new M.BlobSource(file),formats:M.ALL_FORMATS});try{const vt=await input.getPrimaryVideoTrack(),au=await input.getPrimaryAudioTrack();if(!vt||!(await vt.canDecode()))throw Error('This device can’t read that video to turn it round.');
    const vw=vt.displayWidth,vh=vt.displayHeight,k=Math.min(1,1920/Math.max(vw,vh)),w=Math.round(vw*k/2)*2,h=Math.round(vh*k/2)*2,C=newCanvas(w,h),g=C.getContext('2d'),bitrate=Math.min(16e6,Math.max(4e6,w*h*6));
    const codec=await M.getFirstEncodableVideoCodec(['avc','vp9','vp8'],{width:w,height:h,bitrate});if(!codec)throw Error('This device can’t make the turned-round video.');
    let sound=null,ac=null;if(au&&await au.canDecode()){ac=await M.getFirstEncodableAudioCodec(codec==='avc'?['aac','opus']:['opus'],{numberOfChannels:2,sampleRate:48000,bitrate:160000});if(ac)sound=await turnedSound(M,au,from,to)}
    const target=new M.BufferTarget(),out=new M.Output({format:codec==='avc'?new M.Mp4OutputFormat({fastStart:'in-memory'}):new M.WebMOutputFormat(),target}),vs=new M.CanvasSource(C,{codec,bitrate,keyFrameInterval:1}),as=sound&&new M.AudioBufferSource({codec:ac,bitrate:160000});
    out.addVideoTrack(vs,{frameRate:30});if(as)out.addAudioTrack(as);await out.start();
    const FPS=30,total=Math.max(1,Math.round((to-from)*FPS)),sink=new M.VideoSampleSink(vt),CH=Math.max(4,Math.min(20,Math.floor(9e7/(w*h*4)*4))),hold=Array.from({length:CH},()=>newCanvas(w,h));let done=0,fed=0;
    const feed=async upto=>{if(!as)return;while(fed<sound.length/48000&&fed<upto){const n=Math.min(48000,sound.length-fed*48000),b=new AudioBuffer({length:n,numberOfChannels:2,sampleRate:48000});for(let c=0;c<2;c++)b.copyToChannel(sound.getChannelData(c).subarray(fed*48000,fed*48000+n),c);await as.add(b);fed++}};
    // Work from the end in short runs: read a run forwards, then write it backwards.
    while(done<total){if(stopRev){await out.cancel();throw Error('stopped')}const n=Math.min(CH,total-done),times=[];for(let i=n-1;i>=0;i--)times.push(clamp(to-(done+i+1)/FPS,0,to));let i=0;for await(const s of sink.samplesAtTimestamps(times)){if(s){hold[i].getContext('2d').clearRect(0,0,w,h);s.draw(hold[i].getContext('2d'),0,0,w,h);s.close()}i++}
      for(let j=n-1;j>=0;j--){g.drawImage(hold[j],0,0);await vs.add(done/FPS,1/FPS);done++}await feed(done/FPS+1);say(done/total)}
    await feed(1e9);await out.finalize();const mp4=codec==='avc';return new File([target.buffer],'Reversed '+String(file.name||'video').replace(/\.\w+$/,'')+(mp4?'.mp4':'.webm'),{type:mp4?'video/mp4':'video/webm'})}
  finally{try{input.dispose()}catch{}}}
async function turnedSound(M,track,from,to){const rate=track.sampleRate,len=Math.ceil((to-from)*rate),n=Math.min(2,track.numberOfChannels),data=Array.from({length:2},()=>new Float32Array(len));for await(const {buffer,timestamp} of new M.AudioBufferSink(track).buffers(from,to)){const at=Math.round((timestamp-from)*rate);for(let c=0;c<2;c++){const s=buffer.getChannelData(Math.min(c,n-1));for(let i=0;i<s.length;i++){const k=at+i;if(k>=0&&k<len)data[c][len-1-k]=s[i]}}}
  const off=new OfflineAudioContext(2,Math.max(1,Math.ceil((to-from)*48000)),48000),b=off.createBuffer(2,len,rate);data.forEach((d,c)=>b.copyToChannel(d,c));const s=off.createBufferSource();s.buffer=b;s.connect(off.destination);s.start();return off.startRendering()}
const flipKf=(kf,sum)=>kf?.map(k=>({...k,t:sum-k.t})).sort((a,b)=>a.t-b.t),flipRamp=r=>r?.map(p=>({x:1-p.x,v:p.v})).reverse();
async function reverse(it,say){const main='assetId' in it,[a,b]=span(it),R=it.revOf;
  if(R&&(!main||assets.some(x=>x.id===R.assetId))&&R.file!==null){// back to the original
    const A=R.out-b,B=R.out-a;const ch={...(it.kf&&{kf:flipKf(it.kf,R.out)}),...(it.ramp&&{ramp:flipRamp(it.ramp)})};
    if(main)Object.assign(it,ch,{assetId:R.assetId,in:Math.max(0,A),out:B});else{await swapFile(it,R.file);Object.assign(it,ch,{start:Math.max(0,A),end:B})}delete it.revOf;return 'back'}
  const file=main?asset(it).file:it.file,nf=await reverseFile(file,a,b,say),ch={...(it.kf&&{kf:flipKf(it.kf,b)}),...(it.ramp&&{ramp:flipRamp(it.ramp)})};
  if(main){const was={assetId:it.assetId,out:b};const na=await loadAsset(nf);na.clean=false;Object.assign(it,ch,{assetId:na.id,in:0,out:Math.min(na.duration,b-a),revOf:was});it.speed=it.ramp?avgSpeed(it.ramp):it.speed}
  else{const old=it.file;await swapFile(it,nf);Object.assign(it,ch,{start:0,end:Math.min(it.media.duration||b-a,b-a)});Object.defineProperty(it,'revOf',{value:{file:old,out:b},enumerable:true,configurable:true,writable:true})}
  return 'turned'}
async function swapFile(t,file){const v=document.createElement('video');v.preload='auto';v.playsInline=true;const url=URL.createObjectURL(file);v.src=url;await new Promise((ok,no)=>{const to=setTimeout(()=>no(Error('That video took too long to open.')),15000);v.onloadedmetadata=()=>{clearTimeout(to);ok()};v.onerror=()=>{clearTimeout(to);no(Error('That video couldn’t be opened.'))}});
  t.media?.pause();try{t.node?.disconnect();t.gain?.disconnect()}catch{}Object.assign(t,{media:v,file,url,node:null,gain:null});await ensureAudio();try{veFxSync()}catch{}}

// Before saving: the cut-out tool must be loaded, or people would be saved with their background.
{const base=exportVideo;exportVideo=async function(...a){if([...clips,...extraTracks].some(c=>c.cut?.on)&&!seg){toast('Getting the cut-out tool ready…');try{await loadCut()}catch{toast('Couldn’t load the cut-out tool, so the video wasn’t saved. Check your internet and try again.');return}}
  for(const c of clips)if(c.bg?.type==='image'&&!picture(c.bg.src))await new Promise(ok=>{const i=pics.get(c.bg.src);if(!i||i.complete)return ok();i.addEventListener('load',ok,{once:true});i.addEventListener('error',ok,{once:true});setTimeout(ok,5000)});
  // Graphic transitions need their drawings, pictures and fonts, or they'd be missing in the saved video.
  const packs=usedPacks();if(packs.length)try{await Promise.all(packs.map(packArt));for(const small of [false,true])for(const [p,id] of lazyUsed())if((await p.kit().ready(id,small)).includes(false))throw new Error('pictures')}catch{toast('The transitions couldn’t load, so the video wasn’t saved. Check your internet and try again.');return}
  steady.clear();return base.apply(this,a)}}

const api={clamp,speedAt,avgSpeed,rampPart,lengthOf,srcOf,localOf,rateOf,span,EASES,ease,KEYS,kindOf,canKey,kfAt,kfTime,kfPlace,putKf,valuesOf,forget,startOfItem,lengthOfItem,FIELDS,carry,splitParts,TRANS,runTrans,PACKS,packOf,loadPack,packArt,transById,transInfo,coldTrans,cuts,live,half,transAt,sideTime,fadeAt,slots,MASKS,FEEL,loadCut,cutReady:()=>!!seg,cutError:()=>segErr,glOk:glInit,reverse,stopReverse:()=>{stopRev=true},drawMain,drawLayer,covered,paint,newCanvas,fit,onChange:null,onKf:null,onArt:null};
return api})();

// Frame-by-frame export. The older export records the screen while the video plays, so a clip the
// device can't decode in real time freezes in the finished file, and hiding the page stops it. This
// one reads each file's frames itself, draws them one at a time at their exact moment and mixes the
// sound separately, so picture and sound can't drift, however heavy the source. exportVideo falls
// back to the older one when this returns false (no WebCodecs, or a file it can't decode or encode).
(()=>{
const FPS=30,RATE=48000;

function loadLibrary(){return window.Mediabunny?Promise.resolve():new Promise((res,rej)=>{let s=document.createElement('script');s.src='mediabunny.js';s.onload=res;s.onerror=rej;document.head.append(s)})}

// One opened file per source, so a clip cut into pieces reads the same Input.
function opener(){
  let open=new Map();
  let get=file=>{if(!open.has(file))open.set(file,(async()=>{let input=new Mediabunny.Input({source:new Mediabunny.BlobSource(file),formats:Mediabunny.ALL_FORMATS});return {input,video:await input.getPrimaryVideoTrack(),audio:await input.getPrimaryAudioTrack()}})());return open.get(file)};
  get.closeAll=async()=>{for(let p of open.values()){try{(await p).input.dispose()}catch{}}};
  return get;
}

// A run is a stretch of output frames showing one source without a jump in its time.
function planRuns(frames){
  let runs=[],main=null,side=null,layers=new Map(),joins=VePro.live();VePro.slots.clear();
  for(let i=0;i<frames;i++){
    let t=i/FPS,p=at(t);
    if(!p)main=null;
    else{if(main?.key!==p.i){main={key:p.i,v:asset(p.c).video,file:asset(p.c).file,from:i,times:[]};runs.push(main)}main.times.push(p.source)}
    // The other half of a transition is read as its own run, into a stand-in player the engine draws from.
    let x=p&&joins.find(j=>Math.abs(t-j.cut)<VePro.half(j)),o=x&&(p.c===x.A?x.B:x.A);
    if(!o)side=null;
    else{if(side?.key!==x.B.id+'>'+o.id){let v=asset(o).video,s={videoWidth:v.videoWidth,videoHeight:v.videoHeight,readyState:4,_frame:null};VePro.slots.set(x.B.id+'>'+o.id,s);side={key:x.B.id+'>'+o.id,v:s,file:asset(o).file,from:i,times:[]};runs.push(side)}side.times.push(VePro.sideTime(x,o,t))}
    for(let tr of extraTracks){
      if(tr.type!=='video'||tr.hidden||!tr.media||!tr.file)continue;
      let local=(t-tr.offset)*tr.speed,on=local>=0&&local<tr.end-tr.start,run=layers.get(tr);
      if(!on){layers.delete(tr);continue}
      if(!run){run={key:tr.id,v:tr.media,file:tr.file,from:i,times:[]};layers.set(tr,run);runs.push(run)}
      run.times.push(tr.ramp?VePro.srcOf(tr,t-tr.offset):tr.start+local);
    }
  }
  return runs;
}

// Changes speed without changing pitch: overlapping windows read at one pace and written at another. Each window is
// nudged (up to 11 ms) to where it lines up best with the sound already written, so voices don't get hollow or warbly.
// chs: one array per channel, nudged together. where (optional): finished sample → source sample, for speed curves.
function stretch(chs,speed,where){
  let size=2048,hop=size/2,len=chs[0].length,n=Math.floor(len/speed),outs=chs.map(()=>new Float32Array(n+size)),sum=new Float32Array(n+size),win=new Float32Array(size),lead=chs[0],last=-1;
  for(let k=0;k<size;k++)win[k]=.5-.5*Math.cos(2*Math.PI*k/size);
  for(let b=0;b<n;b+=hop){
    let a=Math.round(where?where(b):b*speed);if(a>=len)break;
    if(last>=0&&last+hop+hop<len){let best=-Infinity,at=a,go=last+hop;
      for(let d=-528;d<=528;d+=12){let s=a+d;if(s<0||s+hop>=len)continue;let c=0,e=1e-9;for(let k=0;k<hop;k+=6){let v=lead[s+k];c+=v*lead[go+k];e+=v*v}c/=Math.sqrt(e);if(c>best){best=c;at=s}}
      let mid=at;for(let d=-10;d<=10;d+=2){let s=mid+d;if(s<0||s+hop>=len)continue;let c=0,e=1e-9;for(let k=0;k<hop;k+=3){let v=lead[s+k];c+=v*lead[go+k];e+=v*v}c/=Math.sqrt(e);if(c>best){best=c;at=s}}
      a=at}
    for(let c=0;c<chs.length;c++){let ch=chs[c],o=outs[c];for(let k=0;k<size&&a+k<len;k++)o[b+k]+=ch[a+k]*win[k]}
    for(let k=0;k<size;k++)sum[b+k]+=win[k];last=a}
  return outs.map(o=>{for(let k=0;k<n;k++)if(sum[k]>.01)o[k]/=sum[k];return o.subarray(0,n)});
}

// shape (optional): T => volume multiplier at timeline time T (fades and auto-ducking, veTrackGain), written as a volume curve.
// dest (optional): where it goes, e.g. a sound-style chain (video-fx.js); otherwise the limiter.
async function addSound(off,opened,file,from,to,speed,gain,when,shape,dest,where){
  let track=(await opened(file)).audio;
  if(!track||gain<=0||to<=from)return false;
  if(!(await track.canDecode()))throw Error('Audio can’t be decoded here.');
  let rate=track.sampleRate,count=Math.min(2,track.numberOfChannels),len=Math.ceil((to-from)*rate),data=Array.from({length:count},()=>new Float32Array(len));
  for await(let {buffer,timestamp} of new Mediabunny.AudioBufferSink(track).buffers(from,to)){
    let at0=Math.round((timestamp-from)*rate),skip=Math.max(0,-at0),n=Math.min(buffer.length-skip,len-Math.max(0,at0));
    if(n<=0)continue;
    for(let c=0;c<count;c++)data[c].set(buffer.getChannelData(Math.min(c,buffer.numberOfChannels-1)).subarray(skip,skip+n),Math.max(0,at0));
  }
  if(speed!==1||where)data=stretch(data,speed,where&&(b=>where(b/rate)*rate));
  if(!data[0].length)return false;
  let buf=off.createBuffer(count,data[0].length,rate);data.forEach((ch,c)=>buf.copyToChannel(ch,c));
  let src=off.createBufferSource(),amp=off.createGain();src.buffer=buf;amp.gain.value=gain;src.connect(amp);amp.connect(dest||off._out||off.destination);src.start(when);
  if(shape){const dur=buf.duration,n=Math.max(2,Math.ceil(dur*200)),curve=new Float32Array(n);for(let i=0;i<n;i++)curve[i]=gain*shape(when+i*dur/(n-1));amp.gain.setValueCurveAtTime(curve,when,dur)}
  return true;
}

async function mixSound(opened,seconds){
  let off=new OfflineAudioContext(2,Math.ceil(seconds*RATE),RATE),any=false;off._out=veLimiter(off,off.destination);
  // Sound styles as in the preview: main clips → their style → whole-video style ← each track's style; then the limiter.
  await window.veFxReady?.();const fx=(id,to)=>{const g=off.createGain();if(window.veFxChain)veFxChain(off,id,g,[to]);else g.connect(to);return g};
  const master=fx(window.veAudioFx?.master||'none',off._out),main=fx(window.veAudioFx?.main||'none',master);
  // Each main clip at its own place on the timeline (startOf), so gaps between clips stay silent, as in the preview.
  let joins=VePro.live();
  for(let [i,c] of clips.entries()){
    if(c.still||c.muted)continue;
    let start=startOf(i),from=c.in,to=c.out,when=start,a=asset(c),fades=joins.filter(j=>(j.A===c||j.B===c)&&j.B.trans.sound!==false),vol=c.kf?.some(k=>'volume' in k),where=c.ramp?(l=>VePro.srcOf(c,l)-c.in):null;
    // At a cross-fade the sound carries on a little past the cut, like the picture does.
    if(!c.ramp)for(let j of fades){let d=VePro.half(j)*c.speed;if(j.A===c)to=Math.min(a.duration||to,to+d);else{let f=Math.max(0,from-d);when-=(from-f)/c.speed;from=f}}
    let shape=fades.length||vol?T=>(vol?VePro.kfAt(c,VePro.kfTime(c,Math.max(start,Math.min(start+duration(c),T)))).volume:c.volume??1)*VePro.fadeAt(c,T,joins):null;
    any=await addSound(off,opened,a.cleanFile||a.file,from,to,c.speed,shape?1:c.volume??1,Math.max(0,when),shape,main,where)||any}
  if(extraTracks.some(t=>t.duck&&t.type==='audio'&&!t.muted))await window.veSpeechReady?.();
  for(let t of extraTracks){if(!t.file||t.muted)continue;
    let vol=t.kf?.some(k=>'volume' in k),shaped=vol||t.fadeIn>0||t.fadeOut>0||(t.duck&&t.type==='audio');
    any=await addSound(off,opened,t.file,t.start,t.end,t.speed,vol?1:t.volume,t.offset,shaped?T=>veTrackGain(t,T)*(vol?VePro.kfAt(t,VePro.kfTime(t,T)).volume:1):null,fx(t.fx||'none',master),t.ramp?(l=>VePro.srcOf(t,l)-t.start):null)||any}
  if(musicFile)any=await addSound(off,opened,musicFile,0,Math.min(seconds,music.duration||seconds),1,music.volume,0,null,master)||any;
  return any?off.startRendering():null;
}

// One second of the mix, fed in step with the frames so the two stay side by side in the file.
function secondOf(mix,sec){
  let from=sec*RATE,len=Math.min(RATE,mix.length-from);
  if(len<=0)return null;
  let b=new AudioBuffer({length:len,numberOfChannels:2,sampleRate:RATE});
  for(let c=0;c<2;c++)b.copyToChannel(mix.getChannelData(c).subarray(from,from+len),c);
  return b;
}

async function wakeLock(){try{return await navigator.wakeLock?.request('screen')}catch{return null}}

window.veFastExport=async function(){
  if(!window.VideoEncoder||!window.AudioDecoder||!window.VideoDecoder||!total())return false;
  let opened=null,output=null,lock=null,runs=[],closeFrame=r=>{r.v._frame?.close();r.v._frame=null};
  pause();cancelled=false;exporting=true;exportUI(true);
  let say=s=>$('exportStatus').textContent=s,done=()=>{veRendering=false;exporting=false;exportUI(false);setAspect();$('progress').value=0};
  try{
    say('Getting your video ready…');
    await loadLibrary();
    let [w,h]=exportSize(),bitrate=Math.min(w,h)>=1080?10000000:6000000,seconds=total(),frames=Math.ceil(seconds*FPS);
    let codec=await Mediabunny.getFirstEncodableVideoCodec(['avc'],{width:w,height:h,bitrate});
    // Only H.264 + AAC MP4s work on every social app; without them the real-time recorder tries next.
    if(!codec)throw Error('This device can’t make H.264 video here.');
    let mp4=codec==='avc',kind=mp4?'video/mp4':'video/webm';
    opened=opener();
    runs=planRuns(frames);
    for(let r of runs){let track=(await opened(r.file)).video;if(!track||!(await track.canDecode()))throw Error('A clip can’t be decoded here.');r.sink=new Mediabunny.VideoSampleSink(track)}

    say('Mixing the sound…');
    let mix=await mixSound(opened,seconds),audioCodec=null;
    if(mix){audioCodec=await Mediabunny.getFirstEncodableAudioCodec(['aac'],{numberOfChannels:2,sampleRate:RATE,bitrate:192000});if(!audioCodec)throw Error('This device can’t encode the sound here.')}

    let target=new Mediabunny.BufferTarget();
    // fastStart puts the file's index first, so it can start playing before it has fully downloaded.
    output=new Mediabunny.Output({format:mp4?new Mediabunny.Mp4OutputFormat({fastStart:'in-memory'}):new Mediabunny.WebMOutputFormat(),target});
    canvas.width=w;canvas.height=h;veRendering=true;
    let videoOut=new Mediabunny.CanvasSource(canvas,{codec,bitrate,keyFrameInterval:2}),audioOut=mix&&new Mediabunny.AudioBufferSource({codec:audioCodec,bitrate:192000});
    output.addVideoTrack(videoOut,{frameRate:FPS});
    if(audioOut)output.addAudioTrack(audioOut);
    await output.start();
    lock=await wakeLock();

    for(let i=0;i<frames;i++){
      if(cancelled)throw Error('cancelled');
      if(audioOut&&i%FPS===0){let b=secondOf(mix,i/FPS);if(b)await audioOut.add(b)}
      for(let r of runs){
        if(i===r.from)r.it=r.sink.samplesAtTimestamps(r.times)[Symbol.asyncIterator]();
        if(i<r.from||i>=r.from+r.times.length)continue;
        let {value}=await r.it.next();
        if(value){closeFrame(r);r.v._frame=value}
      }
      playhead=i/FPS;draw();
      // Only after drawing: a run's last picture is needed for this very frame.
      for(let r of runs)if(r.it&&i===r.from+r.times.length-1){await r.it.return();r.it=null;closeFrame(r)}
      await videoOut.add(i/FPS,1/FPS);
      if(i%15===0){$('progress').value=i/frames;say('Making your video… '+Math.floor(i/frames*100)+'%. Keep this page open.')}
    }
    if(audioOut)for(let s=Math.ceil(frames/FPS);;s++){let b=secondOf(mix,s);if(!b)break;await audioOut.add(b)}
    say('Finishing up…');
    await output.finalize();output=null;
    done();
    download(new Blob([target.buffer],{type:kind}),($('projectName').value||'MyTapCut video')+(mp4?'.mp4':'.webm'));
    say('Saved! Your MP4 is ready to post anywhere.');
    window.veSavedClose?.();
    return true;
  }catch(e){
    let stopped=cancelled;
    try{await output?.cancel()}catch{}
    done();
    if(stopped){say('Export cancelled.');return true}
    console.warn('Frame-by-frame export unavailable, using the real-time one:',e);
    return false;
  }finally{
    for(let r of runs){try{await r.it?.return()}catch{}closeFrame(r)}
    try{await opened?.closeAll()}catch{}
    try{await lock?.release()}catch{}
  }
};
})();

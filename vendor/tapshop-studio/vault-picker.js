// Media Vault picker shared by the design and video studios (only inside MyTapCut).
// Lists the signed-in creator's Vault files and hands the chosen one to the page's
// importVaultItem(item). The dashboard's "Use in Studio" arrives as tapshop:vault-import.
(function(){
  const inTapShop=window.parent!==window;
  const KIND_ICON={video:'▶',image:'🖼',audio:'♫',document:'📄',project:'✳',other:'📦'};
  const css=`.vp{width:min(560px,94vw);max-height:min(86vh,86dvh);overflow:auto;overscroll-behavior:contain;border:1px solid #8a7aa855;border-radius:16px;padding:18px;background:#fff;color:#221d2c;box-shadow:0 20px 60px #0006}
.vp.vp-dark{background:#1d1a26;color:#eee9f7}.vp::backdrop{background:#0008}.vp h2{margin:0 0 4px;font-size:18px}.vp p{margin:0 0 12px;font-size:12px;opacity:.75}
.vp-x{float:right;position:sticky;top:0;width:36px;height:36px;border-radius:50%;border:1px solid #8a7aa855;background:inherit;color:inherit;font-size:20px;cursor:pointer}
.vp-list{display:grid;gap:8px}.vp-item[hidden]{display:none}.vp-item{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:8px;border:1px solid #8a7aa855;border-radius:12px;background:transparent;color:inherit;cursor:pointer;font:inherit}
.vp-item:hover,.vp-item:focus-visible{border-color:#a07ae0;background:#a07ae01a}.vp-thumb{flex:0 0 64px;height:40px;border-radius:8px;background:#8a7aa833;display:flex;align-items:center;justify-content:center;overflow:hidden;font-size:18px}
.vp-thumb{position:relative}.vp-thumb img{width:100%;height:100%;object-fit:cover}.vp-thumb.vp-frame::after{content:'▶';position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:20px;height:20px;border-radius:50%;background:#0009;color:#fff;font-size:9px;line-height:20px;text-align:center}.vp-name{display:block;font-weight:600;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.vp-meta{font-size:11px;opacity:.65}
.vp.vp-hidden{opacity:0}.vp.vp-hidden::backdrop{background:transparent}.vp-item.vp-drag{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}.vp-ghost{position:fixed;z-index:2147483647;pointer-events:none;transform:translate(-50%,-130%);padding:8px 12px;border-radius:12px;background:#221d2c;color:#fff;font:600 13px system-ui,sans-serif;box-shadow:0 8px 24px #0006;white-space:nowrap;max-width:80vw;overflow:hidden;text-overflow:ellipsis;opacity:.92}.vp-ghost.vp-no{background:#6b6378}
.vp-search{width:100%;box-sizing:border-box;margin:0 0 10px;padding:9px 12px;border:1px solid #8a7aa877;border-radius:10px;background:transparent;color:inherit;font:14px system-ui,sans-serif}.vp-none{padding:16px;text-align:center;font-size:13px;opacity:.75}
.vp-folders{display:flex;gap:6px;overflow-x:auto;margin:0 0 10px;padding-bottom:2px}.vp-folder{white-space:nowrap;padding:6px 11px;border:1px solid #8a7aa855;border-radius:10px;background:transparent;color:inherit;font:600 12px system-ui,sans-serif;cursor:pointer}.vp-folder[aria-pressed=true]{background:var(--ts-pink,#e3125c);border-color:var(--ts-pink,#e3125c);color:#fff}
.vp-empty{padding:24px;text-align:center;border:2px dashed #8a7aa855;border-radius:12px;font-size:13px}.vp-link{margin-top:12px;border:0;background:none;color:var(--ts-pt,#bf0b4b);font:inherit;font-weight:700;text-decoration:underline;cursor:pointer;padding:0}`;
  let style=null;
  function size(n){return n<1048576?Math.max(1,Math.round(n/1024))+' KB':(n/1048576).toFixed(1)+' MB'}
  function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
  function dark(){return document.documentElement.dataset.theme==='dark'||(location.pathname.endsWith('video.html')&&!document.body.classList.contains('light'))}
  async function load(){let r=await fetch('/api/vault',{credentials:'same-origin',cache:'no-store'});if(!r.ok)throw Error('Your Media Vault could not be loaded.');let j=await r.json();return {items:j.items||[],folders:j.folders||[]}}
  async function list(){return (await load()).items}
  async function file(item){let r=await fetch('/api/vault/'+encodeURIComponent(item.id)+'?raw=1',{credentials:'same-origin'});if(!r.ok)throw Error('That file could not be loaded from your Media Vault.');let b=await r.blob();return new File([b],item.name,{type:item.contentType||b.type||'application/octet-stream'})}
  // Video thumbnails: there is no stored picture for a video, so a hidden <video> loads the start
  // of the file, one frame is copied into a small JPEG and the download stops. ?raw=1 keeps it
  // same-origin, which the canvas needs. Frames are remembered so each video is only read once.
  const THUMB_KEY='tapshop-vault-video-thumbs',THUMB_KEEP=100,THUMB_AT=.5,THUMB_SIZE=240,THUMB_WAIT=20000,THUMB_JOBS=2;
  let thumbs=null;
  function savedThumbs(){if(!thumbs){try{thumbs=JSON.parse(localStorage.getItem(THUMB_KEY))||{}}catch{thumbs={}}}return thumbs}
  function keepThumb(id,url){let s=savedThumbs();s[id]=url;let ids=Object.keys(s);for(const k of ids.slice(0,Math.max(0,ids.length-THUMB_KEEP)))delete s[k];try{localStorage.setItem(THUMB_KEY,JSON.stringify(s))}catch{}}
  function showFrame(span,url){let img=new Image();img.alt='';img.src=url;span.replaceChildren(img);span.classList.add('vp-frame')}
  function grabFrame(id){
    let v=document.createElement('video'),finish,wait,kick,seek;
    let done=new Promise(res=>{finish=url=>{clearTimeout(wait);clearTimeout(kick);clearTimeout(seek);v.onloadeddata=v.onseeked=v.onerror=null;v.removeAttribute('src');v.load();res(url)}});
    const draw=()=>{let w=v.videoWidth,h=v.videoHeight,url=null;if(w&&h){try{let k=Math.min(1,THUMB_SIZE/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);c.getContext('2d').drawImage(v,0,0,c.width,c.height);url=c.toDataURL('image/jpeg',.7)}catch{}}finish(url)};
    v.muted=true;v.playsInline=true;v.preload='auto';
    v.onerror=()=>finish(null);
    v.onloadeddata=()=>{let at=Math.min(THUMB_AT,(v.duration||0)/2),s=v.seekable;v.pause();if(at>0&&s.length&&s.end(s.length-1)>=at){v.onseeked=draw;seek=setTimeout(draw,2000);v.currentTime=at}else draw()};
    wait=setTimeout(()=>finish(null),THUMB_WAIT);
    // iPhones only start loading a video once it is asked to play.
    kick=setTimeout(()=>{if(v.readyState<2)v.play()?.catch(()=>{})},1500);
    v.src='/api/vault/'+encodeURIComponent(id)+'?raw=1';v.load();
    return {done,cancel:()=>finish(null)};
  }
  // Only rows on screen load, a couple at a time, and closing the picker stops the rest.
  function videoThumbs(d){
    let queue=[],jobs=new Set(),spans=new Map();
    const pump=()=>{while(jobs.size<THUMB_JOBS&&queue.length){let b=queue.shift(),{id,span}=spans.get(b),job=grabFrame(id);jobs.add(job);job.done.then(url=>{jobs.delete(job);if(url){keepThumb(id,url);showFrame(span,url)}pump()})}};
    let seen=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){seen.unobserve(e.target);queue.push(e.target)}pump()},{root:d,rootMargin:'120px'});
    return {add(b,id){let span=b.querySelector('.vp-thumb'),url=savedThumbs()[id];if(url){showFrame(span,url);return}spans.set(b,{id,span});seen.observe(b)},stop(){seen.disconnect();queue.length=0;for(const j of [...jobs])j.cancel()}};
  }
  async function open({title='From your Media Vault',kinds,accept,onPick,drag}){
    if(!inTapShop)return;
    if(!style){style=document.createElement('style');style.textContent=css;document.head.appendChild(style)}
    let d=document.createElement('dialog');d.className='vp'+(dark()?' vp-dark':'');d.setAttribute('aria-label',title);
    d.innerHTML=`<button type="button" class="vp-x" aria-label="Close">×</button><h2>${esc(title)}</h2><p>Loading your files…</p><input class="vp-search" type="search" placeholder="🔍 Search your files" aria-label="Search files by name" hidden><div class="vp-folders" hidden></div><div class="vp-list"></div>`;
    document.body.appendChild(d);d.showModal();
    const frames=videoThumbs(d),close=()=>{frames.stop();d.close();d.remove()};
    // A swipe on the picker scrolls only the picker. When the list is short (or at its end) the browser
    // passed the swipe on and the editor behind it slid around, so those moves are stopped here.
    let tx=0,ty=0;d.addEventListener('touchstart',e=>{tx=e.touches[0].clientX;ty=e.touches[0].clientY},{passive:true});
    d.addEventListener('touchmove',e=>{if(dragging||e.touches.length>1||window.veZoomed?.())return;let t=e.touches[0],dx=t.clientX-tx,dy=t.clientY-ty;tx=t.clientX;ty=t.clientY;
      if(Math.abs(dx)>Math.abs(dy)){if(!e.target.closest?.('.vp-folders'))e.preventDefault();return}
      if((dy>0&&d.scrollTop<=0)||(dy<0&&d.scrollTop+d.clientHeight>=d.scrollHeight-1))e.preventDefault()},{passive:false});
    d.querySelector('.vp-x').onclick=close;d.addEventListener('cancel',e=>{e.preventDefault();close()});
    d.addEventListener('click',e=>{if(e.target!==d)return;let r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()});
    let items,folders;try{({items,folders}=await load());items=items.filter(i=>(!kinds||kinds.includes(i.kind))&&(!accept||accept(i)))}catch(e){d.querySelector('p').textContent=e.message;return}
    d.querySelector('p').textContent=items.length?(drag?'Tap a file to add it, or drag it onto the timeline.':'Tap a file to add it.'):'';
    let box=d.querySelector('.vp-list');
    if(!items.length)box.innerHTML=`<div class="vp-empty">Nothing here yet. Upload files in your Media Vault, or use “Save to Vault”.</div>`;
    // Folder buttons, only for folders holding something this editor can use.
    let used=folders.filter(f=>items.some(i=>i.folderId===f.id)),bar=d.querySelector('.vp-folders');
    if(used.length){bar.hidden=false;for(const f of [{id:'',name:'All files'},...used]){let c=document.createElement('button');c.type='button';c.className='vp-folder';c.textContent=(f.id?'📁 ':'🗂 ')+f.name;c.setAttribute('aria-pressed',String(!f.id));
      c.onclick=()=>{for(const x of bar.children)x.setAttribute('aria-pressed',String(x===c));inFolder=f.id;refilter()};bar.appendChild(c)}}
    let inFolder='',search=d.querySelector('.vp-search'),none=document.createElement('div');none.className='vp-none';none.hidden=true;none.textContent='No files match.';
    const refilter=()=>{let words=search.value.toLowerCase().split(/\s+/).filter(Boolean),n=0;for(const x of box.querySelectorAll('.vp-item')){x.hidden=(!!inFolder&&x.dataset.folder!==inFolder)||!words.every(w=>x.dataset.name.includes(w));if(!x.hidden)n++}none.hidden=n>0||!items.length};
    if(items.length>5){search.hidden=false;search.oninput=refilter}
    for(const it of items){let b=document.createElement('button');b.dataset.folder=it.folderId||'';b.dataset.name=it.name.toLowerCase();b.type='button';b.className='vp-item';
      b.innerHTML=`<span class="vp-thumb">${it.kind==='image'&&!/svg/.test(it.contentType)?`<img src="/api/vault/${encodeURIComponent(it.id)}" alt="" loading="lazy">`:(KIND_ICON[it.kind]||'📦')}</span><span style="min-width:0"><span class="vp-name">${esc(it.name)}</span><span class="vp-meta">${size(it.size)}</span></span>`;
      b.onclick=()=>{if(b.dataset.dragged){delete b.dataset.dragged;return}close();onPick(it)};if(drag)draggable(b,it,d,close,drag);box.appendChild(b);if(it.kind==='video')frames.add(b,it.id)}
    box.appendChild(none);
    let more=document.createElement('button');more.type='button';more.className='vp-link';more.textContent='Open Media Vault';more.onclick=()=>{close();window.parent.postMessage({type:'tapshop:open-vault',version:1},location.origin)};d.appendChild(more);
  }
  // Drag a file out of the picker: a mouse drags after a small move; a finger holds for a
  // moment first, so swiping still scrolls the list. The picker turns invisible (not closed,
  // which would stop a finger's moves arriving) so the page underneath shows; drag.over(x,y) says what a drop there would do.
  // Registered up front: the browser decides whether a touch may scroll as the touch starts.
  let dragging=false;addEventListener('touchmove',e=>{if(dragging)e.preventDefault()},{passive:false});
  function draggable(b,it,d,close,drag){
    b.classList.add('vp-drag');b.addEventListener('contextmenu',e=>e.preventDefault());
    b.addEventListener('pointerdown',e=>{
      if(e.button!==0)return;
      let sx=e.clientX,sy=e.clientY,x=sx,y=sy,active=false,ghost=null,timer=null,id=e.pointerId,touch=e.pointerType!=='mouse';
      const start=()=>{active=dragging=true;b.dataset.dragged='1';d.classList.add('vp-hidden');ghost=document.createElement('div');ghost.className='vp-ghost';document.body.appendChild(ghost);navigator.vibrate?.(15);move()};
      const move=()=>{if(!ghost)return;ghost.style.left=x+'px';ghost.style.top=y+'px';let o=drag.over(x,y);ghost.classList.toggle('vp-no',!o);ghost.textContent=(KIND_ICON[it.kind]||'📦')+' '+(o?.label||it.name)};
      const onMove=ev=>{if(ev.pointerId!==id)return;x=ev.clientX;y=ev.clientY;if(active){move();return}if(Math.hypot(x-sx,y-sy)>(touch?10:6)){if(touch)stop();else start()}};
      
      const stop=()=>{clearTimeout(timer);removeEventListener('pointermove',onMove);removeEventListener('pointerup',onUp);removeEventListener('pointercancel',onCancel);dragging=false;ghost?.remove();drag.over(-1,-1)};
      const onUp=ev=>{if(ev.pointerId!==id)return;stop();if(!active)return;setTimeout(()=>delete b.dataset.dragged,0);let ok=drag.over(ev.clientX,ev.clientY)&&true;drag.over(-1,-1);close();if(ok)drag.drop(it,ev.clientX,ev.clientY);else drag.miss?.(it)};
      const onCancel=ev=>{if(ev.pointerId!==id)return;stop();if(active){delete b.dataset.dragged;close()}};
      addEventListener('pointermove',onMove);addEventListener('pointerup',onUp);addEventListener('pointercancel',onCancel);
      if(touch)timer=setTimeout(start,350);
    });
  }
  window.VaultPicker={inTapShop,list,file,open};
  // Dashboard → editor messages (version 1): tapshop:vault-import puts a Vault file in this
  // page (on the design page, target {design:'new'|id} says which design), and
  // tapshop:list-designs asks for the saved designs so "Use in Studio" can offer them.
  const page=location.pathname.endsWith('video.html')?'video':location.pathname.endsWith('photo.html')?'photo':'design';
  function designs(){let list=[];try{list=JSON.parse(localStorage.getItem('forma-projects')||'[]')}catch{}
    return (Array.isArray(list)?list:[]).filter(d=>d&&typeof d.id==='string').slice(0,60).map(d=>{let thumb=null;try{if(typeof svgString==='function')thumb='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svgString(d))}catch{}return {id:d.id,name:String(d.name||'Untitled design'),w:+d.w||0,h:+d.h||0,thumb}})}
  window.addEventListener('message',e=>{if(e.source!==window.parent||e.origin!==location.origin)return;let m=e.data;if(!m||m.version!==1)return;
    if(m.type==='tapshop:list-designs'){window.parent.postMessage({type:'tapshop:designs',version:1,items:designs()},location.origin);return}
    if(m.type!=='tapshop:vault-import'||!m.item||typeof m.item.id!=='string'||typeof window.importVaultItem!=='function')return;
    let item={id:m.item.id,name:String(m.item.name||'file'),kind:String(m.item.kind||'other'),contentType:String(m.item.contentType||'')};
    let t=m.target&&typeof m.target.design==='string'?{design:m.target.design}:null;
    if(page==='design'&&t)window.importVaultItem(item,t);else window.importVaultItem(item)});
  // After every script on the page has run, so importVaultItem is in place.
  if(inTapShop){const ready=()=>window.parent.postMessage({type:'tapshop:studio-ready',version:1,page},location.origin);if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready);else ready()}
})();

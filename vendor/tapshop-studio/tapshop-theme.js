// MyTapCut look (tapshop-theme.css) for both editors. Marks <html> with .ts and mirrors the editor's
// own dark mode as .ts-dark. Inside the dashboard the editor follows the dashboard's light/dark
// switch (tapshop_theme cookie) and hides its own switch so there is only one.
(()=>{
  const root=document.documentElement,isVideo=!!document.getElementById('clips');
  root.classList.add('ts');
  const isDark=()=>isVideo?!document.body.classList.contains('light'):root.dataset.theme==='dark';
  const mark=()=>root.classList.toggle('ts-dark',isDark());
  function apply(dark){
    if(dark===isDark())return;
    if(isVideo){document.body.classList.toggle('light',!dark);try{syncThemeSwitch()}catch{}}
    else{root.dataset.theme=dark?'dark':'light';try{syncTheme()}catch{}}
    try{localStorage.setItem('forma-theme',dark?'dark':'light')}catch{}
    mark();
  }
  new MutationObserver(mark).observe(root,{attributes:true,attributeFilter:['data-theme']});
  new MutationObserver(mark).observe(document.body,{attributes:true,attributeFilter:['class']});
  mark();
  let embedded=false;try{embedded=window.parent!==window&&window.parent.location.origin===location.origin}catch{}
  const cookieTheme=()=>(/(?:^|;\s*)tapshop_theme=(dark|light)/.exec(document.cookie)||[])[1];
  if(embedded){
    const style=document.createElement('style');style.textContent='html.ts body .theme-toggle{display:none!important}';document.head.appendChild(style);
    // No cookie yet means the dashboard is showing its default, light.
    const follow=()=>apply(cookieTheme()==='dark');
    follow();setInterval(follow,800);
  }
})();
// Design editor tools panel: split buttons like "◆   Shapes" into a round icon with the name under it,
// like the Video Editor's timeline bar. The folded panel shows just the icons. Re-split if a button's
// text is changed later. Names too wide for the button slide back and forth.
(()=>{const tools=document.querySelector('.tools');if(!tools)return;
  const tick=b=>{let box=b.querySelector('.ts-tl'),t=box?.firstElementChild;if(!t||!box.clientWidth)return;let over=t.scrollWidth-box.clientWidth;box.classList.toggle('run',over>1);if(over>1){box.style.setProperty('--over',(-over-6)+'px');box.style.setProperty('--dur',Math.max(3,over/12+2.5)+'s')}};
  const split=b=>{if(b.querySelector('.ts-ti'))return;let m=/^(\S{1,2})[\s ]{2,}(.+)$/.exec(b.textContent.trim())||/^([^\p{L}\p{N}\s]{1,2})[\s ]+(.+)$/u.exec(b.textContent.trim());if(!m||b.children.length)return;
    b.textContent='';let i=document.createElement('span');i.className='ts-ti tb-ic';i.setAttribute('aria-hidden','true');i.textContent=m[1];let l=document.createElement('span');l.className='ts-tl tb-tx';let t=document.createElement('span');t.textContent=m[2].trim();l.append(t);b.append(i,l);b.classList.add('ts-ic','tb-btn');if(!b.title)b.title=m[2].trim();if(!b.getAttribute('aria-label'))b.setAttribute('aria-label',m[2].trim());requestAnimationFrame(()=>tick(b))};
  const all=()=>tools.querySelectorAll(':scope>button').forEach(split);all();
  const ticks=()=>tools.querySelectorAll('button.ts-ic').forEach(tick);
  new MutationObserver(all).observe(tools,{childList:true,subtree:true,characterData:true});
  addEventListener('resize',ticks);if(document.fonts)document.fonts.ready.then(ticks);
  // The panel is hidden until a design opens, so measure the names once it has a size.
  if(window.ResizeObserver)new ResizeObserver(ticks).observe(tools)})();
// Shake each collapse toggle for a second, the first time it shows after the page loads, because
// people miss them. The tools toggle stays hidden until a design opens, so visibility is watched.
(()=>{if(matchMedia('(prefers-reduced-motion:reduce)').matches||!window.IntersectionObserver)return;
  const toggles=['sidebarToggle','toolsToggle'].map(id=>document.getElementById(id)).filter(Boolean);if(!toggles.length)return;
  const watch=()=>{const seen=new IntersectionObserver(list=>list.forEach(e=>{if(!e.isIntersecting)return;seen.unobserve(e.target);e.target.classList.add('ts-shake')}));
    toggles.forEach(b=>{b.addEventListener('animationend',()=>b.classList.remove('ts-shake'));seen.observe(b)})};
  if(document.readyState==='complete')watch();else addEventListener('load',watch,{once:true})})();

/* Tell the video empty-state words how wide the preview frame is, so they fit inside it at any shape. */
(()=>{const c=document.getElementById('canvas'),e=document.getElementById('empty');if(!c||!e||!window.ResizeObserver)return;
  new ResizeObserver(()=>e.style.setProperty('--ew',c.getBoundingClientRect().width+'px')).observe(c)})();

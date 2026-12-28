// Video Editor start screen: pick where the video is going (sets the frame shape), add videos and
// photos (device, camera or Media Vault), optionally pick a short-video template, then open the editor with
// everything on the timeline. Videos go on the main timeline in the order picked; photos follow,
// 3 s each, as picture tracks (the same 'brand:logo' image tracks the brand kit uses).
// Anything that loads media from elsewhere (Vault "Use in Studio", projects) closes the screen.
(()=>{
const PLATFORMS=[
  {id:'tiktok',name:'TikTok',sub:'Tall · 9:16',aspect:'9:16'},
  {id:'shorts',name:'YouTube Shorts',sub:'Tall · 9:16',aspect:'9:16'},
  {id:'reels',name:'Instagram Reels',sub:'Tall · 9:16',aspect:'9:16'},
  {id:'stories',name:'Stories',sub:'Instagram · Facebook · 9:16',aspect:'9:16'},
  {id:'youtube',name:'YouTube video',sub:'Wide · 16:9',aspect:'16:9'},
  {id:'square',name:'Square post',sub:'1:1',aspect:'1:1'},
  {id:'feed',name:'Feed post',sub:'Instagram · Facebook · 4:5',aspect:'4:5'}];
// Text sizes are a fraction of the frame height so a template looks the same in every shape.
// at(D) gives [start, length] in seconds for a video D seconds long.
const W='#ffffff',K='#111111';
const TEMPLATES=[
  {id:'hook',cat:'hooks',name:'Hook',tag:'Grab attention in 2 seconds',dur:8,bg:'linear-gradient(160deg,#2b2b33,#0f0f13)',tracks:[
    {text:'Wait for it… 👀',y:44,h:.075,color:W,box:'#ff3b5c',anim:'pop',at:D=>[0,Math.min(2.5,D)]},
    {text:'Watch till the end',y:82,h:.04,color:W,plate:true,anim:'fade',at:D=>[2.5,Math.max(.5,D-2.5)]}]},
  {id:'review',cat:'reviews',name:'Product review',tag:'Honest take + link in bio',dur:12,bg:'linear-gradient(160deg,#f6ead8,#e4cfb3)',tracks:[
    {text:'HONEST REVIEW',y:12,h:.05,color:K,box:'#ffd84d',anim:'down',at:D=>[0,D]},
    {text:'⭐⭐⭐⭐⭐',y:21,h:.04,color:W,anim:'pop',at:D=>[1,Math.max(.5,D-4)]},
    {text:'Link in bio ↓',y:80,h:.05,color:W,box:K,anim:'bounce',at:D=>[Math.max(0,D-3),Math.min(3,D)]}]},
  {id:'beforeafter',cat:'reviews',name:'Before & After',tag:'Show the glow-up',dur:8,bg:'linear-gradient(90deg,#8d8d96 50%,#e9d7ff 50%)',tracks:[
    {text:'BEFORE',y:10,h:.06,color:W,box:K,anim:'left',at:D=>[0,D/2]},
    {text:'AFTER ✨',y:10,h:.06,color:K,box:W,anim:'pop',at:D=>[D/2,D/2]}]},
  {id:'top3',cat:'howto',name:'Top 3 list',tag:'Quick tips people save',dur:12,bg:'linear-gradient(160deg,#5b21b6,#1e1b4b)',tracks:[
    {text:'3 things you\nneed to know',y:40,h:.055,color:W,box:'#7c3aed',anim:'pop',at:D=>[0,Math.min(2.5,D)]},
    ...[1,2,3].map(n=>({text:n+' · Your tip here',y:82,h:.045,color:W,plate:true,anim:'left',at:D=>{let s=Math.min(2.5,D/4),l=(D-s)/3;return [s+(n-1)*l,l]}}))]},
  {id:'unboxing',cat:'product',name:'Unboxing',tag:'First impressions',dur:12,bg:'linear-gradient(160deg,#c7b299,#8a6f52)',tracks:[
    {text:'UNBOXING 📦',y:12,h:.06,color:W,box:K,anim:'zoomIn',at:D=>[0,Math.min(3,D)]},
    {text:'First impressions…',y:82,h:.04,color:W,plate:true,anim:'fade',at:D=>[Math.min(3,D/3),Math.max(.5,D-6)]},
    {text:'Worth it? 👇',y:45,h:.065,color:K,box:W,anim:'bounce',at:D=>[Math.max(0,D-3),Math.min(3,D)]}]},
  {id:'sale',cat:'promo',name:'Sale / Promo',tag:'Drive clicks fast',dur:8,bg:'linear-gradient(160deg,#ff5f6d,#ffc371)',tracks:[
    {text:'FLASH SALE ⚡',y:18,h:.06,color:K,box:'#ffd84d',anim:'pulse',at:D=>[0,D]},
    {text:'50% OFF',y:45,h:.11,color:W,box:'#ff3b5c',anim:'pop',at:D=>[Math.min(.6,D/4),D-Math.min(.6,D/4)]},
    {text:'Shop now · link in bio',y:82,h:.04,color:W,plate:true,anim:'slide',at:D=>[Math.min(1.5,D/3),D-Math.min(1.5,D/3)]}]},
  // ---- UGC templates ----
  {id:'stopscroll',cat:'hooks',name:'Stop scrolling',tag:'Freeze the thumb',dur:8,bg:'linear-gradient(160deg,#1f1f25,#3a0f1a)',tracks:[
    {text:'STOP SCROLLING ✋',y:44,h:.07,color:W,box:'#ff3b5c',anim:'shake',at:D=>[0,Math.min(2.5,D)]},
    {text:'You need to see this',y:82,h:.04,color:W,plate:true,anim:'fade',at:D=>[Math.min(2.5,D/3),D-Math.min(2.5,D/3)]}]},
  {id:'pov',cat:'hooks',name:'POV',tag:'Relatable opener',dur:8,bg:'linear-gradient(160deg,#a1c4fd,#c2e9fb)',tracks:[
    {text:'POV: you finally found\nthe perfect ___',y:16,h:.045,color:K,box:W,anim:'down',at:D=>[0,D]}]},
  {id:'secret',cat:'hooks',name:'Nobody talks about this',tag:'Curiosity hook',dur:10,bg:'linear-gradient(160deg,#141e30,#243b55)',tracks:[
    {text:'Nobody talks\nabout this 🤫',y:42,h:.065,color:K,box:'#ffd84d',anim:'pop',at:D=>[0,Math.min(3,D)]},
    {text:'Here’s why ↓',y:82,h:.045,color:W,plate:true,anim:'bounce',at:D=>[Math.min(3,D/3),D-Math.min(3,D/3)]}]},
  {id:'triedit',cat:'hooks',name:'I tried it',tag:'So they don’t have to',dur:12,bg:'linear-gradient(160deg,#fbc2eb,#a6c1ee)',tracks:[
    {text:'I tried it so you\ndon’t have to',y:14,h:.05,color:K,box:'#ffd84d',anim:'down',at:D=>[0,Math.max(.5,D-3)]},
    {text:'Verdict 👇',y:45,h:.07,color:W,box:K,anim:'pop',at:D=>[Math.max(0,D-3),Math.min(3,D)]}]},
  {id:'problemfix',cat:'product',name:'Problem → Solution',tag:'Classic UGC ad',dur:15,bg:'linear-gradient(180deg,#5b5b66 50%,#c9f2d9 50%)',tracks:[
    {text:'THE PROBLEM 😩',y:12,h:.055,color:W,box:K,anim:'left',at:D=>[0,D*.4]},
    {text:'THE FIX ✅',y:12,h:.055,color:K,box:'#7cf0a8',anim:'pop',at:D=>[D*.4,Math.max(.5,D*.6-3)]},
    {text:'Get yours · link in bio',y:82,h:.045,color:W,box:'#ff3b5c',anim:'bounce',at:D=>[Math.max(0,D-3),Math.min(3,D)]}]},
  {id:'mademe',cat:'product',name:'Made me buy it',tag:'Viral find',dur:10,bg:'linear-gradient(160deg,#ff9a9e,#fecfef)',tracks:[
    {text:'The internet made\nme buy it 🛒',y:14,h:.05,color:W,box:K,anim:'down',at:D=>[0,Math.max(.5,D-3)]},
    {text:'Worth the hype? 👀',y:80,h:.05,color:K,box:W,anim:'bounce',at:D=>[Math.max(0,D-3),Math.min(3,D)]}]},
  {id:'reasons',cat:'product',name:'3 reasons I love it',tag:'Feature list',dur:12,bg:'linear-gradient(160deg,#fff1eb,#ace0f9)',tracks:[
    {text:'3 reasons I love this',y:12,h:.05,color:K,box:W,anim:'pop',at:D=>[0,D]},
    ...[1,2,3].map(n=>({text:n+' · Reason here',y:82,h:.045,color:W,box:K,anim:'right',at:D=>{let s=Math.min(1.5,D/5),l=(D-s)/3;return [s+(n-1)*l,l]}}))]},
  {id:'demo',cat:'product',name:'How it works',tag:'Product demo in steps',dur:12,bg:'linear-gradient(160deg,#e0eafc,#cfdef3)',tracks:[
    {text:'HOW IT WORKS',y:12,h:.055,color:W,box:'#2563eb',anim:'down',at:D=>[0,D]},
    ...[1,2,3].map(n=>({text:'Step '+n,y:82,h:.05,color:K,box:W,anim:'pop',at:D=>{let s=Math.min(1.5,D/5),l=(D-s)/3;return [s+(n-1)*l,l]}}))]},
  {id:'grwm',cat:'lifestyle',name:'Get ready with me',tag:'GRWM featuring a product',dur:15,bg:'linear-gradient(160deg,#f8cdda,#1d2b64)',tracks:[
    {text:'GRWM ✨',y:12,h:.07,color:W,box:'#e11d74',anim:'pop',at:D=>[0,Math.min(4,D)]},
    {text:'using ___',y:21,h:.04,color:W,plate:true,anim:'fade',at:D=>[.6,Math.max(.5,Math.min(4,D)-.6)]},
    {text:'Products linked in bio',y:82,h:.04,color:W,plate:true,anim:'slide',at:D=>[Math.max(0,D-3),Math.min(3,D)]}]},
  {id:'haul',cat:'product',name:'Haul',tag:'Show what you got',dur:15,bg:'linear-gradient(160deg,#fceabb,#f8b500)',tracks:[
    {text:'MY HAUL 🛍️',y:12,h:.065,color:K,box:W,anim:'down',at:D=>[0,Math.min(3,D)]},
    ...[1,2,3].map(n=>({text:'Item '+n+' · $__',y:82,h:.045,color:W,box:K,anim:'left',at:D=>{let s=Math.min(3,D/5),l=(D-s-2.5)/3;return [s+(n-1)*l,Math.max(.5,l)]}})),
    {text:'Which one’s your fave?',y:45,h:.05,color:K,box:W,anim:'pop',at:D=>[Math.max(0,D-2.5),Math.min(2.5,D)]}]},
  {id:'musthaves',cat:'lifestyle',name:'Must-haves',tag:'Favourites list',dur:12,bg:'linear-gradient(160deg,#fdfbfb,#ebedee)',tracks:[
    {text:'My must-haves 💛',y:12,h:.06,color:K,box:'#ffd84d',anim:'pop',at:D=>[0,Math.max(.5,D-3)]},
    {text:'Save this for later 📌',y:80,h:.045,color:W,box:K,anim:'bounce',at:D=>[Math.max(0,D-3),Math.min(3,D)]}]},
  {id:'versus',cat:'product',name:'Cheap vs Pricey',tag:'Side-by-side test',dur:10,bg:'linear-gradient(90deg,#d9f99d 50%,#e9d5ff 50%)',tracks:[
    {text:'$',x:25,y:12,h:.07,color:K,box:W,anim:'left',at:D=>[0,Math.max(.5,D-3)]},
    {text:'$$$',x:75,y:12,h:.07,color:W,box:K,anim:'right',at:D=>[0,Math.max(.5,D-3)]},
    {text:'Can you tell\nthe difference?',y:45,h:.06,color:K,box:W,anim:'pop',at:D=>[Math.max(0,D-3),Math.min(3,D)]}]},
  {id:'testimonial',cat:'reviews',name:'Testimonial',tag:'A quote that sells',dur:10,bg:'linear-gradient(160deg,#232526,#414345)',tracks:[
    {text:'“I’m obsessed.”',y:42,h:.08,color:W,anim:'fade',at:D=>[0,D]},
    {text:'⭐⭐⭐⭐⭐',y:54,h:.04,color:W,anim:'pop',at:D=>[.8,Math.max(.5,D-.8)]},
    {text:'— Real customer',y:82,h:.04,color:W,plate:true,anim:'slide',at:D=>[1.5,Math.max(.5,D-1.5)]}]},
  {id:'rating',cat:'reviews',name:'My rating',tag:'Score at the end',dur:12,bg:'linear-gradient(160deg,#43cea2,#185a9d)',tracks:[
    {text:'Rating ___ out of 10',y:12,h:.05,color:K,box:W,anim:'down',at:D=>[0,Math.max(.5,D-3)]},
    {text:'9/10 ⭐',y:45,h:.11,color:K,box:'#ffd84d',anim:'elastic',at:D=>[Math.max(0,D-3),Math.min(3,D)]}]},
  {id:'results',cat:'reviews',name:'Day 1 vs Day 30',tag:'Show real results',dur:10,bg:'linear-gradient(90deg,#9ca3af 50%,#fde68a 50%)',tracks:[
    {text:'DAY 1',y:12,h:.065,color:W,box:K,anim:'left',at:D=>[0,D/2]},
    {text:'DAY 30 ✨',y:12,h:.065,color:K,box:W,anim:'pop',at:D=>[D/2,D/2]},
    {text:'Results may vary',y:92,h:.025,color:W,plate:true,anim:'none',at:D=>[D/2,D/2]}]},
  {id:'howto',cat:'howto',name:'How to in 3 steps',tag:'Quick tutorial',dur:15,bg:'linear-gradient(160deg,#0f2027,#2c5364)',tracks:[
    {text:'How to ___\nin 3 steps',y:40,h:.06,color:K,box:'#7cf0a8',anim:'pop',at:D=>[0,Math.min(2.5,D)]},
    ...[1,2,3].map(n=>({text:'Step '+n+' · ___',y:82,h:.045,color:W,plate:true,anim:'left',at:D=>{let s=Math.min(2.5,D/4),l=(D-s)/3;return [s+(n-1)*l,l]}}))]},
  {id:'dayinlife',cat:'lifestyle',name:'Day in my life',tag:'Vlog-style timeline',dur:15,bg:'linear-gradient(160deg,#ffecd2,#fcb69f)',tracks:[
    {text:'A day in my life ☀️',y:12,h:.055,color:K,box:W,anim:'down',at:D=>[0,Math.min(3,D)]},
    ...['7:00 AM','12:30 PM','9:00 PM'].map((tm,n)=>({text:tm,x:24,y:88,h:.04,color:W,box:K,anim:'pop',at:D=>{let s=Math.min(3,D/5),l=(D-s)/3;return [s+n*l,l]}}))]},
  {id:'captions',cat:'lifestyle',name:'Talking head captions',tag:'Caption bar for talking videos',dur:12,bg:'linear-gradient(160deg,#3a3a44,#1a1a20)',tracks:[
    {text:'Your caption here',y:78,h:.045,color:K,box:W,anim:'none',at:D=>[0,Math.max(.5,D-2.5)]},
    {text:'Follow for part 2 👉',y:45,h:.05,color:W,box:K,anim:'bounce',at:D=>[Math.max(0,D-2.5),Math.min(2.5,D)]}]},
  {id:'storytime',cat:'lifestyle',name:'Story time',tag:'Series opener',dur:12,bg:'linear-gradient(160deg,#c79081,#dfa579)',tracks:[
    {text:'Story time 🍵',y:12,h:.06,color:K,box:W,anim:'down',at:D=>[0,Math.max(.5,D-3)]},
    {text:'Part 1',x:80,y:21,h:.035,color:W,box:K,anim:'fade',at:D=>[.5,Math.max(.5,D-3.5)]},
    {text:'Follow for part 2',y:80,h:.045,color:W,box:K,anim:'bounce',at:D=>[Math.max(0,D-3),Math.min(3,D)]}]},
  {id:'meetbrand',cat:'product',name:'Meet the brand',tag:'Intro a brand you love',dur:10,bg:'linear-gradient(160deg,#e0c3fc,#8ec5fc)',tracks:[
    {text:'Meet ___ 👋',y:40,h:.075,color:K,box:W,anim:'pop',at:D=>[0,Math.min(3,D)]},
    {text:'Made for ___',y:82,h:.045,color:W,plate:true,anim:'fade',at:D=>[Math.min(3,D/3),Math.max(.5,D-Math.min(3,D/3)-3)]},
    {text:'Link in bio ↓',y:82,h:.05,color:W,box:K,anim:'bounce',at:D=>[Math.max(0,D-3),Math.min(3,D)]}]},
  {id:'code',cat:'promo',name:'Discount code',tag:'Affiliate or promo code',dur:8,bg:'linear-gradient(160deg,#11998e,#38ef7d)',tracks:[
    {text:'USE MY CODE',y:30,h:.05,color:W,box:K,anim:'down',at:D=>[0,D]},
    {text:'SAVE20',y:45,h:.1,color:K,box:'#ffd84d',anim:'pop',at:D=>[.5,Math.max(.5,D-.5)]},
    {text:'for 20% off · link in bio',y:60,h:.04,color:W,plate:true,anim:'slide',at:D=>[1.2,Math.max(.5,D-1.2)]}]},
  {id:'giveaway',cat:'promo',name:'Giveaway',tag:'Grow your following',dur:10,bg:'linear-gradient(160deg,#f093fb,#f5576c)',tracks:[
    {text:'GIVEAWAY 🎁',y:14,h:.07,color:K,box:'#ffd84d',anim:'tada',at:D=>[0,D]},
    {text:'1 · Follow\n2 · Like\n3 · Tag a friend',y:48,h:.05,color:W,box:K,anim:'pop',at:D=>[1,Math.max(.5,D-1)]},
    {text:'Ends Friday!',y:82,h:.045,color:K,box:W,anim:'pulse',at:D=>[2,Math.max(.5,D-2)]}]},
  {id:'faq',cat:'howto',name:'You asked',tag:'Answer a common question',dur:12,bg:'linear-gradient(160deg,#4568dc,#b06ab3)',tracks:[
    {text:'You asked 🙋',y:42,h:.07,color:K,box:W,anim:'pop',at:D=>[0,Math.min(2.5,D)]},
    {text:'Q: Does it really work?',y:14,h:.045,color:K,box:W,anim:'down',at:D=>[Math.min(2.5,D/3),D-Math.min(2.5,D/3)]},
    {text:'Here’s my honest answer',y:82,h:.04,color:W,plate:true,anim:'fade',at:D=>[Math.min(3.5,D/2),D-Math.min(3.5,D/2)]}]},
  // ---- More UGC templates ----
  {id:'dontbuy',cat:'hooks',name:'Don’t buy until…',tag:'Save them money',dur:10,bg:'linear-gradient(160deg,#200122,#6f0000)',tracks:[
    {text:'Don’t buy ___\nuntil you watch this',y:40,h:.055,color:W,box:'#ff3b5c',anim:'shake',at:D=>[0,Math.min(3,D)]},
    {text:'Here’s what I found 👇',y:82,h:.04,color:W,plate:true,anim:'fade',at:D=>[Math.min(3,D/3),D-Math.min(3,D/3)]}]},
  {id:'mistakes',cat:'hooks',name:'3 mistakes',tag:'Everyone makes these',dur:12,bg:'linear-gradient(160deg,#ee0979,#ff6a00)',tracks:[
    {text:'3 mistakes you’re\nmaking with ___',y:40,h:.055,color:K,box:W,anim:'pop',at:D=>[0,Math.min(2.5,D)]},
    ...[1,2,3].map(n=>({text:'❌ Mistake '+n,y:82,h:.045,color:W,box:K,anim:'left',at:D=>{let s=Math.min(2.5,D/4),l=(D-s)/3;return [s+(n-1)*l,l]}}))]},
  {id:'hottake',cat:'hooks',name:'Hot take',tag:'Spark the comments',dur:8,bg:'linear-gradient(160deg,#f12711,#f5af19)',tracks:[
    {text:'HOT TAKE 🔥',y:16,h:.065,color:W,box:K,anim:'pop',at:D=>[0,D]},
    {text:'Agree or disagree? 👇',y:82,h:.045,color:K,box:W,anim:'bounce',at:D=>[Math.max(0,D-3),Math.min(3,D)]}]},
  {id:'wishknew',cat:'hooks',name:'Wish I knew sooner',tag:'Advice people save',dur:12,bg:'linear-gradient(160deg,#355c7d,#c06c84)',tracks:[
    {text:'Things I wish I knew\nbefore ___',y:16,h:.05,color:K,box:W,anim:'down',at:D=>[0,Math.max(.5,D-3)]},
    {text:'Save this 📌',y:45,h:.065,color:W,box:K,anim:'pop',at:D=>[Math.max(0,D-3),Math.min(3,D)]}]},
  {id:'pricereveal',cat:'product',name:'Guess the price',tag:'Big reveal at the end',dur:10,bg:'linear-gradient(160deg,#bdc3c7,#2c3e50)',tracks:[
    {text:'Guess the price 🤔',y:14,h:.055,color:K,box:W,anim:'down',at:D=>[0,Math.max(.5,D-3)]},
    {text:'Only $__!',y:45,h:.1,color:K,box:'#7cf0a8',anim:'elastic',at:D=>[Math.max(0,D-3),Math.min(3,D)]}]},
  {id:'giftidea',cat:'product',name:'Gift idea',tag:'Perfect present',dur:10,bg:'linear-gradient(160deg,#cb356b,#bd3f32)',tracks:[
    {text:'Gift idea for ___ 🎁',y:14,h:.05,color:K,box:W,anim:'down',at:D=>[0,Math.max(.5,D-3)]},
    {text:'They’ll love it — link in bio',y:80,h:.04,color:W,box:K,anim:'bounce',at:D=>[Math.max(0,D-3),Math.min(3,D)]}]},
  {id:'inmybag',cat:'lifestyle',name:'What’s in my bag',tag:'Everyday carry',dur:15,bg:'linear-gradient(160deg,#d3cce3,#e9e4f0)',tracks:[
    {text:'What’s in my bag 👜',y:12,h:.055,color:W,box:K,anim:'down',at:D=>[0,Math.min(3,D)]},
    ...[1,2,3,4].map(n=>({text:'Item '+n,y:82,h:.045,color:K,box:W,anim:'pop',at:D=>{let s=Math.min(3,D/5),l=(D-s)/4;return [s+(n-1)*l,l]}}))]},
  {id:'worthit',cat:'reviews',name:'Worth it or not?',tag:'Yes or no verdict',dur:12,bg:'linear-gradient(160deg,#134e5e,#71b280)',tracks:[
    {text:'Is ___ worth it?',y:14,h:.055,color:K,box:'#ffd84d',anim:'down',at:D=>[0,Math.max(.5,D-3)]},
    {text:'✅ WORTH IT',y:45,h:.08,color:W,box:'#16a34a',anim:'elastic',at:D=>[Math.max(0,D-3),Math.min(3,D)]}]},
  {id:'proscons',cat:'reviews',name:'Pros & Cons',tag:'Fair and honest',dur:12,bg:'linear-gradient(90deg,#bbf7d0 50%,#fecaca 50%)',tracks:[
    {text:'PROS 👍',x:25,y:12,h:.055,color:W,box:'#16a34a',anim:'left',at:D=>[0,D/2]},
    {text:'CONS 👎',x:75,y:12,h:.055,color:W,box:'#dc2626',anim:'right',at:D=>[D/2,D/2]},
    {text:'Your point here',y:82,h:.045,color:K,box:W,anim:'fade',at:D=>[.5,Math.max(.5,D-.5)]}]},
  {id:'weeklater',cat:'reviews',name:'1 week later',tag:'Long-term update',dur:10,bg:'linear-gradient(160deg,#5f2c82,#49a09d)',tracks:[
    {text:'Using ___ for 1 week',y:14,h:.05,color:K,box:W,anim:'down',at:D=>[0,D/2]},
    {text:'Here’s the truth 👀',y:14,h:.055,color:W,box:K,anim:'pop',at:D=>[D/2,D/2]}]},
  {id:'reply',cat:'reviews',name:'Reply to a comment',tag:'Answer your audience',dur:10,bg:'linear-gradient(160deg,#3a3a44,#1a1a20)',tracks:[
    {text:'Replying to @___\n“Does it actually work?”',y:16,h:.04,color:K,box:W,anim:'pop',at:D=>[0,D]}]},
  {id:'recipe',cat:'howto',name:'Recipe',tag:'Ingredients to finished dish',dur:15,bg:'linear-gradient(160deg,#f7971e,#ffd200)',tracks:[
    {text:'Easy ___ recipe 🍳',y:12,h:.055,color:W,box:K,anim:'down',at:D=>[0,Math.min(3,D)]},
    ...[1,2,3].map(n=>({text:'Step '+n,y:82,h:.045,color:K,box:W,anim:'pop',at:D=>{let s=Math.min(3,D/5),l=(D-s-3)/3;return [s+(n-1)*l,Math.max(.5,l)]}})),
    {text:'Enjoy! 😋',y:45,h:.075,color:K,box:W,anim:'bounce',at:D=>[Math.max(0,D-3),Math.min(3,D)]}]},
  {id:'hack',cat:'howto',name:'Life hack',tag:'Quick win',dur:8,bg:'linear-gradient(160deg,#00b09b,#96c93d)',tracks:[
    {text:'You’ve been doing\nthis wrong 😳',y:40,h:.06,color:K,box:W,anim:'pop',at:D=>[0,Math.min(2.5,D)]},
    {text:'Try this instead ✅',y:82,h:.045,color:W,box:K,anim:'slide',at:D=>[Math.min(2.5,D/3),D-Math.min(2.5,D/3)]}]},
  {id:'routine',cat:'lifestyle',name:'AM / PM routine',tag:'Skincare or daily routine',dur:15,bg:'linear-gradient(90deg,#fde68a 50%,#1e1b4b 50%)',tracks:[
    {text:'☀️ AM routine',y:12,h:.055,color:K,box:W,anim:'left',at:D=>[0,D/2]},
    {text:'🌙 PM routine',y:12,h:.055,color:W,box:K,anim:'right',at:D=>[D/2,D/2]}]},
  {id:'ootd',cat:'lifestyle',name:'Outfit of the day',tag:'OOTD with links',dur:10,bg:'linear-gradient(160deg,#ffafbd,#ffc3a0)',tracks:[
    {text:'OOTD ✨',y:12,h:.08,color:K,box:W,anim:'pop',at:D=>[0,Math.max(.5,D-3)]},
    {text:'Top · ___\nShoes · ___',x:28,y:80,h:.035,color:W,box:K,anim:'left',at:D=>[1,Math.max(.5,D-4)]},
    {text:'Links in bio 🔗',y:80,h:.045,color:W,box:K,anim:'bounce',at:D=>[Math.max(0,D-3),Math.min(3,D)]}]},
  {id:'travel',cat:'lifestyle',name:'Travel diary',tag:'Places and moments',dur:15,bg:'linear-gradient(160deg,#2193b0,#6dd5ed)',tracks:[
    {text:'📍 ___',x:28,y:10,h:.045,color:K,box:W,anim:'left',at:D=>[0,D]},
    {text:'Day 1',y:82,h:.05,color:W,box:K,anim:'pop',at:D=>[.5,Math.max(.5,D-.5)]}]},
  {id:'lastchance',cat:'promo',name:'Last chance',tag:'Urgency that converts',dur:8,bg:'linear-gradient(160deg,#000000,#434343)',tracks:[
    {text:'LAST CHANCE ⏰',y:18,h:.065,color:K,box:'#ffd84d',anim:'shake',at:D=>[0,D]},
    {text:'Ends tonight',y:45,h:.08,color:W,box:'#ff3b5c',anim:'pulse',at:D=>[.6,Math.max(.5,D-.6)]},
    {text:'Link in bio ↓',y:82,h:.045,color:K,box:W,anim:'bounce',at:D=>[1.5,Math.max(.5,D-1.5)]}]},
  {id:'launch',cat:'promo',name:'New launch',tag:'Announce something new',dur:10,bg:'linear-gradient(160deg,#8e2de2,#4a00e0)',tracks:[
    {text:'IT’S HERE 🚀',y:40,h:.08,color:K,box:W,anim:'elastic',at:D=>[0,Math.min(3,D)]},
    {text:'Introducing ___',y:14,h:.05,color:W,box:K,anim:'down',at:D=>[Math.min(3,D/3),Math.max(.5,D-Math.min(3,D/3)-3)]},
    {text:'Shop now · link in bio',y:82,h:.045,color:K,box:W,anim:'bounce',at:D=>[Math.max(0,D-3),Math.min(3,D)]}]},
  {id:'freeship',cat:'promo',name:'Free shipping',tag:'Remove the last excuse',dur:8,bg:'linear-gradient(160deg,#56ab2f,#a8e063)',tracks:[
    {text:'FREE SHIPPING 📦',y:30,h:.065,color:W,box:K,anim:'pop',at:D=>[0,D]},
    {text:'Today only',y:45,h:.05,color:K,box:W,anim:'fade',at:D=>[.6,Math.max(.5,D-.6)]}]},
  {id:'bundle',cat:'promo',name:'Bundle deal',tag:'Buy more, save more',dur:8,bg:'linear-gradient(160deg,#ff9966,#ff5e62)',tracks:[
    {text:'BUY 2 GET 1 FREE',y:30,h:.06,color:K,box:'#ffd84d',anim:'pop',at:D=>[0,D]},
    {text:'Mix and match ✨',y:45,h:.045,color:W,box:K,anim:'fade',at:D=>[.8,Math.max(.5,D-.8)]},
    {text:'Link in bio',y:82,h:.045,color:K,box:W,anim:'bounce',at:D=>[1.5,Math.max(.5,D-1.5)]}]}];
const CATS=[['all','All'],['hooks','Hooks'],['product','Product'],['reviews','Reviews'],['howto','How-to'],['lifestyle','Lifestyle'],['promo','Promo']];
let tplCat='all';
// Quick tips: every feature of the site, plus pointers for better short videos. Shown in a strip that
// scrolls by itself (slowly, looping; it stops while you touch or hover it, and for reduced motion).
const TIPS=[
  ['⚡','Hook them fast','Put your best moment or a bold line in the first 2–3 seconds.'],
  ['🎞️','B-roll Video Maker','Drop in raw clips. It picks the story, music and best moments, then builds the whole video.'],
  ['⭐','Reviews Video Maker','Paste screenshots of real reviews. They animate in with a rating and “Link in bio”.'],
  ['⏱','Shorter wins','Cut the slow parts. Most short videos work best under a minute.'],
  ['✨','Make my video','In the B-roll maker, add your clips first and tap ✨ Make my video: it works out the story and puts each clip where it fits. Tap another story to re-sort.'],
  ['👀','Show it early','Show the product or the result in the very first shot. People decide in a second.'],
  ['✂️','Cut the “um”s','“Cut pauses and ums” trims long pauses and filler words from talking clips for you.'],
  ['🗑️','Bad takes vanish','Clips that only say “um”, “ok” or “let me start over” are left out automatically.'],
  ['🗣','Talk to one person','Say “you”, not “you guys”. It feels like a chat with a friend, not an ad.'],
  ['🔇','Clean up the sound','Removes fan and AC hum and the click when you start or stop recording. Also in ✦ Smart tools.'],
  ['💬','Add captions','Lots of people watch with the sound off. ✨ Captions writes every word, timed to your voice.'],
  ['⬇','Mind the edges','App buttons cover the bottom and right side. Keep words near the middle.'],
  ['★','Save your caption style','Style your captions once, tap ★ Save my style, and reuse it on every video.'],
  ['🔄','Redo captions','Changed your clips? Tap the Captions strip → 🔄 Redo captions. It re-listens and keeps your style.'],
  ['🔢','Use numbers','“3 reasons”, “in 10 seconds”: numbers in a hook make people stay to the end.'],
  ['🎵','Free music','78 styles, each with its own tune, made on your device and free to use anywhere. Tap ▶ to listen.'],
  ['🔊','Sound effects','Tap 🔊 Sound FX for 12 free sounds: swoosh, pop, cha-ching, shutter, sparkle, bass drop and more. Move the playhead first; Add drops it right there.'],
  ['🎞️','Makers add sounds too','The B-roll and Reviews makers now pick creator music and add sound effects as words and reviews pop in. Turn it off with one tick box.'],
  ['🫧','Sounds on text and stickers','Double-tap a text box or sticker and pick a 🔊 Sound effect. It plays the moment it appears and moves with it.'],
  ['🎚️','Pro sound styles','Tap 🎚️ Sound for Podcast voice, Warm lo-fi, Punchy promo or Crisp clean on your clips or the whole video. Each music track has one too. Compare turns them off to hear the difference.'],
  ['〰️','See your sound','Audio strips show waveforms, so you can spot beats, quiet parts and drops. While playing, a little 🎙️ bar on the music shows it dipping under your voice.'],
  ['🎙️','Music ducks under your voice','Music tracks get quieter by themselves while someone talks, and come back up after. Change how much with Duck strength, or switch it off.'],
  ['🥁','Snap to the beat','Free music and songs you upload show pink beat marks on the timeline (we find your song’s tempo on your device). Drag clips, text or stickers near one and they snap right onto the beat. Hold Shift to place freely.'],
  ['🔍','Find music fast','In 🎵 Free music, type a vibe like “cozy coffee” (typos are fine), tap a filter like ⚡ 2-second hooks, or pick a pace. ≈ shows similar tracks, ☆ saves favorites.'],
  ['⭐','Sales and story music','10 tracks for honest reviews, gift guides, testimonials, small business, travel, BookTok and more. “Link in bio finale” ends on a bright final chord.'],
  ['💻','Tech and style music','15 tracks for dupes, packing, perfume, gaming setups, app demos, Notion tours, drop tests, side hustles, scam warnings and more.'],
  ['🏡','Lifestyle music','15 tracks for desk setups, cozy nights, recipes, restocks, pets, coffee, plants, sneakers, GRWM, jewelry and hair. All leave room for your voice.'],
  ['🛍️','Music made for creators','10 tracks for hooks, unboxings, reviews, sales, hauls and more. They leave room in the middle so your voice stays clear.'],
  ['✨','Before & after music','“Before & after reveal” starts quiet and muffled, then drops into a bright beat. Put your big reveal right on the drop.'],
  ['🎶','Music on any track','Tap 🎵 Audio, then 🎵 Free music, or ＋ Add media for a song of your own.'],
  ['💡','Light from the front','Face a window. Soft daylight on your face beats any filter.'],
  ['🎬','Gentle zooms','Slow zooms keep still shots alive. Change any clip in its Movement menu.'],
  ['👆','Tap to pick a strip','Tap a strip on the timeline to pick it (pink outline), then drag it left or right to move it in time.'],
  ['↕️','Drag up or down','Drag a strip up or down to put it on another row, or between rows for a new layer of its own. Empty rows disappear.'],
  ['✌️','Double-tap to edit','Double-tap a strip to open its editing menu. Double-tap again to close it.'],
  ['🎬','Clips become layers','Drag a main video clip up off its row and it becomes a picture-in-picture layer. Drag it back down to undo.'],
  ['✏️','Edit right on the preview','Double-tap text, a sticker or a video on the preview: its editing menu pops up. Tap ✓ Apply, or anywhere else, to close it.'],
  ['✋','Move anything','Tap text, a sticker or a video on the preview, then drag it wherever you want it on the screen.'],
  ['📐','Resize anything','On the preview, pull a corner to make it bigger or smaller. Text and shapes also have side handles to stretch them wider or taller.'],
  ['🧲','Delete closes the gap','Delete a clip and its text, captions and music slide over to fill the space.'],
  ['🎤','Get close to the mic','Film within arm’s length of your phone, or use earbuds, for clear sound.'],
  ['↶','Undo anything','Made a mistake? ↶ Undo brings back clips, text, captions and music.'],
  ['✂','Split a clip','Tap the strip, move the playhead where you want the cut, then tap ✂ Split in the toolbar.'],
  ['📏','Film upright','Hold your phone vertically for TikTok, Reels and Shorts. No black bars.'],
  ['↔️','Resize your video','Tap a video on the preview, then drag it to move it or pull a corner to resize it. Double-tap puts it back.'],
  ['🔍','Giant text zooms','Make text huge, even bigger than the video, then pick the “Giant → normal” animation for a big zoom-out reveal.'],
  ['🔤','Text on screen','Add titles and labels with 🔤 Text. Drag them on the preview, pull the corners to resize.'],
  ['🔶','Shapes & stickers','800 that move: sale tags, follow buttons, emotes and arrows. Change any word or colour, and swap all the pink at once.'],
  ['✋','Keep it steady','Lean on something or use both hands. Shaky shots get scrolled past.'],
  ['🌈','Effects','Vignette, film grain, glow, cinema bars and more, in 🌈 Effects.'],
  ['📹','Picture in picture','Add a video layer on top of your main video, like a reaction bubble. Shrink it and tuck it in a corner.'],
  ['🎯','One video, one idea','Pick one message per video. Save the rest for the next one.'],
  ['📐','Pick the right shape','Choose where you’ll post first (TikTok, Reels, YouTube…) so it’s the right size.'],
  ['📷','Use your camera','Record straight into the editor with 📷 Use camera, on a phone or a laptop.'],
  ['✂️','New shot every 2–3 s','Quick cuts keep eyes on the screen. The B-roll maker cuts on the beat for you.'],
  ['⏩','Speed it up','Clip inspector → Playback speed for slow-mo moments or a fast-forward montage.'],
  ['🎨','Color looks','Vivid, Warm film, Cinematic and more in each clip’s Color look menu.'],
  ['👉','Tell them what to do','End with one clear ask: “Link in bio”, “Follow for part 2” or “Comment your pick”.'],
  ['📝','Templates','Step 3 has ready-made hooks, product and promo layouts. Tap one, then add your clips.'],
  ['🔁','Loop it','End on a shot that flows back into the start, so people watch it twice.'],
  ['🕘','Recent videos','Everything saves automatically on this device. Reopen any video from Recent videos.'],
  ['😊','Real reactions win','A genuine face and honest words sell better than a perfect script.'],
  ['💾','Save video','Saves a 1080p MP4 that TikTok, Instagram, Facebook and YouTube all accept.'],
  ['📱','Stay on the page','While your video saves, keep this page open and your screen awake.'],
  ['🧪','Test your hooks','Post the same video with two different openings. Keep the one that wins.'],
  ['🌙','Light or dark','Switch the look any time with the toggle at the top right.'],
  ['🏷️','Mark your ads','Paid or gifted? Add #ad or use the app’s paid-partnership label.'],
  ['🔀','Transitions','Tap the + where two clips meet to pick from over 30 ways to go from one to the next.'],
  ['💠','Make things move','Keyframes let a video, text or sticker move, grow or turn by itself. Try a ready-made move first.'],
  ['⏩','Speed tricks','Rush in, slow down, freeze a moment or play it backwards.'],
  ['<svg class="ic-cut" aria-hidden="true"><use href="#icCutOut"/></svg>','Cut yourself out','No green screen needed. Put yourself in front of any colour, picture or video.'],
  ['🎭','Shapes and words','Show your video inside a heart, a star or even a word.'],
  ['📅','Post often','A steady posting schedule beats one perfect video.'],
    ['🎧','Trending sounds','Add a trending sound in TikTok or Instagram on top of your video before you post.'],
  ['🔒','Private by default','Your clips are edited on your own device. They only leave it when you save them to your Vault.']];
const PHOTO_SECONDS=3;
let platform='tiktok',template=null,pending=[];
// The "Start editing" bar at the bottom shows only once the 1-2-3 steps are in use (a shape, a template,
// files, or the "Follow the 1-2-3 steps" path); until then its summary ("TikTok · no files yet") just confuses.
let stepsUsed=false;
// Which of the 1-2-3 steps the person is on. The bar's one button always says what comes next (guide()).
let step=1,shapeTapped=false;
try{let p=localStorage.getItem('tapshop-video-platform');if(PLATFORMS.some(x=>x.id===p))platform=p}catch{}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const isVideo=f=>f.type.startsWith('video/')||/\.(mp4|mov|webm|m4v|mkv)$/i.test(f.name);
const isImage=f=>f.type.startsWith('image/')||/\.(png|jpe?g|webp|gif|heic|avif)$/i.test(f.name);

const css=`#veStart[hidden],#veStart [hidden]{display:none!important}
#veStart{position:fixed;inset:0;z-index:40;overflow:auto;background:var(--ts-bg,#fafafa);color:var(--ts-text,#171717);-webkit-overflow-scrolling:touch}
#veStart .vs-wrap{max-width:1040px;margin:0 auto;padding:16px 16px 120px}
#veStart .vs-top{display:flex;align-items:center;gap:10px;margin-bottom:18px}
#veStart .vs-top .sp{flex:1}#veStart .vs-acct{display:grid;place-items:center;width:36px;height:36px;border-radius:50%;border:1px solid var(--ts-border,#8a7aa855);text-decoration:none;font-size:16px}#veStart .vs-acct[hidden]{display:none}#veStart .vs-top .theme-toggle{min-height:36px;padding:0 12px}@media(max-width:420px){#veStart .vs-top{gap:6px}#veStart .vs-top .theme-label{display:none}}
#veStart .vs-brand{font-weight:800;font-size:19px;letter-spacing:-.02em}#veStart .vs-brand em{font-style:normal;color:#ff4f8b;margin-left:1px}
#veStart h1{font-size:clamp(26px,5vw,38px);line-height:1.1;margin:6px 0 6px;letter-spacing:-.03em}
#veStart .vs-lead{margin:0 0 22px;max-width:none}
#veStart .vs-lead,#veStart #vsRecentSec,#veStart .vs-tipsec{border:3px solid color-mix(in srgb,var(--ts-pink,#e3125c) 40%,transparent);border-radius:18px;padding:12px 14px 14px}html.ts-dark #veStart .vs-lead,html.ts-dark #veStart #vsRecentSec,html.ts-dark #veStart .vs-tipsec{border-color:color-mix(in srgb,var(--ts-pink,#e3125c) 70%,transparent)}
#veStart #vsRecentSec,#veStart .vs-tipsec{margin:18px 0 6px}#veStart .vs-tipsec .vs-qh h2{margin-top:4px}#veStart #vsRecentSec>h2:first-child{margin-top:4px}
#veStart .vs-intro{color:var(--ts-muted,#737373);font-size:15px;margin:2px 0 14px;line-height:1.5;letter-spacing:.005em}
#veStart .vs-paths{list-style:none;margin:0;padding:0;border:1px solid var(--ts-border,#e5e5e5);border-radius:18px;background:var(--ts-surface,#fff);overflow:hidden}
#veStart .vs-paths button{display:flex;align-items:center;gap:14px;width:100%;text-align:left;padding:14px 16px!important;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;color:inherit!important;cursor:pointer;transition:background .2s}
#veStart .vs-paths button:hover,#veStart .vs-paths button:focus-visible{background:var(--ts-hover,#f5f5f5)!important;outline:none}
#veStart .vs-pi{position:relative;overflow:hidden;flex:none;display:grid;place-items:center;width:40px;height:40px;border-radius:50%;border:1px solid var(--ts-border-strong,#d4d4d4);font-size:15px;font-weight:700;letter-spacing:-.04em;background:var(--ts-bg,#fafafa)}
/* A second after the start screen opens, and then every 9 seconds, a shimmer sweeps from bottom-left to top-right
   across the three path icons (bottom icon first). Its colour is the text colour: white in dark mode, black in light mode. */
#veStart .vs-pi::after{content:'';position:absolute;inset:-60%;background:linear-gradient(45deg,transparent 40%,color-mix(in srgb,var(--ts-text,#171717) 55%,transparent) 50%,transparent 60%);transform:translate(-60%,60%);opacity:0;pointer-events:none;animation:vs-shimmer 9s linear var(--sd,1s) infinite}
#veStart .vs-paths li:nth-child(5) .vs-pi{--sd:1s}#veStart .vs-paths li:nth-child(3) .vs-pi{--sd:1.22s}#veStart .vs-paths li:nth-child(1) .vs-pi{--sd:1.44s}
@keyframes vs-shimmer{0%{transform:translate(-60%,60%);opacity:1;animation-timing-function:cubic-bezier(.45,0,.25,1)}12.2%{transform:translate(60%,-60%);opacity:1}12.3%,100%{transform:translate(60%,-60%);opacity:0}}
@media (prefers-reduced-motion:reduce){#veStart .vs-pi::after{animation:none}}
#veStart .vs-pt{flex:1;min-width:0}#veStart .vs-pt b{display:block;font-size:15px;font-weight:700;letter-spacing:-.01em;line-height:1.3}
#veStart .vs-pt small{display:block;font-size:12.5px;color:var(--ts-muted,#737373);margin-top:2px;font-weight:500}
#veStart .vs-pa{flex:none;font-size:22px;line-height:1;opacity:.35;transition:transform .2s,opacity .2s}
#veStart .vs-paths button:hover .vs-pa{transform:translateX(3px);opacity:.7}
#veStart .vs-recentlink{display:block;margin:12px auto 0;padding:6px 12px!important;border:0!important;background:none!important;box-shadow:none!important;color:var(--ts-muted,#737373)!important;font-size:13.5px;font-weight:600;letter-spacing:.01em;font-style:italic;cursor:pointer}#veStart .vs-recentlink[hidden]{display:none}#veStart .vs-recentlink:hover{color:var(--ts-text,#171717)!important;text-decoration:underline;text-underline-offset:3px}#veStart .vs-recentlink span{font-style:normal;margin-left:2px}
#veStart .vs-or{display:flex;align-items:center;gap:12px;padding:0 16px;height:0;position:relative}
#veStart .vs-or::before,#veStart .vs-or::after{content:'';flex:1;border-top:1px solid var(--ts-border,#e5e5e5)}
#veStart .vs-or span{font-size:10px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--ts-muted,#737373);background:var(--ts-surface,#fff);padding:0 8px;line-height:1;transform:translateY(0)}
#veStart h2{font-size:17px;margin:28px 0 4px;letter-spacing:-.01em}
#veStart .vs-step{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;background:var(--ts-primary,#171717);color:var(--ts-on-primary,#fff);font-size:12px;margin-right:8px;vertical-align:2px}
#veStart .vs-flash{border-radius:16px;animation:vs-flash 4.5s ease-out}@keyframes vs-flash{0%{box-shadow:0 0 0 0 color-mix(in srgb,var(--ts-pink,#e3125c) 0%,transparent)}8%,40%{box-shadow:0 0 0 4px color-mix(in srgb,var(--ts-pink,#e3125c) 40%,transparent)}100%{box-shadow:0 0 0 4px color-mix(in srgb,var(--ts-pink,#e3125c) 0%,transparent)}}
#veStart .vs-help{color:var(--ts-muted,#737373);font-size:13px;margin:0 0 12px}
#veStart .vs-plats{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
#veStart .vs-plat{display:flex;align-items:center;gap:12px;text-align:left;padding:12px;min-height:64px}
#veStart .vs-shape{flex:none;display:grid;place-items:center;width:30px;height:30px}
#veStart .vs-shape i{display:block;border:2px solid currentColor;border-radius:4px}
#veStart .vs-plat b{display:block;font-size:14px}
#veStart .vs-plat small{display:block;font-weight:500;font-size:11px;opacity:.7;margin-top:2px;color:inherit!important}
html body #veStart .vs-plat[aria-pressed="true"]{position:relative;background:var(--ts-primary,#171717)!important;color:var(--ts-on-primary,#fff)!important;border-color:var(--ts-primary,#171717)!important;box-shadow:0 0 0 3px var(--ts-pink,#e3125c)!important}
#veStart .vs-plat[aria-pressed="true"]::after{content:'✓';position:absolute;top:-8px;right:-8px;width:20px;height:20px;box-shadow:0 0 0 2px var(--ts-bg,#fafafa);border-radius:50%;background:var(--ts-pink,#e3125c);color:#fff;font-size:11px;font-weight:800;display:grid;place-items:center}
#veStart .vs-quick{display:grid;gap:10px;margin:0 0 6px}.vs-quick .vs-qh h2{margin-top:8px}#veStart .vs-quick{border:3px solid color-mix(in srgb,var(--ts-pink,#e3125c) 40%,transparent);border-radius:18px;padding:4px 14px 14px;margin:14px 0 6px}html.ts-dark #veStart .vs-quick{border-color:color-mix(in srgb,var(--ts-pink,#e3125c) 70%,transparent)}#veStart .vs-steps,#veStart .vs-quick{scroll-margin-top:12px}#veStart .vs-steps{border:3px solid color-mix(in srgb,var(--ts-pink,#e3125c) 40%,transparent);border-radius:18px;padding:4px 14px 16px;margin:18px 0 6px}html.ts-dark #veStart .vs-steps{border-color:color-mix(in srgb,var(--ts-pink,#e3125c) 70%,transparent)}#veStart .vs-steps .vs-qh h2{margin-top:8px}#veStart .vs-steps .vs-qh .vs-help{margin:0 0 2px}#veStart .vs-steps .vs-qh+h2{margin-top:18px}#veStart .vs-steps .vs-tpls{margin:0 -14px;padding-left:14px;padding-right:14px;scroll-padding-left:14px}.vs-quick .vs-qh .vs-help{margin:0 0 2px}#veStart .vs-quick .vs-reviews{margin:0}
#veStart .vs-drop{border:2px dashed var(--ts-border-strong,#d4d4d4);border-radius:16px;background:var(--ts-surface,#fff);padding:22px 16px;text-align:center}
#veStart .vs-drop.over{border-color:var(--ts-primary,#171717);background:var(--ts-soft,#f5f5f5)}
#veStart .vs-drop .big{font-size:30px;line-height:1}
#veStart .vs-drop p{margin:8px 0 14px;color:var(--ts-muted,#737373);font-size:14px}
#veStart .vs-row{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
#veStart .vs-row button{padding:10px 16px}
#veStart #vsCamSave{margin-top:10px;padding:10px 16px}#veStart #vsCamSave[hidden]{display:none}
#veStart .vs-files{display:flex;gap:10px;overflow-x:auto;padding:14px 2px 4px}
#veStart .vs-file{position:relative;flex:none;width:84px}
#veStart .vs-file .th{width:84px;height:112px;border-radius:12px;overflow:hidden;background:var(--ts-soft,#f5f5f5);border:1px solid var(--ts-border,#e5e5e5)}
#veStart .vs-file .th img,#veStart .vs-file .th video{width:100%;height:100%;object-fit:cover;display:block}
#veStart .vs-file .n{position:absolute;top:6px;left:6px;min-width:20px;height:20px;padding:0 5px;border-radius:10px;background:#000b;color:#fff;font-size:11px;font-weight:700;display:grid;place-items:center}
#veStart .vs-file .k{position:absolute;bottom:26px;left:6px;font-size:10px;font-weight:700;color:#fff;background:#000b;border-radius:6px;padding:1px 5px}
#veStart .vs-file .x{position:absolute;top:4px;right:4px;width:26px;height:26px;padding:0;border-radius:50%;font-size:15px;line-height:1;display:grid;place-items:center}
#veStart .vs-file small{display:block;font-size:11px;margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
/* Two rows that scroll sideways together, as one strip. */
#veStart .vs-tpls{display:grid;grid-template-rows:auto;grid-auto-flow:column;grid-auto-columns:160px;gap:12px;margin:0 -16px;padding:2px 16px 10px;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x proximity;scroll-padding-left:16px;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain;scrollbar-width:thin}#veStart .vs-tpl{scroll-snap-align:start}
#veStart .vs-tpl{cursor:pointer;border:1px solid var(--ts-border,#e5e5e5);border-radius:16px;background:var(--ts-surface,#fff);padding:8px;outline:none;transition:border-color .15s}
#veStart .vs-tpl:hover{border-color:var(--ts-border-strong,#d4d4d4)}
#veStart .vs-tpl:focus-visible{box-shadow:0 0 0 3px color-mix(in srgb,var(--ts-primary,#171717) 25%,transparent)}
#veStart .vs-tpl[aria-pressed="true"]{border:2px solid var(--ts-primary,#171717);padding:7px}
#veStart .vs-ph{position:relative;aspect-ratio:9/16;border-radius:10px;overflow:hidden;container-type:size}
#veStart .vs-ph span{position:absolute;left:50%;transform:translate(-50%,-50%);white-space:pre;text-align:center;font-weight:800;line-height:1.15;padding:.18em .4em;border-radius:.25em;max-width:94%}
#veStart .vs-tpl b{display:block;font-size:14px;margin:8px 4px 0}
#veStart .vs-tpl small{display:block;font-size:12px;margin:2px 4px 4px;color:var(--ts-muted,#737373)}
#veStart .vs-tpl .ck{position:absolute;top:6px;right:6px;width:24px;height:24px;border-radius:50%;background:var(--ts-primary,#171717);color:var(--ts-on-primary,#fff);display:none;place-items:center;font-size:13px;font-weight:800}
#veStart .vs-tpl[aria-pressed="true"] .ck{display:grid}
#veStart .vs-cats{display:flex;gap:8px;overflow-x:auto;padding:2px 2px 12px;scrollbar-width:none}#veStart .vs-cats::-webkit-scrollbar{display:none}
#veStart .vs-cats button{flex:none;padding:8px 14px;border-radius:999px!important;font-size:13px}
#veStart .vs-cats button span{opacity:.55;font-weight:500;margin-left:2px}
#veStart .vs-more{display:flex;flex-wrap:wrap;gap:8px}
#veStart .vs-tips{display:flex;gap:10px;overflow-x:auto;overscroll-behavior-x:contain;padding:2px 2px 8px;scrollbar-width:thin;-webkit-overflow-scrolling:touch;outline:none}
#veStart .vs-tips::-webkit-scrollbar{height:6px}#veStart .vs-tips::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--ts-pink,#e3125c) 40%,transparent);border-radius:9px}
#veStart .vs-tip{flex:0 0 230px;border:1px solid var(--ts-border,#e5e5e5);border-radius:16px;background:var(--ts-surface,#fff);padding:14px}
#veStart .vs-tip>span{font-size:22px;line-height:1}#veStart .vs-tip b{display:block;font-size:14px;margin:6px 0 4px}
#veStart .vs-tip p{margin:0;font-size:13px;line-height:1.45;color:var(--ts-muted,#737373)}
#veStart .vs-go{position:fixed;left:0;right:0;bottom:0;z-index:41;background:color-mix(in srgb,var(--ts-surface,#fff) 92%,transparent);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-top:1px solid var(--ts-border,#e5e5e5);padding:12px 16px calc(12px + env(safe-area-inset-bottom))}
#veStart .vs-go[hidden]{display:none}
#veStart .vs-go .in{max-width:1040px;margin:0 auto;display:flex;align-items:center;gap:12px}
#veStart .vs-go .sum{flex:1;min-width:0;font-size:13px;color:var(--ts-muted,#737373);line-height:1.35}
#veStart .vs-go .sum b{color:var(--ts-text,#171717)}
#veStart .vs-go .primary{padding:13px 22px;font-size:15px;white-space:nowrap;max-width:min(100%,460px)}#veStart #vsGo>span{display:block;overflow:hidden;text-overflow:ellipsis}
#veStart .vs-go .sum b.ok{color:#15803d;font-size:14.5px}html.ts-dark #veStart .vs-go .sum b.ok{color:#4ade80}
html body #veStart #vsGo.ready{background:var(--ts-pink,#e3125c)!important;border-color:var(--ts-pink,#e3125c)!important;color:#fff!important;font-weight:800}html body #veStart #vsGo:disabled{opacity:1;background:var(--ts-soft,#f5f5f5)!important;border-color:var(--ts-border-strong,#d4d4d4)!important;color:var(--ts-muted,#737373)!important;cursor:default}
#veStart #vsGo.pop{animation:vs-pop .5s ease-out}@keyframes vs-pop{0%{transform:scale(.96)}45%{transform:scale(1.04);box-shadow:0 0 0 7px color-mix(in srgb,var(--ts-pink,#e3125c) 20%,transparent)}100%{transform:none;box-shadow:0 0 0 0 color-mix(in srgb,var(--ts-pink,#e3125c) 0%,transparent)}}@media(prefers-reduced-motion:reduce){#veStart #vsGo.pop{animation:none}}
html body #veStart #vsSkip{flex:none;border:0!important;background:none!important;padding:8px 6px!important;font-size:13px;font-weight:600;color:var(--ts-muted,#737373)!important;text-decoration:underline;text-underline-offset:3px}#veStart #vsSkip[hidden]{display:none}
#veStart .vs-ph .ck{left:auto;transform:none;max-width:none;padding:0;border-radius:50%}
#veStart .vs-step.ok{background:#16a34a;color:#fff}#veStart .vl-step>h2,#veStart .vs-steps h2{scroll-margin-top:14px}
#veStart .vs-drop.has{padding:10px}#veStart .vs-drop.has :is(.big,p){display:none}
@media(max-width:520px){#veStart .vs-plats{grid-template-columns:1fr 1fr}#veStart .vs-tpls{grid-auto-columns:146px}#veStart .vs-plat{padding:10px;gap:8px}}`;

function shapeBox(aspect){let [w,h]=aspect.split(':').map(Number),s=26/Math.max(w,h);return `<span class="vs-shape" aria-hidden="true"><i style="width:${Math.round(w*s)}px;height:${Math.round(h*s)}px"></i></span>`}
// Shrink a line of template text so it (plus its box padding) fits 90% of a frame W px wide and 720 px tall.
let measureCtx=null;
function fitH(t,W){measureCtx=measureCtx||document.createElement('canvas').getContext('2d');let px=t.h*720;measureCtx.font=`bold ${px}px system-ui`;let wide=Math.max(...t.text.split('\n').map(l=>measureCtx.measureText(l).width))+(t.box||t.plate?.56*px:0);return wide>.9*W?t.h*.9*W/wide:t.h}
function previewTrack(t){let st=`top:${t.y}%;left:${t.x||50}%;font-size:${(fitH(t,405)*100).toFixed(2)}cqh;color:${t.color};`;if(t.box)st+=`background:${t.box};`;else if(t.plate)st+='background:#000a;';else st+='text-shadow:0 1px 3px #0008;';return `<span style="${st}">${esc(t.text)}</span>`}
function previewFor(tp){let seen=new Set(),out='';for(let t of tp.tracks){let k=t.y+'|'+(t.x||50);if(seen.has(k))continue;seen.add(k);out+=previewTrack(t)}return out}

function build(){
  let style=document.createElement('style');style.textContent=css;document.head.appendChild(style);
  let el=document.createElement('div');el.id='veStart';el.setAttribute('role','region');el.setAttribute('aria-label','Start a new video');
  el.innerHTML=`<div class="vs-wrap">
  <div class="vs-top"><span class="sp"></span><button type="button" class="theme-toggle" id="vsTheme" role="switch" aria-checked="true" aria-label="Dark mode"><span class="theme-symbol" aria-hidden="true">☀</span><span class="theme-label">Dark mode</span><span class="theme-track" aria-hidden="true"><span></span></span></button><button type="button" id="vsBlank" title="Skip this and start from scratch">Video Editor</button></div>
  <h1>Make a short video</h1>
  <div class="vs-lead"><p class="vs-intro">To get started, pick one of the three paths:</p>
  <ol class="vs-paths">
  <li><button type="button" data-path="quick"><span class="vs-pi" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12L13 2Z"/></svg></span><span class="vs-pt"><b>Build your video fast with AI’s help</b><small>Easy, step by step. No editing skills needed</small></span><span class="vs-pa" aria-hidden="true">›</span></button></li>
  <li class="vs-or" aria-hidden="true"><span>or</span></li>
  <li><button type="button" data-path="steps"><span class="vs-pi" aria-hidden="true">1·2·3</span><span class="vs-pt"><b>Follow the 1-2-3 steps</b><small>Choose a shape, add clips, add a template</small></span><span class="vs-pa" aria-hidden="true">›</span></button></li>
  <li class="vs-or" aria-hidden="true"><span>or</span></li>
  <li><button type="button" data-path="blank"><span class="vs-pi" aria-hidden="true">✎</span><span class="vs-pt"><b>Want to create from scratch?</b><small>Skip all this and tap HERE or the Video Editor button at the top right</small></span><span class="vs-pa" aria-hidden="true">›</span></button></li>
  </ol><button type="button" class="vs-recentlink" id="vsRecentLink" hidden>or continue with a recent video <span aria-hidden="true">›</span></button></div>
  <section class="vs-steps" id="vsSteps" aria-label="1-2-3 Steps"><div class="vs-qh"><h2>1-2-3 Steps</h2><p class="vs-help">Choose a size format or social media platform, add your clips, and add a template if you like.</p></div>
  <h2><span class="vs-step">1</span>Where will you post it?</h2><p class="vs-help">This sets the shape of your video.</p>
  <div class="vs-plats" id="vsPlats"></div>
  <h2><span class="vs-step">2</span>Add your videos and photos</h2><p class="vs-help">They go on the timeline in this order: videos first, then photos (${PHOTO_SECONDS} seconds each).</p>
  <div class="vs-drop" id="vsDrop"><div class="big" aria-hidden="true">＋</div><p>Drop files here, or choose them</p><div class="vs-row"><button type="button" class="primary" id="vsPick">Choose from device</button><button type="button" id="vsCamera">📷 Use camera</button></div>
  <input type="file" id="vsInput" accept="video/*,image/*" multiple hidden></div>
  <div class="vs-files" id="vsFiles" hidden></div>
  <button type="button" id="vsCamSave" hidden></button>
  <h2><span class="vs-step">3</span>Pick a template <span style="font-weight:500;color:var(--ts-muted,#737373);font-size:13px">(optional)</span></h2><p class="vs-help">Ready-made text and timing for short videos. Tap again to unselect.</p>
  <div class="vs-cats" id="vsCats" role="group" aria-label="Template type"></div>
  <div class="vs-tpls" id="vsTpls"></div>
  </section>
  <section class="vs-tipsec" aria-label="Quick tips"><div class="vs-qh"><h2>Quick tips</h2><p class="vs-help">${TIPS.length} tips on every feature, plus ideas for better videos. Swipe through, or just watch them go by.</p></div>
  <div class="vs-tips" id="vsTips" tabindex="0" aria-label="Quick tips, scrolls sideways">${TIPS.map(([i,t,p])=>`<div class="vs-tip"><span aria-hidden="true">${i}</span><b>${esc(t)}</b><p>${esc(p)}</p></div>`).join('')}</div></section>
  </div>
  <div class="vs-go"><div class="in"><div class="sum" id="vsSum" aria-live="polite"></div><button type="button" id="vsSkip"></button><button type="button" class="primary" id="vsGo"></button></div></div>`;
  document.body.appendChild(el);
  const $$=id=>document.getElementById(id);
  // Light/dark switch at the top right, kept in step with the editor's own switch.
  {let t=$$('vsTheme'),sync=()=>{let dark=!document.body.classList.contains('light');t.setAttribute('aria-checked',String(dark));t.querySelector('.theme-label').textContent=dark?'Dark mode':'Light mode';t.querySelector('.theme-symbol').textContent=dark?'☀':'☾';t.title=dark?'Switch to light mode':'Switch to dark mode'};t.onclick=()=>theme();sync();new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']})}
  $$('vsPlats').innerHTML=PLATFORMS.map(p=>`<button type="button" class="vs-plat" data-id="${p.id}" aria-pressed="false">${shapeBox(p.aspect)}<span><b>${esc(p.name)}</b><small>${esc(p.sub)}</small></span></button>`).join('');
  $$('vsPlats').onclick=e=>{let b=e.target.closest('.vs-plat');if(!b)return;platform=b.dataset.id;stepsUsed=true;shapeTapped=true;step=1;try{localStorage.setItem('tapshop-video-platform',platform)}catch{}sync()};
  $$('vsCats').innerHTML=CATS.map(([id,label])=>`<button type="button" data-cat="${id}">${label} <span>${id==='all'?TEMPLATES.length:TEMPLATES.filter(t=>t.cat===id).length}</span></button>`).join('');
  $$('vsCats').onclick=e=>{let b=e.target.closest('[data-cat]');if(!b)return;tplCat=b.dataset.cat;stepsUsed=true;step=3;sync()};
  $$('vsTpls').innerHTML=TEMPLATES.map(t=>`<div class="vs-tpl" role="button" tabindex="0" aria-pressed="false" data-id="${t.id}" data-cat="${t.cat}"><div class="vs-ph" style="background:${t.bg}">${previewFor(t)}<span class="ck" aria-hidden="true">✓</span></div><b>${esc(t.name)}</b><small>${esc(t.tag)}</small></div>`).join('');
  const pickTpl=c=>{if(!c)return;stepsUsed=true;step=3;template=template===c.dataset.id?null:c.dataset.id;sync()};
  $$('vsTpls').onclick=e=>pickTpl(e.target.closest('.vs-tpl'));
  $$('vsTpls').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pickTpl(e.target.closest('.vs-tpl'))}};
  $$('vsPick').onclick=()=>$$('vsInput').click();
  $$('vsInput').onchange=function(){addFiles(this.files);this.value=''};
  $$('vsCamera').onclick=()=>VideoCamera.open(l=>addFiles(l,true),toast);
  $$('vsCamSave').onclick=saveCameraShots;
  let drop=$$('vsDrop');
  drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')};drop.ondragleave=()=>drop.classList.remove('over');
  drop.ondrop=e=>{e.preventDefault();drop.classList.remove('over');addFiles(e.dataTransfer.files)};
  if($$('vsVault'))$$('vsVault').onclick=()=>{if(typeof VaultPicker==='undefined'){toast('Media Vault is only available inside MyTapCut.');return}VaultPicker.open({title:'Add from your Media Vault',kinds:['video','image'],onPick:async it=>{try{toast('Loading '+it.name+'…');addFiles([await VaultPicker.file(it)])}catch(e){toast(e.message)}}})};
  $$('vsFiles').onclick=e=>{let b=e.target.closest('.x');if(!b)return;let i=+b.dataset.i,[gone]=pending.splice(i,1);if(gone?.url)URL.revokeObjectURL(gone.url);sync()};
  $$('vsBlank').onclick=()=>{applyAspect();close()};
  // The three paths in the intro: jump to the quick makers, jump to step 1, or open the editor.
  // "or continue with a recent video" shows only while there is one (Recent videos, video-autosave.js).
  {let link=$$('vsRecentLink'),sync=()=>{let sec=document.getElementById("vsRecentSec"),h=!sec||sec.hidden;if(link.hidden!==h)link.hidden=h};sync();new MutationObserver(sync).observe(el,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']});
   link.onclick=()=>{let to=document.getElementById('vsRecentSec');to?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});if(to){to.classList.remove('vs-flash');void to.offsetWidth;to.classList.add('vs-flash')}}}
  el.querySelector('.vs-paths').onclick=e=>{let b=e.target.closest('[data-path]');if(!b)return;let p=b.dataset.path;
    if(p==='blank'){$$('vsBlank').click();return}
    if(p==='steps'){stepsUsed=true;if(!pending.length&&!template)step=1;sync()}
    let to=p==='quick'?document.getElementById('vsQuick'):$$('vsSteps');
    to?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
    if(to){to.classList.remove('vs-flash');void to.offsetWidth;to.classList.add('vs-flash')}};
  // Quick tips glide sideways by themselves (about 24 px a second), looping through a copy of the cards.
  // Any touch, hover, wheel or keyboard focus pauses it; it carries on 4 s after. Off for reduced motion.
  {const box=$$('vsTips');if(box&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    box.insertAdjacentHTML('beforeend',box.innerHTML.replace(/class="vs-tip"/g,'class="vs-tip" aria-hidden="true"'));
    let pauseUntil=0,last=0,pos=0,hover=false;const hold=()=>{pauseUntil=performance.now()+4000;pos=box.scrollLeft};
    ['pointerdown','touchstart','wheel','focusin'].forEach(ev=>box.addEventListener(ev,hold,{passive:true}));box.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')hover=true});box.addEventListener('pointerleave',()=>{hover=false;hold()});
    box.addEventListener('scroll',()=>{if(performance.now()<pauseUntil){const half=box.scrollWidth/2;if(box.scrollLeft>=half)box.scrollLeft-=half;pos=box.scrollLeft}},{passive:true});
    const step=t=>{const dt=Math.min(100,t-(last||t));last=t;const vs=document.getElementById('veStart'),on=!!vs&&vs.getClientRects().length>0&&!document.hidden;
      if(on&&!hover&&t>=pauseUntil&&box.scrollWidth>box.clientWidth){pos+=dt*.024;const half=box.scrollWidth/2;if(pos>=half)pos-=half;box.scrollLeft=pos}requestAnimationFrame(step)};requestAnimationFrame(step)}}
  if($$('vsVaultProject'))$$('vsVaultProject').onclick=async()=>{await importPending();openVaultPicker(['project'])};
  if($$('vsFileProject'))$$('vsFileProject').onclick=async()=>{await importPending();$('restore').click()};
  $$('vsGo').onclick=()=>step<3?goStep(step+1):start();
  $$('vsGo').addEventListener('animationend',()=>$$('vsGo').classList.remove('pop'));
  $$('vsSkip').onclick=()=>step===2&&!pending.length?goStep(3):start();
  sync();
}

function addFiles(list,camera=false){let added=0,skipped=0;for(let f of [...(list||[])]){let kind=isVideo(f)?'video':isImage(f)?'image':null;if(!kind){skipped++;continue}pending.push({file:f,kind,url:URL.createObjectURL(f),camera});added++}
  if(skipped)toast(skipped===1?'That file isn’t a video or photo.':skipped+' files weren’t videos or photos.');sync();
  if(added){step=2;stepsUsed=true;sync();let box=document.getElementById('vsFiles');requestAnimationFrame(()=>box.scrollTo({left:box.scrollWidth,behavior:'smooth'}))}}
// Camera shots only exist on the device until they're saved, so they get a one-tap save to the Vault.
const CAM_LIMIT=500*1024*1024; // VAULT_MAX_BYTES in lib/vault.ts
const unsavedShots=()=>pending.filter(p=>p.camera&&!p.saved&&p.file.size<=CAM_LIMIT);
function saveCameraShots(){let shots=unsavedShots();if(!shots.length)return;sendToVault(shots.map(p=>({blob:p.file,name:p.file.name,source:'video'})));for(const p of shots)p.saved=true;sync()}
// Videos first, then photos, matching what the help text promises.
const ordered=()=>[...pending.filter(p=>p.kind==='video'),...pending.filter(p=>p.kind==='image')];

function sync(){
  const $$=id=>document.getElementById(id);
  document.querySelectorAll('#veStart .vs-plat').forEach(b=>{let on=b.dataset.id===platform;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))});
  document.querySelectorAll('#veStart .vs-tpl').forEach(c=>{c.setAttribute('aria-pressed',String(c.dataset.id===template));c.hidden=tplCat!=='all'&&c.dataset.cat!==tplCat&&c.dataset.id!==template});
  document.querySelectorAll('#veStart .vs-cats button').forEach(b=>{let on=b.dataset.cat===tplCat;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))});
  let files=$$('vsFiles'),list=ordered();files.hidden=!list.length;
  let shots=unsavedShots().length,camSave=$$('vsCamSave');camSave.hidden=!shots||!inTapShop();camSave.textContent=`⛁ Save ${shots===1?'camera shot':shots+' camera shots'} to Vault`;
  files.innerHTML=list.map(p=>{let i=pending.indexOf(p);return `<div class="vs-file"><div class="th">${p.kind==='video'?`<video src="${p.url}#t=0.5" muted playsinline preload="metadata"></video>`:`<img src="${p.url}" alt="">`}</div><span class="n">${list.indexOf(p)+1}</span><span class="k">${p.kind==='video'?'VIDEO':'PHOTO'}</span><button type="button" class="x" data-i="${i}" aria-label="Remove ${esc(p.file.name)}">×</button><small>${esc(p.file.name)}</small></div>`}).join('');
  let pl=PLATFORMS.find(p=>p.id===platform),tp=TEMPLATES.find(t=>t.id===template),v=pending.filter(p=>p.kind==='video').length,ph=pending.length-v;
  if(pending.length||template)stepsUsed=true;
  $$('vsGo').closest('.vs-go').hidden=!stepsUsed;
  let what=[v&&(v+' video'+(v>1?'s':'')),ph&&(ph+' photo'+(ph>1?'s':''))].filter(Boolean).join(' + ')||'no files yet';
  guide(pl,tp,what);
}

// The guide along the bottom: what's done (green ✓), and one button that says the next thing to do.
function guide(pl,tp,what){const $$=id=>document.getElementById(id),go=$$('vsGo'),skip=$$('vsSkip'),n=pending.length,done={1:shapeTapped||step>1,2:n>0,3:!!tp};
  const [note,next,ready,later]=step===1?[shapeTapped?`<b class="ok">✅ ${esc(pl.name)} picked!</b>`:`<b>${esc(pl.name)}</b> is picked. Tap another to change it.`,'Next: add your clips →',true,'']
    :step===2?(n?[`<b class="ok">✅ ${esc(what)} added!</b>`,'Next: pick a template →',true,'Skip, start editing now']:['<b>Step 2 of 3</b> · Choose clips or film one','Add at least one clip to keep going',false,'Skip for now'])
    :[tp?`<b class="ok">✅ “${esc(tp.name)}” picked!</b>`:n?'Templates are optional':'No clips yet. You can add them later too.',tp?`Start editing with “${esc(tp.name)}” →`:'Start editing without a template →',true,''];
  $$('vsSum').innerHTML='<span>'+note+'</span>';const was=go.classList.contains('ready');go.innerHTML=`<span>${next}</span>`;go.disabled=!ready;go.classList.toggle('ready',ready);if(ready&&!was)go.classList.add('pop');
  skip.textContent=later;skip.hidden=!later;
  // Once there are clips, the big box shrinks to "add more".
  $$('vsDrop').classList.toggle('has',n>0);$$('vsPick').textContent=n?'＋ Add more clips':'Choose from device';$$('vsPick').classList.toggle('primary',!n);$$('vsCamera').textContent=n?'📷 Film another':'📷 Use camera';
  document.querySelectorAll('#veStart .vs-step').forEach((s,i)=>{const d=done[i+1];s.textContent=d?'✓':String(i+1);s.classList.toggle('ok',d)});
  window.veStepShown?.(step,done)}
// Move to a step: phones show it by itself (video-layout.js), bigger screens slide down to it.
function goStep(n){step=n;stepsUsed=true;sync();if(window.veCompact?.()){document.getElementById('veStart').scrollTop=0;return}
  const h=document.querySelectorAll('#veStart .vs-step')[n-1]?.closest('h2');h?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})}
window.veGoStep=goStep;

function applyAspect(){let pl=PLATFORMS.find(p=>p.id===platform);$('aspect').value=pl.aspect;setAspect();let name=$('projectName');if(name&&/^Untitled video$/.test(name.value))name.value=pl.name+' video'}
function close(){let el=document.getElementById('veStart');if(el)el.hidden=true;try{render();draw()}catch{}}
function open(){let el=document.getElementById('veStart');if(el){el.hidden=false;stepsUsed=false;step=pending.length?2:template?3:1;shapeTapped=false;sync()}}

function photoData(file){return new Promise((res,rej)=>{let url=URL.createObjectURL(file),im=new Image();im.onload=()=>{let s=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*s);c.height=Math.round(im.naturalHeight*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(url);let png=/png|gif|webp/i.test(file.type);res({src:c.toDataURL(png?'image/png':'image/jpeg',.88),ar:c.width/c.height})};im.onerror=()=>{URL.revokeObjectURL(url);rej(Error('Could not open '+file.name))};im.src=url})}
// Size a picture track so it covers the whole frame (shapeSize: height = size*W/1280*2).
function coverSize(ar){let W=canvas.width,H=canvas.height,h=Math.max(H,W/ar)*1.01;return h*1280/(2*W)}
const textSize=frac=>frac*canvas.height*1280/canvas.width;
const frameW=()=>canvas.width*720/canvas.height;

async function importPending(){
  let list=ordered();if(!list.length)return;pending=[];sync();
  let vids=list.filter(p=>p.kind==='video').map(p=>p.file),before=clips.length;
  if(vids.length){await importFiles(vids);let pl=PLATFORMS.find(p=>p.id===platform);if(pl.aspect!=='16:9')for(let c of clips.slice(before))c.fit='cover';render()}
  let at=total();
  for(let p of list.filter(p=>p.kind==='image')){try{let {src,ar}=await photoData(p.file);createGraphicTrack('shape');let t=graphicTracks.at(-1);Object.assign(t,{name:p.file.name.replace(/\.[^.]+$/,'')||'Photo',shape:'brand:logo',logoSrc:src,logoAR:ar,size:coverSize(ar),x:50,y:50,offset:at,length:PHOTO_SECONDS,animation:'none',background:false,outline:false});at+=PHOTO_SECONDS}catch(e){toast(e.message)}}
  list.forEach(p=>URL.revokeObjectURL(p.url));
  renderGraphicTracks();
}

function addTemplate(tp){
  let D=total()||tp.dur;
  for(let s of tp.tracks){let [offset,length]=s.at(D);createGraphicTrack('text');let t=graphicTracks.at(-1);
    Object.assign(t,{name:s.text.split('\n')[0].slice(0,24),text:s.text,color:s.color,size:textSize(fitH(s,frameW()*(s.x&&s.x!==50?.5:1))),x:s.x||50,y:s.y,bold:true,background:!!s.plate,animation:s.anim,offset:Math.round(offset*10)/10,length:Math.max(.5,Math.round(length*10)/10)});
    if(s.box)Object.assign(t,{boxColor:s.box,boxOpacity:1,boxPad:28,boxRadius:18})}
  renderGraphicTracks();
}

const hasWork=()=>clips.length||graphicTracks.length||extraTracks.length;
async function start(){
  let go=document.getElementById('vsGo');go.disabled=true;
  // A new video from the start screen begins on an empty timeline; the last one is auto-saved.
  try{if(hasWork()&&window.veNewProject)await veNewProject();applyAspect();await importPending();let tp=TEMPLATES.find(t=>t.id===template);if(tp)addTemplate(tp);
    if($('projectName')&&tp)$('projectName').value=PLATFORMS.find(p=>p.id===platform).name+' · '+tp.name;
    template=null;close();await seekTimeline(0);
    toast(clips.length||graphicTracks.length?'Your video is ready to edit.':'Add a video with “📹 Video” to get going.')}
  catch(e){toast(e.message)}finally{go.disabled=false}
}

// Media arriving from elsewhere (the dashboard's "Use in Studio", Vault picks, projects) means the
// person is already editing, so get the start screen out of the way.
const importFromVault=window.importVaultItem;window.importVaultItem=importVaultItem=function(...a){close();return importFromVault.apply(this,a)};
const restoreFromFile=restoreProject;restoreProject=function(...a){close();return restoreFromFile.apply(this,a)};

build();
window.veShowStart=open;
// The quick makers bring along anything already chosen here, without walking through the steps.
window.veStartNow=start;
// Videos shared to the installed app from the phone's gallery go straight onto the timeline (StudioFrame.tsx).
window.veAddShared=async files=>{applyAspect();close();const n=clips.length;await importFiles(files);if($('aspect').value!=='16:9')for(const c of clips.slice(n))c.fit='cover';render();draw();toast(files.length===1?'Your shared video is on the timeline.':files.length+' shared videos are on the timeline.')};
// A way back to this screen from the editor.
let back=document.createElement('button');back.type='button';back.textContent='⌂ Start';back.title='Back to the start screen';back.onclick=open;
document.querySelector('.top .brand')?.after(back);
})();

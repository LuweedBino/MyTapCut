// What each design says. One sticker per line: design | words;words | picture | colours | font
(()=>{
const {D,N,add,PARTS,P0,Y0,PK,K,WH,MK,CB,LI,BG,AN,RU,BA,PA,UN,SK,SH,KN,CC,DG,AB,CH,A}=STK.kit;
const PAL=[['#2c8dff',WH,'#ffd21a'],[K,'#ffd21a',PK],['#ffd21a',K,'#f5142d'],['#f5142d',WH,'#ffd21a'],['#8b46ff',WH,'#c8ff3d'],['#0a9a4c',WH,'#ffe27a'],['#c8ff3d',K,'#8b46ff'],['#ff7a1a',K,WH],['#19c8c0',K,WH],[PK,WH,'#ffd21a'],[WH,K,PK],['#fff1d6','#8a2b0e','#ff7a1a'],['#1434e0','#ffe9c9','#ff5a36'],['#ff5a36','#fff1d6',K],['#123b2c','#c8ff3d',WH],['#cdb8ff','#2b0b66',WH]];
const FN={m:MK,c:CB,l:LI,b:BG,a:AN,r:RU,z:BA,p:PA,u:UN,s:SK,h:SH,k:KN,q:CC,d:DG,w:AB,g:CH};
// Letters with no plate behind them need [bright, dark]; these designs take words first, edge second.
const LET=new Set('fill top back orbit rain arch wavy script slam'.split(' ')),BR=['#ffd21a','#ffffff','#c8ff3d','#19c8c0','#ff5a36',PK,'#58b4ff','#ffb3d9','#cdb8ff','#ff9a3d'],ED=[K,'#e0115f','#2b0b66','#0a3d3a',K,WH,K,'#a3003f','#3b0f8f','#5a1400'];
let turn=0;
const cap=t=>{t=t.replace(/[.:!]+$/,'');t=t.length>3&&t===t.toUpperCase()&&/[A-Z]{2}/.test(t)?t[0]+t.slice(1).toLowerCase():t;return t[0].toUpperCase()+t.slice(1)};
const used=new Set(A.map(s=>s.id));
function lines(cat,txt){for(const l of txt.trim().split('\n')){let [d,w,a,p,f]=l.split('|').map(x=>x.trim());let no=d==='cross';if(no)d='check';if(!D[d])throw Error('no design '+d);
  let t=w.split(';'),n=turn++;let c;if(LET.has(d)){let i=p?+p:n%10;c=[BR[i],d==='slam'?(i===1?'#ffd21a':WH):ED[i]]}else if(d==='finder')c=[BR[[0,2,3,4][n%4]],WH];else if(d==='neon')c=[['#ff4fa0','#3fd8ff'],['#7dff6a','#ff4fd0'],['#ffd23f','#ff5a36'],['#5ad0ff','#b48bff']][p?+p:n%4];else if(d==='rate')c=['#ffc21a',['#ffffff','#ffd21a','#c8ff3d'][n%3]];else if(d==='glitch'||d==='pixel')c=[['#ffffff','#00e5ff','#ff2e63'],['#ffd21a','#8b46ff','#19c8c0'],['#c8ff3d','#ff2e86','#2c8dff']][n%3];else if(d==='pop')c=[[PK,'#ffd21a','#19c8c0'],['#ff7a1a','#c8ff3d','#58b4ff'],['#ffffff','#ffd21a','#ff5a36']][n%3];else if(d==='chat')c=[PAL[p?+p:[0,5,4,9][n%4]][0],'#ffffff'];else if(d==='search'||d==='window'||d==='lens')c=[PAL[p?+p:[0,3,4,5,9][n%5]][0],K];else if(d==='date'||d==='photo'||d==='slider')c=[PAL[p?+p:[3,0,8,4,7,9,5][n%7]][0],d==='date'?'#ffffff':K];else if(d==='gold'||d==='chrome')c=[['#8a1200','#1434e0','#5a14c8','#0a7a45',PK,'#17131c'][p?+p:n%6]];else if(d==='holo')c=[['#17131c','#5a14c8','#1434e0'][n%3]];else c=[...PAL[p?+p:n*7%16]];
  if(d==='toggle'||d==='check'||d==='battery'||d==='goal'||d==='timer'||d==='count'||d==='gauge'){let i=p?+p:[0,3,4,5,7,9,8][n%7];c=[PAL[i][0],PAL[i][1]]}
  if(d==='versus'&&t[0]==='TEAM RED')c=['#f5142d','#2c8dff'];if((d==='bolt'||d==='rays'||d==='battery')&&c[1]===K)c[1]=WH;if(d==='eq')c=[['#19c8c0',PK],['#c8ff3d','#ff7a1a'],['#58b4ff','#8b46ff']][n%3];if(d==='spot')c=['#ffffff','#ffd86a'];if(d==='retro')c=[['#ff5a36','#fff1d6','#ffd21a'],['#1434e0','#ffe9c9','#19c8c0'],['#a3003f','#ffd9e6','#ff7a1a']][n%3];if(d==='candy')c=[['#ffffff','#f5142d'],['#ffd21a','#ff7a1a'],['#b9f3ff','#2c8dff'],['#ffe3ef',PK]][p?+p:n%4];if(d==='balloon')c=[BR[p?+p:[5,6,0,3,4,8][n%6]]];if(d==='price'||d==='strike')c=[...PAL[p?+p:[3,1,0,4,5,12][n%6]]];if(d==='strike'&&c[2]===PAL[1][2])c=[K,'#ffffff','#ffd21a'];if(d==='bulbs')c=[...PAL[p?+p:[3,0,4,1,5][n%5]].slice(0,2),'#ffd21a'];
  c=c.slice(0,N[d]);let id=cat+'-'+t[0].toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,26);while(used.has(id))id+='x';used.add(id);
  let s={a:a||null,f:FN[f]||null,o:no?{no:1}:null,ds:d};if(a){let b=a.replace('y_','');if(PARTS[b]){s.slots=a.startsWith('y_')?[a]:PARTS[b].map((_,i)=>b+(i?'/'+i:''));for(const [i] of s.slots.entries())c.push(a.startsWith('y_')?Y0:PARTS[b][i][0])}}
  s.flip=c[0]===PK&&c[1]===WH;add(cat,id,cap(t.filter(Boolean).join(' ')).slice(0,34),t,c,D[d],s)}}
lines('sale',`
price|$5;ONLY||3
gold|MEGA SALE
ticket|20% OFF;TODAY||2
top|TREAT YOUR FEET|sneaker
strike|$12;$25||1
bulbs|BIG SALE||3
seal|LIMITED TIME • ONE DAY ONLY;24H||4
balloon|SALE
side|IN MY CART|cart|0
flip|FINAL HOURS||1
photo|new in!|purse|8
swash|half price||13
button|GET YOURS|bag|5
candy|SWEET DEAL||3
window|1 deal left;GRAB IT||0
back|DEAL ALERT|bell|0
timer|10;SALE ENDS||3
peel|JUST DROPPED||6
count|$1,250;SAVED THIS YEAR|piggy|5
retro|Vintage prices
medal|TOP PICK||0
neon|OPEN 24/7
orbit|PAYDAY|coin|0
marker|cheaper than lunch||6
bolt|WOW PRICE||2
ribbon|GIFT IDEA|gift|3
check|in stock||5
toast|Price just dropped;Your wishlist item|tag3|1
stack|SALE||3
letters|bargain
sign|DEALS THIS WAY||2
sticky|buy it before I do||2
tiles|SAVE BIG||11
price|2 FOR 1;MIX + MATCH||4
rain|CHA-CHING|bill|0
glitch|PRICE GLITCH
search|is it on sale||0
chat|how much??;less than you think||0
patch|MEMBERS PRICE||14
battery|SHOPPING POWER||3
gauge|DEAL LEVEL: INSANE||1
slam|LOWEST PRICE EVER||0
side|FREE RETURNS|truck|5
date|DEC;26||3
arch|HOLIDAY SALE;all week|gift|4
rays|SUPER SAVER||0|z
holo|EXCLUSIVE
blob|bundle & save||9
cube|50% OFF;TODAY ONLY;TAP TO SHOP||12
pixel|LEVEL UP YOUR CART
strike|FREE;$8 SHIPPING||5
top|TINY PRICE|magnify|2
chrome|CLEARANCE||1
eq|LOUD DEALS
third|WEEKEND DEALS;Starts Friday||12
fill|SELLING OUT||4
lens|read the price||3
script|on sale now||5
heart|love this price||3
price|10% OFF;FIRST ORDER||0
back|HOT DEAL|flame|1
button|CLAIM OFFER||7
tape|Under $10||15
wavy|SO CHEAP||3
phone|TAP TO SHOP|bag|4
versus|$90;$19
spot|SECRET SALE
goal|STOCK CLAIMED;83|cart|7
list|Free shipping;Easy returns;Under $30||1
wavyflag|EVERYTHING MUST GO||3
ticket|VIP DEAL;ADMIT 1||1
pop|SALE ON!
toast|Your order shipped;Arriving Thursday|truck|10
seal|SMALL SHOP • BIG LOVE;|shop|5
slam|TAKE MY MONEY||2
`);
lines('follow',`
button|FOLLOW ME|heart|4
bug|Follow||9
seal|FOLLOW ALONG • NEW EVERY DAY;@you||0
top|SMASH LIKE|thumb|0
toast|New follower;That could be you|bell|10
neon|follow me||0
sticky|follow for part 2||2
count|10,000;FOLLOWERS|heart|3
side|TURN ON ALERTS|bell|2
chat|are you following?;I am now||5
balloon|HELLO!
gold|THANK YOU 1K||0
window|Not following yet?;FIX THAT||4
toggle|NOTIFICATIONS ON||5
swash|new here?||0
back|GO FOLLOW|mega|2
goal|ROAD TO 10K;82|rocket|4
search|@yourname||9
ribbon|JOIN US|crown|4
phone|FOLLOW FOR DAILY FINDS|heart|0
sign|MORE THIS WAY||6
candy|LIKE + FOLLOW
photo|it’s me, hi|cam|8
marker|save it for later||2
check|followed||0
orbit|BESTIES ONLY|heart|7
cube|LIKE;COMMENT;SHARE||4
tape|part 2 is up||6
pop|SUBSCRIBE!
slider|How much do you love this?|heart|3
rain|SPREAD LOVE|heart|1
wavy|stay tuned||6
script|xoxo, me||7
lens|find me here||0
arch|COME SAY HI;link below|peace|3
peel|NEW VIDEO||12
date|EVERY;FRIDAY||4
flip|NEW POST 8PM||1
medal|TOP FAN||4
heart|follow?||9
eq|SOUND ON
list|Like it;Save it;Send it||10
patch|DAY ONES CLUB||12
retro|Join the club
blob|hit follow||6
stack|FOLLOW||6
button|SUBSCRIBE|play3|3
side|SEND TO A FRIEND|plane|0
glitch|FOLLOW ME
bulbs|NOW FOLLOWING||0
chrome|FOLLOW||2
third|@yourname;Honest finds every day||4
top|DROP A COMMENT|letter|1
bolt|TAG THEM!||8
letters|follow me
tiles|LINK UP||8
rays|HIT LIKE||4|z
toast|You were tagged;in a very good video|at|1
versus|LIKE;SAVE
fill|LOADING FANS||6
holo|INNER CIRCLE
slam|FOLLOW OR MISS OUT||6
gauge|FAN LEVEL||4
timer|3;TO FOLLOW||9
spot|FOLLOW ME
finder|MORE CLIPS DAILY
bug|Subscribe;New every week||3
ticket|FAN CLUB;MEMBER||4
seal|THANKS FOR BEING HERE •;|y_love|8
sign|LINK IN PROFILE||9
chat|where’s it from?;check my bio||4
swash|come hang out||5
count|1,000,000;VIEWS|play3|0
marker|double tap if you agree||3
tape|repost this||13
back|HASHTAG IT|hash|9
wavyflag|TEAM YOU||5
photo|my people|y_lol|2
sticky|comment your favorite||15
button|MESSAGE ME|letter|8
top|ASK ME ANYTHING|quest|0
pixel|TAP FOLLOW
toggle|FOLLOWING||0
cube|NEW HERE?;STAY A WHILE||9
script|follow along||2
battery|FAN BASE CHARGING||4
balloon|JOIN ME
blob|share the love||3
`);
lines('live',`
bug|LIVE;1.2K watching||3
third|YOUR NAME;Live from my kitchen||3
neon|LIVE NOW||0
finder|WE’RE LIVE
timer|10;STARTING SOON||4
goal|GIFT GOAL;64|gift|9
bulbs|LIVE TONIGHT||3
flip|LIVE AT 7 PM||1
toast|You’re live;Say hi to everyone|mic2|1
versus|TEAM RED;TEAM BLUE
eq|MUSIC ON
seal|LIVE FROM MY ROOM •;LIVE||3
glitch|GOING LIVE
rain|THANK YOU|gift|1
sign|JOIN THE LIVE||6
window|Live in progress;JOIN||3
side|ROSE GANG|tulip|5
date|TONIGHT;7 PM||4
tape|be right back||0
gold|TOP GIFTER||2
chat|is this live?;yes, hi!||4
stack|LIVE||3
cube|LIVE NOW;SAY HI;STAY A WHILE||3
slam|WE ARE LIVE||0
top|ASK ME LIVE|mic2|6
ticket|LIVE SHOW;FRONT ROW||12
battery|HYPE LEVEL||6
toggle|LIVE MODE||3
phone|LIVE CALL|y_wink|5
swash|starting now||3
pop|HELLO CHAT
wavyflag|BATTLE TIME||4
count|500;WATCHING NOW|y_star|4
spot|TONIGHT’S STAR
medal|MVP||3
marker|new viewers say hi||0
patch|MOD TEAM||5
button|JOIN LIVE||3
orbit|GOOD MORNING|sun|6
rays|LET’S GO!||7|z
list|Unbox it;Try it on;Give it away||12
slider|Hype check|flame|7
peel|Q&A TIME||8
script|good night||8
third|TODAY’S TOPIC;Five finds under $20||0
back|LIVE SHOPPING|bag|6
pixel|PLAYER 1 READY
search|ask me a question||4
bolt|SURPRISE!||6
lens|now showing||4
gauge|CHAT ENERGY||0
check|mic on||5
cross|spoilers||3
retro|Morning show
chrome|LIVE||0
arch|WELCOME IN;grab a seat|popcorn|0
tiles|ON AIR||2
letters|live gossip
wavy|HI EVERYONE||3
blob|say hi!||8
heart|thanks for the gift||9
toast|New gift;Someone sent a rose|gift|4
fill|HYPE TRAIN||7
photo|studio day|mic2|4
sticky|today: chat + unbox||6
timer|60;FLASH ROUND||7
bug|REC;Behind the scenes||1
candy|GAME NIGHT||2
ribbon|WINNER|cup|0
side|SNACK BREAK|popcorn|2
holo|SPECIAL GUEST
balloon|WELCOME
goal|ROAD TO 500 LIKES;45|heart|3
flip|NOW BOARDING||12
seal|BREAKING • JUST IN •;NEWS||0
third|JUST IN;The restock is real||9
sign|STAY FOR THE END||13
top|MOVIE NIGHT|clapper|5
cube|Q & A;ASK AWAY||15
rain|PARTY TIME|balloon|3
marker|live replay||4
slam|LAST ROUND||2
button|SEND A GIFT|gift|4
finder|BEHIND THE SCENES
bulbs|SHOWTIME||4
window|Chat is loading;WAIT||0
wavyflag|FINISH LINE||1
back|GAME ON|pad|2
swash|we’re back||14
count|3,2;AND ACTION|clapper|3
chat|play it again;one more time||9
neon|after hours||3
stack|TONIGHT||4
`.replace('3,2;AND ACTION','100;LIVES DONE'));
lines('say',`
bolt|WHAT?!||0
balloon|YAY
chrome|ICONIC||4
back|SAY WHAT|y_omg|1
chat|you good?;I need it||4
glitch|BRAIN ERROR
wavy|wheeeee||6
top|BESTIE|y_love|7
slam|I CAN’T EVEN||4
stack|HELP||2
retro|Oh honey
pop|HAHAHA
sticky|not me crying||9
window|Feelings overload;OK||9
fill|SOBBING||6
candy|YUMMY||0
neon|mood||1
tiles|BRUH||6
back|MIND BLOWN|bomb|0
heart|swoon||3
letters|no thanks
swash|big yikes||12
gauge|DRAMA LEVEL||3
slider|How shook are you?|omg|4
gold|PERIOD.||0
script|ugh, love||5
rays|TA-DAAA||8|z
rain|SO HAPPY|y_lol|6
side|NO CAP|cap2|1
orbit|DIZZY|star3|3
battery|SOCIAL BATTERY||5
marker|real talk||13
bolt|YIKES!||13
cube|WAIT;NO;YES||0
top|SPILL IT|coffee2|0
lens|sus||4
blob|awww||9
peel|MOOD||4
chat|it’s giving…;everything||9
wavy|la la la||8
slam|EXCUSE ME WHAT||1
tape|plot twist||2
spot|MAIN CHARACTER
pixel|GAME OVER
count|100%;THAT GIRL|crown|4
search|why am I like this||3
seal|CERTIFIED • ICON •;ICON||15
balloon|OOOH
back|LET HIM COOK|y_cool|2
eq|LOUDER
patch|OVERTHINKERS CLUB||0
toggle|DELULU MODE||9
button|DO IT||3
retro|Far out
script|chef’s kiss||0
check|understood||0
cross|not today||3
side|MY HEART|broken|10
sign|THIS. RIGHT HERE.||0
holo|VIBE CHECK
photo|my face rn|omg|7
stack|AGAIN||7
arch|OH SNAP;okay|bolt|0
flip|TELL ME MORE||14
candy|WOOHOO||1
heart|dead||1
rain|GOOSEBUMPS|bolt|3
fill|LOSING IT||9
medal|DRAMA QUEEN||9
gold|LEGEND||5
sticky|remind me why||0
top|BIG BRAIN|bulb|2
timer|5;TO CALM DOWN||0
`);
lines('trust',`
rate|SO WORTH IT
seal|TRIED • TESTED • LOVED •;YES||5
medal|MY FAVORITE||3
list|Easy to use;Looks good;Would rebuy||10
script|thank you so much||5
check|works for me||5
cross|not sponsored||3
back|THANK YOU|gift|7
count|30;DAYS OF USING IT|cal|5
chat|is it any good?;I bought it twice||5
photo|my honest take|y_cool|8
patch|REAL CUSTOMER||0
sticky|thanks, love you all||9
ribbon|EDITOR’S PICK|star3|0
tape|what I ordered||2
versus|ORDERED;ARRIVED
toast|Package delivered;Let’s open it|box|10
top|MY REVIEW|pencil|0
swash|honestly?||14
gold|THANK YOU||3
slider|My honest rating|star3|7
date|DAY;30||5
heart|grateful||4
lens|look closer||0
marker|no filter||1
side|TOP TIP|bulb|1
flip|DAY 1 VS DAY 30||1
rate|5 STARS FROM ME
sign|HOW I USE IT||8
bulbs|THANK YOU||9
window|Would I buy again?;YES||5
gauge|OBSESSION LEVEL||9
arch|MADE WITH LOVE;by a small shop|heart|7
ticket|HONEST REVIEW;NO SCRIPT||8
rain|THANKS A BUNCH|daisy|2
cube|STEP 1;STEP 2;STEP 3||4
tiles|THANKS||15
goal|HOW MUCH I’VE USED;75|bottle|0
side|VERIFIED BUYER|shield2|0
retro|Much love
blob|so grateful||5
finder|UNEDITED
top|FAN FAVORITE|cup|0
seal|SMALL BUSINESS • BIG HEART •;|heart|11
check|mom approved||9
photo|first look|box|4
wavy|thank youuu||5
count|4.9;MY RATING|star3|4
script|with love||7
marker|here’s the truth||3
patch|HANDMADE||13
balloon|THANKS!
peel|I TESTED IT||0
list|Pro: comfy;Pro: cute;Con: I want two||15
toast|Reminder;Tell them how good it is|bell|4
back|KEEPER|lock2|2
stack|HONEST||5
third|REAL REVIEW;I paid for this myself||5
rays|WINNER!||5|z
letters|thank you
pop|THANK YOU!
eq|HEAR ME OUT
candy|THANKS||2
tape|first impressions||8
sticky|note: buy a spare||6
orbit|100 THANKS|heart|6
swash|update time||4
neon|thank you||2
chrome|TOP RATED||0
slam|IT ACTUALLY WORKS||0
button|READ THE REVIEW||0
versus|BEFORE;AFTER
fill|TRUST LOADING||3
date|WEEK;1||0
holo|HOLY GRAIL
top|MY SECRET|key2|4
cross|no regrets||4
spot|THE RESULTS
pixel|QUEST COMPLETE
search|does it really work||9
wavyflag|APPROVED||5
battery|CONFIDENCE BOOST||4
side|DAILY ESSENTIAL|coffee2|11
bolt|TADA!||9
bug|Honest review||5
glitch|NO EDITS
sign|FULL REVIEW BELOW||12
timer|15;SECOND REVIEW||8
`);
STK.kit.count=()=>Object.fromEntries(STK.cats.map(([k])=>[k,A.filter(s=>s.cat===k).length]));
})();

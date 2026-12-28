// Emotes, 3D things and shapes, second batch.
(()=>{
const {TAU,sin,cos,abs,min,max,floor,PI,C,eo,ei,eb,el,rnd,mod,PARTS,P0,Y0,im,W,fit,block,tx,bl,bx,rr,lg,mix,dk,lt,al,ink,lay,shine,GOLD,burst,soft,shd,parts,pth,brush,curve,starP,sparkP,dots,LI,BG,AN,RU,MK,CB,NU,SM,SK,DG,AB,TN,BA,KN,PK,RD,YE,K,WH,GR,BL,add,A,heartP,box,line,stripes}=STK.kit;
// How a picture moves: [x, y, turn, stretch x, stretch y]
const M={
bounce:L=>{let h=abs(sin(L*3.2)),q=h<.15?.94:1;return[0,5-h*11,0,2-q,q]},sway:L=>[sin(L*2)*2,0,sin(L*2)*.12,1,1],tilt:L=>{let q=eo(C((mod(L,2.6)-.4)*3))-eo(C((mod(L,2.6)-1.9)*3));return[0,0,.22*q,1,1]},
float:L=>[0,sin(L*2)*4,sin(L*1.3)*.05,1,1],nod:L=>{let q=sin(L*3.4);return[0,q*3,0,1,1-.03*q]},breathe:L=>{let q=sin(L*1.7);return[0,-q,0,1+.025*q,1+.045*q]},lean:L=>[sin(L*1.6)*4,0,sin(L*1.6)*.2,1,1],
look:L=>{let q=mod(L,2.8),d=q<1?-1:q<1.2?-1+(q-1)*10:q<2.5?1:1-(q-2.5)/.3*2;return[d*4,0,d*.06,1-.03*abs(d),1]},kiss:L=>{let q=sin(C(mod(L,1.6)*2)*PI);return[0,0,-.06*q,1+.08*q,1+.08*q]},wobble:L=>[sin(L*5)*3,0,sin(L*5+1)*.16,1+.04*sin(L*10),1-.04*sin(L*10)],
spin:L=>{let p=mod(L,2.6);return[0,0,p<1.1?eo(p/1.1)*TAU:0,1,1]},pop:L=>{let p=mod(L,2.2),k=.8+.2*el(p/.7);return[0,0,0,k,k]},shake:L=>{let q=mod(L,1.8)<1.1?1:.25;return[sin(L*52)*1.8*q,cos(L*44)*1.1*q,sin(L*38)*.03*q,1,1]},shiver:L=>[sin(L*60)*.9,0,0,1,1],
still:L=>{let p=mod(L,3.2),q=p<.16?sin(p/.16*PI):0;return[0,q*2,0,1,1-.06*q]},sink:L=>{let q=.5-.5*cos(L*1.6);return[0,q*6,q*.05,1+.03*q,1-.05*q]},heave:L=>{let q=max(0,sin(L*4));return[0,q*4,0,1+q*.05,1-q*.08]},lift:L=>{let q=ei(.5-.5*cos(L*3.6));return[sin(L*40)*.7*q,-q*8+3,0,1-.03*q,1+.05*q]},bop:L=>[sin(L*3)*3,abs(sin(L*6))*-3,sin(L*3)*.14,1,1],
swing:L=>[sin(L*2.3)*5,abs(sin(L*2.3))*-1.5,-sin(L*2.3)*.2,1,1],hop:L=>{let p=mod(L,1.5),h=p<.6?sin(p/.6*PI):0,q=p>.6&&p<.8?sin((p-.6)*5*PI):0;return[0,4-h*18,h*.12*(floor(L/1.5)%2?1:-1),1+q*.09,1-q*.11]},roll:L=>{let q=sin(L*1.5);return[q*15,0,q*1.3,1,1]},
drop:L=>{let p=mod(L,2.8),y=p<.45?-80*(1-ei(p/.45)):0,q=p>.45?sin(C((p-.45)*2.6)*PI*2)*(1-C((p-.45)*2.6)):0;return[0,y,0,1+q*.14,1-q*.14]},flip:L=>{let p=mod(L,2.4),k=p<.9?cos(eo(p/.9)*TAU):1;return[0,0,0,k,1]},drive:L=>{let q=mod(L,3.6),x=q<.7?-80*(1-eo(q/.7)):q>2.9?90*ei((q-2.9)/.7):0;return[x,sin(L*24)*.7,q<.7?-.05*(1-q/.7):q>2.9?-.08:0,1,1]},
fly:L=>[sin(L*1.2)*13,sin(L*2.4)*8,cos(L*1.2)*.25,1,1],flap:L=>[sin(L*1.4)*5,sin(L*2.8)*5,sin(L*1.4)*.1,.72+.28*cos(L*9),1],ring:L=>[0,0,mod(L,1.7)<.9?sin(L*46)*.12:0,1,1],stamp:L=>{let p=mod(L,2.4),k=p<.22?1.7-.7*ei(p/.22):1;return[p>.22&&p<.4?sin(p*80)*1.5:0,0,0,k,k]},tip:L=>{let q=eo(C((mod(L,3)-.5)*2))-eo(C((mod(L,3)-2)*2.5));return[-3*q,q*2,-.55*q,1,1]},turnon:L=>{let p=mod(L,2.2);return[0,0,0,1+.05*(p>.4&&p<.6),1+.05*(p>.4&&p<.6)]}};
// Little things that fly off it.
const pt=(name,n,life,fn)=>(g,L)=>parts(n,L,life,(i,p)=>{let [x,y,w,r]=fn(i,p);im(g,name,x,y,w,{r,a:min(1,sin(p*PI)*2)})});
const up=(i,p)=>[(i%2?1:-1)*(22+rnd(i)*20)+sin(p*6+i)*3,14-p*58,17*sin(p*PI)+3,sin(p*5+i)*.3];
const dot=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,max(0,r),0,TAU);g.fill()};
const Q={
heart:pt('heart',5,1.8,up),star:pt('star3',5,1.9,up),coin:pt('coin',6,1.5,(i,p)=>[(i%2?1:-1)*(26+rnd(i)*18),-50+p*100,16,p*4]),bolt:pt('bolt',4,1.2,(i,p)=>[(rnd(i)-.5)*88,(rnd(i+4)-.5)*70,20*sin(p*PI),.2]),fire:pt('flame',6,1.1,(i,p)=>[(rnd(i)-.5)*70,-18-p*28,20*(1-p)+4,0]),drop:pt('drop',6,1,(i,p)=>{let d=i%2?1:-1;return[d*(30+p*20),-18-30*p+50*p*p,10,d*.6]}),
note:pt('note2',4,2,(i,p)=>[(i%2?1:-1)*(34+sin(p*7)*5),14-p*56,17,sin(p*6)*.3]),bub:(g,L)=>parts(8,L,2.4,(i,p)=>{let x=(rnd(i)-.5)*86+sin(p*7+i)*3,y=36-p*84,r=2+rnd(i+3)*4;g.globalAlpha=min(1,sin(p*PI)*2);dot(g,x,y,r,'rgba(190,235,255,.55)');line(g,.8,'rgba(255,255,255,.95)');g.stroke();dot(g,x-r*.35,y-r*.35,r*.25,'#fff')}),
spark:(g,L)=>parts(5,L,1.7,(i,p)=>{g.fillStyle='#fff6c9';sparkP(g,(i%2?1:-1)*(33+rnd(i)*12),(rnd(i+5)-.5)*84,10*sin(p*PI));g.fill()}),
spark2:(g,L)=>{let p=C(mod(L,2.2)/.7);if(p<1)for(let i=0;i<12;i++){let a=i*TAU/12+.1,r=34+p*15;line(g,2.6,al(i%2?YE:'#ffffff',1-p));g.beginPath();g.moveTo(cos(a)*r,sin(a)*r);g.lineTo(cos(a)*(r+7*(1-p)),sin(a)*(r+7*(1-p)));g.stroke()}},
conf:(g,L)=>parts(16,L,2,(i,p)=>{g.save();g.translate((rnd(i)-.5)*94,-48+p*98);g.rotate(p*9+i);g.scale(1,cos(p*14+i));g.fillStyle=['#ffd21a','#19c8c0','#8b46ff','#ff5a36','#2c8dff',PK][i%6];g.fillRect(-2.4,-1.3,4.8,2.6);g.restore()}),
snow:(g,L)=>parts(14,L,3,(i,p)=>{g.globalAlpha=min(1,sin(p*PI)*3);dot(g,(rnd(i)-.5)*94+sin(p*6+i)*4,-48+p*96,1.2+rnd(i+2)*1.6,'#fff')}),
steam:(g,L)=>parts(8,L,.9,(i,p)=>{let d=i%2?1:-1;dot(g,d*(34+p*16),-20-p*10,3+p*5,`rgba(245,240,248,${.9*(1-p)})`)}),
puff:(g,L)=>parts(6,L,1.6,(i,p)=>dot(g,(rnd(i)-.5)*18+sin(p*5+i)*4,-24-p*24,2.4+p*4,`rgba(245,240,248,${.75*sin(p*PI)})`)),
z:(g,L)=>parts(3,L,2.4,(i,p)=>{let z=8+p*13;g.globalAlpha=min(1,sin(p*PI)*2);tx(g,'Z',24+p*18+sin(p*6)*3,-14-p*30,z,LI,'#8ec5ff',{st:K,sw:z*.26})}),
quest:(g,L)=>parts(3,L,2,(i,p)=>{let z=17*sin(p*PI);if(z>1)tx(g,'?',(i%3-1)*32,-34-p*8,z,LI,'#fff',{st:K,sw:z*.28})}),
bang:(g,L)=>{let k=el(mod(L,1.8)/.6);for(const d of [-1,1]){g.save();g.translate(d*40,-30);g.rotate(d*.25);g.scale(k,k);tx(g,'!',0,0,25,LI,'#ff3b30',{st:K,sw:6});g.restore()}},
broken:pt('broken',3,1.9,(i,p)=>[(i%3-1)*32,-22-p*20,19*sin(p*PI),sin(p*7)*.3]),
glow:(g,L)=>{let q=.6+.4*sin(L*3);for(let i=0;i<12;i++){let a=i*TAU/12+L*.3;line(g,2.4,al('#ffe27a',.9*q));g.beginPath();g.moveTo(cos(a)*41,sin(a)*41-4);g.lineTo(cos(a)*(44+3*q),sin(a)*(44+3*q)-4);g.stroke()}},
wave:(g,L)=>{for(let i=0;i<3;i++){let p=mod(L*.9+i/3,1);line(g,2.4,al('#ffffff',1-p));g.beginPath();g.arc(0,0,36+p*13,-.7,.7);g.stroke();g.beginPath();g.arc(0,0,36+p*13,PI-.7,PI+.7);g.stroke()}},
road:(g,L)=>{for(let i=0;i<4;i++){let x=46-mod(L*70+i*27,108);line(g,2.2,'rgba(255,255,255,.85)');g.beginPath();g.moveTo(x,38+i%2*4);g.lineTo(x+11,38+i%2*4);g.stroke()}},
flash:(g,L)=>{let p=mod(L,2.2);if(p<.3){let k=sin(p/.3*PI);g.fillStyle='#fff';g.globalAlpha=k;sparkP(g,12,-14,34*k);g.fill()}}};
Object.assign(M,{});
const move=(g,n,m,q,w)=>(L=>{});
const mk=(n,m,q,w)=>(g,s,L)=>{let [x,y,r,a,b]=M[m](L);const back=/^(glow|road|wave|heart|star|coin|spark|fire|bolt|note|bub)$/.test(q);if(q&&back){g.save();Q[q](g,L);g.restore()}im(g,n,x,y+(s.dy||0),w,{r,sx:a,sy:b});if(q&&!back){g.save();Q[q](g,L);g.restore()}};
const slot=n=>PARTS[n]?.map((_,i)=>n+(i?'/'+i:''));

// ---------- Emotes
const FC={devil:'#e6152c',rage:'#e6152c',angry:'#ff5a1f',sick:'#9bd33c',gross:'#ffd21a',cold:'#58b4ff',sad:'#58b4ff',night:'#8b7bff',sleep:'#8b7bff',vamp:'#cdb8ff',ninja:'#ffd21a',catface:'#ff9a3d',bunny:'#ffb3d9',hot:'#ff6a2b',fever:'#ff5a36',lit:'#ff9a1f',santa:'#ffcf9e',towel:'#ffb48a',spa:'#ffb3d9',mask:'#ff9ac4',vr:'#19c8c0',gamer:'#c8ff3d',heartbreak:'#8b7bff',tired:'#7fd1c7',bored:'#b9a8ff',bleh:'#a6d92e',king:'#8b46ff',mindblown:'#ffd21a',focus:'#ff7a1a',mwah:P0,kissy:'#ff8fc0',hearts:P0,flirt:P0,queen:P0,love:P0,bow:'#ff8fc0'};
(window.STK_FACES||[]).forEach(([id,n,m,q],i)=>{let a='f_'+id,sl=slot(a);add('emote','e-'+id,n,null,sl?sl.map((x,j)=>j?PARTS[a][j][0]:FC[id]||Y0):[],mk(a,m,q,105),{slots:sl,dy:3})});

// ---------- 3D things
`lipstick|Lipstick|sway|spark
polish|Nail polish|tip|
perfume|Perfume|pop|bub
serum|Serum|float|spark
cream|Face cream|bounce|
mascara|Mascara|swing|
brush|Makeup brush|swing|spark
mirror|Hand mirror|tilt|flash
soap|Soap|sway|bub
palette2|Eyeshadow palette|flip|spark
tee|T-shirt|swing|
dress|Dress|swing|spark
sneaker|Sneaker|hop|
heel|High heel|tilt|spark
cap2|Baseball cap|drop|
purse|Handbag|bounce|
shades|Sunglasses|drop|flash
ring|Ring|float|flash
watch|Watch|sway|
hanger|Hanger|swing|
phone|Phone|ring|
laptop|Laptop|float|
headphones|Headphones|bop|note
buds|Earbuds|float|note
pad|Game controller|shiver|spark
bulb|Bright idea|pop|glow
battery|Battery|turnon|bolt
mic2|Microphone|sway|note
ringlight|Ring light|still|glow
clapper|Clapper|stamp|
tv|Little TV|wobble|
film|Film strip|sway|
coffee2|Coffee to go|breathe|puff
boba|Bubble tea|bounce|
pizza|Pizza slice|sway|
burger|Burger|bounce|
donut|Donut|roll|
cookie|Cookie|roll|
icecream|Ice cream|swing|
cake|Birthday cake|pop|conf
avocado|Avocado|wobble|
strawberry|Strawberry|hop|
cherry|Cherries|swing|
lemon|Lemon|roll|
egg|Fried egg|wobble|
fries|Fries|bounce|
bottle|Water bottle|sway|drop
popcorn|Popcorn|shiver|
lolly|Lollipop|spin|
candle|Candle|breathe|puff
plant|House plant|breathe|
key2|Key|swing|flash
house|Little house|pop|
spray|Spray bottle|tip|drop
umbrella|Umbrella|sway|drop
sun|Sun|spin|glow
moon|Moon|float|star
cloud2|Cloud|fly|
rainbow|Rainbow|pop|spark
daisy|Daisy|spin|
tulip|Tulip|sway|heart
cactus|Cactus|wobble|
snow|Snowflake|roll|snow
clover|Lucky clover|sway|spark
paw|Paw print|stamp|
butterfly|Butterfly|flap|
balloon|Balloon|float|
popper|Party popper|pop|conf
disco|Disco ball|sway|spark
medal|Medal|swing|flash
letter|Love letter|flip|heart
broken|Broken heart|shiver|
bomb|Bomb|shake|fire
ghost|Ghost|fly|
alien|Alien|float|star
robot|Robot|look|bolt
wand|Magic wand|swing|star
dice|Dice|spin|
piggy|Piggy bank|hop|coin
truck|Delivery truck|drive|road
shop|Little shop|bounce|
moneybag|Money bag|drop|coin
magnet|Magnet|shiver|coin
target|On target|stamp|
globe|Globe|spin|
plane|Paper plane|fly|
car|Car|drive|road
suitcase|Suitcase|hop|`.split('\n').forEach(l=>{let [a,n,m,q]=l.split('|'),sl=slot(a);add('thing','t-'+a,n,null,sl?PARTS[a].map(x=>x[0]):[],mk(a,m,q,88),{slots:sl})});

// ---------- Drawn by hand: a smooth line through the points, one stroke after the other
const sp=pts=>t=>{let n=pts.length-1,x=min(n-1e-6,t*n),i=floor(x),f=x-i,p=k=>pts[max(0,min(n,k))],h=j=>{let a=p(i-1)[j],b=p(i)[j],c=p(i+1)[j],d=p(i+2)[j];return .5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f*f*f)};return[h(0),h(1)]};
const ln=(a,b)=>t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];const poly=(...p)=>{let q=[];for(let i=1;i<p.length;i++)q.push([p[i-1],p[i]]);return t=>{let x=min(q.length-1e-6,t*q.length),i=floor(x);return ln(...q[i])(x-i)}};
const circ=(x,y,rx,ry=rx,a0=-2,tn=1.05)=>t=>{let a=a0+t*TAU*tn;return[x+cos(a)*rx*(1+.03*t),y+sin(a)*ry]};
const doodle=(id,n,c,w,st,o={})=>add('shape','s-'+id,n,o.t||null,[c],(g,s,L)=>{let p=mod(L,o.P||3),T=o.T||.9,k=1+.02*sin(L*4);g.scale(k,k);if(o.r)g.rotate(o.r*sin(L*2));let len=st.map(f=>{let l=0,a=f(0);for(let i=1;i<=12;i++){let b=f(i/12);l+=Math.hypot(b[0]-a[0],b[1]-a[1]);a=b}return l+8}),tot=len.reduce((a,b)=>a+b),at=0;st.forEach((f,i)=>{brush(g,curve(f,max(8,Math.round(len[i]/2.2))),(p/T-at/tot)/(len[i]/tot),w,s.c[0]);at+=len[i]});if(s.t[0]){let b=block(g,s.t[0],o.tw||50,o.th||28,CB,2);bx(g,b,CB,s.c[0],{},o.tx||0,o.ty||0)}},{die:'#ffffff'});
doodle('under2','Double underline',PK,5.5,[sp([[-42,-6],[-10,-10],[40,-8]]),sp([[-34,8],[0,4],[32,7]])]);
doodle('zig','Zigzag underline','#8b46ff',5,[poly([-42,0],[-30,-9],[-20,7],[-8,-9],[3,7],[15,-9],[26,7],[41,-7])]);
doodle('scrib','Scribble out',RD,5.5,[poly([-38,-14],[36,-22],[-36,-4],[38,-10],[-34,8],[36,4],[-32,20],[34,16])]);
doodle('x','Cross it out',RD,9,[sp([[-28,-30],[-2,2],[30,30]]),sp([[29,-31],[2,-2],[-29,31]])],{T:.5});
doodle('tick','Check it','#0fbf5f',9,[sp([[-34,2],[-22,12],[-12,26],[0,4],[36,-30]])],{T:.45});
doodle('star','Doodle star',YE,5.5,[poly([-22,32],[0,-36],[23,32],[-35,-9],[36,-10],[-22,32])],{r:.1});
doodle('heart2','Doodle heart',PK,6,[sp([[0,-12],[-12,-31],[-34,-24],[-34,0],[0,34]]),sp([[0,-12],[13,-31],[35,-23],[33,1],[0,34]])],{r:.08});
doodle('spiral','Spiral','#2c8dff',5,[t=>{let a=t*TAU*3.2,r=3+t*35;return[cos(a)*r,sin(a)*r]}],{r:.3});
doodle('crown','Doodle crown',YE,5.5,[poly([-34,24],[-38,-16],[-17,4],[0,-28],[17,4],[38,-16],[34,24],[-34,24])],{r:.08});
doodle('zap','Doodle bolt',YE,6,[poly([12,-38],[-20,4],[2,4],[-12,38],[22,-8],[0,-8],[12,-38])]);
doodle('smile','Doodle smiley','#ff7a1a',5,[circ(0,0,36),ln([-12,-14],[-12,-4]),ln([13,-14],[13,-4]),sp([[-18,10],[0,22],[19,9]])]);
doodle('flower','Doodle flower','#8b46ff',4.8,[t=>{let a=t*TAU-1.57,r=25+11*cos(t*TAU*5);return[cos(a)*r,sin(a)*r]},circ(0,0,8)],{r:.2});
doodle('sun','Doodle sun','#ff9a1f',5,[circ(0,0,17),...[0,1,2,3,4,5,6,7].map(i=>ln([cos(i*PI/4)*26,sin(i*PI/4)*26],[cos(i*PI/4)*39,sin(i*PI/4)*39]))],{r:.15});
doodle('bang','Doodle exclamation',RD,9,[sp([[2,-38],[1,-10],[-1,14]]),circ(-1,32,1.6)],{T:.4,r:.12});
doodle('ask','Doodle question','#2c8dff',8,[sp([[-20,-18],[-12,-36],[12,-36],[20,-18],[2,-2],[0,14]]),circ(0,32,1.6)],{T:.6,r:.12});
doodle('astr','Asterisk',PK,7,[ln([0,-32],[0,32]),ln([-28,-16],[28,16]),ln([28,-16],[-28,16])],{T:.5,r:.25});
doodle('boxit','Box it',RD,4.6,[poly([-40,-23],[40,-26],[41,24],[-41,26],[-40,-26])],{t:['THIS'],tw:62,th:32});
doodle('cloud','Doodle cloud','#2c8dff',5,[sp([[-26,22],[-42,12],[-34,-8],[-20,-10],[-10,-28],[14,-26],[20,-10],[38,-8],[41,12],[26,22],[-26,22]])],{r:.05});
doodle('brack','Brackets','#17131c',5.5,[sp([[-30,-32],[-40,-28],[-38,-6],[-45,0],[-38,6],[-40,28],[-30,32]]),sp([[30,-32],[40,-28],[38,-6],[45,0],[38,6],[40,28],[30,32]])],{t:['add words'],tw:58});
doodle('sq','Squiggle','#19c8c0',6,[t=>[-41+t*82,sin(t*TAU*3)*13]]);
doodle('inf','Forever loop',PK,6,[t=>{let a=t*TAU,d=1+sin(a)**2;return[40*cos(a)/d,40*sin(a)*cos(a)/d*1.15]}]);
doodle('lines','Pop lines',YE,6.5,[ln([-14,24],[-34,8]),ln([-6,12],[-14,-20]),ln([8,12],[16,-20]),ln([16,24],[36,8])],{T:.45,P:1.6});
// Arrows
doodle('loop','Loop arrow','#2c8dff',5.5,[sp([[-40,-22],[-16,-4],[6,2],[10,-20],[-6,-22],[-6,4],[14,22],[36,24]]),poly([24,13],[38,24],[24,35])]);
doodle('swoop','Swoop arrow',RD,6,[sp([[-34,30],[-36,-8],[-10,-28],[30,-20]]),poly([18,-34],[33,-19],[17,-6])]);
doodle('down','Down here','#8b46ff',6.5,[sp([[4,-38],[-4,-12],[1,34]]),poly([-17,18],[1,36],[18,16])]);
doodle('uturn','Go back','#ff7a1a',6,[sp([[32,30],[36,-6],[10,-26],[-20,-18],[-28,10]]),poly([-42,-2],[-28,13],[-13,0])]);
doodle('twist','Wiggle arrow','#0fbf5f',5.5,[t=>[-40+t*72,sin(t*TAU*2.2)*11*(1-t*.6)],poly([20,-14],[36,1],[21,15])]);
const S=(id,n,t,c,draw,o)=>add('shape','s-'+id,n,t,c,draw,o);
const arr=(g,w,h,hw,hl)=>{g.beginPath();g.moveTo(-w,-h);g.lineTo(w-hl,-h);g.lineTo(w-hl,-hw);g.lineTo(w,0);g.lineTo(w-hl,hw);g.lineTo(w-hl,h);g.lineTo(-w,h);g.closePath()};
S('block','3D arrow',null,[PK],(g,s,L)=>{g.translate(sin(L*4)*4,0);for(let i=8;i>0;i--){g.save();g.translate(0,i);arr(g,40,11,27,32);line(g,5,dk(s.c[0],.4));g.stroke();g.restore()}arr(g,40,11,27,32);g.fillStyle=lg(g,-26,26,lt(s.c[0],.5),s.c[0]);g.fill();line(g,5,lt(s.c[0],.12));g.stroke();g.globalAlpha=.6;line(g,2,'#fff');g.beginPath();g.moveTo(-38,-9);g.lineTo(9,-9);g.stroke()});
S('chev','Moving chevrons',null,[YE],(g,s,L)=>{for(let i=0;i<4;i++){let q=.5+.5*sin(L*6-i*1.1);line(g,8.5,K);const go=()=>{g.beginPath();g.moveTo(-36+i*20,-19);g.lineTo(-21+i*20,0);g.lineTo(-36+i*20,19);g.stroke()};go();line(g,5,mix(dk(s.c[0],.62),s.c[0],q));go()}});
S('dash','Dotted arrow',null,[WH],(g,s,L)=>{let f=t=>[-38+t*68,20-34*sin(t*PI*.8)];for(const [w,c] of [[8.5,K],[4.6,s.c[0]]]){line(g,w,c);g.setLineDash([.1,9]);g.lineDashOffset=-L*14;pth(g,curve(f,40),1);g.stroke();g.setLineDash([]);g.beginPath();g.moveTo(26,-9);g.lineTo(33,5);g.lineTo(38,-9);g.stroke()}});
S('neonarrow','Neon arrow',null,['#3fd8ff'],(g,s,L)=>{let k=g.getTransform().a;for(let i=0;i<3;i++){let on=floor(L*4)%4>i;g.save();g.translate(-22+i*20,0);if(on){g.shadowColor=s.c[0];g.shadowBlur=8*k}line(g,5,on?s.c[0]:mix(s.c[0],'#1a1022',.7));g.beginPath();g.moveTo(-14,-24);g.lineTo(8,0);g.lineTo(-14,24);g.stroke();g.shadowBlur=0;if(on){line(g,2,'#fff');g.stroke()}g.restore()}});
S('up','Going up',null,['#0fbf5f'],(g,s,L)=>{for(let i=0;i<4;i++){let h=(12+i*16)*eo((mod(L,3)-i*.15)/.4);box(g,-40+i*20,38-h,15,h,3,al(s.c[0],.45+.15*i))}shd(g,()=>{line(g,6.5,s.c[0]);pth(g,[[-38,8],[-14,-8],[4,-4],[32,-34]],(mod(L,3)-.4)/.6);g.stroke();if(mod(L,3)>1){g.beginPath();g.moveTo(16,-36);g.lineTo(34,-36);g.lineTo(34,-18);g.stroke()}})});
S('both','This to that',null,['#ff7a1a'],(g,s,L)=>{let k=1+.09*sin(L*4);g.scale(k,1);shd(g,()=>{g.beginPath();[[-44,0],[-24,-22],[-24,-9],[24,-9],[24,-22],[44,0],[24,22],[24,9],[-24,9],[-24,22]].forEach(p=>g.lineTo(...p));g.closePath();g.fillStyle=s.c[0];g.fill();line(g,4,s.c[0]);g.stroke()})});
S('spinarrow','Do it again',null,['#19c8c0'],(g,s,L)=>{g.rotate(-eo(C(mod(L,2)/1.2))*TAU);shd(g,()=>{for(const a of [0,PI]){g.save();g.rotate(a);line(g,8,s.c[0]);g.beginPath();g.arc(0,0,30,.35,PI-.5);g.stroke();g.fillStyle=s.c[0];g.beginPath();g.moveTo(17,11);g.lineTo(42,13);g.lineTo(31,-8);g.closePath();line(g,3,s.c[0]);g.fill();g.stroke();g.restore()}})});
S('pinhere','Right here pin',['HERE'],[RD,WH],(g,s,L)=>{let h=abs(sin(L*3))*9;g.fillStyle='rgba(20,0,12,.3)';g.beginPath();g.ellipse(0,41,14-h*.6,3.4,0,0,TAU);g.fill();g.translate(0,-h);shd(g,()=>{g.beginPath();g.moveTo(0,40);g.bezierCurveTo(-10,20,-31,10,-31,-12);g.arc(0,-12,31,PI,0);g.bezierCurveTo(31,10,10,20,0,40);g.fillStyle=lg(g,-43,40,lt(s.c[0],.3),s.c[0]);g.fill()});let b=block(g,s.t[0],50,22,LI,2);bx(g,b,LI,s.c[1],{},0,-12)});
// ---------- Plates with your words
const plate=(id,n,t,c,path,o={})=>S(id,n,[t],c,(g,s,L)=>{let k=eb(C(mod(L,4)/.35)),r=(o.rot||.03)*sin(L*2);g.rotate(r);g.scale(k,k);if(o.spin){g.save();g.rotate(L*o.spin)}shd(g,()=>{path(g,L);g.fillStyle=o.flat?s.c[0]:lg(g,-42,42,lt(s.c[0],.28),s.c[0]);if(o.ls){line(g,o.ls,s.c[0]);g.stroke()}g.fill()});if(s.c[2]){path(g,L,.88);line(g,1.6,s.c[2]);g.stroke()}if(o.spin)g.restore();let b=block(g,s.t[0]||' ',o.w||66,o.h||36,o.f||RU,3);bx(g,b,o.f||RU,s.c[1],{},o.x||0,o.y||0)});
const gon=(n,r,a0=-PI/2)=>(g,L,k=1)=>{g.beginPath();for(let i=0;i<n;i++)g.lineTo(cos(a0+i*TAU/n)*r*k,sin(a0+i*TAU/n)*r*k);g.closePath()};
plate('rect','Rectangle','your words',['#2c8dff',WH],(g)=>rr(g,-44,-24,88,48,2),{w:76,h:34,flat:1});
plate('round','Rounded box','your words',['#ffd21a',K,K],(g,L,k=1)=>rr(g,-44*k,-26*k,88*k,52*k,14),{w:72,h:32});
plate('pill','Pill','your words',['#8b46ff',WH],(g)=>rr(g,-45,-17,90,34,17),{w:72,h:21});
plate('circlep','Circle','your words',['#19c8c0',K,WH],(g,L,k=1)=>{g.beginPath();g.arc(0,0,42*k,0,TAU)},{w:54,h:36});
plate('tri','Triangle','oh!',['#ff7a1a',K],gon(3,42),{w:40,h:26,y:9,ls:7});
plate('dia','Diamond','caution',['#ffd21a',K,K],gon(4,43),{w:54,h:28,ls:5});
plate('hexa','Hexagon','your words',['#1434e0','#ffe9c9','#ffe9c9'],gon(6,42,0),{w:52,h:32,ls:4});
plate('octo','Octagon','stop!',['#e6152c',WH,WH],gon(8,43,PI/8),{w:62,h:36});
plate('starp','Star','wow',['#ffd21a',K],(g)=>starP(g,0,4,44,.56),{w:42,h:22,y:4,ls:5,rot:.12,f:LI});
plate('heartp','Heart','xoxo',['#f5142d',WH],(g)=>heartP(g,0,2,40),{w:56,h:26,y:-3,f:BG,rot:.08});
plate('burstp','Starburst','new!',['#ff5a36',WH],(g)=>burst(g,16,45,.82),{w:56,h:32,f:LI,rot:.12});
plate('flowerp','Flower','hello',['#cdb8ff','#2b0b66'],(g)=>soft(g,8,37,7),{w:52,h:32,f:BG,rot:.18});
plate('cloudp','Cloud','daydream',['#ffffff','#1434e0'],(g)=>{g.beginPath();for(const [x,y,r] of [[-26,8,17],[-12,-10,19],[14,-12,21],[29,7,16],[2,12,20]]){g.moveTo(x+r,y);g.arc(x,y,r,0,TAU)}},{w:62,h:28,y:1,f:BG,flat:1});
plate('think','Thought bubble','hmm…',['#ffffff',K],(g,L)=>{g.beginPath();for(const [x,y,r] of [[-24,-8,18],[-8,-20,19],[16,-19,20],[28,-5,16],[4,-2,21],[-26,24,6],[-36,35,3.6]]){let q=r<7?r+.7*sin(L*4+r):r;g.moveTo(x+q,y);g.arc(x,y,q,0,TAU)}},{w:58,h:28,y:-10,f:CB,flat:1});
plate('shout','Shout bubble','hey!!',['#c8ff3d',K],(g)=>{g.beginPath();for(let i=0;i<26;i++){let a=i*TAU/26,r=i%2?.76:1;g.lineTo(cos(a)*45*r,sin(a)*33*r-5);if(i===8){g.lineTo(-22,42)}}g.closePath()},{w:56,h:30,y:-5,f:BA,flat:1});
plate('bubble2','Round bubble','tell me more',['#0a9a4c',WH],(g)=>{g.beginPath();g.ellipse(0,-5,44,29,0,.62,TAU+.38);g.lineTo(38,38);g.closePath()},{w:66,h:32,y:-5});
plate('tagp','Arrow label','this one',['#17131c','#c8ff3d'],(g)=>{g.beginPath();g.moveTo(-44,-18);g.lineTo(26,-18);g.lineTo(44,0);g.lineTo(26,18);g.lineTo(-44,18);g.lineTo(-34,0);g.closePath()},{w:58,h:22,x:-1,flat:1});
plate('slant','Slanted box','fast & easy',['#ff5a36',WH],(g)=>{g.beginPath();g.moveTo(-34,-19);g.lineTo(45,-19);g.lineTo(34,19);g.lineTo(-45,19);g.closePath()},{w:62,h:26,f:AN});
plate('shieldp','Shield','trusted',['#1434e0',WH,'#ffd21a'],(g,L,k=1)=>{g.save();g.scale(k,k);g.beginPath();g.moveTo(0,-44);g.lineTo(37,-31);g.quadraticCurveTo(40,20,0,45);g.quadraticCurveTo(-40,20,-37,-31);g.closePath();g.restore()},{w:48,h:28,y:-4});
plate('archp','Archway','welcome',['#ffb48a','#5a1400','#5a1400'],(g,L,k=1)=>{g.save();g.scale(k,k);g.beginPath();g.moveTo(-32,42);g.lineTo(-32,-8);g.arc(0,-8,32,PI,0);g.lineTo(32,42);g.closePath();g.restore()},{w:42,h:36,y:6,f:BG});
plate('tab','Folder','open me',['#ffd21a',K],(g)=>{g.beginPath();g.roundRect(-42,-34,36,22,[7,7,0,0]);g.roundRect(-42,-24,84,56,[0,7,7,7])},{w:70,h:36,y:4,flat:1});
plate('plus','Plus','extra',['#0fbf5f',WH],(g)=>{g.beginPath();[[-15,-42],[15,-42],[15,-15],[42,-15],[42,15],[15,15],[15,42],[-15,42],[-15,15],[-42,15],[-42,-15],[-15,-15]].forEach(p=>g.lineTo(...p));g.closePath()},{w:70,h:20,ls:5});
plate('egg','Soft blob','soft',['#ff9ac4','#5a0a2c'],(g,L)=>{g.beginPath();for(let i=0;i<=70;i++){let a=i/70*TAU,r=1+.08*sin(a*2+L)+.05*sin(a*3-L*1.7);g.lineTo(cos(a)*41*r,sin(a)*35*r)}g.closePath()},{w:62,h:34,f:BG});
plate('ziggy','Zigzag box','snack time',['#19c8c0',K],(g)=>{g.beginPath();for(let i=0;i<=16;i++)g.lineTo(-44+i*5.5,-24-(i%2)*5);for(let i=16;i>=0;i--)g.lineTo(-44+i*5.5,24+(i%2)*5);g.closePath()},{w:74,h:34,flat:1});
// ---------- Empty frames to put around something
S('fr-dash','Marching frame',null,[WH],(g,s,L)=>{for(const [w,c] of [[6,K],[3,s.c[0]]]){line(g,w,c);g.setLineDash([9,8]);g.lineDashOffset=-L*18;rr(g,-41,-41,82,82,12);g.stroke()}g.setLineDash([])});
S('fr-neon','Neon frame',null,['#ff4fa0','#3fd8ff'],(g,s,L)=>{let k=g.getTransform().a,e=g.createConicGradient(L*1.6,0,0);[0,1,0,1,0].forEach((c,i)=>e.addColorStop(i/4,s.c[c]));g.save();g.shadowColor=s.c[floor(L)%2];g.shadowBlur=9*k;line(g,5,e);rr(g,-39,-39,78,78,16);g.stroke();g.restore();line(g,1.6,'#fff');rr(g,-39,-39,78,78,16);g.stroke()});
S('fr-photo','Photo frame',['the good part'],[WH,K],(g,s,L)=>{g.rotate(sin(L*1.8)*.04);shd(g,()=>lay(g,q=>{box(q,-36,-43,72,86,3,s.c[0]);q.globalCompositeOperation='destination-out';rr(q,-30.5,-37.5,61,60,2);q.fill()}));let b=block(g,s.t[0],60,14,CB,1);tx(g,b.l[0],0,32.5,b.z,CB,s.c[1])});
S('fr-browser','Browser frame',['yoursite.com'],['#8b46ff',WH],(g,s,L)=>{lay(g,q=>{box(q,-44,-37,88,74,6,s.c[0]);q.globalCompositeOperation='destination-out';rr(q,-40.5,-22,81,55.5,3);q.fill()});for(let i=0;i<3;i++){g.fillStyle=[RD,YE,GR][i];g.beginPath();g.arc(-37+i*6.4,-29.5,2.1,0,TAU);g.fill()}box(g,-17,-33.5,56,8,4,s.c[1]);tx(g,s.t[0].slice(0,floor(C(mod(L,4)/1.2)*s.t[0].length)),-13,-29.4,fit(g,s.t[0],6,NU,48),NU,K,{al:'left'})});
S('fr-phone','Phone frame',null,[K],(g,s,L)=>{g.rotate(sin(L*1.8)*.05);shd(g,()=>lay(g,q=>{box(q,-24,-45,48,90,9,s.c[0]);q.globalCompositeOperation='destination-out';rr(q,-21,-42,42,84,6.5);q.fill();q.globalCompositeOperation='source-over';box(q,-8,-39.5,16,4,2,s.c[0]);shine(q,L,48,90,3)}))});
S('fr-gold','Gold frame',null,['#e8a812'],(g,s,L)=>{lay(g,q=>{line(q,7,lg(q,-42,42,lt(s.c[0],.6),s.c[0],dk(s.c[0],.35),lt(s.c[0],.4),s.c[0]));q.lineJoin='miter';q.strokeRect(-39,-39,78,78);line(q,1.4,lt(s.c[0],.5));q.strokeRect(-33,-33,66,66);for(const x of [-1,1])for(const y of [-1,1]){sparkP(q,x*39,y*39,9);q.fillStyle=lt(s.c[0],.45);q.fill()}shine(q,L,90,90,2.8)})});
S('fr-scal','Scalloped frame',null,['#ff9ac4'],(g,s,L)=>{lay(g,q=>{q.fillStyle=s.c[0];for(let i=0;i<9;i++)for(const [x,y] of [[-36+i*9,-36],[-36+i*9,36],[-36,-36+i*9],[36,-36+i*9]]){let r=6.4+.8*sin(L*4+i);q.beginPath();q.arc(x,y,r,0,TAU);q.fill()}q.fillRect(-37,-37,74,74);q.globalCompositeOperation='destination-out';rr(q,-31,-31,62,62,5);q.fill()})});
S('fr-scrib','Scribble circle frame',null,['#ffd21a'],(g,s,L)=>{let j=floor(L*6);for(const [w,c] of [[7,K],[3.6,s.c[0]]]){line(g,w,c);for(let n=0;n<3;n++){g.beginPath();for(let i=0;i<=50;i++){let a=i/50*TAU*1.04+n,r=37+2.6*sin(a*3+n*2+j)+n;g.lineTo(cos(a)*r,sin(a)*r)}g.stroke()}}});
S('fr-corner','Spark corners',null,[WH],(g,s,L)=>{let k=1+.05*sin(L*3);g.scale(k,k);for(const [w,c] of [[6.5,K],[3.4,s.c[0]]]){line(g,w,c);for(const x of [-1,1])for(const y of [-1,1]){g.beginPath();g.moveTo(x*41,y*18);g.quadraticCurveTo(x*41,y*41,x*18,y*41);g.stroke()}}g.fillStyle=s.c[0];sparkP(g,38,-38,11*abs(sin(L*2.4)));g.fill()});
S('fr-target','Zoom in on it',null,[RD],(g,s,L)=>{let p=mod(L,2),k=1+.6*(1-eo(p/.5));g.scale(k,k);g.rotate(L*.5);for(const [w,c] of [[7,WH],[4,s.c[0]]]){line(g,w,c);g.beginPath();g.arc(0,0,30,0,TAU);g.stroke();for(let i=0;i<4;i++){let a=i*PI/2;g.beginPath();g.moveTo(cos(a)*22,sin(a)*22);g.lineTo(cos(a)*41,sin(a)*41);g.stroke()}}});
S('fr-tape','Taped corners',null,['#ffe27a'],(g,s,L)=>{line(g,2.4,'rgba(255,255,255,.95)');shd(g,()=>g.strokeRect(-37,-37,74,74));for(const [x,y,r] of [[-36,-36,-.78],[36,-36,.78],[-36,36,.78],[36,36,-.78]]){g.save();g.translate(x,y);g.rotate(r+sin(L*2+x)*.05);shd(g,()=>{g.fillStyle=al(s.c[0],.9);g.fillRect(-13,-5.5,26,11)},1.6,.8);g.fillStyle='rgba(255,255,255,.3)';g.fillRect(-13,-5.5,26,4);g.restore()}});
// ---------- Moving bits
S('confetti','Confetti',null,['#ffd21a',PK,'#19c8c0'],(g,s,L)=>parts(34,L,2.4,(i,p)=>{g.save();g.translate((rnd(i)-.5)*96,-50+p*102);g.rotate(p*8+i);g.scale(1,cos(p*15+i));g.fillStyle=s.c[i%3];i%4?g.fillRect(-3,-1.6,6,3.2):(starP(g,0,0,3.6),g.fill());g.restore()}));
S('firework','Firework',null,['#ffd21a',PK],(g,s,L)=>{for(let k=0;k<2;k++){let t=L+k*.9,n=floor(t/1.8),p=mod(t,1.8)/1.8,x=(rnd(n*2+k)-.5)*34,y=(rnd(n*3+k)-.5)*28,q=eo(p*1.3);for(let i=0;i<14;i++){let a=i*TAU/14,r=6+q*30;line(g,3*(1-p)+.2,al(s.c[(i+k)%2],C((1-p)*1.6)));g.beginPath();g.moveTo(x+cos(a)*r*.7,y+sin(a)*r*.7);g.lineTo(x+cos(a)*r,y+sin(a)*r+p*p*8);g.stroke()}}});
S('radar','Pulse',null,[PK],(g,s,L)=>{for(let i=0;i<3;i++){let p=mod(L*.6+i/3,1);g.beginPath();g.arc(0,0,8+p*36,0,TAU);g.fillStyle=al(s.c[0],.4*(1-p));g.fill();line(g,2,al(s.c[0],1-p));g.stroke()}g.beginPath();g.arc(0,0,9,0,TAU);g.fillStyle=s.c[0];g.fill();line(g,2.6,WH);g.stroke()});
S('wave','Sound wave',null,['#19c8c0','#8b46ff'],(g,s,L)=>{for(let i=0;i<15;i++){let h=6+32*abs(sin(L*3.4+i*.9)*cos(L*1.3+i*.35))*(1-abs(i-7)/11);box(g,-43+i*5.9,-h,4,h*2,2,mix(s.c[0],s.c[1],i/14))}});
S('speed','Speed lines',null,[WH],(g,s,L)=>{let j=floor(L*14);for(let i=0;i<34;i++){let a=i*TAU/34+rnd(i+j)*.12,r=26+rnd(i*3+j)*12;g.beginPath();g.moveTo(cos(a)*r,sin(a)*r);g.lineTo(cos(a-.045)*50,sin(a-.045)*50);g.lineTo(cos(a+.045)*50,sin(a+.045)*50);g.closePath();g.fillStyle=s.c[0];g.fill()}},{sh:1});
S('twinkle','Twinkles',null,['#ffe27a'],(g,s,L)=>{for(let i=0;i<11;i++){let r=(5+rnd(i+20)*11)*abs(sin(L*(1.4+rnd(i))+i*2));shd(g,()=>{g.fillStyle=i%3?s.c[0]:WH;sparkP(g,(rnd(i)-.5)*80,(rnd(i+9)-.5)*80,r);g.fill()},1,.6)}});
S('loader','Loading ring',['LOADING'],['#8b46ff',WH],(g,s,L)=>{g.save();g.translate(0,-8);line(g,8,al(s.c[0],.25));g.beginPath();g.arc(0,0,27,0,TAU);g.stroke();let a=L*4,q=1+1.1*(1+sin(L*2.2));line(g,8,s.c[0]);g.beginPath();g.arc(0,0,27,a,a+q);g.stroke();g.restore();let b=block(g,s.t[0],80,14,RU,1);tx(g,b.l[0]+'.'.repeat(floor(L*2)%4),-b.w/2,36,b.z,RU,s.c[1],{al:'left',st:K,sw:b.z*.28})});
S('comic','Comic puff',null,['#ffd21a',RD],(g,s,L)=>{let k=el(mod(L,2.4)/.7);g.scale(k,k);g.rotate(-.06);burst(g,13,46,.72,.1);g.fillStyle=K;g.fill();burst(g,13,42.5,.72,.1);g.fillStyle=s.c[1];g.fill();burst(g,13,33,.74,.32);g.fillStyle=s.c[0];g.fill();g.save();g.clip();dots(g,40,40,al(WH,.6),5);g.restore()});
S('yesmark','Yes mark',null,['#0fbf5f'],(g,s,L)=>{let p=mod(L,2.6),k=el(p/.7);g.scale(k,k);shd(g,()=>{g.beginPath();g.arc(0,0,38,0,TAU);g.fillStyle=lg(g,-38,38,lt(s.c[0],.35),s.c[0]);g.fill()});line(g,9,WH);pth(g,[[-18,1],[-5,14],[19,-13]],(p-.25)/.3);g.stroke()});
S('nomark','No mark',null,['#f5142d'],(g,s,L)=>{let p=mod(L,2.6),k=el(p/.7);g.scale(k,k);g.rotate(p<.7?0:sin(p*30)*.07*C(1.2-p));shd(g,()=>{g.beginPath();g.arc(0,0,38,0,TAU);g.fillStyle=lg(g,-38,38,lt(s.c[0],.35),s.c[0]);g.fill()});line(g,9,WH);pth(g,[[-14,-14],[14,14]],(p-.2)/.18);g.stroke();if(p>.38){pth(g,[[14,-14],[-14,14]],(p-.38)/.18);g.stroke()}});
S('orbitdots','Orbit',null,['#2c8dff','#ffd21a'],(g,s,L)=>{for(let j=0;j<3;j++){g.save();g.rotate(j*PI/3);line(g,2.6,s.c[0]);g.beginPath();g.ellipse(0,0,41,15,0,0,TAU);g.stroke();let a=L*2.6+j*2;g.beginPath();g.arc(cos(a)*41,sin(a)*15,5,0,TAU);g.fillStyle=s.c[1];g.fill();line(g,1.6,K);g.stroke();g.restore()}g.beginPath();g.arc(0,0,8,0,TAU);g.fillStyle=s.c[1];g.fill();line(g,2,K);g.stroke()});
S('rainbow','Rainbow swoosh',null,['#f5142d','#ffd21a','#0fbf5f','#2c8dff'],(g,s,L)=>{let p=eo(mod(L,3)/1.1);for(let i=0;i<4;i++){line(g,8.4,s.c[i]);g.lineCap='butt';pth(g,curve(t=>[-44+t*88,i*8-12+20*sin(t*TAU*.9+.4)],40),p);g.stroke()}});
S('ripple','Tap ripple',null,[WH],(g,s,L)=>{let p=mod(L,1.6);im(g,'point',2,14-(p<.25?p*16:4*(1-C((p-.25)*4))),56,{r:PI});for(let i=0;i<2;i++){let q=C((p-.2-i*.18)/.8);if(q>0&&q<1){line(g,3*(1-q)+.4,al(s.c[0],1-q));g.beginPath();g.arc(0,-20+(i?0:0),5+q*22,0,TAU);g.stroke()}}},{sh:1});
doodle('wow','Pow lines',RD,6,[0,1,2,3,4,5,6,7,8,9].map(i=>ln([cos(i*TAU/10)*24,sin(i*TAU/10)*24],[cos(i*TAU/10)*(i%2?36:43),sin(i*TAU/10)*(i%2?36:43)])),{T:.6,P:1.8});
doodle('house','Doodle house','#0fbf5f',5,[poly([-28,-4],[-28,34],[28,34],[28,-4]),poly([-40,4],[0,-34],[40,4]),poly([-8,34],[-8,12],[9,12],[9,34])],{r:.05});
doodle('eye','Doodle eye','#8b46ff',5,[sp([[-41,2],[0,-25],[41,2]]),sp([[41,2],[0,27],[-41,2]]),circ(0,1,11),ln([-18,-26],[-23,-38]),ln([0,-31],[0,-42]),ln([18,-26],[23,-38])]);
doodle('music','Doodle music note',PK,6,[poly([-14,26],[-14,-30],[24,-38],[24,16]),circ(-22,27,8,6),circ(16,18,8,6)],{r:.12});
plate('drip','Dripping box','so good',['#8b46ff',WH],(g,L)=>{g.beginPath();g.roundRect(-43,-34,86,46,10);for(let i=0;i<8;i++){let x=-43+i*10.75,h=4+22*rnd(i+2)*(.7+.3*sin(L*1.6+i*2));g.roundRect(x+.3,0,10.2,12+h,[0,0,5,5])}},{w:70,h:32,y:-11,f:BG});
plate('ribbonp','Folded banner','big news',['#e6152c',WH],(g,L)=>{let q=sin(L*3)*2;g.beginPath();g.moveTo(-34,-16);g.lineTo(34,-16);g.lineTo(34,-8);g.lineTo(46,-8+q);g.lineTo(39,5+q);g.lineTo(46,18+q);g.lineTo(26,18);g.lineTo(26,14);g.lineTo(-26,14);g.lineTo(-26,18);g.lineTo(-46,18-q);g.lineTo(-39,5-q);g.lineTo(-46,-8-q);g.lineTo(-34,-8);g.closePath()},{w:58,h:20,y:-1,f:LI,flat:1});
S('fr-tv','Little TV frame',null,['#19c8c0',K],(g,s,L)=>{g.rotate(sin(L*1.8)*.03);line(g,3.4,s.c[1]);g.beginPath();g.moveTo(-14,-45);g.lineTo(0,-31);g.lineTo(14,-45);g.stroke();box(g,-28,34,8,9,3,s.c[1]);box(g,20,34,8,9,3,s.c[1]);shd(g,()=>lay(g,q=>{box(q,-44,-32,88,69,13,s.c[0]);q.globalCompositeOperation='destination-out';rr(q,-38,-26,62,57,9);q.fill()}));for(const y of [-14,2]){g.beginPath();g.arc(34,y,4,0,TAU);g.fillStyle=s.c[1];g.fill();line(g,1.4,WH);g.beginPath();g.moveTo(34,y);g.lineTo(34+cos(L*2+y)*3,y+sin(L*2+y)*3);g.stroke()}});
S('hearts','Floating hearts',null,[PK,'#ff8a1f'],(g,s,L)=>parts(12,L,2.6,(i,p)=>{let r=(4+rnd(i+3)*6)*min(1,sin(p*PI)*1.8);g.save();g.translate((rnd(i)-.5)*78+sin(p*7+i)*5,46-p*92);g.rotate(sin(p*6+i)*.3);shd(g,()=>{heartP(g,0,0,max(.1,r));g.fillStyle=s.c[i%3?0:1];g.fill()},1.4,.8);g.restore()}));
})();

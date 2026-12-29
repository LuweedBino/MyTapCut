// Graphic transitions, second collection: apps, paper, games and other drawn looks. They use the helpers of
// trans-cartoon.js, which loads first. Every drawing is handed {g, A, B, k, w, h, c, t, s, D}: the canvas, both clips, k from
// 0 to 1 (nothing else may move a drawing, so the preview and the saved video match), the size, its colours and its
// words, the short side and the diagonal. Words come as one string with | between them.
(()=>{
const {TAU,C,L,seg,io,iq,eo,ei,bk,rnd,hump,sh,al,ink,P,a,b,at,bg,clip,fill,pol,dot,rr,star,lin,rad,T}=window.TG.H,{sin,cos,abs,min,max,floor,ceil,PI,hypot,round}=Math;
const K=window.TA=window.TG.more([]),F=K.F,add=K.add;
const words=(t,n)=>{const l=String(t).split('|').map(q=>q.trim());while(l.length<n)l.push('');return l};
// Is a picked colour so light that it needs something dark next to it?
const pale=q=>ink(q)!=='#fff';
// Runs f with a soft shadow under whatever it fills.
const soft=(g,blur,dy,q,f)=>{g.save();g.shadowColor=`rgba(12,4,10,${q})`;g.shadowBlur=blur;g.shadowOffsetY=dy;f();g.restore()};
// A clip filling a box, cropped like a photo in a frame. z zooms in, ox and oy pick the part.
const cover=(g,S,w,h,x,y,W,H,z=1,ox=0,oy=0)=>{const q=max(W/w,H/h)*z;g.drawImage(S,x+W/2-w*q/2+ox*W,y+H/2-h*q/2+oy*H,w*q,h*q)};
// A fingertip: a soft dot that sinks when it taps. p shows it, d presses it.
const tip=(g,x,y,s,p,d=0)=>{if(p<=0)return;const r=s*.07*(1-.22*d);g.save();g.globalAlpha*=C(p);soft(g,s*.05,s*.012,.35,()=>fill(rad(x-r*.3,y-r*.35,r*1.5,'#ffffffee','#ffffffaa','#ffffff77'),()=>dot(x,y,r)));g.strokeStyle='#ffffffdd';g.lineWidth=s*.006;g.beginPath();dot(x,y,r);g.stroke();if(d>0){g.strokeStyle=al('#ffffff',(1-d)*.9);g.lineWidth=s*.01;g.beginPath();dot(x,y,r+s*.1*d);g.stroke()}g.restore()};
const dim=(g,w,h,q)=>{if(q>0){g.fillStyle=`rgba(10,5,12,${C(q)})`;g.fillRect(0,0,w,h)}};
// A box between two boxes [x, y, w, h, corner].
const mix=(p,q,u)=>p.map((v,i)=>L(v,q[i],u));

// ================= APPS & SOCIAL =================
// One side of a turning box, drawn in thin upright slices so it narrows with distance.
function side(g,S,u,w,h){if(cos(u)<=.01)return;const n=w>h?64:40,d=w*1.7,su=sin(u),cu=cos(u),X=v=>{const x=v*w*cu+w/2*su,z=w/2-(-v*w*su+w/2*cu),q=d/(d+z);return [w/2+x*q,q]},sw=S.width/n;
  for(let i=0;i<n;i++){const [x0]=X(i/n-.5),[x1]=X((i+1)/n-.5),q=X((i+.5)/n-.5)[1];if(x1<=x0||x1<0||x0>w)continue;g.drawImage(S,i*sw,0,sw,S.height,x0,h/2-h*q/2,x1-x0+.7,h*q)}
  const [l]=X(-.5),[r]=X(.5),ql=X(-.5)[1],qr=X(.5)[1];fill(lin(l,0,r,0,`rgba(0,0,0,${C(su>0?.05:.75*abs(su))})`,`rgba(0,0,0,${C(su>0?.75*abs(su):.05)})`),()=>pol([[l-1,h/2-h*ql/2-1],[r+1,h/2-h*qr/2-1],[r+1,h/2+h*qr/2+1],[l-1,h/2+h*ql/2+1]]))}
add('storybars','Story Tap',1.4,['#ffffff'],({g,A,B,k,w,h,c,s})=>{const p=iq(seg(.34,.94)),o=C(hump(k)*5),n=4,u=p*PI/2;
  if(p<=0)a();else if(p>=1)b();else{bg('#09070b');side(g,A,-u,w,h);side(g,B,PI/2-u,w,h)}
  g.globalAlpha=o;g.fillStyle=lin(0,0,0,s*.3,'rgba(0,0,0,.5)','rgba(0,0,0,0)');g.fillRect(0,0,w,s*.3);
  const m=s*.035,gap=s*.014,W=(w-m*2-gap*(n-1))/n,H=max(1.5,s*.011),y=s*.045,fl=hump(seg(.3,.46));
  for(let i=0;i<n;i++){const x=m+i*(W+gap),f=i<1?1:i===1?(k<.32?L(.1,.82,k/.32):1):i===2?seg(.5,1)*.22:0;soft(g,s*.012,s*.003,.4,()=>fill(al(c[0],.38),()=>rr(x,y,W,H,H)));
    if(f>0){if(i===1&&fl>0)soft(g,s*.05,0,0,()=>{g.shadowColor=c[0];fill(c[0],()=>rr(x,y-H*.35*fl,W,H*(1+.7*fl),H))});fill(c[0],()=>rr(x,y,max(H,W*f),H,H))}}
  g.globalAlpha=1;tip(g,w*.84,h*.56,s,min(seg(.1,.2),1-seg(.44,.54)),hump(seg(.24,.4)))});

add('filterswipe','Filter Swipe',1.8,['#ff5fa2','#ffb03a','#3a6bff'],({g,A,B,k,w,h,c,s})=>{const n=4,e=[.03,.23,.43,.63].map(v=>iq(seg(v,v+.24))),pos=e.reduce((q,v)=>q+v,0);a();
  const look=(i,x0)=>{if(i===3){clip(()=>g.rect(x0,-1,w+2,h+2),b);return}clip(()=>g.rect(x0,-1,w+2,h+2),()=>{a();g.globalCompositeOperation='soft-light';g.fillStyle=lin(0,0,w*.4,h,sh(c[i],.25),c[i]);g.fillRect(0,0,w,h);g.globalCompositeOperation='color';g.globalAlpha=.27;g.fillStyle=c[i];g.fillRect(0,0,w,h);g.globalCompositeOperation='screen';g.globalAlpha=.1;g.fillRect(0,0,w,h);g.globalAlpha=1;g.globalCompositeOperation='source-over'})};
  for(let i=0;i<n;i++){const p=e[i];if(p<=0||i<n-1&&e[i+1]>=1)continue;const x=w*(1-p);look(i,x);if(p<1){g.fillStyle=lin(x-s*.09,0,x,0,'rgba(0,0,0,0)','rgba(0,0,0,.38)');g.fillRect(x-s*.09,0,s*.09,h);g.fillStyle='#ffffffcc';g.fillRect(x-s*.003,0,s*.006,h)}}
  const o=min(seg(0,.1),1-seg(.84,.95)),r=s*.072,gap=s*.19,y=h-s*.2+(1-eo(seg(0,.14)))*s*.3+ei(seg(.84,.98))*s*.35;if(o<=0)return;
  g.globalAlpha=o;g.fillStyle=lin(0,y-s*.25,0,h,'rgba(0,0,0,0)','rgba(0,0,0,.5)');g.fillRect(0,y-s*.25,w,h);
  for(let i=-1;i<n+3;i++){const x=w/2+(i+1-pos)*gap;if(x<-r*2||x>w+r*2)continue;const near=C(1-abs(i+1-pos)),pop=i===3?hump(seg(.78,.96))*.35:0,q=r*(1+.24*near+pop);
    soft(g,s*.03,s*.01,.4,()=>fill('#fff',()=>dot(x,y,q)));clip(()=>dot(x,y,q*.9),()=>{cover(g,i>=3?B:A,w,h,x-q,y-q,q*2,q*2,1.2);if(i>=0&&i<3){g.globalCompositeOperation='color';g.globalAlpha=o*.75;fill(c[i],()=>dot(x,y,q));g.globalAlpha=o*.28;g.globalCompositeOperation='source-over';fill(c[i],()=>dot(x,y,q))}});g.globalAlpha=o;
    fill('#ffffff30',()=>g.ellipse(x,y-q*.45,q*.6,q*.3,0,0,TAU))}
  g.strokeStyle='#fff';g.lineWidth=s*.012;soft(g,s*.03,0,.5,()=>{g.beginPath();dot(w/2,y,r*1.45*(1+hump(seg(.78,.96))*.3));g.stroke()});
  const f=pos%1;tip(g,w/2+gap*(.55-f*1.1)*(f>0?1:.9),y+s*.075,s,min(seg(.02,.08),1-seg(.8,.88)),0);g.globalAlpha=1});

add('poll','Poll Vote',2,['#ff2e86','#7a4dff'],({g,A,B,k,w,h,c,t,s})=>{const [q0,o1,o2]=words(t,3),p=bk(seg(.02,.18)),W=min(w*.84,s*1.05),rowH=s*.135,qh=q0?s*.17:s*.045,H=qh+rowH*2+s*.075,x0=w/2-W/2,y0=h/2-H/2,v=io(seg(.34,.62)),gr=iq(seg(.68,.97)),tap=seg(.25,.38);a();dim(g,w,h,.34*C(p)*(1-gr));
  const row=i=>[x0+s*.035,y0+qh+i*(rowH+s*.02),W-s*.07,rowH,rowH*.32],fade=1-seg(.68,.8);
  if(p>0&&fade>0){g.save();g.globalAlpha=fade;g.translate(w/2,h/2);g.scale(p,p);g.rotate((1-C(p))*-.12);g.translate(-w/2,-h/2);soft(g,s*.08,s*.025,.4,()=>fill('#fff',()=>rr(x0,y0,W,H,s*.055)));
    if(q0)T(w/2,y0+qh*.53,s*.085,F.lil,'#1b1014',W-s*.1,{s:q0});
    [[o1,c[0]],[o2,c[1]]].forEach(([str,col],i)=>{const [x,y,ww,hh,r]=row(i),d=i?0:hump(tap)*.035,f=i?min(v*.2,1-v):v;at(w/2,y+hh/2,0,1-d,()=>{g.translate(-w/2,-y-hh/2);fill(sh(col,pale(col)?-.16:.84),()=>rr(x,y,ww,hh,r));if(f>0)clip(()=>rr(x,y,ww,hh,r),()=>{g.fillStyle=lin(0,y,0,y+hh,sh(col,.18),col);g.fillRect(x,y,ww*f,hh);g.fillStyle='#ffffff26';g.fillRect(x,y,ww*f,hh*.42)});
      const say=q=>{T(x+s*.04,y+hh/2,s*.066,F.lil,q,ww-s*.26,{s:str,al:'left'});if(v>0)T(x+ww-s*.035,y+hh/2,s*.062,F.lil,q,0,{s:round(f*100)+'%',al:'right'})};say(sh(col,pale(col)?-.7:-.25));if(f>0)clip(()=>g.rect(x,y,ww*f,hh),()=>say(ink(col)))})});g.restore()}
  const Q=row(0);if(v>0&&gr<=0)for(let i=0;i<26;i++){const u=seg(.52+rnd(i)*.06,.72+rnd(i)*.06);if(u<=0||u>=1)continue;const an=-PI/2+(rnd(i+3)-.5)*2.6,R=s*(.2+.42*rnd(i+7))*eo(u);at(Q[0]+Q[2]*(.3+.6*rnd(i+1))+cos(an)*R,Q[1]+sin(an)*R+u*u*s*.32,u*9*(rnd(i)-.5)+i,1-u*.6,()=>{g.fillStyle=[c[0],c[1],'#ffd21a','#3ddc84'][i%4];g.fillRect(-s*.014,-s*.008,s*.028,s*.016)})}
  if(gr>0){const m=mix(Q,[-s*.02,-s*.02,w+s*.04,h+s*.04,0],gr);soft(g,s*.1*(1-gr),s*.03,.45,()=>fill(c[0],()=>rr(...m)));clip(()=>rr(...m),()=>{g.globalAlpha=seg(.7,.84);b();g.globalAlpha=1});if(gr<.9){g.globalAlpha=1-gr/.9;T(Q[0]+s*.04+(m[0]-Q[0]),m[1]+m[3]/2,s*.066,F.lil,ink(c[0]),Q[2]-s*.26,{s:o1,al:'left'});g.globalAlpha=1}}
  tip(g,L(w*.9,w*.62,eo(seg(.12,.26))),L(h*.8,Q[1]+Q[3]*.6,eo(seg(.12,.26))),s,min(seg(.12,.2),1-seg(.38,.46)),tap>0&&tap<1?hump(tap):0)},{text:'Which one?|This one|That one'});

add('searchbar','Search It',2.1,['#ff2e86','#ffffff'],({g,A,B,k,w,h,c,t,s})=>{const p=bk(seg(.01,.14)),gr=iq(seg(.68,.97)),wide=w>h,nx=wide?4:2,ny=wide?2:3,W=wide?min(w*.86,h*1.5):w*.86,x0=w/2-W/2,gap=s*.025,bh=s*.13,tw=(W-gap*(nx-1))/nx,free=h*.9-bh-gap*2,th=min(tw*(wide?.72:1.02),(free-gap*(ny-1))/ny),tot=bh+gap*1.6+th*ny+gap*(ny-1),y0=h/2-tot/2,by=L(-bh*2,y0,p);
  a();dim(g,w,h,.58*C(p)*(1-gr*.3));const chars=Array.from(words(t,1)[0]),n=ceil(chars.length*seg(.15,.38)),str=chars.slice(0,n).join(''),fo=1-seg(.7,.84);
  g.globalAlpha=fo;const hit=wide?1:2;
  for(let i=0;i<nx*ny;i++){const u=bk(seg(.4+i*.022,.52+i*.022));if(u<=0||i===hit)continue;const x=x0+(i%nx)*(tw+gap),y=y0+bh+gap*1.6+floor(i/nx)*(th+gap);at(x+tw/2,y+th/2+(1-u)*s*.08,0,max(0,u),()=>{soft(g,s*.03,s*.012,.35,()=>fill('#fff',()=>rr(-tw/2,-th/2,tw,th,s*.035)));clip(()=>rr(-tw/2,-th/2,tw,th,s*.035),()=>{cover(g,i%3===1?B:A,w,h,-tw/2,-th/2,tw,th,1.5+rnd(i)*.9,(rnd(i+3)-.5)*.35,(rnd(i+5)-.5)*.35);g.fillStyle=lin(0,-th/2,0,th/2,'rgba(20,8,16,.12)','rgba(20,8,16,.55)');g.fillRect(-tw/2,-th/2,tw,th);fill('#ffffffcc',()=>rr(-tw*.42,th*.29,tw*(.35+.3*rnd(i)),th*.055,th));fill('#ffffff88',()=>rr(-tw*.42,th*.38,tw*(.2+.2*rnd(i+1)),th*.045,th))})})}
  if(by>-bh){soft(g,s*.06,s*.02,.4,()=>fill(c[1],()=>rr(x0,by,W,bh,bh/2)));const mx=x0+bh*.5,my=by+bh*.47,q=ink(c[1])==='#fff'?'#fff':'#5b4a52';g.strokeStyle=q;g.lineWidth=s*.011;g.lineCap='round';g.beginPath();dot(mx,my,bh*.15);g.moveTo(mx+bh*.11,my+bh*.11);g.lineTo(mx+bh*.21,my+bh*.21);g.stroke();
    const z=s*.066,ww=W-bh*2.05;g.font=`400 ${z}px ${F.lil},system-ui,sans-serif`;const full=g.measureText(chars.join('')).width,zz=full>ww?z*ww/full:z;g.font=`400 ${zz}px ${F.lil},system-ui,sans-serif`;const sw=g.measureText(str).width;if(str)T(x0+bh*.95,by+bh/2,zz,F.lil,ink(c[1]),0,{s:str,al:'left'});if(k<.4||floor(k*22)%2)fill(c[0],()=>rr(x0+bh*.95+sw+zz*.08,by+bh*.27,s*.007,bh*.46,s*.004));
    const go=hump(seg(.37,.45));at(x0+W-bh/2,by+bh/2,0,1+go*.18,()=>{fill(lin(0,-bh*.4,0,bh*.4,sh(c[0],.2),c[0]),()=>dot(0,0,bh*.38));g.strokeStyle=ink(c[0]);g.lineWidth=s*.012;g.lineJoin='round';g.beginPath();g.moveTo(-bh*.13,0);g.lineTo(bh*.13,0);g.moveTo(bh*.02,-bh*.12);g.lineTo(bh*.14,0);g.lineTo(bh*.02,bh*.12);g.stroke()})}
  g.globalAlpha=1;const u=bk(seg(.4+hit*.022,.52+hit*.022));if(u>0){const li=io(seg(.58,.7)),R=[x0+(hit%nx)*(tw+gap),y0+bh+gap*1.6+floor(hit/nx)*(th+gap),tw,th,s*.035],e=s*.02*li*(1-gr),m=mix([R[0]-e,R[1]-e-s*.012*li,tw+e*2,th+e*2,R[4]],[0,0,w,h,0],gr);
    g.save();if(u!==1){g.translate(R[0]+tw/2,R[1]+th/2+(1-u)*s*.08);g.scale(max(.001,u),max(.001,u));g.translate(-R[0]-tw/2,-R[1]-th/2)}if(gr<1)soft(g,s*(.03+.09*li),s*(.012+.03*li),.38+.15*li,()=>fill('#fff',()=>rr(...m)));clip(()=>rr(...m),()=>cover(g,B,w,h,m[0],m[1],m[2],m[3]));if(li>0&&gr<1){g.strokeStyle=al(c[0],li*(1-gr));g.lineWidth=s*.012;g.beginPath();rr(...m);g.stroke()}g.restore()}},{text:'best find ever'});

add('cropframe','Crop Frame',1.5,['#ffffff'],({g,A,B,k,w,h,c,s})=>{const inn=bk(seg(.06,.36)),out=iq(seg(.58,.96)),sn=.17,q=k<.5?inn*sn:sn*(1-out),x=w*q,y=h*q,W=w-x*2,H=h-y*2,o=min(seg(0,.08),1-seg(.9,1)),m=io(seg(.42,.5)),dk=.66*C(q/sn);
  a();dim(g,w,h,dk);if(out>0){g.globalAlpha=out*.55;b();g.globalAlpha=1;dim(g,w,h,dk*.35)}
  const pop=1+.05*hump(seg(.42,.6)),z=k<.42?1:pop;clip(()=>g.rect(x,y,W,H),()=>{if(m<1)a();if(m>0){g.globalAlpha=m;g.translate(w/2,h/2);g.scale(z,z);g.translate(-w/2,-h/2);b();g.globalAlpha=1}});
  const fl=hump(seg(.4,.56));if(fl>0){g.fillStyle=al(c[0],fl*.3);g.fillRect(x,y,W,H)}
  g.globalAlpha=o;soft(g,s*.012,0,.55,()=>{g.strokeStyle=al(c[0],.55);g.lineWidth=max(.6,s*.003);g.beginPath();for(const u of [1/3,2/3]){g.moveTo(x+W*u,y);g.lineTo(x+W*u,y+H);g.moveTo(x,y+H*u);g.lineTo(x+W,y+H*u)}g.rect(x,y,W,H);g.stroke();
    const l=s*.1*(1+.25*fl),e=s*.009;g.strokeStyle=c[0];g.lineWidth=s*.02;g.lineCap='butt';g.lineJoin='miter';g.beginPath();for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){const X=x+W*u+(u?1:-1)*(e-s*.018*(q<.02?1:0)),Y=y+H*v+(v?1:-1)*(e-s*.018*(q<.02?1:0)),du=u?-1:1,dv=v?-1:1;g.moveTo(X+du*l,Y);g.lineTo(X,Y);g.lineTo(X,Y+dv*l)}
    for(const [u,v,r] of [[.5,0,0],[.5,1,0],[0,.5,1],[1,.5,1]]){const X=x+W*u,Y=y+H*v,d=s*.045;g.moveTo(X-(r?0:d),Y-(r?d:0));g.lineTo(X+(r?0:d),Y+(r?d:0))}g.stroke()});g.globalAlpha=1;
  tip(g,x+W-s*.01,y+H-s*.01,s,k<.5?min(seg(.02,.08),1-seg(.36,.44)):min(seg(.52,.58),1-seg(.86,.94)),0)});

add('editortimeline','Editing Timeline',1.9,['#ff2e86','#7a4dff','#22c9b7'],({g,A,B,k,w,h,c,s})=>{const p=k<.5?iq(seg(0,.3)):1-iq(seg(.7,1)),wide=w>h,Z0=wide?.54:.58,py=h*(wide?.33:.345),Z=L(1/Z0,1,p),cy=L(h/2,py,p),pw=w*Z0,ph=h*Z0,x0=w/2-pw/2,y0=py-ph/2,run=io(seg(.2,.8)),S=run<.5?A:B;bg('#121016');
  g.save();g.translate(w/2,cy);g.scale(Z,Z);g.translate(-w/2,-py);
  soft(g,s*.07*p,s*.02*p,.6,()=>fill('#000',()=>rr(x0,y0,pw,ph,s*.03*p)));clip(()=>rr(x0,y0,pw,ph,s*.03*p),()=>g.drawImage(S,x0,y0,pw,ph));
  const ty=py+ph/2+s*.05,th=h-ty,ruler=s*.045,un=s*.92,off=w/2-(run-.5)*un*1.35;g.globalAlpha=C(p*1.6);fill('#1c1922',()=>rr(-w*.02,ty,w*1.04,th+s*.2,s*.05));
  g.fillStyle='#ffffff55';for(let i=-16;i<=16;i++){const x=off+i*un/8;if(x>-9&&x<w+9)g.fillRect(x,ty+s*.02,max(.6,s*.004),i%4?s*.012:s*.024)}
  const rows=[.44,.24,.24],R=th-ruler-s*.06;let y=ty+ruler+s*.012;
  rows.forEach((f,i)=>{const H=R*f-s*.012,r=s*.022;const put=(x,W,col,draw)=>{if(x>w||x+W<0)return;soft(g,s*.014,s*.005,.4,()=>fill(col,()=>rr(x,y,W,H,r)));clip(()=>rr(x,y,W,H,r),()=>{draw?.(x,W);g.fillStyle='#ffffff1c';g.fillRect(x,y,W,H*.2)})};
    if(!i){const film=S=>(x,W)=>{const q=H*w/h,m=max(q,H*.5);for(let X=x;X<x+W;X+=m)if(X<w&&X+m>0){g.save();g.beginPath();g.rect(X,y,m,H);g.clip();cover(g,S,w,h,X,y,m,H);g.restore()}};put(off-un*1.6,un*1.6-s*.005,sh(c[0],-.4),film(A));put(off+s*.005,un*1.6,sh(c[0],-.4),film(B));for(const [x,W] of [[off-un*1.6,un*1.6-s*.005],[off+s*.005,un*1.6]]){g.strokeStyle=x<=w/2&&x+W>w/2?c[0]:'#ffffff40';g.lineWidth=s*.008;g.beginPath();rr(x,y,W,H,r);g.stroke()}}
    else if(i===1)for(const [u,v] of [[-1.35,.7],[-.52,.38],[.1,.62],[.86,.5]])put(off+u*un,v*un,c[1],(x,W)=>{fill('#ffffffb0',()=>rr(x+s*.03,y+H*.4,W*.55,H*.2,H))});
    else put(off-un*1.6,un*3.2,c[2],(x,W)=>{g.fillStyle='#ffffffb8';const n=150;for(let j=0;j<n;j++){const X=x+j/n*W;if(X<-4||X>w+4)continue;const v=H*(.12+.7*abs(sin(j*.7)*sin(j*.23+1))*(.45+.55*rnd(j)));g.fillRect(X,y+H/2-v/2,W/n*.55,v)}});y+=R*f});
  soft(g,s*.03,0,.5,()=>{g.fillStyle=c[0];g.fillRect(w/2-s*.004,ty+s*.02,s*.008,th);fill(c[0],()=>pol([[w/2-s*.024,ty+s*.008],[w/2+s*.024,ty+s*.008],[w/2+s*.024,ty+s*.034],[w/2,ty+s*.058],[w/2-s*.024,ty+s*.034]]))});g.restore();g.globalAlpha=1});

add('checklist','Checklist',2.1,['#1fbf68','#fffdf8','#ff2e86'],({g,A,B,k,w,h,c,t,s})=>{const l=words(t,3).slice(0,3),p=bk(seg(.01,.16)),fl=seg(.64,.86),gr=iq(seg(.74,.98)),W0=min(w*.84,s*1.02),H0=s*.72,u=io(fl)*PI,f=cos(u),W=L(W0,w,gr),H=L(H0,h,gr),r=s*.05*(1-gr);a();dim(g,w,h,.4*C(p)*(1-gr));
  if(p<=0)return;g.save();g.translate(w/2,h/2+(1-p)*h*.75);g.rotate((1-p)*.2-.018*(1-gr));g.scale(max(.004,abs(f)),1+.06*sin(u));soft(g,s*.09*(1-gr),s*.03,.42,()=>fill(c[1],()=>rr(-W/2,-H/2,W,H,r)));
  if(f>=0){const dk=ink(c[1]);g.strokeStyle=al(dk,.1);g.lineWidth=max(.6,s*.003);for(let i=1;i<3;i++){g.beginPath();g.moveTo(-W/2+s*.05,-H/2+H*i/3);g.lineTo(W/2-s*.05,-H/2+H*i/3);g.stroke()}
    l.forEach((str,i)=>{const y=-H/2+H*(i+.5)/3,bx=-W/2+s*.125,q=seg(.2+i*.135,.29+i*.135),z=s*.055*(1+.22*hump(seg(.24+i*.135,.36+i*.135)));fill(q>0?pale(c[0])?'#1b1014':sh(c[0],.78):al(dk,.07),()=>rr(bx-z,y-z,z*2,z*2,z*.42));g.strokeStyle=q>0?c[0]:al(dk,.3);g.lineWidth=s*.007;g.beginPath();rr(bx-z,y-z,z*2,z*2,z*.42);g.stroke();T(bx+s*.105,y,s*.085,F.lil,dk,W-s*.31,{s:str,al:'left'});
      if(q>0){const Q=[[-.75,.02],[-.2,.62],[1.25,-1.15]].map(([X,Y])=>[bx+X*s*.055,y+Y*s*.055]),e=q*2;g.strokeStyle=c[0];g.lineWidth=s*.024;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(...Q[0]);const e1=C(e*1.6),e2=C((e-.62)/1.38);g.lineTo(L(Q[0][0],Q[1][0],e1),L(Q[0][1],Q[1][1],e1));if(e2>0)g.lineTo(L(Q[1][0],Q[2][0],e2),L(Q[1][1],Q[2][1],e2));g.stroke();
        const v=seg(.27+i*.135,.42+i*.135);if(v>0&&v<1)for(let j=0;j<7;j++){const an=j/7*TAU+.3;fill(j%2?c[2]:c[0],()=>dot(bx+cos(an)*s*(.07+.07*eo(v)),y+sin(an)*s*(.07+.07*eo(v)),s*.011*(1-v)))}}})}
  else{const m=s*.028*(1-gr);clip(()=>rr(-W/2+m,-H/2+m,W-m*2,H-m*2,max(0,r-m)),()=>cover(g,B,w,h,-W/2+m,-H/2+m,W-m*2,H-m*2))}
  const q=1-abs(f);if(q>.01){g.fillStyle=`rgba(0,0,0,${q*.4*(1-gr*.7)})`;g.beginPath();rr(-W/2,-H/2,W,H,r);g.fill()}g.restore()},{text:'So easy to use|Looks amazing|Worth it'});

add('starrating','Five Stars',1.9,['#ffc21a','#ff2e86'],({g,A,B,k,w,h,c,s})=>{const me=iq(seg(.52,.68)),q=ei(seg(.66,1)),n=5,gap=min(w*.175,s*.24),R=gap*.47;a();dim(g,w,h,.46*seg(0,.14)*(1-q));
  const one=(x,y,z,r,f)=>{if(z<=0)return;const pth=()=>star(x,y,z,5,.52,r);g.lineJoin='round';soft(g,z*.4,z*.12,.4,()=>{g.strokeStyle=sh(c[0],-.2);g.lineWidth=z*.24;g.beginPath();pth();g.stroke()});g.strokeStyle=f<1?'#ffffff':sh(c[0],-.08);g.lineWidth=z*.17;g.beginPath();pth();g.stroke();fill(f<1?'#efe6ea':c[0],pth);if(f>0)clip(()=>{pth()},()=>{g.fillStyle=lin(0,y-z,0,y+z,sh(c[0],.45),c[0],sh(c[0],-.14));g.fillRect(x-z,y+z-z*2*f,z*2,z*2*f);g.fillStyle='#ffffff55';g.beginPath();g.ellipse(x-z*.18,y-z*.42,z*.52,z*.2,-.35,0,TAU);g.fill()})};
  if(q<=0){for(let i=0;i<n;i++){const u=seg(.04+i*.075,.13+i*.075),d=seg(.13+i*.075,.25+i*.075),f=io(seg(.13+i*.075,.21+i*.075));if(u<=0)continue;const x=L(w/2+(i-2)*gap,w/2,me),y=h/2-(1-ei(u))*h*.62-hump(d)*s*.03-(me>0?sin(me*PI)*s*.12*(1-abs(i-2)/3):0),sq=hump(C(d*2))*.26;g.save();g.translate(x,y+R);g.scale(1+sq,1-sq);g.translate(-x,-y-R);one(x,y,R*(1+me*.5),(1-u)*1.6+me*(i-2)*.7,f);g.restore()}
    for(let i=0;i<n;i++){const v=seg(.13+i*.075,.3+i*.075);if(v<=0||v>=1||me>0)continue;const x=w/2+(i-2)*gap;g.strokeStyle=al(c[0],(1-v)*.8);g.lineWidth=s*.008*(1-v);g.beginPath();dot(x,h/2,R*(1.1+eo(v)*.9));g.stroke()}}
  const v=seg(.43,.72);if(v>0&&v<1)for(let i=0;i<22;i++){const an=i/22*TAU+rnd(i),d=s*(.2+.5*rnd(i+4))*eo(v),x=w/2+cos(an)*d*(w>h?1.4:1),y=h/2+sin(an)*d;fill(i%3?sh(c[0],.35):c[1],()=>star(x,y,s*(.02+.022*rnd(i+2))*hump(v),4,.32,v*3+i))}
  if(q>0||me>=1){const z=R*1.5+q*D0(w,h)*2.75,r=q*.5,z2=z*C(q*3.2)*(1-.12*(1-q));one(w/2,h/2,z,r,1);if(q>0)clip(()=>star(w/2,h/2,z2,5,.52,r),b)}});
const D0=(w,h)=>hypot(w,h);

let small=null;const mini=(S,n,m)=>{small=small||document.createElement('canvas');if(small.width!==n||small.height!==m){small.width=n;small.height=m}const x=small.getContext('2d');x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(S,0,0,n,m);return small};
add('codescan','Code Scan',1.8,['#141016','#ffffff','#ff2e86'],({g,A,B,k,w,h,c,s})=>{const nn=19,z=s/nn,nx=ceil(w/z),ny=ceil(h/z),n=nx*ny,ox=(w-nx*z)/2,oy=(h-ny*z)/2,sc=io(seg(.34,.62)),ly=L(-.06,1.06,sc)*h,cx=floor(nx/2),cy=floor(ny/2);
  const M=6,x1=cx-M-1,x2=cx+M+1,y1=cy-M-1,y2=cy+M+1,eye=(x,y)=>{for(const [X,Y] of [[x1,y1],[x2-6,y1],[x1,y2-6]]){const u=x-X,v=y-Y;if(u>=-1&&u<=7&&v>=-1&&v<=7){if(u<0||u>6||v<0||v>6)return 1;const d=max(abs(u-3),abs(v-3));return d===2?1:0}}return -1};
  const S=mini(B,nx,ny);a();
  for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const i=y*nx+x,r=rnd(i*1.7+3),e=eye(x,y),X=round(ox+x*z),Y=round(oy+y*z),zw=round(ox+x*z+z)-X,zh=round(oy+y*z+z)-Y,on=seg(e<0?r*.2:.02,(e<0?r*.2:.02)+.12),fp=seg(.5+r*.2,.6+r*.2),sk=iq(seg(.76+rnd(i+9)*.12,.88+rnd(i+9)*.12));if(on<=0)continue;const col=e<0?(r*7919%1>.5?c[0]:c[1]):e?c[1]:c[0];
    if(fp<=0){const q=bk(on);g.fillStyle=col;if(q===1)g.fillRect(X,Y,zw,zh);else g.fillRect(X+zw/2*(1-q),Y+zh/2*(1-q),zw*q,zh*q)}
    else if(sk<=0){const f=abs(cos(fp*PI)),q=zw*f;if(f<1){g.fillStyle=c[0];g.fillRect(X,Y,zw,zh)}if(fp<.5){g.fillStyle=col;g.fillRect(X+zw/2-q/2,Y,q,zh)}else{g.imageSmoothingEnabled=false;g.drawImage(S,x,y,1,1,X+zw/2-q/2,Y,q,zh);g.imageSmoothingEnabled=true}}
    else{const U=B.width/w,V=B.height/h,x0=max(0,X),y0=max(0,Y),W=min(w,X+zw)-x0,H=min(h,Y+zh)-y0;if(W<=0||H<=0)continue;g.drawImage(B,x0*U,y0*V,W*U,H*V,x0,y0,W,H);if(sk<1){const q=z*(1-sk);g.imageSmoothingEnabled=false;g.drawImage(S,x,y,1,1,X+z/2-q/2,Y+z/2-q/2,q,q);g.imageSmoothingEnabled=true}}}
  const o=min(seg(.14,.24),1-seg(.62,.72));if(o>0){const m=s*.06,l=s*.15,r=s*.05;g.globalAlpha=o;for(const [lw,q] of [[.034,c[1]],[.018,c[2]]]){g.strokeStyle=q;g.lineWidth=s*lw;g.lineCap='round';g.beginPath();const Q=s*.44+(1-o)*s*.06;for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const X=w/2+u*Q,Y=h/2+v*Q;g.moveTo(X,Y-v*l);g.lineTo(X,Y-v*r);g.quadraticCurveTo(X,Y,X-u*r,Y);g.lineTo(X-u*l,Y)}g.stroke()}g.globalAlpha=1}
  if(sc>0&&sc<1){g.globalCompositeOperation='source-over';g.fillStyle=lin(0,ly-s*.22,0,ly,al(c[2],0),al(c[2],.45));g.fillRect(0,ly-s*.22,w,s*.22);soft(g,s*.06,0,0,()=>{g.shadowColor=c[2];g.fillStyle=sh(c[2],.45);g.fillRect(0,ly-s*.006,w,s*.012)})}});

add('cardflick','Card Flick',1.6,['#22c96f','#ffd9e8'],({g,A,B,k,w,h,c,t,s})=>{const p=iq(seg(0,.2)),fly=ei(seg(.44,.78)),gr=iq(seg(.62,.97)),Z=.8,r=s*.07,til=io(seg(.18,.44));bg(rad(w/2,h*.45,hypot(w,h)*.6,sh(c[1],.35),c[1]));
  const cd=(S,x,y,z,ro,rad0,shd)=>at(x,y,ro,z,()=>{if(shd>0)soft(g,s*.09,s*.035,.36*shd,()=>fill('#fff',()=>rr(-w/2,-h/2,w,h,rad0)));clip(()=>rr(-w/2,-h/2,w,h,rad0),()=>g.drawImage(S,-w/2,-h/2,w,h))});
  const up=io(seg(.4,.68));if(gr<1){for(let i=2;i>0;i--)at(w/2,h/2+s*(.05*(i+1)-.05*up),0,Z*(.93-.055*i+.05*up),()=>soft(g,s*.05,s*.02,.22,()=>fill(sh(c[1],i===1?.7:.4),()=>rr(-w/2,-h/2,w,h,r))))}
  const z=gr>0?L(Z,1,gr):Z*(.94+.06*bk(up));cd(B,w/2,h/2+(gr>0?0:s*.05*(1-up)),z,0,r*(1-gr),1-gr);if(up<1){g.save();g.globalAlpha=.25*(1-up);at(w/2,h/2+s*.05*(1-up),0,z,()=>fill('#1b1014',()=>rr(-w/2,-h/2,w,h,r)));g.restore()}
  if(fly<1){const x=w/2+til*w*.09+fly*w*1.35,y=h/2-til*s*.02-hump(fly*.8)*h*.07+fly*fly*h*.12,ro=til*.085+fly*.55,zz=L(1,Z,p);cd(A,x,y,zz,ro,r*C(p*3),p);
    const st=seg(.24,.36),str=words(t,1)[0];if(st>0&&str)at(x,y,ro,zz,()=>{const q=L(1.7,1,bk(st)),H=s*.2;g.translate(-w/2+w*.1,-h/2+s*.16);g.globalAlpha=C(st*2.5);g.font=`400 ${s*.15}px ${F.lil},system-ui,sans-serif`;const W=min(w*.76,g.measureText(str).width+s*.1);g.translate(W/2,H/2+s*.03);g.rotate(-.2);g.scale(q,q);fill(pale(c[0])?'#1b1014d9':'#ffffffe0',()=>rr(-W/2,-H/2,W,H,s*.04));g.strokeStyle=c[0];g.lineWidth=s*.018;g.beginPath();rr(-W/2,-H/2,W,H,s*.04);g.stroke();T(0,0,s*.15,F.lil,c[0],W-s*.07,{s:str})});
    g.globalAlpha=1;tip(g,x+w*zz*.22,y+h*zz*.22,s,min(seg(.12,.2),1-seg(.56,.64)),0)}},{text:'LOVE'});
})();

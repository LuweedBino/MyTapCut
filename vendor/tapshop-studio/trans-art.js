// Graphic transitions, second collection: apps, paper, games and other drawn looks. They use the helpers of
// trans-cartoon.js, which loads first. Every drawing is handed {g, A, B, k, w, h, c, t, s, D}: the canvas, both clips, k from
// 0 to 1 (nothing else may move a drawing, so the preview and the saved video match), the size, its colours and its
// words, the short side and the diagonal. Words come as one string with | between them.
(()=>{
const {TAU,C,L,seg,io,iq,eo,ei,bk,rnd,hump,sh,al,ink,P,a,b,at,bg,clip,fill,pol,dot,rr,star,lin,rad,T,grain,blob}=window.TG.H,{sin,cos,abs,min,max,floor,ceil,PI,hypot,round,atan2}=Math;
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

// ================= PAPER & SCRAPBOOK =================
// Paper fibres over whatever is there. The grain is scaled to the frame, so it looks the same in the preview and the file.
const fib=(g,q)=>{if(q>0)grain(q)};
// Puts the triangle p of a picture (0..1 across it) on the triangle q of the frame.
const tri=(g,S,p,q)=>{const X=S.width,Y=S.height,[[a0,b0],[a1,b1],[a2,b2]]=p.map(([x,y])=>[x*X,y*Y]),[[x0,y0],[x1,y1],[x2,y2]]=q,d=(a1-a0)*(b2-b0)-(a2-a0)*(b1-b0);if(abs(d)<1e-6)return;
  const m=((x1-x0)*(b2-b0)-(x2-x0)*(b1-b0))/d,n=((x2-x0)*(a1-a0)-(x1-x0)*(a2-a0))/d,o=((y1-y0)*(b2-b0)-(y2-y0)*(b1-b0))/d,r=((y2-y0)*(a1-a0)-(y1-y0)*(a2-a0))/d;
  clip(()=>pol(q),()=>{g.transform(m,o,n,r,x0-m*a0-n*b0,y0-o*a0-r*b0);g.drawImage(S,0,0)})};
// A flat piece of folded paper: a picture (with its corners p) or a plain colour, shaded, with a crisp light edge.
const flap=(g,s,S,p,q,dark,edge=.5)=>{if(p)tri(g,S,p,q);else fill(S,()=>pol(q));if(dark)fill(dark>0?`rgba(20,8,24,${dark})`:`rgba(255,255,255,${-dark})`,()=>pol(q));g.strokeStyle=`rgba(255,255,255,${edge})`;g.lineWidth=s*.0028;g.lineJoin='round';g.beginPath();pol(q);g.stroke()};
// Points of a rough, torn line from one place to another.
const torn=(x0,y0,x1,y1,am,n,q)=>Array.from({length:n+1},(_,i)=>{const u=i/n,o=i&&i<n?(rnd(i*1.7+q)-.5)*am*2:0,l=hypot(x1-x0,y1-y0)||1;return [L(x0,x1,u)-(y1-y0)/l*o,L(y0,y1,u)+(x1-x0)/l*o]});

add('papercrane','Paper Crane',2.5,['#fff3f7'],({g,A,B,k,w,h,c,s})=>{const Z=s*.92,p1=iq(seg(0,.15)),f1=io(seg(.15,.27)),f2=io(seg(.27,.39)),mo=io(seg(.39,.54)),fly=ei(seg(.72,.99)),flap0=sin(seg(.55,.99)*PI*6.2)*seg(.54,.6),back=c[0],q=.7071;
  b();dim(g,w,h,.26*seg(0,.1)*(1-seg(.8,.97)));const cx=w/2+fly*w*.62,cy=h/2-fly*(h*.62+s*.3)-hump(seg(.54,.72))*s*.03,z=L(1,.72,fly);
  if(mo<1){const W=L(w,Z*q,p1),H=L(h,Z*q,p1),ro=p1*PI/4,lift=L(.06,.02,f1);
    if(f1<=0){at(w/2,h/2,ro,1,()=>{soft(g,s*.08*p1,s*.03*p1,.45,()=>fill('#fff',()=>g.rect(-W/2,-H/2,W,H)));clip(()=>g.rect(-W/2,-H/2,W,H),()=>{const m=max(W/w,H/h);g.drawImage(A,-w*m/2,-h*m/2,w*m,h*m);g.globalAlpha=p1;fib(g,.1);if(p1>0){g.globalAlpha=1;const cr=seg(.08,.15)*.35;g.strokeStyle=`rgba(255,255,255,${cr})`;g.lineWidth=s*.004;g.beginPath();g.moveTo(-W/2,H/2);g.lineTo(W/2,-H/2);g.moveTo(-W/2,-H/2);g.lineTo(W/2,H/2);g.stroke()}})});return}
    // the sheet is a diamond now: u goes from the frame to the part of the picture that is there
    const R=Z/2,m=max(Z*q/w,Z*q/h),uv=(x,y)=>[.5+(x*q+y*q)/(w*m),.5+(-x*q+y*q)/(h*m)],V=(x,y)=>[w/2+x*R*(1-mo*.75),h/2+y*R*(1-mo*.75)-R*.22*f1*(1-mo)],tx=l=>l.map(([x,y])=>uv(x*R,y*R)),pt=l=>l.map(([x,y])=>V(x,y)),al1=1-mo;
    g.save();g.globalAlpha=al1<1?C(al1*2.2):1;soft(g,s*.07,s*.03,.42,()=>fill('#fff',()=>pol(pt([[-1+f2,0],[1,0],[0,1]]))));
    if(f1<1){const y=-cos(f1*PI);if(y<0)flap(g,s,A,tx([[-1,0],[1,0],[0,-1]]),pt([[-1,0],[1,0],[0,y]]),.1+.45*f1)}
    flap(g,s,A,tx([[0,0],[1,0],[0,1]]),pt([[0,0],[1,0],[0,1]]),.05);if(f2<=0)flap(g,s,A,tx([[-1,0],[0,0],[0,1]]),pt([[-1,0],[0,0],[0,1]]),.12*f1);
    if(f1>=.5){const y=-cos(f1*PI);flap(g,s,back,null,pt([[-1+(f2>0?1:0),0],[1,0],[0,max(.001,y)]]),.1+.12*(1-f1));}
    if(f2>0){const x=-cos(f2*PI);if(x<0)flap(g,s,sh(back,-.12),null,pt([[x,0],[0,0],[0,1]]),.12+.3*f2);else flap(g,s,A,tx([[-1,0],[0,0],[0,1]]),pt([[max(.001,x),0],[0,0],[0,1]]),.34-.14*f2)}g.restore()}
  if(mo>0){const u=s*.46*z,o=bk(mo),fp=flap0*.55,P2=l=>l.map(([x,y])=>[x*u*L(.35,1,o),y*u*L(.35,1,o)]),T3=[[.1,.15],[.9,.2],[.45,.85]],T4=[[.2,.1],[.85,.5],[.3,.9]];
    // its shadow stays on the table and spreads as the crane goes up
    const up=hump(seg(.54,.72))*.12+fly;g.save();g.globalAlpha=mo*.34*(1-fly);at(w/2+s*.1*up+fly*w*.4,h/2+s*(.24+.25*up),0,1,()=>{g.scale(1,.3);fill(rad(0,0,s*(.34+.3*up),'rgba(20,6,20,1)','rgba(20,6,20,.55)','rgba(20,6,20,0)'),()=>dot(0,0,s*(.34+.3*up)))});g.restore();
    g.save();g.globalAlpha=C(mo*2.4);at(cx,cy+s*.02,-.05-.22*fly+.03*flap0,1,()=>{const top=-.78+fp;
      flap(g,s,A,T4,P2([[-.14,.1],[.24,.08],[.34,top+.1]]),.42);flap(g,s,back,null,P2([[.05,.09],[.24,.08],[.34,top+.1]]),.2);
      flap(g,s,A,T3,P2([[.08,.2],[.24,.06],[1.02,-.42]]),.16);flap(g,s,back,null,P2([[.08,.2],[.02,.12],[1.02,-.42]]),.05);
      flap(g,s,A,T4,P2([[-.08,.2],[-.22,.06],[-.8,-.5]]),.2);flap(g,s,back,null,P2([[-.08,.2],[-.02,.12],[-.8,-.5]]),.03);flap(g,s,A,T3,P2([[-.8,-.5],[-.69,-.41],[-1.06,-.3]]),.3);
      flap(g,s,A,T3,P2([[-.3,.1],[.32,.1],[0,.4]]),.1);flap(g,s,A,T4,P2([[0,.1],[.32,.1],[0,.4]]),.26);
      flap(g,s,A,[[.1,.75],[.75,.8],[.55,.1]],P2([[-.24,.14],[.22,.14],[-.1,top]]),fp>0?.14:.02,.7);flap(g,s,back,null,P2([[.06,.14],[.22,.14],[-.1,top]]),.1,.7)});g.restore()}});

add('popupbook','Pop-Up Book',2.4,['#e4336d','#fff6e6'],({g,A,B,k,w,h,c,s})=>{const p=iq(seg(0,.17)),op=iq(seg(.17,.46)),up=i=>bk(seg(.3+i*.06,.52+i*.06)),fl=iq(seg(.68,.98)),W0=min(w*.8,s*1.15),H0=min(h*.36,s*.62),fy=h*.6,pg=sh(c[1],-.03);
  bg(rad(w/2,h*.45,hypot(w,h)*.6,sh(c[0],.72),sh(c[0],.45)));fib(g,.05);
  const x0=w/2-W0/2,rr0=s*.02;
  if(op>0){// the lower page, then the cover swinging up behind it
    soft(g,s*.1,s*.04,.4,()=>fill(sh(c[0],-.25),()=>rr(x0-s*.018,fy-s*.005,W0+s*.036,H0+s*.035,rr0)));for(let i=4;i>=0;i--)fill(i%2?sh(c[1],-.16):sh(c[1],-.04),()=>g.rect(x0,fy,W0,H0+i*s*.0035));fill(lin(0,fy,0,fy+H0*.5,sh(c[1],-.28),pg),()=>g.rect(x0,fy,W0,H0));
    const cv=cos(op*PI),H1=H0*1.02*abs(cv),ex=W0*.09*sin(op*PI);
    if(cv<0){fill(sh(c[0],-.2),()=>pol([[x0-s*.018,fy],[x0+W0+s*.018,fy],[x0+W0+s*.018+ex,fy-H1-s*.02],[x0-s*.018-ex,fy-H1-s*.02]]));fill(lin(0,fy-H1,0,fy,pg,sh(c[1],-.26)),()=>pol([[x0,fy],[x0+W0,fy],[x0+W0+ex,fy-H1],[x0-ex,fy-H1]]))}
    // the layers: each is B, cut lower and standing further forward
    const n=3,cut=[0,.46,.72],box=i=>{const z=[.9,1.0,1.1][i],bw=W0*z*.92,bh=bw*h/w,bh2=min(bh,h*.52*z),b2=bh2*w/h;return mix([w/2-b2/2,fy+i*H0*.26+s*.012-bh2,b2,bh2],[0,0,w,h],fl)};
    for(let i=0;i<n;i++){const r=up(i);if(r<=0)continue;const [X,Y,Q,E]=box(i),ti=.05*(1-fl)*sin(seg(.56,.7)*PI)*i,path=(o=0)=>{g.moveTo(X-o,Y+E+o);g.lineTo(X-o,Y+E*cut[i]-o);if(!i)g.lineTo(X+Q+o,Y-o);else for(let j=0;j<=18;j++){const u=j/18;g.lineTo(X+Q*u,Y+E*(cut[i]+.045*sin(u*7+i*2.1)+.02*sin(u*17+i))-o)}g.lineTo(X+Q+o,Y+E+o);g.closePath()};
      g.save();g.translate(0,Y+E);g.scale(1,max(.001,r*(1-ti)));g.translate(0,-Y-E);const e=1-fl;if(e>.002){soft(g,s*.05*e,s*.012*e,.5*e,()=>fill('#fffaf2',()=>path(s*.009*e)))}clip(()=>path(0),()=>{g.drawImage(B,X,Y,Q,E);if(r<1||e>0){g.fillStyle=`rgba(20,8,20,${C((1-r)*.6)})`;g.fillRect(X,Y,Q,E)}});
      if(e>0){g.globalAlpha=e;g.fillStyle=lin(0,Y+E-s*.09,0,Y+E,'rgba(20,8,20,0)','rgba(20,8,20,.3)');g.fillRect(X,Y+E-s*.09,Q,s*.09)}g.restore()}}
  // A as the cover: it shrinks onto the closed book, then lifts away
  if(op<.5){const cy=cos(op*PI),[X,Y,Q,E]=mix([0,0,w,h,0],[x0,fy,W0,H0,rr0],p),ex=W0*.12*sin(op*PI);if(op<=0){soft(g,s*.1*p,s*.04*p,.45,()=>fill(sh(c[1],-.15),()=>rr(X,Y,Q,E+s*.03*p,rr0*p)));if(p>0)for(let i=0;i<3;i++)fill(i%2?sh(c[1],-.2):c[1],()=>g.rect(X+s*.004,Y+E+s*.004*i*p,Q-s*.008,s*.006*p))}
    if(op<=0)clip(()=>rr(X,Y,Q,E,rr0*p),()=>{cover(g,A,w,h,X,Y,Q,E);if(p>0){g.fillStyle=`rgba(0,0,0,${.28*p})`;g.fillRect(X,Y+0,Q,s*.03*p);g.globalAlpha=p;fib(g,.08)}});
    else{const n=18;for(let i=0;i<n;i++){const v0=i/n,v1=(i+1)/n,y0=Y+E*v0*cy,x=ex*(v0+v1)/2,m=max(Q/w,E/h),sw=Q/m*A.width/w,sH=E/m*A.height/h;g.drawImage(A,(A.width-sw)/2,(A.height-sH)/2+sH*v0,sw,sH/n,X-x,y0,Q+x*2,E*cy/n+.7)}fill(`rgba(20,6,16,${.55*(1-cy)})`,()=>pol([[X,Y],[X+Q,Y],[X+Q+ex,Y+E*cy],[X-ex,Y+E*cy]]))}}});

add('papercanyon','Paper Canyon',2,['#ff2e86','#ff7a1a','#ffd21a','#22c9b0','#5b3df5'],({g,k,w,h,c,s,D})=>{const n=c.length;a();for(let i=0;i<=n;i++){const u=seg(.01+i*.07,.74+i*.047);if(u<=0)break;const r=D*.8*(u*.16+u*u*.34+iq(u)*.5)+s*.02*u,q=1.3+i*.9,x=w/2+cos(i*2.2)*s*.035*(1-u),y=h/2+sin(i*1.7)*s*.045*(1-u),path=()=>blob(x,y,r,q+k*.9,.36,44);
    if(i<n&&seg(.01+(i+1)*.07,.74+(i+1)*.047)>=1)continue;
    clip(path,()=>{if(i<n){fill(c[i],()=>g.rect(0,0,w,h));fib(g,.07)}else b();// the sheet above throws its shadow in: only its edge is drawn, from outside
      const e=1-seg(.86,.99);if(e>0){g.save();g.translate(s*.006,s*.016);g.strokeStyle=`rgba(20,4,24,${.042*e})`;g.beginPath();path();for(let j=1;j<=13;j++){g.lineWidth=s*(.0095+.0015*i)*j;g.stroke()}g.restore()}});
    g.strokeStyle=al(i?sh(c[i-1],.55):'#ffffff',.85);g.lineWidth=s*.0055;g.beginPath();path();g.stroke()}});

add('paperfan','Paper Fan',1.9,['#ff2e86','#ffd9e8'],({g,A,B,k,w,h,c,s,D})=>{const n=18,sp=k,open=i=>bk(seg(.06+i*.018,.2+i*.02)),fl=iq(seg(.62,.97)),px=w/2,py=L(h*.985,h,fl),R0=min(h*.86,w*.98),R=L(R0,hypot(w/2,h)*1.05,fl),st=PI/n,tot=[];let sum=0;for(let i=0;i<n;i++){const o=C(open(i))*(1+.0*sp);tot.push(o);sum+=o}
  a();dim(g,w,h,.3*seg(0,.15)*(1-fl));const rise=iq(seg(0,.12)),turn=.05*sin(seg(.5,.8)*PI)*(1-fl);if(rise<=0)return;let an=-PI/2-sum*st/2+turn;const oy=(1-rise)*R0;g.save();g.translate(px,py+oy);
  const wed=(a0,a1,r,o=0)=>{g.moveTo(0,0);g.lineTo(cos(a0)*r,sin(a0)*r);g.lineTo(cos((a0+a1)/2)*r*(1+o),sin((a0+a1)/2)*r*(1+o));g.lineTo(cos(a1)*r,sin(a1)*r);g.closePath()};
  const a1=an+max(sum*st,st*.4);g.save();g.globalAlpha=.42*(1-fl);fill(rad(0,s*.03,R*1.06,'rgba(20,6,20,.9)','rgba(20,6,20,.9)','rgba(20,6,20,0)'),()=>wed(an-.05,a1+.05,R*1.07));g.restore();
  for(let i=0;i<n;i++){const o=max(tot[i],.03),e=an+o*st,mid=(an+e)/2,want=-PI+(i+.5)*st;g.save();g.beginPath();wed(an-.002,e+.004,R,.012*(1-fl));g.clip();g.save();g.rotate(mid-want);g.drawImage(B,-w/2,-h,w,h);
      // beside the picture the fan is plain coloured paper
      if(fl<1){const m=g.globalAlpha;g.globalAlpha=m*(1-fl);fill(c[1],()=>{g.rect(-D*2,-D*2,D*2-w/2,D*4);g.rect(w/2,-D*2,D*2,D*4);g.rect(-w,-D*2,w*2,D*2-h)});g.globalAlpha=m}g.restore();
      const q=(1-fl)*L(1,.72,C(o));if(q>0){g.fillStyle=(()=>{const z=lin(cos(an)*R*.6,sin(an)*R*.6,cos(e)*R*.6,sin(e)*R*.6,i%2?`rgba(20,6,30,${.42*q})`:`rgba(255,255,255,${.3*q})`,i%2?`rgba(20,6,30,${.1*q})`:`rgba(255,255,255,${.02*q})`);return z})();g.fillRect(-R*1.1,-R*1.1,R*2.2,R*2.2)}g.restore();an=e}
  if(fl<1){g.globalAlpha=1-fl;const s0=a1-sum*st;g.strokeStyle=c[0];g.lineWidth=s*.012;g.beginPath();let q=a1-max(sum*st,0);for(let i=0;i<n;i++){const e=q+tot[i]*st;if(!i)g.moveTo(cos(q)*R,sin(q)*R);g.lineTo(cos((q+e)/2)*R*1.012,sin((q+e)/2)*R*1.012);g.lineTo(cos(e)*R,sin(e)*R);q=e}g.stroke();for(const v of [s0,a1]){g.lineWidth=s*.022;g.lineCap='round';g.strokeStyle=sh(c[0],-.3);g.beginPath();g.moveTo(0,0);g.lineTo(cos(v)*R*1.01,sin(v)*R*1.01);g.stroke()}fill(rad(-s*.015,-s*.02,s*.06,sh(c[0],.5),c[0],sh(c[0],-.3)),()=>dot(0,0,s*.045))}
  g.restore()});

add('scrapspread','Scrapbook Page',2.4,['#ff5fa2','#ffd21a','#3dbfae','#7a4dff'],({g,A,B,k,w,h,c,s})=>{const p=iq(seg(0,.22)),wide=w>h*1.15,gr=iq(seg(.74,.98)),drop=(t,d=.09)=>{const u=seg(t,t+d);return [u,1+.55*(1-eo(u))+.05*hump(seg(t+d*.8,t+d*1.7))]};
  bg('#d3a878');g.fillStyle=lin(0,0,w,h,'#dcb589','#c4976a');g.fillRect(0,0,w,h);fib(g,.13);
  const put=(t,x,y,r,f)=>{const [u,z]=drop(t);if(u<=0)return;g.save();g.globalAlpha=C(u*3);at(x*w,y*h,r+(1-eo(u))*.25,z,()=>soft(g,s*(.018+.07*(1-u)),s*(.008+.05*(1-u)),.36,f));g.restore()};
  // torn paper with a white fibre rim
  const scrap=(W,H,q,col,deco)=>()=>{const pts=o=>[...torn(-W/2-o,-H/2-o,W/2+o,-H/2-o,s*.006,14,q),...torn(W/2+o,-H/2-o,W/2+o,H/2+o,s*.006,10,q+3),...torn(W/2+o,H/2+o,-W/2-o,H/2+o,s*.006,14,q+7),...torn(-W/2-o,H/2+o,-W/2-o,-H/2-o,s*.006,10,q+11)];fill('#fffaf3',()=>pol(pts(s*.008)));g.shadowColor='transparent';fill(col,()=>pol(pts(0)));deco&&clip(()=>pol(pts(0)),deco)};
  const lines=(W,H,q)=>()=>{g.strokeStyle=q;g.lineWidth=s*.004;g.beginPath();for(let y=-H/2;y<H/2;y+=s*.032){g.moveTo(-W/2,y);g.lineTo(W/2,y)}g.stroke()},dots=(W,H,q)=>()=>fill(q,()=>{for(let i=0;i<9;i++)for(let j=0;j<7;j++)dot(-W/2+(i+(j%2)/2)*W/8,-H/2+j*H/6,s*.009)});
  const Q=wide?[[.3,.47,-.07],[.69,.52,.06]]:[[.4,.31,-.07],[.58,.67,.06]],zz=wide?.5:.52,fr=s*.024;
  put(.2,wide?.12:.16,.14,-.2,scrap(s*.42,s*.3,1,c[0],dots(s*.42,s*.3,sh(c[0],.45))));put(.27,wide?.52:.84,wide?.16:.2,.16,scrap(s*.36,s*.44,20,'#fbf6ec',lines(s*.36,s*.44,'#9cc3e8')));put(.33,wide?.14:.15,wide?.84:.62,.12,scrap(s*.38,s*.34,40,c[2],lines(s*.38,s*.34,sh(c[2],.3))));put(.39,wide?.9:.86,.88,-.14,scrap(s*.44,s*.32,60,c[1],dots(s*.44,s*.32,sh(c[1],.6))));
  const photo=(S,x,y,r,z,b0,lift)=>at(x,y,r,1,()=>{const W=w*z,H=h*z;if(b0>0||lift>0)soft(g,s*(.03+.12*lift),s*(.012+.07*lift),.45,()=>fill('#fffdf8',()=>g.rect(-W/2-b0,-H/2-b0,W+b0*2,H+b0*2)));g.drawImage(S,-W/2,-H/2,W,H)});
  const m=L(1,zz,p);photo(A,L(w/2,Q[0][0]*w,p),L(h/2,Q[0][1]*h,p),Q[0][2]*p,m,fr*p,0);
  const cor=(i,t)=>{const [u,z]=drop(t,.06);if(u<=0)return;at(Q[0][0]*w,Q[0][1]*h,Q[0][2],1,()=>{const X=(i%2?1:-1)*(w*zz/2+fr),Y=(i>1?1:-1)*(h*zz/2+fr),v=s*.075;g.globalAlpha=C(u*3);soft(g,s*.012,s*.005,.4,()=>fill('#2b1a20',()=>pol([[X+(i%2?1:-1)*s*.006,Y+(i>1?1:-1)*s*.006],[X-(i%2?1:-1)*v*z,Y],[X,Y-(i>1?1:-1)*v*z]])))})};for(let i=0;i<4;i++)cor(i,.3+i*.035);
  // the drawn arrow, from the old photo to the new one
  const ar=seg(.43,.57);if(ar>0){const P0=wide?[.44,.86]:[.09,.76],P1=wide?[.5,1.0]:[.02,.93],P2=wide?[.6,.86]:[.25,.94],bz=u=>[0,1].map(j=>((1-u)**2*P0[j]+2*u*(1-u)*P1[j]+u*u*P2[j])*(j?h:w));g.strokeStyle=c[3];g.lineWidth=s*.013;g.lineCap=g.lineJoin='round';g.beginPath();for(let i=0;i<=20;i++){const [x,y]=bz(i/20*C(ar*1.3));i?g.lineTo(x,y+sin(i*1.3)*s*.004):g.moveTo(x,y)}g.stroke();if(ar>.8){const e=bz(1),d=bz(.88),an=Math.atan2(e[1]-d[1],e[0]-d[0]),l=s*.05*seg(.54,.57);g.beginPath();g.moveTo(e[0]-cos(an-.6)*l,e[1]-sin(an-.6)*l);g.lineTo(...e);g.lineTo(e[0]-cos(an+.6)*l,e[1]-sin(an+.6)*l);g.stroke()}}
  // a paperclip on the first photo
  const [cu,cz]=drop(.46,.08);if(cu>0)at(Q[0][0]*w+w*zz*.22,Q[0][1]*h-h*zz/2-fr*.4,-.12,cz,()=>{g.globalAlpha=C(cu*3);const e=s*.021,H=s*.13;for(const [dx,col,lw] of [[s*.004,'rgba(20,8,10,.35)',.011],[0,'#8d95a3',.0095],[-s*.0016,'#eef2f8',.0035]]){g.strokeStyle=col;g.lineWidth=s*lw;g.lineCap='round';g.beginPath();g.moveTo(dx-e,H*.25);g.lineTo(dx-e,-H*.32);g.arc(dx,-H*.32,e,PI,0);g.lineTo(dx+e,H*.42);g.arc(dx+e*.25,H*.42,e*.75,0,PI);g.lineTo(dx-e*.5,-H*.18);g.stroke()}});
  const u=seg(.56,.68);if(u>0){const e=ei(u),x=L(Q[1][0]*w,w/2,gr),y=L(Q[1][1]*h,h/2,gr),z=u<1?L(zz*1.7,zz,e):L(zz,1,gr)*(1-.02*hump(seg(.68,.74)));g.save();g.globalAlpha=C(u*3);photo(B,x,y,Q[1][2]*(1-gr)+(1-e)*.2,z,fr*(1-gr),(1-e)*1+hump(gr)*.8);g.restore()}});

add('tearstub','Ticket Stub',2.1,['#ff2e86','#fff3dc'],({g,A,B,k,w,h,c,t,s})=>{const p=iq(seg(0,.2)),tall=h>=w,pull=iq(seg(.62,.97)),N0=tall?11:9,[t1,t2]=words(t,2);b();const dq=.34*seg(0,.12)*(1-seg(.7,.95));dim(g,w,h,dq);
  const X=L(0,w*.07,p),Y=L(0,h*.08,p),W=w-X*2,H=h-Y*2,cut=tall?Y+H*.74:X+W*.74,r=s*.045*p,sp=(tall?W:H)/N0,tc=pale(c[0])===pale(c[1])?ink(c[1]):c[0],hr=s*.0135,tug=hump(seg(.24,.6))*.006;
  // a ticket shape, with bites at both ends of the dotted line; half = -1 the picture part, 1 the stub
  const half=(q)=>{const e=[],n=N0*8;const line=[];for(let j=0;j<=n;j++){const u=j/n,f=(u*N0)%1,i=min(N0-1,floor(u*N0)),hole=abs(f-.5)<hr/sp?Math.sqrt(max(0,hr*hr-((f-.5)*sp)**2)):0,ro=(rnd(j*1.3)-.5)*s*.006,d=q<0?-hole+ro*.5:hole+ro*.5;line.push([u,d])}
    const at0=([u,d])=>tall?[X+W*u,cut+d]:[cut+d,Y+H*u];if(tall)q<0?e.push([X,Y],[X+W,Y],...line.slice().reverse().map(at0)):e.push(...line.map(at0),[X+W,Y+H],[X,Y+H]);else q<0?e.push([X,Y],...line.map(at0),[X,Y+H]):e.push([X+W,Y],[X+W,Y+H],...line.slice().reverse().map(at0));return e};
  const tk=(q)=>{const pts=half(q),bites=()=>{return tall?[[X,cut],[X+W,cut]]:[[cut,Y],[cut,Y+H]]};
    // corners and ends bitten out: everything is drawn through this outline
    const cutOut=()=>{const R=s*.042*p;g.rect(-w*2,-h*2,w*5,h*5);for(const [x,y] of bites()){g.moveTo(x+R,y);g.arc(x,y,R,0,TAU)}for(const [x,y] of q<0?(tall?[[X,Y],[X+W,Y]]:[[X,Y],[X,Y+H]]):(tall?[[X,Y+H],[X+W,Y+H]]:[[X+W,Y],[X+W,Y+H]])){g.moveTo(x+R*.8,y);g.arc(x,y,R*.8,0,TAU)}};
    const inner=()=>{fill(c[1],()=>g.rect(X-9,Y-9,W+18,H+18));const m=s*.03*p,a0=[0,0,w,h],Q=mix(a0,[X+m,Y+m,W-m*2,H-m*2],p);g.save();g.beginPath();g.rect(X+m,Y+m,W-m*2,H-m*2);g.clip();cover(g,A,w,h,...Q);if(q>0&&p>0){g.globalAlpha=p*.9;g.fillStyle=c[1];tall?g.fillRect(X,cut,W,H):g.fillRect(cut,Y,W,H);g.globalAlpha=1}g.restore();
      if(p>0){g.globalAlpha=p;g.strokeStyle=al(c[0],.9);g.lineWidth=s*.0055;g.strokeRect(X+m*.62,Y+m*.62,W-m*1.24,H-m*1.24);if(q>0){const cx=tall?X+W/2:(cut+X+W)/2,cy=tall?(cut+Y+H)/2:Y+H/2,wd=tall?W*.78:H*.78,ro=tall?0:-PI/2;at(cx,cy,ro,1,()=>{const th=tall?(Y+H-cut):(X+W-cut);T(0,-th*.1,min(s*.13,th*.42),F.tall,tc,wd,{s:t1});T(0,th*.24,min(s*.055,th*.18),F.mono,pale(c[1])?sh(tc,-.35):tc,wd,{s:t2,wt:700})})}fib(g,.08);
        // the holes: small dents first, then popped through one after another
        for(let i=0;i<N0;i++){const u=(i+.5)/N0,x=tall?X+W*u:cut,y=tall?cut:Y+H*u,po=seg(.22+i*.034,.27+i*.034);fill(po>0?`rgba(30,8,20,${.35+.3*po})`:'rgba(60,20,40,.34)',()=>dot(x,y,hr*(po>0?1+.7*hump(po):.8)))}g.globalAlpha=1}};
    const shape=f=>{g.save();if(p>0){g.beginPath();cutOut();g.clip('evenodd')}clip(()=>pol(pts),f);g.restore()};
    // only the shadow: the shape itself is drawn far off the frame
    if(p>0){g.save();const m=g.getTransform();g.setTransform(m.a,m.b,m.c,m.d,m.e-9000,m.f);g.shadowColor='rgba(12,4,10,.45)';g.shadowBlur=s*(.05+.05*pull)*p;g.shadowOffsetX=9000;g.shadowOffsetY=s*(.02+.03*pull)*p;fill('#000',()=>pol(pts));g.restore()}
    shape(inner)};
  const go=(q)=>{const d=q<0?-1:1,far=(tall?h:w)*1.05,mv=d*(pull*far*(q<0?.92:.62)+tug*s*3+io(seg(.52,.64))*s*.03),sd=(q>0?1:-.4)*pull*s*.22;g.save();const cx=tall?w/2:cut,cy=tall?cut:h/2;g.translate(tall?sd:mv,tall?mv:sd);g.translate(cx,cy);g.rotate(d*(pull*(tall?.34:.26)*(q<0?.55:1)+.035*io(seg(.54,.66))));g.translate(-cx,-cy);
    tk(q);g.restore()};
  go(-1);go(1);if(pull<=0&&seg(.22,.62)>0){const l=seg(.22,.62)*N0,i=min(N0-1,floor(l)),u=l%1,x=tall?X+W*(i+.5)/N0:cut,y=tall?cut:Y+H*(i+.5)/N0;for(let j=0;j<5;j++){const an=j*1.4+i;fill(al(c[1],1-u),()=>dot(x+cos(an)*s*.05*u,y+sin(an)*s*.05*u+u*u*s*.03,s*.0045))}}},{text:'ADMIT ONE|No. 0427'});

add('holepunch','Hole Punch',2,['#ff2e86'],({g,A,B,k,w,h,c,s})=>{const cs=s/4.6,nx=max(3,round(w/cs)),ny=max(3,round(h/cs)),cx=w/nx,cy=h/ny,cell=min(cx,cy),gr=ei(seg(.52,.98)),full=hypot(cx,cy)*.56,T0=(i,j)=>.05+.5*(j+(j%2?nx-1-i:i)/nx*.72)/ny;a();const holes=[];
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const t0=T0(i,j),u=seg(t0,t0+.035);if(u>0)holes.push([(i+.5)*cx,(j+.5)*cy,L(cell*.31*bk(u),full,gr),t0,i+j*nx])}
  if(holes.length)clip(()=>holes.forEach(([x,y,r])=>dot(x,y,r)),()=>{b();const e=1-seg(.7,.95);if(e>0){// thickness of the paper: dark at the top left of each hole, a thin light rim at the bottom
      g.globalAlpha=e;for(const [x,y,r] of holes){g.fillStyle=(()=>{const z=g.createRadialGradient(x+r*.16,y+r*.24,r*.6,x+r*.08,y+r*.12,r*1.12);z.addColorStop(0,'rgba(20,4,16,0)');z.addColorStop(1,'rgba(20,4,16,.62)');return z})();g.beginPath();dot(x,y,r);g.fill()}g.globalAlpha=1}});
  const lr=1-seg(.6,.8);if(lr>0&&holes.length){g.strokeStyle=`rgba(255,255,255,${.75*lr})`;g.lineWidth=s*.0035;g.beginPath();for(const [x,y,r] of holes){g.moveTo(x+r*cos(.2),y+r*sin(.2));g.arc(x,y,r,.2,1.9)}g.stroke()}
  // the steel bar that does the punching, row by row
  const v=(k-.05)/.5*ny,on=min(seg(.0,.05),1-seg(.56,.62));if(on>0){const j=min(ny-1,max(0,floor(v))),f=C(v-j),y=(j+iq(C((f-.74)/.26)))*cy+cy*.5-cell*.62,x=j%2?w*(1-C(f/.74)):w*C(f/.74),H=cell*.24;g.globalAlpha=on;soft(g,s*.03,s*.014,.45,()=>fill(lin(0,y-H/2,0,y+H/2,'#f7f8fb','#aeb4c0','#6d7480','#c9ced8'),()=>rr(-s*.05,y-H/2,w+s*.1,H,H/2)));const hd=hump((f*nx/.74)%1)*(f<.74?1:0);soft(g,s*.035,s*.016,.45,()=>fill(lin(0,y-cell*.34,0,y+cell*.42,sh(c[0],.35),c[0],sh(c[0],-.28)),()=>rr(x-cell*.3,y-cell*.36+hd*cell*.13,cell*.6,cell*.62,cell*.13)));fill('#ffffff66',()=>rr(x-cell*.22,y-cell*.3+hd*cell*.13,cell*.44,cell*.09,cell*.05));g.globalAlpha=1}
  // the round bits flutter down
  for(const [x,y,,t0,i] of holes){const u=seg(t0+.02,t0+.4);if(u<=0||u>=1)continue;const r=cell*.31,X=x+sin(u*7+i)*s*.05*u,Y=y+u*s*.05+u*u*h*.62,sx=cos(u*(9+5*rnd(i))+0),z=1+.25*u;at(X,Y,u*(rnd(i+4)-.5)*5,z,()=>{g.scale(max(.06,abs(sx)),1);soft(g,s*.022,s*.014,.32,()=>fill('#fffaf6',()=>dot(0,0,r)));if(sx>0)clip(()=>dot(0,0,r*.99),()=>{g.drawImage(A,-x,-y,w,h);g.fillStyle=`rgba(0,0,0,${.3*(1-sx)})`;g.fillRect(-r,-r,r*2,r*2)});else fill(`rgba(60,30,50,${.12+.2*(1+sx)})`,()=>dot(0,0,r))})}});

add('calendar','Calendar Days',2.4,['#ff2e86','#fffdf9'],({g,A,B,k,w,h,c,t,s})=>{const [mo,d0]=words(t,2),n=7,num=parseInt(d0,10),ein=iq(seg(0,.13))+.045*hump(seg(.11,.19)),gr=iq(seg(.74,.98)),Z=min(w*.8,h*.74),pw=min(w*.8,Z*.92),ph=min(h*.62,pw*1.12),y0=h/2-ph/2+s*.03,x0=w/2-pw/2,hd=ph*.2;a();dim(g,w,h,.42*seg(0,.13)*(1-gr));const dy=(1-ein)*-(h*.5+ph*.7);
  const tt=i=>{let q=.15,d=.105;for(let j=0;j<i;j++){q+=d;d*=.8}return q},page=(i,X,Y)=>{fill(c[1],()=>rr(X,Y,pw,ph,s*.014));clip(()=>rr(X,Y,pw,ph,s*.014),()=>{g.fillStyle=lin(0,Y,0,Y+hd,sh(c[0],.12),c[0]);g.fillRect(X,Y,pw,hd);if(mo)T(X+pw/2,Y+hd*.6,hd*.52,F.lil,ink(c[0]),pw*.8,{s:mo});const str=Number.isFinite(num)?String((num+i-1)%31+1):d0;if(str)T(X+pw/2,Y+hd+(ph-hd)*.5,(ph-hd)*.74,F.black,ink(c[1]),pw*.84,{s:str});fib(g,.055);g.fillStyle=lin(0,Y+ph*.82,0,Y+ph,'rgba(80,40,60,0)','rgba(80,40,60,.12)');g.fillRect(X,Y,pw,ph)})};
  g.save();g.translate(0,dy*(1-gr));
  // the block of pages left, thinner each time
  const left=n-Array.from({length:n},(_,i)=>k>tt(i)?1:0).reduce((q,v)=>q+v,0);if(gr<1){g.globalAlpha=1-seg(.8,.92);soft(g,s*.08,s*.035,.45,()=>fill(sh(c[1],-.2),()=>rr(x0,y0,pw,ph+s*.004*(left+1),s*.014)));for(let i=left;i>0;i--)fill(i%2?sh(c[1],-.14):c[1],()=>rr(x0+s*.0015*i,y0+s*.004*i,pw,ph,s*.014));g.globalAlpha=1}
  // the last page is B: it lifts off the wall towards the camera
  const li=hump(gr)*.5,M=mix([x0,y0,pw,ph,s*.014],[0,0,w,h,0],gr);if(gr<1)soft(g,s*(.02+.16*li),s*(.006+.08*li),.45,()=>fill('#fff',()=>rr(...M)));clip(()=>rr(...M),()=>cover(g,B,w,h,...M.slice(0,4)));
  for(let i=n-1;i>=0;i--){const t0=tt(i),u=seg(t0,t0+.2);if(u>=1)continue;if(u<=0){page(i,x0,y0);continue}const sd=rnd(i+2)>.5?1:-1,e=u*u,pl=eo(C(u*3));g.save();g.translate(w/2+sd*(e*w*.5+pl*s*.03),y0+pl*s*.02+e*h*1.05-hump(u*.7)*s*.12);g.rotate(sd*(-pl*.1-e*1.9));const cr=1-.42*hump(C(u*1.25));g.transform(1,sd*.12*hump(u),sd*-.2*hump(C(u*1.3)),cr,0,0);soft(g,s*.07,s*.04,.35,()=>fill('#fff',()=>rr(-pw/2,0,pw,ph,s*.014)));page(i,-pw/2,0);
    // the bottom rolls up as it comes away
    const cu=ph*.3*hump(C(u*1.2));if(cu>1){g.fillStyle=lin(0,ph-cu,0,ph,'rgba(40,10,30,0)','rgba(40,10,30,.3)','rgba(255,255,255,.75)','rgba(120,80,100,.35)');g.fillRect(-pw/2,ph-cu,pw,cu)}g.restore()}
  if(gr<1){g.globalAlpha=1-seg(.74,.84);const m=11;for(let i=0;i<m;i++){const x=x0+pw*(i+.75)/(m+.5);fill('#2b1720',()=>dot(x,y0+s*.024,s*.0085));g.lineCap='round';g.strokeStyle='#707784';g.lineWidth=s*.0085;g.beginPath();g.moveTo(x,y0+s*.022);g.quadraticCurveTo(x+s*.012,y0-s*.03,x-s*.004,y0-s*.022);g.stroke();g.strokeStyle='#f2f5fa';g.lineWidth=s*.003;g.stroke()}}g.restore()},{text:'JAN|1'});

// A clip as a quick ink drawing on white: the differences between it and itself moved a little.
const INK={};function inked(S,w,h,f,key,big=300){const z=big/max(w,h),W=max(2,round(w*z)),H=max(2,round(h*z)),e=INK[key]||(INK[key]=document.createElement('canvas'));if(e.width!==W||e.height!==H){e.width=W;e.height=H}if(e._no===INK.no)return e;e._no=INK.no;const m=e.getContext('2d'),d=1+rnd(f)*.7,an=.8+rnd(f+9)*.5;m.setTransform(1,0,0,1,0,0);m.globalAlpha=1;m.globalCompositeOperation='source-over';m.drawImage(S,0,0,W,H);m.globalCompositeOperation='difference';m.drawImage(S,cos(an)*d*1.3,sin(an)*d*1.3,W,H);m.globalCompositeOperation='saturation';m.fillStyle='#808080';m.fillRect(0,0,W,H);m.globalCompositeOperation='difference';m.fillStyle='#fff';m.fillRect(0,0,W,H);m.globalCompositeOperation='color-burn';m.fillStyle='#4a4a4a';m.fillRect(0,0,W,H);m.globalCompositeOperation='source-over';return e}
add('flipbook','Flip Book',2.4,['#fffaf0','#f0b795'],({g,A,B,k,w,h,c,s})=>{const p=iq(seg(0,.16)),gr=iq(seg(.8,.985)),Z=.72,W=w*Z,H=h*Z,X=w/2-W/2+s*.02,Y=h/2-H/2,n=22,v=n*(u=>u<.5?L(0,.62,ei(u*2)*.35+u*2*.65):L(.62,1,eo(u*2-1)))(seg(.17,.72)),i0=min(n,floor(v)),col=seg(.7,.82),f=floor(k*20);
  bg(rad(w/2,h*.45,hypot(w,h)*.62,'#6b4a3c','#38241f'));fib(g,.07);
  INK.no=(INK.no||0)+1;const pg=(x,y,Q,E,i,real,tone=0)=>{const S=i>n*.5?B:A;fill(c[0],()=>g.rect(x,y,Q,E));if(real<1){g.save();g.globalCompositeOperation='multiply';const j=(rnd(i+f)-.5)*s*.007;g.drawImage(inked(S,w,h,i%3+f%3,(S===A?'a':'b')+i%3),x+j,y-j*.7,Q,E);g.globalAlpha=.16;g.drawImage(S,x,y,Q,E);g.restore()}if(real>0){g.save();g.globalAlpha=real;g.drawImage(S,x,y,Q,E);g.restore()}if(tone>0){g.fillStyle=`rgba(40,16,10,${tone})`;g.fillRect(x,y,Q,E)}};
  if(p<1&&v<=0){const M=mix([0,0,w,h],[X,Y,W,H],p);soft(g,s*.07*p,s*.03*p,.5,()=>fill('#fff',()=>g.rect(...M)));clip(()=>g.rect(...M),()=>pg(...M,0,1-seg(.05,.16)));return}
  const M=mix([X,Y,W,H],[0,0,w,h],gr),o=1-gr;if(gr<=0){const th=s*.028;soft(g,s*.08,s*.035,.5,()=>fill(sh(c[0],-.22),()=>rr(X-s*.012,Y,W+s*.012+th*.6,H+th*.6,s*.008)));for(let i=6;i>=0;i--)fill(i%2?sh(c[0],-.2):sh(c[0],-.03),()=>g.rect(X,Y,W+th*.09*i*(1-v/n*.7),H+th*.09*i*(1-v/n*.7)))}else soft(g,s*.12*o,s*.05*o,.5,()=>fill('#fff',()=>g.rect(...M)));
  clip(()=>g.rect(...M),()=>{pg(...M,min(n,i0+1),i0>=n?col:0);if(o>0){g.fillStyle=lin(M[0],0,M[0]+M[2]*.16,0,`rgba(50,20,10,${.3*o})`,'rgba(50,20,10,0)');g.fillRect(...M)}});
  // the page in the air, bending round its left edge, and the one just before it
  if(v<n)for(const back of [1,0]){const u=back?(v%1)*.5+.5:(v%1)*.5,i=back?i0-1:i0;if(i<0)continue;const an=u*PI*.96,up=sin(an),m=8;let x=0,y=0;const st=[];for(let j=0;j<m;j++){const q=(j+.5)/m,t=an+up*.75*(q-.55);st.push([x,y,cos(t)/m,-(sin(t)*.16+sin(t)*q*.06)/m*(H/W)]);x+=cos(t)/m;y+=st[j][3]}
      st.forEach(([x0,y0,dx,dy],j)=>{if(abs(dx)*W<.3)return;const wd=W/m;g.save();g.translate(X+x0*W,Y+y0*W);g.transform(dx*W/wd,dy*W/wd,0,1,0,0);g.beginPath();g.rect(0,0,wd+(j<m-1?1:0),H);g.clip();if(dx>0){g.translate(-j*wd,0);pg(0,0,W,H,i,0);g.translate(j*wd,0)}else{g.fillStyle=c[0];g.fillRect(0,0,wd+1,H)}g.fillStyle=`rgba(50,20,12,${.04+.3*up*(1-.6*j/m)})`;g.fillRect(0,0,wd+1,H);g.restore()})}
  // the thumb on the page edges
  const tb=min(eo(seg(.1,.18)),1-ei(seg(.72,.8)));if(tb>0){const x=X+W+s*.03+(1-tb)*s*.4,y=Y+H*.8,b0=sin(v*PI)*s*.004;g.save();g.translate(x,y+b0);g.rotate(-.32);soft(g,s*.04,s*.02,.45,()=>fill(lin(0,-s*.075,0,s*.08,sh(c[1],.22),c[1],sh(c[1],-.22)),()=>rr(-s*.11,-s*.072,s*.6,s*.144,s*.072)));fill(lin(-s*.1,0,s*.02,0,sh(c[1],.62),sh(c[1],.36)),()=>rr(-s*.098,-s*.043,s*.1,s*.086,s*.04));g.strokeStyle=al(sh(c[1],-.4),.4);g.lineWidth=s*.003;g.beginPath();rr(-s*.098,-s*.043,s*.1,s*.086,s*.04);g.stroke();for(const q of [.06,.085]){g.beginPath();g.moveTo(s*q,-s*.035);g.quadraticCurveTo(s*(q+.012),0,s*q,s*.035);g.stroke()}g.restore()}});

add('paperweave','Paper Weave',2,['#fff6ec'],({g,A,B,k,w,h,c,s})=>{const z=s/5,nx=max(3,round(w/z)),ny=max(3,round(h/z)),cx=w/nx,cy=h/ny,tight=io(seg(.6,.95)),e=1-tight,gp=s*.013*e*seg(0,.1),lx=j=>iq(seg(.03+(j%2)*.03+j/ny*.16,.4+(j%2)*.03+j/ny*.16)),ly=i=>iq(seg(.36+(i%3)*.03+i/nx*.12,.72+(i%3)*.03+i/nx*.12));
  a();// slits open in A so it reads as strips
  const sl=min(seg(0,.12),e);if(sl>0){g.strokeStyle=`rgba(20,6,20,${.5*sl})`;g.lineWidth=max(.8,s*.004);g.beginPath();for(let i=1;i<nx;i++){g.moveTo(i*cx,0);g.lineTo(i*cx,h)}g.stroke();g.strokeStyle=`rgba(255,255,255,${.35*sl})`;g.lineWidth=max(.6,s*.0022);g.beginPath();for(let i=1;i<nx;i++){g.moveTo(i*cx+s*.004,0);g.lineTo(i*cx+s*.004,h)}g.stroke()}
  // one strip through its cells. over = the cells where it lies on top
  const strip=(hz,i,p,sgn)=>{if(p<=0)return;const n=hz?nx:ny,off=(1-p)*(hz?w:h)*1.04*sgn;for(let m=0;m<n;m++){if((i+m)%2===(hz?1:0))continue;const X=(hz?m:i)*cx,Y=(hz?i:m)*cy,x=hz?max(X,off):X+gp,y=hz?Y+gp:max(Y,off),x1=hz?min(X+cx,off+w):X+cx-gp,y1=hz?Y+cy-gp:min(Y+cy,off+h);if(x1<=x||y1<=y)continue;
      const q=.42*e;if(q>0)fill(`rgba(20,6,22,${q})`,()=>hz?g.rect(x,y+s*.012*e,x1-x,y1-y+s*.004):g.rect(x+s*.01*e,y,x1-x+s*.002,y1-y));
      clip(()=>g.rect(x,y,x1-x+(e<=0?.6:0),y1-y+(e<=0?.6:0)),()=>{g.drawImage(B,hz?off:0,hz?0:off,w,h);if(e>0){const d=hz?lin(X,0,X+cx,0,`rgba(20,6,22,${.5*e})`,`rgba(20,6,22,0)`,`rgba(255,255,255,${.12*e})`,`rgba(20,6,22,0)`,`rgba(20,6,22,${.5*e})`):lin(0,Y,0,Y+cy,`rgba(20,6,22,${.5*e})`,`rgba(20,6,22,0)`,`rgba(255,255,255,${.12*e})`,`rgba(20,6,22,0)`,`rgba(20,6,22,${.5*e})`);g.fillStyle=d;g.fillRect(X,Y,cx,cy)}});
      if(e>0){g.strokeStyle=al(c[0],.75*e);g.lineWidth=s*.0035;g.beginPath();if(hz){g.moveTo(x,y);g.lineTo(x1,y);g.moveTo(x,y1);g.lineTo(x1,y1)}else{g.moveTo(x,y);g.lineTo(x,y1);g.moveTo(x1,y);g.lineTo(x1,y1)}g.stroke()}}};
  for(let j=0;j<ny;j++)strip(true,j,lx(j),j%2?1:-1);for(let i=0;i<nx;i++)strip(false,i,ly(i),i%2?1:-1);
  if(tight>.0){g.globalAlpha=ei(seg(.88,.99));b();g.globalAlpha=1}fib(g,.06*e*seg(0,.12))});

// ================= MANGA & ANIME =================
// A brush line through points: thin, thick in the middle, thin again. f0 and f1 say how thin the ends are.
const brush=(g,pts,W,f0=.1,f1=.1)=>{const n=pts.length,l=[],r=[];pts.forEach(([x,y],i)=>{const a0=pts[max(0,i-1)],b0=pts[min(n-1,i+1)],d=hypot(b0[0]-a0[0],b0[1]-a0[1])||1,u=n>1?i/(n-1):0,z=W/2*(u<.5?L(f0,1,sin(u*PI)):L(f1,1,sin(u*PI))),nx=-(b0[1]-a0[1])/d*z,ny=(b0[0]-a0[0])/d*z;l.push([x+nx,y+ny]);r.unshift([x-nx,y-ny])});pol([...l,...r])};
const line=(x0,y0,x1,y1,n=8,am=0,q=0)=>Array.from({length:n+1},(_,i)=>{const u=i/n,o=am*(rnd(i*1.7+q)-.5)*sin(u*PI)*2,d=hypot(x1-x0,y1-y0)||1;return [L(x0,x1,u)-(y1-y0)/d*o,L(y0,y1,u)+(x1-x0)/d*o]});
// Lines racing towards a point, as drawn round a shock. They stay outside r0.
const focus=(g,x,y,r0,R,n,q,wide=.03)=>{for(let i=0;i<n;i++){const u=(i+rnd(i*3.1+q)*.8)/n*TAU,r=r0*(.85+rnd(i+q*7)*.55),d=wide*(.3+rnd(i*2+q)),cx=cos(u),sy=sin(u);g.moveTo(x+cx*r,y+sy*r);g.lineTo(x+cos(u-d)*R,y+sin(u-d)*R);g.lineTo(x+cos(u+d)*R,y+sin(u+d)*R);g.closePath()}};
// A colour for words that can always be read on the one behind them.
const onto=(back,q)=>pale(back)?(pale(q)?'#241318':q):(pale(q)?q:'#ffffff');
// Sheets for treated clips, one per use, filled again on every drawing.
const SH={};const sheet=(key,w,h,big)=>{const z=big/max(w,h),W=max(2,round(w*z)),H=max(2,round(h*z)),e=SH[key]||(SH[key]=document.createElement('canvas'));if(e.width!==W||e.height!==H){e.width=W;e.height=H}const m=e.getContext('2d');m.setTransform(1,0,0,1,0,0);m.globalAlpha=1;m.globalCompositeOperation='source-over';return [e,m,W,H]};
const flat=(m,op,q,W,H,am=1)=>{m.globalCompositeOperation=op;m.globalAlpha=am;m.fillStyle=q;m.fillRect(0,0,W,H);m.globalAlpha=1};
const punch=(m,e,n)=>{m.globalCompositeOperation='overlay';for(let i=0;i<n;i++)m.drawImage(e,0,0)};
let DOTS=null;const dotsTile=()=>{if(DOTS)return DOTS;const n=12,e=DOTS=document.createElement('canvas');e.width=e.height=n;const m=e.getContext('2d'),d=m.createImageData(n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const v=128-105*(cos((x+.5)/n*TAU)+cos((y+.5)/n*TAU))/2*1.05,i=(y*n+x)*4;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}m.putImageData(d,0,0);return e};
// A clip as a printed manga page: solid blacks, dots for the greys, inked outlines.
const manga=(S,w,h,key)=>{const [e,m,W,H]=sheet('m'+key,w,h,max(420,min(960,max(w,h))));m.drawImage(S,0,0,W,H);flat(m,'saturation','#808080',W,H);flat(m,'source-over','#fff',W,H,.14);m.globalCompositeOperation='source-over';m.globalAlpha=.5;const p=m.createPattern(dotsTile(),'repeat');m.save();m.rotate(PI/4);const z=max(.52,max(W,H)/1190);m.scale(z,z);m.fillStyle=p;m.fillRect(-W*3,-H*3,W*8,H*8);m.restore();m.globalAlpha=1;punch(m,e,4);INK.no=(INK.no||0)+1;m.globalCompositeOperation='multiply';m.drawImage(inked(S,w,h,2,'g'+key,560),0,0,W,H);m.globalCompositeOperation='source-over';return e};
// Only the lines, as pencil or as clean ink.
const drawn=(S,w,h,key,n)=>{INK.no=(INK.no||0)+1;const i=inked(S,w,h,3,'d'+key,620),[e,m,W,H]=sheet('l'+key,w,h,620);m.drawImage(i,0,0,W,H);flat(m,'saturation','#808080',W,H);m.globalCompositeOperation='multiply';for(let i=0;i<(n?2:1);i++)m.drawImage(e,0,0);if(n)punch(m,e,n-1);m.globalCompositeOperation='source-over';return e};

add('mangapage','Manga Page',2.6,['#17121a','#ffffff'],({g,A,B,k,w,h,c,t,s,D})=>{const [w0]=words(t,1),go=iq(seg(.2,.76)),out=hump(seg(.1,.88)),ox=w*1.13,oy=h*.66,z=L(1,.7,io(out)),cx=w/2+ox*go,cy=h/2+oy*go,ta=seg(.03,.1),tb=1-seg(.86,.96),gt=s*.05,bw=s*.018,fr=min(seg(.02,.14),1-seg(.84,.95));
  bg(c[1]);g.save();g.imageSmoothingQuality='high';g.translate(w/2,h/2);g.scale(z,z);g.rotate(-.035*io(out));g.translate(-cx,-cy);
  const tone=(q,z0)=>{g.save();const p=g.createPattern(dotsTile(),'repeat');g.globalCompositeOperation='multiply';g.globalAlpha=q;g.scale(z0,z0);g.fillStyle=p;g.fillRect(-w*4/z0,-h*4/z0,w*10/z0,h*10/z0);g.restore()};
  const panel=(p,f)=>{clip(()=>pol(p),f);fill(c[0],()=>{for(let i=0;i<4;i++){const q=p[i],r=p[(i+1)%4],l=hypot(r[0]-q[0],r[1]-q[1]),e=s*.012/l;brush(g,line(L(q[0],r[0],-e),L(q[1],r[1],-e),L(q[0],r[0],1+e),L(q[1],r[1],1+e),10,s*.0016,i*9),bw*1.3*fr+.01,.72,.72)}})};
  const Wx=ox-gt,ya=oy-gt,far=k>.12&&k<.92;
  if(far){// the empty panels around the two pictures
    panel([[ox,-h*.5],[ox+w,-h*.5],[ox+w,ya-h*.12],[ox,ya]],()=>{fill(c[1],()=>g.rect(ox-9,-h,w*2,h*3));fill(c[0],()=>focus(g,ox+w*.5,ya*.42,s*.27,D*1.3,64,3,.028))});
    panel([[0,h+gt],[Wx,h+gt+s*.09],[Wx,h*1.9],[0,h*1.9]],()=>{fill(c[1],()=>g.rect(-9,h,w*2,h*2));tone(.75,s/330);fill(c[0],()=>{for(let i=0;i<26;i++){const y=h*1.05+h*.8*rnd(i+4);brush(g,line(Wx,y,Wx-w*(.3+.6*rnd(i)),y+s*.02,3),s*.012*(.3+rnd(i+9)),.9,.02)}})});
    panel([[-w*.9,-h*.3],[-gt,-h*.3],[-gt,h*1.3],[-w*.9,h*1.2]],()=>{fill(c[1],()=>g.rect(-w,-h,w*2,h*3));tone(.6,s/300)});
    panel([[ox+w+gt,-h*.2],[ox+w*2,-h*.2],[ox+w*2,h*2],[ox+w+gt,h*2]],()=>fill(c[0],()=>g.rect(ox+w,-h,w*2,h*4)));
    panel([[ox,oy+h+gt],[ox+w,oy+h+gt],[ox+w,oy+h*1.6],[ox,oy+h*1.6]],()=>fill(c[1],()=>g.rect(ox-9,oy+h,w*2,h)));panel([[0,-h*.6],[Wx,-h*.6],[Wx,-gt],[0,-gt]],()=>{fill(c[1],()=>g.rect(-9,-h,w*2,h*2));tone(.4,s/330)});
    if(w0){const X=ox+min(w*.36,s*.5),Y=ya*.6,p=bk(seg(.28,.37)),W=s*.62,H=s*.17;if(p>0)at(X,Y,-.05,p,()=>{fill(c[1],()=>g.rect(-W/2,-H/2,W,H));fill(c[0],()=>{const e=[[-W/2,-H/2],[W/2,-H/2],[W/2,H/2],[-W/2,H/2]];for(let i=0;i<4;i++)brush(g,line(...e[i],...e[(i+1)%4],8,s*.002,i),s*.013,.6,.6)});T(0,0,s*.11,F.comic,onto(c[1],c[0]),W*.88,{s:w0})})}}
  if(go<.97)panel([[0,0],[w,0],[w,h],[0,h]],()=>{if(ta<1)g.drawImage(A,0,0,w,h);if(ta>0){g.save();g.globalAlpha=ta;g.drawImage(manga(A,w,h,'a'),0,0,w,h);g.restore()}});
  if(go>.03)panel([[ox,oy],[ox+w,oy],[ox+w,oy+h],[ox,oy+h]],()=>{if(tb<1)g.drawImage(B,ox,oy,w,h);if(tb>0){g.save();g.globalAlpha=tb;g.drawImage(manga(B,w,h,'b'),ox,oy,w,h);g.restore()}});
  fib(g,.05*io(out));g.restore()},{text:'MEANWHILE...'});

add('powerup','Power-Up Aura',2,['#ffb400','#ff5a00','#fff6c2'],({g,A,B,k,w,h,c,s,D})=>{const f=floor(k*36),up=io(seg(.02,.34)),cl=ei(seg(.3,.5)),op=io(seg(.51,.95))*.6+ei(seg(.51,.95))*.4,tr=hump(seg(.03,.6))*s*.009,jx=(rnd(f)-.5)*tr*2,jy=(rnd(f+50)-.5)*tr*2,z=1+tr/s*3;
  // the edge of the fire: tongues that lean upwards, drawn on threes
  const n=46,edge=(lv,q,am)=>{const e=[];for(let i=0;i<n*2;i++){const u=i/(n*2)*TAU,cx=cos(u),sy=sin(u),sq=1/max(abs(cx)/(w/2),abs(sy)/(h/2)),r0=L(sq,hypot(w,h)*.5,.35),T0=i%2?0:am*(.35+.9*rnd(i*1.3+q+floor(f/3)*7)),r=max(0,r0*lv-T0*min(1,lv*2)*s*.3);e.push([w/2+cx*r,h/2+sy*r*1-(i%2?0:am*s*.05*(1-abs(sy)))])}return e};
  if(op<=0){g.save();g.translate(w/2+jx,h/2+jy);g.scale(z,z);g.drawImage(A,-w/2,-h/2,w,h);g.restore();g.save();g.globalCompositeOperation='overlay';g.globalAlpha=.55*up;g.fillStyle=rad(w/2,h/2,D*.55,sh(c[0],.55),c[0],c[1]);g.fillRect(0,0,w,h);g.restore();
    const lv=1.1-.2*up;[[c[1],0,1],[c[0],.075,.92],[c[2],.17,.75]].forEach(([q,o,am],i)=>{const l=(lv+o*1.1)*(1-cl*(1.06-o*.8));clip(()=>g.rect(0,0,w,h),()=>{g.fillStyle=q;g.beginPath();g.rect(-w,-h,w*3,h*3);const e=edge(max(0,l),i*13,am*up*(1+cl*.4));g.moveTo(...e[0]);for(let j=1;j<=e.length;j+=1){const p0=e[(j-1)%e.length],p1=e[j%e.length],mx=(p0[0]+p1[0])/2,my=(p0[1]+p1[1])/2;g.quadraticCurveTo(L(mx,w/2,.06),L(my,h/2,.02)+s*.012,p1[0],p1[1])}g.closePath();g.fill('evenodd')})})}
  else{b();const l=op*1.75;[[c[1],0],[c[0],.09],[c[2],.21]].forEach(([q,o],i)=>{const r=l*(1+o*1.7)-.04;g.fillStyle=q;g.beginPath();g.rect(-w,-h,w*3,h*3);const e=edge(max(0,r),i*13+4,-.6*min(1,op*3));e.forEach((v,j)=>j?g.lineTo(...v):g.moveTo(...v));g.closePath();if(i)return void(g.fill('evenodd'));g.fill('evenodd')});const gl=1-seg(.54,.86);if(gl>0){g.save();g.globalCompositeOperation='screen';g.globalAlpha=gl*.7;g.fillStyle=rad(w/2,h/2,D*.55,c[2],al(c[0],.4),al(c[1],0));g.fillRect(0,0,w,h);g.restore()}}
  // little stones leave the ground, then are thrown out
  for(let i=0;i<20;i++){const t0=.05+.2*rnd(i+3),u=seg(t0,.52),v=eo(seg(.52,.8));if(u<=0||v>=1)continue;const X=w*rnd(i*2.3),Y0=h*(1.03+.04*rnd(i)),Y=L(Y0,h*(.35+.6*rnd(i+8)),io(u))+sin(k*20+i)*s*.006,dx=X-w/2,dy=Y-h/2,q=1+v*3,r=s*(.012+.022*rnd(i+5));at(w/2+dx*q,h/2+dy*q,i+k*5*(rnd(i)-.5),1,()=>{const P0=Array.from({length:6},(_,j)=>[cos(j/6*TAU)*r*(.7+.5*rnd(i*7+j)),sin(j/6*TAU)*r*(.7+.5*rnd(i*7+j+30))]);fill('#241318',()=>pol(P0.map(([x,y])=>[x*1.22,y*1.22])));fill('#6b4a45',()=>pol(P0));fill('#c89a72',()=>pol([P0[3],P0[4],P0[5],[0,0]]))})}
  const wh=hump(seg(.46,.56));if(wh>0){g.fillStyle=al(c[2],wh);g.fillRect(0,0,w,h)}});

add('cleancut','Clean Cut',1.6,['#ffffff'],({g,A,B,k,w,h,c,s,D})=>{const an=w>h?-.32:-.62,ux=cos(an),uy=sin(an),nx=-uy,ny=ux,R=D*1.1,fl=seg(.09,.2),ho=seg(.2,.44),sl=seg(.44,.97),d=iq(sl)*.55+ei(sl)*.45,sp=d*D*.92,gap=(eo(seg(.42,.56))*.012+d*.62)*D,cx=w/2,cy=h/2;
  b();if(d<1)dim(g,w,h,.35*(1-seg(.5,.92)));
  for(const q of [-1,1]){g.save();g.translate(ux*sp*q+nx*gap*q*.55,uy*sp*q+ny*gap*q*.55);g.translate(cx,cy);g.rotate(q*.07*d);g.translate(-cx,-cy);const P0=[[cx-ux*R,cy-uy*R],[cx+ux*R,cy+uy*R],[cx+ux*R+nx*R*q,cy+uy*R+ny*R*q],[cx-ux*R+nx*R*q,cy-uy*R+ny*R*q]];
    if(k>.42){g.save();g.beginPath();g.rect(0,0,w,h);g.clip();soft(g,s*.05,s*.02*q,.45*seg(.42,.5),()=>fill('#000',()=>{pol(P0)}));g.restore()}
    clip(()=>{pol(P0)},()=>{a();const e=seg(.42,.5);if(e>0){const x=cx,y=cy;g.fillStyle=lin(x,y,x+nx*q*s*.09,y+ny*q*s*.09,al(c[0],.85*e),al(c[0],0));g.fillRect(0,0,w,h)}});g.restore()}
  // the light in the gap
  const sv=hump(seg(.42,.72));if(sv>0){g.save();g.globalCompositeOperation='screen';g.translate(cx,cy);g.rotate(an);const H=gap*.8+s*.02;g.fillStyle=lin(0,-H,0,H,al(c[0],0),al(c[0],sv),al(c[0],0));g.fillRect(-R,-H,R*2,H*2);g.restore()}
  // one stroke, then nothing for a beat
  if(fl>0&&k<.5){const x0=L(-1,1,max(0,fl*1.5-.5)),x1=L(-1,1,min(1,fl*1.25)),q=1-seg(.2,.3),W=s*.02*(1-.7*seg(.17,.3)),P1=v=>[cx+ux*D*.62*v,cy+uy*D*.62*v];if(q>0||fl<1){g.save();g.globalAlpha=fl<1?1:q;g.shadowColor=c[0];g.shadowBlur=s*.04;fill(c[0],()=>brush(g,line(...P1(x0),...P1(x1),12),W,.02,.02));g.restore();
      if(fl<1){const [x,y]=P1(x1);fill(c[0],()=>star(x,y,s*.09*hump(fl),4,.12,an))}}
    const gl=hump(seg(.3,.42));if(gl>0){const [x,y]=P1(L(-.6,.6,seg(.3,.42)));g.save();g.globalAlpha=gl;fill(c[0],()=>star(x,y,s*.085,4,.1,.3));g.restore()}
    g.strokeStyle=al(c[0],.45*ho);g.lineWidth=max(.8,s*.0025);g.beginPath();g.moveTo(...P1(-1));g.lineTo(...P1(1));g.stroke()}});

add('shockframe','Shock Frame',1.4,['#0c0810','#ffffff'],({g,A,B,k,w,h,c,s,D})=>{const f=floor(k*26),sha=(q,am)=>[(rnd(q)-.5)*am*s,(rnd(q+31)-.5)*am*s],
    neg=(S,key)=>{const [e,m,W,H]=sheet('n'+key,w,h,760);m.drawImage(S,0,0,W,H);flat(m,'saturation','#808080',W,H);punch(m,e,3);flat(m,'difference','#fff',W,H);flat(m,'screen',c[0],W,H);flat(m,'multiply',c[1],W,H);m.globalCompositeOperation='source-over';return e},on=k<.5;
  const pic=(S,z,[x,y])=>{g.save();g.translate(w/2+x,h/2+y);g.scale(z,z);g.drawImage(S,-w/2,-h/2,w,h);g.restore()},jag=(q,am,col)=>fill(col,()=>focus(g,w/2,h/2,s*.52*(2-am)+D*.12,D*1.2,76,floor(q),.024));
  if(k<.07){a();return}
  if(on){const u=seg(.07,.5);pic(neg(A,'a'),1.03+.06*u,sha(floor(f/2),.012));jag(floor(f/3),L(.55,1,eo(u*1.6)),c[1]);
    fill(c[0],()=>focus(g,w/2,h/2,s*.72+D*.08,D*1.2,40,floor(f/3)+20,.014));
    // the crack runs through on twos, then opens
    const cr=seg(.26,.38),wd=seg(.38,.5);if(cr>0){const n=9,P0=Array.from({length:n+1},(_,i)=>{const v=i/n;return [L(w*.86,w*.12,v)+(i%n?(i%2?1:-1)*s*(.09+.09*rnd(i+2)):0),L(-h*.05,h*1.05,v)+(rnd(i)-.5)*h*.03]}),m=max(2,ceil(cr*(n+1))),Q=P0.slice(0,m),W=s*(.018+.11*ei(wd));if(Q.length>1){const zz=q=>{const l=Q.map(([x,y],i)=>[x+q*(.35+.8*rnd(i+3)),y-q*.2]),r=Q.map(([x,y],i)=>[x-q*(.35+.8*rnd(i+13)),y+q*.2]);if(cr<1){l[l.length-1]=Q.at(-1);r[r.length-1]=Q.at(-1)}pol([...l,...r.reverse()])};fill(c[0],()=>zz(W+s*.014));fill(c[1],()=>zz(W));fill(c[1],()=>{for(let i=1;i<m-1;i++){const [x,y]=P0[i],q=i%2?1:-1;pol([[x,y-s*.012],[x+q*s*(.12+.1*rnd(i+6)),y+s*(.05*rnd(i)-.01)],[x,y+s*.012]])}})}}
    const wh=seg(.46,.5);if(wh>0){g.fillStyle=al(c[1],wh);g.fillRect(0,0,w,h)}}
  else{const u=seg(.5,.9),sk=(1-eo(u))**1.5,z=1+.1*sk,xy=[sin(u*34)*s*.035*sk,cos(u*27)*s*.02*sk],nm=seg(.56,.7);pic(B,z+.02*sk,xy);if(nm<1){g.save();g.globalAlpha=1-nm;pic(neg(B,'b'),z+.02*sk,xy);g.restore();jag(floor(f/3),1-.8*seg(.5,.7),al(c[1],1-nm))}const wh=1-seg(.5,.55);if(wh>0){g.fillStyle=al(c[1],wh);g.fillRect(0,0,w,h)}}});

add('ribbonspin','Ribbon Transformation',2.5,['#ff5fa8','#ffd6ec','#c9e4ff','#fff3b8'],({g,A,B,k,w,h,c,s,D})=>{const sh0=iq(seg(0,.16)),ex=iq(seg(.84,.985)),e=sh0*(1-ex),z=1-.2*e,cx=w/2,cy=h/2,PW=w*z,PH=h*z,rx=PW/2+s*.07*e,wr=seg(.08,.46),un=seg(.56,.86),n=max(5,round(PH/s*5)),pitch=PH/n,th=pitch*L(.42,1.5,iq(seg(.3,.47)))*(1-.35*seg(.58,.8)),bot=cy+PH/2-pitch*.1,S=k<.51?A:B;
  bg(lin(0,0,w*.3,h,c[2],c[1],c[3]));fill(al('#ffffff',.5),()=>{for(let i=0;i<9;i++){const x=w*rnd(i+2),y=h*rnd(i+12)-k*s*.12;for(let j=0;j<3;j++)dot(x+j*s*.05-s*.05,y+(j%2?-s*.02:0),s*(.045+.02*rnd(i+j)))}});
  // one long ribbon: u counts its turns from the bottom to the top, half of each turn in front
  const P0=u=>{const an=u*TAU;return [cx-cos(an)*rx,bot-u*pitch+sin(an)*pitch*.22,sin(an)]},U0=eo(un)*.35*n+io(un)*.65*n,U1=io(wr)*n*.999,m=18;
  const seg0=(front)=>{for(let i=0;i<n;i++){const v0=i+(front?0:.5),v1=v0+.5,q0=max(v0,U0),q1=min(v1,U1);if(q1<=q0)continue;const up=[],dn=[];for(let j=0;j<=m;j++){const u=L(q0,q1,j/m),[x,y]=P0(u),tp=min(1,(U1-u)*3.2+(wr>=1?1:0),(u-U0)*3.2+(un<=0?1:0)),t0=th/2*(front?1:.72)*(.35+.65*max(.12,tp))*(1+.06*sin(u*9));up.push([x,y-t0]);dn.unshift([x,y+t0])}
      const x0=cx-rx,x1=cx+rx,sf=()=>pol([...up,...dn]);if(front){soft(g,s*.03,s*.014,.3,()=>fill(lin(x0,0,x1,0,sh(c[0],-.28),sh(c[0],.12),sh(c[0],.72),c[0],sh(c[0],.35),sh(c[0],-.22)),sf));g.strokeStyle=al('#ffffff',.65);g.lineWidth=s*.004;g.beginPath();up.forEach((p,j)=>j?g.lineTo(...p):g.moveTo(...p));g.stroke()}else fill(lin(x0,0,x1,0,sh(c[0],-.2),sh(c[0],-.42),sh(c[0],-.2)),sf)}};
  if(e>0)seg0(false);if(e>0)soft(g,s*.09*e,s*.03*e,.28,()=>fill('#fff',()=>rr(cx-PW/2-s*.012*e,cy-PH/2-s*.012*e,PW+s*.024*e,PH+s*.024*e,s*.03*e)));clip(()=>rr(cx-PW/2,cy-PH/2,PW,PH,s*.025*e),()=>g.drawImage(S,cx-PW/2,cy-PH/2,PW,PH));if(e>0)seg0(true);
  // stars that trail the end of the ribbon
  const spark=(x,y,r,q)=>{if(r<=0)return;g.save();g.shadowColor=c[0];g.shadowBlur=s*.02;fill(q,()=>star(x,y,r,4,.2,0));g.restore()};
  for(let i=0;i<22;i++){const on=wr<1&&wr>0?U1:un>0&&un<1?U0:-1;if(on<0)break;const u=on-i*.085;if(u<0)break;const [x,y]=P0(u),q=1-i/22;spark(x+(rnd(i)-.5)*s*.12,y+(rnd(i+7)-.5)*s*.12+i*s*.003,s*(.012+.035*rnd(i+3))*q*(.6+.4*sin(k*60+i*2)),i%3?'#ffffff':c[3])}
  const bu=seg(.44,.62);if(bu>0&&bu<1){g.save();g.globalCompositeOperation='screen';const q=hump(bu);g.fillStyle=rad(cx,cy,D*.55,al('#ffffff',q),al(c[1],q*.55),al(c[1],0));g.fillRect(0,0,w,h);g.restore();for(let i=0;i<18;i++){const an=i/18*TAU+i,r=eo(bu)*D*(.18+.3*rnd(i+4));spark(cx+cos(an)*r,cy+sin(an)*r,s*(.03+.05*rnd(i))*(1-bu)*1.3,i%2?'#ffffff':c[3])}spark(cx,cy,s*.5*q,'#ffffff')}});

add('thoughtbubble','Thought Bubble',2.1,['#1b1420','#ffffff'],({g,A,B,k,w,h,c,s,D})=>{a();const f=floor(k*24),lw=s*.016,gr=ei(seg(.52,.97)),cx=L(w*.54,w/2,gr),cy=L(h*.4,h/2,gr),x0=w*.1,y0=h*.93;dim(g,w,h,.22*seg(.05,.25)*(1-gr));
  const puffs=[[.02,.035],[.09,.055],[.16,.08]];puffs.forEach(([t0,r],i)=>{const u=bk(seg(t0,t0+.09)),q=1-seg(.5,.62);if(u<=0||q<=0)return;const v=(i+.6)/3.7,x=L(x0,cx-w*.12,v)+sin(k*9+i*2)*s*.008,y=L(y0,cy+min(h*.3,s*.42),v**.9),z=s*r*u*q;fill(c[0],()=>g.ellipse(x,y,z*1.15+lw*.55,z+lw*.55,0,0,TAU));fill(c[1],()=>g.ellipse(x,y,z*1.15,z,0,0,TAU));fill(al(c[0],.12),()=>g.ellipse(x+z*.2,y+z*.35,z*.75,z*.45,0,0,TAU));fill(c[1],()=>g.ellipse(x-z*.05,y-z*.12,z*.98,z*.72,0,0,TAU))});
  const p=bk(seg(.23,.4));if(p<=0)return;const bob=sin(seg(.4,.6)*PI*2)*s*.008,Z=p*(1+gr*(D/s)*1.75),W=min(w*.42,s*.62)*Z,H=min(h*.23,s*.38)*Z,n=13,lob=Array.from({length:n},(_,i)=>{const an=i/n*TAU+.2,q=.85+.35*rnd(i+3)+.05*sin(floor(f/3)*2.1+i*1.9)*(1-gr);return [cx+cos(an)*W*.8,cy+bob+sin(an)*H*.76,H*.36*q]}),shape=o=>{lob.forEach(([x,y,r])=>dot(x,y,r+o));g.moveTo(cx+W*.86+o,cy+bob);g.ellipse(cx,cy+bob,W*.86+o,H*.84+o,0,0,TAU)},l=lw*(1+gr*.8);
  soft(g,s*.05,s*.025,.3,()=>fill(c[0],()=>shape(l)));fill(c[1],()=>shape(0));
  // clip B with a soft white dream edge that goes as the cloud grows
  const M=mix([cx-W*1.1,cy+bob-H*1.12,W*2.2,H*2.24],[0,0,w,h],io(seg(.5,.8))),e=1-seg(.6,.85);clip(()=>shape(0),()=>{cover(g,B,w,h,...M,L(1.02,1,gr));if(e>0){g.save();g.translate(cx,cy+bob);g.scale(1,H/W);const r=W*1.12,q=g.createRadialGradient(0,0,r*.52,0,0,r);q.addColorStop(0,al(c[1],0));q.addColorStop(.75,al(c[1],.55*e));q.addColorStop(1,al(c[1],e));g.fillStyle=q;g.fillRect(-r*2,-r*3,r*4,r*6);g.restore()}});
  if(gr<.7){g.strokeStyle=al(c[0],.8*(1-gr/.7));g.lineCap='round';for(const i of [1,4,8,10]){const [x,y,r]=lob[i],an=atan2(y-cy,x-cx);g.lineWidth=l*.5;g.beginPath();g.arc(x,y,r*.78,an-.5,an+.45);g.stroke()}}});

add('smearframe','Smear Frame',1.2,['#1a1118'],({g,A,B,k,w,h,c,s,D})=>{const f=floor(k*24)/24,ou=ei(seg(.06,.3)),wi=-.035*hump(seg(0,.11)),inn=seg(.62,.97),x=w*(wi+ou*1.25),sm=min(seg(.08,.24),1-seg(.6,.74)),bw=1-bk(seg(.6,.86)),sc=1+ou*.9,S=k<.45?A:B;
  // flat colours of a clip: a handful of cells, stretched wide
  const few=(P,key)=>{const [e,m]=sheet('s'+key,100,100,16),W=e.width;m.drawImage(P,0,0,W,W);m.globalCompositeOperation='saturation';m.globalCompositeOperation='source-over';return e};const fa=few(A,'a'),fb=few(B,'b'),mid=io(seg(.34,.6)),N0=fa.width;
  const smear=(P,am)=>{if(am<=0)return;g.save();g.globalAlpha=am;g.imageSmoothingEnabled=false;const hs=Array.from({length:N0},(_,i)=>.25+1.5*rnd(i*3.3+2)**2),su=hs.reduce((q,v)=>q+v,0);let y=0;for(let i=0;i<N0;i++){const cc=floor((rnd(i*2+1)*.6+.2)*N0),H=h*hs[i]/su;g.drawImage(P,cc,min(N0-1,floor((y+H/2)/h*N0)),1,1,-1,y-1,w+2,H+2);y+=H}g.restore()};
  bg('#fff');smear(fa,1);smear(fb,mid);
  // leaf shapes with an inked edge, whipping past once
  const n=w>h?20:34,run=seg(.1,.72);for(let i=0;i<n;i++){const y=h*((i*.618)%1),H=s*(.05+.12*rnd(i+3)),W=max(w,s)*(.7+.8*rnd(i+5)),t0=rnd(i+9)*.42,u=(run-t0)/.5;if(u<=0||u>=1)continue;const X=L(-W*.75,w+W*.75,u),P=u+t0>.75||mid>.6?fb:fa,cy=floor(C(y/h+(rnd(i)-.5)*.1)*(N0-1)),cc=floor(rnd(i*3+2)*N0),bend=sin(u*PI)*s*.05*(rnd(i+1)-.5),path=o=>{g.moveTo(X-W/2-o*3,y+bend);g.quadraticCurveTo(X,y-H/2-o+bend*.2,X+W/2+o*2,y-bend);g.quadraticCurveTo(X,y+H*.36+o*.7+bend*.2,X-W/2-o*3,y+bend)};fill(c[0],()=>path(s*.009));clip(()=>path(0),()=>{g.save();g.imageSmoothingEnabled=false;g.drawImage(P,cc,cy,1,1,X-W,y-H*2,W*2,H*4);g.restore();fill('rgba(255,255,255,.22)',()=>g.rect(X-W,y-H*.5,W*2,H*.3))})}
  if(sm<=0&&k>.5)b();
  const tongues=(e,o)=>e.forEach(([x0,y0],i)=>{if(!i)return void g.lineTo(x0+o,-9);const [px,py]=e[i-1];i%2?g.quadraticCurveTo(L(px,x0,.75)+o,L(py,y0,.15),x0+o,y0):g.quadraticCurveTo(L(px,x0,.25)+o,L(py,y0,.85),x0+o,y0)});
  // the old clip leaves stretched, with torn points behind it; the new one arrives the same way
  const body=(P,X,st,dir,q)=>{const n=14,e=[],W=max(w*st,w-X);for(let i=0;i<=n;i++){const v=i/n;e.push([X-dir*(i%2?s*.02:s*(.1+.5*rnd(i+2)))*q,h*v])}const far=X+W;const path=o=>{g.moveTo(far+2,-9);tongues(e,-o);g.lineTo(far+2,h+9);g.closePath()};if(q>.01)fill(c[0],()=>path(s*.012));clip(()=>path(0),()=>{const lo=X-s*.7*q;g.save();g.imageSmoothingEnabled=true;g.drawImage(P,0,0,2,P.height,lo,0,X-lo+2,h);g.restore();g.drawImage(P,X,0,W,h)})};
  if(x<w*1.24&&k<.32)body(A,x,sc,1,seg(.05,.2));
  if(k>.6){const X=-w*1.2*bw;const st=1+max(0,bw)*.5;
    const q=C(bw*2.2);if(q>.004){const n=14,lead=X+w*st,e=[];for(let i=0;i<=n;i++)e.push([lead+(i%2?0:s*(.08+.4*rnd(i+4)))*q,h*i/n]);const path=o=>{g.moveTo(-w*3,-9);tongues(e,o);g.lineTo(lead+o,h+9);g.lineTo(-w*3,h+9);g.closePath()};fill(c[0],()=>path(s*.012));clip(()=>path(0),()=>{g.drawImage(B,B.width-2,0,2,B.height,lead-2,0,s*.6*q+4,h);g.drawImage(B,0,0,2,B.height,X-w*2,0,w*2+2,h);g.drawImage(B,X,0,w*st,h)})}else{g.drawImage(B,-abs(X)*.5,0,w+abs(X),h)}}});

add('cutinstrip','Eye Cut-In',1.8,['#ffffff','#ff2e6e','#14101c'],({g,A,B,k,w,h,c,s,D})=>{const an=w>h?-.09:-.2,sl=eo(seg(.03,.15)),op=iq(seg(.56,.96)),f=floor(k*24),sk=(1-seg(.15,.42))*seg(.13,.16),H0=min(h*.17,s*.27),H=L(H0,D*.95,op),jx=(rnd(f)-.5)*s*.035*sk,jy=(rnd(f+9)-.5)*s*.03*sk,cy=h*.46*(1-op)+h*.5*op,X=(1-sl)*-(w/2+D*1.15);
  a();const dm=seg(.02,.12);dim(g,w,h,.55*dm);
  g.save();g.translate(w/2,cy);g.rotate(an*(1-op*.6));
  // streaks racing behind the strip
  for(let i=0;i<44;i++){const y=(rnd(i+1)-.5)*D*1.1,l=D*(.18+.4*rnd(i+4)),v=((rnd(i*2)+k*(3+3*rnd(i+8)))%1),x=L(-D*.75-l,D*.75,v);g.globalAlpha=dm*(1-seg(.8,.95));fill(i%4?al(c[0],.85):c[1],()=>brush(g,line(x,y,x+l,y,4),s*.013*(.3+rnd(i+6)),.02,.7))}g.globalAlpha=1;
  const ed=s*.02*(1-seg(.85,.97)*.5),sk2=s*.09,shape=(o,q=0)=>pol([[-D,-H-o-sk2*.3+q],[D,-H*.86-o+q],[D,H+o+sk2*.3+q],[-D,H*.86+o+q]]);g.translate(X+jx,jy);
  soft(g,s*.06,s*.03,.5,()=>fill(c[2],()=>shape(ed*2.1)));fill(c[1],()=>shape(ed*1.75));fill(c[0],()=>shape(ed));
  clip(()=>shape(0),()=>{g.rotate(-an*(1-op*.6));g.translate(-w/2,-cy);const z=L(L(1.75,1.55,seg(.12,.55)),1,op),y=L(cy-h/2+h*.1*z,0,op);g.translate(w/2,h/2+y);g.scale(z,z);g.drawImage(B,-w/2,-h/2,w,h);if(op<=0){const u=seg(.2,.5);g.fillStyle=lin(-w*.2+w*1.4*(u-.5),0,w*.1+w*1.4*(u-.5),h*.06,'rgba(255,255,255,0)','rgba(255,255,255,.35)','rgba(255,255,255,0)');g.fillRect(-w,-h,w*2,h*2)}});g.restore();
  const wh=hump(seg(.1,.19));if(wh>0){g.fillStyle=al(c[0],wh*.55);g.fillRect(0,0,w,h)}});

add('celstack','Animation Layers',2.8,['#fbf7ee','#5b8cff'],({g,A,B,k,w,h,c,s,D})=>{a();const T0=[.03,.21,.38,.55],fi=seg(.74,.97),bo=1-seg(.8,.95);
  const flatB=()=>{const [q,m1]=sheet('fq',w,h,54);m1.drawImage(B,0,0,q.width,q.height);const [q2,m2]=sheet('fr',w,h,170);m2.imageSmoothingQuality='high';m2.drawImage(q,0,0,q2.width,q2.height);const [e,m,W,H]=sheet('fl',w,h,480);m.imageSmoothingEnabled=true;m.drawImage(q2,0,0,W,H);m.globalAlpha=.6;punch(m,e,1);m.globalCompositeOperation='source-over';m.globalAlpha=.16;m.fillStyle='#fff';m.fillRect(0,0,W,H);m.globalAlpha=1;return e};
  const last=T0.reduce((q,t0,i)=>k>=t0+.13?i:q,-1);
  T0.forEach((t0,i)=>{if(k<=t0||i<last)return;const u=seg(t0,t0+.12),p=eo(u),sl=hump(seg(t0+.09,t0+.16))*(i%2?-1:1),X=(1-p)*(i%2?-1:1)*w*1.12+sl*s*.012,Y=(1-p)*s*.05,r=((1-p)*.09+sl*.006)*(i%2?-1:1);
    g.save();g.translate(w/2+X,h/2+Y);g.rotate(r);if(u<1)soft(g,s*.07,s*.03,.35,()=>fill(al(c[0],i?.5:.9),()=>g.rect(-w/2,-h/2,w,h)));clip(()=>g.rect(-w/2,-h/2,w,h),()=>{g.translate(-w/2,-h/2);
      if(i<2){g.fillStyle=c[0];g.fillRect(0,0,w,h);fib(g,.07);g.globalCompositeOperation='multiply';if(!i){g.globalAlpha=.62;g.drawImage(drawn(B,w,h,'p',0),0,0,w,h);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.strokeStyle=al(c[1],.5);g.lineWidth=max(.8,s*.003);g.beginPath();g.moveTo(w/2,0);g.lineTo(w/2,h);g.moveTo(0,h/2);g.lineTo(w,h/2);g.rect(w*.06,h*.05,w*.88,h*.9);g.moveTo(w/2+s*.3,h/2);g.arc(w/2,h/2,s*.3,0,TAU);g.stroke()}else g.drawImage(drawn(B,w,h,'i',3),0,0,w,h)}
      else if(i===2){g.drawImage(flatB(),0,0,w,h);g.globalCompositeOperation='multiply';g.drawImage(drawn(B,w,h,'i',3),0,0,w,h)}
      else{g.drawImage(B,0,0,w,h);if(fi<1){g.globalAlpha=(1-fi)*.42;g.drawImage(flatB(),0,0,w,h);g.globalAlpha=(1-fi)*.75;g.globalCompositeOperation='multiply';g.drawImage(drawn(B,w,h,'i',3),0,0,w,h)}}
      g.globalAlpha=1;g.globalCompositeOperation='source-over';
      // the gleam of clear plastic, and the peg holes at the top
      const gl=seg(t0+.03,t0+.2),x=L(-w*.7,w*1.5,gl);if(gl<1){g.fillStyle=(()=>{const q=lin(x-s*.35,0,x+s*.2,s*.3,'rgba(255,255,255,0)','rgba(255,255,255,.62)','rgba(255,255,255,.1)','rgba(255,255,255,.4)','rgba(255,255,255,0)');return q})();g.fillRect(0,0,w,h)}
      if(bo>0){g.globalAlpha=bo;g.fillStyle=al(c[0],.88);g.fillRect(0,0,w,s*.075);g.fillStyle=al('#201820',.25);g.fillRect(0,s*.075,w,s*.004);fill('#2a2028',()=>{dot(w/2,s*.038,s*.014);rr(w/2-s*.24,s*.028,s*.085,s*.02,s*.01);rr(w/2+s*.155,s*.028,s*.085,s*.02,s*.01)});T(w-s*.06,s*.04,s*.034,F.mono,'#2a2028',0,{s:(i+1)+'/4',wt:700,al:'right'});g.globalAlpha=1}
      if(u<1){g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=s*.008;g.strokeRect(0,0,w,h)}});g.restore()})});

add('waitforit','Wait for It',2.5,['#ffd21a','#2a1710'],({g,A,B,k,w,h,c,t,s})=>{const [t0]=words(t,1),se=seg(.01,.12),p=bk(seg(.1,.27)),wi=seg(.27,.6)*(1-seg(.58,.64)),back=-io(seg(.58,.67))*.07*(1-seg(.67,.72)),ch=ei(seg(.67,.96)),W=min(w*.86,s*1.25),H=min(s*.34,h*.42),X=w/2+(1-p)*-w*1.1+(back+ch*1.62)*w+sin(k*62)*s*.012*wi,Y=h/2+sin(k*31)*s*.006*wi,lead=X+W/2-H*.25,pull=max(0,ch*1.62*w-w*.03),str=ch>0?1+.05*hump(ch):1,ln=onto(c[0],c[1]);
  b();if(ch>0)dim(g,w,h,.3*(1-seg(.72,.93)));
  g.save();g.translate(pull,0);g.rotate(0);if(ch>0)soft(g,s*.08,0,.45,()=>fill('#000',()=>g.rect(0,-9,w,h+18)));g.drawImage(A,0,0,w*str,h);if(se>0){g.globalAlpha=se;g.globalCompositeOperation='color';g.fillStyle='#8a5a34';g.fillRect(0,0,w*str,h);g.globalCompositeOperation='multiply';g.fillStyle='#e8c79c';g.fillRect(0,0,w*str,h);g.globalCompositeOperation='source-over';g.globalAlpha=1;fib(g,.09*se);g.fillStyle=(()=>{const q=g.createRadialGradient(w/2,h/2,s*.3,w/2,h/2,hypot(w,h)*.56);q.addColorStop(0,'rgba(40,18,6,0)');q.addColorStop(1,`rgba(40,18,6,${.55*se})`);return q})();g.fillRect(0,0,w*str,h)}
  if(ch>0){g.fillStyle='#fff';g.fillRect(-s*.012,0,s*.014,h)}g.restore();
  // drag lines behind the picture
  if(ch>0)fill(al(c[0],.95*(1-seg(.85,.96))),()=>{for(let i=0;i<9;i++){const y=h*(i+.5+rnd(i)*.4)/9.4,l=w*(.25+.5*rnd(i+3))*hump(ch);brush(g,line(pull-l-s*.04,y,pull-s*.04,y,4),s*.014*(.5+rnd(i+5)),.02,.8)}});
  if(p>0)at(X,Y,-.05*(1-ch)+sin(k*47)*.014*wi,1+.03*sin(k*62)*wi,()=>{const hd=H*.72,arrow=(o)=>pol([[-W/2-o,-H*.36-o],[W/2-hd-o*.2,-H*.36-o],[W/2-hd-o*.2,-H*.62-o*1.9],[W/2+o*1.6,0],[W/2-hd-o*.2,H*.62+o*1.9],[W/2-hd-o*.2,H*.36+o],[-W/2-o,H*.36+o],[-W/2+H*.2-o,0]]);
    soft(g,s*.05,s*.025,.4,()=>fill(c[1],()=>{g.save();g.translate(s*.012,s*.018);arrow(s*.014);g.restore()}));fill(c[1],()=>arrow(s*.014));fill(c[0],()=>arrow(0));clip(()=>arrow(0),()=>{fill('rgba(255,255,255,.35)',()=>g.rect(-W,-H*.36,W*2,H*.1));fill('rgba(60,20,0,.16)',()=>g.rect(-W,H*.22,W*2,H*.5))});
    if(t0)T(-W*.045-hd*.12,0,H*.46,F.lil,ln,W-hd*1.25-H*.3,{s:t0})})},{text:'WAIT FOR IT...'});

// ================= PIXEL & ARCADE =================
// A clip in very few dots, with its numbers: [sheet, its context, columns, rows, dots]. n = dots along the short side.
const faint=(g,q,f)=>{if(q<=0)return;g.save();g.globalAlpha*=C(q);f();g.restore()};
const LO={};const low=(S,w,h,key,n)=>{const z=n/min(w,h),W=max(2,round(w*z)),H=max(2,round(h*z));let e=LO[key];if(!e||e[2]!==W||e[3]!==H){const q=document.createElement('canvas');q.width=W;q.height=H;e=LO[key]=[q,q.getContext('2d',{willReadFrequently:true}),W,H]}const m=e[1];m.imageSmoothingEnabled=true;m.imageSmoothingQuality='high';m.globalCompositeOperation='source-over';m.globalAlpha=1;m.drawImage(S,0,0,W,H);return e};
const hard=(g,f)=>{g.save();g.imageSmoothingEnabled=false;f();g.restore()};
// The classic 8 by 8 order for mixing two colours in a checker, 0 to 1.
const BAY=(()=>{let m=[[0]];for(let i=0;i<3;i++){const n=m.length;m=Array.from({length:n*2},(_,y)=>Array.from({length:n*2},(_,x)=>4*m[y%n][x%n]+[[0,2],[3,1]][y<n?0:1][x<n?0:1]))}return m.map(r=>r.map(v=>(v+.5)/64))})();
// Little pictures made of letters: every letter is a colour, a space is nothing.
const sprite=(g,rows,col,x,y,z)=>rows.forEach((r,j)=>{for(let i=0;i<r.length;i++){const q=col[r[i]];if(q){g.fillStyle=q;g.fillRect(x+i*z,y+j*z,z+.4,z+.4)}}});
const hexOf=q=>{q=q.replace('#','');return [0,2,4].map(i=>parseInt(q.slice(i,i+2),16))};
// Straight pieces between points at given times [t, x, y], each piece bending down a little like something with weight.
const route=(p,k,sag)=>{let i=0;while(i<p.length-2&&k>p[i+1][0])i++;const [t0,x0,y0]=p[i],[t1,x1,y1]=p[i+1],u=C((k-t0)/(t1-t0));return [L(x0,x1,u),L(y0,y1,u)-sin(u*PI)*sag*hypot(x1-x0,y1-y0)]};

add('dither','Dither Fade',2.1,['#10261c','#2f6a45','#86b84a','#e6f3ac'],({g,A,B,k,w,h,c})=>{const n=108,go=floor(seg(.36,.64)*16)/16,i0=seg(.02,.27)*1.02,o0=seg(.72,.98)*1.02,S=o0>0?B:A;g.drawImage(S,0,0,w,h);
  const ea=go<1?low(A,w,h,'da',n):null,eb=go>0?low(B,w,h,'db',n):null,e=low(S,w,h,'do',n),[q,m,W,H]=e,pa=ea&&ea[1].getImageData(0,0,W,H).data,pb=eb&&eb[1].getImageData(0,0,W,H).data,im=m.createImageData(W,H),d=im.data,pal=c.map(hexOf);
  for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i+=4){const t=BAY[y&7][x&7],p=pb&&(!pa||BAY[(y>>1)+3&7][(x>>1)+5&7]<go)?pb:pa,l=C(((p[i]*.3+p[i+1]*.59+p[i+2]*.11)/255-.5)*1.18+.53),v=min(3,floor(l*3+t));
    // the dark dots arrive first and the light ones leave first
    const on=i0*1.6-v*.2>t&&!(o0*1.6-(3-v)*.2>t);if(!on)continue;const f=pal[v];d[i]=f[0];d[i+1]=f[1];d[i+2]=f[2];d[i+3]=255}
  m.putImageData(im,0,0);hard(g,()=>g.drawImage(q,0,0,w,h));
  const gr=min(i0,1-o0);if(gr>0&&w/W>2.5){g.fillStyle=al(c[0],.1*gr);const z=w/W;for(let x=0;x<=W;x++)g.fillRect(x*z,0,max(.6,z*.1),h);const y1=h/H;for(let y=0;y<=H;y++)g.fillRect(0,y*y1,w,max(.6,y1*.1))}});

// The whole game is played out once for a frame shape and then read back at any moment.
let GAME=null;const brickGame=(w,h,s)=>{const key=round(w/h*1000);if(GAME?.key===key)return GAME;const W=w/s,H=h/s,nx=max(5,round(W/.2)),bw=W/nx,ny=max(4,round(H*.76/(.105*(W>H?1.1:1)))),bh=H*.76/ny,R=.028,py=H-.13,br=[];for(let y=0;y<ny;y++)for(let x=0;x<nx;x++)br.push({x:x*bw,y:y*bh,t:-1,n:0});
  let X=W*.5,Y=py-R-.01,vx=.42,vy=-1,hits=0,left=br.length;const path=[],dt=.012;for(let i=0;i<2600&&left;i++){const sp=1+min(3.2,i*.0052+hits*.05),l=hypot(vx,vy);let nX=X+vx/l*sp*dt,nY=Y+vy/l*sp*dt;if(nX<R||nX>W-R){vx=-vx;nX=C((nX-R)/(W-R*2))*(W-R*2)+R}if(nY<R){vy=abs(vy);nY=R}
    const hit=br.find(b0=>b0.t<0&&nX>b0.x-R&&nX<b0.x+bw+R&&nY>b0.y-R&&nY<b0.y+bh+R);
    if(hit){hits++;const cx=hit.x+bw/2,cy=hit.y+bh/2,side=abs(X-cx)/bw>abs(Y-cy)/bh;if(side)vx=(X<cx?-1:1)*abs(vx);else vy=(Y<cy?-1:1)*abs(vy);const rad0=hits<4?0:.1+hits*.017;for(const b0 of br)if(b0.t<0&&(b0===hit||hypot(b0.x+bw/2-cx,b0.y+bh/2-cy)<rad0)){b0.t=i+(b0===hit?0:2+hypot(b0.x-hit.x,b0.y-hit.y)*20);b0.n=hits;left--}if(abs(vx)/hypot(vx,vy)<.2)vx=.35*(rnd(hits)>.5?1:-1);nX=X;nY=Y}
    if(nY>py-R&&vy>0){const live=br.filter(b0=>b0.t<0),g0=live[floor(rnd(hits+3)*live.length)];vx=g0?g0.x+bw/2-nX:.4;vy=g0?-(max(.25,nY-g0.y-bh)):-1;const m=hypot(vx,vy);vx/=m;vy/=m;nY=py-R}
    X=nX;Y=nY;path.push([X,Y])}
  return GAME={key,br,path,bw,bh,py,R,nx,ny,end:max(...br.map(q=>q.t))+4}};
add('brickbreaker','Brick Breaker',2.8,['#ff3d7f','#ffd23a'],({g,A,B,k,w,h,c,s})=>{const G=brickGame(w,h,s),n=G.path.length,i0=seg(.13,.9)*(G.end+6),fr=min(n-1,floor(i0)),jn=seg(.02,.12),[X,Y]=G.path[fr].map(v=>v*s),bw=G.bw*s,bh=G.bh*s,la=G.br.filter(q=>q.t<=i0).pop();b();dim(g,w,h,.28*jn*(1-seg(.86,.97)));
  const ny=ceil(h/bh),gp=s*.008*jn;for(let i=0;i<ny*G.nx;i++){const cx=i%G.nx,cy=floor(i/G.nx),q=G.br[i],x=cx*bw,y=cy*bh;let u=0,dy=0,z=1;if(q){u=(i0-q.t)/14;if(q.t<=i0){if(u>=1)continue;z=1+.25*eo(u)}else u=0}else{const t=seg(.05+.05*rnd(i),.15+.05*rnd(i));if(t>=1)continue;dy=ei(t)*h*.4}
    g.save();g.translate(x+bw/2,y+bh/2+dy);g.scale(z,z);g.globalAlpha=1-u;const W=bw/2-gp,H=bh/2-gp;clip(()=>rr(-W-(gp?0:.5),-H-(gp?0:.5),W*2+(gp?0:1),H*2+(gp?0:1),s*.014*jn),()=>{g.drawImage(A,-x-bw/2,-y-bh/2,w,h);if(jn>0){g.globalAlpha*=jn;fill('rgba(255,255,255,.34)',()=>g.rect(-W,-H,W*2,H*.42));fill('rgba(255,255,255,.55)',()=>g.rect(-W,-H,W*2,max(1,s*.005)));fill('rgba(20,4,20,.34)',()=>g.rect(-W,H*.62,W*2,H*.4));fill('rgba(20,4,20,.2)',()=>g.rect(W-s*.008,-H,s*.01,H*2))}if(u>0){g.globalAlpha=1-u;g.fillStyle=al('#ffffff',1-u*1.4);g.fillRect(-W,-H,W*2,H*2)}});g.restore()}
  // chips and scores
  for(const q of G.br){const u=(i0-q.t)/38;if(q.t<0||u<=0||u>=1)continue;const x=(q.x+G.bw/2)*s,y=(q.y+G.bh/2)*s;for(let j=0;j<4;j++){const a0=rnd(q.t+j*3)*TAU,r=eo(u)*s*(.06+.09*rnd(j+q.x*9)),z=s*.016*(1-u);g.fillStyle=j%2?c[0]:c[1];g.fillRect(x+cos(a0)*r-z/2,y+sin(a0)*r+u*u*s*.12-z/2,z,z)}}
  const seen={};for(const q of G.br){const u=(i0-q.t)/60;if(q.t<0||u<=0||u>=1||seen[q.n])continue;seen[q.n]=1;const qx=C((q.x+G.bw/2)*s/w)*(w-s*.24)+s*.12;faint(g,(1-ei(u))*(1-seg(.92,.97)),()=>T(qx,max(s*.05,(q.y+G.bh/2)*s-eo(u)*s*.08),s*.06,F.pix,c[1],s*.4,{s:'+'+min(900,q.n*50),st:'#1a0a18',sw:.2}))}
  const o=seg(.05,.14)*(1-seg(.9,.97));if(o>0){const pw=s*.2,ph=s*.034,px=max(pw*.55,min(w-pw*.55,(()=>{let v=0;for(let j=0;j<18;j++)v+=G.path[min(n-1,fr+j*2)][0];return v/18*s})())),py=G.py*s+(1-o)*s*.3;soft(g,s*.03,s*.012,.5,()=>fill(lin(0,py,0,py+ph,'#ffffff',c[0],sh(c[0],-.45)),()=>rr(px-pw/2,py,pw,ph,ph/2)));fill('rgba(255,255,255,.7)',()=>rr(px-pw*.4,py+ph*.16,pw*.8,ph*.2,ph));
    for(let j=9;j>=0;j--){const [x,y]=G.path[max(0,fr-j*2)];g.globalAlpha=j?.3*(1-j/10)*o:o;if(j)fill(c[1],()=>dot(x*s,y*s,G.R*s*(1-j*.07)))}g.globalAlpha=1;g.save();g.shadowColor=c[1];g.shadowBlur=s*.06;if(k<.9)fill(rad(X-s*.008,Y-s*.008,G.R*s*1.3,'#ffffff','#fff6cf',c[1]),()=>dot(X,Y,G.R*s));g.restore()}});

add('battleswirl','Battle Swirl',1.9,['#120a24','#7a3cff'],({g,A,B,k,w,h,c,s})=>{const first=k<.5,S=first?A:B,nx=max(5,round(w/s*9)|1),ny=max(5,round(h/s*9)|1),bx=w/nx,by=h/ny,u=first?iq(seg(.13,.51))*.25+seg(.13,.51)*.75:iq(seg(.49,.94))*.25+seg(.49,.94)*.75,pz=first?seg(.1,.45):1-seg(.6,.95),step=[0,90,60,40][ceil(pz*3)];
  if(step){const [q]=low(S,w,h,'bs',step);hard(g,()=>g.drawImage(q,0,0,w,h))}else g.drawImage(S,0,0,w,h);
  // two blinks, light then colour
  const bl=max(hump(seg(.02,.075)),hump(seg(.085,.14)));if(bl>0){g.save();g.globalCompositeOperation=k<.08?'screen':'multiply';g.fillStyle=al(k<.08?'#ffffff':c[1],bl*.85);g.fillRect(0,0,w,h);g.restore()}
  if(u<=0&&first)return;const mx=(nx-1)/2,my=(ny-1)/2,ml=max(mx,my)+1;
  for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const dx=x-mx,dy=y-my,rg=max(abs(dx)*ml/(mx+1),abs(dy)*ml/(my+1)),an=(atan2(dy,dx)/TAU+1)%1,tw=(first?an:1-an),half=(tw*2)%1,o=C((ml-rg+half*2.6)/(ml+2.6)),q=first?(u*1.12-o)*(ml+2.6)*1.2:(u*1.12-(1-o))*(ml+2.6)*1.2;let z=first?C(q):1-C(q);if(z<=0)continue;z=ceil(z*4)/4;
    const X=x*bx,Y=y*by,e=(1-z)/2,ed=q<2.2&&q>0,px=s*.012;g.fillStyle=ed?c[1]:c[0];g.fillRect(X+bx*e-.5,Y+by*e-.5,bx*z+1,by*z+1);if(z===1){g.fillStyle=al(ed?'#ffffff':c[1],ed?.55:.2);g.fillRect(X,Y,bx,px);g.fillRect(X,Y,px,by);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(X,Y+by-px,bx,px);g.fillRect(X+bx-px,Y,px,by)}}
  const fl=hump(seg(.46,.56));if(fl>.01){const z=s*.02,n=floor(fl*7);g.fillStyle='#fff';for(let i=-n;i<=n;i++){g.fillRect(w/2+i*z-z/2,h/2-z/2,z,z);g.fillRect(w/2-z/2,h/2+i*z-z/2,z,z)}g.fillRect(w/2-z*1.5,h/2-z*1.5,z*3,z*3)}});

add('clawmachine','Claw Machine',2.9,['#ff3fa4','#36d6ff','#ffd23a'],({g,A,B,k,w,h,c,s})=>{const cx=w/2,inn=iq(seg(.01,.2)),out=iq(seg(.74,.97)),e=inn*(1-out),z0=.5,Z=L(1,z0,inn),ch=h*z0,fl=h*.8,ay=L(h/2,h*.52,inn);
  const op=seg(.38,.44),up=ei(seg(.46,.68))*.65+io(seg(.46,.72))*.35,lift=up*(h*1.12),sw=sin(seg(.46,.8)*PI*3.2)*.2*seg(.46,.52)*(1-.3*up);
  bg(lin(0,0,0,h,'#1a0b3a','#43177a','#7a2a9a'));for(let i=0;i<14;i++){g.fillStyle=al(i%2?c[1]:c[0],.07);g.fillRect(i*w/14,0,w/28,h)}fill(rad(cx,h*.2,h*.7,al(c[1],.32),al(c[1],0)),()=>g.rect(0,0,w,h));
  g.fillStyle=lin(0,fl-s*.1,0,h,'#5a1c86','#1d0a3c');g.fillRect(0,fl-s*.02,w,h);
  const ball=(x,y,r,q,i)=>{soft(g,s*.02,s*.008,.35,()=>fill(rad(x-r*.35,y-r*.4,r*1.7,sh(q,.6),q,sh(q,-.45)),()=>dot(x,y,r)));clip(()=>dot(x,y,r),()=>{g.save();g.translate(x,y);g.rotate(rnd(i)*3);fill('rgba(255,255,255,.78)',()=>g.rect(-r,-r*.09,r*2,r*.18));if(i%3===0)fill('rgba(255,255,255,.3)',()=>g.rect(-r,0,r*2,r));g.restore()});fill('rgba(255,255,255,.85)',()=>g.ellipse(x-r*.38,y-r*.45,r*.2,r*.12,-.6,0,TAU))};
  const PC=[c[0],c[1],c[2],'#7dff9a','#ff8a3a','#ffffff'],pile=(j0,j1,dy)=>{const r=s*.085,n=ceil(w/(r*1.55))+1;for(let j=j0;j<j1;j++)for(let i=0;i<n;i++)ball((i+(j%2)*.5-.2+.2*rnd(i+j*7))*r*1.55,fl+dy+j*r*1.05+r*.25*rnd(i*3+j)-hump(seg(.5,.7))*s*.03*rnd(i+j),r*(.9+.25*rnd(i+j*5)),PC[floor(rnd(i*2.7+j*5)*6)],i+j*11)};
  pile(0,1,-s*.02);
  // the new clip comes up out of the prizes, then towards the glass
  const rs=iq(seg(.5,.74)),zb=L(L(.42,.5,rs),1,out),yb=L(L(h*1.15,h*.5,rs),h/2,out),card=(S,x,y,z,r,o)=>{const W=w*z,H=h*z,p=s*.022*o;g.save();g.translate(x,y);g.rotate(r);if(o>0){soft(g,s*.06*o,s*.03*o,.5,()=>fill('#fff',()=>rr(-W/2-p,-H/2-p,W+p*2,H+p*2,s*.035*o)))}clip(()=>rr(-W/2,-H/2,W,H,s*.022*o),()=>g.drawImage(S,-W/2,-H/2,W,H));g.restore()};
  if(k>.5&&out<=0)card(B,cx,yb,zb,sin(rs*PI*2)*.05*(1-rs),1);
  pile(1,5,-s*.02);
  // cable, claw and the clip it holds
  const top=ay-ch/2,dr=eo(seg(.15,.36)),cy=L(-s*.35,top-s*.13,dr)+(bk(seg(.44,.5))-seg(.44,.5))*s*.02,px=cx+(1-seg(.12,.26))*0,held=k>.44,G=L(1,0,io(seg(.36,.44)));
  g.save();if(held){g.translate(px,cy-lift-h*.4);g.rotate(sw);g.translate(-px,-(cy-h*.4))}
  if(up<1&&(inn<1||k<.75)){if(inn<1&&!held)card(A,cx,ay,Z,0,inn);else card(A,cx,ay,z0,0,1)}
  if(dr>0&&up<1){const x=px,y=cy,m=lin(x-s*.09,0,x+s*.09,0,'#6d7488','#f4f7ff','#aeb6c8','#ffffff','#5b6174'),dk='#2b2f40';
    fill(lin(x-s*.012,0,x+s*.012,0,'#70778a','#f2f5ff','#5a6072'),()=>g.rect(x-s*.01,-h*1.5,s*.02,y+h*1.5-s*.08));
    for(const q of [-1,0,1]){const o=L(.62,1,G),bxw=s*.17*o*q;g.lineCap='round';g.lineJoin='round';const leg=()=>{g.beginPath();g.moveTo(x+q*s*.05,y);if(q)g.bezierCurveTo(x+bxw*1.15,y+s*.02,x+bxw*1.3,y+s*.09,x+bxw*.98,y+s*.13+s*.03*(1-G)),g.lineTo(x+bxw*.7,y+s*.165+s*.02*(1-G));else g.lineTo(x,y+s*.12)};leg();g.strokeStyle=dk;g.lineWidth=s*.042;g.stroke();g.strokeStyle=m;g.lineWidth=s*.029;g.stroke()}
    soft(g,s*.03,s*.012,.4,()=>fill(m,()=>rr(x-s*.085,y-s*.045,s*.17,s*.06,s*.025)));fill(m,()=>rr(x-s*.045,y-s*.1,s*.09,s*.06,s*.018));fill(c[0],()=>g.rect(x-s*.085,y-s*.02,s*.17,s*.012));fill('#fff',()=>dot(x-s*.03,y-s*.078,s*.007))}
  g.restore();
  // glass and the neon round it
  if(e>0){const o=C(e*1.6)*(1-out),m=s*.03+(1-inn)*s*.12*-1-out*s*.1;g.save();g.globalAlpha=o;g.fillStyle=lin(0,0,w,h*.6,'rgba(255,255,255,.2)','rgba(255,255,255,0)','rgba(255,255,255,.09)','rgba(255,255,255,0)');g.fillRect(0,0,w,h);const fk=k>.08&&k<.1?.4:1;for(const [q,d,W] of [[c[0],0,.02],[c[1],.034,.012]]){g.strokeStyle=al(q,.3*fk);g.lineWidth=s*W*3;g.beginPath();rr(m+s*d,m+s*d,w-2*m-2*s*d,h-2*m-2*s*d,s*.06);g.stroke();g.strokeStyle=q;g.lineWidth=s*W;g.stroke();g.strokeStyle=al('#ffffff',.85*fk);g.lineWidth=s*W*.35;g.stroke()}
    const n=2*round((w+h)/s*5);for(let i=0;i<n;i++){const u=i/n*2*(w+h),x=u<w?u:u<w+h?w:u<2*w+h?2*w+h-u:0,y=u<w?0:u<w+h?u-w:u<2*w+h?h:2*(w+h)-u;fill((i+floor(k*22))%3?al(c[2],.35):'#fffbe0',()=>dot(x+(x<=0?1:x>=w?-1:0)*s*.012,y+(y<=0?1:y>=h?-1:0)*s*.012,s*.009))}g.restore()}
  if(out>0)card(B,cx,yb,zb,0,1-out)});

add('pinball','Pinball',2.4,['#ff2e6e','#25d0ff','#ffd21f'],({g,A,B,k,w,h,c,s})=>{const Q=[[.24,.3],[.77,.2],[.7,.5],[.27,.6]].map(([x,y])=>[x*w,y*h]),R=s*.105,HT=[.16,.25,.34,.43],E=[w/2,h*.4],kt=.6,le=.74,off=(i,x,y)=>{const [a0,b0]=Q[i],d=hypot(x-a0,y-b0)||1;return [a0+(x-a0)/d*R*1.15,b0+(y-b0)/d*R*1.15]};
  const P1=[[.02,w*1.06,h*.95],[HT[0],...off(0,w,h*.6)],[HT[1],...off(1,w*.3,h*.4)],[HT[2],...off(2,w,h*.2)],[HT[3],...off(3,w*.7,h*.45)],[kt,w*.44,h-s*.21],[le,E[0],E[1]+R*1.5]],sag=k>HT[3]&&k<kt?.12:.05,ball=t=>route(P1,t,t>HT[3]&&t<kt?.14:.04);
  a();dim(g,w,h,.3*seg(.02,.1));const shine=(x,y,r)=>{const q=g.createRadialGradient(x-r*.35,y-r*.4,r*.05,x,y,r);[[0,'#ffffff'],[.18,'#eef3ff'],[.45,'#8f9ab2'],[.62,'#3a4258'],[.74,'#c7d2e8'],[1,'#4a5268']].forEach(([o,v])=>q.addColorStop(o,v));return q};
  // the holes left behind
  Q.forEach(([x,y],i)=>{const u=seg(HT[i],HT[i]+.14);if(u<=0)return;const r=bk(u)*s*(.17+.03*i);g.save();clip(()=>dot(x,y,r),()=>{b();g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=s*.03;g.beginPath();dot(x,y,r+s*.004);g.stroke()});g.strokeStyle=c[i%3];g.lineWidth=s*.012;g.beginPath();dot(x,y,r);g.stroke();g.restore()});
  const bump=(x,y,q,z,lit,pp)=>{if(z<=0)return;g.save();g.translate(x,y);g.scale(z*(1+.18*pp),z*(1+.18*pp));if(lit>0){fill(rad(0,0,R*2.6,al(q,.75*lit),al(q,0)),()=>dot(0,0,R*2.6))}soft(g,s*.04,s*.02,.5,()=>fill(lin(-R,-R,R,R,'#ffffff','#a9b2c6','#f5f7ff','#6d7488'),()=>dot(0,0,R)));fill(rad(-R*.2,-R*.25,R*1.1,L(0,1,lit)>.3?'#ffffff':sh(q,.35),q,sh(q,-.35+.3*lit)),()=>dot(0,0,R*.8));fill('#fff',()=>star(0,0,R*.46,5,.45,0));fill(al(q,.9),()=>star(0,0,R*.3,5,.45,0));fill('rgba(255,255,255,.55)',()=>g.ellipse(-R*.3,-R*.45,R*.3,R*.13,-.6,0,TAU));g.restore()};
  Q.forEach(([x,y],i)=>{const on=bk(seg(.02+.02*i,.1+.02*i)),pp=hump(seg(HT[i],HT[i]+.09)),lit=1-seg(HT[i],HT[i]+.14);bump(x,y,c[i%3],on*(1-ei(seg(HT[i]+.1,HT[i]+.2))),k>HT[i]?lit:0,pp);const u=seg(HT[i],HT[i]+.13);if(u>0&&u<1){g.strokeStyle=al(c[i%3],1-u);g.lineWidth=s*.02*(1-u);g.beginPath();dot(x,y,R+eo(u)*s*.28);g.stroke();faint(g,1-ei(u),()=>T(x,y-R-eo(u)*s*.13,s*.075,F.pix,'#fff',s,{s:String((i+1)*500),st:'#1a0a18',sw:.2}))}});
  // flippers
  const fo=eo(seg(.03,.12))*(1-seg(.8,.9));if(fo>0)for(const q of [-1,1]){const kick=q<0?hump(seg(kt-.02,kt+.1)):hump(seg(kt-.0,kt+.08))*.5,x=w/2+q*s*.27,y=h-s*.2+(1-fo)*s*.4,an=(.42-1.0*kick)*-q,l=s*.2,r=s*.034;g.save();g.translate(x,y);g.rotate(q<0?.42-1.0*kick:PI-.42+1.0*kick);soft(g,s*.03,s*.015,.5,()=>fill(q<0?lin(0,-r,0,r,sh(c[0],.4),c[0],sh(c[0],-.4)):lin(0,r,0,-r,sh(c[0],.4),c[0],sh(c[0],-.4)),()=>{g.arc(0,0,r,PI/2,PI*1.5);g.arc(l,0,r*.55,-PI/2,PI/2);g.closePath()}));fill(shine(0,0,r*.5),()=>dot(0,0,r*.5));g.restore()}
  // the last bumper lights up everything
  const zE=bk(seg(kt+.02,kt+.1)),u=seg(le,.96),rr0=ei(u)*.55+io(u)*.45;if(u>0){const r=R+rr0*hypot(w,h);clip(()=>dot(E[0],E[1],r),()=>{b();const q=1-seg(le,.9);if(q>0){g.fillStyle=al('#ffffff',q*.9);g.fillRect(0,0,w,h)}});if(u<1){g.strokeStyle=al(c[2],.95);g.lineWidth=s*.03;g.beginPath();dot(E[0],E[1],r);g.stroke();g.strokeStyle=al('#ffffff',.8);g.lineWidth=s*.01;g.stroke();for(let i=0;i<20;i++){const an=i/20*TAU,r1=r+s*(.05+.03*(i%2));fill(i%2?c[1]:c[2],()=>dot(E[0]+cos(an)*r1,E[1]+sin(an)*r1,s*.014))}}}
  if(k<le+.08)bump(E[0],E[1],c[2],zE*(1-seg(le+.02,le+.08)),k>le?1:.2,hump(seg(le,le+.06)));
  if(k>.02&&k<le+.015){const r=s*.042;for(let j=10;j>0;j--){const [x,y]=ball(max(.02,k-j*.006));fill(al('#dfe8ff',.05*(11-j)*.5),()=>dot(x,y,r*(1-j*.05)))}const [x,y]=ball(k);soft(g,s*.03,s*.02,.55,()=>fill(shine(x,y,r),()=>dot(x,y,r)));fill('#fff',()=>dot(x-r*.35,y-r*.4,r*.16))}});

add('knockout','K.O.',2.3,['#ff2b2b','#140710','#ffd52e'],({g,A,B,k,w,h,c,t,s,D})=>{const [t0]=words(t,1),LT=[...(t0||'')],n=LT.length,f=floor(k*30),tone=seg(.02,.09),HB=.62,step0=min(.1,.3/max(1,n)),hits=LT.map((_,i)=>.12+i*step0),last=n?hits[n-1]+.05:.2;
  // everything up to the blow is drawn on one sheet, so it can break as one
  const [e,m]=sheet('ko',w,h,max(420,min(1100,max(w,h)))),z=e.width/w;
  let sx=0,sy=0;hits.forEach((v,i)=>{const q=1-seg(v+.045,v+.11);if(k>v+.045&&q>0){sx+=(rnd(f+i)-.5)*s*.05*q;sy+=(rnd(f+i+40)-.5)*s*.05*q}});
  const scene=(m,W,H)=>{m.save();m.scale(W/w,H/h);const zz=1.02+.05*seg(.02,HB);m.fillStyle=c[1];m.fillRect(-9,-9,w+18,h+18);m.translate(w/2+sx,h/2+sy);m.scale(zz,zz);m.drawImage(A,-w/2,-h/2,w,h);m.restore();
    if(tone>0){m.save();m.globalAlpha=tone;const [q,m2,W2,H2]=sheet('kt',w,h,560);m2.drawImage(A,0,0,W2,H2);flat(m2,'saturation','#808080',W2,H2);punch(m2,q,2);flat(m2,'multiply',c[0],W2,H2);flat(m2,'lighten',c[1],W2,H2);m2.globalCompositeOperation='source-over';m.scale(W/w,H/h);m.translate(w/2+sx,h/2+sy);m.scale(zz,zz);m.drawImage(q,-w/2,-h/2,w,h);m.restore()}
    if(!n)return;m.save();m.scale(W/w,H/h);m.translate(w/2+sx,h/2+sy);m.rotate(-.13);m.transform(1,0,-.16,1,0,0);m.font=`400 100px ${F.comic}`;m.textAlign='left';m.textBaseline='alphabetic';const ws=LT.map(q=>m.measureText(q).width),tw=ws.reduce((q,v)=>q+v,0)||1,fs=min(w*.9/tw*100,h*.62,s*1.05);let x=-tw/2*fs/100;
    LT.forEach((q,i)=>{const v=hits[i],u=C((k-v)/.05),x0=x+ws[i]*fs/200;x+=ws[i]*fs/100;if(u<=0||q===' ')return;const zl=L(5,1,ei(u)**.5)+(u>=1?.12*hump(seg(v+.05,v+.1)):0);m.save();m.globalAlpha=C(u*2.5);m.translate(x0*L(1.6,1,u),fs*.36);m.translate(0,-fs*.36);m.scale(zl,zl);m.translate(-ws[i]*fs/200,fs*.36);m.font=`400 ${fs}px ${F.comic}`;m.lineJoin='round';const ex=fs*.06;m.fillStyle=c[1];m.strokeStyle=c[1];m.lineWidth=fs*.13;for(let j=3;j>=0;j--)m.strokeText(q,ex*j/3,ex*1.2*j/3);m.strokeStyle='#fff';m.lineWidth=fs*.05;m.strokeText(q,0,0);const gr=m.createLinearGradient(0,-fs*.75,0,fs*.05);gr.addColorStop(0,'#ffffff');gr.addColorStop(.28,c[2]);gr.addColorStop(.62,c[2]);gr.addColorStop(1,c[0]);m.fillStyle=gr;m.fillText(q,0,0);m.restore()});m.restore()};
  const cr=n?seg(max(last+.06,HB-.12),HB):seg(HB-.12,HB),NA=11,rings=[0,.2,.52,1.5],pt=(i,j)=>{const an=(i+(rnd(i*3+1)-.5)*.6)/NA*TAU+(j%2?.12:0),r=j?rings[j]*D*(j<3?.75+.5*rnd(i*7+j):1):0;return [w/2+cos(an)*r,h/2+sin(an)*r]};
  if(k<HB){if(k<.02){a();return}scene(g,w,h);
    // sparks where a letter lands
    hits.forEach((v,i)=>{const u=C((k-v-.045)/.13);if(u<=0||u>=1)return;const X=w/2+(i-(n-1)/2)*min(w*.8/max(1,n),s*.3),Y=h/2-(i-(n-1)/2)*s*.03;g.save();g.lineCap='round';for(let j=0;j<16;j++){const an=j/16*TAU+rnd(j+i*9),r0=s*(.1+.42*eo(u))*(.6+.6*rnd(j+i)),l=s*.09*(1-u);g.strokeStyle=j%3?c[2]:'#fff';g.lineWidth=s*.012*(1-u);g.beginPath();g.moveTo(X+cos(an)*r0,Y+sin(an)*r0);g.lineTo(X+cos(an)*(r0+l),Y+sin(an)*(r0+l));g.stroke()}g.restore()});
    if(cr>0){g.save();g.lineJoin='miter';const seen=eo(cr);for(const [q,W] of [[c[1],.02],['#ffffff',.008]]){g.strokeStyle=q;for(let i=0;i<NA;i++)for(let j=0;j<3;j++){const u=C(seen*3-j);if(u<=0)continue;const p=pt(i,j),r=pt(i,j+1);g.lineWidth=s*W*(1-.25*j);g.beginPath();g.moveTo(...p);g.lineTo(L(p[0],r[0],u),L(p[1],r[1],u));if(j&&u>=1&&(i+j)%3){const o=pt((i+1)%NA,j);g.moveTo(...p);g.lineTo(...o)}g.stroke()}}g.restore()}}
  else{const u=seg(HB,.97),zb=1+.12*(1-eo(u));g.save();g.translate(w/2,h/2);g.scale(zb,zb);g.drawImage(B,-w/2,-h/2,w,h);g.restore();m.setTransform(1,0,0,1,0,0);scene(m,e.width,e.height);
    for(let j=2;j>=0;j--)for(let i=0;i<NA;i++){const i2=(i+1)%NA,p=[pt(i,j),pt(i,j+1),pt(i2,j+1),pt(i2,j)],cx=p.reduce((q,v)=>q+v[0],0)/4,cy=p.reduce((q,v)=>q+v[1],0)/4,sp=.7+.7*rnd(i*5+j),q=(eo(u)*.55+ei(u)*.9)*sp,dx=cx-w/2,dy=cy-h/2,l=hypot(dx,dy)||1,zz=1+q*2.4,X=cx+dx/l*q*D*.62+dx*q,Y=cy+dy/l*q*D*.62+dy*q+u*u*s*.2,al0=1-seg(.86,.96);if(al0<=0)continue;
      g.save();g.globalAlpha=al0;g.translate(X,Y);g.rotate((rnd(i+j*9)-.5)*q*2.6);g.scale(zz*(1-.35*abs(sin(q*4+i))*C(q*2)),zz);g.translate(-cx,-cy);if(j<2)soft(g,s*.04*min(1,u*6),s*.02,.4*min(1,u*6),()=>fill(c[1],()=>pol(p)));clip(()=>pol(p),()=>g.drawImage(e,0,0,w,h));g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=s*.004;g.beginPath();pol(p);g.stroke();g.restore()}
    const wh=1-seg(HB,HB+.07);if(wh>0){g.fillStyle=al('#ffffff',wh*.9);g.fillRect(0,0,w,h)}}},{text:'K.O.!'});

// Every sign of the rain drawn once, in four strengths, with its glow.
const GL={};const signs='0123456789ABCDEFGHKMNPRSTXYZ<>+=*#%&$?/:';const glyphs=(z,col)=>{const key=z+col+document.fonts.check('20px '+F.mono);if(GL.key===key)return GL.e;const e=document.createElement('canvas'),n=signs.length;e.width=z*n;e.height=z*4;const m=e.getContext('2d');m.textAlign='center';m.textBaseline='middle';m.font=`700 ${z*.86}px ${F.mono}`;for(let v=0;v<4;v++)for(let i=0;i<n;i++){m.save();m.beginPath();m.rect(i*z,v*z,z,z);m.clip();m.translate((i+.5)*z,(v+.54)*z);if(i%3===0)m.scale(-1,1);m.shadowColor=col;m.shadowBlur=z*(.1+.12*v);m.fillStyle=v===3?sh(col,.82):v===2?sh(col,.25):v===1?sh(col,-.15):sh(col,-.5);m.fillText(signs[i],0,0);m.restore()}GL.key=key;GL.e=e;return e};
add('coderain','Code Rain',2.6,['#2bff6a'],({g,A,B,k,w,h,c,s})=>{const n=w>h?26:24,z=s/n,nx=ceil(w/z),ny=ceil(h/z)+1,e=glyphs(max(8,min(48,round(z))),c[0]),Z=e.height/4,f=floor(k*42),sg=signs.length,out=seg(.68,.98);
  const [,m,W,H]=low(B,w,h,'cr',max(8,n)),d=m.getImageData(0,0,W,H).data;if(out<=0)a();else b();
  const lead=x=>{const t0=.03+.2*rnd(x*1.3+2),v=.3+.12*rnd(x+7);return (k-t0)/v*(ny+4)-2},lead2=x=>{const t0=.3+.1*rnd(x*2.1+5),v=.26+.12*rnd(x+17);return (k-t0)/v*(ny+4)-2};
  for(let x=0;x<nx;x++){const l1=lead(x),l2=lead2(x),X=x*z;
    for(let y=0;y<ny;y++){if(y>l1+.5)break;const Y=y*z,i=(min(H-1,floor(y*H/ny*1))*W+min(W-1,floor(x*W/nx)))*4,lb=(d[i]*.3+d[i+1]*.59+d[i+2]*.11)/255,past=l1-y,q2=l2-y,re=C(out*1.7-rnd(x*3.1+y*7.7)*.55-(1-lb)*.12),dk=C(past/7);if(re>=1)continue;
      g.globalAlpha=(1-re)*(q2>0?1:.3+.66*dk);g.fillStyle=sh(c[0],q2>1?-.96+.62*lb*lb:-.95);g.fillRect(X,Y,z+.6,z+.6);
      let v,o;if(q2>0){v=q2<1?3:q2<4?2:lb>.72?2:lb>.38?1:0;o=q2<3?1:.1+1.1*lb*lb}else{v=past<1?3:past<4?2:past<10?1:0;o=past<1?1:C(1.05-past/16)}
      if(o<=.02)continue;const ch=floor(rnd(x*17.3+y*5.1+floor((f+x*3+y)/(q2>0?9:5)))*sg)%sg;g.globalAlpha=C(o)*(1-re);g.drawImage(e,ch*Z,v*Z,Z,Z,X,Y,z,z);if(v===3){g.globalCompositeOperation='lighter';g.globalAlpha=.55*(1-re);g.drawImage(e,ch*Z,v*Z,Z,Z,X-z*.12,Y-z*.12,z*1.24,z*1.24);g.globalCompositeOperation='source-over'}}}
  g.globalAlpha=1;if(out>0&&out<1){g.globalCompositeOperation='soft-light';g.fillStyle=al(c[0],.4*(1-out));g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over'}});

add('cartridge','Cartridge Swap',2.9,['#8d90a3','#ff3b5c','#2a2440'],({g,A,B,k,w,h,c,s})=>{const inn=iq(seg(.01,.19)),out=iq(seg(.8,.98)),wide=w>h,lz=min(.52,h*.5/h,wide?.5:.62),LW=w*lz,LH=h*lz,pad=s*.055,CW=LW+pad*2,CH=LH+pad*2+s*.09,sy=h*.8,sit=sy-CH*.5+s*.05,f=floor(k*24);
  bg(lin(0,0,0,h,sh(c[2],.22),c[2],sh(c[2],-.4)));fill(rad(w/2,h*.36,h*.6,al(c[1],.22),al(c[1],0)),()=>g.rect(0,0,w,h));
  const cart=(S,x,y,r,col,o=1)=>{g.save();g.translate(x,y);g.rotate(r);const X=-CW/2,Y=-CH/2;soft(g,s*.07,s*.035,.5,()=>fill(lin(X,0,X+CW,0,sh(col,.28),col,sh(col,.06),sh(col,-.3)),()=>rr(X,Y,CW,CH,s*.035)));
    clip(()=>rr(X,Y,CW,CH,s*.035),()=>{fill('rgba(255,255,255,.45)',()=>g.rect(X,Y,CW,s*.007));fill('rgba(0,0,0,.28)',()=>g.rect(X,Y+CH-s*.012,CW,s*.012));for(let i=0;i<5;i++)for(const q of [-1,1]){const x0=q*(CW/2-pad*.45)-pad*.22,y0=Y+s*.1+i*s*.032;fill('rgba(0,0,0,.35)',()=>rr(x0,y0,pad*.44,s*.012,s*.006));fill('rgba(255,255,255,.25)',()=>rr(x0,y0+s*.012,pad*.44,s*.005,s*.003))}
      fill(lin(0,Y+CH-s*.09,0,Y+CH,sh(col,-.2),sh(col,-.5)),()=>g.rect(-CW*.34,Y+CH-s*.062,CW*.68,s*.08));for(let i=0;i<13;i++)fill(lin(0,Y+CH-s*.045,0,Y+CH,'#ffe9a0','#b9812a'),()=>g.rect(-CW*.3+i*CW*.6/13+CW*.008,Y+CH-s*.042,CW*.03,s*.06))});
    const lx=-LW/2,ly=Y+pad*.9;fill('rgba(0,0,0,.4)',()=>rr(lx-s*.01,ly-s*.012,LW+s*.02,LH+s*.022,s*.022));fill('rgba(255,255,255,.3)',()=>rr(lx-s*.008,ly-s*.004,LW+s*.016,LH+s*.018,s*.022));clip(()=>rr(lx,ly,LW,LH,s*.016),()=>{g.drawImage(S,lx,ly,LW,LH);g.fillStyle=lin(lx,ly,lx+LW,ly+LH,'rgba(255,255,255,.3)','rgba(255,255,255,0)','rgba(255,255,255,0)','rgba(255,255,255,.14)');g.fillRect(lx,ly,LW,LH)});
    for(const q of [-1,1]){fill(sh(col,-.35),()=>dot(q*(CW/2-pad*.5),Y+CH-s*.05,s*.012));fill(sh(col,.2),()=>g.rect(q*(CW/2-pad*.5)-s*.008,Y+CH-s*.052,s*.016,s*.004))}g.restore();return [x,y+Y+pad*.9+LH/2]};
  const labY=y=>y-CH/2+pad*.9+LH/2,front=()=>{const ck=hump(seg(.63,.69))*s*.012,y=sy+ck;soft(g,s*.06,-s*.012,.45,()=>fill(lin(0,y,0,h,'#e9e6f0','#b9b4c8','#7d7892'),()=>rr(-s*.05,y,w+s*.1,h-y+s*.1,s*.04)));fill('rgba(255,255,255,.7)',()=>g.rect(0,y+s*.004,w,s*.006));const W=CW+s*.05;fill('#17131f',()=>rr(w/2-W/2,y-s*.012,W,s*.034,s*.014));fill('rgba(255,255,255,.25)',()=>rr(w/2-W/2,y+s*.022,W,s*.005,s*.003));
    const on=k>.66,py=y+(h-y)*.52,q=s*.026;fill(on?'#ff4d5e':'#4a2030',()=>dot(w*.5-s*.32,py,q*.55));if(on)fill(rad(w*.5-s*.32,py,q*3,'rgba(255,80,100,.7)','rgba(255,80,100,0)'),()=>dot(w*.5-s*.32,py,q*3));for(let i=0;i<2;i++){const bx=w/2+s*(.12+.15*i);soft(g,s*.01,s*.006,.4,()=>fill(lin(0,py-q,0,py+q,sh(c[1],.35),c[1],sh(c[1],-.3)),()=>rr(bx,py-q*.8,s*.12,q*1.6,q*.5)))}for(let i=0;i<5;i++)fill('rgba(30,20,45,.4)',()=>rr(w/2-s*.24+i*s*.045,py-q,s*.02,q*2,s*.01))};
  // out with the old one
  const pop=bk(seg(.2,.29)),puff=seg(.33,.5),go=ei(seg(.44,.56)),wob=sin(seg(.29,.45)*PI*6)*.03*(1-seg(.29,.45)),ya=sit-pop*min(s*.2,h*.12)-go*h*1.1,sha=puff>0&&puff<.6?(rnd(f)-.5)*s*.012:0;
  const ins=iq(seg(.5,.6)),dn=seg(.6,.65),yb=L(L(-CH*.7,sit-s*.17,ins),sit,ei(dn))+(k>.65?-hump(seg(.65,.71))*s*.016:0);
  if(k<.57)cart(A,w/2+sha,ya,wob-go*.25,c[0]);if(k>.5)cart(B,w/2,yb,(1-ins)*.12,sh(c[1],-.08));front();
  // a breath of air and the dust it lifts
  if(puff>0&&puff<1){for(let i=0;i<26;i++){const t=C(puff*1.5-rnd(i)*.4);if(t<=0||t>=1)continue;const x=w/2+(rnd(i*2.3)-.4)*CW*.9+eo(t)*s*(.15+.4*rnd(i+4)),y=ya+CH/2-s*.02+(rnd(i+9)-.5)*s*.08-eo(t)*s*.18*rnd(i+2),r=s*(.02+.075*eo(t)*(.5+rnd(i+6)));fill(rad(x-r*.2,y-r*.3,r,al('#fff6e6',.6*(1-t)),al('#cbb9a4',.4*(1-t)),al('#cbb9a4',0)),()=>dot(x,y,r))}g.lineCap='round';for(let i=0;i<4;i++){const t=C(puff*2.2-i*.12);if(t<=0||t>=1)continue;const y=ya+CH/2-s*.05+i*s*.035-s*.05,x=L(-s*.1,w/2+s*.1,t);g.strokeStyle=al('#ffffff',.7*hump(t));g.lineWidth=s*.008;g.beginPath();g.moveTo(x-s*.2,y);g.quadraticCurveTo(x-s*.08,y-s*.02,x,y);g.stroke()}}
  const fl=hump(seg(.63,.71));if(fl>0)for(let i=0;i<10;i++){const an=-PI*(i+.5)/10,r=s*(.06+.14*seg(.63,.71));g.strokeStyle=al('#ffffff',fl);g.lineWidth=s*.007;g.beginPath();g.moveTo(w/2+cos(an)*(CW/2+r*.3),sy+sin(an)*r*.6);g.lineTo(w/2+cos(an)*(CW/2+r),sy+sin(an)*r*1.3);g.stroke()}
  // the picture on the label goes to and from the whole screen
  const full=(S,u,gl)=>{const x=L(w/2,w/2,u),y=L(labY(sit),h/2,u),W=L(LW,w,u),H=L(LH,h,u);clip(()=>rr(x-W/2,y-H/2,W,H,s*.016*(1-u)),()=>{g.drawImage(S,x-W/2,y-H/2,W,H);if(gl>0){g.fillStyle=al('#ffffff',gl);g.fillRect(0,0,w,h)}if(S===B&&u<1){g.fillStyle=`rgba(0,0,0,${.22*(1-u)})`;const z=max(2,s*.01);for(let i=y-H/2;i<y+H/2;i+=z*2)g.fillRect(0,i,w,z)}})};
  if(inn<1)full(A,1-inn,0);const lit=seg(.7,.78);if(lit>0){const q=hump(seg(.7,.8));if(q>0&&out<.5){fill(rad(w/2,labY(sit),s*.9,al('#ffffff',.55*q),al(c[1],.25*q),al(c[1],0)),()=>g.rect(0,0,w,h))}full(B,out,.8*hump(seg(.7,.79)))}});

const HERO=['h      h',' hhhhhh ',' ffffkf ',' ffffff ','  bbbb  ',' bbbbbb ',' bbbbbb ','  l  l  '],HERO2=['h      h',' hhhhhh ',' ffffkf ','bffffffb',' bbbbbb ','  bbbb  ',' ll  ll ','        '];
add('sidescroller','Side Scroller',2.9,['#6fc3ff','#3fbf5a','#ffd22e','#8a5cff'],({g,A,B,k,w,h,c,s})=>{const pin=seg(.01,.13),N0=112,z=N0/s,[e,m]=(()=>{const W=max(2,round(w*z)),H=max(2,round(h*z));let q=LO.sc;if(!q||q[2]!==W||q[3]!==H){const v=document.createElement('canvas');v.width=W;v.height=H;q=LO.sc=[v,v.getContext('2d'),W,H]}return q})(),W=e.width,H=e.height;
  if(pin<=0){a();return}const go=iq(seg(.12,.62))*.55+io(seg(.12,.62))*.45,TR=W+190,cam=round(go*TR),gy=round(H-max(18,H*.16)),out=iq(seg(.8,.97)),R0=v=>round(v);
  if(pin<1){const [q]=low(A,w,h,'sa',[220,150,N0][min(2,floor(pin*3))]);hard(g,()=>g.drawImage(q,0,0,w,h));return}
  m.imageSmoothingEnabled=false;m.globalAlpha=1;const box=(q,x,y,X,Y)=>{m.fillStyle=q;m.fillRect(R0(x),R0(y),R0(X),R0(Y))};
  for(let i=0;i<8;i++)box(sh(c[0],i*.085),0,i*gy/8,W,gy/8+1);const wrap=(x,p,l)=>((x-cam*p)%l+l)%l;
  for(let i=0;i<5;i++){const x=wrap(i*47+20,.15,W+70)-35,y=H*(.1+.3*rnd(i+2));box('#ffffff',x,y,26,6);box('#ffffff',x+5,y-4,14,5);box('#dff1ff',x+2,y+5,22,2)}
  const hills=(p,q,am,l,y0)=>{for(let x=0;x<W;x++){const v=(x+cam*p)/l,t=R0(y0-am*(.5+.5*sin(v))*(.7+.3*sin(v*2.3+1)));m.fillStyle=q;m.fillRect(x,t,1,H-t);m.fillStyle=sh(q,.25);m.fillRect(x,t,1,2)}};hills(.25,sh(c[0],-.28),H*.24,19,gy);hills(.5,sh(c[1],-.42),H*.15,13,gy+2);hills(.75,sh(c[1],-.2),H*.07,9,gy+3);
  // ground and platforms
  const gx=cam%10;box('#8a5230',0,gy,W,H-gy);for(let x=-gx;x<W;x+=10)for(let y=gy+4;y<H;y+=8){box('#6d3c22',x+((y-gy-4)/8%2?5:0),y,9,1);box('#6d3c22',x+((y-gy-4)/8%2?5:0),y,1,8)}box(c[1],0,gy,W,4);box(sh(c[1],.35),0,gy,W,1);for(let x=-gx;x<W;x+=5)box(c[1],x,gy+4,3,1+(x+cam)%2);
  const pl=[[W+22,18],[W+58,32],[W+96,20],[W+128,36]];pl.forEach(([x0,y0],i)=>{const x=x0-cam,y=gy-y0-R0(sin(k*26+i*2)*3);box('#c9793c',x,y,24,7);box(sh('#c9793c',.35),x,y,24,2);box('#7c4420',x,y+6,24,1);box('#7c4420',x+8,y,1,7);box('#7c4420',x+16,y,1,7);for(let j=0;j<2;j++){const got=x+6+j*11<W*.32+4,u=got?C((W*.32+4-(x+6+j*11))/14):0;if(u>=1)continue;const cw0=[6,4,2,4][floor(k*40+j+i)%4],X=x+7+j*11,Y=y-11-u*12;box(sh(c[2],-.3),X-cw0/2,Y,cw0,7);box(c[2],X-cw0/2,Y+1,max(1,cw0-1),5);if(cw0>3)box('#fff8d0',X-1,Y+2,1,3);if(got){box('#ffffff',X-5,Y+3,2,1);box('#ffffff',X+4,Y+3,2,1)}}});
  // the old clip slides off as part of the scenery
  if(cam<W+4){const [q]=low(A,w,h,'sa',N0);m.drawImage(q,-cam,0,W,H);box('#2a1a2c',W-cam,0,2,H)}
  // flag pole
  const fx=TR-cam+R0(W*.5),up=eo(seg(.6,.74)),fw=R0(W*.36),fh=R0(H*.36*min(1,1.2)),pt=R0(H*.12),x1=fx-R0(fw/2);const fy=R0(L(gy-fh-3,pt+4,up));if(x1<W+4){box('#5b6472',x1-4,pt,3,gy-pt);box('#d8dfea',x1-4,pt,1,gy-pt);box(c[2],x1-6,pt-5,7,6);box('#fff3b0',x1-5,pt-4,2,2);box('#8a5230',x1-8,gy-5,11,5);box(sh('#8a5230',.3),x1-8,gy-5,11,1)}
  // the hero runs, then hops
  const hx=W*.32,on=pl.findIndex(([x0])=>{const x=x0-cam;return hx>x-9&&hx<x+24}),hop=pl.reduce((q,[x0,y0])=>max(q,(y0+9)*C(1.25-abs(hx-(x0-cam+12))/26)),0),hy=gy-8-R0(on>=0?max(hop,0):hop);if(k>.13&&cam>10)sprite(m,(hop>3||floor(cam/5)%2)?HERO2:HERO,{h:c[3],f:'#ffcf9f',k:'#2a1a2c',b:sh(c[3],-.25),l:'#4a2b20'},R0(hx),hy,1);
  const flag=(x,y,X,Y,o)=>{const [q]=low(B,w,h,'sb',N0),n=16;for(let i=0;i<n;i++){const dy=sin(k*34-i*.55)*o*i/n;g.drawImage(q,i*q.width/n,0,q.width/n,q.height,x+X*i/n,y+dy,X/n+.8,Y);if(o>0){g.fillStyle=`rgba(${cos(k*34-i*.55)>0?'255,255,255':'0,0,0'},${.1*abs(cos(k*34-i*.55))*min(1,o)})`;g.fillRect(x+X*i/n,y+dy,X/n+.8,Y)}}};
  hard(g,()=>{g.drawImage(e,0,0,w,h);if(x1<W+4){const bx=mix([x1/z,fy/z,fw/z,fh/z],[0,0,w,h],out),o=s*.014*(1-out);if(o>.1){g.fillStyle='#2a1a2c';g.fillRect(bx[0]-1,bx[1]-s*.009,bx[2]+s*.012,bx[3]+s*.018)}flag(...bx,o)}});
  const sm=seg(.93,.985);if(sm>0){const n=[N0,170,260][min(2,floor(sm*3))],[q]=low(B,w,h,'sb',n);hard(g,()=>g.drawImage(q,0,0,w,h));if(sm>.85){g.globalAlpha=(sm-.85)/.15;b();g.globalAlpha=1}}});

const SHIP=['    ww    ','    ww    ','   wccw   ','   wccw   ','  wwwwww  ',' wwwwwwww ','rwwwggwwwr','rww gg wwr','r  yyyy  r'];
add('blaster','Pixel Blaster',2.5,['#3df0ff','#ff3d7f','#ffd23a'],({g,A,B,k,w,h,c,s})=>{const n=12,z=s/n,nx=ceil(w/z-.01),ny=ceil(h/z-.01),bx=w/nx,by=h/ny,M=9,st=[],inn=eo(seg(.02,.12)),yS=h-s*.2,p=s*.013;for(let i=0;i<M;i++)st.push({t:.13+i*.056,x:w*(.12+.76*((i*.382+.2)%1)),y:h*(.12+.6*rnd(i*2.7+1)),r:s*(.15+.05*rnd(i+4))});
  const shot=.72,cx=w/2,big=ei(seg(shot+.03,.96)),fly=.045,X=(()=>{const q=[[0,w/2],...st.map(v=>[v.t,v.x]),[.64,cx],[1,cx]];let i=0;while(i<q.length-2&&k>q[i+1][0])i++;return L(q[i][1],q[i+1][1],io((k-q[i][0])/(q[i+1][0]-q[i][0])))})();b();
  // which squares of the old clip are still there
  const gone=(x,y)=>{const X0=(x+.5)*bx,Y0=(y+.5)*by;for(let i=0;i<M;i++){const v=st[i];if(k>v.t+fly&&hypot(X0-v.x,Y0-v.y)<v.r*(.72+.5*rnd(x*7.1+y*3.3+i)))return v.t+fly}if(big>0){const q=hypot(X0-cx,(Y0-h*.42)*.8)/(hypot(w/2,h*.5)*1.02);if(q*(.85+.2*rnd(x+y*13))<big*1.1)return shot+.03+.2*q}return 0};
  g.save();g.beginPath();for(let y=0;y<ny;y++){let x0=-1;for(let x=0;x<=nx;x++){const on=x<nx&&!gone(x,y);if(on&&x0<0)x0=x;if(!on&&x0>=0){g.rect(x0*bx,y*by,(x-x0)*bx,by+.4);x0=-1}}}g.save();g.shadowColor='rgba(8,2,16,.6)';g.shadowBlur=s*.03;g.shadowOffsetY=s*.012;if(k>.1&&k<.95){g.fillStyle='#000';g.fill()}g.restore();g.clip();a();dim(g,w,h,.12*inn);g.restore();
  // loose squares fly off
  const burst=(x,y,t0,n0,r)=>{const u=C((k-t0)/.15);if(u<=0||u>=1)return;hard(g,()=>{for(let i=0;i<n0;i++){const an=rnd(i*3.1+x)*TAU,d=eo(u)*r*(.4+rnd(i+y)),q=z*(.22+.3*rnd(i+5))*(1-u*.6),X0=x+cos(an)*d,Y0=y+sin(an)*d+u*u*s*.22;g.globalAlpha=1-ei(u);g.drawImage(A,C(x/w+(rnd(i)-.5)*.1)*A.width*.95,C(y/h+(rnd(i+8)-.5)*.1)*A.height*.95,A.width*.04,A.width*.04,X0-q/2,Y0-q/2,q,q)}});const q=1-C(u*2.6);if(q>0){const e=p*1.6;for(let a0=0;a0<8;a0++)for(let j=0;j<5;j++){const d=(j+1)*e*(1.2+3.4*u)*(a0%2?.75:1.1);g.fillStyle=j<2?'#fff':a0%2?c[2]:c[1];const r0=e*(1-j*.13);g.fillRect(x+cos(a0*PI/4)*d-r0/2,y+sin(a0*PI/4)*d-r0/2,r0,r0)}}};
  st.forEach(v=>{const u=(k-v.t)/fly;if(u>0&&u<1){const y=L(yS,v.y,u);for(let j=0;j<4;j++){g.fillStyle=j===0?'#ffffff':al(c[0],1-j*.24);g.fillRect(v.x-p,y+j*p*2.2,p*2,p*2.2)}}burst(v.x,v.y,v.t+fly,14,s*.34)});
  // charging, then one shot that clears the rest
  const ch=seg(.63,shot);if(ch>0&&k<shot+.03){const y=yS-s*.03,r=s*.075*ch;for(let i=0;i<14;i++){const u=(k*9+i*.37)%1,an=i*2.4,d=s*.24*(1-u);g.fillStyle=i%2?c[0]:'#fff';g.fillRect(cx+cos(an)*d-p/2,y+sin(an)*d-p/2,p,p)}const yy=k>shot?L(y,h*.42,seg(shot,shot+.03)):y;for(let a0=-6;a0<=6;a0++)for(let b0=-6;b0<=6;b0++){const d=hypot(a0,b0)/6;if(d>1)continue;const q=r/6;g.fillStyle=d<.45?'#fff':d<.75?c[0]:(floor(k*60)+a0+b0)%2?c[1]:c[0];g.fillRect(cx+a0*q-q/2,yy+b0*q-q/2,q+.5,q+.5)}}
  if(k>shot+.03&&big<1){const y0=h*.42,rr0=big*hypot(w/2,h*.5)*1.05,N1=64;for(let i=0;i<N1;i++){const an=i/N1*TAU,q=p*(2.2-.8*big)*(1+rnd(i+floor(k*40)));g.fillStyle=i%3?c[0]:'#fff';g.globalAlpha=1-big*.6;g.fillRect(cx+cos(an)*rr0-q/2,y0+sin(an)*rr0*1.25-q/2,q,q)}g.globalAlpha=1;burst(cx,y0,shot+.03,26,s*.8);const fl=1-seg(shot+.03,shot+.1);if(fl>0){g.fillStyle=al('#ffffff',fl*.7);g.fillRect(0,0,w,h)}}
  const oS=ei(seg(.84,.97)),yy=yS+(1-inn)*s*.35-oS*h*1.2,kick=st.some(v=>k>v.t&&k<v.t+.02)?p:0;if(k>.02&&oS<1){const x=round((X-p*7)/p)*p;hard(g,()=>{g.save();g.shadowColor='rgba(5,0,15,.6)';g.shadowBlur=s*.02;sprite(g,SHIP,{w:'#f2f5ff',c:c[0],r:c[1],g:'#8a93b0',y:floor(k*60)%2?c[2]:'#ff8a2a'},x+p*0,yy+kick,p*1.4);g.restore();const fl=2+floor(k*60)%3+(oS>0?6:0);for(let i=0;i<fl;i++){g.fillStyle=i<2?'#fff6c0':i<4?c[2]:c[1];const q=p*1.4*(1-i/(fl+3));g.fillRect(x+p*7-q,yy+p*1.4*(9+i*.8),q*2,p*1.3)}})}});
})();

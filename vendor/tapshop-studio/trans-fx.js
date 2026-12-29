/* Realistic transitions, second collection: lenses, light and materials worked out on the graphics chip.
   They use the engine and helpers of trans-real.js, which loads first. Everything comes from k = 0..1, so the preview and
   the saved video match. q = place in the frame with the short side as 1 and (0,0) in the middle, so circles stay round. */
(()=>{const K=window.TX=window.TR.more(),U=`vec2 pu(vec2 p){return p*min(R.x,R.y)/R+.5;}
/* 0 to 1 with a small springy overshoot */
float spr(float x){x=sat(x);return 1.-exp(-6.*x)*cos(11.*x)*(1.-x);}
vec3 rich(vec3 c,float s){return max(vec3(0),mix(vec3(L(c)),c,s));}
`,add=(id,name,dur,src)=>K.add(id,name,dur,[],U+src),G=s=>'void go(vec2 q,inout vec3 c){'+s+'}';

// ================= LENS & FOCUS =================
/* one thin sharp band, blur above and below it */
add('tinytown','Tiny Town',1.8,G(`
 float e=eio(rg(0.,.34,k)),t=rg(.3,.97,k);t=mix(t,eio(t),.6);float cut=mix(-.2,1.3,t),Y=mix(.45,.12,e)+(cut+.2)-.32*ss(0.,.4,t);
 float w=mix(.9,.055,e),d=uv.y-Y,ab=abs(d)-w;
 float ra=ss(0.,.4,ab)*.055*e,rb=ss(0.,.12,-d-w)*ss(.5,.14,-d-w)*.03*e;
 vec3 x=bl(A,uv,ra),y=bl(B,uv,rb);x=mix(x,rich((x-.5)*1.12+.53,1.5)*vec3(1.05,1.01,.94),e);
 y=mix(y,rich((y-.5)*1.1+.52,1.4)*vec3(1.04,1.01,.95),ss(.55,0.,-d)*e*ss(1.,.9,k));
 c=mix(y,x,ss(-.035,.035,uv.y-cut));`));

/* smeared along circles, more towards the edges */
add('swirlbokeh','Swirly Bokeh',1.6,G(`
 float e=sin(k*PI);e=e*e*(3.-2.*e);float r=length(q),c0=mix(.62,.02,e),s=ss(c0,c0+.55,r)*e;
 float m=ss(0.,.22,(k-.36)*3.1-r*.9),j=h2(uv*R)-.5;vec3 n=vec3(0);float w=0.;
 for(int i=0;i<18;i++){float f=(float(i)+j)/17.-.5;vec2 p=rot(f*s*.8+s*.3*(1.-2.*k))*q*(1.+.07*s*sin(float(i)*2.4));
  vec2 u=pu(p);float l=s*3.2;vec3 t=mix(textureLod(A,u,l).rgb,textureLod(B,u,l).rgb,m);float g=1.+pow(L(t),5.)*7.*s;n+=t*g;w+=g;}
 vec3 z=mix(a(uv),b(uv),m);c=mix(z,n/w,ss(0.,.12,s));c*=1.-.42*s*ss(.3,1.1,r);c=mix(c,rich(c,1.2)*vec3(1.03,1.,.95),e);`));

/* pulled tall and thin like film before the projector widens it */
add('squeeze','Cinema Squeeze',1.5,G(`
 float up=eio(rg(0.,.48,k)),dn=spr(rg(.5,1.,k)),z=k<.5?1.+1.15*up:1.+1.15*(1.-dn),e=k<.5?up:1.-eo(rg(.5,.92,k));
 vec2 u=vec2(uv.x-.5,(uv.y-.5)/max(z,1.))*vec2(1.,1.)+.5;u.x=(uv.x-.5)*mix(1.,.94,e)+.5;u.y+=0.;float m=ss(.46,.54,k);
 vec3 x=mix(a(u),b(u),m),h=vec3(0),st=vec3(0);
 for(int i=0;i<9;i++){float f=(float(i)-4.)/4.;vec2 o1=vec2(0.,f*.075*e),o2=vec2(f*.32*e,0.);
  vec3 p=mix(textureLod(A,u+o1,3.).rgb,textureLod(B,u+o1,3.).rgb,m),v=mix(textureLod(A,u+o2,3.5).rgb,textureLod(B,u+o2,3.5).rgb,m);
  h+=max(p-.62,0.)*(1.-abs(f)*.6);st+=max(v-.72,0.)*(1.-abs(f)*.7);}
 c=x*(1.+.06*e)+h*.2*e+L(st)*vec3(.16,.36,.8)*.55*e;c=mix(c,rich((c-.5)*1.08+.49,.92)*vec3(1.03,1.,.96),e);
 float H=.115*e*min(1.,asp*1.4+.2),by=min(uv.y,1.-uv.y);c*=ss(H-.0015,H+.0015,by);`));

/* half a lens slides through: near in front of it, far behind it */
add('splitfocus','Split Focus',1.6,G(`
 float t=eio(rg(.02,.98,k)),X=mix(-.72,.72,t)*R.x/min(R.x,R.y),e=ss(0.,.16,k)*ss(1.,.84,k),d=q.x-X-q.y*.07;
 float sm=exp(-d*d*150.)*e;vec2 rf=vec2(d*sm*3.2-.02*sm,0.);
 float wd=R.x/min(R.x,R.y);float ra=ss(.75,.0,d/wd)*.03*e,rb=ss(-.75*wd,0.,d)*.06*e;
 vec3 x=bl(A,uv+rf,ra),y=bl(B,uv+rf+vec2(-d,0.)*.05*ss(-.4,0.,d)*e,rb);float g=.05*e+.0015;c=mix(y,x,ss(-g,g,d));
 vec3 gh=.5*(mix(a(uv+vec2(.045,0.)),b(uv-vec2(.045,0.)),.5)+c);c=mix(c,gh,sm*.45);
 c+=vec3(.75,.9,1.)*exp(-abs(d+.055)*85.)*.2*e*(.6+.4*uv.y);c*=1.-.22*exp(-abs(d-.07)*34.)*e;`));

/* a real magnifier: rim, handle, shadow, bent light at the edge */
add('loupe','Magnifying Glass',1.9,G(`
 vec2 s=R/min(R.x,R.y);float t1=eio(rg(0.,.36,k)),t2=eio(rg(.3,.62,k)),z=ei(rg(.54,.98,k)),D=length(s)*.5;
 vec2 C=mix(mix(vec2(s.x*.5+.5,s.y*.36),vec2(-s.x*.12,-s.y*.1),t1),vec2(0.),t2);C.y+=.05*sin(k*PI*2.)*(1.-z);
 float R0=mix(.3,.33,t2)+z*(D*1.12-.33),rw=.03*(R0/.3),r=length(q-C),lf=mix(.05,.13,t2)+z*.2;
 vec2 ha=normalize(vec2(.62,.79)),hp=q-C;float hl=dot(hp,ha),hs=abs(dot(hp,vec2(-ha.y,ha.x))),hw=rw*mix(1.05,1.5,ss(R0*1.35,R0*1.6,hl));
 float hm=ss(.004,-.004,hs-hw)*step(R0,hl)*ss(R0*3.1,R0*3.08,hl);
 vec2 sp=q-C-vec2(lf*.55,lf);float sr=length(sp),shl=dot(sp,ha),shs=abs(dot(sp,vec2(-ha.y,ha.x)));
 float sh=ss(R0+rw+lf*.55,R0-lf*.3,sr)*.5;sh=max(sh,ss(hw+lf*.3,hw-lf*.2,shs)*step(0.,shl)*ss(R0*3.2,R0*2.8,shl)*.5);
 c=a(uv)*(1.-sh*(1.-z*.4));
 float n=r/R0,m=ss(.4,.58,k),mg=mix(1.75,1.,z);
 if(n<1.02){float ed=pow(sat(n),7.)*(1.-z);vec2 p=(q-C)/mg*(1.-.42*ed);vec3 v;for(int i=0;i<3;i++){float f=1.+(float(i)-1.)*.035*ed;vec2 u=pu(C+p*f);v[i]=mix(a(u)[i],b(u)[i],m);}
  v*=1.-.3*pow(sat(n),10.)*(1.-z);vec2 l=(q-C)/R0;float gl=ss(.1,0.,abs(length(l-vec2(.12,.16))-.93))*ss(-.35,-.95,l.x+l.y*.75);
  v+=vec3(1.,.99,.96)*(gl*.38+.07*ss(.4,-1.2,l.x+l.y))*(1.-z);c=mix(c,v,ss(1.005,.995,n));}
 float f=(r-R0)/rw,ring=ss(-.06,.04,f)*ss(1.05,.95,f);vec2 nn=(q-C)/(r+1e-4);float ny=sin(f*PI),up=dot(nn,normalize(vec2(-.5,-.8)));
 vec3 rim=vec3(.045,.045,.052)+vec3(.55,.57,.62)*pow(sat(1.-abs(f-.32)*3.2),2.)*ss(-.1,1.,up)+vec3(.2)*pow(sat(1.-abs(f-.75)*4.),2.)*ss(.0,1.,-up);
 vec3 han=vec3(.05,.048,.05)+vec3(.42)*pow(sat(1.-abs(dot(hp,vec2(-ha.y,ha.x))/hw-.45)*2.6),3.);han=mix(han,vec3(.78,.62,.3)*(.5+.9*sat(1.-hs/hw)),ss(R0*1.32,R0*1.3,hl));
 c=mix(c,han,hm);c=mix(c,rim,ring);`));

/* a skate-video fisheye that pops back out flat */
add('fisheye','Fisheye Pop',1.4,G(`
 float D=length(R)/min(R.x,R.y)*.5,e1=eio(rg(0.,.44,k)),e2=1.-spr(rg(.5,1.,k)),e=k<.5?e1:e2,ea=abs(e);
 float mid=exp(-pow((k-.5)*17.,2.));float Rc=mix(D*1.25,.485,sat(ea*1.02))*(1.-.24*mid),r=length(q),n=r/Rc,am=mix(.02,1.18,sat(ea));
 float Rs=mix(Rc,.72,sat(ea));vec2 dir=q/(r+1e-5);float m=step(.5,k);vec3 v;
 float inv=mid*.9;for(int i=0;i<3;i++){float nn=min(n*(1.+(float(i)-1.)*.02*ea*n*n),1.2),f=tan(nn*am)/tan(am);f=mix(f,sin(nn*1.5)*1.05,inv);vec2 u=pu(dir*f*Rs);v[i]=mix(a(u)[i],b(u)[i],m);}
 v*=1.-.5*pow(sat(n),6.)*ea;float gl=exp(-pow((length(q/Rc-vec2(-.1,-.14))-.78)*13.,2.))*ss(-.2,-1.,(q.x+q.y)/Rc);v+=gl*.22*sat(ea)*vec3(.8,.92,1.);
 vec3 bk=vec3(.008)+vec3(.35,.4,.6)*exp(-abs(n-1.015)*70.)*.5;c=mix(v,bk,ss(.99,1.006,n));c+=mid*.16*ss(1.,.98,n);`));

/* the middle holds still while everything round it rushes off */
add('dollyzoom','Dolly Zoom',1.7,G(`
 float e=sin(k*PI);e=e*e*(3.-2.*e);float r=length(q);vec2 dir=q/(r+1e-5);float am=.001+3.8*e*(k<.5?1.:.85);
 float m=ss(-.06,.2,(k-.4)*3.4-r*.95),j=h2(uv*R)-.5,ro=(k-.5)*.0;vec3 n=vec3(0);float sp=ss(.12,.9,r)*e;
 for(int i=0;i<12;i++){float f=((float(i)+j)/11.-.5)*.34*sp;float z=log(1.+am*r*(1.+f))/am;vec2 u=pu(dir*z);float ca=1.+.012*sp;vec3 t=mix(a(u),b(u),m);t.r=mix(a((u-.5)*ca+.5).r,b((u-.5)*ca+.5).r,m);n+=t;}
 c=n/12.;c*=1.-.62*e*ss(.32,1.15,r);c=mix(c,rich((c-.5)*1.1+.49,.88),e);`));

/* two sheets of filter glass in metal frames */
add('filterslide','Filter Slide',1.8,G(`
 float W=R.x/min(R.x,R.y),t1=eio(rg(.02,.46,k)),t2=eio(rg(.4,.86,k));float X1=mix(-W*.5-.16,W*.5+.18,t1),X2=mix(-W*.5-.16,W*.5+.18,t2),sl=q.y*.035;
 float d1=X1-q.x+sl,d2=X2-q.x+sl;vec2 rf=vec2(.012,.004);
 vec3 gd=mix(vec3(.26,.34,.62),vec3(.98,.66,.42),ss(-.1,.95,uv.y+.12*sin(q.x)));
 vec3 x=a(uv),g1=a(uv-rf);g1=pow(g1,vec3(1.12))*gd*.95;x*=1.-.4*ss(-.11,0.,d1);x=mix(x,g1,ss(0.,.002,d1));
 float dr=1.-ss(.8,1.,k);vec3 y=b(uv-rf*dr);y=mix(y,pow(y,vec3(1.05))*mix(vec3(1.),vec3(1.06,.93,.8),.9)*.97,dr);
 float on=step(0.,d1);float sw1=exp(-pow((q.x+q.y*.45-mix(-1.3,1.5,rg(.12,.66,k)))*7.,2.));x+=on*sw1*vec3(.75,.85,1.)*.26;
 x*=1.-.4*ss(-.11,0.,d2);c=mix(x,y,ss(0.,.002,d2));float sw2=exp(-pow((q.x+q.y*.45-mix(-1.2,1.5,rg(.5,1.,k)))*8.,2.))+.4*exp(-pow((q.x+q.y*.45-mix(-1.38,1.32,rg(.5,1.,k)))*22.,2.));c+=step(0.,d2)*sw2*.2*dr;
 for(int i=0;i<2;i++){float d=i==0?d1:d2,b1=ss(-.001,.001,d)*ss(.043,.041,d),f=d/.042;float br=.05+.02*h2(vec2(floor(q.y*340.),float(i)));vec3 me=vec3(br*1.1,br*1.12,br*1.25)+vec3(.62,.65,.7)*pow(sat(1.-abs(f-.2)*5.),2.)+vec3(.26)*pow(sat(1.-abs(f-.86)*8.),2.);
  float sc=length(vec2(d-.021,abs(q.y)-.36));me=mix(me,vec3(.34)+.35*step(abs(d-.021+(q.y>0.?.6:-.8)*(abs(q.y)-.36)),.0016)*-1.,ss(.011,.009,sc));c=mix(c,me,b1);}`));

/* the focusing screen of an old film camera */
add('splitprism','Focus Finder',1.8,`float bz(float e){return .02*e;}
 void go(vec2 q,inout vec3 c){float in1=spr(rg(.02,.2,k)),op=ei(rg(.62,.97,k)),D=length(R)/min(R.x,R.y)*.5;float al1=eio(rg(.2,.58,k)),off=.16*(1.-al1)*(1.+.12*sin(k*34.)*(1.-al1));
  float r=length(q),R0=.2*in1+op*(D*1.05),R1=R0+.115*in1*(1.+op*1.6);float bz1=.02*ss(0.,.16,k);float m=ss(.3,.5,k);
  vec3 x=bl(A,uv,bz1);x*=1.-.25*ss(0.,.2,k);c=x;
  if(r<R1){vec2 n=vec2(34.),g=rot(.785)*q*n,i=floor(g),f=fract(g)-.5;vec2 fa=sign(f)*step(abs(f.yx),abs(f));vec2 o2=rot(-.785)*fa*(.012+.075*(1.-al1));vec3 y=mix(textureLod(A,pu(q+o2),1.).rgb,textureLod(B,pu(q+o2),1.).rgb,m);
   float tw=pow(N(i*.7+fa*3.+k*9.),4.);y=y*(.84+.22*dot(fa,vec2(-.6,-.8)))+tw*1.1*(1.-al1*.7);c=mix(c,y,ss(R1,R1-.004,r));}
  if(r<R0){float s=q.y<0.?1.:-1.;vec2 u=pu(q+vec2(s*off,0.));vec3 y=mix(a(u),b(u),m);float ln=1.-op;y*=1.-.35*exp(-abs(q.y)*(s>0.?320.:120.))*ln*(1.-al1*.6);y+=.12*exp(-abs(q.y+.003)*420.)*ln;c=mix(c,y,ss(R0,R0-.004,r));}
  float ln=ss(0.,.1,k)*(1.-op*.7);c*=1.-(.55*exp(-abs(r-R0)*260.)+.5*exp(-abs(r-R1)*260.))*ln;float ck=exp(-abs(k-.6)*42.);c+=ck*(.16*exp(-abs(r-R0)*16.)+.05);}`);

/* eyes adjusting on the way out of the dark */
add('tunnelexit','Tunnel Exit',1.6,G(`
 float e1=rg(0.,.54,k),e2=rg(.4,1.,k);vec2 za=(uv-.5)*(1.-.14*ei(e1))+.5,zb=(uv-.5)*(1.-.12*(1.-eo(e2)))+.5;float r=length(q);
 vec3 x=a(za),y=b(zb),gx=bl(A,za,.05*e1+.002),gy=bl(B,zb,.05*(1.-e2)+.002);vec3 W=vec3(1.,.985,.95);
 float th=mix(1.02,-.3,eio(e1))+r*.12;float bx=ss(th,th+.42,L(x)*.55+L(gx)*.45);x=x*(1.+.9*ei(e1))+gx*gx*1.1*eio(e1);x=mix(x,W,bx);x+=W*.4*eio(e1)*exp(-r*r*3.);
 float t2=mix(-.42,1.05,eio(rg(0.,.86,e2)))-r*.1;float by=ss(t2,t2+.44,L(y)*.6+L(gy)*.4);y=y*(1.+.6*(1.-e2))+gy*gy*.7*(1.-eio(e2));y=mix(y,mix(vec3(1.,.93,.78),W,by*by),by*ss(1.,.82,k));
 y*=mix(vec3(1.07,1.,.88),vec3(1.),ss(.35,1.,e2));c=mix(min(x,1.),min(y,1.),ss(.45,.56,k));`));

// ================= LIGHT & FLASH =================
const V=`/* film grain that is new on every frame, but always the same on that frame */
float gn(){return h2(uv*R+floor(k*48.)*13.7)-.5;}
/* specks of dust hanging in a beam */
float mote(vec2 p,float t){float s=0.;for(int j=0;j<3;j++){float f=float(j);vec2 g=p*(5.+f*4.5)+vec2(t*(.9+f*.5),-t*(.6+f*.3))+f*7.3,i=floor(g),r=h22(i+f*31.),d=fract(g)-.5-(r-.5)*.6;s+=step(.5,r.x)*exp(-dot(d,d)*(110.+260.*r.y))*(.35+.65*r.y);}return s;}
/* half the frame, measured like q */
vec2 hs(){return R/min(R.x,R.y)*.5;}
`,lit=(id,name,dur,src)=>add(id,name,dur,V+src);

/* exactly three flashes: the first on A, a frozen glimpse of B, then B for good */
lit('paparazzi','Paparazzi',1.9,G(`
 vec2 s=hs();int n=k<.388?0:k<.688?1:2;float t0=n==0?.1:n==1?.4:.7,e=k-t0,fa=ss(-.012,0.,e)*exp(-max(e,0.)*12.);
 vec2 C=n==0?vec2(-s.x*.82,-s.y*.74):n==1?vec2(s.x*.86,-s.y*.46):vec2(-s.x*.5,-s.y*.9);
 float m=n==1?1.-ss(.5,.6,k):n==2?1.:0.,amb=mix(1.,.3,ss(0.,.09,k));amb=mix(amb,1.,ss(.72,.97,k));
 vec2 u=n==1?(uv-.5)*.94+.5:uv;vec3 x=mix(a(u),b(u),m);vec2 dl=C-q;float d=length(dl);dl/=d+1e-4;
 float l0=L(mix(textureLod(A,u,3.).rgb,textureLod(B,u,3.).rgb,m)),l1=L(mix(textureLod(A,pu(q+dl*.045),3.5).rgb,textureLod(B,pu(q+dl*.045),3.5).rgb,m));
 float fall=ss(.02,.3,l1-l0)*.75,ls=2.9*(1.-fall)/(1.+3.2*d*d);
 vec3 y=x*amb*mix(vec3(1.),vec3(.8,.88,1.1),(1.-amb)*1.2);vec3 hard=mix(x,vec3(L(x)),.3);y+=hard*ls*fa*vec3(.97,1.,1.06);
 vec2 g=q-C;float an=atan(g.y,g.x),st=pow(abs(cos(an*3.+.4)),46.)*.5+pow(abs(cos(an*2.+1.1)),90.)*.35;
 y+=vec3(.95,.98,1.)*fa*(exp(-d*d*70.)*1.9+exp(-d*5.)*.55+st*exp(-d*3.4)*.75);
 float gh=length(q+C*.55);y+=vec3(.4,.55,1.)*fa*.12*ss(.1,.085,gh);
 y+=vec3(.5,.18,.5)*exp(-d*d*26.)*ss(0.,.06,e)*exp(-max(e,0.)*9.)*.22*ss(1.,.9,k);
 y*=1.-.35*(1.-amb)*ss(.35,1.1,length(q));y+=gn()*.09*(1.-amb+.2*fa);c=y;`));

/* a real ring lamp: soft tube, haze round it, and it passes the camera */
lit('ringlight','Ring Light',1.8,G(`
 float D=length(hs()),g=rg(.16,.97,k),r0=.1*spr(rg(0.,.17,k))+D*1.42*(g*g*(.72+.28*g)),w=.009+.07*r0,r=length(q),d=r-r0,on=ss(0.,.05,k);
 vec3 ga=bl(A,uv,.045*on),gb=bl(B,uv,.03*(1.-g)+.002);float near=exp(-max(d,0.)*3.6)*on;
 vec3 x=a(uv);x=mix(x,scr(x*.92,ga*.5),near*.7);x*=1.-.4*on*(1.-near);x=scr(x,vec3(1.,.95,.92)*near*.16);
 float hz=1.-ss(.55,1.,k);vec3 y=b(uv);y=scr(mix(y,gb,.35*hz),gb*.1*hz+vec3(1.,.95,.93)*.1*hz*exp(min(d,0.)*4.));
 c=mix(y,x,ss(-w*.4,w*.1,d));
 float f=d/w,tube=ss(1.,.72,abs(f)),an=atan(q.y,q.x),seam=1.-.17*ss(.012,.004,abs(fract(an/6.2832*4.+.125)-.5)*r0);
 vec3 lamp=vec3(1.,.985,.96)*mix(vec3(.9,.72,.66),vec3(1.),ss(0.,.75,sqrt(sat(1.-f*f))))*seam;lamp-=.09*(.5+.5*cos(an*120.))*ss(.6,.1,abs(f))*ss(.12,.4,r0);
 c=mix(c,lamp,tube*on);float o1=max(abs(d)-w,0.);c+=vec3(1.,.93,.9)*on*(exp(-o1/(.008+w*.35))*.26+exp(-o1/(.03+w*.9))*.08)*(1.-tube);
 c+=mote(q,k*1.2)*near*.12*hz+gn()*.02*hz;`));

/* a light pen in a long exposure */
lit('lightpaint','Light Painting',2.1,`vec2 lpP(float u,vec2 s){float t=u*18.;return vec2(s.x*(.62-.1*cos(t*.5))*sin(t),s.y*mix(-.6,.6,u)+min(.24,s.y*.3)*cos(t));}
 void go(vec2 q,inout vec3 c){vec2 s=hs();float hd=eio(rg(.05,.62,k))*.9+rg(.05,.62,k)*.1,gr=ei(rg(.46,.98,k)),D=length(s),md=9.,mu=0.;
  /* the path turns by the same angle each step, so no sin or cos inside the loop */
  float st=hd*9./44.;vec2 z=vec2(cos(st),sin(st)),e=vec2(1.,0.);
  vec2 p=lpP(0.,s);for(int i=1;i<=44;i++){float u1=hd*float(i)/44.;e=vec2(e.x*z.x-e.y*z.y,e.x*z.y+e.y*z.x);vec2 n=vec2(s.x*(.62-.1*e.x)*2.*e.x*e.y,s.y*mix(-.6,.6,u1)+min(.24,s.y*.3)*(e.x*e.x-e.y*e.y)),pa=q-p,ba=n-p;float h=sat(dot(pa,ba)/(dot(ba,ba)+1e-6)),d=length(pa-ba*h);if(d<md){md=d;mu=u1-hd*(1.-h)/44.;}p=n;}
  float on=ss(.03,.1,k),w=(.028+.014*N(vec2(mu*30.,2.)))*on+gr*D*.95,age=sat((hd-mu)*2.4+gr*4.),dk=ss(0.,.16,k);
  vec3 x=a(uv);x=mix(x,x*vec3(.2,.19,.27)+.012,dk);
  float ed=md-w,fd=1.-ss(.7,.97,k);vec3 hot=mix(vec3(1.,.97,.93),vec3(1.,.16,.56),ss(0.,.6,age));
  vec3 y=b(uv),yy=y*(1.+.12*fd)+hot*.13*fd*(1.-sat(gr*3.)*.8);yy=mix(yy,vec3(1.,.95,.95),exp(-age*14.)*fd*.85);
  c=mix(yy,x,ss(-.004,.006,ed));
  c+=hot*fd*on*(exp(-abs(ed)*130.)*(.8+.3*sin(ed*900.+mu*40.))+exp(-max(ed,0.)*22.)*.36+exp(-max(ed,0.)*6.)*.13);
  vec2 T=lpP(hd,s)-q;float td=length(T),live=on*ss(.68,.58,k);c+=vec3(1.,.95,.9)*live*(exp(-td*td*900.)*1.6+exp(-td*13.)*.5+exp(-abs(T.y)*140.)*exp(-abs(T.x)*7.)*.45);
  c+=gn()*.05*dk*fd;}`);

/* an old carousel projector: slide out, bright gate, next slide in, focus */
lit('slideshow','Slide Projector',2.3,`
 float bx(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
 void go(vec2 q,inout vec3 c){vec2 s=hs();float g=eio(rg(0.,.17,k))*(1.-eio(rg(.8,.985,k))),t1=rg(.24,.38,k),t2=rg(.45,.56,k);
  vec2 p=rot(.017*g)*q;p.x+=.012*g*p.y;float z=mix(1.,.88,g);vec2 u=p/z,G0=s*z+(1.-g)*.05;
  float gate=bx(p,G0,.03*g),ge=ss(.008*g+.001,-.008*g-.001,gate);
  float o1=-(t1*t1*(1.+.4*t1))*2.3*s.x+.03*sin(t1*PI)*s.x,o2=(1.-spr(t2))*-2.3*s.y;
  vec3 lamp=vec3(1.,.94,.79)*(1.12-.3*dot(p,p)/dot(s,s)),W=mix(vec3(1.),lamp,g),pic=lamp*.98;
  if(k<.42){vec2 v=u-vec2(o1,0.);float d=bx(v,s+(1.-g)*.05,0.),in1=ss(.004,-.004,d);vec3 x=mb(A,pu(v),vec2(t1*(1.-t1)*.35,0.));pic=mix(pic,x*W,in1);pic*=1.-(1.-in1)*ss(.09,.06,d)*.93;}
  else if(k>.44){vec2 v=u-vec2(0.,o2);float f=rg(.52,.84,k),br=.05*(1.-f)*abs(cos(f*8.5))*ss(.86,.78,k),d=bx(v,s+(1.-g)*.05,0.),in1=ss(.004+br*.3,-.004-br*.3,d);vec3 y=bl(B,pu(v),br);pic=mix(pic,y*W,in1);pic*=1.-(1.-in1)*ss(.09,.06,d)*.93;}
  pic+=g*(mote(q*.8,k*2.)*.16*vec3(1.,.9,.7)+gn()*.05);float hair=abs(q.x+.31*s.x+.04*sin(q.y*9.)-.02);pic*=1.-g*.3*ss(.0022,.0008,hair)*ss(.12,.08,abs(q.y-s.y*.5));
  vec3 wall=vec3(.045,.036,.032)*(1.+.5*F(q*5.))+vec3(1.,.8,.5)*.11*exp(-max(gate,0.)*16.);
  c=mix(wall,pic,ge);c+=vec3(.9,.45,.1)*g*.22*exp(-abs(gate)*150.);}`);

/* black light: bright things glow, everything else goes violet */
lit('uvtorch','UV Torch',2.,`vec3 neon(vec3 x,vec3 g){float v=max(x.r,max(x.g,x.b)),sa=v-min(x.r,min(x.g,x.b));vec3 hu=rich(x/(v+.04),1.9),ink=mix(vec3(.42,.72,1.),hu,ss(.06,.4,sa));
  return vec3(.13,.02,.36)*(.18+1.1*L(x))+rich(ink,1.5)*pow(v,1.8)*1.08+vec3(.38,.3,1.)*pow(L(g),2.)*.5;}
 void go(vec2 q,inout vec3 c){vec2 s=hs();float e=eio(rg(0.,.17,k)),bk=eio(rg(.74,.98,k)),t=eio(rg(.14,.76,k));
  vec2 C=vec2(mix(-s.x-.2,s.x+.4,t),s.y*.32*sin(t*7.5+.6)),d=q-C;float r=length(d*vec2(1.,.94)),pool=exp(-r*r*5.5),hot=exp(-r*r*34.);
  float m=ss(.12,-.2,q.x-C.x+.05*sin(q.y*6.));vec3 x=a(uv),y=b(uv),nx=neon(x,textureLod(A,uv,4.).rgb),ny=neon(y,textureLod(B,uv,4.).rgb);
  vec3 v=mix(nx*(.6+pool*.6),ny*(.78+.62*pool),m)+vec3(.3,.1,.85)*(pool*.14+hot*.16);
  vec2 o1=vec2(s.x*.35,s.y+.45),bd=C-o1;float bt=sat(dot(q-o1,bd)/dot(bd,bd)),bw=length(q-o1-bd*bt),wd=.05+.2*bt,cone=exp(-bw*bw/(wd*wd))*(1.-.75*bt);
  float on=ss(.1,.2,k)*ss(.86,.72,k);v+=on*cone*vec3(.34,.12,.95)*(.3+.35*F(q*4.+vec2(k*2.,0.)))+on*mote(q,k*1.6)*(cone+pool)*vec3(.55,.45,1.)*.5+gn()*.05;
  c=k<.5?mix(x,v,e):mix(v,y*mix(vec3(1.16,1.,.86),vec3(1.),bk),bk);}`);

/* low sun through the slats */
lit('blindlight','Window Blind Light',2.,G(`
 float e=eio(rg(0.,.24,k)),o1=eio(rg(.24,.96,k)),fd=1.-ss(.76,.98,k);vec2 p=rot(-.33)*q;
 float v=p.y/(1.+p.x*.16)*6.2+k*1.5+.3,f=abs(fract(v)-.5)*2.,i=floor(v),pen=.09+.1*sat(p.x+.5)+.25*o1;
 float wd=mix(.42,1.45,o1)+.06*(h1(i)-.5),li=ss(wd+pen,wd-pen,f);li*=mix(1.,mix(.35,1.,ss(.02,.05,abs(p.x-.16-p.y*.12))),1.-o1);
 li*=1.-.42*ss(.5,.68,F(q*3.4+vec2(k*1.4,k*.5)))*(1.-o1);
 float m=ss(.22,.46,k+.05*(h1(i+3.)-.5));vec3 x=a(uv),y=b(uv),lt=mix(x,y,m),sun=mix(vec3(1.),vec3(1.18,1.03,.82),fd*e),sd=mix(vec3(1.),vec3(.36,.38,.52),e*fd);
 vec3 gl=mix(textureLod(A,uv,4.).rgb,textureLod(B,uv,4.).rgb,m),lx=lt*sun+gl*gl*.18*fd*e*vec3(1.,.8,.5)+vec3(.09,.055,.015)*fd*e;
 c=mix(mix(x,y,ss(.6,.9,k))*sd,lx,mix(1.,li,e*ss(1.,.9,k)));
 c+=vec3(1.,.78,.42)*e*fd*li*(mote(q,k*1.3)*.2+.05*F(q*2.6+k));c+=gn()*.03*e*fd;`));

/* a hand torch in the dark: hot middle, ring marks, ragged spill */
lit('torchsearch','Flashlight Search',2.3,G(`
 vec2 s=hs();float D=length(s),dk=eio(rg(0.,.14,k)),op=ei(rg(.68,.97,k)),t=rg(.12,.7,k);
 float on=ss(.1,.115,k)*(1.-.55*ss(.13,.138,k)*ss(.165,.155,k));
 vec2 C=vec2(s.x*.62*sin(t*7.2-1.5),s.y*.58*cos(t*4.6+.35))+.018*vec2(sin(k*61.),cos(k*47.));C*=1.-eio(rg(.6,.74,k));
 vec2 d=q-C;float an=atan(d.y,d.x),r=length(d)/(1.+.16*dot(normalize(d+1e-4),normalize(C+.001))*length(C)/D),R0=.33+.03*sin(t*9.)+op*D*1.5;
 r*=1.+.05*(AN(an,2.2,3.)-.5)+.022*(AN(an,8.,9.)-.5);float n=r/R0,sp=ss(1.04,.86,n),spill=exp(-max(n-1.,0.)*4.2)*.16;
 float hot=exp(-n*n*5.),lg=(.66+.7*hot)*(1.+.1*cos(n*17.)*(1.-min(n,1.)*.6));lg=mix(lg,1.,ss(.2,.9,op));
 vec3 y=b(uv),x=a(uv),wm=mix(vec3(1.06,1.,.86),vec3(1.),op);
 c=x*mix(vec3(1.),vec3(.045,.055,.085),dk)+x*spill*on*(1.-op)*.5*wm;c=mix(c,y*lg*wm+hot*.05*(1.-op),sp*on);
 c+=vec3(1.,.95,.82)*on*(1.-op)*(sp*mote(q,k*2.)*.4+exp(-n*2.4)*.05*(1.+F(q*4.+k*3.)));
 float gl=ss(.66,.78,k)*(1.-ss(.8,.96,k));c+=vec3(1.,.97,.9)*gl*(exp(-dot(q,q)*12.)*.34+exp(-abs(q.y)*60.)*exp(-abs(q.x)*3.)*.3);
 c+=gn()*.045*dk*(1.-op);`));

/* fans of laser light in haze; whatever they cross turns to B */
lit('laserscan','Club Lasers',2.,`
 vec2 fan(vec2 q,vec2 O,float dir,float op,float sw){vec2 d=q-O;d.y*=dir;float r=length(d),an=atan(d.x,d.y),l=0.;
  for(int i=0;i<7;i++){float f=(float(i)-3.)/3.,x=abs(an-(f*op+sw*sin(k*9.+float(i)*1.7)*(1.-abs(f))))*r;l+=exp(-x*230.)*1.1+exp(-x*34.)*.2;}
  return vec2(l/(1.+r*.35),op-abs(an));}
 void go(vec2 q,inout vec3 c){vec2 s=hs();float e=eio(rg(0.,.15,k)),fd=1.-eio(rg(.76,.97,k)),o1=1.72*pow(rg(.1,.8,k),2.1),o2=1.72*pow(rg(.3,.86,k),2.1);
  vec2 f1=fan(q,vec2(0.,-s.y-.12),1.,o1,.13),f2=fan(q,vec2(0.,s.y+.12),-1.,o2,.1);
  float on1=ss(.08,.13,k),on2=ss(.27,.32,k),md=max(f1.y+on1-1.,f2.y+on2-1.),m=ss(-.004,.006,md);
  float hz=F(q*2.4+vec2(k*1.5,-k*.7)),hz2=.35+1.1*ss(.25,.75,hz);vec3 x=a(uv),y=b(uv);x=mix(x,x*vec3(.2,.25,.27),e);y*=mix(1.,.62,e*fd);
  vec3 gr=vec3(.1,1.,.36);c=mix(x,y,m);float ls=(f1.x*on1+f2.x*on2)*fd;c+=gr*ls*hz2*.75+vec3(.75,1.,.85)*pow(min(ls,1.2),3.)*.35;
  c+=gr*.55*exp(-abs(md)*22.)*fd*on1*hz2+vec3(.05,.12,.09)*hz*e*fd+gr*ls*mote(q,k*2.)*.9+gn()*.04*e*fd;}`);

/* the lights die patch by patch, then the tubes come back row by row */
lit('powercut','Power Cut',2.3,G(`
 vec2 s=hs(),cs=vec2(s.x*2./max(2.,floor(s.x*2./.4+.5)),s.y*2./max(2.,floor(s.y*2./.4+.5))),g=(q+s)/cs,id=floor(g);vec3 x=a(uv),y=b(uv);
 float br=0.,ws=0.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 z=id+vec2(i,j);float t0=.03+.29*h2(z+4.),e=(k-t0)/.075,v=e<0.?1.:e>1.?0.:e<.3?1.-e*2.2:e<.5?.34+(e-.3)*1.2:.58*(1.-(e-.5)*2.);vec2 d=g-z-.5;float w=exp(-dot(d,d)*4.5);br+=v*w;ws+=w;}
 br/=ws;vec3 nt=x*vec3(.05,.075,.15)+vec3(.004,.007,.018);c=mix(nt,x*mix(vec3(1.,.78,.5),vec3(1.),br),br);
 float n=max(3.,floor(s.y*2./.36+.5)),rh=s.y*2./n,rf=(q.y+s.y)/rh,fd=1.-eio(rg(.79,.93,k)),lt=0.;vec3 tube=vec3(0);
 for(int i=0;i<9;i++){float fi=float(i);if(fi>=n)break;float t0=.42+.36*fi/(n-1.),e=(k-t0)/.07,v=e<0.?0.:e<.22?.5*e/.22:e<.5?mix(.5,.16,(e-.22)/.28):sat(mix(.16,1.,(e-.5)/.35));
  float d=rf-fi-.5,w=1.-ss(0.,1.,abs(d));if(i==0&&d<0.)w=1.;if(fi>n-1.5&&d>0.)w=1.;lt+=v*w;
  float dd=length(vec2(max(abs(q.x)-s.x*.56,0.),d*rh));tube+=v*(vec3(.93,1.,.98)*ss(.011,.007,dd)*1.1+vec3(.7,.95,1.)*(exp(-dd*32.)*.38+exp(-dd*9.)*.13));}
 lt=sat(lt);vec3 fl=mix(vec3(1.),vec3(.88,1.04,1.02),fd);c=mix(c,y*fl*(.55+.45*lt),ss(.02,.7,lt));c+=tube*fd*ss(.38,.44,k);c+=gn()*.05*(1.-max(br,lt));`));

/* a church window: lead lines, jewel colours, a sunbeam that crosses it */
lit('stainedglass','Stained Glass',2.2,G(`
 float g=eio(rg(.02,.27,k)),gb=eio(rg(.72,.98,k)),n=5.2;vec3 v=vor(q*n+3.7);vec2 ct=(v.yz+h22(v.yz)-3.7)/n;float id=h2(v.yz*1.7);
 vec2 di=normalize(vec2(1.,.55));float W=dot(hs(),di),X=mix(-W-.35,W+.35,eio(rg(.24,.8,k))),on=ss(-.03,.1,X-dot(ct,di)),da=dot(q,di)-X;
 vec3 fa=mix(textureLod(A,pu(ct),3.5).rgb,textureLod(A,uv,3.).rgb,.35),fb=mix(textureLod(B,pu(ct),3.5).rgb,textureLod(B,uv,3.).rgb,.35);
 float rp=F(rot(id*3.)*q*vec2(7.,22.)+id*40.),bv=ss(0.,.12,v.x);vec2 su=q+vec2(.1,.35);float sun=.78+.5*exp(-dot(su,su)*1.8);vec3 jw=.86+.26*pal(id+.1);
 fa=rich(fa*1.15+.03,2.3)*jw*(.72+.55*rp)*sun*(.7+.3*bv);fb=rich(fb*1.02+.02,1.75)*mix(jw,vec3(1.),.4)*(.78+.45*rp)*sun*(.7+.3*bv);
 vec3 x=mix(a(uv),fa,g),y=mix(fb,b(uv),gb);float beam=exp(-da*da*26.)*ss(.2,.3,k)*(1.-gb);c=mix(x,y,on);c*=1.+beam*.42;c+=vec3(1.,.86,.55)*beam*(.13+.2*rp*bv);
 float lw=.075*g*(1.-gb),le=ss(lw+.012,lw-.006,v.x)*ss(0.,.012,lw),ro=sqrt(sat(1.-pow(v.x/(lw+1e-4),2.)));
 vec3 lead=vec3(.05,.052,.06)+vec3(.2,.21,.24)*pow(ro,3.)*(.6+.6*N(q*60.))+vec3(1.,.85,.55)*beam*.3*ro;c=mix(c,lead,le);
 c+=vec3(1.,.85,.55)*exp(-abs(da)*5.)*.2*mote(q,k)*(1.-gb)*g;`));

// ================= SPEED & IMPACT =================
const Z=`/* past the edge the picture carries on mirrored, so a fast move never shows a hole */
vec2 mr(vec2 p){return 1.-abs(mod(p,2.)-1.);}
/* starts slowly, flies through the middle */
float whp(float x){x=sat(x);return x<.5?8.*x*x*x*x:1.-8.*pow(1.-x,4.);}
/* a hit: straight up, then dies away */
float hit(float t,float d){return t<0.?0.:(1.-exp(-t*90.))*exp(-t*d);}
`,spd=(id,name,dur,src)=>lit(id,name,dur,Z+src);

/* red, green and blue each leave and arrive on their own time */
spd('colorlag','Color Lag',1.3,`float lagp(float t,float i){float x=rg(.04+.1*i,.6+.1*i,t);return whp(x)+.035*hit(t-(.52+.1*i),13.)*sin((t-.52-.1*i)*48.)*step(.52+.1*i,t);}
 void go(vec2 q,inout vec3 c){float w=1.-ss(.9,.99,k);for(int j=0;j<3;j++){float i=float(j),p=lagp(k,i),v=clamp((lagp(k+.012,i)-lagp(k-.012,i))*1.1,-.5,.5),s=0.,n=h2(uv*R)-.5;
  for(int f=0;f<7;f++){float x=uv.x+p+v*((float(f)+n)/6.-.5)*.8;vec2 u=vec2(x,uv.y+.012*(i-1.)*sin(p*PI));s+=(x<1.?textureLod(A,u,0.):textureLod(B,mr(vec2(x-1.,u.y)),0.))[j];}
  c[j]=s/7.;}
 float sh=hit(k-.76,16.)*.012*sin(k*150.);vec3 z=b(mr(uv+vec2(sh,sh*.4)));c=mix(c,z,ss(.84,.93,k));
 c*=1.+.12*sin(rg(.1,.8,k)*PI)*L(c);}`);

/* a slow shutter after a soft flash: only the lights keep moving */
spd('shutterdrag','Shutter Drag',2.,G(`
 float e=ss(.04,.16,k),fl=hit(k-.05,15.),len=eo(rg(.08,.62,k))*.62+rg(.6,1.,k)*.16,fd=1.-eio(rg(.6,.96,k)),m=eio(rg(.32,.6,k));
 vec3 tr=vec3(0);float W=0.;for(int i=0;i<18;i++){float f=(float(i)+h2(uv*R+3.)*.9)/18.,s=f*len;vec2 o=vec2(s,.045*sin(s*15.+1.)*ss(0.,.2,s)+.022*sin(s*37.+k*3.));vec2 u=mr(pu(q-o));vec3 v=textureLod(A,u,3.2).rgb;float g=ss(.5,.95,L(v)+.8*(L(v)-L(textureLod(A,u,6.).rgb)))*mix(.95,.3,f);tr=max(tr,rich(v,1.7)*g);W+=g;}
 vec3 soft=vec3(0);for(int i=0;i<6;i++){float s=(float(i)+.5)/6.*len;vec3 v=textureLod(A,mr(pu(q-vec2(s,.045*sin(s*15.+1.)*ss(0.,.2,s)))),4.).rgb;soft+=v*v/6.;}
 vec3 x=a(uv)*mix(1.,.45,e),gh=textureLod(A,mr(pu(q-vec2(len*.05,0.))),1.).rgb;x=mix(x,gh*.5,.3*e);
 c=mix(x,b(uv)*mix(.66,1.,1.-fd),m);c=scr(c,(tr*1.25+soft*.1)*e*fd*vec3(1.08,1.,.94));
 c+=vec3(1.,.97,.93)*fl*(.75-.35*length(q));c*=1.-.3*e*fd*ss(.35,1.1,length(q));c+=gn()*.025*e*fd;`));

/* every row is exposed a little later than the one above it */
spd('slitscan','Slit Scan',1.8,G(`
 float y=uv.y+.07*sin(uv.x*PI)-.035,t0=.03+.47*y,t=rg(t0,t0+.44,k),up=ei(rg(0.,.5,t)),dn=t<.5?1.:1.-spr(rg(.5,1.,t)),e=t<.5?up:dn;
 float tw=sin(uv.y*5.+1.2)*.16*e,br=1.+.55*max(e,0.);vec2 u=vec2((uv.x-.5-tw)/br+.5,uv.y);
 u.y=t<.5?uv.y-.34*e*(.35+uv.y*.65):uv.y+.3*e*(1.-uv.y*.5);float bw=abs(e)*.05;vec3 v=vec3(0);
 for(int i=0;i<7;i++){vec2 o=vec2(0.,bw*(float(i)/6.-.5));v+=mix(a(mr(u+o)),b(mr(u+o)),step(.5,t));}v/=7.;
 float ed=t-.5,on=ss(0.,.06,t)*ss(1.,.9,t),sl=cos((uv.x-.5-tw)*3.);
 v*=1.-.34*abs(e)*on*(1.-sl*.7);v+=vec3(1.,.985,.97)*on*(exp(-ed*ed*900.)*.5+exp(-ed*ed*60.)*.2)*(.45+.55*sl);
 v+=vec3(1.)*on*.16*exp(-pow((uv.x-.3-tw)*9.,2.))*max(e,0.);c=v;`));

/* rolling shutter: every row is read at another moment of the shake */
spd('jellycam','Jelly Cam',1.6,G(`
 float t=k-.05,am=t<0.?0.:(1.-exp(-t*34.))*mix(1.,.0,ss(.3,.96,k))*exp(-max(k-.42,0.)*2.6),row=k*7.-uv.y*1.55;
 float w1=sin(row*6.2832),w2=sin(row*17.1+1.),amp=am*(.085+.05*ss(.1,.4,k));
 float dx=amp*(w1+.28*w2),dy=amp*.32*sin(row*6.2832+1.3);
 float m=ss(-.12,.12,(k-.4)*5.+.62*w1*ss(.1,.2,am));vec3 v=vec3(0);float bw=amp*.42*abs(cos(row*6.2832))+hit(t,16.)*.03;
 for(int i=0;i<8;i++){float f=(float(i)+h2(uv*R)-.5)/7.-.5;vec2 u=mr(pu(q*(1.-.05*am)+vec2(dx+f*bw,dy+f*bw*.4)));v+=mix(a(u),b(u),m);}v/=8.;
 float ca=amp*.09*w1;vec2 u=mr(pu(q*(1.-.05*am)+vec2(dx+ca,dy)));v.r=mix(v.r,mix(a(u),b(u),m).r,.6);
 c=v*(1.-.2*amp*8.*abs(cos(row*6.2832))*.5);c+=hit(t,20.)*.28+gn()*.05*am;`));

/* the picture becomes the ground: tip forward, fly over it, level out */
spd('dronedive','Drone Dive',2.1,G(`
 vec2 s=hs();float p1=eio(rg(.0,.3,k)),p2=eio(rg(.62,.97,k)),th=1.08*p1*(1.-p2),T=s.y*7.,go1=rg(.06,.95,k),tv=T*mix(eio(go1),whp(go1),.35);
 float ro=.09*sin(go1*PI*2.)*p1*(1.-p2);vec2 p=rot(ro)*q;p.x*=1.;float dn=p.y*sin(th)+cos(th),ht=1.-.4*sin(rg(.05,.8,k)*PI)+.035*sin(rg(.8,1.,k)*PI);
 float far=max(dn,.04),t=ht/far;vec2 g=vec2(p.x*t,(p.y*cos(th)-sin(th))*t+sin(th)*ht*mix(1.,1.,p1));g.y-=tv;
 float v=sin(go1*PI);v*=v;vec3 x=vec3(0);float j=h2(uv*R)-.5,ln=v*(.06+.32*dot(q,q))*min(t,2.5),lod=max(0.,log2(t*1.2))+v*.6,bd=-T*.5+(N(g*3.)-.5)*.5;
 for(int i=0;i<9;i++){vec2 u=g;float f=(float(i)+j)/8.-.5;u.y+=f*ln*1.3;u.x*=1.+f*ln*.12;float m=ss(.12,-.12,u.y-bd);
  /* only the picture itself is sharp: the land around it is a soft echo of it */
  vec2 ub=vec2(u.x,u.y+T);float oa=length(max(abs(u)-s,0.)),ob=length(max(abs(ub)-s,0.));
  vec3 z=vec3(0);if(m<.999)z+=textureLod(A,mr(pu(u)),lod+4.5*ss(0.,.35,oa)).rgb*(1.-m);if(m>.001)z+=textureLod(B,mr(pu(ub)),lod+4.5*ss(0.,.35,ob)).rgb*m;x+=z;}x/=9.;
 vec3 sky=mix(textureLod(A,vec2(.5,.2),7.).rgb,textureLod(B,vec2(.5,.2),7.).rgb,ss(.3,.7,k))*.45+vec3(.5,.56,.63);
 float hz=ss(.42,.04,dn)*sat(th*1.6);c=mix(x,sky,hz);c=mix(c,c*c*(3.-2.*c),.25*v);c*=1.-.35*v*ss(.4,1.15,length(q));
 float ds=ss(.86,1.,N(vec2(atan(q.y+.5,q.x)*26.,length(q-vec2(0.,-.5))*2.2-k*26.)));c+=ds*v*.22*ss(.35,.9,length(q));`));

/* three pushes of a speaker cone, the last one breaks through */
spd('bassthump','Bass Thump',1.7,G(`
 float D=length(hs()),r=length(q),h1_=hit(k-.07,11.)*.55,h2_=hit(k-.26,11.)*.8,h3=hit(k-.46,8.),pu1=h1_+h2_+h3;vec2 dir=q/(r+1e-4);
 float cone=exp(-r*r*2.2),zm=pu1*(.15+.36*cone),bR=(D+.35)*eio(rg(.44,.82,k)),eR=(D+.3)*eo(rg(.64,1.,k)),eA=(1.-rg(.66,.97,k))*step(.64,k);
 float w3=r-bR,rg3=exp(-w3*w3*160.)*step(.46,k)*(1.-rg(.7,.84,k)),w4=r-eR,rg4=exp(-w4*w4*90.)*eA;
 float bend=rg3*.13+rg4*.045,m=ss(.02,-.02,w3+.03*(AN(atan(q.y,q.x),3.,k*2.)-.5)*step(.46,k))*step(.46,k);vec3 v=vec3(0);float j=h2(uv*R);
 float bl1=pu1*.2*ss(.1,.9,r)+rg3*.05,ca=pu1*.025*r+bend*.3;
 for(int ch=0;ch<3;ch++){float f0=(float(ch)-1.)*ca;for(int i=0;i<6;i++){float f=(float(i)+j)/6.;vec2 u=mr(pu(q*(1.-zm+f0)-dir*bend-q*bl1*f));if(m<1.)v[ch]+=textureLod(A,u,0.)[ch]*(1.-m);if(m>0.)v[ch]+=textureLod(B,u,0.)[ch]*m;}v[ch]/=6.;}
 v*=1.-sat(pu1)*.75*ss(.35*D,D*1.05,r);v+=vec3(1.,.97,.95)*(rg3*.42+rg4*.07)+vec3(.9,.95,1.)*m*exp(-max(k-.46,0.)*22.)*.35;c=v;`));

/* down a square shaft with the old clip on its walls */
spd('tunnelrush','Tunnel Rush',2.,G(`
 vec2 s=hs();float e=eio(rg(.0,.3,k)),S=mix(.0,.1,ss(.05,.34,k))+pow(rg(.3,.95,k),3.6)*1.05,ro=.32*sin(rg(.05,.95,k)*PI)*(1.-ss(.5,.93,k));
 vec2 p=rot(ro)*q/s*(1.-.1*sin(k*PI)*0.);vec2 ap=abs(p);float m=max(ap.x,ap.y),d=1./max(m,.03);bool sd=ap.x>ap.y;float ac=(sd?p.y:p.x)/max(m,1e-3),trv=pow(rg(.08,1.,k),1.7)*13.,v=sin(rg(.06,.98,k)*PI);
 vec3 w=vec3(0);float j=h2(uv*R);for(int i=0;i<8;i++){float dd=d*(1.+((float(i)+j)/8.-.5)*.3*v)-1.+trv;vec2 u=sd?vec2(p.x>0.?1.-dd*.5:dd*.5,ac*.5+.5):vec2(ac*.5+.5,p.y>0.?1.-dd*.5:dd*.5);w+=textureLod(A,mr(mix(p*.5+.5,u,e)),log2(max(d*.7,1.))*e).rgb;}w/=8.;
 float z=d+trv,st=N(vec2(ac*15.+(sd?40.:0.)+(p.x+p.y>0.?90.:0.),z*.55)),rib=ss(.0,.16,abs(fract(z*.7)-.5)-.1);
 vec3 gB=textureLod(B,vec2(.5),6.).rgb*.7+.4;w*=mix(1.,(.5+.6*rib)*(.75+.5*st),e);w*=mix(1.,ss(0.,.035,1.-abs(ac))*.45+.55,e);w+=gB*pow(st,9.)*1.3*e*v;w*=mix(1.,1./(1.+.13*d*d),e*(1.-S));
 w+=gB*exp(-(m-S)*7.)*e*.8*ss(.04,.2,k);vec2 bu=p/max(S,.001)*.5+.5;float in1=ss(S,S-.012*max(1.-S,0.)-.001,m);vec3 y=b(bu)*(1.+.7*(1.-ss(.3,.92,k)));
 c=mix(w,mix(y,b(uv),ss(.9,.99,k)),in1);`));

/* a strobe photo: one picture, seven moments */
spd('motionstudy','Motion Study',2.1,G(`
 vec2 s=hs();float sp=eio(rg(.03,.34,k))*(1.-eio(rg(.68,.97,k))),dr=(k-.5)*.35*sp;vec3 su=vec3(0);float z=mix(1.,.74,sp);
 for(int i=0;i<7;i++){float f=float(i)-3.,sg=eio(rg(.03+.018*float(i),.3+.018*float(i),k))*(1.-eio(rg(.66+.016*float(i),.93+.01*float(i),k)));
  vec2 u=q;u.x-=(f*.25+dr*.3)*s.x*2.*sg*.8;u.y-=.02*sin(f*1.7)*sg;u/=mix(1.,.74,sg);vec2 e=s-abs(u);float on=mix(1.,ss(0.,.16,e.x)*ss(0.,.16,e.y),ss(0.,.12,sg));
  float t0=.4+.034*float(i),m=ss(t0,t0+.02,k),pop=exp(-pow((k-t0-.015)*46.,2.));vec2 p=clamp(pu(u),0.,1.);vec3 v=mix(a(p),b(p),m);
  v=mix(v,pow(max(v-.03,0.),vec3(1.35))*1.25,sp);su+=v*on*mix(1./7.,.34+.02*float(i),sp*sp*sp)*(1.+pop*.9);}
 c=mix(su,1.-exp(-su*1.35),sp);c+=vec3(.012,.014,.022)*sp+gn()*.05*sp;`));

/* vapour gathers on the nose of a shock wave, then it goes */
spd('sonicboom','Sonic Boom',1.7,G(`
 vec2 s=hs();float bu=eo(rg(.02,.36,k)),sn=mix(whp(rg(.36,.74,k)),ei(rg(.34,.74,k)),.5),X=-s.x-.02+.75*s.x*bu+sn*(s.x*1.7+s.y*.95+.6),ay=abs(q.y+.02*sin(k*40.)*bu);
 float cv1=sqrt(ay*ay+.006),f=q.x-X+cv1*.92,ca=exp(-max(f,0.)*mix(8.,4.,bu))*step(0.,f)*bu,tu=F(vec2(q.x*2.2-sn*7.-k*3.,q.y*15.)),fw=1.-ss(.7,.97,k);
 vec2 nn=normalize(vec2(1.,sign(q.y)*.92*ay/cv1));vec3 x;float rf=ca*(.07+.05*bu)+.035*exp(-f*f*900.)*bu;for(int i=0;i<3;i++)x[i]=textureLod(A,mr(pu(q-nn*rf*(1.+(float(i)-1.)*.34))),0.)[i];
 x*=1.+.25*exp(-pow((f-.09)*22.,2.))*bu-.18*exp(-pow((f-.19)*16.,2.))*bu;
 float bh=max(-f,0.);vec2 du=vec2(-.09*exp(-bh*3.)*(tu-.3),(tu-.5)*.05*exp(-bh*2.))*fw;vec3 y=mb(B,mr(uv+du),vec2(.12*exp(-bh*2.5)*fw,0.));
 c=mix(y,x,ss(-.012,.012,f));
 float pl=F(q*vec2(5.,8.)+vec2(-k*9.-sn*8.,0.)),sk=exp(-abs(f+.05)*mix(9.,13.,sn))*(.5+.9*pl),bk=exp(-bh*mix(1.1,2.2,sn))*step(f,.0)*ss(.32,.85,tu*.72+pl*.4);
 float body=mix(step(f,0.)*ss(-.9,.2,-bh)*(.82+.25*pl),bk*.95,ss(0.,.35,sn));
 float va=sat((sk*.95+body)*bu*fw);c=mix(c,vec3(.93,.955,.985)*(.8+.28*pl),va*.94);
 float li=exp(-f*f*5000.)*bu;c+=vec3(1.)*li*.6*fw;c+=vec3(.95,.97,1.)*tu*tu*.55*exp(-bh*1.3)*step(f,0.)*ss(0.,.3,sn)*fw*.6;`));

/* everything slams to one side, then springs back */
spd('hardbrake','Hard Brake',1.5,`float lE(float t){float g=rg(.03,.36,t);g=g*g*g*.87;float u=rg(.44,1.,t);return t<.44?g+.012*hit(t-.36,18.)*sin((t-.36)*120.):mix(.87,1.,1.-exp(-3.6*u)*cos(12.*u)*(1.-u)*1.)+.0;}
 void go(vec2 q,inout vec3 c){float l=lE(k),v=(lE(k+.012)-lE(k-.012))/.024,cm=sat(l/.87)*step(k,.6),bw=clamp(abs(v)*.05,0.,.16),j=h2(uv*R)-.5;
 float jl=hit(k-.36,11.),ju=jl*.02*sin(k*170.);vec3 x=vec3(0);float w=max(1.-l,.02);
 for(int i=0;i<9;i++){float f=(float(i)+j)/8.-.5,X=uv.x+f*bw;vec2 u;vec3 z;if(uv.x>l){float t=sat((X-l)/w);t+=.045*cm*sin(t*31.+sin(uv.y*7.)*1.2)*(1.-abs(2.*t-1.)*.4);u=vec2(t+f*cm*.12,uv.y+ju);z=a(mr(u));}
  else{float st=l<1.?1.-(l-X)*mix(1.,.8,ss(.87,0.,l)):X/l;u=vec2(st,uv.y+ju);z=b(mr(u));}x+=z;}x/=9.;
 if(uv.x>l){float t=(uv.x-l)/w,fo=cos(t*31.+sin(uv.y*7.)*1.2);x*=1.-cm*(.28-.3*fo);x+=cm*.09*pow(max(fo,0.),4.);}
 float ed=(uv.x-l)*R.x/min(R.x,R.y),on=ss(.0,.1,l)*ss(1.,.93,l);x*=1.-.5*on*exp(-max(ed,0.)*24.)*step(0.,ed)-.25*on*exp(-max(-ed,0.)*10.)*step(ed,0.);
 x+=vec3(1.,.96,.92)*jl*.2*uv.x;c=x;}`);
})();

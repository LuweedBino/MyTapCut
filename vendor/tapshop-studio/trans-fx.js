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

// ================= SCREENS & SIGNALS =================
const Y=`/* a rounded box around 0: below 0 is inside */
float bx(vec2 p,vec2 z,float r){vec2 d=abs(p)-z+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
/* a picture at a place given like q, mirrored past its edge */
vec3 at_(sampler2D s,vec2 p,float l){return textureLod(s,mr(pu(p)),l).rgb;}
/* mip level at which one texel is about z of the short side */
float lv(float z){return max(0.,log2(max(z*min(R.x,R.y),1.)));}
`,sig=(id,name,dur,src)=>spd(id,name,dur,Y+src);

/* the old clip's squares keep sliding along their last movement, and the new shapes push through in the old colours */
sig('datamosh','Datamosh Melt',2.1,`const float S=.0625;
 vec2 flow(vec2 i){vec2 n=vec2(N(i*.17+3.),N(i*.17+41.))-.5;return n*1.5+vec2(.25*sin(i.y*.45+1.),.55)+(h22(i)-.5)*.25;}
 void go(vec2 q,inout vec3 c){vec2 id=floor(q/S);float go0=.02+.2*N(id*.3+9.)+.06*h2(id),m=eio(rg(go0,.78,k));
  vec2 p=q;for(int i=0;i<6;i++){vec2 j=floor(p/S);p-=flow(j)*m*.075;}
  float big=step(.72,h2(id+7.))*ss(.1,.4,k);vec2 half_=floor(p/(S*.25))*S*.25+S*.125;vec3 x=at_(A,mix(p,half_,big*.85),big*lv(S*.2));
  float near=ss(.2,.5,k);vec2 qb=q-flow(id)*.05*(1.-ss(.3,.75,k));vec3 y=at_(B,qb,0.),yl=at_(B,qb,lv(.16));float dl=L(y)-L(yl);
  vec3 z=x+dl*1.35*near;z+=(y-yl)*.25*near;z=mix(z,rich(z,1.25),m*.7);
  vec2 f=fract(q/S);float ed=max(ss(.06,0.,f.x),ss(.06,0.,f.y));z+=ed*.05*m*(h2(id+3.)-.3);
  float cl=.5+.4*(N(id*.22+20.)*.75+h2(id+31.)*.25),dn=step(cl,k);float jst=exp(-max(k-cl,0.)*26.)*dn;
  vec3 w=mix(y=b(uv),floor(y*7.+.5)/7.+(x-y)*.35,jst*.8);c=mix(z,w,dn);}`);

/* each column is put in order from light to dark. Sixteen looks per dot, ranked, and blended between ranks so it stays silky */
sig('pixelsort','Pixel Sort',2.,G(`
 float cw=1./240.,cx=floor(q.x/cw),g=floor(cx/5.),hc=h1(cx*1.7+3.),e=eio(rg(.02,.45,k))*(1.-eio(rg(.56,.97,k)));
 float ln=e*(.42+.42*N(vec2(cx*.06,2.)))*(.75+.5*hc)+.002,of=h1(g+9.)*.6+hc*.12,s=(uv.y-of)/ln,f=fract(s),y0=(floor(s))*ln+of;
 float sw=.44+.12*(N(vec2(cx*.09,8.))*.7+hc*.3);bool nw=k>sw;vec3 v[14];float l[14];
 for(int i=0;i<14;i++){vec2 u=vec2((cx+.5)*cw*min(R.x,R.y)/R.x+.5,y0+(float(i)+.5)/14.*ln);u=mr(u);float o=lv(ln/14.*R.y/min(R.x,R.y))*.6;v[i]=nw?textureLod(B,u,o).rgb:textureLod(A,u,o).rgb;l[i]=L(v[i])+float(i)*1e-4;}
 vec3 sm=vec3(0);float w=0.;for(int i=0;i<14;i++){float r=0.;for(int j=0;j<14;j++)r+=step(l[i],l[j]);r=(r-.5)/14.-f;float x=exp(-r*r*330.);sm+=v[i]*x;w+=x;}sm/=w;
 vec3 o=nw?b(uv):a(uv);float th=mix(.95,-.3,ss(0.,.75,e)),on=ss(th,th+.22,max(L(o),L(sm)));
 sm=rich((sm-.5)*1.08+.52,1.25);sm*=1.+.1*(hc-.5)*e;sm+=ss(.05,0.,f)*.22*e*L(sm);
 c=mix(o,sm,on*ss(0.,.1,e));`));

/* down into the glass until every dot is three glowing bars */
sig('pixeldive','Pixel Dive',2.2,G(`
 float e=eio(rg(.02,.44,k))*(1.-eio(rg(.56,.98,k))),Z=exp(e*3.5),pz=1./130.,v=abs(sin(rg(.02,.44,k)*PI))*step(k,.5)+abs(sin(rg(.56,.98,k)*PI))*step(.5,k);
 vec2 ce=vec2(.07,-.06)+vec2(.05,.028)*(k-.5)*2.,u=q/Z+ce*(1.-1./Z);u=rot(.12*e*(k-.5)*2.)*(u-ce)+ce;
 float wh=pz*Z*min(R.x,R.y),gr=ss(3.5,13.,wh);bool nw=k>.5;vec3 pic=vec3(0);float j=h2(uv*R);
 for(int i=0;i<7;i++){vec2 p=ce+(u-ce)*(1.-.16*v*(float(i)+j)/7.);pic+=nw?at_(B,p,0.):at_(A,p,0.);}pic/=7.;
 vec3 px=vec3(0);if(gr>0.){vec2 g=u/pz,id=floor(g),f=g-id;float sb=floor(f.x*3.),up=f.y<.5?-1.:1.;
  for(int y=0;y<2;y++)for(int i=-2;i<=2;i++){float n=sb+float(i),cx=floor(n/3.);vec2 cl=id+vec2(cx,float(y)*up);int ch=int(n-cx*3.+.5);
   float sw=.42+.16*N(cl*.35+5.)+.02*h2(cl);vec2 p=(cl+.5)*pz;vec3 t=k>sw?at_(B,p,lv(pz)):at_(A,p,lv(pz));t=pow(t,vec3(1.25));
   vec2 d=vec2(f.x*3.-(n+.5),(f.y-(float(y)*up+.5))*3.);float q0=bx(d,vec2(.37,1.3),.2),w=1.5/wh*3.;
   float body=ss(w,-w,q0)*(.82+.18*cos(d.x*4.))*(1.-.1*ss(.2,1.3,abs(d.y))),halo=exp(-max(q0,0.)*2.6)*.42;
   vec3 hue=ch==0?vec3(1.,.1,.05):ch==1?vec3(.1,1.,.18):vec3(.1,.2,1.);px+=hue*t[ch]*(body*1.5+halo);px+=t[ch]*body*.12;}
  px+=vec3(.012,.012,.018);}
 c=mix(pic,px,gr);c+=pic*.35*gr*(1.-ss(13.,40.,wh));c*=1.-.35*e*ss(.35,1.1,length(q));`));

/* the coil fires: a thump, rings of false colour, and stains that swim off the corners */
sig('degauss','Screen Degauss',2.,G(`
 float t=max(k-.05,0.),on=ss(0.,.012,t),D=length(hs()),r=length(q)/D,dc=exp(-t*3.6)*on*ss(1.,.8,k),th=hit(t,16.);
 float osc=cos(t*62.),wv=sin(r*17.-t*70.);vec2 dir=q/(length(q)+1e-4);vec2 tw=vec2(-dir.y,dir.x);
 vec2 dp=dir*(wv*.028*r+.035*osc*r*r)*dc+tw*.05*osc*dc*r*r+vec2(0.,.03)*th*sin(k*260.);vec2 z=q*(1.-.07*th);
 float turn=t*8.5,sw=floor(turn)+eio(rg(.0,.45,fract(turn))),mm=sat(sw/6.);float m=k<.05?0.:ss(0.,1.,sat(mm*1.55-.28*(.5+.5*wv)-.27*r));if(k>.8)m=mix(m,1.,ss(.8,.9,k));
 vec3 v;for(int i=0;i<3;i++){float s=1.+(float(i)-1.)*.55;vec2 o=z+dp*s+dir*(float(i)-1.)*.02*dc*r;v[i]=mix(at_(A,o,0.)[i],at_(B,o,0.)[i],m);}
 float an=dc*2.7*(.35+r)*sin(r*7.-t*24.);vec3 ax=vec3(.57735);v=v*cos(an)+cross(ax,v)*sin(an)+ax*dot(ax,v)*(1.-cos(an));
 float st=ss(0.,.05,t)*(1.-eio(rg(.42,.93,k)));vec2 f=vec2(F(q*1.7+vec2(t*2.2,-t)),F(q*1.7+vec2(4.-t,t*2.5)));float rim=ss(1.35-.75*st,1.5-.45*st,r+f.x*.62);
 vec3 stn=mix(vec3(.75,.1,1.),vec3(.1,1.,.42),ss(.42,.58,f.y+.12*clamp(q.x*q.y*9.,-1.,1.)));stn=mix(stn,vec3(.1,.5,1.),ss(.55,.75,f.x)*.6);
 float lum=L(v);v=mix(v,stn*(lum*1.25+.1),rim*st*.8);v+=vec3(.6,.7,1.)*th*.3;v*=1.-.13*dc*(.5+.5*sin(uv.y*min(R.y,900.)*PI*.5));c=v;`));

/* grey specks on matte paper, one blink to the opposite, and a ghost of the last page */
sig('eink','E-Reader Refresh',2.3,`float gray(sampler2D s,vec2 p){float x=L(textureLod(s,mr(p),0.).rgb),y=L(textureLod(s,mr(p),2.5).rgb);return sat((x+(x-y)*.8-.5)*1.12+.54);}
 float spk_(float g,vec2 p){float n=h2(p)*.6+h2(p*1.7+9.)*.4,l=g*5.;return (floor(l)+step(n*.86+.07,fract(l)))/5.;}
 void go(vec2 q,inout vec3 c){float cz=1./min(520.,min(R.x,R.y)*.75);vec2 cl=floor(q/cz),u=pu((cl+.5)*cz);
  float n0=F(q*2.6+4.),in_=ss(-.1,.12,rg(.02,.24,k)*1.3-.1-n0*.9),out_=ss(-.1,.12,rg(.7,.97,k)*1.35-.12-(1.-n0)*.9);
  float ga=spk_(gray(A,u),cl),gb=gray(B,u),g=ga;
  float row=uv.y*.025;float t=k-row;if(t>.35)g=1.-ga;if(t>.42)g=.06+.1*h2(cl+2.);if(t>.455)g=1.-spk_(gb,cl);if(t>.52){float gh=(1.-ss(.52,.76,k));float sh=ss(.52,.66,k);
   g=spk_(sat(mix(.72+(gb-.5)*.45,gb,sh)),cl);g=mix(g,ga,.22*gh);}
  float fib=N(q*vec2(210.,90.))*.5+N(q*vec2(80.,230.)+7.)*.5;vec3 pa=vec3(.885,.875,.835)+(fib-.5)*.07+gn()*.03,nk=vec3(.135,.135,.145)+(fib-.5)*.05;
  vec3 e=mix(nk,pa,g);e*=1.-.16*ss(.4,1.1,length(q-vec2(-.15,-.25)));
  vec3 x=mix(a(uv),vec3(ga*.86+.05),ss(0.,.7,in_)*.75);c=mix(x,e,in_);vec3 y=b(uv);vec3 ty=mix(e,e*.35+y*.65,ss(0.,.6,out_));c=mix(c,mix(ty,y,ss(.4,1.,out_)),out_);}`);

/* a concert screen: round bulbs in cabinets, seen from the crowd */
sig('ledwall','LED Wall',2.3,G(`
 float e=eio(rg(.02,.4,k))*(1.-eio(rg(.6,.98,k))),Z=mix(1.,.68,e);vec2 H=hs(),p=q+vec2(0.,.055*e);
 float ps=1.+p.x*.34*e*(1.-2.*rg(.2,.8,k));vec2 u=p*ps/Z;u.y*=1.+.05*e*cos(u.x*2.);
 float n=floor(42.*(R.x/min(R.x,R.y))+.5),pt=2.*H.x/n;vec2 g=(u+H)/pt,id=floor(g),f=g-id-.5,pn=floor(id/8.),m8=mod(id,8.);
 vec2 cp=(id+.5)*pt-H;float w=rg(.36,.62,k)*1.5-.2,dg=(dot((pn*8.+4.)*pt-H,vec2(.55,.45))/(H.x*.55+H.y*.45)*.5+.5)+(h2(pn+3.)-.5)*.2,on=step(dg,w),fl=exp(-abs(w-dg)*16.)*step(dg,w);
 float aa=ps/Z/pt/min(R.x,R.y)*1.4,s=ss(.0,.22,e)*mix(1.,.45,ss(.28,.5,aa));float ins=step(abs(u.x),H.x)*step(abs(u.y),H.y);
 vec3 sr=on>.5?b(pu(u)):a(pu(u)),t=on>.5?at_(B,cp,lv(pt)):at_(A,cp,lv(pt));t+=fl*vec3(.55,.75,1.)*.8;
 float r=length(f),bu=ss(.4+aa,.4-aa,r),dm=.72+.5*exp(-r*r*14.);vec3 led=pow(t,vec3(1.15))*1.55*(bu*dm+.2*exp(-r*r*6.))+t*pow(bu,3.)*exp(-r*r*40.)*.3;
 vec3 hx=on>.5?at_(B,u,lv(.09)):at_(A,u,lv(.09));led+=hx*hx*.32;vec2 sm=min(m8+fract(g),8.-(m8+fract(g)));float se=ss(.0,.22,min(sm.x,sm.y));led*=mix(.35,1.,se);
 vec3 y=mix(sr,led,s);vec2 ou=max(abs(u)-H,0.);float od=length(ou);vec3 gl=mix(at_(A,clamp(u,-H,H),lv(.3)),at_(B,clamp(u,-H,H),lv(.3)),ss(-.1,.1,w-.5));
 float hz=.55+.7*F(q*2.2+vec2(k*1.5,0.));vec3 rm=vec3(.012,.012,.02)+gl*(exp(-od*6.)*.55+exp(-od*1.8)*.14)*hz;
 /* the shine on the stage floor */
 float fd=u.y-H.y-.03;if(fd>0.){vec2 fu=vec2(u.x+.02*sin(fd*90.)*fd*4.,H.y-fd*1.6);vec3 rf=mix(at_(A,fu,lv(.05)),at_(B,fu,lv(.05)),ss(-.1,.1,w-.5));rm+=rf*.5*exp(-fd*5.)*step(abs(u.x),H.x);}
 c=mix(rm,y,ins);c*=1.-.2*e*ss(.5,1.2,length(q));`));

/* two sets of fine lines slide over each other, the way a camera sees a monitor */
sig('moire','Screen Ripple Lines',1.9,G(`
 float up=ei(rg(.02,.5,k))*.6+rg(.02,.5,k)*.4,dn=ei(1.-rg(.5,.98,k))*.6+(1.-rg(.5,.98,k))*.4,e=k<.5?up:dn,sg=k<.5?1.:-1.;
 vec2 p=q-vec2(.16*sg,-.12);float fq=mix(1.2,34.,e*e),cu=mix(1.5,26.,e*e);vec2 r1=rot(sg*(.4+1.5*e))*p,r2=rot(sg*(-.25-.9*e))*(p+.04);
 float f1=r1.x*fq+dot(r1,r1)*cu,f2=r2.y*fq*.93+dot(r2,r2)*cu*1.08+.3*sin(r2.x*3.);vec3 bd;for(int i=0;i<3;i++){float o=float(i)*.27*(1.-.35*e);float x=cos((f1+o)*6.2832),y=cos((f2+o*1.3)*6.2832);bd[i]=.5+.5*mix(cos((f1-f2+o)*6.2832),x*y,ss(.25,.8,e));}
 vec2 wb=vec2(cos(f1*6.2832),sin(f2*6.2832))*.012*e;vec3 v=k<.5?a(mr(uv+wb)):b(mr(uv+wb));float s=ss(0.,.3,e),hd=ss(.62,.97,e);
 vec3 x=v*mix(vec3(1.),.42+1.15*bd,s*.85);x+=(bd-.5)*.16*s*(1.-hd);float lm=L(k<.5?textureLod(A,uv,5.).rgb:textureLod(B,uv,5.).rgb);
 vec3 fine=(.16+.95*bd)*mix(vec3(.75,.72,.8),pal(f1*.06-f2*.05+.1),.45)*(.65+.5*lm);c=mix(x,fine,hd);c*=1.-.1*s*(.5+.5*sin(uv.y*min(R.y,1000.)*PI*.5))*(1.-hd);`));

/* seen by a heat camera: a small, slightly noisy sensor and a fixed colour scale */
sig('thermal','Heat Camera',2.1,`vec3 lut(float x){x=sat(x)*6.;vec3 c0=vec3(.01,.01,.09),c1=vec3(.09,.03,.42),c2=vec3(.46,.03,.56),c3=vec3(.86,.16,.33),c4=vec3(.98,.47,.06),c5=vec3(1.,.83,.2),c6=vec3(1.,1.,.94);
  return x<1.?mix(c0,c1,x):x<2.?mix(c1,c2,x-1.):x<3.?mix(c2,c3,x-2.):x<4.?mix(c3,c4,x-3.):x<5.?mix(c4,c5,x-4.):mix(c5,c6,x-5.);}
 float ht(sampler2D s,vec2 u,float l){float x=L(textureLod(s,mr(u),l).rgb),y=L(textureLod(s,mr(u),l+2.5).rgb);return sat((mix(y,x,.72)-.08)*1.12);}
 void go(vec2 q,inout vec3 c){float md=hump_(rg(.22,.78,k));vec2 fw=F2(q*2.4+vec2(0.,k*2.5));vec2 u=uv+fw*vec2(.12,.2)*md+vec2(0.,.03*md);
  float l=lv(.006)+md*3.4,x=ht(A,u,l),y=ht(B,u,l),n=F(q*3.+11.),m=ss(-.16,.16,rg(.3,.7,k)*1.5-.25-(n*.7+.3*(1.-max(x,y))));
  float hot=mix(x,y,m)+.2*m*(1.-m)*4.*(.4+n);hot+=(h2(floor(q*240.)+floor(k*50.)*7.)-.5)*.055+(h1(floor(uv.y*240.)+floor(k*50.))-.5)*.014;
  vec3 t=lut(hot);t+=lut(hot+.05)*ss(.72,1.,hot)*.18;
  float la=L(a(uv)),lb=L(b(uv)),i0=ss(-.1,.1,rg(.01,.22,k)*1.25-.1-la),o0=ss(-.14,.14,rg(.72,.98,k)*1.35-.14-(1.-lb)*.9);
  c=mix(a(uv),t,i0);c+=vec3(1.,.5,.15)*i0*(1.-i0)*.7;c=mix(c,b(uv),o0);c+=vec3(.1,.35,.7)*o0*(1.-o0)*.6;}`.replace('hump_(rg(.22,.78,k))','sin(rg(.22,.78,k)*PI)'));

/* light from a small projector on the floor, holding up a see-through picture */
sig('hologram','Hologram',2.4,G(`
 float e=eio(rg(.02,.24,k))*(1.-eio(rg(.78,.98,k)));vec2 H=hs();float Z=mix(1.,.7,e),lift=-.1*H.y*e,sway=.10*e*sin((k-.5)*7.);
 vec2 p=q-vec2(0.,lift+.008*e*sin(k*25.));p/=Z;p.x/=1.-.12*e*abs(sway)*8.;p.x*=1.+p.y*sway*.6;
 float br=eio(rg(.3,.5,k))*(1.-eio(rg(.5,.7,k))),ns=mix(1.,30.,1.),sl=floor((p.y/H.y*.5+.5)*ns),hs_=h1(sl+3.),dr=(hs_-.5)*2.;
 float gl=step(.965,h1(floor(k*46.)+sl*.37))*e;p.x+=dr*br*H.x*1.7+gl*.05*dr;float fy=fract((p.y/H.y*.5+.5)*ns);
 float nw=step(.5+.05*dr,k),ins=step(abs(p.x),H.x)*step(abs(p.y),H.y);float cut=mix(1.,ss(.5,.38,abs(fy-.5)*(1.+.5*br)+.12*br*hs_),br);
 float ca=.008*e+.02*br;vec3 v=nw>.5?b(mr(pu(p))):a(mr(pu(p)));vec2 o=vec2(ca,0.);float l1=L(nw>.5?b(mr(pu(p+o))):a(mr(pu(p+o)))),l2=L(nw>.5?b(mr(pu(p-o))):a(mr(pu(p-o)))),ll=L(nw>.5?textureLod(B,mr(pu(p)),2.5).rgb:textureLod(A,mr(pu(p)),2.5).rgb);
 float ed=abs(L(v)-ll);vec3 holo=vec3(.10,.5,.95)*pow(L(v),1.7)*1.25+vec3(.0,.28,.5)*l1*l1*.5+vec3(.25,.12,.6)*l2*.35+vec3(.5,.95,1.)*ed*1.7;
 float ln=.72+.28*sin(p.y*min(R.y,1100.)*.95),bnd=exp(-pow(fract(p.y*.7-k*2.2)-.5,2.)*90.)*.4;holo*=ln*(1.+bnd)*(.93+.07*sin(k*190.));holo+=vec3(.03,.13,.24);
 float rd=min(H.x-abs(p.x),H.y-abs(p.y));holo+=vec3(.35,.85,1.)*exp(-max(rd,0.)*42.)*(.55+.4*N(vec2(p.y*22.,k*60.)));holo*=.72+.28*ss(0.,.12,rd);
 vec2 em=vec2(0.,H.y*.96);float yy=em.y-q.y,bw=mix(.05,H.x*Z*1.02,sat(yy/(em.y+H.y*.55))),bm=ss(bw,bw*.55,abs(q.x))*step(0.,yy)*exp(-yy*.9);
 float ray=.65+.6*N(vec2(q.x/(yy+.08)*5.,k*3.));vec3 rm=vec3(.012,.02,.045)+vec3(.02,.06,.13)*exp(-length(q-vec2(0.,H.y*.5))*1.3);rm+=vec3(.12,.5,.9)*bm*ray*.42;
 float pe=length((q-em)*vec2(1.,3.2));rm+=vec3(.4,.85,1.)*(exp(-pe*16.)*1.1+exp(-abs(pe-.13)*70.)*.7);rm+=vec3(.3,.75,1.)*step(.9975,h2(floor((q+vec2(0.,k*.35))*130.)))*bm*1.2;
 vec3 x=rm+holo*ins*cut;float solid=1.-e;c=mix(x,v,solid*solid*ins);`));

/* pressure on the glass: black liquid creeps out in fingers, then runs back */
sig('lcdbleed','Leaking Screen',2.3,G(`
 vec2 c0=vec2(.16,-.12)*min(hs()/.5,vec2(1.6)),p=q-c0;float an=atan(p.y,p.x),r=length(p),D=length(hs())+length(c0);
 float gw=k<.5?eio(rg(.03,.5,k)):1.-eio(rg(.52,.97,k)),sd=k<.5?0.:37.;
 vec2 w=p+(F2(p*3.+sd)*.2);float wa=atan(w.y,w.x),f1=AN(wa,3.2,sd+r*.7),f2=AN(wa,8.,sd+4.+r*1.6),fg=f1*.62+f2*.38;fg=ss(.15,.85,fg);fg=1.-pow(1.-fg,2.6);
 float R0=gw*(D*1.65+.1)-.02,d=r*(1.+.0*gw)-R0*(.42+.58*fg);d-=.02*(N(p*26.+sd)-.5)*ss(0.,.1,gw);
 float se=length(p-vec2(-.2,.24)*1.)-gw*.24*(.7+.6*AN(atan(p.y-.24,p.x+.2),3.,sd+9.))+.03;d=mix(d,-log(exp(-d*22.)+exp(-se*22.))/22.,step(.12,gw));
 vec2 rf=p/(r+1e-3)*exp(-max(d,0.)*26.)*.02*ss(0.,.05,gw);vec3 v=k<.5?a(mr(uv+rf)):b(mr(uv+rf));float on=ss(0.,.03,gw);
 float hal=exp(-max(d,0.)*13.)*on;v=mix(v,v*vec3(.62,.35,.95),hal*.75);
 float th=N(p*7.+sd)*1.1+wa*.32+d*7.;vec3 ir=mix(vec3(.62,.08,1.),vec3(.12,1.,.36),ss(.3,.7,.5+.5*sin(th*3.2)));ir=mix(ir,vec3(.1,.45,1.),ss(.6,1.,sin(th*1.7+2.))*.6);
 float rim=exp(-pow((d+.006)*62.,2.)),r2=exp(-pow((d-.024)*46.,2.))*.4;vec3 ink=vec3(.012,.008,.02);
 float sh=pow(max(0.,1.-abs(F(p*2.2+vec2(k,sd))-.5)*9.),2.);ink+=ir*sh*.3+ir*exp(d*16.)*.22*step(d,0.);
 float ln=0.;vec3 lc=vec3(0);for(int i=0;i<4;i++){float x=c0.x+(h1(float(i)+5.)-.5)*.55,z=exp(-abs(q.x-x)*min(R.x,R.y)*.9);lc+=z*pal(float(i)*.31+.1);}
 v=mix(v,v*.5+lc,min(L(lc),1.)*ss(.06,.2,gw)*step(abs(d),9.)*.8);
 c=mix(v,ink,ss(.003,-.003,d)*on);c+=(ir*(rim*1.0+r2)+rim*.12)*on*ss(1.,.93,gw*step(.5,1.-abs(k-.5)));`));

// ================= LIQUIDS & FOAM =================
const X=`/* what a glossy surface mirrors in a photo studio: a big soft light up left, a thin one on the right. n = its normal, y down */
vec3 stu(vec3 n){vec3 r=vec3(2.*n.z*n.xy,2.*n.z*n.z-1.);vec2 p=r.xy/(1.15+max(r.z,-.9));float b1=ss(.03,-.03,bx(p-vec2(-.24,-.34),vec2(.2,.1),.04)),b2=ss(.03,-.03,bx(p-vec2(.47,.05),vec2(.035,.3),.03)),b3=ss(.4,0.,length(p-vec2(-.1,.62)));
 return vec3(.02+.07*sat(.5-r.y*.5))+b1*vec3(1.25,1.22,1.18)+b2*vec3(.6,.75,.95)+b3*vec3(.16,.13,.18);}
/* bubbles packed together: x = distance to the nearest middle, y = to the next one, zw = the way there. id = which bubble */
vec4 bub(vec2 p,out vec2 id){vec2 n=floor(p),f=p-n,m=vec2(0);float d1=9.,d2=9.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),r=g+.5+(h22(n+g)-.5)*.8-f;float d=length(r);if(d<d1){d2=d1;d1=d;m=r;id=n+g;}else d2=min(d2,d);}return vec4(d1,d2,m);}
/* slope of soft noise */
vec2 gN(vec2 p){float x=N(p);return vec2(N(p+vec2(.08,0.))-x,N(p+vec2(0.,.08))-x)/.08;}
/* colours of a very thin film, t = how thick */
vec3 thin(float t){return .5-.5*cos(6.2832*t*vec3(1.,1.22,1.5));}
`,liq=(id,name,dur,src)=>sig(id,name,dur,X+src);

/* sunlight nets on a pool floor. The new clip opens inside the cells of the net */
liq('poolcaustics','Pool Light',2.1,G(`
 float e=eio(rg(0.,.28,k))*(1.-eio(rg(.7,.99,k))),pk=sin(rg(.12,.88,k)*PI);
 vec2 sw=vec2(N(q*1.7+vec2(k*3.,0.)),N(q*1.7+vec2(7.,k*3.)))-.5,rf=sw*.12*e+(vec2(N(q*6.+k*6.),N(q*6.+30.-k*6.))-.5)*.035*e;
 vec2 p=q*2.4+sw*1.5+(vec2(N(q*5.+k*4.),N(q*5.+50.-k*4.))-.5)*.5+vec2(k*.8,-k*.5);vec3 v=vor(p),w=vor(p*1.7+sw*2.+vec2(-k*1.3,k)+9.);
 float th=mix(.75,-.24,eio(rg(.24,.76,k)))+(h2(v.yz)-.5)*.22,m=ss(th,th+.09,v.x);
 vec3 x=mix(at_(A,q+rf,0.),at_(B,q+rf,0.),m);x*=mix(vec3(1.),vec3(.36,.82,.98),e*.85);x+=vec3(0.,.045,.08)*e;
 vec3 ca;for(int i=0;i<3;i++){float f=1.+(float(i)-1.)*.16,W=mix(.26,.12,pk)*f;ca[i]=pow(sat(1.-v.x/W),2.6)+.5*pow(sat(1.-w.x/(W*1.15)),2.6);}
 float br=.55+.9*N(q*1.5+vec2(3.,-k*3.));c=x+ca*(x*1.5+vec3(.2,.27,.27))*e*br*(.42+.62*pk);`));

/* every bead is a tiny lens, so it shows the new clip small and upside down */
liq('colddrink','Cold Drink',2.4,G(`
 float mi=ss(0.,.16,k),gw=rg(.05,.62,k),sh=eio(rg(.5,.66,k));vec3 x=bl(A,uv,.022*mi);x=mix(x,x*vec3(.72,.86,.98)*.8+vec3(.17,.21,.24),mi*.8);x+=(h2(uv*R)-.5)*.035*mi;
 float s=1e-9,rs=0.;vec2 cs=vec2(0),dr=vec2(0);
 for(int l=0;l<2;l++){float sc=l==0?4.:10.5;vec2 g=q*sc+float(l)*17.3,n=floor(g);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 id=n+vec2(i,j),r=h22(id+3.);float st=l==0?.1+.3*r.x:.42*r.y,
   ra=(l==0?mix(.16,.5,r.y)*eo(rg(st,st+.35,gw))+.55*ei(rg(.5,1.,gw)):mix(.08,.4,r.x)*eo(rg(st,st+.3,gw)))/sc;if(ra<=.0005)continue;
   vec2 ce=(id+.5+(r.yx-.5)*.7-float(l)*17.3)/sc,o=q-ce;o.x*=1.+.12*(r.x-.5);float d=length(o)-ra,w=exp(clamp(-d*95.,-24.,24.));s+=w;cs+=w*ce;rs+=w*ra;dr+=w*o/(length(o)+1e-4);}}
 float d=-log(s)/95.;cs/=s;rs/=s;dr/=s;float t=sat(-d/max(rs,.004)),ed=pow(1.-t,1.6);vec2 rl=(q-cs)/max(rs,.004);
 vec2 wv=gN(q*3.+vec2(0.,-k*5.))*.028;float mag=.5/max(rs,.03);vec3 y=at_(B,mix(cs*.5-rl*.46,q+wv,sh),mix(clamp(log2(mag),0.,4.),0.,sh));
 float lt=mix(sat(.62+.62*rl.y)*.9+.25,1.,max(sh,t*.35));y*=lt*(1.-.55*ed*ed*(1.-sh)*sat(.6-rl.y));y+=(exp(-dot(rl-vec2(-.34,-.42),rl-vec2(-.34,-.42))*46.)*1.1+.35*ss(.3,0.,abs(length(rl)-.8))*ss(.3,1.,rl.y))*(1.-sh);
 y+=pow(sat(1.-abs(d+.006)*120.),2.)*.12*(1.-sh);y+=vec3(.9,.97,1.)*pow(sat(dot(wv,vec2(-22.,-22.))),3.)*.35*sh;
 float bo=max(ss(.0018,-.0012,d),sh);x*=1.-.4*mi*exp(-max(d,0.)*55.)*ss(-.4,.6,dr.y);vec3 z=mix(x,y,bo);
 float f=mix(-.16,1.2,eio(rg(.64,.98,k)))+(N(vec2(q.x*4.5,3.))-.5)*.16+(N(vec2(q.x*13.,8.))-.5)*.04-uv.y,on=ss(.62,.68,k);
 float ri=exp(-f*f*2600.);vec3 cl=at_(B,q+vec2(0.,f*.6*exp(-f*f*900.)),0.);z=mix(z,cl,ss(-.012,.012,f)*on);z+=vec3(.95,.98,1.)*(exp(-pow((f+.012)*120.,2.))*.6-exp(-pow((f-.014)*90.,2.))*.22)*on*(.5+.5*N(vec2(q.x*7.,1.)));c=z;`));

/* one flat world and its mirror image in the wet: tip down, then roll right over */
liq('puddleflip','Puddle Flip',2.5,G(`
 vec2 H=hs();float tp=eio(rg(.01,.34,k)),ro=eio(rg(.34,.82,k))*PI,zo=sin(ro);vec2 p=rot(ro)*q*(1.+.16*zo);float yw=p.y+tp*2.*H.y,wy=H.y-4.*ss(.31,.42,k),wa=ss(wy-.004,wy+.004,yw);
 float we=wa*ss(.02,.2,k)*(1.-eio(rg(.8,.99,k))),dp=yw-wy;vec2 o=vec2(0);float hi=0.;
 for(int i=0;i<4;i++){float fi=float(i),t=k*2.6-fi*.42;vec2 ce=(vec2(h1(fi+2.),h1(fi+8.))-.5)*H*1.5,v=p-ce;float r=length(v),wv=(r-t*.75)*46.,am=exp(-wv*wv*.012)*exp(-t*1.1)*step(0.,t);o+=v/(r+1e-3)*sin(wv)*am;hi+=cos(wv)*am;}
 o=o*.03+vec2(N(p*vec2(5.,22.)+vec2(0.,k*9.))-.5,(N(p*vec2(4.,15.)+40.+k*7.)-.5)*.5)*.036;o*=we;
 float m=ss(-.12,.12,rg(.42,.68,k)*1.7-.2-length(p)*.9);vec3 x=at_(A,vec2(p.x,yw)+o,0.),y=at_(B,-p+o,0.),z=mix(x,y,m);
 z=mix(z,rich(z*z*.55+z*.42,1.1)*vec3(.88,.97,1.1),we*.85);z+=vec3(.8,.9,1.)*pow(sat(hi),4.)*.22*we;z*=1.-.6*exp(-abs(dp)*36.)*ss(.0,.06,k)*(1.-m);
 float am=ss(.18,.4,k)*(1.-eio(rg(.64,.9,k))),f=length(p/(H+.04))+(F(p*2.2+5.)-.5)*1.1-mix(2.1,1.02,am);f=mix(-1.,f,wa);
 float g1=h2(floor(p*230.)),g2=N(p*70.),as=.035+.06*g2+.05*g1*g1;vec3 gr_=vec3(as)*vec3(.95,1.,1.12)+vec3(.7,.8,1.)*step(.985,g1)*.3*g2;gr_+=at_(A,vec2(p.x,yw),5.)*.1*g2*(1.-m)+at_(B,-p,5.)*.1*g2*m;gr_*=mix(.45,1.,ss(0.,.14,f));
 z=mix(z,gr_,ss(-.006,.02,f)*ss(0.,.1,am));z+=vec3(.85,.92,1.)*exp(-pow((f+.012)*55.,2.))*.2*am*wa;c=z*(1.-.3*zo*ss(.45,1.1,length(q)));`));

/* soap first, then one straight pull after another */
liq('squeegee','Soapy Squeegee',2.5,G(`
 float W=R.x/min(R.x,R.y),n=clamp(floor(W/.38+.5),2.,6.),fy=mix(-.3,1.5,eio(rg(0.,.32,k)))-(N(vec2(q.x*11.,1.))*.22+N(vec2(q.x*37.,4.))*.07)-uv.y,on=ss(0.,.025,fy);
 vec2 fp=vec2(q.x*8.+.5*N(q*3.),q.y*1.5-k*1.1);float st=F(fp),s2=N(vec2(q.x*60.,q.y*3.-k*2.5));vec2 rf=vec2((st-.5)*.09,(s2-.5)*.03);
 vec3 x=a(uv),y=b(uv),so=mix(at_(A,q+rf,2.),at_(A,q+rf*.5,0.),.45);float mk=.3+.5*ss(.3,.75,st)+.14*s2;so=mix(so,vec3(.9,.95,.98),mk);so+=(thin(st*2.6+q.y*.8+k)-.5)*.15*(1.-mk*.4);
 for(int j=0;j<2;j++){float sc=j==0?9.:21.;vec2 id;vec4 u=bub(q*sc+vec2(st*.7,-k*sc*.3),id);float ra=.16+.24*h2(id+4.),kp=step(j==0?.62:.5,h2(id+9.)),d=u.x-ra;vec2 nn=-u.zw/ra;float ri=exp(-pow(d*sc*2.2/ (j==0?1.:2.),2.)*1.);
  so=mix(so,so*.93+(thin(nn.y*.6+h2(id)+.4)-.4)*.14,ss(.03,-.03,d)*kp);so+=ss(.05,0.,abs(d+.02))*(.12+.4*ss(.0,1.,-nn.y-nn.x*.5))*kp+exp(-dot(nn-vec2(-.4,-.45),nn-vec2(-.4,-.45))*40.)*.8*kp;}
 so+=exp(-pow((fy-.03)*26.,2.))*.35;x=mix(x,so,on);
 float cx=uv.x*n,ci=min(floor(cx),n-1.),cn=0.,wl=0.;vec4 bl_=vec4(0);
 for(int i=0;i<6;i++){float fi=float(i);if(fi>=n)break;float t0=.26+.42*fi/n,yb=mix(-.14,1.45,eio(rg(t0,t0+.31,k)))-.5,Y=yb*R.y/min(R.x,R.y),X=((fi+.5)/n-.5)*W,hw=W/n*.5;vec2 v=q-vec2(X+.012*sin(k*30.+fi*2.),Y);
  float in_=step(abs(v.x),hw+.004);if(in_>.5&&v.y<0.)cn=1.;if(k>t0&&v.y<0.){float e1=abs(v.x-hw)+.0025*(N(vec2(q.y*9.,fi))-.5);wl=max(wl,exp(-e1*e1*60000.)*step(fi,n-1.5)*(.6+.4*N(vec2(q.y*24.,fi+5.))));}
  if(k>t0){float sd=bx(v-vec2(.012,.05),vec2(hw,.045),.02);bl_.a=max(bl_.a,0.);x*=1.-.4*ss(.05,-.02,sd)*(1.-cn);
   float r1=bx(v-vec2(0.,.004),vec2(hw+.006,.011),.003),r2=bx(v-vec2(0.,.03),vec2(hw-.004,.019),.006),r3=bx(v-vec2(0.,2.1),vec2(.034,2.02),.02),r4=bx(v-vec2(0.,.066),vec2(.06,.028),.014);
   float g=(v.y-.011)/.038;vec3 me=vec3(.34,.36,.4)+vec3(.75)*exp(-pow((g-.28)*7.,2.))+vec3(.25)*exp(-pow((g-.8)*8.,2.))-.2*ss(.8,1.,g);
   vec3 ha=vec3(.93,.12,.42)*(.45+.75*exp(-pow((v.x+.008)*60.,2.)))+vec3(.9)*exp(-pow((v.x+.013)*230.,2.))*.5;float A3=ss(.002,-.002,r3),A4=ss(.002,-.002,r4),A2=ss(.002,-.002,r2),A1=ss(.002,-.002,r1);
   vec4 z=vec4(0);z=mix(z,vec4(ha,1.),A3);z=mix(z,vec4(me*.9,1.),A4);z=mix(z,vec4(me,1.),A2);z=mix(z,vec4(vec3(.035)+.25*exp(-pow((v.y+.003)*400.,2.)),1.),A1);if(z.a>bl_.a)bl_=z;}}
 wl*=1.-ss(.86,.98,k);y=mix(y,at_(B,q+vec2(.02,0.),0.),wl*.7)+wl*.26;c=mix(x,y,cn);c=mix(c,bl_.rgb/max(bl_.a,1e-3),bl_.a);`));

/* real little spikes, standing in rows and leaning away from the middle, like magnets pulling from below */
liq('ferrofluid','Magnetic Liquid',2.3,G(`
 float D=length(hs()),r=length(q),an=atan(q.y,q.x),i0=eio(rg(.01,.36,k)),o0=eio(rg(.58,.97,k));vec2 di=q/(r+1e-4);
 float d1=r-i0*(D*1.3+.12)+.06+(AN(an,2.6,3.)-.5)*.34*ss(0.,.3,i0)+(AN(an,8.,9.)-.5)*.07,d2=o0*(D*1.35+.1)-r-.1+(AN(an,3.2,21.)-.5)*.26*ss(.0,.2,o0)+(AN(an,11.,4.)-.5)*.06*ss(0.,.2,o0);
 float d=max(d1,d2),wh=d1>d2?1.:-1.,am=ss(.14,.4,k)*(1.+.4*sin(rg(.42,.6,k)*PI));vec2 p=q*vec2(6.6,8.6)+vec2(0.,1.2-k*.6),n=floor(p);
 vec2 sl=di*wh*exp(min(d,0.)*30.)*1.5+gN(q*2.4+k*2.)*.25;float hit_=-9.,tp=0.,hg=0.,sg=0.;
 for(int j=0;j<=2;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(n.x+float(i),n.y+float(j));float od=mod(g.y,2.);g.x=floor(p.x-od*.5)+float(i);vec2 r2=h22(g+2.);vec2 ce=vec2(g.x+.5+od*.5,g.y+.5)+(r2-.5)*.22;
  vec2 bq=(ce-vec2(0.,1.2-k*.6))/vec2(6.6,8.6);float br=length(bq),be=max(br-i0*(D*1.3+.12)+.09,o0*(D*1.35+.1)-br-.07),hh=am*(1.05+.6*r2.x)*ss(0.,.16,-be)*(.8+.4*sin(k*22.+r2.y*6.));if(hh<.16)continue;hh=(hh-.16)*1.17+.02;
  vec2 v=p-ce;float t=-v.y/hh,cx=v.x-bq.x*.75*hh*t*t,w=.56*pow(sat(1.-max(t,0.)),1.55)+.012;if(t<0.)w=.56*sqrt(sat(1.-t*t*hh*hh*9.));if(t>1.02||w<=.0)continue;float e=cx/w;if(abs(e)<1.&&ce.y>hit_){hit_=ce.y;tp=max(t,0.);hg=hh;sg=e;}}
 vec3 nn;float on=step(-8.,hit_);if(on>.5){float f=ss(-.05,.22,tp);nn=normalize(vec3(mix(sl,vec2(sg*2.1,-.35-.4*tp),f),mix(1.,max(.18,sqrt(1.-sg*sg)*1.3),f)));}else nn=normalize(vec3(sl,1.));
 vec3 en=mix(at_(A,nn.xy*.9,4.5),at_(B,nn.xy*.9,4.5),ss(.4,.7,k));float fr=pow(1.-nn.z,2.),sv=(k-.5)*.7;vec3 z=vec3(.006,.006,.009)+stu(nn)*.5*(1.-.6*on)+en*(.04+.34*fr);
 if(on>.5){float up=ss(.0,.35,tp);z+=vec3(1.,.98,.95)*(exp(-pow((sg+.42+sv*.4)*7.,2.))*.95)*up*ss(1.,.7,tp)+vec3(.45,.65,1.)*exp(-pow((sg-.68+sv*.3)*9.,2.))*.6*up;z+=vec3(1.)*ss(.8,.97,tp)*.85;z*=mix(.45,1.,ss(0.,.4,tp));}
 vec3 v=k<.5?a(uv):b(uv);if(d2>d1)v=b(uv);v*=1.-.5*exp(-max(d,0.)*20.)*ss(0.,.05,k)*ss(1.,.93,k);c=mix(v,z,ss(.0025,-.0025,d));`));

/* round mirrors roll in, join up, and the last big one goes flat */
liq('quicksilver','Quicksilver Beads',2.3,G(`
 vec2 H=hs();float D=length(H),fl=eio(rg(.6,.97,k)),gw=ei(rg(.34,.64,k)),s=1e-9,rs=0.,K=mix(46.,9.,ss(0.,.35,gw));vec2 cs=vec2(0),dr=vec2(0);float sd=9.;
 for(int i=0;i<15;i++){float f=float(i),h=h1(f+3.),ta=.01+.2*h1(f*1.7+9.),e=eo(rg(ta,ta+.3,k));vec2 tg=vec2(cos(f*2.39996),sin(f*2.39996))*sqrt((f+.4)/15.)*H*1.22,di=normalize(tg+1e-3);vec2 ce=mix(rot(.7*(h-.5))*di*(D+.25),tg,e);
  ce+=rot(1.57)*di*sin(rg(ta,ta+.45,k)*9.)*.03*(1.-gw);float ra=(.07+.085*h)*(1.+.16*sin(k*34.+f)*(1.-gw)*ss(.25,.4,k))+gw*(D*.62);vec2 o=q-ce;float d=length(o)-ra,w=exp(clamp(-d*K,-30.,30.));s+=w;cs+=w*ce;rs+=w*ra;dr+=w*o/(length(o)+1e-4);sd=min(sd,length(o-vec2(.012,.03))-ra);}
 float d=-log(s)/K;cs/=s;rs/=s;dr/=s;float t=sat(-d/max(rs,.01)),ed=pow(1.-t,1.25)*(1.-fl);vec2 wv=gN(q*2.6+k*3.)*.09*(1.-fl);vec3 nn=normalize(vec3(dr*ed*1.6+wv*2.,1.-.55*ed));
 vec2 u=mix(nn.xy*(H+.1)*1.05+cs*.25,q+wv*.9,max(fl,gw*.8));float m=ss(.47,.63,k+.05*(N(q*3.)-.5)),lo=mix(clamp(log2(.4/max(rs,.05)),0.,3.),0.,max(fl,gw));vec3 z=mix(at_(A,u,lo+.6*(1.-gw)),at_(B,u,lo),m),mt=rich(z,.62)*.8+.14;float ry=nn.y*1.15;vec3 sk=mix(vec3(.86,.9,.97),vec3(.42,.45,.52),ss(-.75,-.02,ry));sk=mix(sk,vec3(.09,.09,.12),ss(-.04,.05,ry)*ss(.55,.1,ry));sk=mix(sk,vec3(.72,.7,.7),ss(.25,.85,ry));mt=mix(mt,sk*(.55+.7*L(z)),.62*ss(.1,.55,ed+.12));
 mt+=stu(nn)*(.5+.3*ed)*ss(.05,.3,ed);mt*=1.-.62*ss(.45,1.,ed)*(1.-gw);mt+=vec3(.8,.88,1.)*pow(ed,7.)*.55*ss(.5,-.8,dr.y+dr.x*.4)*(1.-gw);{vec2 w=rot(-.7)*((q-cs)/max(rs,.01)-vec2(-.36,-.42));w.y*=2.;mt+=(exp(-dot(w,w)*22.)*1.25+exp(-dot(w,w)*5.)*.25)*(1.-ss(0.,.4,gw));}z=mix(mt,z,fl);
 vec3 x=a(uv)*(1.-.45*ss(.04,-.03,sd)*ss(0.,.06,k));c=mix(x,z,max(ss(.002,-.002,d),step(.66,k)));`));

/* clear serum: it covers the old clip, then one stroke pushes all of it away */
liq('gelswipe','Gel Swipe',2.2,G(`
 float W=hs().x,sl=q.x+q.y*.22,ex=W+hs().y*.22,f1=mix(-ex-.2,ex+.35,eio(rg(.0,.46,k)))+(N(vec2(q.y*3.2,2.))-.5)*.3+(N(vec2(q.y*8.,5.))-.5)*.08-sl,cv_=.09*(q.y*q.y)/max(hs().y*hs().y,.2),f2=mix(-ex-.22,ex+.3,eio(rg(.4,.98,k)))-cv_+(N(vec2(q.y*6.,9.))-.5)*.025-sl;
 float i1=ss(-.002,.003,f1);vec2 hv=gN(q*vec2(2.6,3.4)+vec2(-k*1.2,k*.4))*.55+gN(q*vec2(5.,9.)-vec2(k*2.,0.))*.2;float e1=exp(-max(f1,0.)*24.),e2=exp(-max(-f2,0.)*13.)*ss(.4,.5,k);
 vec2 sl_=hv+vec2(e1*1.5,e1*.3)+vec2(-1.7*e2*(1.-exp(min(f2,0.)*70.))+1.2*exp(min(f2,0.)*70.)*ss(.4,.5,k),0.);vec3 nn=normalize(vec3(sl_,1.25));vec2 rf=nn.xy*.12;vec3 x;for(int i=0;i<3;i++)x[i]=at_(A,q-rf*(1.+(float(i)-1.)*.09),.6)[i];
 x=x*vec3(.86,.985,1.)+vec3(.02,.05,.055);x*=1.-.22*e1-.12*e2;
 for(int j=0;j<2;j++){float sc=j==0?7.:17.;vec2 id;vec4 u=bub((q+rf*.5-vec2(k*.12,0.))*sc+float(j)*5.,id);float ra=(.08+.2*h2(id+2.)),kp=step(.5,h2(id+7.)),dd=(u.x-ra);vec2 b2=-u.zw/ra;x=mix(x,at_(A,q-rf-b2*.05,1.)*1.08,ss(.02,-.02,dd)*kp*.8);x*=1.-.42*kp*ss(.045,0.,abs(dd))*ss(-.6,.8,-b2.y+.3);x+=kp*(ss(.04,0.,abs(dd+.02))*ss(.1,1.,b2.y)*.5+exp(-dot(b2-vec2(-.35,-.4),b2-vec2(-.35,-.4))*26.)*.95);}
 x+=stu(nn)*.2;x+=vec3(.9,.98,1.)*(pow(sat(dot(nn.xy,vec2(-.62,-.78))),2.5)*1.1+.18*pow(sat(dot(nn.xy,vec2(.7,.6))),2.));x+=vec3(.75,.95,1.)*.10*e2;vec3 o=a(uv);o*=1.-.3*exp(-max(-f1,0.)*26.)*ss(.0,.05,k);vec3 z=mix(o,x,i1);
 float fd=1.-ss(.8,.98,k),sk=N(vec2(q.y*46.,q.x*1.6))*ss(.0,.05,f2)*exp(-f2*2.8)*fd;vec3 y=at_(B,q+vec2(0.,(N(vec2(q.y*40.,q.x*2.))-.5)*.03*sk),0.);y+=vec3(.9,.98,1.)*pow(sk,3.)*.5;y*=1.-.28*exp(-max(f2,0.)*24.)*fd;c=mix(z,y,ss(-.002,.002,f2));c+=vec3(1.)*exp(-pow((f2+.016)*85.,2.))*(.35+.4*N(vec2(q.y*4.,k*2.)))*ss(.4,.46,k)*i1;`));

/* the film drains, so its colours slide down and its top goes dark. Then it's gone in a blink */
liq('soapfilm','Soap Film Pop',2.,G(`
 float D=length(hs()),on=eio(rg(0.,.2,k)),t0=.6;vec2 hc=vec2(.12,-.2*hs().y/.5);float e=rg(t0,.8,k),r=length(q-hc),an=atan(q.y-hc.y,q.x-hc.x),hr=(pow(e,.8)*(D*1.5+.2))*(1.+.09*(AN(an,3.,2.)-.5)),d=k<t0?9.:r-hr;
 vec2 w=F2(q*1.6+vec2(k*.8,-k*1.4));vec2 w2=F2(q*3.4+w*2.4+vec2(0.,-k*2.));float dn=rg(.1,t0,k),y=uv.y+w.y*.5+w2.y*.22,th=max(0.,(y*1.15+.32)*mix(3.1,2.,dn)-dn*1.35+w.x*1.3+w2.x*.5);
 vec3 fi=thin(th);fi=mix(vec3(.55),fi,.72)*mix(vec3(1.),vec3(1.12,.92,1.05),.6)*exp(-th*.12);float bk=ss(.34,.0,th);vec2 sl=w2*.7+w*.4;vec3 nn=normalize(vec3(sl,1.));vec3 v=at_(A,q+sl*.035*on,0.),x=v*mix(1.,.72,on)+(fi*(.26+.3*L(at_(A,-q*vec2(1.,-1.)*.8+sl*.4,4.)))*(1.-bk))*on;
 x*=1.-.32*bk*on;x+=stu(nn)*.24*on*(1.-.7*bk);float ap=ss(.0,.06,on)*(1.-on);x+=vec3(1.)*exp(-pow((uv.y-mix(-.2,1.2,on))*16.,2.))*.3*ap;
 float fd=1.-ss(.78,.96,k);vec3 z=b(uv);x+=(fi*.8+.25)*exp(-max(d,0.)*20.)*step(d,8.)*.75;c=mix(z,x,ss(-.002,.002,d));c+=(thin(an*1.6+k*9.)*.6+.55)*exp(-pow(d*70.,2.))*step(d,8.)*fd;
 float sp=0.;for(int j=0;j<2;j++){float n=j==0?46.:80.,sc=an/6.2832*n,i=floor(sc),h=h1(i+float(j)*50.),u=rg(t0+.015,.95,k),rp=.04+(D*1.25)*eo(u)*(.35+.75*h),ro=(fract(sc)-.5-(h1(i+9.)-.5)*.5)*6.2832/n*r,z2=(.0035+.006*h1(i+5.))*(1.-u);vec2 dd=vec2(ro,(r-rp)*.55);sp+=ss(z2,z2*.3,length(dd))*step(.001,u)*step(.3,h1(i+31.));}
 c=mix(c,c*.55+thin(an*3.)*.3+.45,sat(sp)*fd*.9);`));

/* thick and slow. Light coming through turns deeper gold where there's more of it */
liq('honeydrip','Honey Drip',2.7,`float ff(float x,float s){return (N(vec2(x*2.3,s))-.5)*.62+(N(vec2(x*5.6,s+4.))-.5)*.3;}
 float hh(vec2 p,float t,float f1,float f2){float w=p.y*5.4-t*7.+1.7*N(vec2(p.x*1.7,p.y*1.2-t*1.5))+.5*sin(p.x*4.+t*2.);float fo=.5+.5*sin(w*1.6);fo=1.-pow(1.-fo,1.8);float h=.55+.36*fo+.2*N(p*1.9-vec2(0.,t*2.));
  h*=1.-exp(-max(f1,0.)*15.);h+=.42*exp(-pow((f1-.1)*13.,2.));h*=1.-exp(-max(f2,0.)*9.);return h;}
 void go(vec2 q,inout vec3 c){vec2 H=hs();float T=eio(rg(0.,.5,k))*.65+rg(0.,.5,k)*.35,B0=eio(rg(.52,.985,k)),t=k*.9;vec2 E=vec2(.012,0.);float yt=mix(-H.y-.52,H.y+.62,T),yo=mix(-H.y-.45,H.y+.5,B0);
  #define FR1(p) (yt+ff(p.x,2.)-p.y)
  #define FR2(p) (p.y-yo-ff(p.x,31.)*.7)
  float f1=FR1(q),f2=FR2(q),h=hh(q,t,f1,f2);vec2 px=q+E.xy,py=q+E.yx;vec2 g=vec2(hh(px,t,FR1(px),FR2(px))-h,hh(py,t,FR1(py),FR2(py))-h)/E.x;
  float in_=ss(-.003,.004,min(f1,f2)),fd=1.-eio(rg(.76,.99,k));vec3 nn=normalize(vec3(-g*.17,1.));vec2 rf=nn.xy*.24*sat(h*2.);float m=ss(.4,.6,k+.1*(N(q*2.5)-.5)),lo=.8+1.4*h;vec3 x=mix(at_(A,q-rf,lo),at_(B,q-rf,lo),m);
  vec3 ab=exp(-h*vec3(.10,.72,2.7));vec3 z=(x*.82+.2)*ab*1.12;z+=vec3(1.,.5,.07)*(.17+.2*sat(nn.y*1.4+.25))*ss(0.,.4,h);z+=vec3(1.,.72,.26)*pow(sat(nn.y),2.)*.55;z+=stu(nn)*vec3(1.,.94,.82)*.42*ss(0.,.2,f2)+vec3(1.,.93,.7)*pow(sat(dot(nn,normalize(vec3(-.35,-.62,.62)))),26.)*.75;
  vec3 o=f2<0.?b(uv):(k<.5?a(uv):mix(a(uv),b(uv),m));float sh=exp(-max(-f1,0.)*20.)*ss(0.,.08,k);o*=1.-.4*sh*step(f1,0.)*step(k,.6);if(f2<0.){float fi=exp(f2*2.4)*fd;o*=mix(vec3(1.),vec3(1.04,.84,.46),sat(fi+.22*fd*ss(.5,.6,k)));o+=vec3(1.,.8,.4)*pow(N(vec2(q.x*26.,q.y*1.5)),4.)*fi*.35;}
  c=mix(o,z,in_);}`);

/* creamy foam with round bubbles sitting in it. Everything pops on its own, the small ones first */
liq('bathfoam','Bubble Bath',2.6,G(`
 vec2 H=hs();float D=length(H),up=eio(rg(0.,.42,k)),pt=rg(.33,.99,k);vec3 v=k<.35?a(uv):b(uv);float ln=F(q*2.2+4.),fr=mix(-.35,1.75,up)-(1.-uv.y)-(ln-.5)*.5-.12*abs(uv.x-.5);c=v;
 vec2 sl=gN(q*2.3+vec2(0.,up*2.))*1.1+gN(q*5.5+vec2(3.,up*3.))*.6;float lit=.9+dot(sl,vec2(-.13,-.2));lit=mix(lit,1.,.25);vec3 cr=mix(vec3(.66,.72,.83),vec3(1.,.995,.985),ss(.55,1.02,lit));
 float edge=exp(-max(fr,0.)*7.);cr*=1.-.16*edge;c*=1.-.35*exp(-max(-fr,0.)*14.)*ss(0.,.1,up)*step(k,.35);
 for(int j=0;j<2;j++){float fj=float(j),sc=j==0?17.:33.;vec2 id;vec2 p=q*sc+fj*13.7+F2(q*2.+fj)*1.4;p.y+=(1.-up)*sc*.25;vec4 u=bub(p,id);vec2 ce=(p+u.zw-fj*13.7)/sc;float h=h2(id+3.),lc=length(ce)/D;
  float tp=.02+.56*lc+(1.-fj)*.05+.1*h+.12*length(max(abs(ce)/H-.7,0.)),ap=fr+(h-.5)*.12+.02*fj,cv_=ss(0.,.04,ap)*(1.-ss(tp,tp+.03,pt));if(cv_<=.001)continue;
  float ex=.5*(u.y-u.x),ra=u.x/(u.x+ex+1e-3);cv_*=mix(1.,ss(.95,.75,u.x*2.),ss(tp-.1,tp-.01,pt));vec2 nn=-u.zw/(u.x+1e-3)*ra;vec3 f=cr*(1.-.13*ss(.55,1.,ra)*ss(-.6,1.,nn.y+nn.x*.4))+.05*ss(.2,1.,dot(nn,vec2(-.5,-.8)));f*=1.-.10*ss(.07,0.,ex);
  c=mix(c,f,cv_);}
 for(int j=0;j<3;j++){float fj=float(j),sc=j==0?13.:j==1?7.5:4.2;vec2 id;vec2 p=q*sc+fj*23.7+90.;p.y+=(1.-up)*sc*.25;vec4 u=bub(p,id);vec2 ce=(p+u.zw-90.-fj*23.7)/sc;float h=h2(id+11.),rr=min(.24+.26*h2(id+5.),.5*(u.x+u.y)),d=u.x-rr;if(h>(j==0?.62:j==1?.5:.42)||d>.2)continue;
  float lc=length(ce)/D,co=length(max(abs(ce)/H-.55,0.)),tp=min(.1+.52*lc+.05*fj+.22*h+.2*co,.93),ap=fr-.03+(h-.5)*.1,gro=ss(0.,.1,ap),cv_=gro*(1.-ss(tp,tp+.018,pt)),bu=ss(tp,tp+.012,pt)*(1.-ss(tp+.012,tp+.05,pt));
  float aa=sc/min(R.x,R.y)*1.5;vec2 n=-u.zw/rr;float r=length(n),in_=ss(aa,-aa,d);if(cv_>.001){c*=1.-.22*cv_*exp(-max(d,0.)*16.)*(1.-in_)*ss(-.8,.6,n.y);
   vec3 un=mix(c,textureLod(B,mr(uv+n*.05*r*r),0.).rgb,ss(.05,.3,pt)*step(L(cr),2.)*.35*ss(.15,.45,pt)*ss(.7,.2,abs(L(c)-L(b(uv)))));vec3 z=un*mix(.97,.80,ss(.35,1.,r)*ss(-.9,.9,n.y));z+=(thin(n.y*.8+n.x*.35+h*3.+r*r*.9)-.45)*.2*ss(.15,.95,r);
   z+=vec3(1.)*exp(-pow((r-.95)*17.,2.))*(.22+.5*ss(.2,1.,dot(n,vec2(-.55,-.8)))+.25*ss(.3,1.,dot(n,vec2(.5,.8))));vec2 w=n-vec2(-.42,-.48);w=rot(-.7)*w;z+=vec3(1.)*exp(-dot(w*vec2(1.,2.3),w*vec2(1.,2.3))*26.)*.95;z+=vec3(.9,.95,1.)*exp(-dot(n-vec2(.45,.5),n-vec2(.45,.5))*60.)*.35;c=mix(c,z,in_*cv_);}
  c+=bu*exp(-pow((r-1.02-.3*(pt-tp)*20.)*9.,2.))*.2*step(.3,fract(atan(n.y,n.x)*2.2+h*7.));}
 `));

// ================= MATERIALS & UNBOXING =================
const M6=`/* light on a small bump: s = its slope, up left is the lamp */
float lam(vec2 s){return clamp(1.-dot(s,vec2(.45,.65)),.15,2.2);}
/* fine grains, each its own brightness */
float gra(vec2 p){return h2(floor(p*250.));}
/* brushed metal, u = -1..1 across a rounded bar */
vec3 mtl(float u){float x=.32+.95*exp(-pow((u+.42)*3.6,2.))+.4*exp(-pow((u-.55)*5.,2.))-.22*ss(.55,1.,abs(u));return vec3(x)*vec3(.96,.98,1.04);}
`,mat=(id,name,dur,src)=>liq(id,name,dur,M6+src);

/* the roll gets thicker with all the film it has already taken up, so it starts as a thin cone in the corner */
mat('filmpeel','Screen Protector Peel',2.1,G(`
 vec2 H=hs(),n=normalize(vec2(-H.x,-H.y)*vec2(1.,1.)+vec2(-.25,-.35)),m=vec2(-n.y,n.x);float s=dot(q,n),t=dot(q,m),M=dot(H,abs(n));
 float on=ss(0.,.1,k),e=rg(.1,.97,k),S=mix(-M-.02,M+.34,mix(e*e,eio(e),.65));float sm=max((-H.x-m.x*t*sign(-n.x))/-abs(n.x)*-1.,-9.);
 vec2 en=(-sign(n)*H-m*t)/n;sm=max(en.x,en.y);float le=S-sm,r=le>0.?.105*sqrt(le)*(1.+.1*(N(vec2(t*3.,k*4.))-.5)):0.;
 vec3 y=b(uv);y=mix(y,rich(y*1.07+.012,1.1),ss(1.,.86,k));vec2 fq=q*1.;
 vec3 x=a(uv);float sh=pow(sat(1.-abs(fract(s*.62+.1*sin(t*2.)-.25+k*.18)-.5)*3.4),2.);
 vec3 f=mix(vec3(L(x)),x,.84)*.86+.075;f+=sh*vec3(.1,.11,.125);
 for(int i=0;i<3;i++){float fi=float(i);vec2 c0=(vec2(h1(fi+3.),h1(fi+7.))-.5)*H*1.5,v=rot(fi*1.3-.5)*(q-c0);float d=length(v*vec2(1.35,1.));float rd=sin((d+.012*sin(v.x*38.+fi)+.02*N(v*20.))*330.);f+=ss(.115,.05,d)*(.5+.5*rd)*.085*(.4+N(v*24.+fi));}
 vec2 dg=floor(q*95.),dr=h22(dg);f+=step(.972,dr.x)*ss(.42,.1,length(fract(q*95.)-.5-(dr.yx-.5)*.4))*.42;vec2 sg=rot(.7)*q;f+=step(.86,h2(vec2(floor(sg.y*70.),floor(sg.x*3.))))*ss(.5,.0,abs(fract(sg.y*70.)-.5)*9.)*.1;
 f=mix(x,f,on);
 float ds=S-s;
 #define SCN(u_) 0
 vec3 z=mix(f,y,step(0.,ds));
 if(le>0.){z*=1.-.5*exp(-max(ds-r*.6,0.)/(r*.7+.004))*step(0.,ds)*ss(0.,.05,le);z*=1.-.38*exp(-max(-ds-r*.9,0.)/(r*.45+.003))*step(ds,0.);z+=exp(-ds*ds*50000.)*.35;
  float u=(s-S)/max(r,1e-4);if(abs(u)<1.&&r>.001){float nz=sqrt(1.-u*u);vec2 rf=q-n*u*abs(u)*r*.9+m*.012*(N(vec2(t*22.,u*2.))-.5);float s2=dot(rf,n);vec3 g=s2>S?mix(at_(A,rf,1.),vec3(.8),.06)*.9:at_(B,rf,1.);
   float la=0.;for(int j=1;j<5;j++){float R1=1.-.17*float(j)-.03*sin(t*4.+float(j));la+=exp(-pow((abs(u)-R1)*26.,2.))*(.5-.08*float(j));}
   vec3 tf=thin(1.1+u*1.35+.45*N(vec2(t*4.5,u*1.5))+t*.35);float fr=pow(1.-nz,1.5);
   g=g*(.9-.28*fr)+tf*(.12+.42*fr+.24*exp(-pow((u-.18)*3.,2.)))+la*vec3(.4,.44,.5)*.75;
   g+=vec3(1.1)*exp(-pow((u+.02+.05*sin(t*5.))*13.,2.))*(.55+.45*N(vec2(t*6.,2.)))+vec3(.75,.85,1.)*exp(-pow((u-.62)*17.,2.))*.5+vec3(1.,.9,.95)*exp(-pow((u+.7)*15.,2.))*.35;
   z=mix(z,g,ss(1.,.965,abs(u)));}}
 c=z;`));

/* one sheet of round domes. Each has its own moment to pop, in runs along the rows */
mat('bubblewrap','Bubble Wrap',2.5,G(`
 vec2 H=hs();float dn=spr(rg(0.,.2,k)),of=ei(rg(.76,.985,k)),lay=ss(0.,.09,k);vec2 p=rot(.05*(1.-dn)-.14*of)*(q-vec2(-.25*of,of*(H.y*2.+.75)))/(1.+.35*(1.-dn));
 float ce=.142;vec2 g=p/ce;g.y/=.866;float ro=floor(g.y);vec2 v,id=vec2(0);float bd=9.;
 for(int j=-1;j<=1;j++){float r=ro+float(j),o=mod(r,2.)*.5,cx=floor(g.x-o);for(int i=0;i<=1;i++){vec2 c0=vec2(cx+float(i)+o,r+.5);vec2 w=(g-c0)*vec2(1.,.866);w.x=g.x-c0.x;float d=length(w);if(d<bd){bd=d;v=w;id=vec2(cx+float(i),r);}}}
 float run=floor((id.y+20.)/2.),lr=mod(run,2.)<.5?1.:-1.,ix=(id.x*ce*lr+H.x)/(2.*H.x),t0=.24+.36*(.55*sat(ix)+.45*h1(run*3.+1.))+.05*h2(id),po=rg(t0,t0+.035,k),aft=rg(t0+.02,t0+.12,k);
 float ra=.435,d=bd/ra;vec2 nn=v/ra;float in_=ss(1.,.965,d);
 vec2 sh_=vec2(.03,.045)*(1.-dn);vec3 un=mix(a(uv),b(uv),0.);
 float gone=ss(.0,1.,po)*ss(.62*aft+.35,.62*aft+.3,bd*(1.+.12*(N(v*9.+id)-.5)));vec3 A0=a(uv),B0=b(uv);
 float edge=max(abs(p.x)-H.x-.12,abs(p.y)-H.y-.12);float sheet=ss(.003,-.003,edge)*lay;
 float und=max(gone,ss(.7,.76,k));vec3 base=mix(A0,B0,und);base=mix(base,mix(A0,B0,ss(.68,.75,k)),1.-sheet);
 /* the flat film between the domes */
 vec2 wr=gN(p*9.+4.)*.012;vec3 film=mix(at_(A,q+wr,0.),at_(B,q+wr,0.),und)*.95+.03;film+=pow(sat(N(p*vec2(5.,16.)+3.)*1.4-.5),5.)*.35;film*=1.-.28*ss(1.35,1.,d)*ss(.94,1.,d)*(.6+.6*nn.y);
 /* a full dome */
 float z=sqrt(max(1.-d*d*.97,0.)),pr=pow(d,3.);vec2 rf=q-v*ce*(.62-.95*pr);vec3 dome=at_(A,rf,1.)*mix(1.06,.66,pr*pr)+.025;vec3 no=normalize(vec3(nn*(.35+.65*d*d),z+.12));dome+=stu(no)*.62;
 dome+=vec3(1.)*exp(-dot(nn-vec2(-.42,-.5),nn-vec2(-.42,-.5))*150.)*.95+vec3(.75,.88,1.)*exp(-pow((d-.86)*17.,2.))*ss(-.1,.9,dot(nn,vec2(.5,.75)))*.5;
 dome=mix(dome,dome*vec3(.9,.97,1.03),.6);
 /* popped: a crumpled little skin */
 float cr=N(v*13.+id*7.)+.5*N(v*27.+id*3.);vec2 cg=gN(v*12.+id*7.);vec3 fl=mix(at_(A,q+cg*.006,0.),at_(B,q+cg*.006,0.),und);fl=fl*(1.-.1*ss(.6,.95,cr))+pow(sat(dot(cg,vec2(-.5,-.7))),3.)*.32;fl+=exp(-pow((d-.93+.05*cr)*22.,2.))*(.3*sat(-nn.y+.3)+.05)-exp(-pow((d-1.)*22.,2.))*.12*sat(nn.y);
 vec3 bu=mix(dome,fl,ss(.1,.7,po));bu+=vec3(1.)*exp(-pow((d-.3-po*1.1)*7.,2.))*sin(po*PI)*.75;
 vec3 w=mix(film,bu,in_);w+=exp(-pow(edge*160.,2.))*.4;
 float ed2=max(abs(p.x-sh_.x)-H.x-.12,abs(p.y-.03)-H.y-.12);base*=1.-.35*ss(.05,-.03,ed2)*(1.-sheet)*ss(.76,.8,k);c=mix(base,w,sheet);`));

/* the cloth moves apart with the tear, so its weave does too */
const DEN=`vec3 den(vec2 p,float px){vec2 g=p*vec2(118.,118.);float ro=floor(g.y),sl=g.x+g.y,tw=fract(sl/3.),th=fract(g.y),fx=fract(g.x);
 float warp=ss(0.,.18,tw)*ss(.74,.56,tw);float hi=warp*(.55+.45*sin(tw*4.6))*(.75+.25*sin(th*PI))+(1.-warp)*.35*sin(fx*PI);
 float slub=N(vec2(p.x*95.,p.y*3.))*.6+N(vec2(p.x*31.,p.y*1.3))*.4,sl2=N(vec2(p.x*4.,p.y*110.));vec3 ind=mix(vec3(.05,.105,.235),vec3(.17,.29,.5),slub*slub*1.25),wh=vec3(.63,.68,.74)*(.7+.4*sl2);
 vec3 c=mix(wh*.62,ind,.28+.72*warp)*(.6+.75*hi);float fd=F(p*1.7+3.);c=mix(c,c*1.5+.05,ss(.5,.85,fd)*.55);return c*(.86+.3*h2(floor(g)));}
`;
mat('denimrip','Denim Rip',2.6,DEN+G(`
 vec2 H=hs();float dn=eio(rg(0.,.2,k)),ls=H.y*2.*dn-H.y+.03*sin(q.x*5.+1.)*(1.-dn)+(dn>=1.?1.:0.);vec2 p=rot(-.2)*q;
 float D=dot(H,vec2(.2,1.))+.1,tr=rg(.24,.5,k),op=rg(.26,.97,k),wx=dot(H,vec2(1.,.2))+.1;float hx=mix(-wx-.15,wx+.5,eio(tr));
 float back=sat((hx-p.x)/.7);float jag=(N(vec2(p.x*7.,2.))-.5)*.1+(N(vec2(p.x*31.,5.))-.5)*.028;float g=back>0.?.012*ss(0.,.04,back)+(.1*op+D*1.12*pow(op,3.2))*ss(0.,1.,back)*(1.+.22*(N(vec2(p.x*2.6,9.))-.5)):0.;
 float yc=p.y-jag,sd=sign(yc),ay=abs(yc),ed=ay-g;/* >0 is cloth */
 float fz=(h2(vec2(floor(p.x*150.),sd))-.35)*.02*ss(0.,.05,g);vec2 cp=vec2(p.x,yc-sd*g*.86);vec3 y=b(uv),x=a(uv);
 vec3 cl_=den(cp+vec2(0.,sin(p.x*3.)*.004),1.);
 /* folds pulled towards the tear */
 float fo=F(vec2(p.x*3.2+sd*2.,ed*1.6+1.)),pu_=exp(-max(ed,0.)*5.)*ss(0.,.1,g);cl_*=.66+.66*fo;cl_*=1.+.34*sin(p.x*17.+4.*N(p*3.)+sd)*pu_;
 /* two rows of orange stitching on a seam */
 float sx=p.x-(-.17),se=ss(.075,.07,abs(sx));cl_*=1.-.45*ss(.012,0.,abs(abs(sx)-.074))+.16*se*sin(cp.y*60.)*ss(.074,.0,abs(sx))*.6;
 for(int i=0;i<2;i++){float u=sx-(i==0?-.052:.052),v=fract(cp.y*17.)-.5,b1=bx(vec2(u,v/17.),vec2(.0068,.0205),.006);cl_*=1.-.5*ss(.007,-.002,bx(vec2(u-.003,v/17.-.004),vec2(.0068,.0205),.006));cl_=mix(cl_,vec3(.93,.52,.13)*(.62+.55*sqrt(sat(1.-u*u/4.7e-5)))*(.85+.25*sin((u*1.4+v/17.)*900.)),ss(.0015,-.0015,b1));}
 /* the bleached, frayed rim */
 float ri=exp(-max(ed-fz,0.)*32.)*ss(0.,.03,g);cl_=mix(cl_,vec3(.82,.86,.9)*(.55+.55*h2(vec2(floor(p.x*190.),floor(yc*24.)))),ri*.8);
 float cloth=ss(-.002,.002,ed-fz);vec3 un=y*(1.-.5*exp(-max(-ed,0.)*9.)*(1.-ss(.8,1.,op)));vec3 z=mix(un,cl_,g<=0.?1.:cloth);
 /* white threads over the gap: whole, then snapped and curling back */
 if(g>0.006&&ed<.02){for(int l=0;l<3;l++){float fl=float(l),nn=l==0?46.:l==1?29.:71.,ix=floor(p.x*nn);for(int o=-1;o<=1;o++){float id=ix+float(o),r1=h2(vec2(id,fl+3.)),r2=h2(vec2(id,fl+11.));float g1=.1+.3*r1,sn=ss(g1,g1+.1,g),ln=g*(1.-sn)+sn*(.05+.1*r2)*(1.+.3*sin(k*40.+id));if(r2<.24)continue;
   float hy=ay,u=sat((g-hy)/max(ln,.004)),cu=sn*(.045*sin(u*5.+r1*6.)*u+.03*(r1-.5)*u*u*6.)+.006*sin(yc*22.+id)*(1.-sn)*ss(0.,.1,g);float X=(id+.5+.6*(r1-.5))/nn+cu*(sd>0.?1.:-.8);
   float ok=step(hy,g+.02)*step(g-ln,hy)+(1.-sn)*step(hy,g);float w=(.0021+.0016*r1)*(1.-.5*u*sn),dd=abs(p.x-X);z*=1.-.3*ss(w*3.4,0.,abs(p.x-X-.006))*sat(ok)*(1.-.5*sn);z=mix(z,vec3(.96,.955,.93)*(.68+.4*sqrt(sat(1.-dd*dd/(w*w))))*(.9+.14*sin(yc*700.+p.x*500.)),ss(w,w*.5,dd)*sat(ok));}}}
 float lb=ls-q.y;c=mix(x*(1.-.55*exp(lb*14.)*step(lb,0.)),z,step(0.,lb));if(dn<1.)c=mix(c,c*.55+vec3(.1,.16,.28)*.4,ss(.03,.0,lb)*step(0.,lb));`));

/* two printed halves, held together by the teeth on their edges */
mat('zipper','Zipper',2.5,G(`
 vec2 H=hs();float on=eio(rg(0.,.13,k)),Ys=mix(-H.y-.16,H.y+.5,mix(rg(.13,.74,k),eio(rg(.13,.74,k)),.55)),op=ei(rg(.52,.97,k));
 float dy=Ys-.05-q.y,g=dy>0.?(.135*(1.-exp(-dy*2.6))*sat(dy*6.)+dy*.05):0.;g+=(H.x*1.25+.2)*op*(dy>0.?ss(-.1,1.,dy/1.2+op):0.);
 float sd=q.x<0.?-1.:1.,ax=abs(q.x),e=ax-g;/* e: distance into the cloth */
 vec3 y=b(uv);y*=1.-.62*exp(-max(-e,0.)*(16.-9.*op))*step(e,0.)*(1.-ss(.9,1.,k))*step(.0005,g);
 float fold=exp(-max(e,0.)*7.)*ss(0.,.2,g);vec2 sp=vec2(sd*(e+g*.12*exp(-e*3.)),q.y);vec3 x=mix(a(uv),at_(A,sp,0.),ss(0.,.02,g));
 float we=.5+.5*sin(q.x*430.+sd*g*-430.)*sin(q.y*430.);x*=mix(1.,.86+.2*we,on);x*=1.+.32*fold*sin(e*21.-.7);x*=1.-.35*on*exp(-pow((e-.074)*60.,2.))+0.;x+=.16*on*exp(-pow((e-.086)*80.,2.));
 /* the seam's own stitching */
 float st=ss(.0016,.0004,abs(e-.094))*ss(.16,.24,abs(fract(q.y*26.)-.5));x=mix(x,x*.35+.62*sqrt(max(x,0.)),st*on);
 /* cloth tape */
 float tp=ss(.063,.0605,e);float rib=.75+.25*sin(q.y*520.)*sin(e*620.);vec3 ta=vec3(.055,.05,.065)*(.9+.9*rib)+.05*exp(-pow((e-.05)*150.,2.));x=mix(x,ta,tp*on);
 vec3 z=e>0.?x:y;
 /* teeth: the halves sit half a step apart, so they lock into each other */
 float pt=.0415,v=q.y/pt+(sd>0.?.5:0.),iv=floor(v),fv=(fract(v)-.5)*pt,yc=(iv+.5-(sd>0.?.5:0.))*pt;float dc=Ys-.05-yc,gc=dc>0.?.135*(1.-exp(-dc*2.6))*sat(dc*6.)+dc*.05+(H.x*1.25+.2)*op*ss(-.1,1.,dc/1.2+op):0.;
 for(int s=0;s<2;s++){float S=s==0?-1.:1.,vv=q.y/pt+(S>0.?.5:0.),ii=floor(vv),f=(fract(vv)-.5)*pt,y0=(ii+.5-(S>0.?.5:0.))*pt,d0=Ys-.05-y0,G0=d0>0.?.135*(1.-exp(-d0*2.6))*sat(d0*6.)+d0*.05+(H.x*1.25+.2)*op*ss(-.1,1.,d0/1.2+op):0.;
  float X=S*q.x-G0;/* 0 = the edge, teeth reach over it */float t1=bx(vec2(X-.0085,f),vec2(.0205,.0092),.004),t2=length(vec2((X+.0105)*1.,f))-.0112;float t=min(t1,t2);z*=1.-.5*on*ss(.009,-.002,bx(vec2(X-.006,f-.007),vec2(.021,.0095),.005));
  vec3 m=mtl(f/.0095)*vec3(1.,.985,.95);m*=1.-.5*exp(-pow((X+.0105)*190.,2.)-f*f*42000.);m+=.5*ss(.0035,.0,abs(X-.024))*exp(-f*f*90000.);m*=.78+.3*N(vec2(X*300.,f*900.+ii));z=mix(z,m,ss(.0012,-.0012,t)*on);}
 /* the slider */
 vec2 w=q-vec2(0.,Ys);w.x+=.0;float bw=mix(.066,.05,sat(w.y/.1+.5)),bd=bx(w,vec2(bw,.068),.026);float notch=bx(w-vec2(0.,-.075),vec2(.013,.026),.012);bd=max(bd,-notch);z*=1.-.55*ss(.035,-.02,bx(w-vec2(.008,.018),vec2(.062,.07),.03))*on;
 vec3 me=mtl(w.x/bw)*(.82+.25*ss(.07,-.07,w.y));float rm=ss(-.012,-.002,bd);me=mix(me,me*.6+.5*sat(dot(normalize(w+1e-4),vec2(-.6,-.8))),rm);z=mix(z,me,ss(.0015,-.0015,bd)*on);
 float sw=.13*sin(k*21.)*(1.-ss(.6,.8,k));vec2 l=rot(sw)*(w-vec2(0.,.012));float br=bx(l-vec2(0.,-.006),vec2(.02,.03),.012);z=mix(z,mtl(l.x/.02)*1.05,ss(.0015,-.0015,br)*on);
 float pd=bx(l-vec2(0.,.118),vec2(.0295,.105),.022),ho=bx(l-vec2(0.,.178),vec2(.0125,.026),.012),h3=bx(l-vec2(0.,.035),vec2(.016,.012),.008);pd=max(pd,-min(ho,h3));z*=1.-.45*on*ss(.022,-.012,bx(l-vec2(.012,.134),vec2(.03,.105),.02));
 vec3 pm=mtl(l.x/.031)*(.95+.12*sin(l.y*60.));pm=mix(pm,vec3(1.12)*sat(.5-dot(normalize(l-vec2(0.,.118)+1e-4),vec2(.5,.7))),ss(-.006,-.0015,pd)*.7);z=mix(z,pm,ss(.0015,-.0015,pd)*on);c=z;`));

/* stitches: two slanted legs of yarn each, coloured by the picture under them */
const KNT=`/* a length of twisted wool. u = -1..1 across it, s = along it */
vec3 wool(vec3 col,float u,float s,vec2 p){float pl=.5+.5*sin(s*1.-u*2.3),z=sqrt(sat(1.-u*u));float fz=N(p*170.)*.5+N(p*vec2(80.,320.))*.5;return col*(.3+.62*z+.26*pl*z)*(.8+.4*fz)+.05*z*fz-(.12*sat(u*.6+.2))*col;}
`;
mat('knitunravel','Unravel',2.7,KNT+G(`
 vec2 H=hs();float on=eio(rg(0.,.16,k)),cw=.074,rh=.052;vec2 g=q/vec2(cw,rh);float fx=fract(g.x)-.5,ci=floor(g.x),vy=g.y+abs(fx)*1.5,ri=floor(vy),fy=fract(vy)-.5;
 float un=rg(.14,.93,k),ed=mix(-H.y-.12,H.y+.42,mix(un,un*un,.45)),wob=.016*sin(q.x*9.-k*50.)+.022*sin(q.x*3.4+k*27.);
 float rowY=(ri+.0)*rh,gone=ed+wob-rowY;vec2 cc=vec2((ci+.5+sign(fx)*.22)*cw,(ri+.5-.35)*rh);
 vec3 col=mix(at_(A,cc,lv(.03)),at_(A,q,2.),.25);col=rich(col*1.12+.02,1.12);float lx=(abs(fx)-.25)/.262,ta=fy*2.;
 float wd=.96*pow(sat(1.-pow(abs(ta),3.2)*.55),.5);vec3 st=wool(col,(abs(fx)-.25-.03*ta)/.25/wd*(1.),(fy*2.+lx*.4)*7.+ci,q);float ins=ss(1.02,.86,abs(lx)/wd);
 st=mix(col*.12,st,ins);st*=.62+.5*ss(-.5,.3,-fy+.0)+.12*lx*sign(fx);st*=.93+.14*N(q*4.);
 float pull=exp(-max(rowY-ed,0.)*9.)*on;st*=1.+.2*pull*sin(q.x*30.-k*60.);
 vec3 x=mix(a(uv),st,on*ss(0.,.55,on*1.6-h2(vec2(ci,ri))*.5));vec3 y=b(uv);float d=ed+wob-q.y;y*=1.-.48*exp(-max(d,0.)*13.)*(1.-ss(.9,1.,k));
 vec3 z=gone>0.?y:x;
 /* open loops along the top row */
 float lp_=gone-0.;if(gone>0.&&gone<rh*2.2){vec2 u=vec2(fx*cw,q.y-(ed+wob)+.004);float t0=abs(length(u*vec2(1.,.62)-vec2(0.,.004))-.021);float w=.0125;if(t0<w)z=wool(rich(at_(A,vec2((ci+.5)*cw,ed+wob+rh),lv(.05)),1.15)*1.12+.02,t0/w*sign(fx),atan(u.y,u.x)*4.,q);}
 /* the pulled-out wool, still kinked from its stitches, whips upwards row by row */
 if(un>0.&&un<1.)for(int j=0;j<6;j++){float f=float(j)+fract(un*17.),li=float(j)-floor(un*17.),ls=f*f*.021+f*.028,am=.021*exp(-f*.2)+.012,ph=q.x*6.2832/cw;float sl=.05*f*sin(q.x*(2.2+.4*sin(li))+li*2.1+k*14.),yy=ed+wob-.028-ls+sl+am*sin(ph*.5*(1.-.09*f)+li*1.7+1.2*sin(q.x*7.+li));
  float dyx=am*cos(ph*.5+li*1.7)*43.*(1.-.06*f),sc=1./sqrt(1.+dyx*dyx*.55),dd=(q.y-yy)*sc,w=.0118;if(ed-ls<-H.y-.2)continue;z*=1.-.34*ss(w*2.6,0.,abs(dd-.013))*exp(-f*.15);if(abs(dd)<w){vec3 yc=rich(at_(A,vec2(q.x,ed-ls*.6-.05),lv(.07)),1.15)*1.12+.02;z=mix(z,wool(yc,dd/w,q.x*330.+li,q),ss(w,w*.82,abs(dd)));}}
 c=z;`));

/* slab by slab from the right: cut, lean, crumble, fall */
mat('kineticsand','Sand Slice',2.7,G(`
 vec2 H=hs();float W=H.x*2.,n=clamp(floor(W/.27+.5),4.,7.),on=eio(rg(0.,.15,k)),sw=W/n;vec3 y=b(uv),z=y;float sha=0.,fin=ss(.93,1.,k);
 bool hit_=false;vec4 bla=vec4(0);
 for(int i=0;i<8;i++){float fi=float(i);if(fi>=n)break;float t0=.15+.56*fi/n,cu=rg(t0,t0+.055,k),fa=rg(t0+.045,t0+.27,k);float xr=H.x-fi*sw,xl=xr-sw,th=fa*fa*(.62+.2*h1(fi+4.)),dr=fa*fa*fa*(H.y*2.+.9);
  if(fi==0.)xr+=.2;if(fi==n-1.)xl-=.0;
  vec2 pv=vec2(xl+sw*.9,H.y),p=q-pv-vec2(fa*fa*.2,dr);p=rot(th)*p+pv;if(fi==0.)p.x-=0.;
  float ro=.5*F(p*vec2(15.,15.)+fi*5.)+.3*N(p*60.)+.2*gra(p);float cr=fa>0.?.004+.2*fa*fa:0.;float dl=p.x-xl-(fa>0.?1.:0.)*(ro*cr),dr_=xr-p.x-(cu>=1.||fi>0.?.0:0.)-ro*cr*(fi>0.||fa>0.?1.:0.),dt=p.y+H.y+.02-ro*cr*1.6+.02;
  if(fi==n-1.)dl=max(dl,p.x+H.x+.3-ro*cr);
  float d=min(min(dl,dr_),dt);if(!hit_){if(d>0.){hit_=true;vec2 cp=p;vec3 s=at_(A,cp,1.6*on);float g1=gra(cp),g2=h2(floor(cp*130.)+9.),lo=N(cp*24.);vec2 sl=gN(cp*17.)*.05+gN(cp*70.)*.03;
    vec3 sa=rich(s,.92)*(.86+.17*g1+.09*g2)*(lam(sl*2.6)*.35+.65)+.03;sa+=step(.988,g1)*.13*g2-step(.985,h2(floor(cp*250.)+31.))*.07;sa=mix(s,sa,on);
    /* a soft rounded lip and the fresh cut face */
    if(fa>0.){float fc=.02+.05*th;float f=ss(fc,fc*.75,dl);sa=mix(sa,sa*1.22+.05,f);sa*=1.-.32*ss(.03,.0,dr_);}sa*=1.-.2*fa;if(cu>0.&&fa<=0.){float below=step(-H.y+cu*(H.y*2.+.1),q.y);sa*=1.-.62*ss(.006,.001,abs(p.x-xl))*(1.-below);}
    z=sa;}
   else{float s0=ss(-.12,0.,d);sha=max(sha,s0*(fa>0.?1.-fa*.7:1.));}}
  /* sand pouring off and bouncing */
  if(fa>0.&&fa<1.)for(int j=0;j<2;j++){float fj=float(j),sc=52.+37.*fj;vec2 u=rot(.5+fj*.6)*(q-vec2(xl+sw*(.6+fa*.6),0.));float ux=q.x-xl-sw*(.6+fa*.6);u+=vec2(sin(.5+fj*.6),-cos(.5+fj*.6))*ei(fa*1.02)*(H.y*2.+.6)*(.55+.3*fj);vec2 id=floor(u*sc),r=h22(id+fi*9.);float de=ss(sw*(.45+fa*.45),0.,abs(ux))*sat(1.-fa*.85)*ss(0.,.25,fa)*.5;if(r.x<de&&length(fract(u*sc)-.5-(r.yx-.5)*.62)<.26*(.35+r.y)){z=at_(A,vec2(xl+sw*.5+(r.x-.2)*sw,q.y),3.)*(.65+.6*r.y);sha=0.;}}
  /* the blade */
  float bt=t0-.02,bu=eo(rg(t0+.055,t0+.09,k)),by=mix(-H.y-.02,H.y+.12,eio(cu))-bu*(H.y*2.+.4);if(k>bt&&bu<1.){vec2 u=q-vec2(xl-.001,by);float w=.0085,bd=max(abs(u.x)-w*(u.y>-.04?sat(-u.y/.04):1.),u.y);float hs_=bx(u-vec2(0.,-H.y*2.-.02),vec2(.03,.08),.02);bla.a=max(bla.a,ss(.0012,-.0012,bd));if(bd<.0012)bla.rgb=mtl(u.x/w)*1.05;sha=max(sha,.0);z*=1.-.38*ss(.03,0.,abs(u.x-.02))*step(u.y,0.)*(1.-bla.a);}}
 if(!hit_)z*=1.-.42*sha*(1.-fin);c=mix(z,bla.rgb,bla.a);`));

/* one soft sheet of wax. Its top edge has long thin tails, its body runs in ridges */
const WAX=`float smn(float a_,float b_,float w){float h=max(w-abs(a_-b_),0.)/w;return min(a_,b_)-h*h*w*.25;}
/* below zero = wax. The sheet itself, and the thin trails it leaves behind, each with a bead at its top */
float wsd(vec2 p){float e=rg(.1,1.,k),Hy=hs().y,go=mix(-Hy-.16,Hy+.5,mix(e,e*e,.5)),d=(go-(N(vec2(p.x*3.1,1.))*.5+N(vec2(p.x*7.3,4.))*.5)*.3*sin(e*PI)-p.y)*.8;float g=p.x/.135,n=floor(g);
 for(int i=-1;i<=1;i++){float id=n+float(i),r=h1(id+3.),r2=h1(id+17.);if(r2<.2)continue;float xc=(id+.5+(r-.5)*.5)*.135+.006*sin(p.y*9.+id),tp=go-.12-(.12+.5*r)*sin(rg(.1,.95,k)*PI),bw=.012+.012*r2;vec2 v=vec2(p.x-xc,p.y-tp);float t=length(vec2(v.x,min(v.y,0.)))-mix(bw,.0045+.05*pow(sat((p.y-tp)/(.2+.4*r)),2.5),ss(0.,.035,v.y));d=smn(d,t,.045);}return d;}
float wht(vec2 p){float e=ss(.03,.4,k),d=-wsd(p),nd=1.-exp(-max(d,0.)*22.);float ri=N(vec2(p.x*8.+.5*N(p*2.),p.y*1.05-k*3.4))*.6+N(vec2(p.x*17.+N(p*3.),p.y*1.7-k*5.))*.26;return d<0.?0.:sqrt(nd)*(.075+ri*.17*e*nd);}
`;
mat('waxmelt','Wax Melt',2.5,WAX+G(`
 vec2 H=hs();float e=ss(.02,.34,k),h0=wht(q);float ep=.006;vec2 gd=vec2(wht(q+vec2(ep,0.))-h0,wht(q+vec2(0.,ep))-h0)/ep;float d=-wsd(q);
 vec2 sg=vec2(gd.x*.012,0.);float run=(N(vec2(q.x*6.,3.))*.6+N(vec2(q.x*15.,7.))*.4),sag=e*(run*.34+.1)*rg(.03,.75,k)*1.5+rg(.3,1.,k)*.35;vec2 p=q-vec2(0.,sag)+sg*e+vec2((N(vec2(q.x*4.,q.y*3.-k*2.))-.5)*.05*e,0.);
 vec3 w=mix(at_(A,p,0.),(at_(A,p,2.)+at_(A,p-vec2(0.,.05),3.)+at_(A,p-vec2(0.,.11),3.)+at_(A,p+vec2(0.,.05),3.))*.25,e*.62);w=mix(w,rich(w,1.3)*1.02+.01,e);
 vec3 n=normalize(vec3(-gd*mix(.05,.62,e),1.));float th=sat(h0/.12);
 /* light glows through where it's thin */
 vec3 glow=rich(w,1.75)*1.3+vec3(.16,.06,.01);vec3 x=w*(.74+.42*sat(dot(n,normalize(vec3(-.4,-.6,.8)))));x=mix(x,glow,(1.-ss(.0,.75,th))*.62*e);x*=1.-.24*e*ss(.1,.9,n.y);
 x+=(vec3(1.,.98,.95)*(pow(sat(dot(n,normalize(vec3(-.36,-.42,.83)))),110.)*.95+pow(sat(dot(n,normalize(vec3(-.36,-.42,.83)))),14.)*.12)+vec3(.8,.88,1.)*pow(sat(dot(n,normalize(vec3(.62,-.1,.77)))),50.)*.3)*e;x=mix(a(uv),x,ss(0.,.12,k));
 vec3 y=b(uv);float sh=ss(.06,0.,wsd(q-vec2(.012,.02)));y*=1.-.42*sh*(1.-ss(.92,1.,k));c=mix(y,x,ss(-.0018,.0018,d));`));

/* powder in a pan: cracks, crumbs, then a brush in three strokes */
const BRU=`/* a fluffy brush with its tip at (0,0) and the handle going up. xyz = colour, w = how solid */
vec4 bru(vec2 p,float bend){float L_=.4,u=-p.y/L_;p.x-=bend*pow(sat(1.-u),1.6)*.2;float w=.047+.155*pow(sat(1.-u),.62)*(1.-.0*u);w*=sqrt(sat(1.-pow(sat(.33-u)/.33,2.2)));vec4 r=vec4(0);
 float x=p.x/max(w,.004),fi=N(vec2(x*34.*(.4+w*4.),u*2.6))*.6+N(vec2(x*85.*(.4+w*4.),u*4.+7.))*.4;float ed=1.-abs(x)-fi*.2-.12*ss(.4,.0,u);
 if(u<1.02&&u>-.02){vec3 h=mix(vec3(.96,.86,.8),vec3(.2,.115,.1),ss(.12,.95,u+fi*.3-.15));h*=.5+.72*sqrt(sat(1.-x*x))+.1;h*=.72+.52*fi;h+=.17*exp(-pow((x+.35)*3.,2.));r=vec4(h,ss(-.02,.16,ed+ss(.15,.45,u)*.12));}
 float f=bx(p-vec2(0.,-L_-.075),vec2(.05,.085),.01);if(f<.002){float g=sin(p.y*150.);vec3 m=mtl(p.x/.05)*vec3(1.06,.82,.66);if(abs(p.y+L_+.05)<.02||abs(p.y+L_+.12)<.02)m*=.88+.2*g;r=mix(r,vec4(m,1.),ss(.002,-.002,f));}
 float h=bx(p-vec2(0.,-L_-1.15),vec2(.04,1.),.03);if(h<.002&&f>0.)r=mix(r,vec4(vec3(.05,.035,.045)+.7*exp(-pow((p.x+.016)*150.,2.))+.12*exp(-pow((p.x-.024)*120.,2.)),1.),ss(.002,-.002,h));return r;}
`;
mat('pressedpowder','Broken Palette',2.8,BRU+G(`
 vec2 H=hs();float on=eio(rg(0.,.13,k)),cr=rg(.13,.34,k),im=length(q-vec2(.05,-.08));float cg=rg(im*.32,im*.32+.45,cr*1.3);vec2 wp=q*3.9+(vec2(N(q*9.),N(q*9.+20.))-.5)*.55;vec3 v=vor(wp);float id=h2(v.yz),id2=h2(v.yz+7.);
 /* each chunk slides and tips a little */
 vec2 of=(h22(v.yz+3.)-.5)*.034*cg;float tl=(id-.5)*cg;vec2 p=q-of;vec3 s=mix(at_(A,p,0.),at_(A,p,1.5),on*.7);
 float g1=gra(p),lo=N(p*20.),em=exp(-pow((abs(fract((p.x+p.y)*7.)-.5)-.25)*34.,2.));vec2 sl=gN(p*24.)*.05+gN(p*62.)*.03;vec3 x=rich(s,1.06)*(.82+.22*g1)*(.62+.42*lam(sl*2.+vec2(tl*.9,tl)))+.05;x*=1.-.07*em*(1.-cg);
 vec2 mg=floor(p*165.),mr_=h22(mg+2.);float mi=step(.88,mr_.x)*pow(.5+.5*sin(mr_.y*40.+k*26.+p.x*9.),7.)*ss(.45,.1,length(fract(p*165.)-.5));x+=mi*(s*.9+vec3(.5,.42,.36))*.95;
 float w=.01+.075*cg*(.3+1.5*id2)+(.045*(N(q*17.)-.5)+.04*(N(q*60.)-.5))*cg;float ck=ss(w+.035,w-.01,v.x)*ss(0.,.08,cg),sd=ss(w+.13,w,v.x)*ss(0.,.1,cg);x*=1.-.12*sd;x+=.2*ss(w+.09,w+.045,v.x)*ss(w+.03,w+.05,v.x)*ss(0.,.2,cg);
 vec3 pan=vec3(.8,.7,.665)*(.72+.2*N(q*vec2(3.,150.))+.22*ss(.25,.8,N(q*2.3+3.)));pan*=.42+.58*ss(w-.004,w-.075,v.x);
 for(int j=0;j<2;j++){vec2 bi;float sc=j==0?34.:62.;vec4 bu=bub(q*sc,bi);float r0=.14+.3*h2(bi+float(j)*5.),on_=step(h2(bi+9.),.62);pan=mix(pan,pan*.55,ss(r0+.2,r0-.1,length(bu.zw+vec2(.12,.16)))*on_);pan=mix(pan,at_(A,(bi+.5)/sc,2.)*(.72+.5*sat(.5+dot(bu.zw/r0,vec2(.5,.7))))+.03,ss(r0,r0-.12,bu.x)*on_);}
 x=mix(x,pan,ck);
 x=mix(a(uv),x,on);
 float f1=bx(q,H-.012,.05);float rm=on*(1.-ss(.8,.95,k));
 /* three strokes, top to bottom, left and right in turn */
 vec3 y=b(uv);float bh=H.y*2./3.,rv=0.,du=0.;vec2 bp=vec2(9.);float bd=1.,ba=0.,near=0.;
 for(int i=0;i<3;i++){float fi=float(i),t0=.34+.19*fi,e=eio(rg(t0,t0+.21,k)),dr=i==1?-1.:1.,cx=dr*mix(-H.x-.42,H.x+.5,e),cy=-H.y+bh*(fi+.5);float ye=q.y-cy-.05*sin(q.x*3.+fi*2.);float bw=bh*.5+.105,ny=(N(q*vec2(5.,30.)+fi*9.)-.5)*.09+(N(q*vec2(12.,95.))-.5)*.05;
  float ba_=ss(bw+.03,bw-.03,abs(ye)+ny*.7),fr=(cx-q.x*1.)*dr+ny*1.6-.02;float dn=ss(-.03,.05,fr)*ba_*step(t0,k);rv=max(rv,dn);du=max(du,exp(-max(fr,0.)*4.5)*step(0.,fr)*ba_*sin(e*PI));near=max(near,exp(-pow(fr*7.,2.))*ba_*step(.001,e)*step(e,.999));if(k>t0-.03&&k<t0+.2){bp=q-vec2(cx,cy+bh*.36);bd=dr;ba=1.;}}
 rv=max(rv,ss(.9,.95,k));float left=du*.55*N(q*vec2(9.,60.));y=mix(y,at_(A,q,3.)*(.8+.4*g1)+.05,left);vec3 z=mix(x,y,rv);z=mix(z,at_(A,q,4.)*(.75+.5*g1),near*.45*(1.-rv));
 z=mix(z,mtl((f1+.009)/.012)*vec3(1.05,.86,.76),ss(-.02,-.017,f1)*rm);
 if(ba>0.){vec2 bq=rot(-.42*bd)*bp;float bs=min(1.25,bh/.5);bq/=bs;vec4 sh=bru(rot(-.42*bd)*(bp-vec2(.035,.05))/bs,-bd*.8);z*=1.-.36*sh.w;vec4 br=bru(bq,-bd*.8);br.rgb=mix(br.rgb,at_(A,q,4.)*1.05+.05,.45*ss(-.2,.03,bq.y)*br.w);z=mix(z,br.rgb,br.w);}
 /* sparkling dust hangs behind the brush */
 float dh=F(q*3.4+vec2(k*2.5,k*3.));z=mix(z,at_(A,q,6.)*.7+.36,du*sat(dh*1.5-.5)*.5);for(int j=0;j<3;j++){float sc=22.+17.*float(j);vec2 u=q*sc+vec2(N(q*3.+k*3.)*2.,k*sc*.45),i=floor(u),r=h22(i+float(j)*13.);float tw=pow(.5+.5*sin(r.x*50.+k*55.),3.);z+=step(.74,r.y)*exp(-dot(fract(u)-.5-(r-.5)*.5,fract(u)-.5-(r-.5)*.5)*150.)*tw*sat(du*1.7)*vec3(1.2,1.02,.86);}
 c=z;`));

/* a feather along x from the quill (0) to the tip (1) */
const FEA=`vec4 fea(vec2 p,float so,float sd,vec3 tint){p.y-=.15*sin(p.x*2.1+sd*.3)*p.x;float x=p.x,ay=abs(p.y),s=p.y<0.?-1.:1.;if(x<-.16||x>1.02||ay>.36)return vec4(0);
 float w=.25*pow(sat(x*1.05+.015),.45)*pow(sat(1.-x),.42)*(s<0.?.74:1.),v=ay/max(w,.004);float bu=x-ay*(1.3-.6*x)+.35*ay*ay;
 float gp=N(vec2(bu*9.+s*5.,sd)),sp=ss(.74,.8,gp)*ss(.45,1.,v);float wn=w*(.93+.1*N(vec2(bu*24.,s+sd))+.05*N(vec2(bu*150.,s)));
 float e=ss(w*.16+.006+so*.05,-.012-w*.1-so*.05,ay-wn)*(1.-sp*.8*(1.-so));e*=1.-.55*(1.-so)*ss(.72,1.02,v)*N(vec2(bu*330.,s*3.+ay*7.));float down=ss(.2,.0,x);e*=1.-down*.6*N(p*vec2(45.,45.)+sd);
 float f1=.5+.5*sin(bu*760.+3.*N(p*22.)),fr=mix(f1,.5,sat(so*1.6)),ri=N(vec2(bu*46.,sd+s));
 float li=.86+.085*fr*(1.-down)+.12*ri*(1.-so*.7)-.27*exp(-v*4.5)*(s>0.?1.:.5)-.1*(s<0.?1.:0.)+.1*v;li*=.9+.2*N(vec2(bu*5.,sd+2.));vec3 c=tint*li;c*=mix(vec3(1.),vec3(1.02,.94,.92),exp(-v*3.));c+=vec3(.12,.11,.1)*pow(N(vec2(bu*95.,s*4.+sd)),4.)*(1.-so);
 float qw=.0066*(1.15-sat(x)),qu=ss(qw+so*.012,qw*.4-so*.004,ay)*ss(1.,.9,x)*ss(-.16,-.14,x);c=mix(c,vec3(1.,.95,.87)*(.66+.42*sat(1.-p.y/qw*.8)),qu);return vec4(c,max(e*.97,qu));}
`;
mat('featherbrush','Feather Sweep',2.5,FEA+G(`
 vec2 H=hs();vec3 x=a(uv),y=b(uv);float n=clamp(floor(H.y*2./.42+.5),2.,5.),bh=H.y*2./n,rv=0.,dk=0.;vec3 z;vec4 st=vec4(0);
 for(int i=0;i<5;i++){float fi=float(i);if(fi>=n)break;float od=mod(fi*2.+1.,n),t0=.02+.34*od/n,e=rg(t0,t0+.6,k);e=mix(e,eio(e),.6);float dr=mod(fi,2.)<.5?1.:-1.,cx=dr*mix(-H.x-.5,H.x+.55,e),cy=-H.y+bh*(fi+.5)+.04*sin(e*6.+fi);
  float bn=.05*sin(q.y*5.+fi*2.+k*4.),fr=(cx-q.x)*dr+bn,bm=ss(bh*.5+.14,bh*.5-.02,abs(q.y-cy));rv=max(rv,ss(-.1,.12,fr)*bm);}
 rv=max(rv,ss(.86,.95,k));z=mix(x,y,rv);
 for(int i=0;i<5;i++){float fi=float(i);if(fi>=n)break;float od=mod(fi*2.+1.,n),t0=.02+.34*od/n,e=rg(t0,t0+.6,k);e=mix(e,eio(e),.6);if(e<=0.||e>=1.)continue;float dr=mod(fi,2.)<.5?1.:-1.,cx=dr*mix(-H.x-.5,H.x+.55,e),cy=-H.y+bh*(fi+.5)+.04*sin(e*6.+fi);
  for(int j=0;j<2;j++){float fj=float(j);vec2 p=(q-vec2(cx-dr*(fj*.2-.05),cy+(fj-.5)*.07));p.x*=dr;float an=1.2+.3*sin(e*4.+fi+fj*.5)-fj*.2;float sz=1.06+.14*fj;mat2 m=rot(-an);vec2 o=m*p/sz+vec2(.5,0.);vec3 ti=fj<.5?vec3(1.,.955,.93):vec3(.97,.9,.9);
   vec4 s=fea(m*(p-vec2(.03,.045))/sz+vec2(.5,0.),.9,fi*3.+fj,ti);z*=1.-.3*s.w;vec4 f=fea(o,.0,fi*3.+fj,ti);z=mix(z,f.rgb,f.w*.97);}}
 /* two right in front of the lens, far out of focus */
 for(int i=0;i<2;i++){float fi=float(i),e=rg(.08+.3*fi,.66+.3*fi,k);if(e<=0.||e>=1.)continue;float dr=fi<.5?1.:-1.;vec2 p=q-vec2(dr*mix(-H.x-1.2,H.x+1.2,e),H.y*(.55-1.1*fi)+.1*sin(e*5.));p.x*=dr;vec4 f=fea(rot(-.75-.4*e)*p/2.1+vec2(.5,0.),1.,fi+20.,vec3(1.,.96,.94));z=mix(z,f.rgb*1.03,f.w*.86);}
 for(int j=0;j<2;j++){float sc=5.+4.*float(j);vec2 u=q*sc+vec2(-k*3.,-k*2.+.5*sin(k*5.)),i=floor(u),r=h22(i+float(j)*7.);z+=step(.7,r.x)*exp(-dot(fract(u)-.5-(r-.5)*.5,fract(u)-.5-(r-.5)*.5)*(400.))*.35*sin(k*PI);}
 c=z;`));

/* burnt line by line into pale wood, then the colour soaks in */
const WOO=`vec3 woo(vec2 p){float w=N(p*vec2(1.1,2.2))*.6;vec2 g=vec2(p.x*1.3,p.y*7.+w*3.);float r=sin((g.y+N(vec2(p.x*2.,p.y*3.))*1.6)*6.)*.5+.5,f=N(vec2(p.x*7.,p.y*190.)),po=ss(.72,.95,N(vec2(p.x*13.,p.y*240.+9.)));
 vec3 c=mix(vec3(.9,.755,.565),vec3(.79,.61,.4),r*.55+.22*F(vec2(p.x*1.5,p.y*16.)));c*=.93+.12*f;return c*(1.-.2*po);}
`;
mat('laseretch','Laser Etch',2.8,WOO+G(`
 vec2 H=hs();float on=eio(rg(0.,.16,k));vec3 wd=woo(q),y=b(uv);wd*=1.-.12*ss(.4,1.2,length(q/H)*.8);
 float n=floor(H.y*2./.05+.5),t=clamp((k-.15)/.57,0.,1.4)*n,ro=min(floor(t),n),fx=t-ro,yr=(uv.y*n),pr=floor(yr),dr=mod(ro,2.)<.5?1.:-1.,hx=dr*(fx*2.-1.)*H.x,hy=((ro+.5)/n-.5)*H.y*2.;if(t>=n)hx=9.;
 float dn=pr<ro?1.:pr>ro?0.:step(0.,(hx-q.x)*dr);
 /* the engraving: darker parts are burnt deeper, in fine passes */
 float l=L(bl(B,uv,.004)),de=sat(1.12-l*1.12),ln=.5+.5*sin(q.y*2.*PI*(n/(H.y*2.))*5.),sd=L(at_(B,q+vec2(.004,.005),0.))-l;de=pow(de,.9);
 vec3 et=wd*mix(vec3(1.),vec3(.27,.135,.065),sat(de*1.02));et*=1.-.24*ln*de;et+=clamp(sd,-.3,.3)*.35;et=mix(et,vec3(.09,.045,.025),ss(.8,1.05,de)*.55);
 vec3 z=mix(wd,et,dn);
 float ag=(t-pr)-(mod(pr,2.)<.5?uv.x:1.-uv.x);if(t<n+1.6&&dn>0.){float ho=exp(-max(ag,0.)*2.6);z=mix(z,z+vec3(1.25,.38,.05)*(.25+.9*de),ho*.9);z+=vec3(1.,.75,.4)*exp(-max(ag,0.)*20.)*.8;}
 float bd=(t/n-uv.y)*n;z*=1.-.16*exp(-pow((bd+.4)*.8,2.))*step(.0,t)*step(t,n);
 if(t>0.&&t<n){vec2 v=q-vec2(hx,hy);float d=length(v);z+=vec3(1.4,1.25,1.1)*exp(-d*d*9000.)*2.+vec3(1.2,.62,.2)*exp(-d*34.)*1.1+vec3(.9,.35,.12)*exp(-d*8.)*.32;
  z+=vec3(.55,.62,1.)*exp(-pow(v.x*230.,2.))*step(v.y,0.)*.0;for(int i=0;i<7;i++){float f=float(i),a1=h1(f+ro*3.)*PI+PI,lf=fract(fx*3.+h1(f*5.));vec2 s=v-vec2(cos(a1),sin(a1))*lf*.17-vec2(0.,lf*lf*.12);z+=vec3(1.5,.75,.2)*exp(-dot(s,s)*60000.)*(1.-lf);}}
 /* the colour comes in, front by front */
 float cf=rg(.7,.96,k),m=ss(0.,.3,cf*1.75-.28-(uv.y*.62+.5*F(q*2.6+4.)*.62));vec3 wy=mix(y,y*wd*1.18,.55*(1.-cf));z=mix(z,wy,m);z+=vec3(1.,.7,.35)*.14*sin(m*PI);
 z=mix(a(uv),z,on*ss(-.15,.35,on*1.4-F(q*3.)*.9+.0));z=mix(z,mix(wd,z,ss(.1,.16,k)),ss(.1,.14,k)*step(k,.16));
 /* smoke: a thin curl over the point */
 float sk=ss(.15,.22,k)*ss(.84,.72,k),sx=t<n?hx:0.,sy=t<n?hy:H.y;float hl=sy-q.y;if(sk>0.&&hl>-.02){float cx=sx*exp(-hl*1.6)+.0+.13*hl*sin(hl*6.-k*30.)+.05*sin(hl*15.-k*52.)*sat(hl*3.),wi=.008+.1*hl,u=(q.x-cx)/wi,wsp=F(vec2(u*.9+sin(hl*8.-k*25.),hl*4.-k*16.));
  float s=exp(-u*u*1.1)*ss(-.01,.05,hl)*exp(-hl*1.15)*(.35+1.1*pow(wsp,1.5))+exp(-pow(abs(u)-.8,2.)*22.)*.28*exp(-hl*1.7)*wsp;z=mix(z,vec3(.9,.89,.88),sat(s*.72)*sk);}
 c=z;`));

// ================= GLASS & MIRRORS =================
const GL=`/* wood: long wavy grain along x */
vec3 wod(vec2 p,vec3 x,vec3 y){float g=N(vec2(p.x*2.2,p.y*15.)+N(p*vec2(1.6,5.))*2.4),f=N(vec2(p.x*9.,p.y*190.));return mix(x,y,sat(g*.8+f*.3-.05))*(.86+.24*f);}
`,gls=(id,name,dur,src)=>mat(id,name,dur,GL+src);

/* eight mirrors inside each other. Each is the one before, S times as big, so gliding in is one smooth zoom */
gls('infinitymirror','Infinity Mirror',2.4,G(`
 vec2 H=hs();float S=mix(.012,.74,eo(rg(0.,.27,k))),z=7.*mix(eio(rg(.17,.95,k)),rg(.17,.95,k),.25),in_=ss(0.,.12,k);
 vec2 van=vec2(.13*sin(k*5.2),-.09*sin(k*3.9+.4))*in_;float lS=log2(S),sc=exp2(-lS*z),hs_=sc,dd=-1.;int hit=0;vec2 P=(q-van*(1.-sc))/sc;vec3 gl=vec3(0);
 for(int i=0;i<8;i++){float f=float(i),s=exp2(lS*(f-z));if(s>9.)continue;vec2 p=(q-van*(1.-s))/s;float la=i==7?1.-ss(.72,1.,s):1.,on=la*(i==0?in_:1.),d=bx(p,H,.075*on+.0001);
  float dep=max(f-z,0.);vec3 col=pal(f*.115+k*.55+.62);if(d<0.){hit=i;P=p;hs_=s;dd=d;}
  if(abs(d+.026)>.55)continue;float be=.86+.14*cos((abs(p.x)*H.y>abs(p.y)*H.x?p.y:p.x)*150.);
  gl+=(col*1.15*(.42*exp(-abs(d+.026)*11.)+exp(-pow((d+.026)*75.,2.)))+vec3(1.)*exp(-pow((d+.026)*150.,2.))*be)*on*exp(-dep*.2)*(d>0.?.62:1.);}
 gl*=1.-ss(.88,.96,k);float dep=max(float(hit)-z,0.),l=max(0.,-log2(max(hs_,1e-4)));vec3 x=hit==7?textureLod(B,pu(P),l).rgb:textureLod(A,mr(pu(P)),l).rgb;
 float la=hit==7?1.-ss(.72,1.,hs_):hit==0?in_:1.;x*=mix(1.,.2+.8*exp(-dep*.3),in_);x=mix(x,x*vec3(.86,.95,1.06),in_*sat(dep));
 x*=1.-.9*la*ss(-.058,-.05,dd);x*=1.-.35*la*exp(min(dd+.05,0.)*16.);
 c=x*(1.+.5*gl)+gl*.8;`));

/* a sheet of polished metal, bent in waves from top to bottom */
gls('funhouse','Funhouse Mirror',2.2,G(`
 float e=eio(rg(0.,.3,k))*(1.-spr(rg(.7,1.,k))),w=1.+.45*pow(sin(PI*k),6.),ph=k*7.4,am=e*w;
 float u=q.y*4.3+ph+.5*sin(q.x*1.7+k*3.),v=q.y*8.7-ph*1.25+1.,b1=sin(u)+.32*sin(v),sl=cos(u)+.6*cos(v);
 vec2 p=q;p.x*=exp(am*.42*b1);p.x+=am*.085*sin(q.y*5.6-ph*.8);p.y+=am*(.085*cos(u)+.016*cos(v));p.y*=1.-.12*am*sin(q.x*3.+ph*.5);p.x+=am*.05*sin(q.x*6.+ph);
 float m=ss(-.32,.32,(k-.5)*6.2+.95*b1*ss(1.,.7,k)*ss(0.,.3,k));
 vec3 x=mix(at_(A,p,0.),at_(B,p,0.),m);float s=sat(abs(e)*1.2);
 float n=sl/sqrt(1.+sl*sl);vec3 mt=mix(vec3(L(x)),x,.86);mt=(mt-.5)*1.08+.5;mt*=vec3(.95,.985,1.03);
 mt*=1.+.3*n;mt*=1.-.4*pow(sat(-sin(u+.35)),3.);
 float cu=.55+.45*cos(q.x*2.6/max(hs().x*2.,.8)+.5*sin(u));mt+=vec3(.93,.97,1.)*(pow(sat(sin(u+.9)),26.)*.34+pow(sat(sin(u+1.35)),90.)*.4+pow(sat(sin(v+.4)),40.)*.16)*cu;
 mt+=(N(vec2(q.x*3.,q.y*420.))-.5)*.035;c=mix(x,mt,s);`));

/* two pictures in one pane: the street in front of it and the shop behind it, each with its own light */
gls('shopwindow','Shop Window',2.5,G(`
 vec2 H=hs();float du=eio(rg(0.,.26,k)),wa=rg(.24,.6,k),th=eio(rg(.44,.84,k)),pu_=eio(rg(.3,.97,k)),en=ss(1.,.86,k);
 vec2 gh=vec2(.013,.007)*du;vec3 x=a(uv),y1=mix(at_(A,q*(1.-.03*du),.8),at_(A,q*(1.-.03*du)+gh,1.),.42*du);float lx=L(y1);
 vec3 re=mix(y1,mix(vec3(lx),y1,.62)*vec3(.42,.52,.78)*.62,du);
 /* street lights far behind us, soft and round, only in the reflection */
 vec3 bo=vec3(0);for(int i=0;i<11;i++){float f=float(i);vec2 o=(vec2(h1(f+2.),h1(f+31.))-.5)*2.*H*vec2(1.05,.8);o.x+=(k-.4)*.16*(h1(f+5.)-.3);float r=.028+.04*h1(f+9.),d=length(q-o);vec3 co=h1(f+17.)<.6?vec3(1.,.62,.26):h1(f+17.)<.8?vec3(1.,.28,.3):vec3(.5,.8,1.);bo+=co*(ss(r,r*.86,d)*.26+ss(r*.12,0.,abs(d-r*.9))*.12)*(.5+.5*h1(f+41.));}
 re+=bo*du;
 /* the shop: lamps come on one by one and flicker once */
 float zo=mix(1.13,1.,pu_),bl_=.02*(1.-ss(.3,.62,k));vec2 pi=q/zo;vec3 y=bl(B,mr(pu(pi)),bl_);float amb=ss(.26,.6,k);vec3 lig=vec3(.05,.045,.06)*ss(.1,.26,k)+vec3(1.,.88,.7)*.42*amb;float bulbs=0.;vec3 cone=vec3(0);
 for(int i=0;i<3;i++){float f=float(i)-1.,t0=.27+.075*float((i*2+1)%3),on=rg(t0,t0+.09,k);on=on*(1.-.75*step(.3,on)*step(on,.52));vec2 l=vec2(f*H.x*.66,-H.y*1.02);vec2 v=q-l;float an=v.x/max(v.y,.02)*(1.+.0*f)-(-f*.12),dw=v.y/(2.*H.y);float sp=exp(-an*an*(5.+2.*H.y))*ss(0.,.1,v.y);
  lig+=vec3(1.,.86,.66)*sp*on*(.62-.2*dw);cone+=vec3(1.,.74,.42)*sp*on*.11*(1.-dw)*(1.-dw);bulbs+=on*exp(-dot(v-vec2(0.,.035),v-vec2(0.,.035))*620.);}
 float full=ss(.62,.95,k);lig=min(lig,vec3(1.12,1.02,.9));vec3 ins=y*mix(lig,vec3(1.),full)+cone*(1.-full)*.8+vec3(1.,.85,.6)*bulbs*1.3*(1.-full);
 float r_=(1.-th);r_*=mix(1.,.62+.38*ss(.75,.15,L(ins)),ss(.3,.6,k));
 c=mix(re,ins+re*r_*.95,ss(.16,.32,k));
 /* the frame of the window, passing us as we step closer */
 float o=(.0+1.35*pu_)*.3;vec2 fr_=H*(1.+o)-.034;float d=max(abs(q.x)-fr_.x,abs(q.y)-fr_.y),mu=abs(abs(q.x)-(H.x*.0+fr_.x*3.));float fm=ss(-.002,.002,d)*du*step(.02,1.-pu_);
 vec3 fc=vec3(.035,.036,.045)+vec3(.5,.42,.3)*exp(-abs(d-.003)*330.)*amb*.8+vec3(.2,.25,.35)*exp(-abs(d-.026)*260.)*.5;c=mix(c,fc,fm);c*=1.-.4*du*exp(min(d,0.)*22.)*(1.-fm)*(1.-pu_);
 /* the last glint on the glass */
 float g=rg(.6,.97,k),gx=mix(-1.,1.,g)*(H.x+H.y*.5+.4),dq=q.x+q.y*.45-gx;c+=vec3(.8,.9,1.)*(ss(.13,.1,abs(dq))*.10+ss(.02,.012,abs(dq-.19))*.12)*sin(g*PI)*(.6+.4*L(ins));`));

/* one rounded body of glass. Only its thick rim bends the light, the middle is flat and clear */
gls('liquidglass','Liquid Glass',2.,G(`
 vec2 H=hs();float t=rg(.02,.2,k),dr=1.-pow(1.-t,3.),w1=rg(.18,.46,k),wo=exp(-w1*4.5)*sin(w1*24.)*step(.18,k)*(1.-w1),st=eio(rg(.27,.54,k)),gr_=pow(rg(.44,.985,k),2.5);
 vec2 C=vec2(0.,mix(-H.y*1.35,0.,dr*dr*(3.-2.*dr)));C.y+=.03*wo;
 vec2 z=mix(vec2(.2,.2),vec2(min(H.x*.8,.62),.2),st);z*=1.+.2*vec2(wo,-wo);z+=vec2(.12,.2)*st*.35;z+=(H+.34)*gr_*1.02;
 float ro=min(min(z.x,z.y),mix(.2,.27,st)),wd=.115+.05*gr_;vec2 p=q-C;p+=.012*vec2(sin(p.y*9.+k*20.),cos(p.x*9.-k*17.))*(abs(wo)*.8+.35*sin(st*PI));
 float d=bx(p,z,ro);vec2 n=normalize(vec2(bx(p+vec2(.004,0.),z,ro)-bx(p-vec2(.004,0.),z,ro),bx(p+vec2(0.,.004),z,ro)-bx(p-vec2(0.,.004),z,ro))+1e-6);
 vec3 x=a(uv);vec2 so=vec2(.012,.045);float sh=bx(p-so,z,ro),liv=ss(0.,.04,k);x*=1.-.42*ss(.09,-.05,sh)*liv;x+=vec3(1.,.98,.94)*exp(-pow((d-.035)*34.,2.))*ss(.2,1.,dot(n,normalize(vec2(.4,.9))))*.22*liv;
 if(d<.004){float u=sat(-d/wd),cu=pow(1.-u,2.6);float m=ss(-.05,.07,st*1.5*length(H)-length(p*vec2(.8,1.))-.12);vec3 v=vec3(0);
  for(int i=0;i<3;i++){float f=1.+(float(i)-1.)*.11;vec2 r=p*mix(.86,1.,max(st,gr_))+C-n*cu*wd*2.1*f;v[i]=mix(at_(A,r,cu*1.6)[i],at_(B,mix(r,q-n*cu*wd*2.1*f,max(st,gr_)),cu*1.6)[i],m);}
  v=mix(v,v*1.05+.02,1.-gr_);v*=1.-.2*pow(1.-u,2.)*ss(-.4,1.,dot(n,vec2(.45,.7)));
  float up=dot(n,normalize(vec2(-.55,-.83))),rim=exp(-pow((d+.007)*190.,2.));v+=vec3(1.)*rim*(.18+.95*pow(abs(up),2.2))+vec3(1.)*exp(-pow((d+.034)*60.,2.))*pow(sat(up),3.)*.34+vec3(.8,.92,1.)*exp(-pow((d+.05)*42.,2.))*pow(sat(-up),3.)*.26;
  v+=thin(.8+u*1.6)*pow(1.-u,3.)*.1;c=mix(x,v,ss(.0015,-.0015,d));}else c=x;`));

/* the wall seen from the ball: rows and columns of its tiles, thrown onto a flat wall, bend into curves */
gls('mirrorball','Mirror Ball Lights',2.6,`float spot(vec2 q,vec2 C,float D,float n,float sp,float s,out vec2 id){vec3 v=vec3(q-C,D);float la=atan(v.y,length(v.xz))*n,ro=floor(la),cn=max(4.,floor(6.2832*n*cos((ro+.5)/n))),lo=(atan(v.x,v.z)/6.2832+sp)*cn,co=floor(lo);id=vec2(mod(co,cn),ro);vec2 f=vec2(lo-co,la-ro)-.5;f+=(h22(id)-.5)*.3*(1.-s);float z=s*(.8+.4*h2(id+4.))*.62,so=.09+.05*s;float d=bx(f,vec2(z),.05);return ss(so,-so,d);}
`+G(`
 vec2 H=hs();float di=eio(rg(0.,.2,k)),dn=spr(rg(.02,.3,k)),up=ei(rg(.7,.97,k)),br=.165,bz=ss(.1,.24,k);vec2 C=vec2(0.,-H.y+mix(-.24,.23,dn)-up*.55);
 float grow=.24+.2*rg(.2,.5,k)+.95*ei(rg(.42,.86,k));vec2 i1,i2;float s1=spot(q,C,.75,7.,k*.17,grow,i1),s2=spot(q+.1,C,1.05,8.,-k*.11+.03,grow*.8,i2);
 vec3 x=a(uv),y=b(uv);vec3 nite=mix(x,rich(x,.75)*vec3(.17,.15,.25),di);float al=ss(.74,.93,k);
 vec3 t1=mix(vec3(1.),pal(h2(i1+2.))*.7+.5,.55),t2=mix(vec3(1.),pal(h2(i2+7.))*.7+.5,.7);float wh=1.-ss(.4,.75,k);
 float tw=.72+.28*sin(h2(i1)*40.+k*26.);vec3 lit=y*mix(vec3(1.),t1*1.25,wh)+t1*wh*.3*tw,li2=y*mix(vec3(1.),t2,wh)+t2*wh*.1;
 c=nite;c=mix(c,max(c,li2*.7),s2*bz*mix(.6,1.,1.-wh));c=mix(c,lit,s1*bz);c+=t1*s1*bz*wh*.08;c=mix(c,y,al);
 /* faint beams from the ball */
 vec2 v=q-C;float an=atan(v.x,v.y)+k*.9,bm=pow(N(vec2(an*7.,2.)),3.)+.6*pow(N(vec2(an*15.-k*4.,7.)),4.);c+=vec3(.75,.72,1.)*bm*exp(-length(v)*1.7)*bz*(1.-al)*.42;
 /* the ball: each flat tile mirrors one place */
 float r=length(v);c*=1.-.0*r;if(abs(v.x)<.0022&&v.y<-br*.98)c=mix(c,vec3(.5),.8);
 float cap=bx(v+vec2(0.,br+.008),vec2(.024,.016),.004);c=mix(c,vec3(.12)+.6*exp(-pow((v.x+.008)*130.,2.)),ss(.0015,-.0015,cap));
 if(r<br*1.01){vec2 n2=v/br;float nz=sqrt(max(1.-dot(n2,n2),0.));float la=asin(clamp(n2.y,-1.,1.))*8.5,ro=floor(la),cn=floor(53.4*cos((ro+.5)/8.5))+1.,lo=(atan(n2.x,nz)/6.2832+k*.55)*cn,co=floor(lo);vec2 f=abs(vec2(lo-co,la-ro)-.5);
  float A1=(co+.5)/cn*6.2832-k*.55*6.2832,La=(ro+.5)/8.5;vec3 n=vec3(sin(A1)*cos(La),sin(La),cos(A1)*cos(La));vec2 j=(h22(vec2(mod(co,cn),ro))-.5)*.16;n=normalize(n+vec3(j,0.));vec3 rf=vec3(2.*n.z*n.xy,2.*n.z*n.z-1.);
  vec3 tl=mix(at_(A,rf.xy*H*1.1,4.),at_(B,rf.xy*H*1.1,4.),ss(.4,.7,k))*.75+stu(n)*.55;float fl=pow(h2(vec2(mod(co,cn),ro)+floor(k*22.)),9.);tl+=fl*vec3(1.3,1.25,1.4);tl*=.35+.75*nz;tl*=1.-.75*ss(.42,.5,max(f.x,f.y));c=mix(c,tl,ss(1.,.985,r/br));}`));

/* flat crinkled facets. What shows through bends a little, and the colour depends on how each facet leans */
gls('iridescent','Holo Foil',2.3,`/* creases: sharp where soft noise crosses its middle, smooth between them */
float cre(vec2 p,float cr){float s=0.,w=.5;p+=.22*vec2(N(p*1.3+3.),N(p*1.3+11.));for(int i=0;i<4;i++){float n=N(p);s+=w*(1.-pow(abs(n*2.-1.),.8));p=mat2(1.45,1.1,-1.1,1.45)*p+5.3;w*=mix(.42,.62,cr);}return s;}
`+G(`
 vec2 H=hs();float M=H.x+H.y*.35+.2,s1=eo(rg(0.,.34,k)),cr=ss(.36,.6,k),of=ei(rg(.54,.985,k));
 vec2 cc=vec2(-1.35,-.35)*of*(M+.25);float sq=1.-.3*ss(.4,.62,k)-.25*of;vec2 p=rot(.5*of-.06*(1.-s1))*(q-vec2((1.-s1)*M*2.05,0.)-cc)/sq;
 vec2 wb=vec2(N(vec2(p.y*7.,3.)),N(vec2(p.x*7.,8.)))-.5+.5*(vec2(N(vec2(p.y*23.,5.)),N(vec2(p.x*23.,1.)))-.5);float dg=.05+.1*cr;vec2 E=H+.09+H*.42*ss(.38,.6,k)*(1.-of);
 float d=max(abs(p.x)-E.x+wb.x*dg*1.2,abs(p.y)-E.y+wb.y*dg),un=ss(.4,.56,k);vec3 be=mix(a(uv),b(uv),un);float sh=max(abs(p.x-.02)-E.x,abs(p.y-.035)-E.y);be*=1.-.4*ss(.07,-.04,sh)*ss(0.,.05,k);
 if(d<.004){vec2 g=p*vec2(3.1,2.5)*(1.+.3*cr);float h=cre(g,cr),e=.035;vec2 sl=vec2(cre(g+vec2(e,0.),cr)-h,cre(g+vec2(0.,e),cr)-h)/e*(.42+.3*cr);sl=clamp(sl,-1.6,1.6);
  vec2 r=q-sl*(.03+.045*cr);vec3 t=mix(at_(A,r,.6+cr*1.5),at_(B,r,.6+cr*1.5),un);
  float an=dot(sl,vec2(.3,.22))+p.x*.75-p.y*.55+.35*N(p*2.1+2.)+k*1.5,ph=fract(an)*3.;vec3 pi=vec3(1.,.36,.68),te=vec3(.2,.86,.84),go_=vec3(1.,.78,.36);
  vec3 ho=ph<1.?mix(pi,te,ss(0.,1.,ph)):ph<2.?mix(te,go_,ss(1.,2.,ph)):mix(go_,pi,ss(2.,3.,ph));ho=mix(ho,thin(an*1.6+dot(sl,sl)*.4),.22);
  vec3 n=normalize(vec3(-sl,1.));float df=dot(n,normalize(vec3(-.45,-.6,.75))),lig=pow(sat(df),9.);vec3 l3=normalize(vec3(.6*cos(k*8.),.6*sin(k*8.),.8));float l2=pow(sat(dot(n,l3)),70.),l4=pow(sat(dot(n,normalize(vec3(.55,-.35,.75)))),30.);
  float den=.34+.34*cr+.2*of;vec3 z=mix(t,ho*(.42+.62*sat(df)),den);z=scr(z,ho*lig*.55);float fl=.5+1.25*sin(sat((k-.36)/.34)*PI);
  z+=vec3(1.,.98,.97)*(l2*fl*.9+l4*.5+lig*lig*.3);z*=.72+.4*sat(df*1.15);z+=.35*exp(-abs(d+.004)*240.);c=mix(be,z,ss(.002,-.002,d));}else c=be;`));

/* stone, thin bands of agate, then crystal, all measured from the hollow outwards */
gls('geode','Geode Crack',2.7,`vec3 stn(vec2 p){float f=F(p*3.1),g=F(p*9.+4.),h=N(p*60.);vec2 s=vec2(F(p*5.+vec2(.05,0.))-F(p*5.),F(p*5.+vec2(0.,.05))-F(p*5.))/.05;vec3 c=mix(vec3(.25,.24,.25),vec3(.56,.54,.52),f*.75+g*.3);c=mix(c,vec3(.5,.42,.35),ss(.5,.8,N(p*2.+9.))*.4);c*=.72+.4*lam(s*1.15);c*=.84+.3*h;c*=1.-.5*ss(.42,.3,g)*ss(.6,.3,h);return c;}
`+G(`
 vec2 H=hs();float cl_=eio(rg(0.,.25,k)),ck=rg(.27,.44,k),op=rg(.42,.985,k),oe=.8*pow(op,1.75)+.2*op*op*op,sk=hit(k-.27,16.)+.8*hit(k-.36,18.);vec2 q0=q+.008*sk*vec2(sin(k*400.),cos(k*330.));
 vec2 t=rot(.16)*q0;float M=H.x+H.y*.2,jg=(N(vec2(t.y*4.5,1.))-.5)*.2+(N(vec2(t.y*13.,4.))-.5)*.07+(N(vec2(t.y*37.,9.))-.5)*.022,x=t.x-jg,sd=x<0.?-1.:1.,ax=abs(x);
 float run=ss(-.05,.05,ck*(H.y*2.6)-abs(t.y)*1.0-.05),g=.006*run*ck+oe*(M+.4),ho=ss(.02,.35,op)*.16*sqrt(max(1.-pow(t.y/(H.y*1.25+.1),2.),0.))*(1.+.5*(N(vec2(t.y*3.,sd))-.5));
 vec2 p=vec2(t.x-sd*(oe*(M+.4)),t.y);p=rot(sd*.1*oe)*p;float e=ax-g-ho;
 /* light from inside */
 vec3 y=at_(B,q/mix(1.14,1.,eio(rg(.45,.97,k))),0.),A0=a(uv);y*=mix(.55,1.,ss(.42,.7,k));y+=vec3(.55,.3,.9)*(1.-ss(.42,.62,k))*.7;
 vec3 z=y*(1.-.45*exp(min(e,0.)*13.)*(1.-ss(.85,1.,op)));
 float wC=.17*ss(0.,.3,op)+.0001,wA=wC+.062*ss(0.,.25,op);
 if(e>-.07*ss(0.,.3,op)){vec2 cp=vec2(e*.75+ho,p.y)*vec2(15.,17.);vec3 v=vor(cp+vec2(sd*7.,0.));vec2 hh=h22(v.yz);float tip=e+.06*hh.x*ss(0.,.3,op)+.02;
  if(e<wC&&tip>0.&&op>0.){vec2 loc=cp+vec2(sd*7.,0.)-v.yz-.5;float fa=atan(loc.y,loc.x)+hh.y*6.28,sg=floor(fa/1.0472),fl=h2(v.yz+sg*3.1);float de=sat(e/wC);
   vec3 am=mix(vec3(.62,.38,.93),vec3(.2,.055,.4),de*.8);am=mix(am,vec3(.93,.85,1.),ss(.35,-.1,de)*.5);vec3 cr=am*(.42+1.05*fl);cr+=at_(B,q+(hh-.5)*.35,2.)*.2*vec3(.9,.7,1.1);
   cr+=vec3(1.,.93,1.)*pow(fl,9.)*.5;cr*=.6+.5*ss(0.,.1,v.x);cr+=vec3(.9,.75,1.)*exp(-v.x*26.)*.28;float sp=pow(h2(v.yz+floor(k*20.+hh.x*5.)),22.);vec2 sv=loc-(hh-.5)*.3;cr+=vec3(1.)*sp*(exp(-abs(sv.x)*30.)*exp(-abs(sv.y)*5.)+exp(-abs(sv.y)*30.)*exp(-abs(sv.x)*5.))*2.2;
   z=mix(z,cr,ss(0.,.004,tip));}
  if(e>=wC){float u=(e-wC)/max(wA-wC,1e-4);u+=(N(vec2(p.y*9.,sd+4.))-.5)*.5*sat(op*5.);if(u<1.&&op>0.){float bn=.5+.5*sin(u*20.+N(p*8.)*2.);vec3 ag=mix(vec3(.5,.42,.62),vec3(.93,.91,.95),bn);ag=mix(ag,vec3(.3,.22,.42),ss(.75,1.,u)*.6);z=ag*(.75+.3*N(p*30.));}
   else{vec3 s=stn(p);s*=1.-.55*exp(-max(e-wA,0.)*26.)*sat(op*6.);s+=vec3(1.)*exp(-pow((e-wA-.01)*120.,2.))*.16*sat(op*6.);z=s;}}}
 /* the crack before it opens: light leaks out */
 float lk=run*(1.-ss(.0,.2,op))*ck;z+=vec3(.8,.5,1.)*(exp(-ax*240.)*1.7+exp(-ax*26.)*.55+exp(-ax*7.)*.16)*lk;z=mix(z,vec3(1.,.95,1.),lk*ss(.005,.002,ax));
 /* at first the stone grows over the picture from the edges */
 float ed=min(H.x-abs(q.x),H.y-abs(q.y)),th=cl_*(min(H.x,H.y)+.32)-.16,rk=ed+(F(q*3.4)-.5)*.34+(N(q*22.)-.5)*.035,cv_=ss(.004,-.004,rk-th);if(cl_>=1.)cv_=1.;
 vec3 un=A0*(1.-.55*exp(-max(rk-th,0.)*14.)*cl_);z+=.18*exp(-pow((rk-th+.008)*110.,2.))*(1.-cl_);c=mix(un,z,cv_);`));

/* three faces cut into the glass. Each shows its own shifted copy, and splits its colours outwards */
gls('tripleprism','Triple Vision',2.,G(`
 float e=eio(rg(0.,.32,k))*(1.-eio(rg(.64,.97,k))),an=6.2832*eio(k)*1.+.35,m=ss(.42,.58,k),off=.25*e;vec2 H=hs();vec3 s=vec3(0);float w=0.;
 vec3 b0=mix(a(uv),b(uv),m);
 for(int i=0;i<3;i++){float t=an+float(i)*2.0944;vec2 d=vec2(cos(t),sin(t));float f=dot(q,d)/(length(q)+.05),wg=mix(1.,.1+1.5*ss(-.25,.75,f),sat(e*1.4));vec3 v=vec3(0),nw=vec3(0);
  for(int j=0;j<6;j++){float u=float(j)/5.;vec3 sp=max(vec3(1.-abs(u-.12)*2.7,1.-abs(u-.5)*2.7,1.-abs(u-.88)*2.7),0.);vec2 r=(q-d*off*(1.+(u-.5)*.36))*(1.-.1*e);vec3 t_=m<1.?at_(A,r,e*1.1):vec3(0);if(m>0.)t_=mix(t_,at_(B,r,e*1.1),m);v+=t_*sp;nw+=sp;}
  s+=v/nw*wg;w+=wg;}
 vec3 z=s/w;float mid=ss(.34,.05,length(q))*e;z=mix(z,mix(z,b0,.35),mid);
 /* where the faces meet: a fine bright bevel with a rainbow next to it */
 float g=0.;vec3 rb=vec3(0);for(int i=0;i<3;i++){float t=an+1.0472+float(i)*2.0944;vec2 d=vec2(cos(t),sin(t));float al=dot(q,d),ac=dot(q,vec2(-d.y,d.x));float on=ss(.0,.08,al);g+=exp(-ac*ac*52000.)*on;rb+=pal(ac*9.+.1+.2*float(i))*ss(.055,0.,abs(ac-.02))*ss(-.005,.01,ac)*on;}
 z+=vec3(1.)*g*.4*e+rb*.2*e;z=mix(z,rich((z-.5)*1.06+.51,1.12),e);z*=1.-.3*e*ss(.35,1.05,length(q));z+=vec3(.7,.85,1.)*.07*e*exp(-length(q-vec2(cos(an),sin(an))*.3)*4.);c=mix(b0,z,ss(0.,.06,e));`));

/* the frame is the inside of the globe: we step back out of it, and later in again */
gls('snowglobe','Snow Globe',3.,G(`
 vec2 H=hs();float ou=eio(rg(0.,.26,k)),in_=ei(rg(.68,.985,k)),D=length(H),z=ou*(1.-in_),R1=.335,ra=mix(D*1.5,R1*(1.+.17*ss(.5,.7,H.y)),ou);ra=mix(ra,D*1.6,in_);float sc=ra/R1,sk=ss(.27,.33,k)*ss(.56,.46,k);
 vec2 C=vec2(.05*sin(k*62.)*sk,-.1*z+.012*abs(sin(k*62.))*sk*-1.);float tl=.16*sin(k*62.+.6)*sk;vec2 p=rot(tl)*(q-C-vec2(0.,.3*sc)*0.)/sc;/* the globe is R1 big in p */
 /* the room: warm and out of focus, a table below */
 vec2 bp=(q-vec2(0.,-.1*z))/mix(1.,sc,.55);float hz=.36;vec3 bg=mix(vec3(.42,.2,.1),vec3(.1,.045,.05),ss(0.,1.1,length(bp-vec2(-.2,-.3))));
 for(int i=0;i<12;i++){float f=float(i);vec2 o=vec2((h1(f+3.)-.5)*(2.*H.x+.3),mix(-H.y,.26,h1(f+13.)));float r=.035+.05*h1(f+23.),d=length(bp-o);bg+=mix(vec3(1.,.55,.2),vec3(1.,.78,.45),h1(f+33.))*(ss(r,r*.82,d)*.42+ss(.012,0.,abs(d-r*.9))*.05)*(.6+.4*sin(f*3.+k*9.));}
 if(bp.y>hz){float dy=(bp.y-hz);vec2 tp=vec2(bp.x/(.55+dy*1.4),1./(dy+.28));vec3 w=wod(tp*vec2(1.,.6),vec3(.24,.105,.05),vec3(.6,.32,.16));w*=.55+.8*exp(-dot(bp-vec2(-.25,.45),bp-vec2(-.25,.45))*5.);w*=1.-.8*exp(-pow(length((q-vec2(C.x*.3,.44*sc-.1))/vec2(.36*sc,.075*sc)),2.));bg=w;}else bg*=1.-.4*ss(.05,0.,hz-bp.y);
 /* the base */
 float by=p.y-.268,bw=.235+.055*ss(.0,.15,by)+.018*ss(.012,0.,abs(by-.03)-.012)+.014*ss(.012,0.,abs(by-.145)-.014),bi=ss(.0025,-.0025,max(abs(p.x)-bw,max(-by,by-.165+.012*(1.-p.x*p.x*9.))));
 float cu=p.x/bw;vec3 wd=wod(vec2(asin(clamp(cu,-1.,1.))*.25,p.y),vec3(.2,.075,.035),vec3(.5,.24,.11));wd*=.28+1.1*pow(sat(1.-abs(cu+.32)*.85),1.6);wd+=vec3(1.,.85,.65)*exp(-pow((cu+.42)*8.,2.))*.24;wd*=1.-.55*exp(-abs(by-.052)*150.)-.5*exp(-abs(by-.122)*150.);
 float br=ss(.0025,-.0025,bx(p-vec2(0.,.268+.087),vec2(.085,.021),.006));wd=mix(wd,vec3(.86,.62,.27)*(.6+.75*exp(-pow((p.x+.03+p.y*.2)*16.,2.))),br);
 c=mix(bg,wd,bi);
 /* the glass */
 float r=length(p)/R1;if(r<1.){float bend=z,nz=sqrt(1.-r*r);vec2 dir=p/R1;float mg=mix(1.,1.28*(.62+.5*r*r*r),bend);vec2 u=dir*R1*mg;float fil=mix(sc,mix(.45,.56,ss(.5,.8,H.y+H.x-.5))/R1,z);u=mix(q,u*fil,ss(0.,.25,z));vec2 pc=u;
  float m=ss(.4,.52,k),le=ss(0.,.3,z)*.6;vec3 v;for(int i=0;i<3;i++){float f=1.+(float(i)-1.)*.05*pow(r,5.)*bend;v[i]=mix(at_(A,pc*f,le)[i],at_(B,pc*f,le)[i],m);}
  /* snow lying at the bottom, and the flakes in the water */
  float wat=ss(.29,.38,k),set=rg(.44,.8,k),sn=ss(.0,.02,p.y-.215-.012*sin(p.x*17.)-.02*N(p*14.)+.012*wat*(1.-set))*z;v=mix(v,vec3(.93,.94,1.)*(.72+.35*N(p*70.))*(1.-.4*sat(cu)),sn*.94);
  float fla=0.;vec3 fc=vec3(0);for(int j=0;j<5;j++){float f=float(j);float tu=(1.-set)*(1.-set);vec2 g=rot(sin(k*9.+f)*.9*tu+f)*(p+vec2(.03*sin(p.y*16.+k*22.+f),.03*cos(p.x*15.-k*19.+f))*tu)*(15.+f*6.);g+=rot(f)*vec2(0.,-1.)*(k*(7.+f*2.));vec2 i=floor(g),h=h22(i+f*17.),d=fract(g)-.5-(h-.5)*.6;float a_=h.x*6.28+k*30.,rr=length(d*vec2(1.,1.+.9*abs(sin(a_))));float on=step(.25+.6*set*set,h.y),bl_=ss(.2-.02*f,.04,rr)*on;vec3 co=h.x<.45?vec3(1.):h.x<.75?vec3(1.,.82,.45):vec3(1.,.66,.82);fc+=co*bl_*(.42+.9*pow(abs(sin(a_)),5.));fla+=bl_;}
  float am=wat*(1.-ss(.76,.93,k));v=mix(v,v*.86,am*sat(fla))+fc*am*.8;
  v*=mix(1.,1.-.6*pow(r,7.),bend);v+=vec3(1.,.72,.45)*pow(r,9.)*.3*bend;vec2 n2=dir;float wi=ss(.02,-.02,bx(rot(.35)*(n2-vec2(-.46,-.5)),vec2(.13,.17),.05));float ba=ss(.03,0.,abs(rot(.35)*(n2-vec2(-.46,-.5))).x)*wi;v+=vec3(1.,.96,.9)*(wi*.4-ba*.3)*bend*(1.-.25*r);
  v+=vec3(1.,.8,.55)*exp(-pow((r-.93)*34.,2.))*ss(.2,1.,dot(n2,normalize(vec2(.6,.6))))*.75*bend;v+=vec3(.85,.93,1.)*exp(-pow((r-.965)*50.,2.))*.4*bend;v+=vec3(1.)*exp(-dot(n2-vec2(.35,-.62),n2-vec2(.35,-.62))*420.)*.7*bend;
  float below=ss(.004,-.002,p.y-.272-.0*r);c=mix(c,v,ss(1.,.992,r)*max(below,1.-ss(.02,.2,z)));}`));

/* each pane has its own moment to go milky and another one to go clear */
gls('privacyglass','Privacy Glass',2.2,G(`
 vec2 H=hs();float W=2.*H.x,n=max(3.,floor(W/.27+.5)),pw=W/n,X=q.x+H.x,i=clamp(floor(X/pw),0.,n-1.),lx=X-(i+.5)*pw;
 float o1=fract(i*.618+.13),o2=fract(i*.382+.55),t1=.06+.26*o1,t2=.56+.28*o2,u1=rg(t1,t1+.05,k),u2=rg(t2,t2+.055,k);
 float on=u1*(1.-.55*step(.35,u1)*step(u1,.6)),of=u2*(1.-.5*step(.3,u2)*step(u2,.55)),fg=on*(1.-of);float m=step(.5,k);m=ss(.44,.54,k);
 float px=lx/pw*2.;vec2 rf=vec2(.012*px*px*px,0.)*ss(0.,.1,k)*ss(1.,.9,k);vec3 cA=at_(A,q+rf,0.),cB=at_(B,q+rf,0.);
 vec3 cl_=u2>0.?cB:cA;vec3 fz=cl_;if(fg>0.){fz=m<1.?bl(A,uv,.085):vec3(0);if(m>0.)fz=mix(fz,bl(B,uv,.085),m);}float lu=L(fz);
 vec3 mi=mix(fz,vec3(lu),.25)*.5+vec3(.5,.515,.525);mi*=.95+.07*(q.y<0.?1.:.96);mi+=(h2(floor(uv*R))-.5)*.022+(N(q*vec2(3.,2.))-.5)*.035;mi+=.09*exp(-pow((q.y+q.x*.35+.25-.2*k)*3.2,2.));
 /* half way through the switch the liquid crystals are cloudy in patches */
 float cd=N(vec2(q.x*5.,q.y*3.)+i*9.),am=sat(fg*1.35-.35*cd*(1.-fg));if(fg>=1.)am=1.;if(fg<=0.)am=0.;vec3 hz=mix(cl_,fz*.8+.2,.5);c=mix(mix(cl_,hz,ss(0.,.3,am)),mi,ss(.1,1.,am));
 /* panes: a dark joint, polished edges, and a glint when one switches */
 float fr_=ss(.02,.12,k)*ss(.99,.9,k),d=pw*.5-abs(lx);float ca=max(exp(-pow((k-t1-.035)*42.,2.)),exp(-pow((k-t2-.035)*42.,2.)));
 c*=1.-.6*fr_*ss(.0045,.0015,d);c+=vec3(.75,1.,.95)*exp(-pow((d-.0075)*360.,2.))*.3*fr_;c+=vec3(.85,.97,1.)*(exp(-pow((d-.007)*230.,2.))*.9+exp(-d*40.)*.2)*ca;c+=vec3(1.)*ca*.03;
 float re=ss(.02,.0,abs(fract((q.x*.7+q.y*.35)*.9+.3)-.5)-.09);c+=vec3(.9,.97,1.)*re*.035*fr_*(1.-.6*fg);
 float rl=ss(.0,.006,H.y-abs(q.y)-.0)*1.;c*=1.-fr_*.0*rl;`));

// ================= FILM & DARKROOM =================
const FD=`/* gelatine and paper: fine clumps, not dots, new on every film frame */
float clu(vec2 p,float t){float i=floor(t);return (N(p*210.+i*17.3)-.5)*.65+(N(p*95.+i*31.7)-.5)*.35;}
/* the holes along both edges of a strip of film. p is measured from the middle of a frame half h big, m = height of the edge.
   x: 1 inside a hole, y: 1 on its rim */
vec2 prf(vec2 p,vec2 h,float m){float n=m*1.18,y=abs(p.y)-h.y-m*.52;vec2 g=vec2((fract(p.x/n)-.5)*n,y);float d=bx(g,vec2(m*.3,m*.21),m*.09);return vec2(ss(.002,-.002,d),exp(-abs(d)*420.));}
/* thin hairs and dust that sit in the gate. s = which ones */
float hai(vec2 q,vec2 h,float s){float o=0.;for(int i=0;i<3;i++){float f=float(i)+s*3.;vec2 c0=(vec2(h1(f+2.),h1(f+13.))-.5)*1.8*h,p=rot(h1(f+5.)*6.28)*(q-c0);float l=.03+.06*h1(f+8.);p.y+=.9*p.x*p.x*4.*(h1(f+4.)-.3)-.012*sin(p.x*60.+f);o+=ss(.0028,.0008,abs(p.y))*ss(l,l*.7,abs(p.x));}
 vec2 g=q*13.+s*7.7,i=floor(g),r=h22(i);return sat(o+step(.93,r.x)*ss(.11*r.y+.03,.0,length(fract(g)-.5-(r.yx-.5)*.6)));}
`,flm=(id,name,dur,src)=>gls(id,name,dur,FD+src);

/* one long strip: clip A, the cut held by tape, clip B. The join rolls up through the gate */
flm('splice','Cue Mark Splice',2.3,`float sS(float x){return eo(x*2.1)+.03*sin(x*25.)*exp(-x*6.)*ss(.2,.5,x);}
`+G(`
 vec2 H=hs();float ag=ss(0.,.16,k)*ss(1.,.8,k),x0=rg(.42,.86,k),S=sS(x0),gp=.05,D=2.*H.y+.44,J=H.y+.22,f0=floor(k*44.);
 float jp=.075*exp(-max(k-.345,0.)*34.)*step(.345,k);vec2 we=(vec2(h1(f0),h1(f0+9.))-.5)*vec2(.007,.01)*ag;
 float ve=(sS(x0+.022)-S)*D*.62*step(.42,k);vec2 P=q+we;P.y+=D*S+jp;
 vec3 x=vec3(0);for(int i=0;i<7;i++){float y=P.y+ve*(float(i)/6.-.5);x+=y<J?at_(A,vec2(P.x,y),0.):at_(B,vec2(P.x,y-D),0.);}x/=7.;
 float so=min(.03+abs(ve)*.4,.2),v=P.y-J;
 /* old stock: warm, a little faded, grain and running scratches */
 vec3 w=mix(vec3(L(x)),x,.8)*vec3(1.1,.99,.8)*.9+vec3(.07,.045,.02);w+=clu(q,k*44.)*.17;
 for(int i=0;i<3;i++){float f=float(i)+floor(k*15.+float(i)*.37)*3.,X=(h1(f)-.5)*2.*H.x;w+=ss(.0026,.0004,abs(q.x-X+.003*sin(q.y*9.+f)))*(h1(f+3.)>.45?.24:-.2)*step(.35,h1(f+7.))*(.4+.6*N(vec2(q.y*7.,f)));}
 w=mix(w,vec3(.06,.04,.03),hai(q,H,f0)*.75);w*=1.-.34*ss(.35,1.,length(q/H)*.72);x=mix(x,w,ag);
 /* the dark line between two pictures, and the tape across it */
 float ed=.002+abs(ve)*.3;vec3 y=mix(x,vec3(.035,.022,.016),ss(gp*.5+ed,gp*.5-ed,abs(v)));
 float th=.19+.006*abs(fract(q.x*34.)-.5)*2.,tp=ss(ed,-ed,abs(v)-th),st=N(vec2(P.x*3.,v*46.)),gu=F(vec2(P.x*5.,v*17.)+3.);
 vec3 t=y*vec3(.99,.93,.74)+vec3(.1,.085,.045);t+=vec3(1.,.96,.85)*(.3*pow(sat(1.-abs(v+.085+.05*N(vec2(P.x*2.2,2.)))*13.),2.)+.13*pow(st,3.));
 t=mix(t,t*vec3(.74,.55,.3),ss(.52,.72,gu)*.6);vec3 bb=vor(vec2(P.x*13.,v*20.));t+=.2*exp(-abs(bb.x-.2)*30.)*step(.72,h2(bb.yz));t+=.3*exp(-abs(abs(v)-th+.004)*380.);
 y=mix(y,t,tp);y*=1.-.3*exp(-max(abs(v)-th,0.)*60.)*(1.-tp)*step(abs(v),.4);
 float cu=v+P.x*.055+.004*(N(vec2(P.x*40.,1.))-.5);y+=vec3(1.,.95,.82)*(ss(.0055+ed,.001,abs(cu))*1.6+.32*exp(-abs(cu)*24.))*step(.42,k);
 /* the changeover mark */
 float bl0=step(.1,k)*step(k,.165)+step(.255,k)*step(k,.32);vec2 cm=q+we-vec2(H.x-.15,-H.y+.17);float r=length(cm*vec2(1.,.86))+.004*N(cm*60.+f0);y=mix(y,vec3(.12,.05,.02),ss(.061,.055,r)*bl0*.85);y=mix(y,vec3(1.,.95,.76),ss(.049,.043,r)*bl0);
 y+=vec3(1.,.86,.6)*.13*exp(-abs(v)*5.)*step(.42,k)*ss(1.,.6,x0);c=y;`));

/* paper in a tray under the red lamp. The darkest parts come up first, as in a real developer bath */
flm('darkroom','Darkroom Tray',2.7,G(`
 vec2 H=hs();float re=eio(rg(0.,.15,k)),wa=rg(.07,.36,k),de=rg(.38,.78,k),li=eio(rg(.77,.96,k)),wet=re*(1.-li),Z=mix(1.,.83,eio(rg(.06,.34,k))*(1.-li)),ro=.035*sin(k*7.)*wet;
 vec2 g=gN(q*3.6+vec2(k*5.,-k*3.))+.55*gN(q*8.+vec2(-k*5.,k*7.)+5.);float dr=length(q-vec2(.12,-.1)),wv=(k-.36)*3.6;g+=normalize(q-vec2(.12,-.1)+1e-4)*sin((dr-wv)*46.)*exp(-pow((dr-wv+.12)*5.5,2.))*2.2*step(.36,k);
 vec2 p=rot(ro)*(q+g*.006*wet)/Z;float d=bx(p,H,.012)*Z;vec3 x=at_(A,p,0.),y=at_(B,p,0.);float la=L(x),lb=L(y),da=(1.-la)*(1.-ss(.0,.42,wa*1.42-(1.-la)*.8)),n=1.-lb;
 float t0=1.-de*1.42,db=n*ss(t0,t0+.42,n+(N(q*3.+4.)-.5)*.16)*(.75+.25*de);float mo=k<.37?1.-da:1.-db;mo=mix(mo,mo*.96+.02,wet)+clu(p,3.)*.05*wet;
 float lamp=1.02*exp(-dot(q-vec2(-.18,-H.y*.62),q-vec2(-.18,-H.y*.62))*1.15)+.2;vec3 rd=vec3(1.,.12,.075);
 vec3 pa=(mo*.86+.03)*rd*lamp;
 /* the tray itself */
 float rim=max(abs(q.x)-H.x,abs(q.y)-H.y);vec3 tr=rd*(.15+.05*N(q*3.))*lamp;tr*=1.-.6*exp(-max(d,0.)*30.);tr+=rd*.28*exp(-abs(rim+.022)*130.)*lamp;tr*=1.-.55*ss(-.022,0.,rim);
 vec3 r=mix(pa,tr,ss(-.0015,.0015,d));r+=rd*.5*exp(-abs(d)*330.)*lamp*wet;
 /* light on the water */
 vec3 nn=normalize(vec3(-g*.42,1.));float sp=pow(sat(dot(nn,normalize(vec3(-.3,-.52,.82)))),46.);r+=vec3(1.,.42,.33)*sp*.95*(.35+lamp)*wet;pa*=1.;r+=rd*.1*(g.x+g.y)*.25*wet*lamp;
 r+=gn()*.045*vec3(1.,.25,.2)*wet;
 /* white light on, and the paper keeps its colours */
 float wh=rg(.8,.95,k);vec3 fin=k<.5?x:mix(vec3(1.-db)*vec3(1.02,1.,.96),y,ss(.35,1.,wh));fin*=mix(.8,1.,wh);fin=mix(fin,vec3(.09,.05,.05),ss(-.0015,.0015,d)*(1.-li));c=k<.5?mix(x,r,re):mix(r,fin,ss(0.,.6,wh));
 c+=vec3(1.,.97,.9)*.22*exp(-abs(k-.83)*50.);`));

/* a colour negative on a light table, then printed the right way round by a moving band of light */
flm('colornegative','Color Negative',2.4,`vec3 ng(vec3 x){vec3 n=pow(1.-min(x,1.),vec3(1.05,1.15,1.3));return vec3(.98,.5,.24)*(.24+.9*n*vec3(.86,1.08,1.35));}
`+G(`
 vec2 H=hs();float in_=eio(rg(.02,.17,k)),mv=eio(rg(.27,.47,k)),T=rg(.5,.93,k),Z=mix(1.,.8,in_*(1.-eio(rg(.58,.93,k)))),m=.115,D=2.*H.x+.055;
 vec2 p=q/Z;p.x+=D*mv;float sm=D*.055*sin(rg(.27,.47,k)*PI);float id=p.x>D*.5?1.:0.;vec2 e=p-vec2(id*D,0.);
 vec3 x=vec3(0);for(int i=0;i<5;i++){vec2 u=e+vec2((float(i)-2.)*sm*.5,0.);x+=id<.5?at_(A,u,0.):at_(B,u,0.);}x/=5.;float d=bx(e,H,.018),fr_=ss(.0015,-.0015,d);
 vec3 bs=vec3(.98,.5,.24)*1.02,n=mix(bs,ng(x),fr_);n+=clu(p,1.)*.07;vec2 h=prf(p,H,m);float out_=ss(-.002,.002,abs(p.y)-H.y-m);
 /* edge print: little bars and numbers burnt in along the side */
 vec2 ep=vec2(p.x*22.,(abs(p.y)-H.y-m*.13)/(m*.13));float bar=step(abs(ep.y),.5)*step(.42,h2(vec2(floor(ep.x*2.),7.)))*step(.3,h2(vec2(floor(ep.x/7.),3.)));n=mix(n,vec3(.52,.16,.05),bar*(1.-fr_)*.8);
 float gl=1.-.25*dot(q,q);vec3 tb=vec3(1.,.985,.95)*gl;n*=.86+.2*gl;n=mix(n,tb,max(h.x,out_));n-=h.y*.16*step(abs(p.y),H.y+m);n*=1.-.22*exp(-max(abs(p.y)-H.y-m,0.)*24.)*out_;
 /* a soft shine on the film */
 float sh=dot(q,vec2(.8,.6))-mix(-1.4,1.5,rg(.12,.6,k));n+=vec3(1.,.95,.9)*(1.-out_)*(1.-h.x)*(.17*exp(-sh*sh*26.)+.09*exp(-pow((sh-.23)*16.,2.)));
 c=mix(x,n,ss(.0,.22,in_));c+=vec3(1.,.8,.5)*.1*exp(-pow((k-.07)*40.,2.));
 /* the printing light */
 if(k>.48){float M=H.y+H.x*.35+.24,v=q.y+q.x*.35-mix(-M,M,eio(T)*.5+T*.5);vec3 pr=mix(vec3(.03,.026,.028),at_(B,e,0.),fr_);pr=mix(pr,vec3(.012),max(h.x,out_));float un=ss(.9,.99,k);
  pr*=1.+.5*exp(-max(-v,0.)*9.)*(1.-un);c=mix(pr,c,ss(-.012,.012,v));c+=vec3(1.,.94,.82)*(.62*exp(-pow(max(abs(v)-.03,0.)*17.,2.))*(v<0.?1.:.85))*(1.-un)+vec3(1.,.42,.1)*.75*exp(-max(v-.02,0.)*13.)*step(0.,v)*(1.-un);}`));

/* one field of light and dark turns from A into B, so the glowing lines that follow it slide across by themselves */
flm('solarize','Silver Solarize',2.4,G(`
 float g0=eio(rg(0.,.16,k)),so=eio(rg(.12,.34,k))*(1.-eio(rg(.68,.86,k))),m=eio(rg(.3,.72,k)),co=eio(rg(.8,.97,k)),am=sin(rg(.24,.78,k)*PI);
 vec2 fl=(vec2(N(q*2.4+k*2.),N(q*2.4+31.-k*2.))-.5)*.1*am,pa=q+fl,pb=q-fl*.6;
 vec3 x=at_(A,pa,0.),y=at_(B,pb,0.);float l=mix(L(x),L(y),m),z=.006;float lo=lv(.013);
 #define FL(o) mix(L(at_(A,pa+o,lo)),L(at_(B,pb+o,lo)),m)
 float f0=FL(vec2(0.)),fx=FL(vec2(z,0.))-FL(vec2(-z,0.)),fy=FL(vec2(0.,z))-FL(vec2(0.,-z));vec2 gr=vec2(fx,fy)/(2.*z);float sl=length(gr)+.8;
 float lm=mix(l,f0,.35),con=ss(.04,.94,lm),q0=.5+.1*sin(k*6.),up=con<q0?con/q0:1.-(con-q0)/(1.-q0)*.93;up=pow(up,1.25)*.8+.03;
 float s=mix(con,up,so);
 /* silver: a cold metal shine that turns with the slope of the picture */
 float ny=dot(normalize(gr+1e-4),vec2(-.6,-.8))*sat(length(gr)*.12);vec3 si=vec3(s)*vec3(.93,.965,1.03);si+=vec3(.8,.9,1.)*ny*.2*max(so,.35)*g0;si+=vec3(.75,.85,1.)*.09*so*pow(.5+.5*sin((f0*2.2+q.x*.8+q.y*1.3-k*4.)*6.28),6.);
 float e1=ss(.0052,.0008,abs(f0-q0)/sl),e2=ss(.0036,.0006,abs(f0-q0*.42)/sl),e3=ss(.0036,.0006,abs(f0-.82)/sl),hz=exp(-abs(f0-q0)/sl*60.);float E=(e1+.55*e2+.55*e3)*so;
 si=mix(si,vec3(.95,.98,1.),sat(E)*.95);si+=vec3(.5,.68,1.)*hz*.3*so;si+=clu(q,k*40.)*.07*so;
 vec3 tr=m>.5?y:x;c=mix(k<.5?x:si,k<.5?si:tr,k<.5?g0:co);`));

/* the sheet is one flat map: every frame is as big as the screen, so the camera only has to step back and in again */
flm('contactsheet','Contact Sheet',2.8,G(`
 vec2 H=hs();float m=.13,ou=eio(rg(.02,.33,k)),in_=eio(rg(.68,.97,k)),z=ou-in_;vec2 P0=vec2(2.*H.x+.05,2.*H.y+2.*m+.07),ce=H.x>H.y?vec2(1.,1.):vec2(1.,1.);
 vec2 tg=P0*ce,cm=mix(P0*vec2(.5,.5),tg,eio(rg(.44,.78,k)))*1.;cm=mix(vec2(0.),cm,ou);cm=mix(cm,tg,in_);
 float Zo=exp2(mix(0.,1.62,z)),an=-.055*z;vec2 w=rot(an)*q*Zo+cm;float lo=max(0.,log2(Zo))+.0;
 vec2 id=floor(w/P0+.5),e=w-id*P0;float d=bx(e,H,.012*z),me=.0016*Zo,f=ss(me,-me,d);float isA=step(length(id),.1),isB=step(length(id-ce),.1),r=h2(id+3.);
 vec2 sh=(h22(id+7.)-.5)*.16;float zo=.78+.2*h2(id+11.);bool ub=r>.5;vec2 u=(isA+isB>0.)?e:e*zo+sh*H;ub=isA>0.?false:isB>0.?true:ub;
 vec3 x=ub?at_(B,u,lo):at_(A,u,lo);float me_=isA+isB;float ex=mix(.55+.75*h2(id+19.),1.,me_);vec3 bw=vec3(ss(.03,.95,L(x)*ex))*vec3(1.02,1.,.965);float keep=isA*(1.-ss(.25,.6,ou))+isB*ss(.05,.7,in_);x=mix(bw,x,keep);
 /* film base with holes, light print along the edge */
 vec2 h=prf(e,H,m);vec3 fb=vec3(.02,.019,.02);vec2 ep=vec2(w.x*17.,(abs(e.y)-H.y-m*.16)/(m*.14));float bar=step(abs(ep.y),.5)*step(.45,h2(vec2(floor(ep.x*2.),id.y+7.)))*step(.45,h2(vec2(floor(ep.x/6.),id.y+3.)));fb+=vec3(.72,.7,.64)*bar;
 vec3 pg=vec3(.93,.925,.9);fb=mix(fb,pg,h.x);float st=abs(e.y)-H.y-m;fb=mix(fb,pg*(1.-.12*exp(-max(st,0.)*60.)),ss(-me,me,st));vec3 y=mix(fb,x,f);
 /* wax pencil: pressed hard, skipping over the paper, drawn round once and a bit */
 vec2 g=w-tg;float a0=atan(g.y/(H.y+.1),g.x/(H.x+.1)),t=fract((a0+2.3)/6.2832),dr=rg(.38,.6,k)*1.16;float bs=1.;vec3 wx=vec3(.86,.05,.07);float ink_=0.;
 for(int i=0;i<2;i++){float tt=t+float(i);if(tt>dr)continue;float rr_=1.+.035*sin(tt*9.+1.)+.05*(tt-.5)+.012*sin(tt*31.),q1=length(g/(H+vec2(.12,.13)))-rr_,wd=.055*(.8+.35*sin(tt*13.+2.));float dd=abs(q1)*min(H.x,H.y)*1.;float gn_=N(w*26.)*.55+N(w*70.)*.45;ink_=max(ink_,ss(wd,wd*.55,dd)*ss(.2,.42,gn_+.35*ss(wd,0.,dd)));}
 y=mix(y,wx*(.85+.3*N(w*40.)),ink_*.93*ss(.93,.72,in_));
 /* gloss of the photo paper */
 float gl=dot(q,normalize(vec2(1.,.55)))-mix(-1.1,1.2,rg(.1,.9,k));y+=vec3(.95,.97,1.)*(.19*exp(-gl*gl*16.)+.12*ss(.05,.035,abs(gl-.33)))*z;y*=1.-.3*z*ss(.45,1.25,length(q));c=y;`));

/* iron salts on watercolour paper: sun, then water */
flm('sunprint','Sun Print',2.8,G(`
 vec2 H=hs();float ex=eio(rg(0.,.24,k)),bu=eio(rg(.2,.4,k)),wr=rg(.4,.72,k),co=rg(.68,.97,k),md=ex*ss(1.,.82,k);
 float pg=N(q*90.)*.5+N(q*210.)*.5;vec2 gp=gN(q*60.);
 /* the coat was brushed on, so its edge is ragged */
 float ed=min(H.x-abs(q.x),H.y-abs(q.y)),br=.018+.055*N(vec2((H.x-abs(q.x)<H.y-abs(q.y)?q.y:q.x)*13.,3.))+.02*N(q*50.),ct=mix(1.,ss(br,br+.012,ed),md);
 float fy=mix(-H.y-.35,H.y+.3,eio(wr)*.6+wr*.4),wx=.11*(F(vec2(q.x*2.2,k*1.6))-.5)*2.+.03*sin(q.x*9.+k*12.),v=q.y-fy-wx,run=ss(.36,.44,k)*ss(.8,.68,k);
 vec2 wn=gN(vec2(q.x*7.,q.y*3.-k*14.)),rf=wn*.007*ss(.0,-.3,v)*run+vec2(0.,.03)*exp(-abs(v)*26.)*run;
 vec3 x=at_(A,q+rf,0.),y=at_(B,q+rf,0.);float la=ss(.05,.95,L(x)),lb=ss(.02,.96,L(y));
 vec3 pap=vec3(.955,.945,.905)*(.95+.07*pg),raw=vec3(.8,.84,.61),deep=vec3(.015,.095,.27),mid=vec3(.09,.32,.58);
 #define PRU(d) mix(pap,mix(mid,deep,ss(.35,1.,d)),ss(0.,.62,d))
 /* A bleaches to yellow green, then goes blue with its shadows left white */
 vec3 su=mix(raw*(.86+.3*la),pap*vec3(.98,1.,.8),.32);vec3 s1=mix(x,su,ex)+vec3(1.,.93,.6)*.3*sin(ex*PI)*exp(-dot(q-vec2(.2,-H.y),q-vec2(.2,-H.y))*.8);
 float dA=sat(.25+.85*la+(N(q*4.)-.5)*.25);vec3 s2=PRU(dA);float bt=ss(.0,1.,bu*1.5-(1.-la)*.5+(N(q*3.+k)-.5)*.3);vec3 old=mix(s1,s2,ct*bt);old=mix(old,mix(s1,pap,bu),1.-ct);
 float dB=sat(1.04-lb+(N(q*5.+9.)-.5)*.1);vec3 nw=PRU(dB*(.8+.3*pg));nw=mix(pap,nw,ct);
 c=mix(nw,old,ss(-.02,.02,v));c+=(gp.x+gp.y)*.012*md;
 /* running water */
 float wt=ss(.0,-.05,v)*ss(-.85,-.1,v)*run;c+=vec3(.8,.92,1.)*(pow(sat(.5+wn.y*.32+wn.x*.25),5.)*.9*wt+.55*exp(-pow((v+.012)*70.,2.))*run);c*=1.-.35*exp(-pow((v-.02)*40.,2.))*run;c=mix(c,c*vec3(.8,.9,1.),wt*.5);
 /* and the real colours come through like a wash */
 float cw=ss(0.,.3,co*1.45-F(q*2.6+2.)*.95-.12);vec3 tint_=mix(y,y*mix(vec3(1.),vec3(.8,.92,1.12),.8),1.-ss(.5,1.,co));c=mix(c,mix(pap*.98,tint_,mix(1.,ct,ss(1.,.4,co))),cw);`));

/* wet plate: collodion poured over black metal, silver on top */
flm('tintype','Tintype',2.8,G(`
 vec2 H=hs();float po=rg(0.,.42,k),ap=eio(rg(.27,.54,k)),bk0=rg(.7,.97,k),pl=ss(1.,.8,k);vec2 dir=normalize(vec2(.42,1.));float M=dot(H,dir)+.3;
 vec2 p=q;float s=dot(p,dir),t=dot(p,vec2(-dir.y,dir.x)),fg=.2*(F(vec2(t*2.1+3.,k*.7))-.5)*2.+.045*sin(t*11.+k*5.);float v=s-mix(-M,M+.1,eio(po)*.45+po*.55)-fg;
 vec3 x=a(uv),y=b(uv);float th=ss(0.,-.09,v)*(1.-ss(.35,.7,k)),bd=exp(-pow((v+.045)*23.,2.));
 /* bare edge and thumb marks, where the liquid never reached */
 float ed=min(H.x-abs(q.x),H.y-abs(q.y)),wv=.022+.05*N(vec2(atan(q.y,q.x)*3.2,1.))+.03*N(q*7.),co=ss(wv,wv+.022,ed);vec2 cr=(H-.03)*vec2(-1.,1.);float cn=ss(.17,.13,length((q-cr)*vec2(1.,.9))+.03*N(q*20.));co*=1.-cn;
 float rid=0.;for(int i=0;i<2;i++){vec2 o=i==0?cr+vec2(.13,-.17):(H-vec2(.12,.1))*vec2(1.,-1.),z=rot(i==0?.6:-.5)*(q-o);float r=length(z*vec2(1.3,1.));rid+=ss(.085,.05,r)*(.5+.5*sin((r+.016*N(z*24.))*520.+3.*sin(z.x*30.)));}
 float lb=ss(.02,.9,L(y)),sv=pow(lb,.92);vec3 met=vec3(.055,.045,.04)+vec3(.88,.82,.725)*sv;
 float sw=N(vec2(t*5.+N(q*2.)*2.,s*1.2)),sc=0.;met*=.84+.3*sw;for(int i=0;i<4;i++){float f=float(i);vec2 z=rot(h1(f+3.)*2.6)*(q-(vec2(h1(f),h1(f+6.))-.5)*1.5*H);sc+=ss(.0022,.0004,abs(z.y+.02*sin(z.x*4.+f)))*ss(.42,.1,abs(z.x))*step(.35,N(vec2(z.x*30.,f)));}
 vec3 pv=vec3(.075,.062,.055)*(1.+.5*N(q*vec2(6.,60.)));met=mix(pv,met,mix(0.,co,1.));met+=vec3(.5,.45,.38)*exp(-pow((ed-wv-.01)*75.,2.))*.35;met+=vec3(.62,.58,.52)*rid*.17;
 vec2 dg=q*42.,di=floor(dg),dh=h22(di);met=mix(met,vec3(.02),step(.955,dh.x)*ss(.3*dh.y+.05,.02,length(fract(dg)-.5)));met+=sc*.42*(.4+sv);
 /* the plate tips in the light */
 float gl=dot(q,normalize(vec2(1.,-.45)))-mix(-1.2,1.3,rg(.4,.86,k));met+=vec3(.78,.8,.86)*(exp(-gl*gl*9.)*.24+exp(-pow((gl-.36)*15.,2.))*.1)*(.55+.6*sw);
 vec3 dk=vec3(.05,.024,.012)*(1.+.8*N(vec2(t*6.,s*2.-k*5.)));vec3 plate=mix(dk,met,ap*ss(.0,.25,ap*1.25-(1.-sv)*.25));
 /* syrup: clear amber where it's thin, almost black behind, one long highlight on its lip */
 vec3 am=at_(A,q-dir*.03*exp(-abs(v+.03)*20.),1.)*mix(vec3(1.),vec3(.5,.31,.15),ss(.006,-.05,v));vec3 z0=mix(am,plate,ss(-.06,-.46,v));z0*=1.-.4*bd;
 vec2 gv=gN(vec2(t*4.,s*2.2-k*5.));z0+=vec3(.95,.95,.92)*(.7*exp(-pow((v+.022+.012*gv.x)*95.,2.))+.3*exp(-pow((v+.085+.03*gv.y)*42.,2.)))*(1.-ss(.36,.46,k));z0+=vec3(.85,.82,.78)*pow(sat(.5+gv.x*.3+gv.y*.2),7.)*.35*th;
 x*=1.-.45*exp(-max(v,0.)*17.)*step(.005,k);c=mix(z0,x,ss(-.003,.003,v));
 vec3 mo=mix(vec3(lb)*vec3(1.05,.99,.88),y,ss(.35,1.,bk0));c=mix(c,mo,ss(0.,.7,bk0+(sv-.5)*.2*sin(bk0*PI)));`));

/* the lamp crosses twice: once to copy A, once to bring B */
flm('copier','Copy Machine',2.4,G(`
 vec2 H=hs();bool wd=H.x>H.y;float M=(wd?H.x:H.y)+.3,s=wd?q.x:q.y,t=wd?q.y:q.x,p1=rg(.03,.45,k),p2=rg(.53,.97,k),e1=mix(p1,eio(p1),.55),e2=mix(p2,eio(p2),.55),X1=mix(-M,M,e1),X2=mix(M,-M,e2),d1=s-X1,d2=s-X2;
 vec3 x=a(uv),y=b(uv);float l=L(x),lo=L(textureLod(A,uv,lv(.05)).rgb),ls=L(textureLod(A,uv,lv(.007)).rgb);
 /* toner: hard black, washed out greys, broken up into tiny grains */
 float n=(l-.5)*1.9+.56+(l-lo)*1.5+(l-ls)*1.4,g=h2(floor(q*330.))*.6+N(q*150.)*.4;float tn=ss(.36,.6,n+(g-.5)*.62);tn=mix(tn,ss(.2,.8,n),.24);
 vec2 dg=q*30.,di=floor(dg),dh=h22(di+3.);tn*=1.-step(.88,dh.x)*ss(.12*dh.y*dh.y+.015,.0,length(fract(dg)-.5-(dh.yx-.5)*.7));vec2 d3=q*105.,i3=floor(d3);tn*=1.-step(.955,h2(i3+9.))*ss(.32,.1,length(fract(d3)-.5))*.8;
 tn*=1.-.45*ss(.0035,.001,abs(t-H.x*.31+.002*sin(s*30.)))*step(.3,N(vec2(s*8.,2.)))-.16*ss(.02,.0,abs(t+.21))*N(vec2(s*5.,8.));
 float ed=min(H.x-abs(q.x),H.y-abs(q.y));vec3 cp=mix(vec3(.065,.068,.075),vec3(.95,.955,.94),tn);cp*=1.-.75*ss(.035,.0,ed+.02*N(q*12.)-.008)*ss(.06,.2,k);cp*=.95+.08*N(vec2(t*70.,1.));
 float un=ss(1.,.93,k);c=mix(cp,x,ss(-.004,.004,d1));
 /* the glow under the glass: strong at the bar, wider in front of it */
 #define BAR(d,o) (vec3(.9,1.,.91)*(ss(.036,.022,abs(d))*1.25+.8*exp(-abs(d)*(d*o>0.?9.:15.)))+vec3(.35,1.,.6)*.42*exp(-abs(d)*4.6)+vec3(.55,.8,1.)*.35*exp(-pow((abs(d)-.041)*150.,2.)))
 float on1=ss(0.,.03,k)*step(k,.5);if(k<.5){float gr_=ss(.0,.3,d1);c*=mix(1.,.62,on1*ss(0.,.12,k)*gr_);vec2 rf=uv;c+=BAR(d1,1.)*(.38+.75*c)*on1;}
 else{c=mix(cp,y*(1.+.35*exp(-max(d2,0.)*8.)*un),ss(-.004,.004,d2));c+=BAR(d2,-1.)*(.38+.75*c)*un;}
 float fl=exp(-abs(k-.49)*60.);c*=1.-.35*fl;`));

/* the slits really turn: their blur is worked out exactly, so at full speed they melt into an even haze */
flm('zoetrope','Zoetrope',2.5,`float I_(float x,float d){float f=fract(x);return floor(x)*d+clamp(f-.5+d*.5,0.,d);}
`+G(`
 vec2 H=hs();float in_=eio(rg(0.,.2,k)),ou=eio(rg(.79,.98,k)),e=in_*(1.-ou),R0=H.x*1.22,u=mix(q.x,asin(clamp(q.x/R0,-.98,.98))*R0,e)*4.6,op=mix(1.,.27,e);
 float ph=k<.5?26.*pow(k,2.15)*1.6:0.;ph=30.*(k-.5+.38*sin((k-.5)*6.2832)/6.2832*2.);float w=.03+.97*ss(.2,.42,k)*ss(.8,.58,k);
 float X=u+ph,av=(I_(X+w*.5,op)-I_(X-w*.5,op))/w,f=fract(X)-.5;float hz=ss(.55,1.,w);
 /* each slit shows its own slice, squeezed and sliding the other way */
 vec2 p=q;p.x+=f*.085*e*(1.-hz);p.y+=.012*sin(floor(X)*2.4)*e*(1.-hz);float m=ss(.42,.58,k);
 vec3 x=a(uv),y=vec3(0);for(int i=0;i<4;i++){vec2 r=p+vec2((float(i)-1.5)*.012*e*hz,0.);y+=mix(at_(A,r,0.),at_(B,r,0.),m);}y*=.25;
 float lamp=1.18-.55*dot(q/H,q/H)*.5;vec3 wm=mix(vec3(1.),vec3(1.2,.93,.62)*lamp,e);y=mix(y,mix(vec3(L(y)),y,.72),e)*wm;
 /* card outside of the drum, rounded by the light */
 float cs=sqrt(max(1.-pow(q.x/R0,2.),0.)),gr=.8+.4*N(vec2(X*22.,q.y*3.))*(1.-hz);vec3 sl=vec3(.085,.052,.036)*gr*(.35+cs);sl+=vec3(.55,.35,.18)*exp(-pow((q.x+H.x*.45)*3.4,2.))*.13;
 float ed=(exp(-abs(abs(f)-op*.5)*38.))*(1.-hz)*step(op*.5,abs(f));sl+=vec3(1.,.62,.28)*.42*ed;
 float vis=mix(av,pow(av/op,1.)*.8,hz*e);c=mix(sl,y,sat(mix(av,.76,hz*e)));c+=vec3(1.,.7,.36)*.075*hz*e;c*=1.-.28*exp(-abs(abs(f)-op*.5)*30.)*step(abs(f),op*.5)*(1.-hz)*e;
 /* its two rims with brass bands */
 float rm=.095*e,yy=H.y-abs(q.y)+.028*(1.-cs)*e*sign(q.y);vec3 ri=vec3(.075,.045,.032)*(.35+cs)*gr;ri+=vec3(1.,.72,.34)*(.75*exp(-pow((yy-rm+.016)*210.,2.))+.12*exp(-pow((yy-rm*.35)*60.,2.)))*(.25+cs*cs);
 float st=length(vec2((fract(X*.5)-.5)/4.6*2.,yy-rm*.42));ri=mix(ri,vec3(.95,.68,.33)*(.4+.7*cs),ss(.013,.009,st)*(1.-hz));c=mix(c,ri,ss(rm+.0015,rm-.0015,yy)*step(.002,rm));`));

/* the end of one reel and the start of the next, on the same bare lamp */
flm('runout','End of Reel',2.6,G(`
 vec2 H=hs();float in_=eio(rg(0.,.1,k)),ca=rg(.62,.9,k),Z=mix(1.,.86,in_*(1.-eio(rg(.84,.97,k)))),m=.105,f0=floor(k*60.),ch=exp(-rg(.6,1.,k)*5.)*step(.52,k);
 vec2 ji=vec2((h1(f0)-.5)*.012,(h1(f0+7.)-.5)*.022)*(ss(.04,.16,k)*step(k,.42)*.8+ch*2.2);float W=2.*H.x;
 vec2 p=(q+ji*ss(.97,.9,k))/Z;float g1=rg(.1,.42,k),X1=(W+.9)*g1*g1*(1.6-.6*g1)*1.02;
 float t2=rg(.54,.9,k),stp=1.-exp(-5.5*t2)*(1.+.0*t2);stp=stp/(1.-exp(-5.5));float X2=(W+.75)*(1.-stp)+.05*exp(-ca*7.)*sin(ca*42.)*step(.62,k);
 /* bare lamp: hot middle, dust, one hair */
 float r=length(q),bz=.97+.03*sin(k*170.);vec3 la=mix(vec3(1.,.985,.93),vec3(1.,.77,.42),ss(.1,1.15,r))*bz*(1.05-.22*r);la=mix(la,vec3(.42,.24,.1),hai(q+vec2(.004*sin(k*90.),0.),H,2.)*.72);c=la;
 vec2 pg=q;float ga=bx(q,H*.0+hs(),.05);
 for(int i=0;i<2;i++){bool A1=i==0;if(A1?k>.6:k<.5)continue;float X=A1?-X1:X2;
  /* the loose end whips past a few more times */
  float fl=0.;if(A1&&k>.36){float z=rg(.36,.58,k);X=-(W+.9)+(.42+.68*abs(sin(z*12.5)))*(1.-z*.3);fl=1.;}
  vec2 u=p-vec2(X,0.);float bend=A1?ss(.05,.38,k)*(fl>0.?.32:.12):.07*(1.-stp);u.x+=bend*u.y*u.y*sign(X)*-1.+(fl>0.?.1*sin(u.y*4.+k*60.):0.);
  float raw=.055*(F(vec2(u.y*6.,A1?2.:8.))-.5)*2.+.02*(N(vec2(u.y*42.,3.))-.5)+(A1?.06*u.y:0.);float en=A1?u.x-(H.x+.33+raw):-(u.x+H.x+.34+raw*.35);
  float d=bx(u,H,.02),ho=0.;vec2 h=prf(u,H,m);float ou=abs(u.y)-H.y-m;float bl_=A1?min(X1*.05*step(k,.36)+fl*.06,.05):(1.-stp)*.06;
  vec3 x=vec3(0);for(int j=0;j<5;j++){vec2 v=u+vec2((float(j)-2.)*.5*bl_,0.);x+=A1?at_(A,v,0.):at_(B,v,0.);}x/=5.;
  float ag=in_*ss(1.,.86,k);vec3 w=mix(x,(mix(vec3(L(x)),x,.86)*1.06+.03)*vec3(1.07,1.,.86),ag);w+=clu(u,k*46.)*.13*ag;
  vec3 fb=vec3(.07,.042,.028);
  /* the leader: dark, scribbled on, with a cross */
  vec2 z=A1?u-vec2(H.x+.17,0.):u+vec2(H.x+.17,0.);float cx=min(abs(z.x+z.y*.5),abs(z.x-z.y*.5));fb+=vec3(.95,.86,.66)*ss(.0085,.004,cx)*step(abs(z.y),.17)*.8;fb+=vec3(.8,.72,.5)*ss(.004,.0015,abs(u.x-(A1?H.x+.06:-H.x-.06)))*step(abs(u.y),H.y)*.35;
  vec3 y=mix(fb,w,ss(.0015,-.0015,d));y+=la*.12*exp(-abs(en)*26.);y+=la*exp(-pow(max(-en,0.)*130.,2.))*.7;float al=ss(.0025,-.0025,en)*(1.-ss(-.002,.002,ou))*(1.-h.x*step(H.y,abs(u.y)));
  c*=1.-.32*exp(-max(max(en,ou),0.)*20.);c=mix(c,y,al);}
 float ex=ss(.2,.4,k)*ss(.72,.55,k);c+=la*.1*ex;c*=1.-.45*in_*ss(1.,.86,k)*ss(-.05,.012,bx(q,H,.09));`));
// ================= SKY, WEATHER & FLAME =================
const SK=`/* pinprick stars that twinkle with t. n = how close together */
float sta(vec2 p,float n,float t){vec2 g=p*n,i=floor(g),r=h22(i+5.);float s=.05+.09*r.x*r.x;return step(.66,h2(i+2.))*ss(s,0.,length(fract(g)-.5-(r-.5)*.7))*(.45+.55*r.y)*(.72+.28*sin(t*14.+r.x*40.));}
/* a picture at night: dark, blue, the lights kept */
vec3 ngt(vec3 x){float l=L(x);return mix(vec3(l),x,.42)*vec3(.17,.25,.46)*(.35+.9*l)+vec3(.006,.012,.035);}
/* a line from a to b: distance, and how far along it */
vec2 sgm(vec2 p,vec2 a,vec2 b){vec2 e=b-a;float t=sat(dot(p-a,e)/(dot(e,e)+1e-6));return vec2(length(p-a-e*t),t);}
`,sky=(id,name,dur,src)=>flm(id,name,dur,SK+src);

/* four curtains sink over the frame one after another. Each has a sharp foot, long rays above it, and clip B behind it */
sky('aurora','Northern Lights',2.9,`
/* x: light of the curtain, y: height above its foot, z: 1 above the foot */
vec3 cur(vec2 q,float i,float dn,vec2 H){float s=i*7.3,t=k*2.3;float fo=.2*sin(q.x*2.1+s+t*1.7)+.085*sin(q.x*5.3-t*2.6+s*2.)+.03*sin(q.x*12.+t*5.+s);
 float y=mix(-H.y*(.62-.2*mod(i,2.)),H.y+.75,dn)+fo-q.y;float u=q.x+.2*sin(q.x*3.1+s+t)+.07*sin(q.y*2.4+s)+.1*y;
 float ry=.34+.5*N(vec2(u*15.+s,t*1.5))+.55*pow(N(vec2(u*46.,s+t*2.)),2.)+.22*N(vec2(u*130.,s));ry*=.5+.9*N(vec2(q.x*2.2-t*1.2,s+3.));
 return vec3(ss(-.012,.045,y)*exp(-max(y,0.)*(3.1+.7*mod(i,3.)))*ry,y,ss(-.02,.16,y));}
`+G(`
 vec2 H=hs();float dk=eio(rg(0.,.2,k)),li=eio(rg(.74,.98,k)),e=ss(.02,.2,k)*(1.-ss(.76,.95,k)),m=0.;vec3 au=vec3(0);
 for(int j=0;j<4;j++){float i=float(j);vec3 v=cur(q,i,eio(rg(.2+.075*i,.6+.085*i,k)),H);float h=sat(v.y*1.35+.12*sin(q.x*3.+i));
  vec3 co=mix(vec3(.05,.95,.33),vec3(.04,.6,.4),ss(.0,.3,h));co=mix(co,vec3(.42,.08,.8),ss(.16,.62,h));co+=vec3(.75,.05,.4)*exp(-abs(v.y)*34.)*.4;au+=co*v.x*(.74-.07*i);m=max(m,v.z*(.42+.21*i)*step(.2+.075*i,k));}
 m=max(m,ss(.66,.8,k));float sm=lv(.03)*e;vec3 x=a(uv),y=b(uv);vec3 z=mix(x,ngt(x),dk);
 vec3 yn=mix(ngt(y)*1.25+y*au*1.5,y,li);z=mix(z,yn,m);float up=ss(.35,-.55,q.y/H.y);
 z+=vec3(.8,.9,1.)*(sta(q+k*.02,15.,k)+.7*sta(q-k*.015+4.,31.,k))*e*up*(1.-.6*sat(L(au)));
 vec3 pic=mix(x,y,m);z+=au*(.8+.35*L(pic))*e;z+=vec3(.012,.06,.045)*e*(.6+.4*sin(k*11.+q.x*2.));z+=gn()*.035*e;c=z;`));

/* golden hour, pink dusk, night and dawn, each with its own light and the sun really going down */
sky('daynight','Day to Night',3.1,G(`
 vec2 H=hs();float go_=ss(0.,.13,k),du=eio(rg(.14,.31,k)),ni=eio(rg(.28,.43,k)),m=eio(rg(.44,.56,k)),dw=rg(.56,.97,k);
 vec3 x=a(uv),y=b(uv),p=mix(x,y,m);float l=L(p),yy=(q.y/H.y)*.5+.5;
 vec2 S=vec2(mix(-.42,-.2,rg(0.,.4,k))*H.x*2.,mix(-H.y*.8,H.y*1.25,ei(rg(0.,.4,k)*.62+.38)));float ds=length(q-S);
 /* gold: low light from the side of the sun, the far side falls into warm shade */
 vec3 gd=p*mix(vec3(1.35,1.02,.6),vec3(.95,.72,.6),sat(ds*.62));gd=(gd-.5)*1.08+.52;
 vec3 pk=mix(vec3(l),p,.72)*mix(vec3(.66,.42,.82),vec3(1.25,.62,.52),sat(yy*1.1))+vec3(.16,.045,.11)*(.4+.8*yy);
 float lm=ss(.6,.95,L(textureLod(A,uv,lv(.012)).rgb)*(1.-m)+L(textureLod(B,uv,lv(.012)).rgb)*m);
 vec3 nt=ngt(p)*1.25+mix(p,vec3(1.,.72,.36),.6)*lm*.28;
 c=mix(x,gd,go_);c=mix(c,pk,du);c=mix(c,nt,ni);
 /* streaks of cloud hurry past, lit by the hour */
 float cl_=ss(.5,.86,F(vec2(q.x*1.5-k*5.5,q.y*4.6+.5*q.x)+3.))*ss(.95,.1,yy)*go_*(1.-ss(.5,.78,k));vec3 cc=mix(vec3(1.,.8,.5),vec3(1.,.42,.46),du);cc=mix(cc,vec3(.08,.11,.24),ni);c=mix(c,cc,cl_*.5);
 float su=go_*(1.-ni);c+=vec3(1.,.93,.75)*(.55*ss(.1,.03,ds)+.45*exp(-ds*ds*90.))*su*(1.-.55*cl_)*mix(1.,.7,du)+mix(vec3(1.,.66,.25),vec3(1.,.3,.22),du)*(.62*exp(-ds*3.6)+.22*exp(-ds*1.2))*su;
 /* night: stars above, and little lamps out of focus below */
 float en=ni*(1.-ss(.6,.74,k)),up=ss(.72,.1,yy)*(1.-ss(.45,.75,l)*.7);c+=vec3(.82,.9,1.)*(sta(q+k*.05,14.,k)*1.25+.8*sta(q+k*.05+9.,29.,k))*en*up;
 for(int j=0;j<2;j++){float f=float(j);vec2 g=q*(5.2+3.4*f)+f*3.3,i=floor(g),r=h22(i+f*17.+1.);float r0=.13+.17*r.x,d=length(fract(g)-.5-(r-.5)*.4),on_=step(.62,h2(i+f*9.+4.))*ss(r.y*.09,r.y*.09+.03,k-.33)*ss(.45,.85,yy);
  vec3 t=mix(vec3(1.,.62,.24),mix(vec3(1.,.86,.6),vec3(.55,.75,1.),step(.8,r.y)),r.x);c+=t*on_*en*(ss(r0,r0*.86,d)*.34+ss(r0*.14,0.,abs(d-r0*.9))*.2);}
 /* dawn climbs from the horizon */
 float v=(1.-yy)+.06*sin(q.x*3.+1.)+.03*sin(q.x*7.),fr0=dw*1.75,d1=ss(0.,.42,fr0-v),ed=exp(-pow((fr0-v-.12)*3.4,2.))*ss(0.,.12,dw)*(1.-ss(.75,1.,dw));
 float wa=1.-ss(.55,1.,dw);vec3 da=mix(y,y*vec3(1.3,.98,.72)+vec3(.09,.035,.01),wa);c=mix(c,da,d1);c+=mix(vec3(1.,.36,.3),vec3(1.,.72,.34),sat(yy+.2))*ed*.46;
 vec2 e2=q-vec2(H.x*.25,H.y*(1.12-.5*dw));c+=vec3(1.,.7,.34)*exp(-length(e2)*2.1)*.55*ss(0.,.25,dw)*wa;`));

/* the frame comes apart into seeds along a ragged front, each one keeping the colour of the place it left */
sky('dandelion','Dandelion',2.7,`
/* one floating seed: x = down of its little parasol, y = stalk and seed. p in units of its size, y down */
vec2 sed(vec2 p,float w){vec2 o=p-vec2(0.,.2);float r=length(o),an=atan(o.x,-o.y),n=an*5.4+.5,id=floor(n+.0),hr=h1(id+31.),le=.68+.32*hr,x=(fract(n)-.5+(hr-.5)*.5+.12*sin(r*5.+id))/5.4*r;
 float fa=ss(2.05,1.5,abs(an)),hair=ss(w+.016,0.,abs(x))*ss(le,le*.8,r)*fa,n2=an*8.3,i2=floor(n2),x2=(fract(n2)-.5+(h1(i2+7.)-.5)*.5)/8.3*r;hair=max(hair,.55*ss(w+.012,0.,abs(x2))*ss(.62+.3*h1(i2),.4,r)*fa);
 float st=ss(w+.014,.0,abs(p.x+.05*sin(p.y*3.)))*step(.2,p.y)*step(p.y,.84),se=ss(1.,.6,length(vec2(p.x*14.,(p.y-.9)*6.5)));
 return vec2(sat(hair*(.95-.35*r)+.1*fa*ss(1.,.2,r)+.55*exp(-r*r*130.)),sat(st*.75+se));}
`+G(`
 vec2 H=hs();float M=H.x+.42,X=mix(-M,M+.1,rg(.03,.7,k)),wv=.3*(F(q*2.1+2.)-.5)*2.+.1*(N(q*13.)-.5)+.07*sin(q.y*3.),v=q.x+wv-X;
 float war=ss(.02,.3,k)*(1.-ss(.72,.98,k));vec3 x=a(uv),y=b(uv);
 /* before it leaves, the picture turns to down: tufts with light in them */
 float nr=ss(.34,.0,v)*ss(0.,.06,k);vec2 g0=q*21.+.9*gN(q*5.);g0.x+=h1(floor(g0.y)+3.)*4.;vec2 gi=floor(g0),gr_=h22(gi+3.);vec2 gf=fract(g0)-.5-(gr_-.5)*.7;float ga=atan(gf.y,gf.x),tu=ss(.52,.05,length(gf))*(.62+.38*sin(ga*13.+gr_.x*9.));
 vec3 xc=at_(A,q,2.5);vec3 fl=mix(x,xc*(.55+.75*tu)+tu*tu*.3,nr*.8);y=mix(y,y*vec3(1.03,.97,.86)+vec3(.045,.028,.004),war);
 float go1=h2(gi+9.)*.16;float cut=ss(-.01,.035,v+.1*(N(q*34.)-.5)+(abs(v)<.3?.07*(vor(q*17.).x-.2):0.)-.02);c=mix(y,fl,cut);c+=vec3(1.,.9,.7)*.18*exp(-abs(v+.02)*13.)*ss(.0,.08,k)*(1.-ss(.66,.74,k));
 /* a low sun behind it all */
 vec2 S=vec2(H.x*.8,-H.y*.72);c+=vec3(1.,.82,.5)*exp(-length(q-S)*1.7)*.2*war;
 /* seeds: small and many far away, a few big soft ones close by */
 for(int j=0;j<5;j++){float f=float(j),n=j==0?17.:j==1?11.:j==2?7.:j==3?4.2:1.7;float sp=(.62+.24*f),T=k*1.5;vec2 dr=vec2(sp*T,-.2*T*(1.+.25*f)+.035*sin(k*7.+f*2.+q.x*2.));vec2 g=(q-dr)*n+f*5.7;float rw=floor(g.y),of=h1(rw+f*7.)*3.+.35*sin(k*5.+rw*2.);g.x+=of;vec2 i=floor(g),r=h22(i+f*23.),r2=h22(i+f*11.+50.);
  if(r2.y<(j==4?.72:j==3?.5:.12))continue;vec2 o=(i+.5-vec2(of,0.)-f*5.7+(r-.5)*.26)/n+dr;/* where its middle is now */
  float back=X-o.x-.3*(N(o*2.1+2.)-.5)*1.4;/* how far the front has gone past it */ float lf=ss(-.05,.1,back)*ss(1.5+.25*f,.5,back)*ss(0.,.05,k);if(lf<=0.)continue;
  float sz=(.19+.13*r.x)*mix(.5,1.,ss(0.,.25,back));vec2 p=rot(.45*sin(k*6.+r.y*6.28)+(r2.x-.35)*2.2)*(fract(g)-.5-(r-.5)*.26)/sz;p.x/=.62+.38*r2.y;if(dot(p,p)>1.35)continue;
  float bz=j==4?.14:.012+.011*n*.12;vec2 s=sed(p,bz);vec3 tc=at_(A,o-vec2(max(back,0.)*.8,0.),3.);vec3 dn=mix(tc,vec3(1.,.985,.94),.62)*1.12+vec3(.1,.07,.02);float al_=(j==4?.5:.92)*lf;
  c=mix(c,tc*.7*vec3(1.,.82,.62),s.y*al_*.7);c=mix(c,dn,s.x*al_);c+=vec3(1.,.85,.55)*.1*exp(-dot(p,p)*2.4)*al_;}`));

/* one long bank of cloud, seen only by its shadow. It moves as a whole, and the change hides where it is darkest */
sky('cloudshadow','Cloud Shadows',2.4,G(`
 vec2 H=hs(),D=normalize(vec2(1.,.38));float M=dot(H,D)+.62,X=mix(-M,M+.25,k*.55+eio(k)*.45);vec2 w=q-D*X;
 #define CLD(p) (dot(p,D)+.5*(F((p)*1.25+7.)-.5)*2.+.05*(N((p)*7.)-.5))
 float v=CLD(w),e=ss(0.,.07,k)*ss(1.,.93,k);/* v>0 in front: still clip A */
 float bank=ss(-.3,-.08,v)*ss(.5,.16,v);vec2 w2=q-D*(X*1.0);float c2=ss(.4,.66,F(w2*1.5+21.))*ss(.45,.65,v),c3=ss(.52,.74,F(w2*1.4+43.))*ss(-.35,-.6,v)*.8;
 float S=max(bank,max(c2,c3)*.72)*e;float m=1.-ss(-.03,.13,v);vec3 x=a(uv),y=b(uv),p=mix(x,y,m);
 vec3 cool=mix(vec3(L(p)),p,.68)*vec3(.42,.49,.6)+vec3(.0,.004,.014);
 float su=(1.-S)*e,wm=ss(-1.4,-.15,v)*m;vec3 sun=p*(1.+vec3(.1,.04,-.07)*(.45+1.*wm))+vec3(.035,.02,.0)*wm;sun=mix(sun,rich(sun,1.12),wm*.6);
 vec3 z=mix(p,mix(cool,sun,1.-S),e);
 /* light that comes over the edge, and beams slanting down through the gap */
 float ed=exp(-pow((v+.2)*7.,2.))*e;z+=vec3(1.,.82,.48)*(.12*ed*(.4+.9*(1.-L(p))));vec2 b0=rot(-.5)*q;float be=pow(N(vec2(b0.x*4.6-k*2.,1.)),2.)*.7+.3*N(vec2(b0.x*13.-k*3.,4.));
 z+=vec3(1.,.88,.62)*be*.2*ss(-.85,-.22,v)*ss(-.08,-.26,v)*e*ss(1.1,-.4,q.y/H.y);z+=vec3(1.,.95,.8)*mote(q,k*3.)*.12*wm*su;
 c=z;`));

/* every ring of sky holds a few stars. Each is a point of the picture that is drawn out along its circle */
sky('startrails','Star Trails',2.9,G(`
 vec2 H=hs(),C0=vec2(-.06,-.1)*H*2.;float in_=eio(rg(0.,.18,k)),ou=eio(rg(.78,.99,k)),e=in_*(1.-ou),gr0=eio(rg(.06,.5,k)),sh_=eio(rg(.56,.93,k)),A0=2.05*gr0,Z0=2.05*sh_,m=eio(rg(.46,.72,k));
 vec2 d=q-C0;float r=length(d),an=atan(d.y,d.x);
 /* the picture itself, dim, turning with the sky */
 vec3 x=vec3(0);float lm=lv(.03)*e;for(int i=0;i<8;i++){float t=(float(i)/7.-.5)*.2*e;vec2 p=C0+rot(t)*d;x+=mix(at_(A,p,lm),at_(B,p,lm),m);}x/=8.;vec3 z=mix(x,x*vec3(.2,.27,.44)*(.5+.6*L(x))+vec3(.008,.014,.04),e);
 vec3 T=vec3(0);
 for(int j=0;j<3;j++){float f=float(j),n=j==0?30.:j==1?52.:84.,i0=floor(r*n+f*.37),fr0=fract(r*n+f*.37);
  for(int s=0;s<2;s++){float g=float(s),id=i0*3.+g+f*211.,rr0=h1(id+1.),a0=rr0*6.2832,pos=.5+(h1(id+5.)-.5)*.5;float R0=(i0+pos-f*.37)/n,wd=(.17+.2*h1(id+7.))*(j==0?.62:.8);if(abs(fr0-pos)>wd)continue;
   float hd=a0+A0*(.8+.4*h1(id+9.)),tl=a0+Z0*(.8+.4*h1(id+9.))-.0;float u=mod(an-tl,6.2832),ln=max(hd-tl,0.)+.012/max(R0,.05);if(u>ln+.02)continue;
   vec3 ca=at_(A,C0+R0*vec2(cos(a0),sin(a0)),1.),cb=at_(B,C0+R0*vec2(cos(hd),sin(hd)),1.);float br=mix(ss(.3,.95,L(ca)),ss(.3,.95,L(cb)),m);vec3 co=mix(ca,cb,m);co=mix(rich(co,1.7),mix(vec3(1.,.86,.66),vec3(.66,.82,1.),h1(id+3.)),.38);
   float af=ss(ln,ln-.012/max(R0,.08),u)*ss(0.,.05+.12*gr0,u+.02);float hot=exp(-abs(u-ln)*max(R0,.1)*60.);
   T+=co*(.12+1.25*br*(.5+h1(id+4.)))*ss(wd,wd*.25,abs(fr0-pos))*af*(1.+1.1*hot)*(j==2?.75:1.);}}
 z+=T*e*1.1;float ps=length(d);z+=vec3(.9,.95,1.)*(exp(-ps*ps*9000.)+.25*exp(-ps*70.))*e;z*=1.-.3*e*ss(.5,1.2,length(q/H)*.8);z+=gn()*.035*e;c=z;`));

/* the torch runs once round a rounded box. Every spark is a small throw worked out from the moment it left */
sky('torchcut','Torch Cut',3.,`
/* the box, half h big, walked round from its top left corner. s = 0..1 */
vec2 wlk(float s,vec2 h){float P=2.*(h.x+h.y)*2.,t=fract(s)*P;if(t<2.*h.x)return vec2(-h.x+t,-h.y);t-=2.*h.x;if(t<2.*h.y)return vec2(h.x,-h.y+t);t-=2.*h.y;if(t<2.*h.x)return vec2(h.x-t,h.y);t-=2.*h.x;return vec2(-h.x,h.y-t);}
float arc(vec2 p,vec2 h){float P=4.*(h.x+h.y);vec2 g=h-abs(p);if(g.y<g.x){return (p.y<0.?clamp(p.x,-h.x,h.x)+h.x:2.*h.x+2.*h.y+h.x-clamp(p.x,-h.x,h.x))/P;}return (p.x>0.?2.*h.x+clamp(p.y,-h.y,h.y)+h.y:4.*h.x+2.*h.y+h.y-clamp(p.y,-h.y,h.y))/P;}
vec3 hot(float t){return vec3(1.7,.0,.0)*ss(0.,.3,t)+vec3(.0,.75,.0)*ss(.25,.75,t)+vec3(.3,.9,1.3)*ss(.7,1.,t);}
`+G(`
 vec2 H=hs(),h=H-vec2(.1);float in_=eio(rg(0.,.13,k)),K0=.13,K1=.62,cu=rg(K0,K1,k),S=cu*.45+eio(cu)*.55,fa=rg(.645,.88,k),th=1.5*fa*fa*(.75+.25*fa),zo=eio(rg(.8,.985,k)),Z=mix(1.,1.32,zo);
 float jo=exp(-max(k-.645,0.)*40.)*step(.645,k)*.006*sin(k*600.);vec2 p0=q/Z+vec2(0.,jo);float d0=bx(p0,h,.03);
 /* the loose plate leans away from us, hinged on its lower edge */
 vec2 p=p0;float tl=0.;bool pl=true;vec3 y=at_(B,q,0.);if(fa>0.&&d0<0.){float u=h.y-p0.y,dn=cos(th)+(p0.y+.25)*sin(th)/1.5;tl=u/max(dn,.02);p=vec2(p0.x*(1.+tl*sin(th)/1.5),h.y-tl);p.y-=ei(rg(.8,.9,k))*2.;pl=dn>.02&&bx(p,h,.03)<0.;}
 if(pl||d0>=0.){vec2 u=(d0>=0.)?p0:p;vec3 x=at_(A,u,0.);float l=L(x),lx=L(at_(A,u+vec2(.004,.005),1.))-L(at_(A,u-vec2(.004,.005),1.));
  float br=N(vec2(u.x*5.,u.y*230.))*.6+N(vec2(u.x*17.,u.y*90.))*.4,ru=ss(.5,.8,F(u*3.1+5.));vec3 st=mtl(u.x*.8+u.y*.35-.25*sin(k*3.)+th*.8)*vec3(.17,.185,.21)*(.55+.75*br);st*=.6+.85*l;st+=lx*vec3(.5,.55,.62)*.9;st=mix(st,st*vec3(1.1,.72,.5)+vec3(.02,.006,0.),ru*.6);
  x=mix(x,st,in_);
  /* how long ago the torch was here */
  float s=arc(u,h),db=abs(bx(u,h,.03)),ag=(S-s)*1.6,cut=step(0.,ag)*step(K0,k),co=exp(-max(ag,0.)*3.2)*(1.-ss(.66,.86,k)*.8);
  float wo=.0035*(N(u*46.)-.5)*2.,gap=ss(.0085,.0055,db+wo);x+=hot(sat(co*1.05))*cut*(exp(-db*46.)*.55+exp(-db*150.)*.6);x=mix(x,x*vec3(.4,.42,.6),cut*exp(-pow((db-.034)*48.,2.))*.6);
  x=mix(x,mix(vec3(.012),hot(co),.35+.65*co),gap*cut);x+=vec3(1.,.4,.1)*cut*ss(.007,.002,abs(db-.011+wo))*(.25+.8*co);
  /* the light of the arc on the metal */
  if(k>K0-.02&&k<K1+.02){vec2 to=u-wlk(S,h);float r=length(to);x+=(vec3(.6,.78,1.)*.55/(1.+90.*r*r)+vec3(1.,.55,.2)*.2*exp(-r*3.4))*(.5+br)*(.85+.15*sin(k*420.));}
  x*=1.-.55*sat(th*.8)*step(d0,0.);x*=mix(1.,1.-.4*ss(.4,1.1,length(q/H)*.75),in_);if(d0>=0.){float rm=ss(.0,.012,d0)*1.;x=mix(x*.4+hot(.45*(1.-ss(.62,.9,k)))*.8,x,mix(1.,rm,ss(.64,.68,k)));}c=x;}
 else{float sd=exp(d0*9.)*(1.-zo);c=y*(1.-.6*sd)*mix(.62,1.,ss(.66,.86,k));c+=vec3(1.,.36,.08)*.5*exp(d0*22.)*(1.-ss(.66,.9,k));}
 /* sparks: each leaves the torch, falls, bounces once on the lower edge and dies */
 vec3 sp=vec3(0);float NW=.36;for(int i=0;i<36;i++){if(k<K0||k>K1+.14)break;float f=floor(k*340.)-float(i),tb=f/340.,t=(k-tb)/(.05+.09*h1(f+21.));if(tb<K0||tb>K1)continue;if(t<0.||t>1.)continue;float cb=rg(K0,K1,tb),sb=cb*.45+eio(cb)*.55;vec2 o=wlk(sb,h);float an=-1.57+(h1(f+3.)-.5)*3.6,sp0=.35+1.2*h1(f+7.);vec2 V=vec2(cos(an),sin(an)*.9)*sp0;float t2=max(t-.09,0.);
  vec2 P1=o+V*t*NW+vec2(0.,.5*t*t),P0=o+V*t2*NW+vec2(0.,.5*t2*t2);float fl=H.y-.02;if(P1.y>fl)P1.y=fl-(P1.y-fl)*.4;if(P0.y>fl)P0.y=fl-(P0.y-fl)*.4;if(abs(q.x-P1.x)+abs(q.y-P1.y)>.3)continue;vec2 g=sgm(q,P0,P1);if(g.x>.09)continue;float w=.003+.0035*h1(f+9.);
  sp+=mix(vec3(1.,.42,.08),vec3(1.,.92,.7),(1.-t)*g.y)*(ss(w,w*.2,g.x)*2.2+.0016/(g.x*g.x*30.+.0016)*.3)*(1.-t*t)*g.y*(.55+.45*sin(t*70.+f*3.));}
 c+=sp;
 if(k>K0-.01&&k<K1+.015){vec2 to=p0-wlk(S,h);float r=length(to),fl=.86+.14*sin(k*520.)+.1*sin(k*911.),an=atan(to.y,to.x);c+=(vec3(1.,.97,.9)*exp(-r*r*2600.)*2.+vec3(.55,.75,1.)*exp(-r*17.)*.9+vec3(1.,.55,.2)*exp(-r*5.5)*.28+vec3(.8,.9,1.)*pow(abs(cos(an*3.+k*60.)),60.)*exp(-r*12.)*.6)*fl*ss(K0-.01,K0+.01,k)*ss(K1+.015,K1,k);}
`));

/* the frame is wound onto a turning column: what is near it is pulled thin, what is far is still flat */
sky('twister','Twister',2.6,`float ax(float y,float t,float H){float v=(y/H)*.5+.5;return .1*sin(v*3.1-t*9.)*(1.-v*.2)+.035*sin(v*8.-t*17.);}
`+G(`
 vec2 H=hs();float pu_=eio(rg(.02,.55,k)),ex=rg(.6,.97,k),X=mix(0.,H.x+.75,ex*ex*(1.6-.6*ex))-.05*sin(ex*6.28),v=(q.y/H.y)*.5+.5;
 float gw=eio(rg(.06,.34,k)),w=mix(.34,.055,pow(sat(v),.62))*(1.+.14*sin(v*17.-k*46.)+.1*(N(vec2(v*8.-k*12.,2.))-.5))*mix(.25,1.,gw);w*=mix(.75,1.15,ss(.5,1.,H.x));
 float dx=q.x-X-ax(q.y,k,H.y)*gw,s=clamp(dx/.3,-1.,1.),r=abs(dx);
 /* how much of clip A is still lying flat around the column */
 float Ra=mix(H.x*1.5+.3,.0,pu_)+.2*(1.-pu_)*pu_*4.*(F(vec2(q.y*2.6+s*3.,k*3.))-.5)*2.+.1*pu_*(N(vec2(q.y*14.,k*9.+s))-.5)*4.*(1.-pu_);
 vec3 y=b(uv);float dus=sin(PI*sat(k*1.02)),near=exp(-max(r-w,0.)*3.2)*gw*(1.-ss(.9,1.,k));
 y=mix(y,vec3(L(y))*vec3(.62,.55,.47)+vec3(.05,.04,.03),.55*dus*(1.-ss(.6,.9,k))+.3*near);
 float tu=(1.-ss(w,w+.9,r))*pu_*2.6;vec2 qa=vec2(dx*(H.x*1.5+.3)/max(Ra+.05,.12)*(1.)+ax(q.y,k,H.y),q.y+s*tu*.22-tu*.12);qa=mix(q,qa,ss(0.,.12,pu_))+vec2(0.,.02*sin(q.x*9.+k*20.)*pu_);
 float stv=pu_*.09;vec3 x=vec3(0);if(Ra-r>-.01)for(int i=0;i<6;i++){float o=(float(i)/5.-.5);x+=at_(A,qa+vec2(o*stv*(1.+3.*pu_),o*stv*.6*s),pu_*1.6);}x/=6.;x*=1.-.35*pu_*exp(-r*3.);
 float inA=ss(.0,.05,Ra-r);c=mix(y,x,inA);c*=1.-.4*exp(-abs(Ra-r)*20.)*pu_*(1.-inA)*(1.-ss(.5,.58,k));
 /* streams of dust racing round it */
 float ss_=F(vec2(q.x*2.2+q.y*.8,q.y*7.-k*4.)+vec2(k*13.*-s,0.));c=mix(c,vec3(.55,.47,.39),ss(.52,.85,ss_)*.55*(gw*exp(-r*1.5))*ss(1.,.86,k));
 /* the column: colours of clip A smeared round it, lit from the left */
 if(r<w*1.25+.03){float u=clamp(dx/w,-1.,1.),th=asin(u*.98),spn=th/3.1416+v*1.5-k*7.5,ro=N(vec2(spn*3.,v*30.-spn*9.))*.6+N(vec2(spn*11.,v*76.-spn*20.))*.4;vec3 fu=at_(A,vec2((abs(fract(spn*.5)*2.-1.)-.5)*H.x*1.7,q.y+.12*sin(spn*6.)),4.);fu=mix(vec3(L(fu)),fu,.95)*1.05;
 fu=mix(fu,vec3(.5,.43,.36),.32);fu*=(.5+.85*ro)*(.34+.95*pow(sat(cos(th+.55)),1.3));fu+=vec3(.9,.8,.65)*.16*exp(-pow((u+.55)*5.,2.));float ed_=w*(1.+.16*(N(vec2(v*32.-k*34.,s))-.5));c=mix(c,fu,ss(ed_+.012,ed_-.03,r)*gw);}
 /* cloud above it, dust cloud at its foot */
 if(v<.46){float to_=F(vec2(dx*2.6-k*9.,q.y*3.)+5.);c=mix(c,vec3(.36,.33,.32)*(.55+.9*to_),ss(.0,.34,(1.-v*3.2)*.62+to_*.5-r*.62-.2)*gw*.92);}
 if(v>.58){float fo=F(vec2(dx*3.4+s*-k*10.,q.y*4.)+1.);c=mix(c,vec3(.58,.49,.4)*(.5+.95*fo),ss(.0,.35,(v-.8)*2.6+fo*.62-r*1.15-.12)*gw*.95);}
 /* bits flying round */
 for(int i=0;i<14;i++){float f=float(i),vh=fract(h1(f)+k*(.5+.4*h1(f+2.))*-1.),an=h1(f+5.)*6.28+k*(17.+9.*h1(f+8.)),yy=(vh*2.-1.)*H.y,R0=mix(.36,.13,vh)*(1.1+.9*h1(f+3.));vec2 P=vec2(X+ax(yy,k,H.y)+sin(an)*R0,yy+cos(an)*R0*.22);if(cos(an)<-.1&&abs(sin(an)*R0)<mix(.3,.06,vh))continue;if(abs(q.x-P.x)+abs(q.y-P.y)>.08)continue;vec2 z=rot(an*2.3+f)*(q-P);float sz=(.006+.013*h1(f+6.))*(1.25+.5*cos(an));c=mix(c,at_(A,vec2(h1(f+4.)-.5,h1(f+7.)-.5)*H*1.7,3.)*(.5+.4*cos(an)),ss(.002,-.002,bx(z,vec2(sz,sz*(.35+.6*abs(cos(an*3.)))),.001))*gw*ss(.98,.9,k));}
`));

/* birds are drawn on moving grids, and one soft cloud says where they are and how close together */
sky('murmuration','Bird Swarm',3.,`
/* one bird from the side or above: two bent wings and a small body. f = wing beat */
float brd(vec2 p,float f,float w){p.x=abs(p.x);float y=p.y+.42*p.x-(.62+.3*f)*p.x*p.x*1.5;float wi=.17*(1.-p.x*.92);return max(ss(wi+w,wi-w,abs(y-.04))*step(p.x,1.),ss(1.+w*6.,1.-w*6.,length(p*vec2(6.,2.6))));}
`+G(`
 vec2 H=hs();float ti=eio(rg(0.,.2,k))*(1.-eio(rg(.74,.97,k))),t=k*2.6,m=ss(.48,.56,k);
 /* the flock as one body: it pours in from the left, folds, and parts in the middle */
 vec2 w=q+.34*vec2(sin(q.y*2.3+t*2.4)+.5*sin(q.y*4.7-t*3.1),sin(q.x*2.6-t*2.7)*.9);float fo=F(w*1.15+vec2(-t*.75,t*.25));
 float bd=.32*sin(w.y*2.6+t*2.)+.2*sin(w.x*3.4-t*2.5);float inn=mix(H.x+1.05,-H.x-.95,eo(rg(.03,.47,k))),cov=sat((-(inn)+0.*q.x+(H.x-(q.x+H.x))*1.)*1.+0.);
 float fr0=mix(-H.x-.75,H.x+.85,rg(.02,.46,k)),D1=(fr0-q.x+bd*.9+(fo-.5)*1.5);
 float th=eio(rg(.24,.5,k));float dn=ss(-.05,.75,D1)*mix(ss(.34,.62,fo+.1*sin(w.x*5.)),1.,th);
 float op=eio(rg(.56,.97,k)),x0=q.x+.24*sin(q.y*2.2+1.+t)+.12*sin(q.y*5.-t),D2=abs(x0)-(H.x+.55)*op*1.05+(fo-.5)*.65;dn*=mix(1.,ss(-.06,.4,D2),ss(.55,.6,k));
 vec3 x=a(uv),y=b(uv),p=mix(x,y,m);float yy=q.y/H.y*.5+.5;vec3 sk_=mix(vec3(.72,.79,.88),vec3(1.,.86,.72),yy)*(1.02-.1*length(q));vec3 z=mix(p,mix(vec3(L(p)),p,.55)*.42+sk_*.56,ti*.85);
 /* smoke of far away birds behind the ones we can tell apart */
 float far=ss(.42,1.,dn);vec3 ink_=vec3(.055,.06,.085);vec3 mu=mix(ink_,sk_*vec3(.5,.52,.58),.2+.55*ss(.35,.75,F(w*3.1+vec2(-t*1.6,t*.5))));z=mix(z,mu,far*far*.93);z=mix(z,ink_,dn*.12);
 for(int j=0;j<4;j++){float f=float(j),n=j==0?44.:j==1?29.:j==2?18.:9.5;vec2 mv=vec2(t*(.42+.16*f),-t*.1*(1.+f*.3)),b0=q-mv+.05*vec2(sin(q.y*4.+t*4.+f),sin(q.x*5.-t*5.+f*2.));vec2 g=b0*n+f*9.1,i=floor(g),r=h22(i+f*31.);
  float loc=dn;if(r.x>loc*1.25-(j==3?.55:.02))continue;float sz=(.36+.16*r.y)*mix(.7,1.,loc);vec2 u=fract(g)-.5-(r-.5)*.24;u=rot(-.35+.5*sin(q.y*2.+t*2.)+.5*(r.y-.5))*u/sz;float fl=sin(k*95.+r.x*40.+r.y*9.);
  float s=brd(u,fl,.045+.0035*n*(j==0?.9:.6)+(j==3?.05:0.));z=mix(z,j==3?ink_*.8:mix(ink_,sk_*.4,(3.-f)*.12),s*(j==3?.94:.95));}
 c=z;`));

/* fine spray with the sun behind us, so there is a bow in it: red outside, violet inside, a faint one turned over further out */
sky('gardenmist','Garden Mist',2.5,`vec3 bow(float t){vec3 z=vec3(t)-vec3(.8,.52,.2);z/=vec3(.25,.25,.23);vec3 s=exp(-z*z*1.15)*.95;s.r+=.32*exp(-pow((t-.05)*9.,2.));return s*ss(-.12,.06,t)*ss(1.12,.92,t);}
`+G(`
 vec2 H=hs();float M=H.x+.7,X=mix(-M,M+.35,eo(rg(0.,.5,k))*.6+rg(0.,.5,k)*.4),fall=eio(rg(.52,.97,k));
 float n1=F(q*vec2(1.6,2.1)+vec2(-k*4.2,k*1.1)),n2=F(q*vec2(3.6,4.6)+vec2(-k*7.,k*3.)+9.),v=X-q.x+(n1-.5)*1.1;
 float de=ss(-.05,.85,v)*(.35+.95*n1)*(.72+.5*n2);/* it sinks from the top down */ float top=q.y/H.y+1.05+(n1-.5)*1.2-fall*3.;de*=1.-ss(-.35,.5,-top)*ss(.5,.56,k);
 float co=rg(.2,.5,k),r=length(q*vec2(.9,.72)),wh=ss(.0,1.,co*1.75-r*1.1+(n1-.5)*.7)*ss(.99,.0,fall*.0)*(1.-ss(-.3,.6,-top)*ss(.5,.56,k));
 float m=ss(.42,.56,k),e=ss(0.,.08,k)*ss(1.,.92,k);vec3 x=a(uv),y=b(uv);vec2 rf=gN(q*9.+vec2(-k*20.,k*9.))*.004*de*e;x=at_(A,q+rf,0.);y=at_(B,q+rf,0.);
 float sl=q.x*-.4+q.y*.9;vec3 su=mix(vec3(1.,.985,.94),vec3(1.,.93,.78),ss(-.8,.9,sl));vec3 warm=mix(vec3(1.),vec3(1.1,1.02,.86),e);vec3 p=mix(x,y,m)*warm+vec3(.05,.032,.0)*e;
 float mi=sat(de*.4+wh*.92)*e;vec3 ms=su*(.82+.24*n2)*(1.-.09*ss(.2,1.,r));mi=mi*(1.-.12*n2);c=mix(p,ms,mi);
 /* shafts of light through the spray */
 vec2 b0=rot(.62)*q;float be=N(vec2(b0.x*5.,k*2.))*.6+N(vec2(b0.x*14.,3.+k*2.))*.4;c+=vec3(1.,.9,.66)*ss(.45,.95,be)*.2*sat(de*1.2)*(1.-mi)*e;
 /* the bow */
 vec2 bc=vec2(H.x*.12,H.y*.62+.32);float rb=length(q-bc),R1=min(H.x*1.05,.86)+.2,wd=.135,t=(rb-R1)/wd+.5,t2=.5-(rb-R1-.27)/(wd*1.5);float am=e*ss(.1,.75,de+.4*wh)*ss(.12,.34,k)*(1.-ss(.72,.95,k))*ss(.55,-.12,q.y-bc.y)*(.7+.5*n1);
 vec3 bw=bow(t);c=mix(c,c*(.55+.5*L(c))*.94,am*.42*sat(max(bw.r,max(bw.g,bw.b))*1.3));c*=1.-am*.3*sat(max(bw.r,max(bw.g,bw.b)));c+=bw*am*.5+bow(t2)*am*.07;c+=vec3(1.,.97,.9)*.075*am*ss(R1-wd*.4,R1-wd*1.4,rb);
 /* drops: each one a spark when the sun catches it */
 for(int j=0;j<4;j++){float f=float(j),n=9.+f*8.5;vec2 g=rot(.12)*q*n*vec2(1.,.72);g+=vec2(-k*(15.-f*1.5)*(1.+f*.25),-k*k*(13.+3.*f)+f*4.);vec2 i=floor(g),r2=h22(i+f*19.),z=fract(g)-.5-(r2-.5)*.6;z.y*=.72;float s=.045+.06*r2.x*r2.x+.02*(3.-f)*r2.y,d=length(z),tw=.5+.5*sin(k*(50.+40.*r2.y)+r2.x*50.);float on_=step(.42,h2(i+f*7.))*sat(de*1.35)*e;
  c+=(vec3(1.,.97,.88)*ss(s,s*.35,d)*(.35+.9*tw*tw)+vec3(1.,.9,.65)*exp(-d*d*(150.+60.*f))*.26*tw)*on_*(1.-.55*wh);c+=pal(r2.x+.1)*ss(s*1.5,s,d)*ss(s*.7,s*1.1,d)*.22*on_;}
`));

/* one candle: its light is the only light there is, so when it goes everything goes */
sky('candleout','Candle Blown Out',3.1,`
/* the flame around the top of its wick, p.y down, z = how tall, le = how far it leans */
vec4 fla(vec2 p,float z,float le,float t){float y=-p.y/z;float x=p.x-le*y*y*z-.006*sin(y*5.-t*31.)*y;x/=z;float w=.2*pow(sat(y+.06),.5)*pow(sat(1.-y),.82)*1.55;float d=abs(x)-w,in0=step(-.06,y)*step(y,1.);
 float co=ss(.03,-.07,d)*in0;vec3 q3=mix(vec3(1.,.52,.12),vec3(1.,.93,.68),ss(.0,-.13,d));q3=mix(q3,vec3(.95,.45,.14)*.75,exp(-pow((y-.1)*8.,2.)-x*x*230.)*.75);q3=mix(q3,vec3(.2,.38,1.),ss(.14,-.03,y)*.8);return vec4(q3,co);}
`+G(`
 vec2 H=hs();float in_=eio(rg(0.,.15,k)),ou=eio(rg(.82,.98,k)),e=in_*(1.-ou),OFF=.4,ON=.63;float fk=.9+.05*sin(k*71.)+.04*sin(k*127.+2.)+.03*sin(k*211.);
 float cy=H.y*.36+(1.-in_)*.4+ou*.75;vec2 W=vec2(0.,cy);/* top of the wick */
 float bl_=ss(OFF-.07,OFF,k),die=1.-ss(OFF-.012,OFF+.012,k),re=k>ON?spr(rg(ON,ON+.17,k)):0.,z=(.235*(1.-.5*bl_)*die+.235*re)*(.94+.06*fk),le=bl_*die*1.5+.07*sin(k*23.)*(1.-bl_)+.12*exp(-max(k-ON,0.)*30.)*sin(k*90.);
 vec2 Lp=W-vec2(-le*z*.5,z*.45);float r=length((q-Lp)*vec2(1.,.9));
 /* the pool of light: closes in, goes out, opens again */
 float R0=k<OFF+.02?mix(2.7,.47,eio(rg(.05,.33,k))):mix(.1,3.4,ei(rg(ON,.94,k))*.75+rg(ON,.94,k)*.25),po=exp(-pow(r/R0,1.7))*(k<.5?die:sat(re*1.2))*fk*(1.-.42*bl_);
 vec3 p=k<.5?a(uv):b(uv);float l=L(p);vec3 dk=ngt(p)*.3,wm=mix(p,mix(vec3(l),p,.72),.6)*vec3(1.42,.88,.46);float bri=mix(1.,1.32,exp(-r*3.));vec3 li=mix(p,wm*bri,k<.5?in_*.92:1.-ss(.74,.97,k));
 c=mix(dk,li,sat(po*1.12));c=mix(k<.5?p:p,c,k<.5?in_:1.-ou);c+=vec3(1.,.5,.16)*(.2*exp(-r*4.)+.05*exp(-r*1.6))*po*e*1.6;
 /* the candle: wax that glows near the flame, a pool on top, a bent wick */
 vec2 u=q-W-vec2(0.,.05);float cw=.115,wob=.006*sin(u.y*17.)+.004*sin(u.y*41.+1.),lt=(k<.5?die:sat(re))*fk;
 float dr=0.;for(int i=0;i<4;i++){float f=float(i),X=(f-1.5)*.058+.012*sin(f*5.);float ln=.08+.15*h1(f+3.);dr=max(dr,ss(.017,.012,length(vec2(u.x-X,max(u.y-ln,0.)*.9)))*step(-.0,u.y));}
 float bo=ss(cw+.002,cw-.002,abs(u.x+wob)-.008*dr)*ss(-.006,.004,u.y-.016*pow(abs(u.x)/cw,2.)+.02);float nx=u.x/cw;
 if(bo>0.){vec3 wx=vec3(.95,.86,.7)*(.09+.1*(1.-nx*nx));wx+=vec3(1.,.56,.22)*(1.15*exp(-max(u.y,0.)*6.5)+.12*exp(-u.y*1.6))*(.62+.38*(1.-nx*nx))*lt;wx*=.88+.12*N(vec2(u.x*20.,u.y*5.));wx+=vec3(1.,.8,.5)*.22*dr*lt*exp(-u.y*4.)*(.5-nx*.5);float rm=exp(-abs(u.y+.014-.016*nx*nx)*190.);wx+=vec3(1.,.82,.5)*.5*rm*lt;wx+=vec3(.32,.4,.55)*.1*(rm+exp(-pow((nx+.75)*7.,2.)));c=mix(c,wx,bo*e);}
 vec2 wk=q-W;float wx_=wk.x-.07*pow(sat((wk.y+.0)/-.05+1.),2.)*0.-.012*sin(wk.y*30.);float wi=ss(.0055,.003,abs(wx_))*ss(-.012,-.006,wk.y)*ss(.046,.04,wk.y);c=mix(c,vec3(.03,.02,.015),wi*e);
 float em=(ss(OFF-.02,OFF+.01,k)*(1.-ss(ON-.09,ON,k)*.85))*ss(ON+.02,ON-.0,k);float de=length(wk-vec2(0.,-.006));c+=vec3(1.,.28,.05)*(1.4*exp(-de*de*16000.)+.35*exp(-de*42.))*em*(.8+.2*sin(k*60.))*e;
 if(z>.004){vec4 f=fla(q-W-vec2(0.,.004),z,le,k);c=mix(c,f.rgb*1.18,f.a*e);c+=vec3(1.,.55,.18)*.36*exp(-length((q-Lp)*vec2(1.,.62))*15.)*sat(z*5.)*e;}
 /* the thread of smoke: it curls more the higher it gets, and opens into a veil */
 float sa=ss(OFF,OFF+.03,k)*(1.-ss(ON+.05,.86,k));if(sa>0.){float y=-(q.y-W.y),ri=(k-OFF)*5.2,gone=max(k-ON,0.)*4.2;float cu=sat(y*1.25);float px=.5*bl_*0.+cu*(.1*sin(y*7.5-k*21.)+.055*sin(y*15.-k*33.+1.)+.13*sin(y*2.7-k*8.));float s=0.;
  for(int i=0;i<3;i++){float f=float(i),X=px+(f-1.)*(.006+.055*cu*cu)*(1.+.7*sin(y*5.-k*13.+f*2.1)),wd=.0032+.017*cu*(.35+.65*abs(sin(y*6.-k*15.+f*1.7)));float d=abs(q.x-W.x-X);s+=exp(-pow(d/wd,2.)*1.2)*(.62-.25*cu)+.12*exp(-d/(wd*3.5+.004));}
  s*=ss(0.,.02,y)*ss(ri,ri-.35,y)*ss(gone-.1,gone+.35,y);vec3 sc=mix(vec3(.5,.56,.68),vec3(1.,.68,.4),sat(re*1.3)*exp(-y*1.6));c+=sc*s*.62*sa*e*(.7+.45*N(vec2(q.x*20.,y*9.-k*30.)));}
 c+=gn()*.03*e;`));
// ================= 3D & UNREAL PLACES =================
const D3=`/* a ray into a box around 0, h = half its size: how far, and the side it meets. -1 = past it */
float ibx(vec3 o,vec3 d,vec3 h,out vec3 n){vec3 m=1./(d+vec3(1e-6)),p=-m*o,e=abs(m)*h,t1=p-e,t2=p+e;float tn=max(max(t1.x,t1.y),t1.z),tf=min(min(t2.x,t2.y),t2.z);n=vec3(0);if(tn>tf||tn<0.)return -1.;n=-sign(d)*step(t1.yzx,t1.xyz)*step(t1.zxy,t1.xyz);return tn;}
/* 1 inside the frame, soft at its edge */
float inn(vec2 p,vec2 H){return ss(.004,-.004,bx(p,H,.004));}
/* a dark hall: a glow on the horizon at height y */
vec3 hall(vec2 p,float y,vec3 t){return vec3(.012,.012,.022)+t*(.2*exp(-abs(p.y-y)*3.2)+.05*exp(-dot(p,p)*1.4));}
`,spc=(id,name,dur,src)=>sky(id,name,dur,D3+src);

/* eight sheets of dots, back to front. A dot belongs to the sheet its light and height put it on, so the view can swing round them */
spc('lidar','Laser Dot Scan',2.9,`
float dep(vec2 m,float t,float l){vec2 u=pu(m);float x=t<.01?L(textureLod(A,u,l).rgb):t>.99?L(textureLod(B,u,l).rgb):mix(L(textureLod(A,u,l).rgb),L(textureLod(B,u,l).rgb),t);return .62*x+.38*u.y;}
`+G(`
 vec2 H=hs();float s1=mix(-H.y-.14,H.y+.14,eio(rg(.0,.27,k))),s2=mix(-H.y-.14,H.y+.14,eio(rg(.73,1.,k)));
 float l5=lv(.05),l2=lv(.018),e=eio(rg(.1,.36,k))*(1.-eio(rg(.62,.84,k))),n=62.;vec2 cam=vec2(.52*sin((k-.12)*7.2),-.16*sin((k-.1)*4.))*e;
 vec3 x=vec3(.006,.01,.026)+vec3(.01,.03,.06)*exp(-dot(q,q)*1.6);
 /* only where the dots are showing */ if(q.y<s1+.02&&q.y>s2-.02)for(int i=0;i<8;i++){float f=float(i),z=(f+.5)/8.-.5,sc=1.+z*.62*e;vec2 p=(q-cam*z)/sc;if(abs(p.x)>H.x||abs(p.y)>H.y)continue;
  vec2 g=p*n;g.x+=.5*mod(floor(g.y),2.);float rd=length(fract(g)-.5);if(rd>.56)continue;vec2 id=floor(g),mm_=id+.5;mm_.x-=.5*mod(id.y,2.);vec2 m=mm_/n;float r=h2(id+3.),t=ss(r*.55,r*.55+.45,rg(.34,.68,k)),jm=t*(1.-t)*4.;
  float d=sat(dep(m,t,l5)+(h2(id+17.)-.5)*(.2*e+1.4*jm));if(int(min(d*8.,7.))!=i)continue;
  float sz=mix(.32,.42+.12*z,e);vec2 u=pu(m);vec3 cc=mix(textureLod(A,u,l2).rgb,textureLod(B,u,l2).rgb,t);
  vec3 tint=mix(vec3(.32,.2,1.),vec3(.1,.95,1.),d);cc=mix(cc*1.45+.03,tint*(.35+1.1*L(cc)),.28*e+.5*jm);cc*=mix(1.,.62+.75*d,e);
  float o=ss(sz,sz-.13,rd);x=mix(x,cc*(1.05-.5*rd),o);x+=cc*.22*exp(-rd*rd*14.)*(1.-o);}
 float near=exp(-abs(q.y-s1)*26.)*step(q.y,s1)+exp(-abs(q.y-s2)*26.)*step(s2,q.y);x+=x*near*1.6;
 vec3 lz=vec3(.25,1.,.85);c=mix(a(uv),x,ss(-.001,.001,s1-q.y));c=mix(c,b(uv),ss(-.001,.001,s2-q.y));
 for(int i=0;i<2;i++){float d=q.y-(i==0?s1:s2),wv=.75+.25*sin(q.x*70.+k*90.);c+=lz*(exp(-abs(d)*330.)*1.3+exp(-abs(d)*24.)*.24*wv);}`));

/* a board of steel pins pushed out by light and dark */
spc('pinart','Pin Art',2.9,G(`
 vec2 H=hs();float n=40.,up=eio(rg(.08,.3,k))*(1.-eio(rg(.76,.95,k))),in_=rg(.0,.24,k)*1.5,out_=rg(.76,1.,k)*1.5;float fl=rg(.56,.86,k)*1.6,dr=rg(.06,.3,k)*1.6;
 vec3 x=vec3(.03,.032,.04)+.02*N(q*90.);float D=length(H),lz=lv(.026);vec2 g0=q*n;float sh=0.,cv_=0.;vec3 pn=vec3(0);
 /* the pins lower down are in front */
 for(int j=-1;j<=2;j++)for(int i=-1;i<=1;i++){float ry=floor(g0.y)+float(j),of=.5*mod(ry,2.);vec2 id=vec2(floor(g0.x-of)+float(i),ry),m=(id+.5+vec2(of,0.))/n,u=mr(pu(m));
  float far=length(m)/D,r=h2(id+3.),t=ss(0.,1.,rg(.34,.62,k)*1.9-far*.55-.35*r);vec3 pc=t<.01?textureLod(A,u,lz).rgb:t>.99?textureLod(B,u,lz).rgb:mix(textureLod(A,u,lz).rgb,textureLod(B,u,lz).rgb,t);
  float lm=ss(.04,.82,L(pc)),ht=(.1+1.25*lm+.35*sin(t*PI)*sin(far*16.-k*50.))*up*.95;
  {vec2 d=g0-m*n-vec2(.42,.5)*(.35+ht);sh=max(sh,ss(.62,.2,length(d)));}
  {vec2 d=g0-m*n+vec2(0.,ht);float mt=max(ss(far-.05,far+.25,dr)*(1.-ss(far-.05,far+.3,fl)),0.);vec3 st=vec3(.74,.77,.83);
   if(abs(d.x)<.16&&d.y>0.&&d.y<ht+.3){float s=d.x/.16;vec3 rod=st*(.12+.75*pow(1.-abs(s+.35)*.7,3.))*mix(.9,.35,sat(d.y/1.1));float o=ss(.16,.12,abs(d.x));pn=mix(pn,mix(pc*(.35+.5*(1.-abs(s))),rod,mt),o);cv_=max(cv_,o);}
   float rr=length(d),R0=mix(.52,.46,up);if(rr<R0){float z=rr/R0;vec3 nn=normalize(vec3(d/R0*.95,sqrt(max(1.-z*z*.88,0.))));vec3 me=st*(.06+(.2+.5*lm)*sat(dot(nn,normalize(vec3(-.45,-.65,.62))))+.62*lm*up+.25*(1.-up))+stu(nn)*(.22+.5*lm);
    vec3 cp=pc*(.66+.55*sat(dot(nn,normalize(vec3(-.45,-.65,.62)))))+stu(nn)*.16;float o=ss(R0,R0-.07,rr);pn=mix(pn,mix(cp,me,mt),o);cv_=max(cv_,o);}}}
 x=mix(x*(1.-.75*sh),pn,cv_);
 float fr=length(q)/D+.06*(N(q*9.)-.5);c=mix(a(uv),x,ss(fr,fr+.22,in_));c=mix(c,b(uv),ss(fr,fr+.3,out_));`));

/* the ground bends up, stands, and comes over our heads. v = distance along the sheet from where the flap begins */
spc('worldfold','World Fold',2.9,`
vec3 grd(sampler2D s,vec2 p,float t,vec2 H){return at_(s,p,max(0.,log2(max(t,1.))*1.5));}
`+G(`
 vec2 H=hs();float Z=1.5;float aa=1.22*eio(rg(0.,.34,k))+.36*eio(rg(.34,.8,k)),af=mix(aa,-1.05,eio(rg(.2,.72,k)));af=mix(af,0.,eio(rg(.68,.99,k)));
 float mv=eio(rg(.62,1.,k)*.94+.06*ss(.62,1.,k)),md=sin(PI*rg(0.,.98,k));vec2 Pf=vec2(mix(.36*H.y*eio(rg(0.,.4,k)),H.y,mv),Z*(1.+.42*md));
 float ph=max(aa-af,0.),rd=.62*ss(0.,.7,ph)*(1.-.75*mv)+.001;vec2 d=vec2(q.y,Z),uf=vec2(-cos(af),sin(af)),nf=vec2(-sin(af),-cos(af)),ua=vec2(-cos(aa),sin(aa)),na=vec2(-sin(aa),-cos(aa));
 vec2 Cn=Pf+nf*rd,Pa=Cn-na*rd;float bt=1e3,v=0.,be=af;int hit=0;
 float t=dot(Pf,nf)/dot(d,nf);if(t>.02){float w=dot(d*t-Pf,uf);if(w>=0.&&w<H.y*2.04+.02){bt=t;v=w;hit=2;}}
 t=dot(Pa,na)/dot(d,na);if(t>.02&&t<bt){float w=dot(d*t-Pa,ua);if(w<=0.){bt=t;v=w-rd*ph;hit=1;be=aa;}}
 float qa=dot(d,d),qb=dot(d,Cn),qc=dot(Cn,Cn)-rd*rd,ds=qb*qb-qa*qc;if(ds>0.){ds=sqrt(ds);for(int i=0;i<2;i++){t=(qb+(i==0?-ds:ds))/qa;if(t<.02||t>bt)continue;vec2 w=(Cn-d*t)/rd;float ang=atan(-w.x,-w.y);if(ang>=af-.002&&ang<=aa+.002){bt=t;v=-rd*(ang-af);hit=3;be=ang;}}}
 float e=ss(0.,.1,k)*(1.-ss(.88,1.,k));vec3 sk=mix(vec3(.86,.72,.66),vec3(.3,.38,.56),sat(.5-q.y/H.y*.5))+.35*vec3(1.,.8,.6)*exp(-dot(q-vec2(.2,.1),q-vec2(.2,.1))*3.);
 if(hit==0)c=sk;else{vec2 pa=vec2(q.x*bt,-v),pb=vec2(q.x*bt,H.y-v);
  /* block by block the lifting ground turns into the other city */
  vec2 ce=floor(pb*7.);float w=v*.42+.22*h2(ce+4.)+.1*abs(pb.x),pr=mix(-.4,2.1,rg(.26,.66,k)),m=ss(0.,.05,pr-w)*(hit==2?1.:max(ss(.72,.8,k),ss(-.09,0.,v)*ss(.3,.36,k)));vec3 x=grd(A,pa,bt,H),y=grd(B,pb,bt,H);
  c=mix(x,y,m);float ed=exp(-abs(pr-w-.03)*22.)*ss(.24,.3,k)*(1.-ss(.62,.68,k))*step(float(hit),3.)*(hit==2?1.:0.);vec2 cf=abs(fract(pb*7.)-.5);c+=vec3(1.,.78,.5)*ed*(.12+.5*ss(.42,.5,max(cf.x,cf.y)));
  vec2 nn=vec2(-sin(be),-cos(be));float li=.5+.62*sat(dot(nn,normalize(vec2(-.75,-.66))));float cr=exp(-abs(v+rd*ph*.5)*3.6)*ss(0.,1.6,ph);float roof=ss(.1,-.9,be)*sat(.3+v*.5);
  c*=mix(1.,li*(1.-.72*cr)*(1.-.5*roof)*1.12,e);float fo=1.-exp(-max(bt-1.15,0.)*.42);c=mix(c,sk,fo*e);float ew=abs(pa.x)-H.x*(1.+.004*e);c+=vec3(1.,.9,.8)*.3*e*ss(-.012*bt,0.,ew);c=mix(c,sk,ss(0.,.004*bt,ew));}
 c=mix(c,rich(c,1.1),e);`));

/* the strip of picture bends round a point under it until its two ends meet */
spc('tinyplanet','Tiny Planet',2.9,G(`
 vec2 H=hs();float ec=k<.5?eio(rg(0.,.4,k)):1.-eio(rg(.6,1.,k)),s1=rg(0.,.62,ec),s2=eio(rg(.34,1.,ec)),ae=2.*H.x/PI,ax=ae/max(pow(s1,1.4),1e-4),ri=ax*mix(1.,.05,s2),yb=mix(H.y,.0,s2),r0=.33;
 float vy=yb-q.y,dy=ri+vy,r=length(vec2(q.x,dy)),th=atan(q.x,dy),h=(q.x*q.x+2.*ri*vy+vy*vy)/(r+ri),g=mix(1.,2.*H.y/(r0-ri*s2),s2);
 float sp=2.*H.x*eio(rg(.24,.76,k)),X=th*ax,hh=h*g;float rr=sat(hh/(2.*H.y));/* round it like a ball */ float bal=mix(hh,2.*H.y*(1.-sqrt(max(1.-rr*rr,0.))*.55-.45*(1.-rr)),s2*.8);
 float fz=log2(max(g*mix(1.,.8,s2),1.));vec2 pa=vec2(X+sp,H.y-bal),pb=vec2(X+sp-2.*H.x,H.y-bal);vec3 x=at_(A,pa,fz*.55),y=at_(B,pb,fz*.55);
 float sw=(th+PI)/(2.*PI)+.05*sin(r*30.),m=ss(0.,.12,rg(.36,.64,k)*1.14-sw);c=mix(x,y,m);c+=vec3(1.,.85,.55)*exp(-abs(rg(.36,.64,k)*1.14-sw-.05)*30.)*.5*ss(.36,.4,k)*ss(.64,.6,k);
 float n0=r/max(r0,1e-3);vec2 ld=normalize(vec2(-.6,-.8));vec3 nn=vec3((q-vec2(0.,yb+ri))/r0,sqrt(max(1.-n0*n0,0.)));float sun=sat(dot(nn,normalize(vec3(ld*.8,.75))));c*=mix(1.,.34+.95*sun,s2);c+=vec3(.45,.7,1.)*pow(sat(n0),6.)*.4*s2*(.3+.9*sun);
 /* the sky it floats in */
 vec2 w=q+vec2(k*.35,0.);float yy=q.y/H.y*.5+.5,cd=ss(.45,.85,F(w*vec2(1.5,3.)+2.));vec3 sk=mix(vec3(.2,.36,.68),vec3(.98,.76,.72),ss(.0,1.05,yy));sk=mix(sk,vec3(1.,.95,.93),cd*.55);sk+=vec3(1.)*sta(q,11.,k)*ss(.5,0.,yy)*.7;
 float of=max(r-r0,0.);sk+=vec3(.75,.88,1.)*exp(-of*13.)*.5*s2;sk*=1.-.22*s2*exp(-pow(length((q-vec2(0.,r0+.2))*vec2(1.,5.))/.26,2.));
 float aa=2./min(R.x,R.y)*g;c=mix(sk,c,mix(1.,ss(2.*H.y+aa,2.*H.y-aa,hh),ss(0.,.06,ec)));`));

/* eight curved screens standing in a ring over a polished floor */
spc('carousel','Screen Carousel',2.8,`
vec3 pics(float id,vec2 l,float bl_,vec2 H,float e){id=mod(id+.5,8.);id=floor(id);float z=id<.5||abs(id-5.)<.5?1.:.62+.2*h1(id);vec2 o=(vec2(h1(id+2.),h1(id+7.))-.5)*(1.-z)*H*1.4;vec3 s=vec3(0);bool isA=id<.5||id==2.||id==3.||id==7.;
 for(int i=0;i<5;i++){vec2 p=l*z+o+vec2(bl_*(float(i)-2.)/5.,0.);float lo=max(0.,lv(abs(bl_)/6.))*step(.004,abs(bl_));s+=isA?at_(A,p,lo):at_(B,p,lo);}return s/5.;}
/* rgb, and how solid it is */
vec4 ring(vec3 o,vec3 d,float zc,float Rr,float P,float sp,float bl_,vec2 H,float e){vec2 oc=vec2(o.x,o.z-zc);float A0=dot(d.xz,d.xz),B0=dot(oc,d.xz),C0=dot(oc,oc)-Rr*Rr,ds=B0*B0-A0*C0;if(ds<0.)return vec4(0);ds=sqrt(ds);vec4 r=vec4(0);
 for(int i=1;i>=0;i--){float t=i==0?C0/(-B0+ds):(-B0+ds)/A0;if(t<=0.||t>14.)continue;vec3 p=o+d*t;float th=atan(p.x,zc-p.z),s=th*Rr+sp,id=floor(s/P+.5),lx=s-id*P;float dd=bx(vec2(lx,p.y),H,.05*e+.001);
  float fo=exp(-max(t-3.6,0.)*.24);if(dd<0.){vec3 v=pics(id,vec2(lx,p.y),bl_,H,e);if(i==1)v=v*.36;float ni=abs(dot(normalize(vec2(p.x,p.z-zc)),normalize(d.xz)));v*=mix(1.,.5+.55*ni,e);v+=e*vec3(.8,.9,1.)*ss(-.014,0.,dd)*.5;v+=e*.09*ss(.3,-.3,lx+p.y*.6)*(i==0?1.:0.);r=mix(r,vec4(v*mix(1.,fo,e),1.),1.);}
  else r.rgb+=vec3(.45,.55,1.)*exp(-dd*24.)*.34*e*fo*(1.-r.a);}
 return r;}
`+G(`
 vec2 H=hs();float e=eio(rg(0.,.27,k))*(1.-eio(rg(.73,1.,k))),P=2.*H.x+.13,Re=8.*P/(2.*PI),Rr=Re/max(e*(.5+.5*e),1e-3);float Z=1.5,u=rg(.2,.8,k),sp=5.*P*(u*u*u*(u*(u*6.-15.)+10.)),ve=30.*u*u*(1.-u)*(1.-u)*P*.052;
 float zn=Z+e*(.85+1.02*H.y),fl=H.y+.07;vec3 o=vec3(0.,-.16*e,0.),d=vec3(q.x,q.y+.16*e*(Z/zn)*.9,Z);vec4 r=ring(o,d,zn+Rr,Rr,P,sp,ve,H,e);
 vec3 bk_=hall(q,.05,vec3(.6,.42,1.1));if(d.y>0.){float t=(fl-o.y)/d.y;vec3 p=o+d*t;vec4 f=ring(vec3(o.x,2.*fl-o.y,0.),vec3(d.x+.008*(N(vec2(q.x*40.,q.y*150.))-.5),-d.y,Z),zn+Rr,Rr,P,sp,ve+.03,H,e);float dp=sat((q.y-.0)/H.y);bk_=mix(bk_*.6,vec3(.02,.02,.034),.5)+f.rgb*(.42-.3*dp);bk_+=vec3(.2,.22,.5)*.1*exp(-abs(length(p.xz-vec2(0.,zn+Rr))-Rr)*3.);}
 c=mix(bk_+r.rgb,r.rgb,r.a);c=mix(c,c+gn()*.02,e);`));

/* tall tiles on shelves. Each one tips forward on its foot, knocks the next, lands and slides off */
spc('dominoes','Domino Fall',2.8,G(`
 vec2 H=hs();float nr=max(2.,floor(2.*H.y/.56+.5)),nc=max(4.,floor(2.*H.x/.2+.5));vec2 ce=2.*H/vec2(nr*0.+nc,nr);float Z=1.7,ey=-H.y*.95-.35,th=.075;vec3 o=vec3(0.,ey,0.),d=vec3(q.x,q.y-ey,Z);
 float bt=1e3,ao=0.;vec3 bc=vec3(0);float op=ss(0.,.05,k);
 for(int j=0;j<4;j++){if(float(j)>=nr)break;for(int i=0;i<10;i++){if(float(i)>=nc)break;float I=float(i),J=float(j),dl=mod(J,2.)<.5?I:nc-1.-I,t0=.04+.56*dl/nc+.07*J+.012*h1(I+J*13.),s=(k-t0)/.15;
  vec3 F0=vec3(-H.x+(I+.5)*ce.x,-H.y+(J+1.)*ce.y,Z);float an=0.,dr=0.;if(s>0.){an=s<1.?1.52*pow(s,2.1):1.52-.13*exp(-(s-1.)*4.)*abs(sin((s-1.)*7.));dr=max(s-1.35,0.);dr=dr*dr*1.1;}
  if(dr>2.6)continue;vec2 sd=q-F0.xy;ao=max(ao,.6*ss(ce.x*1.1,0.,abs(sd.x-.03))*ss(.02,-.05,sd.y)*ss(-ce.y*1.02,-ce.y*.6,sd.y)*ss(1.3,.0,abs(s-.35)));
  F0.y+=dr;F0.z-=dr*.25;float cs=cos(an),sn=sin(an);vec3 uu=vec3(0.,-cs,-sn),ff=vec3(0.,sn,-cs);vec3 mc=F0+uu*ce.y*.5-ff*th*.5,ol=o-mc;vec3 n,lo=vec3(ol.x,dot(ol,uu),dot(ol,ff)),ld=vec3(d.x,dot(d,uu),dot(d,ff));
  float gp=.0025*op+.004*ss(0.,.2,s);float t=ibx(lo,ld,vec3(ce.x*.5-gp,ce.y*.5-gp,th*.5),n);if(t<0.||t>=bt)continue;vec3 p=lo+ld*t;vec2 e2=vec2(ce.x*.5-gp-abs(p.x),ce.y*.5-gp-abs(p.y));float rim=ss(.012,0.,min(e2.x,e2.y));vec3 v;
  if(n.z>.5){vec2 pp=vec2(F0.x+p.x,-H.y+(J+.5)*ce.y-p.y);v=at_(A,pp,0.)*mix(1.,.42,sn);v+=op*(.22*rim*(p.y>0.?1.:.2)+.5*exp(-pow((p.y+p.x*.6-ce.y*(.7-1.5*s))*14.,2.))*ss(0.,.1,s));}
  else if(n.z<-.5){/* the back: ivory with pips */v=vec3(.95,.92,.86)*(.5+.55*sn);vec2 pq=vec2(p.x,abs(p.y)-ce.y*.25)/(ce.x*.27);float hh=floor(h2(vec2(I+sign(p.y)*3.,J))*3.);vec2 a1=hh<.5?vec2(9.):hh<1.5?abs(pq):vec2(abs(pq.x),abs(pq.y));float pi_=min(length(a1-vec2(.72)),hh>1.5?length(pq):9.);if(hh<.5)pi_=length(pq);v=mix(v,vec3(.1,.08,.1)+.25*sat(pq.y*.3+.3),ss(.27,.22,pi_));v=mix(v,vec3(.35,.3,.28),ss(.005,.002,abs(p.y))*step(abs(p.x),ce.x*.38));v+=.35*pow(sat(1.-abs(p.y/ce.y+.3-.5*sn)*2.),6.);v*=1.-.25*rim;}
  else if(abs(n.x)>.5)v=vec3(.6,.57,.53)*(n.x>0.?.55:.8);else v=vec3(.93,.89,.82)*(.86+.14*rim-.12*sat(-p.z/th+.5));
  bt=t;bc=v;}}
 vec3 y=b(uv);c=bt<1e2?bc:y*(1.-ao*.75);`));

/* a picture in a picture in a picture. p is pulled out until it sits between one frame and the next */
spc('droste','Endless Spiral',2.9,G(`
 vec2 H=hs();float o1=eio(rg(0.,.26,k)),o2=eio(rg(.74,1.,k)),lS=mix(6.5,1.02,o1)+o2*5.5,z=rg(.12,.84,k),Zl=3.*(z*z*(3.-2.*z)*.7+z*.3),tw=1.35*sin(PI*rg(.04,.96,k));tw*=tw/1.35;
 float r=length(q)+1e-5,lr=log(r);vec2 p=rot(tw*(lr+.35))*q*exp(-Zl*lS);
 float m=max(abs(p.x)/H.x,abs(p.y)/H.y),n=max(floor(-log(m+1e-12)/lS),0.),sc=exp(n*lS);p*=sc;m*=sc;
 if(m>1.)p=p/m*(2.-min(m,1.9));
 float px=(n-Zl)*lS/log(2.);vec3 x;float lo=max(px,0.);x=n<2.5?at_(A,p,lo):at_(B,p,lo);
 /* a pale frame round every copy, and its shadow on the one it lies on */
 float e=ss(.0,.1,k)*(1.-ss(.9,1.,k)),iS=exp(-lS),fr=(m-iS)/iS;vec2 dd=H-abs(p);float ed=min(dd.x,dd.y)/min(H.x,H.y);float fw=.035;
 x=mix(x,vec3(1.,.985,.96)*(.86+.14*sin(atan(p.y,p.x)*2.+1.)),ss(fw+.006,fw-.006,ed)*e*(n>.5?1.:ss(.1,.25,k)));x*=1.-.62*exp(-max(fr,0.)*6.5)*e*step(iS*.999,m);
 float gl=ss(.5,0.,r)*sin(PI*k);x*=1.-.28*e*ss(.55,1.15,r);x+=vec3(1.,.86,.66)*exp(-r*r*46.)*.55*gl;c=x;`));

/* four layers of needles, each turned along the pull of two poles. They bunch into the lines between them */
spc('ironfilings','Iron Filings',2.8,G(`
 vec2 H=hs();float br=ss(.0,.2,k),al=eio(rg(.12,.36,k)),go_=ei(rg(.56,1.,k)),sw=k*2.6-.6;float W=min(H.x,.75)*.62;vec2 M=rot(sw)*vec2(W,H.y*.22);M*=1.+go_*2.6;vec2 m1=M,m2=-M;
 vec3 pap=b(uv);float op=eio(rg(.2,.5,k));c=pap*mix(.97,1.,ss(.8,1.,k));vec3 sh=vec3(0);float cov=0.,shd=0.;vec3 col=vec3(0);
 for(int j=0;j<5;j++){float f=float(j),n=36.+7.*f;vec2 g=rot(f*.9)*q*n+f*5.3,id=floor(g),r=h22(id+f*19.),r2=h22(id+f*7.+60.);vec2 l=fract(g)-.5-(r-.5)*.24;vec2 w=(id+.5+(r-.5)*.24-f*5.3)/n;w=w*rot(f*.9);
  vec2 d1=w-m1,d2=w-m2;float q1=dot(d1,d1)+.002,q2=dot(d2,d2)+.002;vec2 E=d1/q1-d2/q2;float ps=atan(d1.y,d1.x)-atan(d2.y,d2.x),li=.5+.5*cos(ps*13.),nd=sqrt(min(q1,q2));
  float dens=mix(1.,.2+.95*pow(li,1.6),al)*mix(1.,ss(1.5-1.75*go_,.35-.9*go_,nd)*1.25,ss(.4,.62,k));if(r2.x>dens)continue;
  float an=mix(r.x*6.28,atan(E.y,E.x)+(r.y-.5)*.35,al);vec2 lg=rot(f*.9)*vec2(cos(an),sin(an)),z=vec2(dot(l,lg),dot(l,vec2(-lg.y,lg.x)));float le=.5,wi=mix(.4,.13,al)*(.7+.5*r2.y);
  float dd=bx(z,vec2(le,wi),wi*.9),o=ss(.03,-.03,dd);vec2 z2=z+vec2(-.05,.12);shd=max(shd,ss(.16,-.1,bx(vec2(dot(l-vec2(.1,.16),lg),dot(l-vec2(.1,.16),vec2(-lg.y,lg.x))),vec2(le,wi),wi)));
  vec3 pc=at_(A,w,lv(.014));float gv=L(pc);vec3 mt=vec3(.085,.09,.1)+vec3(.3,.31,.34)*gv*(1.-.45*al)+vec3(.8,.84,.9)*pow(sat(1.-abs(z.y/wi+.35)*1.5),2.)*(.1+.55*pow(abs(cos(an*1.+f+k*5.)),10.));vec3 cc=mix(pc,mt,ss(.04,.34,k-.06*r.x));col=mix(col,cc,o);cov=max(cov,o);}
 vec3 un=mix(a(uv)*.5,pap,op);c=mix(un,c,op);c*=1.-.5*shd*(1.-cov)*(1.-ss(.92,1.,k));c=mix(c,col,cov*(1.-ss(.95,1.,k)));
 float cr=ss(.0,.16,k*1.15-.14*N(q*26.)-.03*length(q)+.02);c=mix(a(uv),c,ss(0.,.11,k-.09*N(q*24.)));`));

/* a height map of the picture as a mesh. We look at it a little from the side */
spc('wireframe','Wireframe Build',2.9,`
float hgt(vec2 p,float t){vec2 u=mr(pu(p));float l=lv(.07),o=0.;for(int i=0;i<4;i++){vec2 w=mr(pu(p+vec2(i%2,i/2)*.07-.035));if(t<.999)o+=L(textureLod(A,w,l).rgb)*(1.-t);if(t>.001)o+=L(textureLod(B,w,l).rgb)*t;}return o*.25;}
`+G(`
 vec2 H=hs();float X=H.x+H.y*.25,s1=mix(-X-.15,X+.15,eio(rg(0.,.26,k))),s2=mix(-X-.15,X+.15,eio(rg(.44,.66,k))),s3=mix(-X-.3,X+.3,eio(rg(.7,1.,k))),xx=q.x+q.y*.25;
 float e=ss(.08,.3,k)*(1.-ss(.72,.95,k)),t=ss(0.,1.,rg(.28,.56,k)*1.7-.35*(q.y/H.y+1.));vec2 V=vec2(.15*sin(k*6.-.6),-.13)*e,p=q;if(e>0.)for(int i=0;i<2;i++)p=q-V*(hgt(p,t)-.45);
 float h=hgt(p,t);vec2 E=vec2(.03,0.);vec2 gd=vec2(hgt(p+E.xy,t)-h,hgt(p+E.yx,t)-h)/.03;vec3 nn=normalize(vec3(-gd*.36,1.));
 /* the mesh */
 vec2 g=p*17.,f=abs(fract(g)-.5),fd=fract(g);float px=17./min(R.x,R.y),ln=min(.5-f.x,.5-f.y),di=abs(fd.x-fd.y)*.707;ln=min(ln,di);float w1=ss(px*1.5+.012,px*.4,ln),gl=exp(-ln*13.);vec2 vt=abs(fract(g+.5)-.5);float nd=ss(.11,.04,length(vt));
 vec3 co=mix(vec3(.12,.45,1.),vec3(.2,1.,.86),ss(.1,.8,h));co=mix(co,vec3(1.,.35,.75),sin(PI*t)*.55);
 vec2 fg=abs(fract(q*4.)-.5);vec3 bk_=vec3(.012,.016,.035)+vec3(.05,.09,.2)*ss(.485,.5,max(fg.x,fg.y))*.6;vec3 wi=bk_+co*(w1*(.32+1.05*h)+gl*.13*(.3+h)+nd*.7*(.3+h));
 /* plain gray clay over it, the wires still faint */
 float la=.24+.8*sat(dot(nn,normalize(vec3(-.5,-.6,.62))))-.12*(1.-h);vec3 cl_=vec3(.62,.63,.66)*la+pow(sat(dot(nn,normalize(vec3(-.3,-.42,.86)))),26.)*.12;cl_=mix(cl_,cl_*.72,w1*.5*(1.-ss(.66,.76,k)));
 vec3 x=mix(wi,cl_,ss(-.12,.1,s2-xx+.05*sin(floor(g.y)*2.)));vec3 fin=mix(b(uv),at_(B,p,0.),e);x=mix(x,fin,ss(-.09,.09,s3-xx));c=mix(at_(A,mix(q,p,1.),0.),x,ss(-.02,.02,s1-xx));if(k<.001)c=a(uv);
 c+=co*exp(-abs(s1-xx)*42.)*.9*ss(0.,.03,k)*(1.-ss(.24,.28,k))+vec3(.5,.9,1.)*exp(-abs(s2-xx)*34.)*.35*ss(.44,.47,k)*(1.-ss(.63,.67,k))+vec3(1.,.9,.72)*exp(-abs(s3-xx)*20.)*.38*ss(.7,.74,k)*(1.-ss(.95,1.,k));`));

/* the picture as thick soft-edged slabs. Each one makes half a turn, with clip B on its back */
spc('zerogravity','Zero Gravity',3.,G(`
 vec2 H=hs();float nx=H.x>H.y*1.2?5.:3.,ny=H.x>H.y*1.2?3.:H.y>H.x*1.2?5.:3.;vec2 ce=2.*H/vec2(nx,ny);float Z=2.1,e=eio(rg(0.,.24,k))*(1.-eio(rg(.76,1.,k))),bt=1e3,tk=.05;vec3 bc=vec3(0),d=vec3(q,Z);float ao=0.;
 vec3 bg=mix(textureLod(A,uv,lv(.4)).rgb,textureLod(B,uv,lv(.4)).rgb,ss(.35,.65,k));bg=mix(vec3(.04,.045,.09),bg*vec3(.42,.45,.62),.6)*(1.1-.5*length(q));bg+=mote(q,k*2.)*.3*vec3(.8,.9,1.);
 for(int j=0;j<5;j++){if(float(j)>=ny)break;for(int i=0;i<5;i++){if(float(i)>=nx)break;vec2 id=vec2(i,j),r=h22(id+3.),r2=h22(id+31.);vec2 C0=-H+(id+.5)*ce;float t=rg(.04+.24*r.x,.7+.25*r.y,k),an=PI*(t*t*(3.-2.*t)),wb=sin(PI*t);
  vec3 C=vec3(C0*(1.+.1*e)+(r-.5)*.2*wb*vec2(1.,1.)+vec2(0.,-.07*wb*(1.+sin(k*8.+r.x*6.))),Z+(.15+.75*r2.x)*wb+.12*e);
  vec2 sq=q-C.xy*Z/C.z;float rd=length(vec3(ce*.5,tk))*Z/(C.z-.3)+.01;if(dot(sq,sq)>rd*rd)continue;
  bool ry=r2.y>.45;vec3 o=-C,dd=d;float w1=(r.x-.5)*.9*wb,w2=(r.y-.5)*.8*wb;o.xy=rot(w1)*o.xy;dd.xy=rot(w1)*dd.xy;
  if(ry){o.xz=rot(an)*o.xz;dd.xz=rot(an)*dd.xz;o.yz=rot(w2)*o.yz;dd.yz=rot(w2)*dd.yz;}else{o.yz=rot(an)*o.yz;dd.yz=rot(an)*dd.yz;o.xz=rot(w2)*o.xz;dd.xz=rot(w2)*dd.xz;}
  vec3 n;vec2 hf=ce*.5-.004*e;float th=tk*e+.0005,tt=ibx(o,dd,vec3(hf,th),n);if(tt<0.||tt>=bt)continue;vec3 p=o+dd*tt;float cr=.055*e,bd=bx(p.xy,hf,cr+.0005);
  if(abs(n.z)>.5&&bd>0.){continue;}
  vec3 L0=normalize(vec3(-.45+.9*k,-.7,-.55)),nl=n;if(abs(n.z)>.5){float bv=ss(-.03,0.,bd)*e;nl=normalize(n+vec3(p.xy/hf,0.)*bv*.8);}
  if(ry){nl.yz=nl.yz*rot(w2);nl.xz=nl.xz*rot(an);}else{nl.xz=nl.xz*rot(w2);nl.yz=nl.yz*rot(an);}nl.xy=nl.xy*rot(w1);float li=sat(dot(nl,L0)),sp=pow(sat(dot(reflect(normalize(d),nl),L0)),22.);
  vec3 v;if(n.z<-.5)v=at_(A,C0+p.xy,0.);else if(n.z>.5)v=at_(B,C0+(ry?vec2(-p.x,p.y):vec2(p.x,-p.y)),0.);else{vec2 pp=clamp(p.xy,-hf*.96,hf*.96);v=mix(at_(A,C0+pp,3.),at_(B,C0+(ry?vec2(-pp.x,pp.y):vec2(pp.x,-pp.y)),3.),ss(-th,th,p.z))*.7+.14;}
  v=mix(v,v*(.62+.66*li)+vec3(1.,.96,.9)*sp*.4,e);v*=mix(1.,exp(-(C.z-Z)*.55),e);bt=tt;bc=v;}}
 c=bt<1e2?bc:bg;`));
})();

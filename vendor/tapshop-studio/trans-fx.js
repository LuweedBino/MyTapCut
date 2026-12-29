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
})();

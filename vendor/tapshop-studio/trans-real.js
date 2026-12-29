/* 100 realistic transitions: real filmed footage and photos (Pexels licence) with light, glass, cloth and water worked out on the graphics chip.
   Every one is drawn from k = 0..1 only, so the preview and the saved video match. */
(()=>{'use strict';
const HEAD=`#version 300 es
precision highp float;precision highp int;
uniform sampler2D A,B,T0,T1,T2;uniform float k;uniform vec2 R;in vec2 uv;out vec4 o;
#define asp (R.x/R.y)
#define ss smoothstep
#define PI 3.14159265
float sat(float x){return clamp(x,0.,1.);}
vec3 a(vec2 p){return textureLod(A,p,0.).rgb;}
vec3 b(vec2 p){return textureLod(B,p,0.).rgb;}
float L(vec3 c){return dot(c,vec3(.299,.587,.114));}
float eio(float x){x=sat(x);return x*x*(3.-2.*x);}
float eo(float x){x=1.-sat(x);return 1.-x*x*x;}
float ei(float x){x=sat(x);return x*x*x;}
float rg(float a,float b,float x){return sat((x-a)/(b-a));}
mat2 rot(float t){float s=sin(t),c=cos(t);return mat2(c,-s,s,c);}
float h1(float n){return fract(sin(n*91.345)*47453.5453);}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float F(vec2 p){float s=0.,m=.5;for(int i=0;i<5;i++){s+=m*N(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;m*=.5;}return s/.97;}
vec2 F2(vec2 p){return vec2(F(p),F(p+19.7))-.5;}
/* cells: x = distance to the nearest crack, yz = cell id */
vec3 vor(vec2 p){vec2 n=floor(p),f=fract(p),mg,mr;float md=8.;
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),r=g+h22(n+g)-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;}}
 md=8.;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 g=mg+vec2(i,j),r=g+h22(n+g)-f;if(dot(mr-r,mr-r)>1e-5)md=min(md,dot(.5*(mr+r),normalize(r-mr)));}
 return vec3(md,n+mg);}
/* soft blur, r = share of the short side */
vec3 bl(sampler2D s,vec2 p,float r){if(r<.0015)return texture(s,p).rgb;vec2 px=r*min(R.x,R.y)/R;float l=max(0.,log2(r*min(R.x,R.y)*.55));vec3 c=vec3(0);float w=0.;
 for(int i=0;i<16;i++){float t=float(i)*2.39996,q=sqrt((float(i)+.5)/16.);c+=textureLod(s,p+vec2(cos(t),sin(t))*q*px,l).rgb;w+=1.;}return c/w;}
vec3 mb(sampler2D s,vec2 p,vec2 v){vec3 c=vec3(0);float j=h2(p*R)-.5;for(int i=0;i<14;i++)c+=texture(s,p+v*((float(i)+j)/13.-.5)).rgb;return c/14.;}
/* filmed clips: 24 frames in a sheet. u = place in the picture, t = 0..1 */
vec3 fr(sampler2D s,vec2 p,float i){p=1.-abs(mod(p,2.)-1.);p=clamp(p,vec2(.004),vec2(.996));return textureLod(s,(vec2(mod(i,6.),floor(i/6.+.01))+p)/vec2(6,4),0.).rgb;}
vec3 cl(sampler2D s,vec2 p,float t){t=clamp(t,0.,1.)*23.;float i=floor(t);return mix(fr(s,p,i),fr(s,p,min(i+1.,23.)),fract(t));}
vec3 lp(sampler2D s,vec2 p,float t){t=fract(t)*22.;float i=floor(t);return mix(fr(s,p,i),fr(s,p,i+1.),fract(t));}
vec2 fit(vec2 u,float ra,vec2 an){float r=asp/ra;u-=an;if(r<1.)u.x*=r;else{float z=min(r,2.4);u.x*=r/z;u.y/=z;}return u+an;}
vec2 cv(vec2 u){return fit(u,.5625,vec2(.5));}
vec2 cvb(vec2 u){return fit(u,.5625,vec2(.5,1.));}
vec2 cvz(vec2 u){float r=asp/.5625;u-=.5;if(r<1.)u.x*=r;else u.y/=r;return u+.5;}
/* noise around a circle, with no seam */
float AN(float an,float f,float s){return N(vec2(cos(an),sin(an))*f+s);}
vec2 cvt(vec2 u){return fit(u,.5625,vec2(.5,0.));}
/* wide frames: material without an up or down (cloth, stone, glitter) is turned on its side, so it fills the frame without mirroring */
vec2 fitr(vec2 u,float ra){if(asp<=1.)return fit(u,ra,vec2(.5));u=vec2(1.-u.y,u.x)-.5;float r=1./(asp*ra);if(r<1.)u.x*=r;else u.y/=r;return u+.5;}
vec2 cvr(vec2 u){return fitr(u,.5625);}
vec3 ph(sampler2D s,vec2 u){vec2 z=vec2(textureSize(s,0));return texture(s,fitr(u,z.x/z.y)).rgb;}
vec3 ph0(sampler2D s,vec2 u){vec2 z=vec2(textureSize(s,0));return texture(s,fit(u,z.x/z.y,vec2(.5))).rgb;}
vec2 gr(sampler2D s,vec2 u,float e){float c=L(ph(s,u));return vec2(L(ph(s,u+vec2(e,0)))-c,L(ph(s,u+vec2(0,e*asp)))-c);}
vec3 scr(vec3 x,vec3 y){return 1.-(1.-min(x,1.))*(1.-min(y,1.));}
/* a burning edge: d>0 is gone, w = how wide the burnt rim is */
vec3 burn(vec3 x,vec3 y,float d,float w){x=mix(x,x*vec3(.42,.24,.14),ss(-w*2.4,-w*.3,d)*.8);x=mix(x,vec3(.018,.012,.01),ss(-w*.8,-w*.1,d));vec3 c=mix(x,y*mix(.45,1.,ss(0.,w*1.2,d)),ss(0.,w*.09,d));
 return c+vec3(2.,.62,.1)*exp(-abs(d+w*.04)/(w*.11))+vec3(1.,.24,.02)*exp(-abs(d)/(w*.7))*.34;}
/* drifting sparks: glow of small hot specks */
float spk(vec2 p,float t,float n,float sz){float s=0.;for(int j=0;j<3;j++){float fj=float(j);vec2 g=p*n*(1.+fj*.6);g.y+=t*(3.+fj*1.7);g.x+=sin(g.y*.7+fj*2.)*.35;vec2 i=floor(g),f=fract(g)-.5;vec2 r=h22(i+fj*37.);
 vec2 d=f-(r-.5)*.6;d.y*=.62;float z=sz*(.35+r.x);s+=step(.45,r.y)*(z*z/(dot(d,d)+z*z*.25))*ss(.5,.2,length(f))*(.6+.4*sin(t*40.+r.x*50.));}return s;}
vec3 pal(float t){return .5+.5*cos(6.2832*(t+vec3(0.,.33,.67)));}
`,TAIL=`
void main(){vec2 q=(uv-.5)*R/min(R.x,R.y);vec3 c=vec3(0);go(q,c);
 c=mix(a(uv),c,ss(0.,.035,k));c=mix(c,b(uv),ss(.965,1.,k));o=vec4(clamp(c,0.,1.),1.);}`;
const LIST=[],BY={},GROUPS=[];let grp='';
const group=n=>{grp=n;GROUPS.push(n);};
const add=(id,name,dur,tex,src)=>{const it={id,name,group:grp,dur,colors:[],tex,src};LIST.push(it);BY[id]=it;};
const TR=window.TR={LIST,BY,GROUPS,group,add,base:'real/',onload:null,waiting:0,ok:true};
/* pictures */
const pics={};
const pic=TR.pic=(n)=>{let p=pics[n];if(p)return p;p=pics[n]={n,ok:false,img:new Image()};TR.waiting++;p.wait=new Promise(done=>{const end=ok=>{p.ok=ok;TR.waiting--;done(ok);if(TR.onload)TR.onload(n);};
 p.img.onload=()=>end(true);p.img.onerror=()=>{delete pics[n];end(false);};p.img.src=TR.base+n+'.webp';});return p;};
TR.need=(id,small)=>(BY[id]?BY[id].tex:[]).map(n=>small?n+'-s':n);
TR.ready=(id,small)=>Promise.all(TR.need(id,small).map(n=>pic(n).wait));
/* the graphics chip */
let cv=null,gl=null,progs={},texs=new Map(),bytes=0,ab=[null,null],seen=[null,null],vao=null;
const lost=()=>{progs={};texs=new Map();bytes=0;ab=[null,null];seen=[null,null];vao=null;};
function start(){if(gl)return gl;if(!TR.ok)return null;cv=document.createElement('canvas');cv.width=cv.height=16;
 gl=cv.getContext('webgl2',{alpha:false,antialias:false,depth:false,preserveDrawingBuffer:false,premultipliedAlpha:false,powerPreference:'high-performance'});
 if(!gl){TR.ok=false;return null;}
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lost();});cv.addEventListener('webglcontextrestored',()=>{lost();if(TR.onload)TR.onload('');});return gl;}
const VS=`#version 300 es
in vec2 p;out vec2 uv;void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0,1);}`;
function prog(it){let p=progs[it.id];if(p)return p;const mk=(t,s)=>{const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);return h;};
 const g=gl.createProgram(),fs=mk(gl.FRAGMENT_SHADER,HEAD+it.src+TAIL);gl.attachShader(g,mk(gl.VERTEX_SHADER,VS));gl.attachShader(g,fs);gl.bindAttribLocation(g,0,'p');gl.linkProgram(g);
 if(!gl.getProgramParameter(g,gl.LINK_STATUS)){if(!gl.isContextLost())console.error('transition '+it.id+': '+(gl.getShaderInfoLog(fs)||gl.getProgramInfoLog(g)));return progs[it.id]={bad:true};}
 gl.useProgram(g);const u=n=>gl.getUniformLocation(g,n);['A','B','T0','T1','T2'].forEach((n,i)=>gl.uniform1i(u(n),i));
 return progs[it.id]={g,k:u('k'),R:u('R')};}
const par=(wrap,mip)=>{gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wrap);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);};
function tex(n){let t=texs.get(n);if(t){texs.delete(n);texs.set(n,t);return t.t;}
 const im=pic(n);if(!im.ok)return null;const photo=n.startsWith('p-');t={t:gl.createTexture(),n:im.img.naturalWidth*im.img.naturalHeight*4*(photo?1.33:1)};
 gl.bindTexture(gl.TEXTURE_2D,t.t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im.img);par(photo?gl.MIRRORED_REPEAT:gl.CLAMP_TO_EDGE,photo);if(photo)gl.generateMipmap(gl.TEXTURE_2D);
 texs.set(n,t);bytes+=t.n;for(const [o,v] of texs){if(bytes<150e6||texs.size<4)break;gl.deleteTexture(v.t);bytes-=v.n;texs.delete(o);}return t.t;}
function side(i,src){gl.activeTexture(gl.TEXTURE0+i);if(!ab[i])ab[i]=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,ab[i]);
 if(src._still&&seen[i]===src)return;seen[i]=src;gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);par(gl.MIRRORED_REPEAT,true);gl.generateMipmap(gl.TEXTURE_2D);}
const fade=(g,A,B,k,w,h)=>{g.save();g.globalAlpha=1;g.drawImage(A,0,0,w,h);g.globalAlpha=k<0?0:k>1?1:k;g.drawImage(B,0,0,w,h);g.restore();};
/* draws transition id onto g; false = it could only fade (pictures still loading, or no graphics chip) */
TR.run=(g,id,A,B,k,w,h)=>{const it=BY[id];if(!it)return false;if(k<=0||k>=1){g.drawImage(k<=0?A:B,0,0,w,h);return true;}
 if(!start()||gl.isContextLost()){fade(g,A,B,k,w,h);return false;}
 const small=Math.max(w,h)<=520,names=TR.need(id,small),z=Math.min(1,1920/Math.max(w,h)),W=Math.max(2,Math.round(w*z)),H=Math.max(2,Math.round(h*z));
 gl.activeTexture(gl.TEXTURE5);const tt=names.map(tex);if(tt.some(t=>!t)){fade(g,A,B,k,w,h);return false;}
 const p=prog(it);if(p.bad){fade(g,A,B,k,w,h);return false;}
 if(cv.width<W||cv.height<H){cv.width=Math.max(W,cv.width);cv.height=Math.max(H,cv.height);}
 if(!vao){vao=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vao);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);}
 side(0,A);side(1,B);tt.forEach((t,i)=>{gl.activeTexture(gl.TEXTURE2+i);gl.bindTexture(gl.TEXTURE_2D,t);});
 gl.useProgram(p.g);gl.viewport(0,cv.height-H,W,H);gl.uniform1f(p.k,k);gl.uniform2f(p.R,W,H);gl.drawArrays(gl.TRIANGLES,0,3);
 g.drawImage(cv,0,0,W,H,0,0,w,h);return true;};
/* false when this browser has no graphics chip to draw with, so everything would only fade */
TR.can=()=>!!start();
/* its pictures are here but it was never drawn yet: the first time takes a moment, so lists start one at a time */
TR.cold=(id,small)=>{const l=TR.need(id,small);return !(progs[id]&&l.every(n=>texs.has(n)))&&l.every(n=>pics[n]?.ok);};
TR.check=()=>{start();return Object.values(BY).map(i=>prog(i).bad?i.id:null).filter(Boolean);};
/* another set of transitions on this same graphics chip (trans-fx.js). Its ids must not repeat one of these. */
TR.more=()=>{const K={LIST:[],pic,run:TR.run,need:TR.need,ready:TR.ready,can:TR.can,cold:TR.cold,add(id,name,dur,tex,src){if(BY[id])throw new Error('Two transitions are called '+id);const it={id,name,dur,colors:[],tex,src};K.LIST.push(it);BY[id]=it;}};return K;};
})();
(()=>{const {group,add}=window.TR,G=s=>'void go(vec2 q,inout vec3 c){'+s+'}';
group('Fire and heat');
add('firewall','Wall of fire',1.6,['fire','fire2'],G(`
 float Y=mix(1.5,-.55,k),n=F(vec2(q.x*5.,k*6.))*.16,d=uv.y-Y+n-.06;
 vec2 hz=(F2(vec2(q.x*7.,q.y*7.+k*14.)))*.05*ss(.55,0.,Y-uv.y);
 c=burn(a(uv+hz),b(uv),d,.09);
 vec2 u=vec2(uv.x,(uv.y-Y)/.62+.93);vec3 f=lp(T0,cvb(u),k*1.7)*ss(1.,.93,u.y)*ss(-.05,.25,u.y);
 vec2 v=vec2(uv.x*.8+.1,(uv.y-Y)/.95+.98);f+=lp(T1,cvb(v),k*2.1)*ss(1.02,.8,v.y)*ss(-.05,.4,v.y)*.9;
 c=scr(c*(1.-.5*sat(L(f)*1.2)),f*1.25);c+=vec3(.35,.12,.02)*ss(.5,0.,abs(uv.y-Y));`));
add('burnholes','Burn through',1.7,['fire2'],G(`
 float n=F(q*3.2+3.)*.75+F(q*9.)*.25,d=(k*1.35-.18)-n*.95-.12+length(q)*-.12;
 c=burn(a(uv+F2(q*6.+k*5.)*.012*ss(-.25,0.,d)),b(uv),d,.055);
 vec3 f=lp(T0,cv(uv),k*2.3);c=scr(c,f*1.5*ss(-.2,-.01,d)*ss(.09,.0,d));
 c+=vec3(1.6,.6,.12)*spk(q,k*2.,7.,.03)*ss(.05,.3,k)*ss(1.,.75,k);`));
add('burncorner','Burning paper',1.7,['p-paper','fire'],G(`
 vec2 p=q-vec2(-.5,.5)*R/min(R.x,R.y);float d=k*1.12*length(R)/min(R.x,R.y)-length(p)*.92-F(q*4.)*.34-F(q*17.)*.06+.1;
 float lit=.55+.6*L(ph(T0,uv));vec3 x=mix(a(uv),a(uv)*lit*1.05,.65*ss(0.,.12,k));
 c=burn(x,b(uv),d,.075);float cu=ss(-.2,0.,d)*ss(.01,0.,d);c*=1.-.35*cu;
 vec2 dir=normalize(p+1e-4);vec2 u=vec2(atan(p.y,p.x)*2.2/PI*2.,1.+(d-.02)/.42);
 vec3 f=lp(T1,u,k*1.6)*ss(1.03,.97,u.y)*ss(.05,.3,u.y);c=scr(c,f*1.2);`));
add('lavacrack','Lava cracks',1.8,['lava'],G(`
 vec2 p=q*4.2+F2(q*3.)*.7;vec3 v=vor(p);float g=length(q)*.5,w=ss(.02+g*.4,.42+g*.4,k)*.62-.01;
 float hole=v.x-w;vec3 lv=cl(T0,cvr(uv*1.0+F2(q*2.+k)*.08),k);lv=pow(lv,vec3(1.,1.15,1.))*vec3(.95,.85,.8)+vec3(.1,.0,0.);lv*=.3+1.*ss(.3,.62,F(q*6.+F2(q*4.+k)*2.));
 vec3 x=a(uv+(h22(v.yz)-.5)*.03*ss(.05,.3,k));x*=1.-.75*ss(.12,0.,hole);x*=1.-.4*ss(.2,.5,k);
 c=mix(lv,x,ss(0.,.025,hole));c+=vec3(1.5,.38,.04)*exp(-abs(hole)/.035)*step(.001,w)+vec3(.7,.13,.0)*exp(-max(hole,0.)/.12)*ss(.05,.25,k);
 float m=ss(0.,.07,k*1.9-1.02-(F(q*3.+5.)*.6+L(lv)*.2));vec3 cool=mix(lv,b(uv),ss(.0,1.,m));
 c=mix(c,cool,m);c+=vec3(1.4,.4,.05)*m*(1.-m)*2.2;`));
add('lavaflow','Lava pour',1.8,['lava'],G(`
 float s=N(vec2(q.x*5.,1.))*.5+N(vec2(q.x*13.,4.))*.18,Y=k*2.5-.55+s*.55,d=Y-uv.y;
 float s2=N(vec2(q.x*4.,9.))*.5+N(vec2(q.x*11.,2.))*.2,Y2=k*2.5-1.45+s2*.5,e=Y2-uv.y;
 vec2 w=F2(vec2(q.x*4.,q.y*2.-k*5.));vec3 lv=cl(T0,cvr(vec2(uv.x,uv.y*.8-k*.9)+w*.16),k)*1.3;
 float cr=F(vec2(q.x*7.,q.y*5.-k*9.)+w*2.);lv=mix(lv+vec3(.5,.09,0.),vec3(.05,.02,.02),ss(.5,.72,cr)*.85);
 lv+=vec3(1.4,.55,.1)*exp(-abs(d)/.018)+vec3(1.4,.45,.05)*exp(-abs(e)/.02);
 vec3 x=a(uv+w*.03*ss(-.3,0.,d));x=x*(1.-.55*ss(-.22,0.,d))+vec3(.9,.25,.02)*ss(-.35,0.,d)*.5;
 c=mix(x,lv,ss(0.,.006,d));vec3 y=b(uv)*(.55+.45*ss(0.,.25,e))+vec3(.7,.18,0.)*ss(.3,0.,e)*.6;c=mix(c,y,ss(0.,.006,e));`));
add('embers','Ember storm',1.7,[],G(`
 float n=F(q*3.+vec2(0.,k))*.8+F(q*12.)*.2,d=k*1.75-.35-n*.5-(1.-uv.y)*.55;
 vec2 dr=vec2(sin(uv.y*9.+k*7.)*.05,-.16)*ss(-.12,.1,d);
 c=burn(a(uv-dr*.5),b(uv),d,.05);float t=k*2.4;
 float near=ss(-.45,.0,d)*ss(.75,.05,d);
 c+=vec3(2.1,.75,.14)*(spk(rot(.4)*q*vec2(1.,.8)+F2(q*2.)*.5,t,4.,.04)*near+spk(rot(-.3)*q+F2(q*3.+4.)*.4,t*1.5,8.,.035)*near);
 c+=vec3(.5,.14,.02)*F(q*3.+vec2(0.,k*4.))*near*.7;`));
add('heat','Desert heat',1.4,[],G(`
 float e=sin(k*PI);vec2 p=vec2(q.x*3.5,q.y*9.+k*11.);vec2 w=F2(p)*vec2(.16,.05)*e*(.5+uv.y);w.x+=sin(uv.y*38.+k*30.)*.012*e;
 float m=ss(-.15,.15,k-.5+(F(p*.6)-.5)*.55);
 vec3 x=mix(a(uv+w),b(uv-w*.8),m);vec3 g=mix(bl(A,uv+w,.03),bl(B,uv-w,.03),m);
 c=mix(x,g,.45*e);c=c*mix(vec3(1),vec3(1.32,.95,.62),e)+vec3(.42,.17,.02)*e*(.35+.65*uv.y);`));
add('boom','Fireball',1.5,['boom','smoke3'],G(`
 float sh=ss(.2,.34,k)*ss(.85,.4,k);vec2 j=(vec2(N(vec2(k*70.,1.)),N(vec2(k*70.,7.)))-.5)*.05*sh;
 vec2 p=(uv-.5)*(1.-.07*sh)+.5+j;vec3 f=cl(T0,cvz(uv),mix(.24,1.,k));float l=L(f);f=pow(f,vec3(1.,1.5,2.3))*vec3(1.05,.86,.62);f*=.75+.5*F(q*5.+vec2(0.,k*9.));
 float m=max(ss(.52,.6,k),ss(.36,.5,k)*ss(.25,.7,l));
 vec3 x=a(p),y=b(p);x*=1.+vec3(1.2,.5,.1)*ss(.1,.4,k);y=y*mix(vec3(1.25,.7,.42),vec3(1),ss(.5,.95,k));
 float sm=L(cl(T1,cv(uv),k))*ss(.5,.66,k)*ss(1.,.72,k);y=mix(y,vec3(.06,.05,.05),sat(sm*1.1));
 c=mix(x,y,m);c=scr(c*(1.-sat(l)*.8),f*1.35);`));
add('firering','Ring of fire',1.6,['fire','fire2'],G(`
 float r=length(q),an=atan(q.y,q.x)/(2.*PI),RR=eio(k)*1.25*length(R)/min(R.x,R.y)*.5-.02;
 r+=(F(vec2(cos(an*2.*PI),sin(an*2.*PI))*3.5+vec2(0.,k*7.))-.5)*.03+(F(q*8.+k*4.)-.5)*.05;float d=RR-r;
 vec2 hz=normalize(q+1e-4)*F2(q*7.-normalize(q+1e-4)*k*12.).x*.09*ss(-.35,0.,d)*step(d,0.);
 c=burn(a(uv+hz),b(uv),d,.05);float sz=.12+.3*sat(k*2.);
 vec2 u=vec2(fract(an*2.+k*.12)*2.,1.-(-d)/sz*.9-.06);vec3 f=lp(T0,u,k*1.7)*ss(1.02,.95,u.y)*ss(0.,.3,u.y);
 vec2 v=vec2(an*6.,1.-(-d)/sz*.75);f+=lp(T1,v,k*2.2)*ss(1.02,.9,v.y)*ss(.05,.4,v.y);
 c=scr(c,f*1.3)+vec3(.6,.2,.03)*exp(-abs(d)/.12)*.6;`));
add('jet','Flame blast',1.3,['blast','fire2'],G(`
 float X=mix(-.35,1.45,eio(k)),n=F(vec2(q.y*4.,k*5.))*.24+F(q*11.)*.05,d=X-uv.x-n+(uv.y-.5)*.22;
 c=burn(a(uv+F2(q*7.+k*9.)*.05*ss(-.35,0.,d)),b(uv),d-.12,.09);
 vec2 p=vec2((uv.x-X+.62)/.9,uv.y);vec3 f=lp(T0,cvb(p*vec2(1.,1.)),k*1.1)*ss(.02,.2,p.x)*ss(1.,.8,p.x);f=pow(f,vec3(1.,1.3,1.8));
 vec2 u=vec2(uv.y*1.4,1.-(d+.05)*-1.9-.5);u=vec2(uv.y*1.3+.1,.62+(d-.05)*1.3);f+=lp(T1,cv(u),k*2.6)*ss(-.3,-.08,d)*ss(.36,.1,d)*1.5;
 c=scr(c,f*1.35);c+=vec3(1.7,.6,.1)*spk(q.yx*vec2(1,-1),k*3.,7.,.035)*ss(-.5,0.,d)*ss(.7,.1,d);`));

group('Water');
add('wave','Ocean wave',1.9,['wave'],G(`
 float Y=mix(-.28,1.75,k);vec2 u=vec2(uv.x,(uv.y-Y)*.8+.64);vec2 z=cv(vec2(u.x,.5));z.y=u.y;vec3 f=cl(T0,z,.15+k*.7);
 float m=u.y<.5?1.:ss(.36,.52,L(f))*ss(.9,.72,u.y);m=max(m,ss(.6,.5,u.y));
 vec2 w=F2(q*4.+vec2(0.,-k*5.))*.05;vec3 x=a(uv);x*=1.-.35*ss(.16,0.,uv.y-Y-.02);
 c=mix(x,f*1.08,m);float e=Y-.62-uv.y+(F(vec2(q.x*5.,k*3.))-.5)*.16;
 vec3 y=mix(b(uv+w*ss(.4,0.,e)),f,ss(.42,.0,e)*.75);c=mix(c,y,ss(-.02,.05,e));
 c+=vec3(.85)*ss(.5,.72,F(vec2(q.x*9.,q.y*9.-k*6.)))*exp(-abs(e-.01)/.045)*.9;`));
add('splash','Big splash',1.4,['splash','splash2'],G(`
 vec3 s=cl(T0,cvb(uv),mix(.12,.95,k)),s2=cl(T1,cv(vec2(uv.x,uv.y*.8+.02)),mix(.05,.8,k));float w=max(L(s),L(s2)*.9);
 vec2 e=vec2(.006,0);float dx=L(cl(T0,cvb(uv+e),mix(.12,.95,k)))-L(s),dy=L(cl(T0,cvb(uv+e.yx),mix(.12,.95,k)))-L(s);
 float Y=1.25-eo(rg(.12,.8,k))*1.75,n=F(vec2(q.x*4.,k*3.))*.35+F(vec2(q.x*12.,q.y*3.+k*8.))*.12,d=uv.y-Y-n+.15;
 float th=ss(-.02,.03,d)*ss(.4,.1,d);vec2 rf=F2(vec2(q.x*7.,q.y*3.+k*9.))*.16*th+vec2(dx,dy)*.14;
 vec3 x=a(uv+rf),y=b(uv+rf*.9);c=mix(x,y,ss(0.,.012,d));
 float hi=pow(sat(F(vec2(q.x*11.,q.y*4.+k*10.))*1.35-.18),6.);c+=vec3(.8,.93,1.)*(hi*.55*th+exp(-abs(d-.006)/.006)*.55*step(k,.9));
 c=scr(c,vec3(.9,.97,1.)*w*1.25);`));
add('dive','Dive under',1.8,['dive'],G(`
 float Y=mix(1.12,-.35,eio(rg(0.,.62,k)))+sin(q.x*7.+k*16.)*.022+sin(q.x*15.-k*22.)*.009,d=uv.y-Y;
 vec2 w=F2(q*3.+vec2(k*2.,k*3.))*.06*step(0.,d);float m=ss(.5,.72,k+ (F(q*2.)-.5)*.2);
 vec3 f=cl(T0,cv(uv+w*.4),k);vec3 x=mix(bl(A,uv+w,.008),bl(B,uv+w*(1.-m),.008*(1.-m)),m);
 float dens=mix(.62,0.,ss(.62,.98,k))*sat(.55+d*.7);vec3 un=mix(x*mix(vec3(.38,.86,.92),vec3(1),ss(.7,1.,k)),f*1.05,dens);
 un+=vec3(.5,.9,.9)*pow(sat(F(vec2(q.x*5.+q.y*2.,k*5.))),5.)*ss(.7,0.,d)*1.4*(1.-ss(.6,.95,k));
 c=mix(a(uv+vec2(0.,(d+.03)*.6*step(-.03,d))),un,ss(0.,.004,d));c+=vec3(.75,.95,1.)*exp(-abs(d)/.005)*.7*(1.-ss(.5,.65,k));c*=1.-.35*exp(-abs(d-.018)/.012)*(1.-ss(.5,.65,k));`));
add('ripple','Water drop',1.6,[],G(`
 float r=length(q),D=length(R)/min(R.x,R.y)*.5,W=k*1.75*D;vec2 n=q/(r+1e-3);float env=ss(W+.02,W-.05,r)*exp(-max(W-r,0.)*3.2)*(1.-ss(.75,1.,k)),ph=(r-W)*44.;
 float h=sin(ph)*env,dh=cos(ph)*env;vec2 rf=n*dh*.055*min(R.x,R.y)/R;float m=ss(.0,.16,W-r-.12);
 vec3 x=mix(a(uv+rf),b(uv+rf),m);vec3 nn=normalize(vec3(-n*dh*1.1,1.));float sp=pow(sat(dot(nn,normalize(vec3(-.45,-.6,.62)))),26.);
 c=x*(1.+h*.16)+vec3(.95,.98,1.)*sp*1.5*env+vec3(.1,.16,.2)*env*.25;
 float dr=ss(.045,.0,abs(r-.05-k*.5)*2.)*ss(.12,0.,k);c+=dr*.4;`));
add('rainglass','Rain on glass',1.8,[],`
 vec3 dl(vec2 p,float n,float t,float sd){vec2 g=p*n;float col=floor(g.x);g.y-=t*(1.2+h1(col+sd)*2.)+h1(col*3.+sd)*9.;vec2 i=vec2(col,floor(g.y*.5)),f=vec2(fract(g.x),fract(g.y*.5))-.5;vec2 r=h22(i+sd);
  float on=step(.38,r.x);vec2 d=(f-vec2((r.x-.5)*.5,.12))*vec2(1.,2.);float s=.13+.15*r.y;float l=length(d*vec2(1.,.86));float m=ss(s,s*.72,l)*on;vec2 nn=d/s*m;
  float tr=ss(s*.55,s*.2,abs(d.x+sin(f.y*14.)*.03))*ss(-1.,0.,d.y)*step(d.y,0.)*on;vec2 td=vec2(d.x/(s*.55),0.)*tr*.5;return vec3(nn+td*(1.-m),max(m,tr*.55));}
 vec3 st(vec2 p,float n,float am){vec2 g=p*n,i=floor(g),f=fract(g)-.5,r=h22(i+5.);vec2 d=f-(r-.5)*.6;float s=.09+.2*r.x*r.y;float on=step(1.-am,h2(i+3.));float m=ss(s,s*.6,length(d))*on;return vec3(d/s*m,m);}
 void go(vec2 q,inout vec3 c){float am=ss(0.,.3,k)*ss(1.,.72,k);vec3 d=dl(q+3.,6.,k*2.4,1.)*vec3(1,1,am)+dl(q*1.0+8.3,11.,k*2.,7.)*vec3(1,1,am);vec3 e=st(q,22.,am*.75);if(d.z<.1)d=e;d.xy*=am;d.z*=am;
  float m=ss(.42,.62,k+(F(q*2.5)-.5)*.35);float bz=.028*am;vec3 bg=mix(bl(A,uv,bz),bl(B,uv,bz),m);bg=mix(bg,vec3(L(bg))*vec3(.82,.93,1.04)+.05,.35*am);
  vec2 rf=-d.xy*.17;vec3 sh=mix(a(uv+rf),b(uv+rf),ss(.2,.5,k));c=mix(bg,sh*1.04,sat(d.z));
  float ln=length(d.xy);c*=1.-.5*ss(.55,1.,ln)*sat(d.z)*ss(-.6,.7,-d.y+.2);c+=vec3(.9)*pow(sat(dot(d.xy,normalize(vec2(-.5,-.8)))),5.)*sat(d.z)*.9;}`);
add('wiper','Windshield wiper',1.6,[],`
 vec3 st(vec2 p,float n,float am){vec2 g=p*n,i=floor(g),f=fract(g)-.5,r=h22(i+5.);vec2 d=f-(r-.5)*.55;float s=.1+.24*r.x*r.y;float on=step(1.-am,h2(i+3.));float m=ss(s,s*.6,length(d))*on;return vec3(d/s*m,m);}
 void go(vec2 q,inout vec3 c){vec2 hub=vec2(.0,.62)*R/min(R.x,R.y);vec2 p=q-hub;float r=length(p),an=atan(p.x,-p.y);float s=eio(rg(.12,.94,k)),W=mix(-1.,1.,s)*(asp>1.?1.7:1.05),d=(W-an)*r;
  float wet=ss(0.,.2,k);vec3 e=st(q,13.,wet*.8),e2=st(q+4.,29.,wet*.7);vec3 dd=e.z>.05?e:e2;vec3 x=mix(bl(A,uv,.02*wet),a(uv-dd.xy*.13),dd.z*wet);
  x=mix(x,x*vec3(.86,.95,1.02),wet*.6);x+=pow(sat(dot(dd.xy,vec2(-.5,-.8))),4.)*.8*wet;
  float film=ss(.35,0.,d)*step(0.,d);vec2 wf=vec2(0.,1.)*F2(vec2(r*46.,an*3.)).x*.05*film;vec3 y=b(uv+wf)+film*.08*F(vec2(r*70.,an*2.));
  c=mix(x,y,ss(0.,.004,d));float bk=max(s*(1.-s)*4.,0.)>.0001?1.:0.;float on=ss(.15,.2,k)*ss(.89,.85,k);
  float rb=ss(.017,.013,abs(d))*step(.12,r);float arm=ss(.03+.012*r,.026+.012*r,abs(d+.045*ss(1.2,.2,r)))*step(r,1.15*max(R.x,R.y)/min(R.x,R.y));
  c*=1.-.35*ss(.09,.0,abs(d+.05))*on;c=mix(c,vec3(.05)+.22*pow(sat(1.-abs(d+.05)/.03),3.),arm*on*step(.0,r));c=mix(c,vec3(.02)+.35*ss(.004,0.,abs(d-.008)),rb*on);
  c+=vec3(.8,.9,1.)*ss(.05,.0,abs(d-.03))*F(vec2(r*30.,k*9.))*.5*on;}`);
add('bubbles','Bubble rush',1.5,['bub'],G(`
 float Y=mix(1.4,-1.35,k);vec2 w=F2(q*3.+vec2(0.,k*4.))*.1;vec3 f=lp(T0,cv(uv*vec2(.85,.85)+vec2(.07,k*1.1)),k*1.2);float l=L(f);
 float den=ss(.0,.45,uv.y-Y+w.x)*ss(1.65,1.1,uv.y-Y+w.y);float m=ss(1.-den-.12,1.-den+.18,l*.8+.12)*step(.001,den);
 float sw=ss(.6,.75,uv.y-Y);vec2 rf=(f.xy-.5)*.07*den;vec3 bg=mix(a(uv+rf),b(uv+rf),sw);bg*=mix(vec3(1),vec3(.62,.95,.95),den*.8);
 c=mix(bg,f*1.12,m);`));
add('steam','Steamy mirror',1.8,[],G(`
 float fg=ss(0.,.3,k);vec3 mist=mix(bl(A,uv,.05*fg),vec3(.86,.9,.92),.5*fg);
 float g=N(q*150.)*.5+N(q*70.)*.5;mist+= (g-.5)*.09*fg;
 float t=rg(.3,.95,k)*3.3,mk=0.,rim=0.;vec2 s=R/min(R.x,R.y);
 for(int i=0;i<4;i++){float fi=float(i),tt=sat(t-fi*.77);float y=(fi+.5)/4.*s.y-s.y*.5;float dir=mod(fi,2.)<.5?1.:-1.;vec2 p0=vec2(-dir*s.x*.72,y+.05),p1=vec2(dir*s.x*.72,y-.05);vec2 pe=mix(p0,p1,eio(tt));
  vec2 pa=q-p0,ba=pe-p0;float h=sat(dot(pa,ba)/max(dot(ba,ba),1e-4));vec2 dd=pa-ba*h;float rad=s.y*.142*(1.+.12*N(vec2(q.x*7.,fi)))+.01;float d=length(dd)-rad;if(tt>0.){mk=max(mk,ss(.012,-.02,d));rim=max(rim,exp(-abs(d)/.012));}}
 mk=max(mk,ss(.88,.98,k));float zx=floor(q.x*22.+.4*N(vec2(q.y*3.,1.))),dx=fract(q.x*22.+.4*N(vec2(q.y*3.,1.)))-.5,hz=h1(zx+3.),ye=q.y+.9-hz*1.6-k*.5;float run=step(.55,h1(zx*1.3+9.))*ss(.2,.06,abs(dx))*ss(.0,-.01,ye)*ss(-.55,-.02,ye)*(1.-mk);
 vec3 y=b(uv+(N(q*vec2(60.,8.))-.5)*.01*(1.-k));c=mix(mist-run*.05*fg,y,mk);c+=rim*(1.-k)*.22*(N(q*60.)+.2);`));
add('whirl','Whirlpool',1.6,['wave'],G(`
 float e=sin(k*PI),r=length(q);float tw=e*e*(7.*exp(-r*2.3)+1.2);vec2 p=rot(tw)*q*(1.-.35*e*exp(-r*2.));vec2 u=p*min(R.x,R.y)/R+.5;
 float an=atan(q.y,q.x)+tw*1.0;float m=ss(-.12,.12,k*1.5-.25-r*.55);m=ss(.38,.62,k+(.35-r)*.35);
 vec3 x=mix(a(u),b(u),m);float lr=log(r+.05);float sp=F(vec2(cos(an+lr*3.),sin(an+lr*3.))*2.6+vec2(lr*2.-k*3.));float fo=ss(.5,.75,F(rot(tw)*q*7.)*.55+sp*.5);
 vec3 wt=cl(T0,vec2(.5+p.x*.4,.18+abs(p.y)*.2),k);c=mix(x,wt*1.15,.6*e*ss(1.3,.1,r));
 c+=vec3(.9,.97,1.)*fo*e*.85*ss(1.2,.1,r);c*=1.-.85*e*ss(.16,.0,r);
 `));
add('falls','Waterfall',1.6,[],G(`
 float wv=N(vec2(q.x*6.,2.))*.22+N(vec2(q.x*21.,5.))*.08,Y=k*2.7-.35-wv,Y2=k*2.7-1.55-N(vec2(q.x*8.,8.))*.25-N(vec2(q.x*25.,3.))*.08;float d=Y-uv.y,e=Y2-uv.y;
 float t=k*7.;float s1=F(vec2(q.x*16.,q.y*1.5-t)),s2=F(vec2(q.x*34.+s1*3.,q.y*2.6-t*1.6));float th=ss(0.,.05,d)*ss(.05,-.04,e);
 vec2 rf=vec2(s2-.5,s1-.5)*.16*th;float m=ss(.45,.6,k);vec3 bg=mix(a(uv+rf),b(uv+rf),max(m,ss(-.02,.02,e)));
 float w=pow(s2,1.7)*1.35+pow(s1,3.)*.7;c=mix(bg,mix(bg*vec3(.62,.84,.92),vec3(.93,.98,1.),sat(w*.85-.08)),th);
 c+=vec3(1.)*(exp(-abs(d-.01)/.025)*F(vec2(q.x*38.,q.y*22.-t*5.))*1.1+exp(-abs(e)/.03)*F(vec2(q.x*42.,q.y*20.-t*5.))*1.1*.8);`));

group('Smoke and ink');
const PUFF=`
 /* soft rolling puffs in four depths: rgb = light, a = how thick */
 vec2 puff(vec2 q,float t,float e,vec2 mv){float al=0.,col=0.;for(int i=0;i<4;i++){float fi=float(i),sc=mix(3.6,.95,fi/3.);vec2 p=q*sc+fi*5.3-mv*t*(1.+fi*.35);vec2 w=F2(p*.8+t*.35)*1.15;float n=F(p+w);float d=ss(.86-.62*e,1.12-.62*e,n+.05*fi);float li=.62+.55*n+(n-F(p+w+vec2(.12,.2)))*2.1;col=mix(col,li,d);al+=(1.-al)*d;}return vec2(col/max(al,.001)*mix(1.,al,.3),al);}`;
const SM=`float dens(vec2 q,float t){vec2 w=F2(q*1.5+vec2(t*.6,-t))*.8;float x=0.,m=.5;vec2 p=q*2.1+w+vec2(0.,t*1.6);for(int i=0;i<5;i++){float n=abs(N(p)*2.-1.);x+=m*n;p=mat2(1.6,1.2,-1.2,1.6)*p+vec2(3.,t);m*=.52;}return sat(x*1.25);}`;
add('smokebomb','Smoke bomb',1.7,['smoke3'],PUFF+G(`
 float r=length((q-vec2(0.,.3))*vec2(1.,.8)),e=ss(.02,.42,k)*ss(1.,.5,k);float g=e*1.3*ss(1.5,.2,r*(1.-ss(.1,.45,k))+ss(.55,1.,k)*.4);vec2 p=puff(q*1.05,k*1.5,min(g,1.12),vec2(.15,-1.2));p.x+=(F(q*6.5+vec2(0.,k*7.)+F2(q*3.)*1.6)-.5)*.42;float s=L(lp(T0,cvr(uv),k*.8));
 vec3 sm=mix(vec3(.33,.35,.39),vec3(.98),sat(p.x*1.25-.38))+s*.12;float al=sat(p.y+s*.55*e);c=mix(mix(a(uv),b(uv),ss(.45,.55,k)),sm,al);`));
add('blacksmoke','Black smoke',1.7,['smoke3'],PUFF+G(`
 float g=ss(-.15,.45,k*1.75-(1.-uv.y)*.8)*ss(1.,.62,k);vec2 p=puff(q*1.1+4.,k*1.7,g*1.12,vec2(-.2,-1.5));p.x+=(F(q*7.+vec2(0.,k*9.)+F2(q*3.)*1.6)-.5)*.5;float s=L(lp(T0,cvr(uv),k*.8));vec3 sm=vec3(.03,.03,.034)+vec3(.46,.43,.41)*pow(sat(p.x-.38),1.5)+s*.1;
 sm+=vec3(.5,.2,.05)*pow(sat(p.x-.55),2.)*ss(.55,1.,uv.y)*.8;c=mix(mix(a(uv),b(uv),ss(.46,.55,k)),sm,sat(p.y));`));
add('inkbloom','White ink bloom',1.5,['inkwht'],G(`
 vec3 f=cl(T0,cv((uv-.5)*mix(.95,.62,k)+vec2(.42,.42)),pow(k,1.5));float l=L(f)+(k-.55)*1.3*step(.55,k)+(F(q*7.)-.5)*.12;
 float m=ss(.62,.9,l);vec2 rf=F2(q*5.+k)*.04*(1.-m);vec3 y=b(uv+rf);c=a(uv+rf*sat(l*2.));c=mix(c,vec3(.96,.98,1.),ss(.05,.6,l)*.96);
 c=mix(c,y,ss(0.,.22,(k-.36)*2.7-length(q-vec2(-.08,-.18))*1.1+(F(q*3.4+F2(q*3.)*2.)-.5)*.75));`));
add('inkblue','Blue ink drop',1.6,['inkblu'],G(`
 vec2 u=(uv-vec2(.5,.0))*vec2(1.,mix(1.,.45,k))*mix(1.,.62,k)+vec2(.5,.02);vec3 f=cl(T0,cvt(u),.12+k*.85)/vec3(1.,1.,.93);
 float ink=1.-min(min(f.r,f.g),1.);float r=length((q-vec2(0.,-.5*R.y/min(R.x,R.y)))*vec2(1.,.8));float gw=ss(.0,.35,k*2.2-r+(F(q*4.)-.5)*.5);
 float fil=F(q*4.+F2(q*3.)*3.)*.7+F(vec2(atan(q.x,q.y+1.3)*7.,r*1.5))*.3;vec3 ic=vec3(.04,.06,.42);
 float al=sat(ink*1.5*gw+gw*ss(.2,.6,k)*(.45+fil*.7));vec3 x=a(uv)*mix(vec3(1),vec3(.12,.16,.62)+ (1.-al)*.6,al);x=mix(x,ic,al*al*.75);
 float m=ss(.0,.3,k*2.6-1.15-r*.75+(fil-.5)*.5);c=mix(x,b(uv),m);c*=1.-.4*m*(1.-m)*4.*vec3(1.,.9,.3);`));
add('redink','Red ink cloud',1.7,['inkred'],G(`
 vec2 u=(uv-vec2(.5,.35))*mix(1.05,.42,ei(k*1.05))+vec2(.52,.36);vec3 f=cl(T0,cv(u),k*1.25);float re=sat((f.r-max(f.g,f.b))*2.1-.12);
 re=max(re,ss(.42,.6,k)*.0);float cov=ss(.12,.5,re);cov=ss(.32,.6,re);f=vec3(f.r,min(f.gb,vec2(f.r*.42)));vec3 x=a(uv+F2(q*4.)*.05*cov);c=mix(x,f,cov);
 float m=ss(.0,.22,k*2.5-1.35-(1.-L(f)*1.1)*.5-(F(q*3.)-.5)*.4);c=mix(c,b(uv),m);`));

const PW=c=>PUFF+G(`
 float r=length(q-vec2(.05,.05)),e=ss(.02,.2,k)*ss(.98,.36,k);float ex=eo(rg(.02,.42,k))*1.7;float g=e*ss(ex+.05,ex-.4,r);vec2 p=puff(q*mix(1.3,.95,k),k*.9,g*1.15,vec2(.1,.35));vec3 f=cl(T0,cvr((uv-.5)*mix(.8,.6,k)+.5),.04+k*.96);float s=L(f),n=F(q*2.+3.+F2(q*2.)*1.2);
 float gn=N(q*230.)*.55+N(q*95.)*.45;vec3 pc=${c};float al=sat(p.y*(.86+.3*gn)+s*.5*g);float li=.24+.88*p.x+s*.22+(gn-.5)*.36;vec3 x=mix(a((uv-.5)*(1.-.08*e)+.5),b((uv-.5)*(1.-.05*e)+.5),ss(.32,.44,k));
 c=mix(x,pc*li+vec3(.16)*pow(sat(p.x-.55),2.),al);vec2 sq=q*(1.25-.5*k);float an=atan(sq.y,sq.x);vec2 pg=vec2(an*34.,length(sq)*26.-ex*24.);float sp=step(.93,h2(floor(pg)))*ss(.16,.05,length((fract(pg)-.5)*vec2(1.,.7)))*ss(ex+.45,ex-.2,r)*ss(1.,.3,k)*ss(.02,.08,k);c=mix(c,pc*1.05,sp*.95);`);
add('powder','Pink powder burst',1.4,['powder'],PW('vec3(1.,.2,.5)'));
add('holi','Color powder clash',1.5,['powder'],PW('mix(mix(vec3(.05,.42,1.),vec3(.1,.85,.75),n),mix(vec3(1.,.36,.03),vec3(1.,.8,.1),n),ss(-.12,.12,q.x+(n-.5)*.7))'));
add('drip','Dripping black paint',1.8,['drip'],G(`
 float t=rg(0.,.62,k),t2=rg(.38,1.,k);vec3 f=cl(T0,cvt(uv),t*1.0);float e=.004;
 float d=1.-L(f);d=max(d,ss(.75,1.,t+(1.-uv.y)*.2));vec2 g=vec2(L(cl(T0,cvt(uv+vec2(e,0.)),t))-L(cl(T0,cvt(uv-vec2(e,0.)),t)),L(cl(T0,cvt(uv+vec2(0.,e)),t))-L(cl(T0,cvt(uv-vec2(0.,e)),t)));
 vec2 mu=vec2(1.-uv.x,uv.y);float d2=1.-L(cl(T0,cvt(mu),t2));d2=max(d2,ss(.8,1.,t2+(1.-uv.y)*.15));vec2 g2=vec2(L(cl(T0,cvt(mu+vec2(e,0.)),t2))-L(cl(T0,cvt(mu-vec2(e,0.)),t2)),0.);
 float sh=1.-L(cl(T0,cvt(uv-vec2(.012,.01)),t));vec3 x=a(uv)*(1.-.4*sh*(1.-d));
 float gl=pow(sat(N(vec2(q.x*7.,q.y*.9-k))*1.2-.1),7.);vec3 pt=vec3(.02,.02,.025)+vec3(.8,.85,.95)*(pow(sat(g.x*1.1),2.)*.8+gl*.55)+vec3(.5)*pow(sat(g.y),2.);
 c=mix(x,pt,ss(.4,.6,d));vec3 y=b(uv);c=mix(c,y,ss(.4,.6,d2));c=mix(c,vec3(.0),(d2*(1.-d2))*2.5);c+=vec3(.9)*pow(sat(abs(g2.x)),2.)*.6*step(d2,.6);`));
add('pour','Paint pour',1.9,['pour'],G(`
 vec3 f=cl(T0,cv(uv),rg(.08,.95,k));float n=F(vec2(q.x*3.,2.))*.5+F(q*3.)*.12,d=k*3.2-.4-n-uv.y-.05;
 float ye=ss(.28,.46,f.g-f.b*.35-.08);ye=ss(.22,.36,f.g-f.b)*ss(0.,.03,d);float m=ss(.45,.6,ye+ss(.72,.95,k+(F(q*3.+3.)-.5)*.25));
 vec3 x=a(uv)*(1.-.35*ss(-.06,0.,d));c=mix(x,f*1.06+vec3(.5)*exp(-abs(d-.012)/.006),ss(0.,.006,d));
 vec2 rf=F2(q*3.)*.05*(1.-ss(.6,1.,k));float ed=m*(1.-m)*4.;c=mix(c,b(uv+rf),m);c=mix(c,vec3(1.,.82,.12),ed*.9);c*=1.-.22*ss(.0,.5,m)*ss(1.,.5,m);`));
add('marbling','Marbled paint swirl',1.7,['paint'],G(`
 float e=sin(k*PI);vec2 w=F2(q*1.8+k*.6)*e;w+=F2(q*3.+w*2.5)*.7*e;vec2 u=uv+w*.55;float m=ss(.42,.58,k+(F(q*2.+w*2.)-.5)*.55);
 vec3 p=cl(T0,cvr(uv*.9+.05+w*.35),k);vec3 x=mix(a(u),b(uv+w*.55),m);float cov=ss(.35,.62,F(q*2.6+w*3.+3.)*.7+e*.62-.12);
 c=mix(x,p*1.08,cov*ss(.02,.25,k)*ss(.98,.75,k));vec2 g=vec2(dFdx(F(q*3.+w*3.)),dFdy(F(q*3.+w*3.)))*R.y*.02;c+=vec3(.6)*pow(sat(g.x+g.y),3.)*e;`));
})();
(()=>{const {group,add}=window.TR,G=s=>'void go(vec2 q,inout vec3 c){'+s+'}';
group('Light');
add('lightleak','Film light leak',1.4,['burn'],G(`
 vec3 f=cl(T0,cv(uv),k)*ss(0.,.18,k)*ss(1.,.78,k);f=pow(f,vec3(1.3,2.2,3.4))*vec3(1.05,.74,.42);float m=ss(.4,.6,k);c=mix(a(uv),b(uv),m);c=scr(c,f*1.05);c=mix(c,c*vec3(1.08,.98,.86),sin(k*PI));`));
add('flare','Anamorphic flare',1.4,[],G(`
 float x=mix(-.75,.75,eio(k))*R.x/min(R.x,R.y);vec2 p=q-vec2(x,-.03);float e=sin(k*PI);float d=q.x-x+(F(vec2(q.y*2.,1.))-.5)*.1;float m=ss(.12,-.12,d);
 c=mix(a(uv+vec2(.03*exp(-abs(d)*7.)*e,0.)),b(uv-vec2(.03*exp(-abs(d)*7.)*e,0.)),m);c*=1.-.35*e;
 float st=exp(-abs(p.y)*190.)*exp(-abs(p.x)*1.1)*1.6+exp(-abs(p.y)*46.)*exp(-abs(p.x)*2.2)*.55;float r=length(p);vec3 f=vec3(.28,.55,1.)*st;
 f+=vec3(1.,.97,.93)*(.016/(r*r+.007))*.5+vec3(.4,.6,1.)*exp(-r*4.)*.6;
 float an=atan(p.y,p.x);f+=vec3(.7,.82,1.)*pow(sat(AN(an,9.,3.)*.6+AN(an,27.,k*3.)*.6),5.)*exp(-r*3.2)*.9;
 for(int i=1;i<7;i++){float t=float(i);vec2 g=vec2(-x*(t*.42-.55),.03*(t-2.));float R0=.03+.035*h1(t),l=length((q-g)*vec2(1.,1.35));f+=pal(.55+t*.13)*(ss(R0,R0*.86,l)*.09+exp(-abs(l-R0)*90.)*.08);}
 f+=vec3(.9,.5,.3)*exp(-abs(r-.33)*60.)*.1*sat(p.x*-3.+.6);c+=f*e*1.15;`));
add('lightning','Lightning strike',1.2,['zap'],G(`
 float t=eo(rg(.08,.42,k));vec3 f=cl(T0,cvt(uv),t);float fl=ss(.0,1.,rg(.4,.44,k))*exp(-rg(.44,1.,k)*7.);float fk=.75+.25*step(.5,N(vec2(k*60.,1.)));
 float bo=ss(.9,.5,k)*fk;float m=step(.44,k);vec3 x=mix(a(uv),b(uv),m);x*=mix(1.,.34,ss(.0,.2,k)*ss(.95,.5,k));
 vec2 e=vec2(.03,0.);vec3 g=cl(T0,cvt(uv+e),t)+cl(T0,cvt(uv-e),t)+cl(T0,cvt(uv+e.yx),t)+cl(T0,cvt(uv-e.yx),t);
 c=x*(1.+g*.45*bo)+f*1.5*bo+g*.16*bo*vec3(.6,.75,1.2)+vec3(.8,.9,1.)*fl;`));
add('stormsky','Thunderstorm',1.8,['bolt','cloud'],G(`
 float e=sin(k*PI);vec3 s=cl(T0,cv((uv-.5)*.85+.5),k*1.05)*1.9;float n=F(q*2.4+F2(q*2.+k)*1.3+vec2(k*1.2,0.));float cl1=L(cl(T1,cv(uv),k));
 float fk=max(exp(-abs(k-.36)*34.),max(exp(-abs(k-.44)*60.)*.7,exp(-abs(k-.6)*30.)));float cv1=ss(.05,.42,k)*ss(1.,.62,k);
 vec3 sky=mix(vec3(.045,.05,.085),vec3(.3,.32,.42),n*n*.9+cl1*.25)*(1.+fk*2.6*vec3(.85,.88,1.15));sky=scr(sky,s*(.6+fk*.8)*e);
 float al=sat(cv1*1.9-.4+ (n-.5)*1.6*(1.-abs(cv1*2.-1.)));vec3 x=mix(a(uv),b(uv),ss(.46,.54,k))*mix(vec3(1),vec3(.5,.56,.78)+fk,e);c=mix(x,sky,al*.97);
 vec2 rp=rot(.12)*q;float rn=pow(N(vec2(rp.x*110.,rp.y*3.5-k*60.)),9.)+pow(N(vec2(rp.x*62.,rp.y*2.2-k*48.)),11.);c+=rn*e*vec3(.55,.6,.7);`));
add('bokeh','City bokeh',1.6,['bokeh'],G(`
 float e=sin(k*PI);float bz=e*e*.1;vec3 x=mix(bl(A,uv,bz),bl(B,uv,bz),ss(.4,.6,k));vec3 f=cl(T0,cvr((uv-.5)*(1.-.12*k)+.5),k);
 float n=F(q*1.7+3.);f*=ss(.75-e*.95,1.3-e*.95,n+.35);c=scr(x*(1.-.25*e),f*e*1.25);c+=f*f*.35*e;`));
add('fireworks','Fireworks',1.5,['fwork'],G(`
 vec3 f=cl(T0,cvz(uv),k*1.02);float l=L(f);float m=max(ss(.34,.5,k)*ss(.35,.75,l),ss(.5,.68,k));float e=ss(0.,.15,k)*ss(1.,.75,k);
 vec3 x=mix(a(uv),b(uv),m);x*=1.-.62*e;c=scr(x*(1.+vec3(1.,.4,.6)*l*.5),f*1.15*ss(1.,.8,k));`));
add('plasma','Purple plasma',1.4,['plasp'],G(`
 float z=mix(1.15,.42,ei(k));vec3 f=cl(T0,cv((uv-.5)*z+.5),k*1.15);float l=max(f.r,f.b),r=length(q);float d=k*1.55-.42-r+(F(q*5.+k)-.5)*.35+l*.22;float m=ss(0.,.05,d);
 vec2 w=normalize(q+1e-4)*exp(-abs(d)*11.)*.05;c=mix(a(uv-w)*(1.-.5*ss(0.,.3,k)*ss(1.,.5,k)),b(uv+w),m);c=scr(c,f*1.5*ss(1.,.72,k));
 c+=vec3(.75,.2,1.)*exp(-abs(d)*20.)*1.1*step(.1,k)*ss(1.,.8,k)+vec3(1.)*exp(-abs(d)*95.)*step(.1,k)*ss(1.,.8,k);`));
add('godrays','Sun rays',1.5,[],G(`
 float e=sin(k*PI);vec2 s=vec2(mix(.15,.85,k),.12);vec2 d=(s-uv)/22.;vec2 p=uv+d*h2(uv*R);vec3 g=vec3(0);float w=1.,m=ss(.38,.62,k);
 for(int i=0;i<22;i++){vec3 t=mix(textureLod(A,p,2.).rgb,textureLod(B,p,2.).rgb,m);g+=max(t-.32,0.)*w;w*=.945;p+=d;}g/=8.;
 float ls=length((uv-s)*R/min(R.x,R.y));float an=atan(uv.y-s.y,(uv.x-s.x)*asp);float ray=pow(AN(an,11.,k*2.)*.6+AN(an,29.,k*3.+4.)*.4,2.2);
 c=mix(a(uv),b(uv),m);c=c*(1.-.22*e)+g*vec3(1.3,1.,.6)*e*.5+vec3(1.,.8,.48)*(ray*exp(-ls*.95)*1.3*ss(.03,.42,ls)+.075/(ls*ls+.05))*e;`));
add('citylights','Night drive',1.4,['drive'],G(`
 float e=sin(k*PI),z=ei(k);vec2 v=(uv-.5)*vec2(.42)*e;vec3 x=mb(A,(uv-.5)*(1.-.45*eio(k*1.2))+.5,v),y=mb(B,(uv-.5)*(1.+.5*(1.-eio(k*1.2-.2)))+.5,v);
 vec3 f=cl(T0,cvz((uv-vec2(.5,.52))*.96+vec2(.5,.52)),k);float r=length(q);float op=ss(.12,.36,k)*ss(.92,.62,k);
 c=mix(mix(x,y,ss(.5,.62,k)),f*1.2,op*ss(-.25,.25,op*1.4-.55+r*.5));c=scr(c,f*e*.7);`));
add('prism','Prism rainbow',1.4,[],G(`
 float e=sin(k*PI),w=ss(.0,1.,k);vec2 ax=normalize(vec2(1.,-.55));float t=dot(q,ax),X=mix(-1.25,1.25,k);float d=X-t;float m=ss(-.03,.03,d);float bd=exp(-d*d*9.);
 vec3 x=vec3(0),wt=vec3(0);for(int i=0;i<12;i++){float s=float(i)/11.;vec3 sp=sat(1.-abs(s-.17)*3.4)*vec3(1,0,0)+sat(1.-abs(s-.5)*3.2)*vec3(0,1,0)+sat(1.-abs(s-.83)*3.4)*vec3(0,0,1);vec2 o2=ax*(s-.5)*.2*bd;x+=mix(a(uv+o2),b(uv+o2),m)*sp;wt+=sp;}
 c=x/wt;float u=d*2.6+.5+(N(vec2(dot(q,vec2(.55,1.))*2.,k))-.5)*.16;vec3 rb=sat(1.-abs(u-.18)*4.)*vec3(1.,.12,.05)+sat(1.-abs(u-.38)*4.5)*vec3(1.,.8,.05)+sat(1.-abs(u-.55)*4.5)*vec3(.1,1.,.3)+sat(1.-abs(u-.72)*4.5)*vec3(.05,.6,1.)+sat(1.-abs(u-.9)*4.)*vec3(.5,.1,1.);
 float ca=pow(1.-abs(F(q*3.5+F2(q*3.+k)*2.)*2.-1.),7.);c=c*(1.-.2*bd)+rb*(.62+ca*.3)*.8*e+ca*bd*.12;`));

group('Glass and mirror');
const TRI=`vec2 gp(vec2 i,vec2 n){vec2 r=(h22(i+3.)-.5)*.72;if(i.x<.5||i.x>n.x-.5)r.x=0.;if(i.y<.5||i.y>n.y-.5)r.y=0.;return (i+r)/n;}
 float ed(vec2 p,vec2 a,vec2 b){vec2 e=b-a;return (e.x*(p.y-a.y)-e.y*(p.x-a.x))/length(e);}`;
add('shatter','Shattered glass',1.7,[],TRI+`void go(vec2 q,inout vec3 c){vec2 s=R/min(R.x,R.y),n=asp<1.?vec2(5,8):vec2(9,5);float cr=ss(.02,.1,k);c=b((uv-.5)*(1.-.06*(1.-eo(k)))+.5)*mix(.55,1.,ss(.1,.8,k));vec2 hit=vec2(.1,-.12);float zb=9.;
 for(float j=0.;j<8.;j++)for(float i=0.;i<9.;i++){if(i>=n.x||j>=n.y)continue;vec2 g=vec2(i,j),A0=gp(g,n),A1=gp(g+vec2(1,0),n),A2=gp(g+vec2(1,1),n),A3=gp(g+vec2(0,1),n);
  for(int z=0;z<2;z++){vec2 p0=(A0-.5)*s,p1=((z==0?A1:A2)-.5)*s,p2=((z==0?A2:A3)-.5)*s;vec2 m=(p0+p1+p2)/3.;float r=h2(g*2.+float(z)+.5),r2=h2(g+float(z)*7.+31.);float t=max(0.,k-.13-length(m-hit)*.16-r*.05);
   vec2 of=normalize(m-hit+.001)*t*(.5+r*.9)+vec2(0.,t*t*(3.6+r2*2.));float zz=1.+t*(r2-.25)*1.6;vec2 p=(q-m-of)/zz;p=rot(t*(r-.5)*7.)*p;float th=t*(r2-.5)*11.,cs=cos(th);p.x/=(abs(cs)<.08?.08:cs);vec2 l=p+m;
   float d=min(min(ed(l,p0,p1),ed(l,p1,p2)),ed(l,p2,p0));if(d>0.&&r<zb){zb=r;vec2 u=l/s+.5;float ti=sin(th);vec3 x=a(u+ti*.03);x=mix(x,x*(.72+.5*cs),step(.001,t));x+=vec3(.75,.88,.95)*pow(sat(abs(ti)),6.)*.6*step(.001,t);
    float bv=exp(-d*380.)*cr;x+=vec3(.75,.92,.95)*bv*.7-ss(.012,.0,abs(d-.014))*.14*cr;c=x;}}}
 float w=length(q-hit);c+=vec3(1.)*exp(-w*7.)*exp(-abs(k-.12)*26.)*.9;}`);
add('bullet','Cracked screen',1.7,['p-crack'],G(`
 vec2 hit=vec2(.02,-.08);float r=length(q-hit),an=atan(q.y-hit.y,q.x-hit.x);float gw=eo(rg(.04,.2,k))*1.6;float rays=0.,ds=9.;
 float a2=an+(N(vec2(r*5.,an*2.))-.5)*.1;float ns=15.,id=floor(a2/(2.*PI)*ns),fa=fract(a2/(2.*PI)*ns);float ja=h1(mod(id+ns,ns)+2.);float l1=abs(fa-.2-.6*ja)*2.*PI/ns*r;
 float rl=(.35+.95*h1(mod(id+ns,ns)+9.))*gw;ds=l1+max(0.,r-rl)*.6;float rr=log(r*9.+1.)*2.3+(h1(mod(id+ns,ns))-.5)*.7+fa*.5*(ja-.5),fi=abs(fract(rr)-.5);float l2=(.5-fi)*r*.45+step(h2(vec2(floor(rr+.5),mod(id+ns,ns))),.42);ds=min(ds,l2*2.4+.0007+max(0.,r-gw*.62)*.6);
 float ln=ss(.0021,.0003,ds),gl=exp(-ds*90.)*ss(1.3,.0,r);vec3 ph1=ph(T0,uv);float pc=L(ph1)*ss(.12,.24,k)*.8;
 float cell=h2(vec2(floor(rr+.5),mod(id+ns,ns)));vec2 rf=vec2(cell-.5,h1(cell*9.)-.5)*.035*ss(.05,.12,k);
 float fall=max(0.,k-.3-cell*.2-max(0.,.5-r)*.12);float gone=ss(.0,.09,fall);vec3 x=a(uv+rf-vec2(0.,fall*fall*6.));x+=(cell-.5)*.16*ss(.05,.12,k);
 vec3 y=b(uv);y*=1.-.45*exp(-ds*30.)*(1.-ss(.6,.95,k))*gone;c=mix(x,y,gone);float on=ss(1.,.72,k);
 c=mix(c,vec3(.02,.03,.03),ss(.05,.02,r)*ss(.03,.06,k)*(1.-gone)*.85);c+=(vec3(.85,.96,1.)*(ln*.95+gl*.16)+pc*.8)*on*(1.-gone*.75);c+=vec3(1.)*exp(-abs(k-.05)*50.)*exp(-r*5.);`));
add('reeded','Fluted glass',1.5,[],G(`
 float e=ss(0.,.28,k)*ss(1.,.72,k),X=q.x+k*.5;float n=9.,f=fract(X*n)-.5;float en=mix(-.2,1.25,rg(0.,.34,k)),lv=mix(-.25,1.2,rg(.66,1.,k));
 float in1=ss(0.,.01,en-uv.x)*ss(0.,.01,uv.x-lv);float nx=f*2.;vec2 rf=vec2(nx*.13*(1.+.6*nx*nx)*min(R.x,R.y)/R.x,0.);float m=ss(.42,.58,k+f*.12);
 vec3 g=mix(bl(A,uv-rf,.012),bl(B,uv-rf,.012),m);g*=.9+.2*sqrt(max(0.,1.-nx*nx));g+=pow(sat(1.-abs(nx+.55)*3.),3.)*.32-ss(.86,1.,abs(nx))*.22;g+=vec3(.02,.05,.05);
 c=mix(uv.x<lv?b(uv):a(uv),g,in1);c+=(exp(-abs(en-uv.x)*170.)+exp(-abs(lv-uv.x)*170.))*.6*vec3(.8,.95,.95);c*=1.-.3*(exp(-max(0.,uv.x-en)*30.)*step(en,uv.x)+exp(-max(0.,lv-uv.x)*30.)*step(uv.x,lv));`));
add('frosted','Frosted glass',1.5,['p-ice'],G(`
 float e=sin(k*PI);e=ss(0.,.75,e);vec2 j=(vec2(N(q*95.),N(q*95.+40.))-.5)*.06*e+(vec2(N(q*31.),N(q*31.+9.))-.5)*.035*e;float m=ss(.4,.6,k);
 vec3 x=mix(bl(A,uv+j,.055*e),bl(B,uv+j,.055*e),m);vec2 g=gr(T0,uv,.006);float sp=N(q*180.)*N(q*140.+7.);x=mix(x,vec3(.86,.94,.98),.24*e);x+=(g.x+g.y)*.16*e+pow(sp,3.)*.9*e;
 float sw=exp(-pow((q.x+q.y*.5-mix(-1.6,1.6,k))*4.,2.));c=x+sw*.22*e;`));
add('crystalball','Crystal ball',1.8,[],G(`
 float D=R.x/min(R.x,R.y);float t=eio(k);vec2 C=vec2(mix(-.5*D-.48,.5*D+.48,t),.12*sin(k*PI*2.)*0.+.02);float Rd=.42;vec2 p=q-C;float r=length(p)/Rd;float d=C.x-q.x;
 float an=(C.x+.5*D)/Rd;vec3 bg=mix(a(uv),b(uv),ss(-.004,.004,d));float sh=exp(-pow(length((p-vec2(.0,Rd*.98))*vec2(1.,3.2))/Rd,2.)*2.4);bg*=1.-.55*sh;bg+=exp(-pow(length((p-vec2(.09,Rd*.95))*vec2(1.6,5.))/Rd,2.)*5.)*.5;
 if(r<1.){float z=sqrt(1.-r*r);vec3 n=vec3(p/Rd,z);vec2 im=-p*(1.25-.35*z)/(.25+.95*z);vec2 u=(C*.35+im)*min(R.x,R.y)/R+.5;float ca=.012*r*r;vec3 gx;for(int i=0;i<3;i++){vec2 uu=(u-.5)*(1.+ca*float(i-1)*2.)+.5;gx[i]=mix(a(uu)[i],b(uu)[i],ss(.35,.65,k));}
  float fr=pow(1.-z,3.);vec3 l=normalize(vec3(-.45,-.65,.6));float s1=pow(sat(dot(n,l)),90.);float wi=ss(.02,.0,abs(n.x+.42)-.1)*ss(.02,0.,abs(n.y+.5)-.13)*.55;gx=gx*(1.02-.4*fr)+vec3(.85,.93,1.)*fr*.55+s1*1.5+wi*.4+pow(sat(dot(n,-l*vec3(1,1,-1))),12.)*.3;c=mix(bg,gx,ss(1.,.985,r));}else c=bg;`));
add('mirrortiles','Turning mirrors',1.7,[],G(`
 vec2 s=R/min(R.x,R.y);vec2 n=asp<1.?vec2(4.,ceil(4.*s.y)):vec2(ceil(4.*s.x),4.);vec2 g=(q/s+.5)*n,i=floor(g),f=fract(g)-.5;float dl=(i.x/n.x+i.y/n.y)*.28+h2(i)*.09;float t=eio(rg(dl+.04,dl+.6,k)),th=t*PI;
 float cs=cos(th),sn=sin(th);float px=f.x;float pr=1./(1.-0.0);float x=px/(max(abs(cs),.02));float pz=x*sn;float ff=1.+pz*.35*sign(cs);vec2 l=vec2(x*ff,f.y*ff);bool in1=abs(l.x)<.488&&abs(l.y)<.488;
 vec3 back=vec3(.03,.032,.04)*(1.+.7*(1.-length(q)));if(in1&&abs(cs)>.02){vec2 u=(i+.5+l)/n;vec3 y=cs>0.?a(u):b(u);float rl=pow(sat(sn),1.5);vec2 ru=vec2(uv.x+sn*.7*sign(cs)+l.x*.2,uv.y*.6+.1);vec3 rf=(cs>0.?bl(B,ru,.02):bl(A,ru,.02))*1.1+.08;y=mix(y,rf,rl*.75);
  float gt=exp(-pow((l.x+l.y*.35+cs*1.3)*3.4,2.))*sn;y+=gt*.8;float bv=max(abs(l.x),abs(l.y));y+=ss(.455,.47,bv)*sn*(.35+.4*sign(l.x+l.y));y*=1.-.3*sn;c=y;}else c=back;`));
add('glassblocks','Glass blocks',1.6,[],G(`
 vec2 n=vec2(5.);vec2 g=q*n+vec2(.5,k*.8),i=floor(g),f=fract(g)-.5;float dl=h2(i)*.22+ (1.-uv.y)*.16;float in1=ss(dl,dl+.16,k)*ss(1.,.84,k+dl*.35-.08);float m=ss(.42,.58,k+(h2(i+9.)-.5)*.2);
 vec2 e=abs(f);float bx=max(e.x,e.y);vec2 nn=sign(f)*pow(e*2.,vec2(5.));vec2 wv=vec2(sin(f.y*9.+i.x*2.),cos(f.x*9.+i.y*3.))*.18;vec2 rf=(-f*.55+nn*.5+wv*.3)/n*min(R.x,R.y)/R;
 vec3 x=mix(bl(A,uv+rf,.006),bl(B,uv+rf,.006),m);x=x*vec3(.9,1.,.98)+.03;x+=pow(sat(dot(nn+wv*.5,normalize(vec2(-1.,-1.)))),2.)*.35;x-=sat(dot(nn,normalize(vec2(1.,1.))))*.16;
 x=mix(x,vec3(.82,.84,.84)*(.8+.2*N(q*90.)),ss(.462,.475,bx));x+=exp(-abs(bx-.4)*60.)*.1;c=mix(mix(a(uv),b(uv),step(.5,k)),x,in1);`));
add('kaleido','Crystal kaleidoscope',1.6,[],G(`
 float e=sin(k*PI);e=ss(0.,1.,e);float an=atan(q.y,q.x)+k*1.6*e,r=length(q);float s=PI/3.;float aa=abs(mod(an,2.*s)-s);vec2 p=vec2(cos(aa),sin(aa))*r;p=p*1.15-vec2(.32+.25*k,.1);for(int i=0;i<2;i++){p=abs(p)-.17;p=rot(.7+k)*p;}
 vec2 pk=mix(q,p*1.2,e);float m=ss(.42,.58,k+(r-.4)*.12);vec3 x;for(int i=0;i<3;i++){vec2 u=pk*(1.+float(i-1)*.018*e)*min(R.x,R.y)/R+.5;x[i]=mix(a(u)[i],b(u)[i],m);}
 vec2 fw=vec2(dFdx(pk.x),dFdy(pk.x));float fa=N(floor(p*7.)+floor(aa*8.));c=x*(1.+.22*e*(fa-.4));float eg=exp(-min(abs(aa),abs(aa-s))*r*120.);c+=vec3(.85,.95,1.)*eg*.5*e+pow(fa,8.)*.4*e;`));
add('freeze','Frozen over',1.9,['p-ice','p-frost'],G(`
 float r=length(q*vec2(1.,.9));float D=length(R)/min(R.x,R.y)*.5;vec3 i1=ph(T0,uv),i2=ph(T1,uv);float t=L(i1);float g=ss(0.,.46,k)*1.55*D;float d=r-(D*1.12-g)+(t-.5)*.5+(F(q*9.)-.5)*.25;float ic=ss(0.,.13,d);
 vec2 n=gr(T0,uv,.006)+gr(T1,uv,.006)*.4;vec2 rf=n*.11*ic;float me=k*2.5-1.4,h=ss(0.,.16,me-(1.-t)*.35-F(q*4.)*.55);vec3 x=bl(A,uv+rf,.012*ic);vec3 y=bl(B,uv+rf*(1.-h),.012*(1.-h));
 x=mix(x,y,ss(.5,.62,k));vec3 fz=mix(x*vec3(.75,.92,1.08),i1*1.08+.05,.6);fz+=vec3(.8,.92,1.)*max(0.,n.x+n.y)*.5;c=mix(x,fz,ic*(1.-h));c+=vec3(.8,.94,1.)*exp(-abs(d-.03)/.02)*.3*(1.-ss(.45,.55,k));
 c+=vec3(.7,.9,1.)*h*(1.-h)*.9;`));
add('chrome','Liquid chrome',1.7,[],`
 float ht(vec2 q){float e=k*1.8;vec2 p=q*1.7+vec2(sin(q.y*2.3+e*2.),cos(q.x*2.6-e*1.6))*.55;return (sin(p.x*2.2+sin(p.y*1.9+e*2.)*1.3)+sin(p.y*2.7-e*1.7+sin(p.x*2.4)*1.2))*.2+.5;}
 vec3 env(vec3 r){float y=r.y*.5+.5+r.x*.12;vec3 s=mix(vec3(.93,.96,1.),vec3(.28,.36,.5),ss(.0,.48,y));vec3 g=mix(vec3(.02,.02,.03),vec3(.62,.58,.56),ss(.5,1.,y));vec3 x=mix(s,g,ss(.4,.54,y));return x+ss(.12,.0,abs(y-.2))*.5+ss(.03,0.,abs(y-.72))*.35;}
 void go(vec2 q,inout vec3 c){float h=ht(q),e=.012;vec2 g=vec2(ht(q+vec2(e,0.))-h,ht(q+vec2(0.,e))-h)/e;float r=length(q-vec2(.0,.0));float t=k*2.5;float d=t-.25-r*.75-(1.-h)*.75,d2=t-1.4-r*.6-h*.75;
  float al=ss(0.,.012,d);float rim=ss(.13,.0,d);vec2 nn=g*.55+normalize(q+1e-4)*rim*1.6;vec3 n=normalize(vec3(-nn,1.));vec3 rr=reflect(vec3(0,0,-1),n);vec3 ch=env(rr);ch=mix(ch,mix(bl(A,uv+rr.xy*.4,.03),bl(B,uv+rr.xy*.4,.03),ss(.4,.6,k)),.22);
  vec3 x=a(uv+nn*.02*ss(-.1,0.,d))*(1.-.4*ss(-.12,0.,d)*(1.-al));c=mix(x,ch,al);float m=ss(0.,.012,d2);vec3 y=b(uv+nn*.03*ss(.3,0.,d2));y*=1.-.35*ss(.1,0.,d2);c=mix(c,y,m);c+=exp(-abs(d2)/.012)*.5*step(.01,t-1.3);}`);

group('Paper and fabric');
add('tear','Torn paper',1.6,['p-paper'],G(`
 float sx=(F(vec2(uv.y*5.,3.))-.5)*.2+(F(vec2(uv.y*28.,8.))-.5)*.035,o1=eio(rg(.16,1.,k)),rip=ss(0.,.12,rg(.02,.5,k)*1.25-(1.-uv.y)*1.);float op=o1*.72+rip*.018;
 float lean=(uv.y-.5)*o1*.12;vec2 l=vec2(uv.x+op+lean,uv.y+o1*.05),r=vec2(uv.x-op-lean,uv.y-o1*.03);float el=.5+sx-l.x,er=r.x-(.5+(F(vec2(r.y*5.,3.))-.5)*.2+(F(vec2(r.y*28.,8.))-.5)*.035);el=.5+(F(vec2(l.y*5.,3.))-.5)*.2+(F(vec2(l.y*28.,8.))-.5)*.035-l.x;
 float wl=.028+.045*F(vec2(l.y*13.,1.)),wr=.012+.02*F(vec2(r.y*17.,5.));vec3 pt=ph(T0,uv*1.4);float sh=(ss(.12,0.,-el)*step(el,0.)+ss(.12,0.,-er)*step(er,0.))*.5;c=b(uv)*(1.-sh*ss(0.,.1,op)*ss(1.,.7,k));
 float li=.9+.18*L(ph(T0,l))+.02;if(er>0.){vec3 x=a(r);float cu=ss(.16,0.,er)*o1;x*=1.-.22*cu;x=mix(pt*1.08,x,ss(wr-.004,wr+.004,er+(N(q*120.)-.5)*.01));c=x;}
 if(el>0.){vec3 x=a(l);float cu=ss(.2,0.,el)*o1;x*=1.+.12*cu;x=mix(pt*1.1*(.92+.1*N(q*200.)),x,ss(wl-.004,wl+.004,el+(N(q*120.)-.5)*.012));c=x;}
 if(k<.02)c=a(uv);`));
add('crumple','Crumpled paper',1.8,['p-bw'],G(`
 float cr=ss(0.,.42,k),un=ss(1.,.58,k),e=min(cr,un);float s=mix(1.,.52,ss(.12,.48,k)*ss(.95,.55,k));vec2 p=rot((k-.5)*1.1*ss(.1,.5,k)*ss(1.,.55,k)*1.4)*q/s;vec2 u=p*min(R.x,R.y)/R+.5;
 vec2 dm=R/min(R.x,R.y)*.5;vec2 ab=abs(p);float an=atan(p.y,p.x);float bs=max(ab.x/dm.x,ab.y/dm.y);float rd=length(p)/(min(dm.x,dm.y)*1.18);float shp=mix(bs,rd+(N(vec2(cos(an),sin(an))*2.6+5.)-.5)*.5,ss(.15,.45,k)*ss(.9,.58,k));
 vec3 h=ph(T0,uv*mix(1.,.8,e)+.0);vec2 g=gr(T0,u*.9,.008);float li=mix(1.,.34+1.15*L(ph(T0,u*.9)),e*.95);vec2 rf=g*.12*e;vec3 x=mix(a(u+rf),b(u+rf),step(.5,k));x*=li;x+=max(0.,g.x+g.y)*.22*e;x*=1.-.4*e*ss(.55,1.05,rd);
 vec3 bg=mix(a(uv),b(uv),ss(.4,.6,k));bg=(k<.5?bl(A,uv,.03*e):bl(B,uv,.03*e))*mix(1.,.32,e);float sd=ss(1.35,.75,mix(bs,rd,.6)-.02);bg*=1.-.5*sd*e;c=mix(bg,x,ss(1.,.985,shp));`));
add('pagecurl','Page turn',1.6,['p-paper'],G(`
 vec2 s=R/min(R.x,R.y);vec2 dr=normalize(vec2(-1.,-.36));float L0=dot(abs(dr),s)*.5;float rad=.13;float X=mix(L0+.02,-L0-rad*3.4,mix(k,eio(k),.5));float t=dot(q,-dr);vec2 pd=vec2(-dr.y,dr.x);
 float d=t-X;c=a(uv);vec3 y=b(uv);vec2 toU=min(R.x,R.y)/R;
 if(d>0.)c=y*(1.-.55*exp(-max(0.,d-rad*.6)*7.)*step(0.,d));if(d<=0.)c=a(uv);
 if(d>0.&&d<rad){float th=asin(d/rad);float a1=th*rad,a2=(PI-th)*rad;vec2 u1=q-dr*(a1-d),u2=q-dr*(a2-d);vec2 v1=u1*toU+.5,v2=u2*toU+.5;
  if(all(greaterThan(v1,vec2(0)))&&all(lessThan(v1,vec2(1))))c=a(v1)*(1.-.45*pow(d/rad,3.));
  if(all(greaterThan(v2,vec2(0)))&&all(lessThan(v2,vec2(1)))){vec3 pp=mix(ph(T0,v2)*1.02,a(v2),.13);c=pp*(.62+.42*cos(th-.6))+pow(cos(th-.75),24.)*.18;}}
 else if(d<=0.){vec2 u2=q-dr*(PI*rad-2.*d);vec2 v2=u2*toU+.5;vec2 e=min(v2,1.-v2)/toU;float in1=min(e.x,e.y);if(in1>0.){vec3 pp=mix(ph(T0,v2)*1.02,a(v2),.13);c=pp*(.93+.08*ss(-.4,0.,d));}else c*=1.-.42*exp(in1*13.);}`));
const SILK=(rate,g)=>G(`
 float t=k*2.95-.36,X=uv.x*.62+(1.-uv.y)*.5;float w=(N(vec2(q.y*3.,k*2.))-.5)*.22+(N(vec2(q.y*7.+3.,k*3.))-.5)*.07;float d=t-X-w,e=t-1.42-X-(N(vec2(q.y*2.6+7.,k*2.))-.5)*.25-(N(vec2(q.y*8.+1.,k*3.))-.5)*.06;
 vec3 f=lp(T0,cvr(uv*vec2(.92,.92)+vec2(.04,.04+k*.05)),k*${rate});f*=${g};float hm=ss(.09,.0,d),hm2=ss(-.1,-.07,e);
 float fold=sin((d*9.+N(q*3.)*2.))*.5+.5;f*=mix(1.,.55+.75*pow(sin(d/.09*PI*.5+.2),2.),hm);f*=mix(1.,.6+.8*pow(sat(1.-abs(e+.045)/.045),1.5),hm2*step(e,0.));
 vec3 x=a(uv)*(1.-.5*exp(-max(0.,-d)*13.));vec3 y=b(uv)*(1.-.5*exp(-max(0.,e)*13.)*(1.-ss(.85,1.,k)));c=mix(x,f,ss(0.,.004,d));c=mix(c,y,ss(0.,.004,e));`);
add('redsilk','Red silk',1.7,['silkr'],SILK('1.','1.12+vec3(.04,0.,0.)'));
add('blacksatin','Black satin',1.7,['silkk'],SILK('1.','1.1'));
add('curtain','Theater curtain',2,['p-curt2'],G(`
 float cl0=eio(rg(0.,.42,k)),op=eio(rg(.56,1.,k)),cov=min(cl0,1.-op);float sd=uv.x<.5?uv.x:1.-uv.x;float sg=uv.x<.5?1.:-1.;float ed0=cov*.515;float sw=sin(uv.y*3.+k*9.)*.012*(1.-cov)*4.*cov;float gat=1.-uv.y;float E=ed0-(1.-cov)*.06*sin(uv.y*PI)+sw;
 float d=E-sd;float u=sd/max(E,.02);float fd=u*4.5+N(vec2(u*5.,2.))*.8;float wv=fd*2.*PI+sin(uv.y*4.+k*5.)*.35*(1.+gat);float n=cos(wv),h=sin(wv);float li=.24+.62*pow(.5+.5*sin(wv+.8),1.6)+.18*pow(sat(sin(wv+.4)),14.);
 vec3 tx=ph0(T0,vec2(.12+u*.28,uv.y));float g=N(vec2(q.x*160.,q.y*90.))*.5+N(q*220.)*.5;vec3 cur=vec3(.62,.015,.045)*li*(.86+.28*g)*(1.08-.42*uv.y);vec3 tp=ph0(T0,vec2(.02+.6*u,uv.y*.9+.05));cur=mix(cur*.55,tp*1.5*(.75+.5*li),.72);cur+=vec3(.8,.12,.14)*pow(sat(sin(wv+.55)),22.)*.16;
 float hem=uv.y-.965-.006*h;cur=mix(cur,vec3(.72,.5,.14)*(.35+li)*(.7+.6*step(.5,fract(q.x*90.))),ss(0.,.004,hem));
 vec3 bg=mix(a(uv),b(uv),step(.5,k))*(1.-.55*exp(-max(0.,-d)*16.))*mix(1.,.6,cov);c=mix(bg,cur*(1.-.4*ss(.03,0.,d)),ss(0.,.003,d));`));
add('foldpaper','Folding paper',1.6,['p-paper'],G(`
 float n=6.;float t=eio(k);float X=mix(1.,0.,t);float u=uv.x/max(X,.001);vec2 p=vec2(u,uv.y);float th=acos(clamp(X,.0,1.));float i=floor(u*n),f=fract(u*n);float up=mod(i,2.)<.5?f:1.-f;float pz=up*sin(th)*.16;float y=(uv.y-.5)*(1.-pz*1.5)+.5;
 vec3 bg=b(uv);bg*=1.-.55*exp(-max(0.,uv.x-X)*9.)*(1.-t);if(uv.x<X&&k<.985){vec3 pp=ph(T0,vec2(u,y));vec3 x=a(vec2(u,y))*mix(1.,.72+.34*L(pp),ss(0.,.1,k));float sh=mod(i,2.)<.5?1.+.12*sin(th):1.-.55*sin(th);x*=sh;x*=1.-.28*sin(th)*exp(-min(f,1.-f)*16.);x+=exp(-abs(mod(i,2.)<.5?1.-f:f)*60.)*.16*sin(th);
  bool in1=y>0.&&y<1.;c=in1?x:bg*.6;}else c=bg;`));
add('strips','Ripped strips',1.7,['p-kraft'],G(`
 float n=6.;float yy=uv.y*n;c=vec3(0);vec3 y0=b(uv);float sh=0.;bool hit=false;vec3 col=vec3(0);
 for(float z=0.;z<2.;z++){float i=floor(yy)+(z<.5?0.:(fract(yy)<.5?-1.:1.));if(i<0.||i>n-1.)continue;float dir=mod(i,2.)<.5?1.:-1.;float t=ei(rg(.05+h1(i+2.)*.22,.72+h1(i+2.)*.26,k)*1.0);float X=uv.x-dir*t*1.35;float ro=(X-.5)*dir*t*.12*asp;float y=uv.y-ro;
  float e0=i/n+(F(vec2(X*7.*asp,i*3.1))-.5)*.05+(N(vec2(X*70.*asp,i))-.5)*.008,e1=(i+1.)/n+(F(vec2(X*7.*asp,(i+1.)*3.1))-.5)*.05+(N(vec2(X*70.*asp,i+1.))-.5)*.008;if(i<.5)e0=-1.;if(i>n-1.5)e1=2.;
  float d=min(y-e0,e1-y);float ex=min(X,1.-X)*asp*1.;float dd=min(d,ex);if(dd>0.){vec3 x=a(vec2(X,y));vec3 pp=ph(T0,vec2(X,y)*1.3);float fb=.006+.012*N(vec2(X*30.,i*5.));float op=ss(.01,.06,t);x=mix(pp*1.55+.1,x,mix(1.,ss(fb-.002,fb+.003,d),op));x*=mix(1.,.78+.5*L(pp),op*.55);if(!hit){col=x;hit=true;}}else sh=max(sh,exp(dd*42.)*ss(0.,.08,t)*.55);}
 c=hit?col:y0*(1.-sh);`));
add('goldsatin','Gold satin',1.7,['silkg'],SILK('.8','vec3(1.12,1.02,.86)'));
add('poster','Peeling poster',1.8,['p-conc','p-paper'],G(`
 vec2 s=R/min(R.x,R.y),toU=min(R.x,R.y)/R;vec2 dr=normalize(vec2(-.42,1.));float L0=dot(abs(dr),s)*.5,rad=.075;float t=dot(q,-dr);float wob=(F(vec2(dot(q,vec2(dr.y,-dr.x))*4.,k*2.))-.5)*.1;float X=mix(L0+.03,-L0-.35,eio(rg(0.,.7,k)))+wob;float d=t-X;
 vec3 w=ph(T0,uv);vec2 g=gr(T0,uv,.004);float m=ss(0.,.25,k*2.3-1.2-(1.-L(w))*.5-uv.y*.55);vec3 wall=w*.78*(1.+(g.x+g.y)*1.2);float glu=ss(.52,.7,F(q*vec2(5.,9.)));wall=mix(wall,w*.98+.05,glu*.4);vec3 y=mix(wall,b(uv),m);y=mix(y,b(uv)*(w*1.15),m*(1.-m)*2.);
 c=d>0.?y*(1.-.6*exp(-max(0.,d-rad*.5)*9.)*ss(1.,.7,k)):a(uv)*(.9+.12*L(ph(T1,uv)));
 if(d>0.&&d<rad){float th=asin(d/rad);vec2 v1=(q-dr*(th*rad-d))*toU+.5,v2=(q-dr*((PI-th)*rad-d))*toU+.5;if(v1.x>0.&&v1.x<1.&&v1.y>0.&&v1.y<1.)c=a(v1)*(1.-.5*pow(d/rad,3.));if(v2.x>0.&&v2.x<1.&&v2.y>0.&&v2.y<1.)c=ph(T1,v2)*vec3(.93,.9,.84)*(.55+.45*cos(th-.6));}
 else if(d<=0.){vec2 v2=(q-dr*(PI*rad-2.*d))*toU+.5;vec2 e=min(v2,1.-v2)/toU;float in1=min(e.x,e.y)-.02*F(q*12.);if(in1>0.)c=ph(T1,v2)*vec3(.93,.9,.84)*(.82+.2*ss(-.3,0.,d));else c*=1.-.45*exp(in1*16.);}`));
})();
(()=>{const {group,add}=window.TR,G=s=>'void go(vec2 q,inout vec3 c){'+s+'}';
group('Gold and glitter');
const GL=(dir,edge,mul)=>G(`
 float t=k*2.95-.3,X=${dir};float n=(F(q*3.+k)-.5)*.35+(N(q*46.)-.5)*.09+(N(q*130.)-.5)*.05;float d=t-X-n,e=t-1.35-X-(F(q*3.4+7.-k)-.5)*.38-(N(q*50.+4.)-.5)*.1-(N(q*140.)-.5)*.05;
 vec3 f=lp(T0,cvr(uv*.94+.03),k*.6)*${mul};vec2 id=floor(q*165.);vec2 fd=fract(q*165.)-.5;float tw=(pow(h2(id+floor(k*26.)),30.)+pow(.5+.5*sin(h2(id)*60.+k*45.),60.)*.5)*(ss(.5,.1,length(fd))+.6*ss(.12,.0,abs(fd.x))*ss(.5,.0,abs(fd.y))+.6*ss(.12,.0,abs(fd.y))*ss(.5,.0,abs(fd.x)));f+=vec3(1.,.95,.85)*tw*.9;
 float al=ss(0.,.012,d)*ss(.012,0.,e);vec2 sq=rot(.5)*q*120.,sj=(h22(floor(sq)+3.)-.5)*.4;float sz=.12+.36*h2(floor(sq)+7.);float dt=ss(sz,sz*.6,length(fract(sq)-.5-sj));float sc=dt*(step(1.-.3*ss(-.26,0.,d),h2(floor(sq)))*step(d,0.)+step(1.-.3*ss(.28,0.,e),h2(floor(sq)+3.))*step(0.,e));
 vec3 bg=mix(a(uv)*(1.-.35*ss(-.08,0.,d)),b(uv),step(0.,e));bg*=1.-.3*exp(-max(e,0.)*14.)*step(0.,e)*(1.-ss(.85,1.,k));c=mix(bg,f,al);
 c=mix(c,${edge}*(.6+1.1*h2(floor(sq)+9.)),sat(sc)*(1.-al));`);
add('goldglitter','Gold glitter wave',1.6,['gglit'],GL('(uv.x*.55+(1.-uv.y)*.55)','vec3(1.,.74,.22)','vec3(1.04,.98,.85)'));
add('foilreveal','Gold foil',1.7,['p-foil','p-dfoil'],G(`
 float e=ss(0.,.34,k)*ss(1.,.62,k);vec2 g=gr(T0,uv,.007);vec3 f=ph(T0,uv+vec2(k*.05,0.));float sw=(q.x*.8+q.y)*.8;float li=pow(.5+.5*sin(sw*5.-k*13.+(g.x-g.y)*13.),3.);f=f*(.6+1.*li)+vec3(1.,.86,.5)*pow(li,7.)*.65;
 vec3 v=vor(q*3.4+1.7);float o1=h2(v.yz)*.4+length(q)*.16;float in1=ss(o1,o1+.13,k*1.55),ou=ss(o1,o1+.17,k*1.75-.98);vec2 of=(h22(v.yz)-.5)*.1;vec3 x=a(uv+g*.1*in1);c=mix(x,f,in1*ss(.0,.02,in1-.2+v.x*2.));
 vec3 y=b(uv);c=mix(c,y,ou);float ed=exp(-v.x*46.);c+=vec3(1.,.82,.4)*ed*(in1*(1.-in1)*3.+ou*(1.-ou)*3.4);`));
add('liquidgold','Liquid gold',1.8,['p-gold'],G(`
 float s=N(vec2(q.x*4.5,3.))*.5+N(vec2(q.x*12.,7.))*.13,d=k*2.75-.4-s*.8-uv.y-.0,s2=N(vec2(q.x*4.,11.))*.5+N(vec2(q.x*11.,5.))*.14,e=k*2.75-1.6-s2*.6-uv.y;
 vec2 w=vec2(sin(q.y*5.+k*7.)*.05,-k*.32);w+=F2(q*1.6+vec2(0.,-k*2.))*.16;vec3 f=ph(T0,uv*.8+.1+w);f=pow(f,vec3(.95,1.05,1.25))*vec3(1.12,.98,.78);float rim=exp(-abs(d-.018)/.016),r2=exp(-abs(e+.018)/.016);f*=1.-.45*ss(.06,.0,d);f+=vec3(1.,.9,.62)*(rim*.7+r2*.7);
 vec3 x=a(uv)*(1.-.5*ss(-.07,0.,d));c=mix(x,f,ss(0.,.005,d));vec3 y=b(uv)*(1.-.45*ss(.08,0.,e)*(1.-ss(.9,1.,k)));c=mix(c,y,ss(0.,.005,e));`));
add('silverglitter','Silver glitter fall',1.6,['sglit'],GL('uv.y*1.05','vec3(.92,.94,1.)','1.02'));
add('sequins','Sequin flip',1.7,['seqg'],G(`
 float n=13.;vec2 g=q*n;g.y*=1.1547;float row=floor(g.y);g.x+=mod(row,2.)*.5;vec2 i=vec2(floor(g.x),row),f=fract(g)-.5;f.y*=.93;float r=length(f);vec2 cc=(vec2(i.x+.5-mod(row,2.)*.5,(row+.5)/1.1547))/n;vec2 cu=cc*min(R.x,R.y)/R+.5;
 float dl=cu.x*.32+(1.-cu.y)*.28+h2(i)*.05;float t=eio(rg(dl,dl+.36,k)),th=t*PI,cs=cos(th),sn=sin(th);float edge=ss(dl-.2,dl+.02,k)*ss(dl+.56,dl+.36,k);vec2 l=vec2(f.x,f.y/max(abs(cs),.05));float rr=length(l);
 vec3 sh=fr(T0,h22(i),8.);vec3 y=cs>0.?a(uv):b(uv);vec3 pt=cs>0.?a(cu):b(cu);vec3 bg=vec3(.12,.08,.05)+sh*.12;y=mix(y,pt,.55*edge);
 float ti=(h2(i+4.)-.5)*.6;float gl=pow(sat(1.-abs(l.x*.8+l.y*1.1+ti+cs*sin(th)*2.)),9.);float act=sn;y=y*(1.-.35*act)+vec3(1.,.88,.62)*(sh*.75+gl*1.4)*act;y+=gl*.22*edge*pow(h2(i+floor(k*14.)),5.);y*=1.-.3*edge*ss(.38,.47,rr);
 c=mix(mix(y,bg,ss(.47,.49,rr)),y,1.-edge);`));
add('kintsugi','Marble and gold',1.8,['p-marble','p-gold'],G(`
 vec3 mb1=ph(T0,uv);vec3 v=vor(q*1.9+vec2(2.3,.7)+F2(q*2.6)*.5);float cv1=ss(0.,.3,k*1.5-(F(q*2.)*.5+uv.y*.25)*.6);float gr1=ss(.18,.5,k+.0*q.x-abs(q.y)*.12);float w=.016*gr1*(.6+.9*N(q*13.));
 float gol=ss(w,w-.004,v.x)*step(.001,w);vec3 gd=pow(ph(T1,uv*1.7),vec3(1.,1.1,1.4))*1.2;float bev=ss(w,w*.4,v.x);
 vec3 m=mix(a(uv),mb1*1.06,cv1);float o1=rg(.52+h2(v.yz)*.18,.76+h2(v.yz)*.22,k);float op=eio(o1);m=mix(m,b(uv),op);c=m*(1.-.35*ss(.03,0.,v.x-w)*gr1*ss(1.,.8,k));float gf=ss(1.,.82,k);c=mix(c,gd*(.75+.5*bev)+vec3(1.,.85,.5)*exp(-pow((q.x+q.y-mix(-1.7,1.9,k))*5.,2.))*.7,gol*gf);
 c+=vec3(1.,.78,.35)*exp(-max(v.x-w,0.)*60.)*.14*gr1*gf;`));
add('marbledoors','Marble doors',1.7,['p-marb2'],G(`
 float cl0=1.-pow(1.-rg(0.,.36,k),2.5),op=ei(rg(.52,1.,k))*.4+eio(rg(.52,1.,k))*.6;float cov=min(cl0,1.-op);float imp=exp(-abs(k-.37)*26.)*step(.36,k);vec2 j=vec2(0.,sin(k*230.))*.008*imp;
 vec2 u=uv+j;bool L1=u.x<.5;float E=.5*cov,sd=L1?u.x:1.-u.x,d=E-sd;vec2 tu=L1?vec2(u.x+.5-E,u.y):vec2(u.x-.5+E,u.y);vec3 bg=(k<.45?a(uv+j):b(uv+j))*(1.-.6*exp(-max(0.,-d)*13.)*step(.001,cov))*mix(1.,.75,cov);
 vec3 m=ph(T0,L1?tu:vec2(tu.x,tu.y))*1.0;float bv=ss(.016,.0,d);m*=1.-.3*bv;m+=.3*exp(-abs(d-.018)/.003);vec2 e=min(tu,1.-tu);float pn=min((sd+.5-E)-.06,min(d-.06,(min(u.y,1.-u.y)-.05)/asp*.6));m*=1.-.22*exp(-abs(pn)*260.)+.0;m+=vec3(.95,.75,.36)*exp(-abs(pn-.008)*420.)*.75;
 m+=exp(-pow((q.x*.7+q.y-mix(-2.,2.,k))*3.,2.))*.12;c=mix(bg,m,ss(0.,.0025,d));vec2 h=vec2(d-.045,(u.y-.5)/asp);float hd=length(max(abs(h)-vec2(.0045,.085),0.))-.006;c*=1.-.35*ss(.02,0.,hd+.0)*step(0.,d);if(hd<0.&&d>0.)c=vec3(.95,.72,.33)*(.55+.7*sat(1.-abs(h.x+.003)*150.));
 c+=vec3(.9,.86,.8)*imp*exp(-abs(u.x-.5)*9.)*F(q*9.+k*20.)*.5;`));
add('rosedust','Rose gold dust',1.6,['rglit'],G(`
 float e=sin(k*PI);vec3 f=lp(T0,cvr(vec2(uv.x,uv.y*.72)+vec2(0.,.0)),k*.9);vec3 bg=vec3(.42,.38,.33);float l=ss(.38,.72,L(f));float t=k*2.5-.55-uv.x*.7-(1.-uv.y)*.2+(F(q*3.)-.5)*.5;float wv=ss(0.,.3,t)*ss(1.35,.75,t);float m=ss(.45,.75,t);
 vec2 rf=F2(q*6.+k*3.)*.05*wv;vec3 x=mix(bl(A,uv+rf,.012*wv),bl(B,uv+rf,.012*wv),m);x=mix(x,x*vec3(1.,.8,.72)+vec3(.12,.05,.03),wv*.6);c=mix(x,pow(f,vec3(.8,1.,1.1))*vec3(1.25,.98,.9),l*wv);
 vec2 g=q*62.+vec2(-k*26.,sin(q.x*5.+k*4.)*4.);vec2 i=floor(g);float s=step(.93,h2(i))*ss(.42,.1,length(fract(g)-.5));vec2 g2=q*31.+vec2(-k*20.,cos(q.x*4.+k*5.)*3.);float s2=step(.93,h2(floor(g2)+5.))*ss(.45,.05,length(fract(g2)-.5));c+=vec3(1.3,.82,.66)*(s*.9+s2*.8)*(.4+.9*pow(.5+.5*sin(h2(i)*50.+k*40.),4.))*ss(0.,.12,t)*ss(1.6,.9,t);`));
add('diamond','Diamond facets',1.5,[],G(`
 float e=ss(0.,.3,k)*ss(1.,.7,k);vec2 p=rot(k*.9-.45)*q*(1.7-.35*e);float an=atan(p.y,p.x),r=length(p);float s=PI/8.;float id=floor(an/(2.*s)+.5),aa=an-id*2.*s;vec2 l=r*vec2(cos(aa),abs(sin(aa)));float ring=l.x<.3?0.:(l.x+l.y*1.4<.62?1.:(l.x-l.y*.9<.72?2.:3.));float sg=sign(sin(aa));
 vec2 fid=vec2(mod(id,8.)+sg*.3*step(.5,ring),ring);float h=h2(fid*3.1+1.),h3=h2(fid*5.7+4.);vec2 rf=vec2(h-.5,h3-.5)*.6*e;float m=ss(.36,.64,k+(h-.5)*.3);vec3 x;for(int i=0;i<3;i++){vec2 u=uv+rf*(1.+float(i-1)*.07);x[i]=mix(a(u)[i],b(u)[i],m);}
 float fl=pow(.5+.5*sin(h*40.+k*17.),9.);x=x*(1.-.35*e+.7*e*h3)+vec3(1.)*fl*e*.32;x+=pal(h+l.x*.8+k)*.16*e;float ed=min(min(abs(l.x-.3),abs(l.y)),min(abs(l.x+l.y*1.4-.62)*.6,abs(l.x-l.y*.9-.72)*.7));x+=exp(-ed*260.)*.5*e;
 float st=0.;for(int i=0;i<5;i++){float f=float(i);vec2 o2=q-(h22(vec2(f,3.))-.5)*vec2(.9,1.2);float w=pow(sat(sin(k*9.+f*1.9)),6.)*e;st+=w*(.0016/(abs(o2.x*o2.y)*14.+.0016)*exp(-length(o2)*9.)+.0008/(dot(o2,o2)+.0006));}c=x+st;`));
add('goldleaf','Gold leaf flakes',1.7,['p-foil'],`
 vec4 lf(vec2 q,float n,float sd,float am){vec2 g=q*n+vec2(k*2.2*(1.+sd*.3),-k*n*(.9+.25*sd)+sd*7.);vec2 i=floor(g),f=fract(g)-.5;vec2 r=h22(i+sd*13.);float th=k*(9.+r.x*9.)+r.y*6.28;f-=(r-.5)*.32;f=rot(th*.35+r.x*6.)*f;f.y/=max(.12,abs(cos(th)));float an=atan(f.y,f.x);float d=length(f)-(.17+.15*r.x)*(.72+.55*N(vec2(cos(an),sin(an))*1.7+r*9.));
  float on=step(r.y,am)*ss(.012,-.012,d);vec3 t=ph(T0,fract(r*3.)+f*.35);float li=.5+.9*abs(cos(th))+.0;return vec4(t*vec3(1.25,1.05,.7)*li+vec3(1.,.9,.6)*pow(abs(sin(th+.7)),14.)*.8,on);}
 void go(vec2 q,inout vec3 c){float e=sin(k*PI);float am=pow(e,1.5)*1.05;float m=ss(.42,.6,k+(F(q*3.)-.5)*.3);c=mix(a(uv),b(uv),m);c*=1.-.15*e;for(int j=0;j<6;j++){float s=float(j);vec4 x=lf(q+vec2(s*.37,s*.21),mix(9.,2.1,s/5.),s+1.,am*(j>2?1.:.8));c=mix(c,x.rgb*(j==0?.75:1.),x.a);}}`);

group('Nature');
/* photographed petals or leaves tumbling: cols x rows pictures on one sheet, n of them */
const SPR=(cx,cy,n0,sz)=>`
 vec4 sp(vec2 q,float n,float sd,float am,vec2 mv,float bz){vec2 g=q*n;g.x-=k*n*mv.x*(.7+.12*sd)+sin(k*6.+sd*2.)*.25;g.y-=k*n*mv.y*(.8+.1*sd);g+=sd*7.3;vec2 i=floor(g),f=fract(g)-.5;vec2 r=h22(i+sd*13.),r2=h22(i+sd*5.+40.);if(r.y>am)return vec4(0);
  f-=(r2-.5)*.22;float t1=k*(3.5+r.x*4.)+r2.x*6.28,t2=k*(2.5+r2.y*4.)+r.y*17.;f=rot(r2.y*6.28+k*3.*(r.x-.5))*f;float c1=cos(t1),c2=cos(t2)*.35+.65;f.y/=max(.16,abs(c1));f.x/=c2;f.x+=f.y*f.y*.5*sin(t1);float s=${sz}*(.62+.38*r.x);vec2 u=f/s*.5+.5;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return vec4(0);if(c1<0.)u.x=1.-u.x;
  float id=floor(r2.x*${n0}.*.999);vec2 cell=vec2(mod(id,${cx}.),floor(id/${cx}.));vec2 at=(cell+clamp(u,.015,.985))/vec2(${cx}.,${cy}.);vec4 t=textureLod(T0,at,max(bz,log2(float(textureSize(T0,0).x)/${cx}./(2.*s)*n/min(R.x,R.y))));float li=.74+.4*sin(t1+.6)*(u.y-.2)+.26*abs(c1);if(c1<0.)li*=.8;t.rgb=t.rgb*li+vec3(1.,.9,.8)*pow(sat(sin(t1+u.x*1.4)),10.)*.14;return t;}`;
add('clouds','Through the clouds',1.8,['cloud2','cloud'],G(`
 float e=sin(k*PI),z=k*1.5;vec3 f=cl(T0,cv((uv-.5)*(1.-.35*k)+.5),k);float al=0.;vec3 col=vec3(0);
 for(int i=0;i<4;i++){float s=fract(float(i)*.25+k*.9),sc=mix(3.4,.5,s);vec2 p=q*sc+float(i)*5.3;float n=F(p+F2(p*.8)*1.1);float w=sin(s*PI);float d=ss(.62-.36*e,1.-.36*e,n+.06*e)*w;float li=.82+.6*(n-F(p+vec2(.1,.16)));vec3 cc=mix(vec3(.72,.79,.9),vec3(1.02,1.01,1.),sat(li*.9+.1));col=mix(col,cc,d);al=al+(1.-al)*d;}
 float full=ss(.55,.95,e);vec3 sk=f*1.06;col=mix(col,sk,.55*full);al=max(al,full*.96);vec3 x=mix(a((uv-.5)*(1.-.25*k)+.5),b((uv-.5)*(1.18-.18*k)+.5),ss(.46,.54,k));c=mix(x,col/max(al,.001)*mix(1.,al,1.-full),sat(al));`));
add('blizzard','Blizzard',1.7,['snow'],G(`
 float e=sin(k*PI);float n=F(vec2(q.x*1.6-k*5.,q.y*2.6+k*1.5)+F2(q*2.)*1.);float al=sat(ss(.75,.15,abs(k-.5)*2.)*1.5-.55+n*1.05*e);al*=ss(0.,.25,e);vec3 x=mix(a(uv),b(uv),ss(.44,.56,k));x=mix(x,vec3(L(x))*vec3(.92,.97,1.05),.5*e);c=mix(x,vec3(.88,.92,.97)*(.84+.3*n),al*.97);
 float s=0.;for(int j=0;j<6;j++){float f=float(j),nn=34.-f*5.4;vec2 g=rot(-.42)*q*nn;g.x-=k*(26.+f*17.);g.y+=sin(g.x*.3+f)*.4;vec2 i=floor(g),r=h22(i+f*17.),p=fract(g)-.5-(r-.5)*.55;p.x*=.34;float sz=.07+.13*r.x;s+=step(.35,r.y)*ss(sz,sz*(.2+.1*f*.3),length(p))*(j>3?.65:.95);}
 c=mix(c,vec3(1.,1.,1.),sat(s)*ss(0.,.2,k)*ss(1.,.8,k));vec3 f=lp(T0,cv(uv),k*1.5);c=scr(c,f*e);`));
add('petals','Rose petals',1.8,['p-petals'],SPR(4,2,8,.46)+`
 void go(vec2 q,inout vec3 c){float e=sin(k*PI),am=pow(e,1.3)*1.15;float m=ss(.45,.58,k+(F(q*3.)-.5)*.25);c=mix(a(uv),b(uv),m);
  for(int j=0;j<7;j++){float s=float(j),n=mix(7.,1.5,pow(s/6.,.8));vec2 of=vec2(s*.37,s*.61);float sh=sp(q+of-vec2(.014,.022)*(6./n),n,s+1.,am,vec2(.45,1.15),2.).a;c*=1.-.34*sh;vec4 x=sp(q+of,n,s+1.,am,vec2(.45,1.15),j>5?2.5:0.);c=mix(c,x.rgb,x.a);}}`);
add('sandstorm','Sandstorm',1.7,['p-sand'],G(`
 float e=sin(k*PI);vec2 w=F2(q*1.8+vec2(-k*4.,k))*1.3;float n=F(vec2(q.x*1.7-k*7.,q.y*3.)+w);float t=k*2.7-.35-uv.x*.8;float al=ss(-.1,.45,t+(n-.5)*.9)*ss(1.65,.95,t+(n-.5)*.9);float m=ss(.62,.8,t+(n-.5)*.3);
 float gn=N(vec2(q.x*70.-k*260.,q.y*170.))*.6+N(vec2(q.x*40.-k*190.,q.y*110.))*.4;vec3 sd=mix(vec3(.56,.36,.18),vec3(.96,.76,.5),n*1.15)*(.86+.3*gn);sd=mix(sd,ph(T0,uv+w*.03)*1.05,.3);vec3 x=mix(a(uv+w*.012*al),b(uv+w*.012*al),m);x=mix(x,x*vec3(1.08,.93,.7),e*.7);c=mix(x,sd,al*.96);
 float st=step(.965,N(vec2(q.x*42.-k*320.,q.y*230.)));c+=vec3(1.,.82,.55)*st*.45*e;`));
add('dunes','Blown sand',1.8,['p-sand'],G(`
 vec3 s=ph(T0,uv);float h=L(s);float t=k*2.7-.4-uv.x*.7-uv.y*.12;float n=(F(q*vec2(3.,7.))-.5)*.5+(h-.55)*.45+(N(q*170.)-.5)*.13;float d=t+n,e=t-1.2+n;float in1=ss(0.,.05,d),ou=ss(0.,.05,e);vec2 g=gr(T0,uv,.004);
 vec3 x=a(uv)*(1.-.35*ss(-.1,0.,d)*(1.-in1));c=mix(x,s*1.1*(1.+(g.x+g.y)*.6)*(.93+.14*N(q*260.)),in1);c=mix(c,b(uv)*(1.-.4*ss(.14,.0,e)),ou);
 float wi=N(vec2(q.x*30.-k*120.,q.y*150.+sin(q.x*9.+k*20.)*3.));float dr=(ss(-.32,0.,d)*step(d,.0)+ss(.4,0.,e)*step(0.,e));c=mix(c,vec3(.95,.74,.47),step(.72,wi)*dr*.75);`));
add('concrete','Breaking wall',1.8,['p-conc'],G(`
 vec3 w=ph(T0,uv);vec3 v=vor(q*3.1+F2(q*4.)*.45);float h=h2(v.yz),hg=h2(v.yz+5.);float r=length(q);float in1=ss(0.,.16,k*1.5-h*.35-abs(uv.y-.5)*.25);float cr=ss(.32,.52,k)*(.014+.018*h);
 float fall=max(0.,k-.5-h*.16-r*.1);float gone=step(.001,fall)*ss(.0,.16,fall+.02);vec2 of=vec2((hg-.5)*fall*.5,-fall*fall*7.);float zz=ss(.0,.2,fall);
 vec2 g=gr(T0,uv,.004);vec3 wl=w*(.98+(g.x+g.y)*1.6);wl*=1.-ss(cr+.02,cr,v.x)*.85*ss(.3,.36,k);wl+=.12*exp(-abs(v.x-cr-.012)*160.)*ss(.35,.45,k);vec3 x=mix(a(uv),wl,in1);
 vec3 y=b(uv)*(1.-.5*ss(1.,.65,k));float sc=1.-zz;float ins=step(1.-sc+.0,v.x*4.+sc*.98);vec3 wl2=ph(T0,uv+of)*(1.-.45*zz);c=fall>0.?mix(y,wl2,step(zz*.42,v.x)*(1.-ss(.14,.2,fall))):x;
 float du=F(q*2.6+vec2(0.,k*2.)+F2(q*3.)*1.);c=mix(c,vec3(.72,.69,.65)*(.8+.4*du),sat(du*1.5-.35)*ss(.45,.62,k)*ss(1.,.66,k)*.85);`));
add('planks','Wood planks',1.7,['p-wood'],G(`
 float n=asp<1.?7.:5.;float i=floor(uv.y*n),f=fract(uv.y*n);float dir=mod(i,2.)<.5?1.:-1.;float dl=h1(i+3.)*.12;float t1=eo(rg(.02+dl,.34+dl,k)),t2=ei(rg(.54+dl,.88+dl,k));float X=uv.x+dir*(1.-t1)*1.08-dir*t2*1.08;bool on=X>0.&&X<1.;
 vec3 bg=(k<.5?a(uv):b(uv));float sd=0.;{float ex=X<0.?-X:X-1.;sd=on?1.:exp(-max(ex,0.)*18.);}bg*=1.-.55*sd*(on?0.:1.);
 vec2 tu=vec2((i+.5+(f-.5)*.86)/n*1.0,X*.9);vec3 w=ph0(T0,vec2(fract(h1(i)*7.)*.6+f*.26,X*.8+h1(i+9.)*.2));w*=mix(.72,1.15,h1(i+5.));float ed=min(f,1.-f);w*=ss(.0,.045,ed)*.55+.45;w+=.13*exp(-abs(f-.05)*60.);w*=1.-.25*ss(.8,1.,f);vec2 nl=vec2(min(X,1.-X)*asp*n-.28,abs(f-.5)-.24);float ns=length(nl);w*=1.-.5*ss(.09,.05,ns);w=mix(w,vec3(.42,.42,.44)*(1.+nl.y*-9.),ss(.055,.045,ns));c=on?w:bg;`));
add('leaves','Autumn leaves',1.8,['p-leaves'],SPR(2,2,4,.47)+`
 void go(vec2 q,inout vec3 c){float e=sin(k*PI),am=pow(e,1.3)*1.1;float m=ss(.45,.58,k+(F(q*3.)-.5)*.25);c=mix(a(uv),b(uv),m);c=mix(c,c*vec3(1.08,.98,.84),e*.7);
  for(int j=0;j<8;j++){float s=float(j),n=mix(5.6,1.3,pow(s/7.,.8));vec2 of=vec2(s*.41,s*.57);float sh=sp(q+of-vec2(.014,.022)*(5./n),n,s+1.,am,vec2(1.5,.75),2.).a;c*=1.-.32*sh;vec4 x=sp(q+of,n,s+1.,am,vec2(1.5,.75),j>6?2.5:0.);c=mix(c,x.rgb*1.05,x.a);}}`);
add('tide','Tide coming in',1.9,['foam'],G(`
 float s=eio(k);float Y=mix(1.32,-1.65,k);float u=uv.y-Y;vec2 z=cv(vec2(uv.x,.5));z.y=.2+u*.8;vec3 f=cl(T0,z,k);float n=(F(vec2(q.x*4.,k*2.))-.5)*.14;float fo=ss(.55,.72,L(f));float d=u+n;
 float m=ss(.0,.05,d)*1.;m=max(m*ss(.0,.3,fo+d*4.),0.);vec3 x=a(uv);x*=1.-.3*ss(-.05,0.,d);float e=u-1.18+(F(vec2(q.x*5.+3.,k*3.))-.5)*.2;vec2 rf=F2(q*5.+k*4.)*.07*ss(.35,0.,e);vec3 sea=f*1.05;c=mix(x,sea,sat(m));
 vec3 y=mix(sea,b(uv+rf),ss(-.05,.28,e));float lace=ss(.52,.7,F(q*8.+F2(q*4.)*2.))*exp(-abs(e-.1)*7.);c=mix(c,y+lace*.75,ss(-.06,.02,e));`));
add('frostferns','Window frost',1.8,['p-fern'],G(`
 vec3 i1=ph(T0,uv);float t=L(i1);vec2 e1=min(uv,1.-uv)*R/min(R.x,R.y);float ed=min(e1.x,e1.y);float g=eo(rg(0.,.5,k))*.95,me=eio(rg(.5,1.,k))*1.25;float d=g-ed*1.55-(1.-t)*.32-F(q*8.)*.22,m=me-(.5-ed)*1.1-(t)*.35-F(q*7.+3.)*.2+.1;float ic=ss(0.,.07,d),h=ss(0.,.1,m);
 vec2 n=gr(T0,uv,.005);vec3 x=mix(bl(A,uv+n*.12*ic,.02*ic),bl(B,uv+n*.12*ic*(1.-h),.02*(1.-h)),ss(.42,.56,k));vec3 fz=mix(x*1.05,i1*1.12+.04,.62)+vec3(.7,.87,1.)*max(0.,n.x+n.y)*.9;c=mix(x,fz,ic*(1.-h));c+=vec3(.75,.9,1.)*(exp(-abs(d-.015)/.012)*.35*ss(.0,.1,k)*(1.-ss(.4,.5,k))+h*(1.-h)*.8);
 c=mix(c,c*vec3(.9,.98,1.1),ic*(1.-h)*.6);`));

group('Camera and film');
add('filmburn','Film burn',1.5,['burn','strip'],G(`
 vec2 j=vec2(0.,(N(vec2(k*40.,1.))-.5)*.03*ss(.0,.1,k)*ss(1.,.8,k));float r=length(q-vec2(.12,.08));float n=(F(q*4.+3.)-.5)*.5+(F(q*13.)-.5)*.12;float d=ei(rg(.12,.72,k))*2.2-r-.12+n;vec3 x=a(uv+j);x=mix(x,x*vec3(1.25,.9,.55),ss(-.5,-.05,d));
 float bub=vor(q*15.+n*3.).x;x=mix(x,vec3(.5,.18,.04)*(.35+bub*1.8),ss(-.17,-.05,d));x=mix(x,vec3(.03,.015,.01),ss(-.07,-.015,d));vec3 li=mix(vec3(1.,.62,.18),vec3(1.,.97,.88),ss(0.,.16,d));vec3 y=mix(li,b(uv),ss(.18,.75,d+ss(.6,.95,k)*.5));c=mix(x,y,ss(-.012,.008,d));c+=vec3(1.,.42,.08)*exp(-abs(d)/.045)*.7*step(.12,k);
 vec3 f=cl(T0,cv(uv),k);c=scr(c,pow(f,vec3(1.4,2.4,3.6))*.7*ss(.2,.5,k)*ss(1.,.7,k));c+=L(lp(T1,cv(uv),k*3.))*.5*ss(1.,.8,k)*ss(0.,.1,k);`));
add('filmroll','Film reel roll',1.4,['strip'],G(`
 float e=sin(k*PI);float t=eio(k);float s=t*3.;float w=mix(1.,.76,ss(0.,.22,k)*ss(1.,.78,k));vec2 p=(uv-.5)/w;float H=1.13;float yy=p.y+s*H;float fi=floor(yy/H+.5),fy=yy-fi*H;float v=e*e*.34;vec3 x=vec3(0);
 float jt=h2(uv*R);for(int i=0;i<16;i++){float o2=((float(i)+jt)/16.-.5)*v;float y2=p.y+s*H+o2;float f2=floor(y2/H+.5),l=y2-f2*H;vec2 u=vec2(p.x,l)+.5;bool in1=abs(l)<.5&&abs(p.x)<.5;vec3 pix=f2<1.5?a(u):b(u);vec3 bs=vec3(.022,.018,.016);
  if(!in1){float hx=(abs(p.x)-.5)*asp;float hy=fract(y2*7.)-.5;vec2 hq=vec2((hx-.062)/.026,hy/.27);float hd=pow(pow(abs(hq.x),4.)+pow(abs(hq.y),4.),.25);pix=mix(vec3(1.,.93,.8),bs+vec3(.1,.04,.015)*ss(.02,.0,abs(hx-.012)),ss(.95,1.02,hd));if(abs(p.x)<.5)pix=bs;}x+=pix;}x/=16.;
 c=x;c=mix(c,c*vec3(1.1,1.,.82),e*.6);vec3 f=lp(T0,cv(uv),k*4.);c+=L(f)*.6*e;c*=1.-.3*e*dot(q,q);c+=vec3(1.,.6,.2)*pow(N(vec2(k*22.,1.)),4.)*.25*e;`));
add('rackfocus','Rack focus',1.5,[],`
 vec3 hx(sampler2D s,vec2 p,float r){if(r<.002)return texture(s,p).rgb;vec2 px=r*min(R.x,R.y)/R;vec3 c=vec3(0);float w=0.,l=max(0.,log2(r*min(R.x,R.y)*.3));for(int y=-3;y<=3;y++)for(int x=-3;x<=3;x++){vec2 o2=vec2(float(x)+float(y)*.5,float(y)*.866)/3.;if(abs(float(x+y))>3.5)continue;vec3 t=textureLod(s,p+o2*px,l).rgb;float b1=1.+pow(L(t),6.)*9.;c+=t*b1;w+=b1;}return c/w;}
 void go(vec2 q,inout vec3 c){float e1=eio(rg(0.,.62,k)),e2=eio(rg(1.,.38,k));float br=1.-.05*e1;vec3 x=hx(A,(uv-.5)*(1.-.09*e1)+.5,e1*.075),y=hx(B,(uv-.5)*(1.-.09*e2)+.5,e2*.075);c=mix(x,y,ss(.38,.62,k));float e=sin(k*PI);
  for(int j=0;j<2;j++){float f=float(j),n=3.2+f*2.;vec2 g=rot(.3+f)*q*n+vec2(k*.5,f*4.),i=floor(g),p=fract(g)-.5,r=h22(i+f*9.);p-=(r-.5)*.45;p=rot(r.x*6.)*p;vec2 ap=abs(p);float hd=max(ap.x*.866+ap.y*.5,ap.y);float R0=.13+.13*r.y;vec3 lc=mix(bl(A,uv,.12),bl(B,uv,.12),k);lc=pow(lc,vec3(1.3))*1.5+.1;float on=step(.52,h2(i+f*3.));c+=lc*on*(ss(R0+.01,R0-.03,hd)*.2+exp(-abs(hd-R0+.02)*50.)*.08)*e*e;}}`);
add('whippan','Whip pan',.9,[],G(`
 float t=eio(k);float x=t*4.;float v=sin(k*PI);v=v*v*1.25;float j=(N(vec2(k*30.,2.))-.5)*.02*v;vec3 s=vec3(0);float ds=h2(uv*R);for(int i=0;i<22;i++){float o2=((float(i)+ds)/22.-.5)*v;vec2 u=vec2(uv.x+o2+x,uv.y+j+o2*.012);float pn=floor(u.x);vec2 w=vec2(fract(u.x),u.y);vec3 a1=pn<.5?a(w):(pn>3.5?b(w):(mod(pn,2.)<.5?a(vec2(w.x,w.y)):b(vec2(1.-w.x,w.y))));if(pn>3.5)a1=b(w);s+=a1*a1;}c=sqrt(s/22.);c*=1.+.12*v;c=mix(c,vec3(L(c)),.12*v);`));
add('shutter','Camera shutter',1.2,[],G(`
 float cl0=1.-pow(1.-rg(.06,.44,k),2.),op=pow(rg(.56,.96,k),1.6);float cov=min(cl0,1.-op);float D=length(R)/min(R.x,R.y)*.5;float ro=(1.-cov)*D*1.12;float tw=cov*1.1;float n=9.;float an=atan(q.y,q.x)+tw;float r=length(q);float sid=2.*PI/n;float bd=0.;vec3 col=vec3(0);float hit=0.;float best=-1e3,sh=0.;
 for(int i=0;i<9;i++){float th=float(i)*sid-tw;vec2 nr=vec2(cos(th),sin(th));vec2 tg=vec2(-nr.y,nr.x);float d=dot(q,nr)-ro*cos(sid*.5);float al=dot(q,tg);float d2=d-0.;if(d>0.){float own=al+d*.75;if(own>-ro*.45-.02){float br=.10+.10*pow(sat(.5+.5*dot(nr,normalize(vec2(-.5,-.85)))),2.);br+=.05*N(vec2(dot(q,nr)*240.,al*5.))+.03*exp(-d*9.);br+=.32*exp(-d*170.);float edg=abs(own+ro*.45+.02);br*=1.-.6*exp(-edg*46.);br+=.18*exp(-abs(edg-.004)*320.);col=vec3(br)*vec3(.95,.98,1.05);hit=1.;}}else sh=max(sh,exp(d*16.));}
 vec3 bg=(k<.5?a((uv-.5)*(1.-.04*cov)+.5):b((uv-.5)*(1.-.04*cov)+.5));bg*=1.-.55*sh*ss(0.,.1,cov);c=mix(bg,col,hit*step(.002,cov));c+=vec3(1.)*exp(-abs(k-.6)*30.)*(1.-hit)*.8*step(.5,k);`));
add('tape','Old tape glitch',1.3,[],G(`
 float e=ss(0.,.3,k)*ss(1.,.7,k);float fk=floor(k*34.);float y=uv.y;float ln=floor(y*240.);float sk=(N(vec2(y*7.,fk*.9))-.5)*.06*e+(h2(vec2(ln,fk))-.5)*.012*e;float bnd=fract(y*.8-k*2.3);float b1=ss(.0,.04,bnd)*ss(.2,.1,bnd);sk+=b1*(.09*sin(y*46.+fk)+.05*(h2(vec2(ln,fk+3.))-.5))*e;float hs=ss(.93,.98,y)*e;sk+=hs*(.12+.12*N(vec2(ln*.5,fk)));
 float jm=ss(.42,.45,k)*ss(.58,.55,k);float yy=y+jm*(fract(k*9.)-.5)*.9;yy=fract(yy);vec2 u=vec2(uv.x+sk,yy);bool sB=k>.5||(e>.9&&h2(vec2(floor(y*9.),fk))>.86-.5*rg(.3,.5,k));vec3 x;float ca=.012*e+.02*b1*e;if(sB)x=vec3(b(u+vec2(ca,0.)).r,b(u).g,b(u-vec2(ca,0.)).b);else x=vec3(a(u+vec2(ca,0.)).r,a(u).g,a(u-vec2(ca,0.)).b);
 vec3 bl1=sB?bl(B,u+vec2(.02,0.),.03):bl(A,u+vec2(.02,0.),.03);x=mix(x,L(x)+(bl1-L(bl1))*1.35,.75*e);x=mix(x,x*.92+.05,e);x*=1.-.14*e*(.5+.5*sin(y*R.y*1.4));float ns=h2(vec2(floor(uv.x*220.),ln)+fk*7.);x+=(ns-.5)*.16*e;x+=step(.86,h2(vec2(floor(uv.x*60.+fk*3.),ln)))*(b1*.75+hs*.8)*e;
 float bar=ss(.02,0.,abs(fract(y+jm*(fract(k*9.)-.5)*.9+.0)-.0))*jm;c=x*(1.-bar);`));
add('oldfilm','Old movie reel',1.6,['strip'],G(`
 float e=ss(0.,.22,k)*ss(1.,.78,k);float fk=floor(k*26.);vec2 j=(vec2(h1(fk),h1(fk+9.))-.5)*vec2(.006,.02)*e;float sl=ss(.45,.5,k)*(1.-ss(.5,.55,k));float yy=uv.y+j.y+eio(rg(.42,.58,k));vec2 u=vec2(uv.x+j.x,yy);vec3 x=yy<1.?a(u):b(u-vec2(0.,1.));float fl=abs(yy-1.);x*=ss(.012,.02,fl);
 float g=L(x);vec3 se=mix(vec3(g),pow(vec3(g),vec3(.85,1.,1.25))*vec3(1.12,1.,.78),1.)*1.08;x=mix(x,se,e);x*=1.+(h1(fk+3.)-.5)*.3*e;x+=(h2(floor(uv*R/2.)+fk*3.)-.5)*.17*e;float l=0.;for(int i=0;i<4;i++){float p=h1(floor(fk/3.)+float(i)*7.);l+=exp(-abs(uv.x-p-sin(uv.y*3.+fk)*.002)*900.)*step(.4,h1(fk+float(i)*3.));}x+=(l*.45)*e;
 vec3 d=lp(T0,cv(vec2(h1(fk)>.5?uv.x:1.-uv.x,uv.y)),fk*.37);x+=min(L(d),.32)*.9*e;vec2 sp=q-vec2(h1(fk+5.)-.5,h1(fk+6.)-.5);x*=1.-e*.85*step(.6,h1(fk+8.))*ss(.022,.012,length(sp)+N(sp*60.)*.01);x*=mix(1.,ss(1.15,.35,length((uv-.5)*vec2(1.15,1.1))*1.25),e);c=x;`));
add('tvoff','TV off and on',1.3,[],G(`
 float o1=rg(.06,.4,k),o2=rg(.56,.92,k);bool f1=k<.48;float sy,sx;if(f1){sy=mix(1.,.0035,pow(rg(0.,.6,o1),.55));sx=mix(1.,.0,pow(rg(.62,1.,o1),1.6));}else{sx=eo(rg(0.,.35,o2));sy=mix(.0035,1.,eo(rg(.3,1.,o2)));}
 vec2 p=(uv-.5);float ba=ss(0.,.05,k)*ss(1.,.93,k);p*=1.+dot(p,p)*.1*ba;vec2 u=p/vec2(max(sx,.0001),max(sy,.0001))+.5;bool in1=u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.&&sx>.001;vec3 x=f1?a(u):b(u);float br=1.+(1.-sy)*2.6;float sc=.86+.14*sin(uv.y*R.y*1.9);vec3 mk=vec3(.92)+.16*vec3(step(fract(uv.x*R.x/3.),.33),step(abs(fract(uv.x*R.x/3.)-.5),.17),step(.66,fract(uv.x*R.x/3.)));x=mix(x,mix(x*br,vec3(.85,.94,1.)*1.3,ss(.35,.0,sy))*sc*mk,ba);
 vec3 bg=vec3(.012,.013,.016);float gl=exp(-abs(p.y)*26./(sy*6.+.4))*exp(-max(abs(p.x)-sx*.5,0.)*16.)*(1.-sy)*step(.001,sx);c=in1?x:bg;c+=vec3(.55,.75,1.)*gl*.55;float dt=exp(-length(p*R/min(R.x,R.y))*60.)*ss(.3,.42,k)*ss(.56,.44,k);c+=dt*vec3(.9,.96,1.)*2.;c+=pow(sat(1.-length((uv-vec2(.25,.12))*vec2(1.6,3.))),3.)*.035*ba;`));
add('doubleexp','Double exposure',1.7,['cloud'],G(`
 float e=sin(k*PI);vec2 z1=(uv-.5)*(1.-.16*k)+.5,z2=(uv-.5)*(1.18-.18*k)+.5;vec3 x=a(z1),y=b(z2);float lx=L(bl(A,z1,.012)),ly=L(bl(B,z2,.012));float m=ss(-.28,.28,(k-.5)*1.75+(lx-.45)*.75*e+(uv.y-.5)*.3*e);vec3 sc=scr(x*.92,y*.92),mu=x*y*1.9;vec3 mixd=mix(sc,mu,ss(.2,.7,lx));vec3 du=mix(vec3(.05,.12,.22),vec3(1.,.9,.76),ss(.05,.9,L(mixd)));mixd=mix(mixd,du,.55);
 vec3 f=cl(T0,cv(uv),k);mixd=scr(mixd,f*f*.55*(1.-lx));c=mix(mix(x,y,m),mixd,ss(0.,.6,e)*.9);c+=vec3(1.,.55,.25)*pow(sat(1.-length((uv-vec2(1.02,.12+k*.5))*vec2(1.2,1.))*1.25),2.)*.6*e;`));
add('zoomblast','Zoom blast',1,[],G(`
 float e=sin(k*PI),t=eio(k);float r=length(q);float za=exp(ei(k*1.55)*2.4),zb=exp(-ei(rg(1.,.36,k)*1.2)*1.9);float m=ss(.42,.56,k);vec3 s=vec3(0);float ds=h2(uv*R);float v=e*e*.55;for(int i=0;i<20;i++){float f=(float(i)+ds)/20.;float zz=1.-v*f;vec3 pa;vec2 p=(uv-.5)*zz*(1.+.35*e*r*r);float ca=1.+(f-.5)*.03*e;vec3 x=mix(a(p/za+.5),b(p/zb*1.+.5),m);x.r=mix(a(p*ca/za+.5).r,b(p*ca/zb+.5).r,m);s+=x;}c=s/20.;c+=vec3(1.,.95,.88)*exp(-abs(k-.5)*20.)*(.45+.4*exp(-r*3.));float an=atan(q.y,q.x);c+=pow(AN(an,26.,k*8.),7.)*ss(.1,.8,r)*e*.8;`));

group('Space and 3D');
add('blackhole','Black hole',1.9,['p-stars'],G(`
 float g=eio(rg(0.,.5,k)),o1=eio(rg(.5,1.,k));float rs=.17*g+o1*2.1*o1;float r=length(q);vec2 n=q/(r+1e-4);float str=.055*g*(1.-o1)+.12*g*o1;float bd=str/(max(r-rs*.8,.02));float sw=g*(1.-o1)*2.6*exp(-r*2.4);vec2 p=rot(sw)*(q-n*min(bd,r*1.6));vec2 u=p*min(R.x,R.y)/R+.5;vec3 x=a(u);x*=mix(1.,ss(rs,rs+.26,r),g);
 vec2 dp=rot(-.28)*q;float ry=dp.y/.24;float dr=length(vec2(dp.x,ry));float da=atan(ry,dp.x);float sp=F(vec2(dr*17.,3.)+vec2(cos(da+k*7.-dr*4.),sin(da+k*7.-dr*4.))*2.);float R1=max(rs,.001);float dk=ss(R1*1.35,R1*1.7,dr)*ss(R1*3.7,R1*2.1,dr);float dop=1.+.75*cos(da+2.6);float vis=(dp.y>0.||r>R1)?1.:0.;
 float ring=exp(-abs(r-R1*1.13)/(R1*.075+.001))+.5*exp(-abs(r-R1*1.3)/(R1*.16+.001))*F(vec2(da*3.,r*40.));vec3 hot=vec3(1.5,.72,.26);float on=g*(1.-ss(.12,.55,o1));vec3 ins=mix(vec3(0),b((uv-.5)*(1.+.25*(1.-o1))+.5),ss(.06,.6,o1));
 c=mix(ins,x,ss(R1,R1*1.03,r));c+=hot*(ring*1.1*dop)*on;c+=mix(hot,vec3(1.5,1.25,.95),pow(sp,2.))*dk*sp*dop*1.5*vis*on;c+=vec3(1.,.65,.3)*exp(-abs(r-R1)/.09)*(o1*(1.-o1))*2.6;`));
add('hyperspace','Light speed',1.5,['p-stars'],G(`
 float e=sin(k*PI);float r=length(q),an=atan(q.y,q.x);vec2 v=(uv-.5)*.5*e*e;float z1=1.-.55*ei(k*1.35),z2=1.+.5*(1.-eo(rg(.45,1.,k)));vec3 x=mix(mb(A,(uv-.5)*z1+.5,v),mb(B,(uv-.5)*z2+.5,v),ss(.55,.68,k));float dk=ss(.12,.4,k)*ss(.92,.62,k);x*=1.-.95*dk*(1.-ss(.58,.75,k)*ss(.0,.7,.75-r));
 vec3 s=vec3(0);float ra=length(R)/min(R.x,R.y)*.5;
 for(int j=0;j<7;j++){float f=float(j),n=70.+f*47.;float an2=an/(2.*PI)+f*.137,i=floor(an2*n),fa=fract(an2*n)-.5;float h=h1(mod(i,n)+f*131.),h2a=h1(mod(i,n)*1.7+f*53.);float z=fract(h*17.+k*(1.1+h*1.5));float p=ra*1.15*z*z*z+.015;float len=p*(.12+.72*e);float w=.0004+.0016*p*(.3+h2a);float d=abs(fa+(h2a-.5)*.5)*2.*PI/n*r;float al=pow(sat((r-p+len)/len),1.6)*ss(p+.004+p*.03,p-p*.02,r);vec3 tc=mix(vec3(.42,.62,1.),vec3(1.,.95,.86),h1(i+7.));s+=(tc*.32*exp(-d/(w*5.))+vec3(1.)*exp(-pow(d/w,2.)))*al*ss(0.,.12,z)*(.35+.65*h2a);}
 vec3 st=vec3(0);for(int j=0;j<16;j++){float f=(float(j)+h2(uv*R))/16.;st+=pow(ph(T0,(uv-.5)*(1.-f*.75*e)*.8+.5),vec3(1.4))*(1.-f*.6);}s+=st/16.*1.6;
 float bl1=pow(AN(an,13.,1.+k*2.),2.)*ss(.04,.6,r)*ss(1.,.3,r);c=x+(s*1.25+vec3(.1,.24,.7)*bl1*.8*e)*dk+vec3(.75,.87,1.)*exp(-r*mix(26.,3.,ss(.45,.6,k)))*dk*1.2;`));
add('nebula','Nebula',1.8,['p-neb','p-stars'],G(`
 float e=ss(0.,.42,k)*ss(1.,.58,k);vec2 w=F2(q*1.5+k*.7)*.2;vec3 s=ph(T0,(uv-.5)*(.92-.22*k)+.5+w*.35);vec3 st=ph(T1,(uv-.5)*(1.-.3*k)+.5);float n=F(q*2.2+w*4.+3.);vec3 nb=pow(s,vec3(.8,.9,.85))*1.35;nb+=mix(vec3(.12,.05,.5),vec3(.0,.5,.75),n)*pow(n,2.)*1.1+st*.7;
 vec2 g=q*24.;vec2 i=floor(g);vec2 r=h22(i);vec2 d=fract(g)-r*.8-.1;float ss1=step(.8,h2(i+2.))*.0035/(dot(d,d)+.0025)*ss(.5,.1,length(d))*(.5+.5*sin(k*30.+r.x*30.));nb+=ss1*1.2;float al=ss(.0,.3,k*2.3-.1-n*1.0-length(q)*.15),ou=ss(.0,.3,k*2.4-1.35-F(q*2.5+w*3.+8.)*.8);vec2 rf=w*.35*e;c=mix(a(uv+rf*al),nb,al);c=mix(c,b(uv+rf*(1.-ou)),ou);c+=(al*(1.-al)*vec3(1.,.35,.18)+ou*(1.-ou)*vec3(.4,.55,1.))*1.7;`));
add('eclipse','Solar eclipse',1.9,['p-stars'],G(`
 float D=length(R)/min(R.x,R.y)*.5;float t=eio(rg(0.,.46,k)),o1=eio(rg(.54,1.,k));float Rm=.31;vec2 mc=mix(vec2(.95,-.75)*D*1.1,vec2(0),t);float r=length(q);float dk=t*(1.-o1);vec3 sky=a(uv)*mix(1.,.0,ss(.35,1.,t))*mix(vec3(1),vec3(.6,.7,1.),t);sky+=ph(T0,uv)*ss(.7,1.,t)*.9;
 float an=atan(q.y,q.x);float st=N(vec2(cos(an),sin(an))*3.4+vec2(k*.6))*.6+N(vec2(cos(an),sin(an))*11.+2.)*.4;float co=exp(-max(r-Rm,0.)*mix(8.5,3.,st))*(.45+st*.9);float tot=ss(.86,1.,t);vec3 cor=vec3(.86,.92,1.)*co*tot;cor+=vec3(1.,.42,.36)*exp(-max(r-Rm,0.)*70.)*tot*.8;float sun=ss(Rm*.985,Rm*.965,r);
 vec3 x=sky+vec3(1.,.93,.78)*(sun*1.5+exp(-max(r-Rm,0.)*7.)*.8)*(1.-tot)*ss(.0,.35,t)+cor;float lm=length(q-mc);float mo=ss(Rm*1.01,Rm*.997,lm);x=mix(x,vec3(.008,.009,.014),mo*ss(.05,.4,t));vec2 dp=vec2(.72,-.69)*Rm;vec2 z=q-dp;float dr=exp(-abs(k-.57)*13.)*step(.46,k)+ss(.5,.57,k)*(1.-ss(.57,.64,k))*.4;float dl=length(z);x+=vec3(1.,.97,.9)*(.011/(dl*dl+.002)+pow(sat(AN(atan(z.y,z.x),8.,1.)),4.)*exp(-dl*3.)*1.6)*dr;
 float op=o1*D*1.35;float m=ss(op,op-.16-.0001,length(z)*.9)*step(.001,o1);c=mix(x*(1.-.0*o1),b(uv)*(1.+(1.-m)*1.1)+vec3(1.,.9,.7)*(1.-ss(.0,.8,o1))*.9,m);c+=vec3(1.,.85,.6)*exp(-abs(length(z)*.9-op+.1)*13.)*o1*(1.-o1)*2.2;`));
add('moon','Moon pass',1.8,['p-moon'],G(`
 float t=mix(k,eio(k),.6);float D=R.x/min(R.x,R.y);float Rm=.62*max(1.,length(R)/min(R.x,R.y)*.6);vec2 C=vec2(mix(D*.5+Rm*1.1,-D*.5-Rm*1.1,t),mix(.2,-.2,t));vec2 p=(q-C)/Rm;float r=length(p);vec3 bg=mix(a(uv),b(uv),ss(-.24,.24,q.x-C.x+(F(q*3.)-.5)*.2));bg*=1.-.6*exp(-max(r-1.,0.)*Rm*8.);
 vec2 u=rot(.5-t*.9)*p*.985*.5+.5;vec3 m=textureGrad(T0,clamp(u,.0,1.),dFdx(p)*.4,dFdy(p)*.4).rgb;float l1=L(textureLod(T0,u+vec2(.004,.003),0.).rgb),l0=L(textureLod(T0,u-vec2(.004,.003),0.).rgb);float z=sqrt(max(0.,1.-r*r));float li=sat(dot(vec3(p,z),normalize(vec3(-.62,-.38,.72)))*1.25+.06);m=pow(m,vec3(1.12))*1.25*vec3(1.,.985,.95)*(.05+li)+(l1-l0)*.55*li;c=mix(bg,m,ss(1.003,.995,r));c+=vec3(.6,.75,1.)*exp(-abs(r-1.)*22.)*.16*sat(-p.x);`));
add('dustaway','Turn to dust',1.9,[],G(`
 float gx=.0055;vec3 col=b(uv);float T=k*1.7;c=col;float bestA=0.;float n0=F(q*3.2);float e0=T-uv.x*.62-n0*.55-.12;vec3 x=a(uv);x*=1.-.35*ss(-.05,0.,e0);if(e0<0.)c=x;
 for(int j=0;j<16;j++){float f=float(j)/15.;float age=f*f*.62;vec2 fl=vec2(age*(.42+age*.7),-age*(.3+age*.45))+F2(q*2.6+vec2(-age*2.,age)+j_())*age*.62;vec2 s=q-fl;float cs=gx*(1.-.35*f);vec2 i=floor(s/cs);vec2 ct=(i+.5)*cs;vec2 u=ct*min(R.x,R.y)/R+.5;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)continue;float e=T-u.x*.62-F(ct*3.2)*.55-.12;float h=h2(i);float w=ss(.055,.0,abs(e-age*(.75+.5*h)));float den=mix(.85,.12,f);if(w>0.&&h2(i+31.)<den*w){float sz=(.62-.3*f)*(.6+h*.6);if(length((s-ct)/cs)<sz){vec3 g=a(u);c=mix(g,vec3(.42,.36,.31)*(.6+L(g)),.35+.45*f);}}}
`.replace('+j_()','')));
add('wormhole','Wormhole',1.8,['p-neb','p-stars'],G(`
 float e=sin(k*PI);vec2 q1=q+vec2(sin(k*6.),cos(k*5.))*.05*e;float r=length(q1),an=atan(q1.y,q1.x);float dep=.32/(r+.02)+k*5.5;float tw=an+dep*.35*e+k*1.4;vec2 tu=vec2(tw/PI,dep*.32);vec3 t1=textureLod(T0,tu,0.).rgb,t2=textureLod(T1,tu*vec2(1.,.7)+.3,0.).rgb;vec2 cy=vec2(cos(tw),sin(tw));float n=F(cy*2.4+vec2(dep*1.4,0.)),fi=1.-abs(F(cy*3.8+vec2(dep*2.2,4.))*2.-1.);
 vec3 tun=t1*1.7+t2+mix(vec3(.08,.12,.75),vec3(.1,.85,1.),n)*pow(fi,7.)*1.9+vec3(.35,.08,.7)*n*n*.9;tun*=ss(.02,.42,r)*1.15+.12;tun+=vec3(.7,.85,1.)*exp(-r*11.)*1.2;
 float D=length(R)/min(R.x,R.y)*.5;float o1=ss(0.,.36,k),Ra=mix(-.1,D*1.35,ei(o1)*.5+o1*.5);float ina=ss(Ra,Ra-.22,r+(n-.5)*.18);float o2=eio(rg(.56,1.,k)),Rb=o2*D*1.4-.02;float inb=ss(Rb+.02,Rb-.12*(1.-o2)-.01,r+(n-.5)*.12*(1.-o2));vec2 su=(rot(ina*1.4*exp(-r*3.))*q*(1.-.4*o1*exp(-r*3.)))*min(R.x,R.y)/R+.5;c=mix(a(su),tun,ina);vec3 y=b((uv-.5)*mix(1.7,1.,o2)+.5);c=mix(c,y,inb);
 c+=vec3(.3,.7,1.)*(ina*(1.-ina)*2.2*(1.-ss(.36,.5,k))+inb*(1.-inb)*2.4);`));
add('cube','Glossy cube turn',1.4,[],G(`
 vec2 s=R/min(R.x,R.y)*.5;float t=eio(k),th=t*PI*.5;float z0=2.2;float bk=sin(k*PI)*.62;vec3 col=vec3(0);vec3 rd=normalize(vec3(q,z0));vec3 ro=vec3(0,0,-z0-s.x-bk);c=vec3(.03,.033,.042)+vec3(.1,.11,.14)*exp(-abs(q.y-s.y*.55)*3.)*sin(k*PI);
 for(int pass=0;pass<2;pass++){vec3 o1=ro,d1=rd;float at=1.;float fy=s.y+.015;if(pass==0){if(rd.y<=0.001)continue;float tf=(fy-ro.y)/rd.y;vec3 h=ro+rd*tf;if(h.z>3.)continue;o1=h;d1=vec3(rd.x,-rd.y,rd.z);at=.0;}
  for(int f=0;f<2;f++){float a1=th-(f==0?0.:PI*.5);vec3 n=vec3(-sin(a1),0.,-cos(a1)),tx=vec3(cos(a1),0.,-sin(a1));float dn=dot(d1,n);if(dn>=-.001)continue;float tt=(s.x-dot(o1,n))/dn;if(tt<0.)continue;vec3 h=o1+d1*tt;float x=dot(h,tx),y=h.y;if(abs(x)>s.x||abs(y)>s.y)continue;vec2 u=vec2(x/s.x,y/s.y)*.5+.5;vec3 px=f==0?a(u):b(u);float li=.35+.65*sat(-n.z);px*=mix(1.,li,sin(k*PI));px+=exp(-pow((u.x+u.y*.35-1.4+cos(a1)*1.3)*4.,2.))*.35*sin(k*PI);px+=.35*exp(-(s.x-abs(x))*90.)*sin(k*PI);
   if(pass==0){float fd=exp(-(s.y-y)*2.2)*.42;vec2 bu=vec2(fd);px*=fd;c=max(c,px);}else c=px;}}`));
add('ribbon','Waving cloth',1.6,['silkb'],G(`
 float t=k*1.0;float am=sin(k*PI);float ph1=q.x*7.-k*15.+q.y*2.2,ph2=q.x*3.1+q.y*4.6-k*11.;float dz=(cos(ph1)*.6+cos(ph2)*.5)*am;float h=(sin(ph1)*.6+sin(ph2)*.5)*am;vec2 rf=vec2(cos(ph1)*.026+cos(ph2)*.012,cos(ph2)*.02+sin(ph1)*.008)*am;float tu=am*.05;vec2 u=(uv-.5)*(1.-tu)+.5+rf;
 float X=mix(1.25,-.25,eio(k))+h*.06+(uv.y-.5)*.16;float d=u.x-X;vec3 x=a(u),y=b(u);vec3 sk=lp(T0,cv(uv*.8+.1+rf*1.4),k);float w=.17*am+.002;float m=ss(-.003,.003,d-w);c=mix(x,y,m);float bn=ss(-w-.003,-w+.003,d)*(1.-m);c=mix(c,sk*1.25,bn);c*=1.+dz*.42;c+=pow(sat(dz*.9),5.)*.5;c*=1.-.3*exp(-abs(d-w)*60.)*am-.25*exp(-abs(d+w)*60.)*am;`));
add('vault','Steel vault doors',1.8,[],G(`
 float cl0=1.-pow(1.-rg(0.,.34,k),2.2),op=eio(rg(.6,1.,k));float cov=min(cl0,1.-op);float tn=eio(rg(.36,.6,k))*PI*.75;float imp=exp(-max(0.,k-.33)*30.)*step(.33,k);vec2 j=vec2(sin(k*240.)*.006,0.)*imp;vec2 p=q+j;float Dx=R.x/min(R.x,R.y);float zz=.05*sign(sin(p.y*9.+.6));zz=.055*clamp(sin(p.y*7.)*5.,-1.,1.);bool L1=p.x<zz+0.;float E=(1.-cov)*Dx*.62;float d=L1?(zz-E-p.x):(p.x-zz-E);bool on=d>0.;vec2 l=vec2(L1?p.x+E:p.x-E,p.y);if(!on){bool l2=!L1;d=l2?(zz-E-p.x):(p.x-zz-E);}
 vec3 bg=(k<.5?a(uv+j*.3):b(uv+j*.3))*(1.-.6*exp(d*9.));float br=N(vec2(l.x*2.5,l.y*420.))*.5+N(vec2(l.x*7.,l.y*190.))*.5;float li=.34+.2*exp(-pow((l.y+.28)*2.6,2.))+.13*sin(l.y*3.+l.x*2.);vec3 m=vec3(.93,.97,1.02)*(li+br*.13);float gr1=abs(abs(l.y)-.36);m*=1.-.6*ss(.007,.003,gr1);m+=.18*exp(-abs(gr1-.009)*380.);
 vec2 bp=vec2(abs(abs(l.x)-.2)-.13,mod(l.y+.09,.18)-.09);float bd=length(bp);m*=1.-.4*ss(.032,.018,bd);if(bd<.0175){m=vec3(.62,.65,.7)*(.75-dot(bp,vec2(.4,.9))*28.);vec2 hx=abs(rot(1.)*bp);if(max(hx.x*.866+hx.y*.5,hx.y)<.008)m*=.35;}
 m*=1.-.5*exp(-d*40.);m+=.4*exp(-abs(d-.007)*300.);vec2 cp=l;float cr=length(cp);if(cr<.21){vec2 rp=rot(tn)*cp;float an=atan(rp.y,rp.x);float br2=N(vec2(cr*380.,1.))*.5+N(vec2(cr*150.,3.))*.5;float an2=pow(abs(cos(atan(cp.y,cp.x)*1.-.8)),10.)+.6*pow(abs(sin(atan(cp.y,cp.x)-.5)),14.);m=vec3(.92,.95,1.)*(.28+br2*.14+an2*.42);m*=1.-.65*exp(-abs(cr-.205)*190.)-.5*exp(-abs(cr-.135)*240.);
  float sk=abs(fract(an/(2.*PI)*3.)-.5)*2.*PI/3.*cr;float bar=sk-.0;float hb=ss(.021,.017,abs(abs(fract(an/(2.*PI)*3.+.5)-.5)*2.*PI/3.*cr))*step(cr,.13);m=mix(m,vec3(.75,.78,.82)*(.55+.5*sat(.5-rp.y*3.)),hb);m=mix(m,vec3(.55,.58,.62)*(1.-dot(cp,vec2(3.,7.))),ss(.045,.042,cr));float lk=ss(.5,.58,k)*ss(.012,.006,abs(cr-.17));m+=vec3(.1,.9,.55)*lk*.9;}else m*=1.-.4*exp(-(cr-.21)*50.);
 c=on?m:bg;if(cov<.002)c=k<.5?a(uv):b(uv);c+=vec3(1.,.95,.85)*imp*exp(-abs(p.x-zz)*30.)*.5;`));
})();

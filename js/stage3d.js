// ===== במה תלת-ממדית: מנוע WebGL קטן, בלי ספריות =====
const ST3 = (() => {
  let gl = null, cv = null, ok = null, P = {}, M = {}, raf = 0, host = null, scene = null, quality = 1, slow = 0, lastT = 0, seeds, crowdBuf = {}, txt, W = 0, H = 0, buf = null;
  const cam = { az: 0, el: .2, d: 19, tx: 0, ty: 2.6, tz: 0, mode: 'auto', cut: -1, cur: null };
  const PI = Math.PI, sin = Math.sin, cos = Math.cos;
  const calm = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // ---------- מטריצות ----------
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sc = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = a => Math.hypot(a[0], a[1], a[2]) || 1e-6, norm = a => sc(a, 1 / len(a)), mix = (a, b, k) => a + (b - a) * k, mix3 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
  const persp = (f, asp, n, fr) => { const t = 1 / Math.tan(f / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (fr + n) / (n - fr), -1, 0, 0, 2 * fr * n / (n - fr), 0]); };
  const look = (e, t) => { const z = norm(sub(e, t)), x = norm(cross([0, 1, 0], z)), y = cross(z, x), d = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -d(x, e), -d(y, e), -d(z, e), 1]); };
  // בסיס: מיקום, גודל, סיבובים
  const T = (p, s, ry = 0, rx = 0, rz = 0) => {
    const cy = cos(ry), sy = sin(ry), cx = cos(rx), sx = sin(rx), cz = cos(rz), sz = sin(rz); s = s.length ? s : [s, s, s];
    return new Float32Array([(cy * cz + sy * sx * sz) * s[0], cx * sz * s[0], (-sy * cz + cy * sx * sz) * s[0], 0, (-cy * sz + sy * sx * cz) * s[1], cx * cz * s[1], (sy * sz + cy * sx * cz) * s[1], 0, sy * cx * s[2], -sx * s[2], cy * cx * s[2], 0, p[0], p[1], p[2], 1]);
  };
  const along = (a, b, r1, r2 = r1) => { const d = sub(b, a), L = len(d), y = sc(d, 1 / L), x = norm(cross(y, Math.abs(y[1]) > .95 ? [0, 0, 1] : [0, 1, 0])), z = cross(x, y), c = sc(add(a, b), .5); return new Float32Array([x[0] * r1, x[1] * r1, x[2] * r1, 0, y[0] * L, y[1] * L, y[2] * L, 0, z[0] * r2, z[1] * r2, z[2] * r2, 0, c[0], c[1], c[2], 1]); };
  const hex = h => { const n = parseInt(String(h || '#ffffff').slice(1), 16) || 0; return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };

  // ---------- שיידרים ----------
  const HP = '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n';
  const SH = {
    main: [`attribute vec3 aP;attribute vec3 aN;uniform mat4 uM,uV;varying vec3 w,n;void main(){vec4 p=uM*vec4(aP,1.);w=p.xyz;n=mat3(uM[0].xyz/dot(uM[0].xyz,uM[0].xyz),uM[1].xyz/dot(uM[1].xyz,uM[1].xyz),uM[2].xyz/dot(uM[2].xyz,uM[2].xyz))*aN;gl_Position=uV*p;}`,
      `uniform vec3 uC,uE,uL[4],uK[4],uF;uniform float uG,uA,uS,uT;varying vec3 w,n;void main(){vec3 N=normalize(n),V=normalize(uE-w);if(dot(N,V)<0.)N=-N;vec3 L=uC*.10+uC*max(dot(N,normalize(vec3(.25,.75,.8))),0.)*.55;for(int i=0;i<4;i++){vec3 d=uL[i]-w;float r=dot(d,d);L+=(uC*.85+.05)*uK[i]*max(dot(N,normalize(d)),0.)*34./(20.+r);vec3 h=normalize(normalize(d)+V);L+=uK[i]*pow(max(dot(N,h),0.),36.)*uS*22./(14.+r);}L+=(uK[0]+uK[1])*.30*min(uS,1.)*pow(1.-max(dot(N,V),0.),3.);if(uS>1.5){vec3 q=floor(w*26.);float s=fract(sin(dot(q,vec3(12.98,78.2,37.7)))*43758.5);L+=step(.86,fract(s+uT*.7))*vec3(.9);}L=mix(L,uC,uG);float f=1.-exp(-length(uE-w)*.011);gl_FragColor=vec4(mix(L,uF,f*(1.-uG*.7)),uA);}`],
    scr: [`attribute vec3 aP;attribute vec2 aU;uniform mat4 uM,uV;varying vec2 u;varying vec3 w;void main(){vec4 p=uM*vec4(aP,1.);w=p.xyz;u=aU;gl_Position=uV*p;}`,
      `uniform float uT,uB,uO,uX,uA;uniform vec3 c1,c2;uniform sampler2D uI;varying vec2 u;varying vec3 w;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return ns(p)*.55+ns(p*2.1+3.)*.28+ns(p*4.3+7.)*.17;}
float ht(vec2 p){p.y-=.15;float a=atan(p.x,p.y)/3.14159;float r=length(p),b=abs(a);return smoothstep(.02,-.02,r-.55*(13.*b-22.*b*b+10.*b*b*b)/(6.-5.*b));}
void main(){vec2 p=(u-.5)*vec2(2.2,1.);float t=uT;vec3 c=vec3(0.);float b=uB;
if(uO<.5){c=mix(c1,c2,u.x*.6+u.y*.4)*(.28+.1*sin(t*.5+u.x*4.));}
else if(uO<1.5){for(int i=0;i<5;i++){float f=float(i);float y=p.y+.22*sin(p.x*(2.+f*.5)+t*(.7+f*.17)+f)*(.6+.4*b);c+=mix(c1,c2,f/4.)*.018/(abs(y-(f-2.)*.05)+.012);}}
else if(uO<2.5){float r=length(p),a=atan(p.y,p.x);for(int i=0;i<3;i++){float f=float(i);vec2 q=vec2(a*9.55+f*5.,1.6/(r+.08)+t*(1.4+f*.5));vec2 g=floor(q);float s=h(g);vec2 d=fract(q)-.5;c+=step(.72,s)*smoothstep(.35,.0,length(d*vec2(1.,.35)))*mix(vec3(1.),mix(c1,c2,s),.55)*min(1.,r*2.2);}c+=mix(c1,c2,r)*.09/(r+.12)*(.6+.6*b);}
else if(uO<3.5){vec2 q=vec2(p.x*2.6,u.y*1.7-t*1.1);float f=fb(q+fb(q*1.4+t*.3));float k=clamp(f*1.75-u.y*1.05+.1,0.,1.);c=mix(vec3(0.),mix(vec3(1.,.12,.02),vec3(1.,.85,.25),k),smoothstep(.12,.75,k))*1.35;}
else if(uO<4.5){float y=u.y-.52;vec3 sk=mix(c2*.55,c1*.35,u.y);float m=smoothstep(.13,.12,length(p-vec2(0.,.14)));if(y>0.)c=sk+m*vec3(1.,.93,.8)+step(.994,h(floor(p*90.)))*.5;else{float d=-1./(y-.015);float v=sin(d*1.6+t*2.2+sin(p.x*d*.6)*1.2)*.5+.5;c=mix(c1*.18,c2*.7,v*.65)+vec3(1.,.93,.8)*smoothstep(.13+.1*v,.0,abs(p.x))*v*.8;}}
else if(uO<5.5){for(int i=0;i<9;i++){float f=float(i),s=h(vec2(f,3.));vec2 q=p-vec2((s-.5)*2.1+.08*sin(t+f),fract(s*7.+t*(.06+.07*s))*1.7-.85);float z=.10+.13*h(vec2(f,9.));z*=1.+.16*b;c+=ht(q/z)*mix(c1,c2,s)*.85;}float g=ht(p/(.33+.03*b));c=mix(c,mix(c1,vec3(1.),.25),g*.9);c+=c1*.10;}
else if(uO<6.5){float y=u.y-.42;if(y<0.){float d=.22/(-y+.02);float gx=abs(fract(p.x*d*2.2)-.5),gy=abs(fract(d*1.2+t*.9)-.5);c=c1*(smoothstep(.45,.5,gx)+smoothstep(.40,.5,gy))*(.35+min(1.,-y*3.))+c2*.07;}else{c=mix(c1*.45,vec3(.02,.0,.08),y*2.);float r=length(p-vec2(0.,.08));float s=smoothstep(.31,.30,r)*step(.0,sin(u.y*90.)+1.35-(0.5-u.y)*7.);c=mix(c,mix(c1,vec3(1.,.85,.3),u.y*1.5-.4),s);c+=c2*.05/(abs(y)+.02);}}
else if(uO<7.5){for(int i=0;i<3;i++){float f=float(i);float n=fb(vec2(p.x*1.5+f*3.+t*.08,t*.13+f));float y=u.y-.18-n*.55;c+=mix(c1,c2,fract(n*2.+f*.3))*smoothstep(0.,.05,y)*exp(-y*3.4)*(.55+.5*ns(vec2(p.x*26.+f*9.,t*.8)));}c+=step(.995,h(floor(p*110.)))*.6;}
else if(uO<8.5){float r=length(p),a=atan(p.y,p.x)+t*.12;float k=6.2832/8.;a=abs(mod(a,k)-k*.5);vec2 q=r*vec2(cos(a),sin(a));float s=sin(q.x*17.-t*2.2)*cos(q.y*21.+t);float e=.05/(abs(s)+.06);c=mix(c1,c2,.5+.5*sin(r*9.-t*1.7))*e*(.75+.5*b);}
else if(uO<9.5){vec2 g=vec2(floor(u.x*30.),0.);float hh=.18+.42*h(g);float win=step(.5,h(floor(vec2(u.x*150.,u.y*46.))+floor(t*.12)))*step(.25,fract(u.x*150.))*step(.3,fract(u.y*46.));c=mix(c1*.55,vec3(.03,.02,.10),u.y);c+=step(.996,h(floor(p*100.)))*.5;if(u.y<hh)c=vec3(.03,.02,.07)+win*mix(c2,vec3(1.,.8,.4),h(floor(vec2(u.x*150.,u.y*46.))))*.95;}
else if(uO<10.5){float f=fb(vec2(u.x*34.,u.y*2.3+t*2.4))*.75+fb(vec2(u.x*90.,u.y*4.+t*4.))*.45;c=mix(c1*.3,c2,f)*(.45+f)+pow(f,5.)*.9;}
else{float s=h(vec2(floor(u.x*24.),floor(t*.0)));float lv=.18+.75*abs(sin(t*(1.6+s*2.6)+s*20.))*(.45+.55*b);float on=step(u.y,lv)*step(.18,fract(u.x*24.))*step(.25,fract(u.y*22.));c=mix(c1,c2,u.y*1.2)*on*1.15+c1*.04;}
if(uX>.01){vec4 x=texture2D(uI,vec2(u.x,(u.y-.5)*1.8+.5));float in1=step(abs(u.y-.5),.277);c=mix(c*(1.-.45*uX),vec3(1.),x.a*uX*in1);}
vec2 g=fract(gl_FragCoord.xy*.5);c*=.92+.08*step(.5,g.x);c*=.88+.22*b;gl_FragColor=vec4(min(c,vec3(1.4))*uA,1.);}`],
    floor: [`attribute vec3 aP;uniform mat4 uV;varying vec3 w;void main(){w=aP;gl_Position=uV*vec4(aP,1.);}`,
      `uniform vec3 c1,c2,uE,uK[4],uL[4];uniform float uT,uB,uO;varying vec3 w;void main(){float r=length(w.xz-vec2(0.,1.)),a=atan(w.x,w.z-1.);vec3 c=vec3(.018,.016,.04);
if(uO>.5&&uO<1.5){float k=fract(r*.42-uT*.45);c+=mix(c1,c2,fract(r*.2))*smoothstep(.86,.98,k)*.85*exp(-r*.05);}
else if(uO<2.5&&uO>1.5){vec2 g=abs(fract(w.xz*.5)-.5);vec2 i=floor(w.xz*.5);float s=fract(sin(dot(i,vec2(12.9,78.2)))*4375.5+floor(uT*2.)*.37);c+=mix(c1,c2,s)*(smoothstep(.44,.5,max(g.x,g.y))*.6+step(.8,s)*.45*uB);}
else if(uO>2.5){float k=sin(a*12.+uT*.8);c+=mix(c1,c2,.5+.5*sin(a*3.))*smoothstep(.75,.98,k)*.55*exp(-r*.06);}
for(int i=0;i<4;i++){vec3 d=uL[i]-w;c+=uK[i]*.5/(1.+dot(d.xz,d.xz)*.35);}
float f=pow(1.-max(normalize(uE-w).y,0.),3.);gl_FragColor=vec4(c,.80-.38*f);}`],
    beam: [`attribute vec3 aP;attribute vec3 aN;uniform mat4 uM,uV;varying vec3 w,n;varying float t;void main(){vec4 p=uM*vec4(aP,1.);w=p.xyz;t=.5-aP.y;n=mat3(uM[0].xyz/dot(uM[0].xyz,uM[0].xyz),uM[1].xyz/dot(uM[1].xyz,uM[1].xyz),uM[2].xyz/dot(uM[2].xyz,uM[2].xyz))*aN;gl_Position=uV*p;}`,
      `uniform vec3 uC,uE;uniform float uA,uT;varying vec3 w,n;varying float t;void main(){float e=abs(dot(normalize(n),normalize(uE-w)));float z=.8+.2*sin(w.y*2.1+w.x*1.3+uT*.9)*sin(w.z*1.7-uT*.6);gl_FragColor=vec4(uC*uA*smoothstep(.5,6.,length(uE-w))*pow(e,2.2)*pow(max(1.-t,0.),1.35)*z,1.);}`],
    crowd: [`attribute vec3 aP;attribute vec4 aS;uniform mat4 uV;uniform float uT,uB,uZ,uN;varying vec4 s;varying float d;void main(){vec3 p=aP;float k=abs(sin(uT*3.14159+aS.x*.9));p.y+=k*.20*uN*(.4+aS.y);p.x+=sin(uT*1.57+aS.x*2.)*.06;s=aS;gl_Position=uV*vec4(p,1.);d=gl_Position.w;gl_PointSize=1.5*uZ/gl_Position.w;}`,
      `uniform vec3 c1,c2;uniform float uT,uN;varying vec4 s;varying float d;void main(){vec2 p=gl_PointCoord*2.-1.;p.y=-p.y;float a=step(length((p-vec2(0.,.10))*vec2(1.,.85)),.17);a=max(a,step(abs(p.x),.31-.10*smoothstep(-.35,-.06,p.y))*step(p.y,-.08));
float up=step(.55,s.y);float w=sin(uT*3.14+s.x*6.)*.10;if(up>.5){a=max(a,step(abs(abs(p.x)-.30-w*sign(p.x)*step(-.1,p.y)*(p.y+.1)),.055)*step(-.25,p.y)*step(p.y,.55));}
float ph=step(.90,s.z);float g=ph*smoothstep(.16,.0,length(p-vec2(.30+w*.6,.62)));float st=step(.80,s.w)*(1.-ph);float l=st*smoothstep(.09,.03,abs(p.x-.31-w*(p.y+.1)))*step(.2,p.y)*step(p.y,.92);
if(a<.5&&g<.12&&l<.2)discard;vec3 b=mix(vec3(.05,.045,.10),mix(c1,c2,s.x)*.42,.35+.35*smoothstep(-.3,.4,p.y));b*=.55+.6*s.y;b=mix(b,vec3(1.,.97,.9),g);b=mix(b,mix(c1,c2,step(.5,s.x))*1.25+.1,l);gl_FragColor=vec4(b*(1.-smoothstep(18.,70.,d)*.55),1.);}`],
    part: [`attribute vec4 aS;uniform mat4 uV;uniform float uT,uO,uZ,uK,uX;varying vec4 s;varying float t;float h(float n){return fract(sin(n*127.1)*43758.5);}
void main(){s=aS;vec3 p=vec3(0.);float z=.2;t=0.;
if(uO<1.5){t=fract(uT*1.25+aS.x);float j=floor(aS.y*6.);float sd=j<3.?-1.:1.;float m=mod(j,3.);p=uX>.5?vec3(sd*(11.5+m*1.6),t*7.5*(.7+.3*aS.z),4.-m*4.):vec3(sd*(4.+m*2.3),t*5.2*(.7+.3*aS.z),3.4-m*2.9);p.x+=(aS.w-.5)*(.25+t*1.3);p.z+=(aS.z-.5)*(.25+t*1.1);z=(1.25-t*.7)*uK;}
else if(uO<2.5){t=fract(uT*.75+aS.x);float j=floor(aS.y*6.);float sd=j<3.?-1.:1.;float m=mod(j,3.);float q=t*1.35;p=vec3(sd*(3.2+m*2.5)+(aS.z-.5)*q*3.4,q*7.8*(.75+.25*aS.w)-4.9*q*q,3.2-m*2.6+(aS.w-.5)*q*3.);z=.13*uK;}
else if(uO<3.5){t=fract(uT*.10+aS.x);p=vec3((aS.y-.5)*26.+sin(uT+aS.z*20.)*.6,12.-t*12.6,(aS.w-.5)*24.+3.+cos(uT*.9+aS.x*20.)*.5);z=.19*(.35+.65*abs(sin(uT*4.+aS.z*30.)));}
else if(uO<4.5){t=fract(uT*.055+aS.x);p=vec3((aS.y-.5)*26.+sin(uT*.6+aS.z*20.),12.-t*12.4,(aS.w-.5)*24.+2.);z=.10+.12*aS.z;}
else if(uO<5.5){t=fract(uT*.07+aS.x);p=vec3((aS.y-.5)*18.+sin(uT*.2+aS.w*9.),.15+aS.z*.65,(aS.w-.6)*13.+t*2.);z=4.2;}
else if(uO<6.5){t=fract(uT*.08+aS.x);p=vec3((aS.y-.5)*20.+sin(uT+aS.z*20.)*.5,t*10.,(aS.w-.5)*13.-1.);z=.22+.38*aS.z;}
else if(uO<7.5){t=fract(uT*.10+aS.x);p=vec3((aS.y-.5)*19.+sin(uT*.8+aS.z*20.)*.7,t*9.,(aS.w-.5)*12.-1.);z=.30+.34*aS.z;}
else if(uO<8.5){t=fract(uT*.16+aS.x);p=vec3((aS.y-.5)*17.+sin(uT*.5+aS.z*30.)*1.2,.3+aS.z*7.+sin(uT*.7+aS.y*30.)*.6,(aS.w-.5)*12.);z=.26*pow(abs(sin(uT*1.7+aS.x*40.)),3.);}
else if(uO<9.5){float g=floor(aS.w*5.);float u=uT*.42+g*.2;float n=floor(u);t=fract(u);float a=aS.x*6.2832,b=acos(aS.y*2.-1.);float r=5.2*(1.-exp(-t*3.6))*(.85+.15*aS.z);p=vec3((h(n+g*7.)-.5)*22.,12.5+h(n*3.+g)*4.,-9.)+r*vec3(sin(b)*cos(a),cos(b),sin(b)*sin(a)*.6);p.y-=t*t*2.6;s.x=h(n+g);z=.30*(1.-t);}
else if(uO<10.5){t=fract(uT*.95+aS.x);p=vec3((aS.y-.5)*17.,9.5-t*9.5,-4.6+(aS.w-.5)*.5);z=.24;}
else{p=vec3((aS.x-.5)*170.,8.+aS.y*62.,-55.-aS.z*22.);z=.22+.45*aS.w*aS.w*aS.w;t=.5;}
gl_Position=uV*vec4(p,1.);gl_PointSize=min(z*uZ/max(gl_Position.w,.3),420.);}`,
      `uniform vec3 c1,c2;uniform float uO,uT;varying vec4 s;varying float t;void main(){vec2 p=gl_PointCoord*2.-1.;p.y=-p.y;float r=length(p),a=0.;vec3 c=vec3(1.);
if(uO<1.5){a=pow(max(1.-r,0.),1.6)*(1.-t)*.55;c=mix(vec3(1.,.82,.35),vec3(1.,.16,.02),t*1.3);}
else if(uO<2.5){a=pow(max(1.-r,0.),1.2)*(1.-t);c=mix(vec3(1.,.95,.75),vec3(1.,.55,.15),t);}
else if(uO<3.5){float k=s.y*4.;c=k<1.?c1:k<2.?c2:k<3.?vec3(1.,.85,.25):vec3(1.);c*=.55+.6*abs(sin(uT*4.+s.z*30.));a=step(abs(p.x)+abs(p.y)*.6,.9);}
else if(uO<4.5){a=smoothstep(1.,.2,r)*.9;}
else if(uO<5.5){a=pow(max(1.-r,0.),2.)*.085*sin(t*3.14159);c=mix(vec3(.8),mix(c1,c2,s.y),.55);}
else if(uO<6.5){a=smoothstep(1.,.9,r)*(smoothstep(.62,.95,r)*.65+.07)+smoothstep(.22,.0,length(p-vec2(-.35,.4)))*.8;c=mix(vec3(1.),mix(c1,c2,s.z),.45);}
else if(uO<7.5){vec2 q=p*1.15;q.y=q.y*1.1+.15-abs(q.x)*.55;a=smoothstep(.72,.62,length(q))*sin(t*3.14159);c=mix(c1,c2,s.y)*1.1;}
else if(uO<8.5){a=max(0.,.10/(abs(p.x)*abs(p.y)*18.+.10)-.12)*max(1.-r,0.)*1.3;c=mix(vec3(1.,.88,.5),vec3(1.),s.y);}
else if(uO<9.5){a=pow(max(1.-r,0.),1.1);c=mix(mix(c1,c2,step(.5,s.x)),vec3(1.),.25);}
else if(uO<10.5){a=smoothstep(.16,.0,abs(p.x))*smoothstep(1.,.3,abs(p.y))*.42;c=mix(vec3(.7,.9,1.),c2,.35);}
else{a=pow(max(1.-r,0.),2.)*(.55+.45*sin(uT*(1.+s.y*2.)+s.x*40.));}
if(a<.004)discard;gl_FragColor=vec4(c*a,uO>2.5&&uO<4.5?a:uO>4.5&&uO<5.5?a*.6:0.);}`],
  };
  function prog(v, f) {
    const mk = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, (t === gl.FRAGMENT_SHADER ? HP : 'precision highp float;\n') + s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error('shader: ' + gl.getShaderInfoLog(o)); return o; };
    const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, v)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, f)); gl.bindAttribLocation(p, 0, 'aP'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error('link: ' + gl.getProgramInfoLog(p));
    const o = { p, u: {}, a: {} }; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; o.u[n.replace('[0]', '')] = gl.getUniformLocation(p, n); }
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i++) { const n = gl.getActiveAttrib(p, i).name; o.a[n] = gl.getAttribLocation(p, n); } return o;
  }
  // ---------- צורות ----------
  const mesh = (d, st) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); return { b, n: d.length / st }; };
  const tri = (o, a, b, c, na, nb, nc) => { na = na || norm(cross(sub(b, a), sub(c, a))); o.push(...a, ...na, ...b, ...(nb || na), ...c, ...(nc || na)); };
  const quad = (o, a, b, c, d, n) => { tri(o, a, b, c, n, n, n); tri(o, a, c, d, n, n, n); };
  function lathe(prof, seg) { const o = []; for (let i = 0; i < seg; i++) { const a = i / seg * 2 * PI, b = (i + 1) / seg * 2 * PI; for (let j = 0; j < prof.length - 1; j++) { const [r0, y0] = prof[j], [r1, y1] = prof[j + 1], s = norm([y0 - y1, r1 - r0, 0]), v = (r, y, t) => [r * cos(t), y, r * sin(t)], n = t => [s[0] * cos(t), s[1], s[0] * sin(t)]; tri(o, v(r0, y0, a), v(r1, y1, a), v(r1, y1, b), n(a), n(a), n(b)); tri(o, v(r0, y0, a), v(r1, y1, b), v(r0, y0, b), n(a), n(b), n(b)); } } return o; }
  function extr(pts, h, c = [0, 0]) { const o = [], n = pts.length; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; tri(o, [...c, h], [...a, h], [...b, h], [0, 0, 1], [0, 0, 1], [0, 0, 1]); tri(o, [...c, -h], [...b, -h], [...a, -h], [0, 0, -1], [0, 0, -1], [0, 0, -1]); quad(o, [...a, -h], [...b, -h], [...b, h], [...a, h], norm([b[1] - a[1], a[0] - b[0], 0])); } return o; }
  const starPts = (R, r) => Array.from({ length: 10 }, (_, i) => { const a = i / 10 * 2 * PI + PI / 2, k = i % 2 ? r : R; return [cos(a) * k, sin(a) * k]; });
  const heartPts = k => Array.from({ length: 40 }, (_, i) => { const a = i / 40 * 2 * PI; return [16 * sin(a) ** 3 * k, (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)) * k]; });
  const circ = (r, n, cx = 0, cz = 0, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * 2 * PI; return [cx + cos(a) * r, cz + sin(a) * r]; });
  const FLOORS = {
    rect: [[[-10.5, -7.5], [10.5, -7.5], [10.5, 4.2], [8.5, 5.4], [-8.5, 5.4], [-10.5, 4.2]], [0, 0]],
    round: [circ(8.4, 56, 0, -.6), [0, -.6]], hex: [circ(9.4, 6, 0, -.8, 0), [0, -.8]],
    star: [starPts(12.2, 7).map(([x, y]) => [x, y - .4]), [0, -.4]],
    heart: [heartPts(.56).map(([x, y]) => [x, -y * 1 - .6]), [0, -.6]],
    runway: [[[-10.5, -7.5], [10.5, -7.5], [10.5, 3], [1.5, 3], [1.5, 10.6], ...Array.from({ length: 21 }, (_, i) => { const a = -.32 * PI + i / 20 * 1.64 * PI; return [cos(a) * 2.7, 13 + sin(a) * 2.7]; }), [-1.5, 10.6], [-1.5, 3], [-10.5, 3]], [0, 2.9]],
  };
  const inFloor = (sh, x, z, m = 1.1) => { const pts = FLOORS[sh][0]; let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, zi] = pts[i], [xj, zj] = pts[j]; if (((zi > z) !== (zj > z)) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c || pts.some(q => Math.hypot(q[0] - x, q[1] - z) < m); };
  // מסך: רשימת מלבנים עם מיקום בתמונה
  const scrQ = (o, a, b, c, d, u0, u1, v0 = 0, v1 = 1) => o.push(...a, u0, v0, ...b, u1, v0, ...c, u1, v1, ...a, u0, v0, ...c, u1, v1, ...d, u0, v1);
  const flat = (o, x0, x1, y0, y1, z, u0 = 0, u1 = 1, v0 = 0, v1 = 1) => scrQ(o, [x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], u0, u1, v0, v1);
  const SCREENS = {
    wall: () => { const o = []; flat(o, -10.4, 10.4, .5, 9.8, -8.3); return o; },
    curved: () => { const o = [], n = 30, R = 13.6; for (let i = 0; i < n; i++) { const a = -1.08 + 2.16 * i / n, b = -1.08 + 2.16 * (i + 1) / n, p = (t, y) => [sin(t) * R, y, 4.8 - cos(t) * R]; scrQ(o, p(a, .4), p(b, .4), p(b, 9.6), p(a, 9.6), i / n, (i + 1) / n); } return o; },
    panels: () => { const o = []; for (let i = 0; i < 7; i++) { const x = -10.2 + i * 2.95, h = [9.8, 8.4, 7, 9.4, 7, 8.4, 9.8][i]; flat(o, x, x + 2.5, .4, h, -8.2 + Math.abs(i - 3) * .55, i / 7, (i + .9) / 7, 0, h / 9.8); } return o; },
    cube: () => { const o = [], x = 4.1, y0 = 6.7, y1 = 11, z0 = -5.2, z1 = 1.6; flat(o, -x, x, y0, y1, z1); scrQ(o, [x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1], 0, 1); scrQ(o, [-x, y0, z0], [-x, y0, z1], [-x, y1, z1], [-x, y1, z0], 0, 1); scrQ(o, [x, y0, z0], [-x, y0, z0], [-x, y1, z0], [x, y1, z0], 0, 1); flat(o, -9.5, 9.5, .4, 6, -8.3); return o; },
    circle: () => { const o = [], n = 56, r = 5.1, cy = 5.5, z = -8.2; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, b = (i + 1) / n * 2 * PI, q = t => [cos(t) * r, cy + sin(t) * r, z, .5 + cos(t) * .27, .5 + sin(t) * .5]; o.push(0, cy, z, .5, .5, ...q(a), ...q(b)); } return o; },
    portal: () => { const o = []; [[-2.6, 10.6, 9.9], [-4.9, 9.2, 8.9], [-7.2, 7.8, 7.9]].forEach(([z, x, y], i) => { const t = .8; flat(o, -x, -x + t, 0, y, z, 0, .1); flat(o, x - t, x, 0, y, z, .9, 1); flat(o, -x + t, x - t, y - t, y, z, .1, .9, .88, 1); }); flat(o, -6.6, 6.6, .3, 6.7, -8.6); return o; },
  };
  function build() {
    P = {}; for (const k in SH) P[k] = prog(...SH[k]);
    const box = []; [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]].forEach(n => { const u = n[1] ? [1, 0, 0] : [0, 1, 0], v = cross(n, u), p = (a, b) => add(sc(n, .5), add(sc(u, a * .5), sc(v, b * .5))); quad(box, p(-1, -1), p(1, -1), p(1, 1), p(-1, 1), n); });
    const sph = []; { const A = 14, B = 9, v = (i, j) => { const a = i / A * 2 * PI, b = j / B * PI; return [sin(b) * cos(a), cos(b), sin(b) * sin(a)]; }; for (let i = 0; i < A; i++) for (let j = 0; j < B; j++) { const a = v(i, j), b = v(i + 1, j), c = v(i + 1, j + 1), d = v(i, j + 1); tri(sph, a, b, c, a, b, c); tri(sph, a, c, d, a, c, d); } }
    const tor = []; { const A = 48, B = 8, r = .045, v = (i, j) => { const a = i / A * 2 * PI, b = j / B * 2 * PI, n = [cos(b) * cos(a), cos(b) * sin(a), sin(b)]; return [[cos(a) + n[0] * r, sin(a) + n[1] * r, n[2] * r], n]; }; for (let i = 0; i < A; i++) for (let j = 0; j < B; j++) { const a = v(i, j), b = v(i + 1, j), c = v(i + 1, j + 1), d = v(i, j + 1); tri(tor, a[0], b[0], c[0], a[1], b[1], c[1]); tri(tor, a[0], c[0], d[0], a[1], c[1], d[1]); } }
    M = { box: mesh(box, 6), sph: mesh(sph, 6), tor: mesh(tor, 6), cyl: mesh(lathe([[0, .5], [1, .5], [1, -.5], [0, -.5]], 14), 6), frus: mesh(lathe([[0, .5], [.34, .5], [.62, 0], [1, -.5], [0, -.5]], 18), 6), cone: mesh(lathe([[.05, .5], [1, -.5]], 18), 6), heart: mesh(extr(heartPts(1 / 16), .12), 6), star: mesh(extr(starPts(1, .45), .12), 6) };
    M.moon = mesh(extr([...Array.from({ length: 21 }, (_, i) => { const a = .28 * PI + i / 20 * 1.44 * PI; return [cos(a), sin(a)]; }), ...Array.from({ length: 19 }, (_, i) => { const a = -(.38 * PI) - i / 18 * 1.24 * PI; return [.42 + cos(a) * .82, sin(a) * .82]; })], .1, [-.7, 0]), 6);
    for (const k in FLOORS) {
      const [pts, c] = FLOORS[k], a = [], s = []; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; a.push(c[0], 0, c[1], p[0], 0, p[1], q[0], 0, q[1]); const n = norm([q[1] - p[1], 0, p[0] - q[0]]); quad(s, [p[0], -1.45, p[1]], [q[0], -1.45, q[1]], [q[0], 0, q[1]], [p[0], 0, p[1]], n); }
      M['f_' + k] = mesh(a, 3); M['s_' + k] = mesh(s, 6);
    }
    for (const k in SCREENS) M['v_' + k] = mesh(SCREENS[k](), 5);
    { const o = []; [-1, 1].forEach(s => scrQ(o, [s * 12.6 - 1.7, -1.4, -2.2 + .9 * s * -0], [s * 12.6 + 1.7, -1.4, -2.2], [s * 12.6 + 1.7, 10, -2.2], [s * 12.6 - 1.7, 10, -2.2], 0, .22)); M.v_water = mesh(o, 5); const t = []; [[-13.4, 1], [13.4, 1], [-15.6, 6.5], [15.6, 6.5]].forEach(([x, z]) => { const h = 7.6 - (z > 3 ? 1.6 : 0); flat(t, x - .75, x + .75, -1.4, h, z, 0, .16); scrQ(t, [x - .75, -1.4, z - 1.5], [x - .75, -1.4, z], [x - .75, h, z], [x - .75, h, z - 1.5], 0, .16); scrQ(t, [x + .75, -1.4, z], [x + .75, -1.4, z - 1.5], [x + .75, h, z - 1.5], [x + .75, h, z], 0, .16); }); M.v_towers = mesh(t, 5); }
    let r = 7; const rn = () => (r = (r * 16807) % 2147483647) / 2147483647; const s = []; for (let i = 0; i < 1100 * 4; i++) s.push(rn()); seeds = mesh(s, 4); crowdBuf = {};
    txt = { t: gl.createTexture(), key: '' }; gl.bindTexture(gl.TEXTURE_2D, txt.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b));
  }
  function crowdFor(sh) {
    if (crowdBuf[sh]) return crowdBuf[sh];
    let r = 99; const rn = () => (r = (r * 16807) % 2147483647) / 2147483647, o = [];
    const put = (x, y, z) => o.push(x, y, z, rn(), rn(), rn(), rn());
    for (let z = 5; z < 27; z += .92) for (let x = -19; x <= 19; x += .78) { const X = x + (rn() - .5) * .5, Z = z + (rn() - .5) * .5; if (!inFloor(sh, X, Z) && !(Math.abs(X) > 12.2 && Z < 8.5)) put(X, -.86, Z); }
    for (let k = 0; k < 13; k++) { const R = 30 + k * 1.35, y = 1.1 + k * 1.02, n = Math.floor(R * 2.5); for (let i = 0; i <= n; i++) { const a = -.42 + i / n * (PI + .84); if (rn() < .9) put(cos(a) * R, y, 2 + sin(a) * R * .92); } }
    return crowdBuf[sh] = mesh(o, 7);
  }
  function init() {
    if (ok !== null) return ok;
    try {
      cv = document.createElement('canvas'); cv.className = 'st3-cv'; gl = cv.getContext('webgl', { stencil: true, antialias: true, alpha: false, powerPreference: 'high-performance' }); if (!gl) return ok = false;
      build(); ok = true;
      cv.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; });
      cv.addEventListener('webglcontextrestored', () => { try { build(); kick(); } catch (e) { ok = false; } });
      controls();
    } catch (e) { console.warn('3D', e); ok = false; }
    return ok;
  }
  // ---------- מצלמה ----------
  const CAMS = { front: [0, .13, 16.5, 0, 3.2, 0], crowd: [.32, .035, 25, 0, 3.6, 0], top: [0, .95, 25, 0, 0, 2], close: [.22, .06, 6, 0, 2.05, 1.4], side: [1.05, .16, 14, 0, 2.2, 0], game: [.12, .17, 12.5, 0, -1.3, 1.4], back: [PI + .22, .15, 8.4, 0, 2.5, 3.6] };
  function setCam(k) { cam.mode = k; cam.cut = -1; if (CAMS[k]) { const c = CAMS[k]; cam.go = { az: c[0], el: c[1], d: c[2], tx: c[3], ty: c[4], tz: c[5] }; } if (scene && scene.onCam) scene.onCam(k); }
  function controls() {
    const pt = new Map(); let pd = 0, moved = 0;
    cv.addEventListener('pointerdown', e => { if (scene && scene.fixed) return; pt.set(e.pointerId, [e.clientX, e.clientY]); try { cv.setPointerCapture(e.pointerId); } catch (x) { } moved = 0; });
    cv.addEventListener('pointermove', e => {
      const o = pt.get(e.pointerId); if (!o) return; const dx = e.clientX - o[0], dy = e.clientY - o[1]; pt.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy); if (moved < 6) return;
      if (cam.mode !== 'free') { cam.go = null; cam.mode = 'free'; if (scene && scene.onCam) scene.onCam('free'); }
      if (pt.size === 1) { cam.az -= dx * .0065; cam.el = clamp(cam.el + dy * .005, .015, 1.35); }
      else { const [a, b] = [...pt.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pd) cam.d = clamp(cam.d * pd / d, 3.2, 38); pd = d; }
    });
    const up = e => { pt.delete(e.pointerId); pd = 0; }; ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(k => cv.addEventListener(k, up));
    cv.addEventListener('wheel', e => { if (!scene || scene.fixed || !(scene.zoom || document.fullscreenElement)) return; e.preventDefault(); if (cam.mode !== 'free') { cam.go = null; cam.mode = 'free'; if (scene.onCam) scene.onCam('free'); } cam.d = clamp(cam.d * Math.exp(e.deltaY * .001), 3.2, 38); }, { passive: false });
    cv.addEventListener('keydown', e => { const k = { ArrowLeft: [-.12, 0], ArrowRight: [.12, 0], ArrowUp: [0, .08], ArrowDown: [0, -.08] }[e.key]; if (!k || (scene && scene.fixed)) return; e.preventDefault(); cam.go = null; cam.mode = 'free'; if (scene.onCam) scene.onCam('free'); cam.az += k[0]; cam.el = clamp(cam.el + k[1], .015, 1.35); });
  }
  const SHOTS = [[-.45, .08, 18, .4, .13, 16, 3.3, 0], [.25, .04, 7, -.2, .08, 5.8, 2.1, 1.4], [-.85, .24, 15.5, -.3, .15, 13.5, 2.7, 0], [0, .72, 23, .35, .42, 18, 1.8, 0], [.65, .03, 22, .3, .05, 17, 3.7, 0], [PI - .3, .18, 8.2, PI + .3, .13, 8.6, 2.5, 3.6], [.5, .12, 10, .1, .1, 8, 2.4, 1], [-.35, .03, 12, .05, .16, 13, 3, 0]];
  function camStep(bt, dt) {
    if (cam.mode === 'auto') { const sl = 8, i = Math.floor(bt / sl), k = (bt / sl) % 1, s = SHOTS[(i * 3 + (scene.seed || 0)) % SHOTS.length], q = calm() ? .5 : k; cam.az = mix(s[0], s[3], q); cam.el = mix(s[1], s[4], q); cam.d = mix(s[2], s[5], q); cam.tx = 0; cam.ty = s[6]; cam.tz = s[7]; }
    else if (cam.go) { const g = cam.go, k = 1 - Math.exp(-dt * 4); for (const f in g) cam[f] = mix(cam[f], g[f], k); if (Math.abs(cam.d - g.d) < .02 && Math.abs(cam.az - g.az) < .002) cam.go = null; }
    const asp = W / H, wide = asp < 1.2 ? 1 + (1.2 - asp) * .55 : 1, d = cam.d * (cam.d > 8 ? wide : 1), Y = scene.lift || 0;
    const t = [cam.tx, cam.ty + (cam.d < 9 ? Y : Y * .4), cam.tz], e = [t[0] + sin(cam.az) * cos(cam.el) * d, Math.max(.35, t[1] + sin(cam.el) * d), t[2] + cos(cam.az) * cos(cam.el) * d]; return [e, t];
  }
  // ---------- ציור ----------
  let cur = null, F = {};
  function use(p) { if (cur === p) return; cur = p; gl.useProgram(p.p); const u = p.u; if (u.uV) gl.uniformMatrix4fv(u.uV, false, F.V); if (u.uE) gl.uniform3fv(u.uE, F.e); if (u.uT) gl.uniform1f(u.uT, F.t); if (u.uB) gl.uniform1f(u.uB, F.b); if (u.c1) gl.uniform3fv(u.c1, F.c1); if (u.c2) gl.uniform3fv(u.c2, F.c2); if (u.uL) gl.uniform3fv(u.uL, F.L); if (u.uK) { if (p === P.part) gl.uniform1f(u.uK, 1); else gl.uniform3fv(u.uK, F.K); } if (u.uF) gl.uniform3fv(u.uF, F.fog); if (u.uZ) gl.uniform1f(u.uZ, F.z); }
  function bind(m, a) { if (buf === m && cur.bm === m) return; buf = m; for (const k in P) P[k].bm = null; cur.bm = m; gl.bindBuffer(gl.ARRAY_BUFFER, m.b); const st = a.reduce((s, x) => s + x[1], 0) * 4; let o = 0; for (let i = 0; i < 4; i++) gl.disableVertexAttribArray(i); a.forEach(([n, z]) => { const l = cur.a[n]; if (l != null && l >= 0) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, z, gl.FLOAT, false, st, o); } o += z * 4; }); }
  const PN = [['aP', 3], ['aN', 3]], PU = [['aP', 3], ['aU', 2]];
  function obj(m, mat, c, glow = 0, spec = .5, al = 1) { use(P.main); bind(M[m], PN); const u = P.main.u; gl.uniformMatrix4fv(u.uM, false, mat); gl.uniform3fv(u.uC, c); gl.uniform1f(u.uG, glow); gl.uniform1f(u.uS, spec); gl.uniform1f(u.uA, al); gl.drawArrays(gl.TRIANGLES, 0, M[m].n); }
  const cap = (a, b, r, c, g, s) => { obj('cyl', along(a, b, r), c, g, s); obj('sph', T(b, r), c, g, s); };
  const ID = T([0, 0, 0], 1);
  function screen(m, mode, tx = 0, al = 1) { use(P.scr); bind(M['v_' + m], PU); const u = P.scr.u; gl.uniformMatrix4fv(u.uM, false, ID); gl.uniform1f(u.uO, mode); gl.uniform1f(u.uX, tx); gl.uniform1f(u.uA, al); gl.drawArrays(gl.TRIANGLES, 0, M['v_' + m].n); }
  function parts(mode, n, k = 1, x = 0) { use(P.part); bind(seeds, [['aS', 4]]); const u = P.part.u; gl.uniform1f(u.uO, mode); gl.uniform1f(u.uK, k); gl.uniform1f(u.uX, x); gl.drawArrays(gl.POINTS, 0, Math.floor(n * (quality < .8 ? .6 : 1))); }
  function beam(p, dir, L, r, c, a) { use(P.beam); bind(M.cone, PN); const u = P.beam.u; gl.uniformMatrix4fv(u.uM, false, along(add(p, sc(dir, L)), p, r)); gl.uniform3fv(u.uC, c); gl.uniform1f(u.uA, a); gl.drawArrays(gl.TRIANGLES, 0, M.cone.n); }

  // ---------- אנשים ----------
  // תנוחות של ריקוד: יד שמאל, יד ימין, הטיית אגן, צעד
  const POSES = [
    [[-.62, 1.95, .1], [.62, 1.95, .1], 0, .22], [[-.75, 1.25, .25], [.35, 1.85, .2], .14, .3], [[-.35, 1.85, .2], [.75, 1.25, .25], -.14, .3], [[-.85, 1.42, 0], [.85, 1.42, 0], 0, .34],
    [[-.25, 1.2, .42], [.25, 1.2, .42], .1, .16], [[-.3, 1.05, .3], [.9, 1.75, -.1], .12, .36], [[-.9, 1.75, -.1], [.3, 1.05, .3], -.12, .36], [[-.5, .85, .2], [.5, .85, .2], 0, .4],
  ];
  const CH = [0, 1, 2, 1, 3, 4, 5, 6, 0, 7, 3, 7, 1, 2, 5, 6];
  const ease = k => k < .55 ? (k / .55) ** 2 * (3 - 2 * k / .55) : 1;
  function person(o) {
    const { x = 0, y = 0, z = 0, ry = 0, s = 1, bt, mv = 'dance', skin, top, bot, hair, hs = 0, of = 'suit', mic = false, ph = 0, lite = false } = o;
    const cr = cos(ry), sr = sin(ry), W3 = p => [x + (p[0] * cr + p[2] * sr) * s, y + p[1] * s, z + (-p[0] * sr + p[2] * cr) * s], R = r => r * s;
    let bob = Math.abs(sin(bt * PI)) * .05, lh, rh, hip = 0, st = .16, lean = 0, headX = 0, jump = 0, arch = 0;
    const b = bt + ph, i = Math.floor(b), k = ease(b - i);
    if (mv === 'dance' || mv === 'show') { const A = POSES[CH[((i - 1) % 16 + 16) % 16]], B = POSES[CH[(i % 16 + 16) % 16]]; lh = mix3(A[0], B[0], k); rh = mix3(A[1], B[1], k); hip = mix(A[2], B[2], k); st = mix(A[3], B[3], k); bob = .02 + Math.abs(sin(b * PI)) * .08; }
    else if (mv === 'rock') { jump = Math.max(0, sin(b * PI)) * .22; const q = sin(b * PI); lh = [-.55, 1.55 + q * .35, .3]; rh = [.4, 1.5, .3]; st = .3; lean = .12 + Math.max(0, cos(b * PI)) * .2; headX = Math.max(0, cos(b * PI * 2)) * .10; }
    else if (mv === 'power') { const q = .5 + .5 * sin(b * PI / 8), e = q * q * (3 - 2 * q); lh = mix3([-.35, 1.0, .25], [-.86, 1.75, .12], e); rh = [.2, 1.5, .3]; st = .2; lean = -.06 * e; arch = e; bob = .02 * sin(b * PI / 4); }
    else { lh = [-.42 - .12 * sin(b * PI / 4), 1.02 + .18 * sin(b * PI / 8), .22 + .1 * sin(b * PI / 4)]; rh = [.2, 1.5, .3]; hip = .05 * sin(b * PI / 2); st = .14; bob = .015 * sin(b * PI); }
    if (mic) rh = [.13 + hip * .5, 1.53 - bob * .3, .27];
    const Y = jump - bob, hp = [hip, .95 + Y, 0], ch = [hip * .35, 1.36 + Y, lean], nk = [hip * .2, 1.52 + Y, lean * 1.15], hd = [hip * .15, 1.71 + Y - headX, lean * 1.3 + headX * 1.6];
    const dress = of === 'dress'; if (dress) st *= .45; const sp = of === 'sparkle' ? 2 : dress ? .9 : .5, legC = dress ? skin : bot;
    [-1, 1].forEach(q => {
      const hj = [hp[0] + q * .1, hp[1] - .04, 0], ft = [q * st * .75, .07 + jump * .8 + (mv === 'dance' ? Math.max(0, sin(b * PI) * q) * .09 : 0), q * hip * .5], kn = add(sc(add(hj, ft), .5), [q * .03, .02, .13 + bob * .9]);
      cap(W3(hj), W3(kn), R(.085), legC, 0, sp * .7); cap(W3(kn), W3(ft), R(.062), legC, 0, sp * .7); obj('box', T(W3(add(ft, [0, -.025, .06])), [R(.1), R(.08), R(.25)], ry), [.04, .04, .06], 0, 1);
      const sj = [ch[0] + q * .2, ch[1] + .09, ch[2]], hn = add(q < 0 ? lh : rh, [0, Y, 0]), d = sub(hn, sj), L = len(d), mx = .62, h2 = L > mx ? add(sj, sc(d, mx / L)) : hn, bend = Math.sqrt(Math.max(0, .1 - Math.min(L, mx) ** 2 / 4)) * .8, el = add(sc(add(sj, h2), .5), [q * bend * .7, -bend * .7, -bend * .2]);
      const slv = dress ? skin : top; obj('sph', T(W3(sj), R(.082)), slv, 0, sp); cap(W3(sj), W3(el), R(.062), slv, 0, sp); cap(W3(el), W3(h2), R(.048), dress || lite ? skin : slv, 0, sp); obj('sph', T(W3(h2), R(.062)), skin);
      if (q > 0 && mic) { const m0 = W3(add(h2, [0, -.07, .02])), m1 = W3(add(h2, [-.04, .13, -.01])); obj('cyl', along(m0, m1, R(.024)), [.08, .08, .1], 0, 1.4); obj('sph', T(m1, R(.045)), [.7, .7, .78], .3, 1.4); }
    });
    obj('sph', T(W3(add(hp, [0, .02, 0])), [R(.17), R(.15), R(.13)], ry), dress ? top : bot, 0, sp); obj('cyl', along(W3(hp), W3(ch), R(.15), R(.115)), top, 0, sp); obj('sph', T(W3(add(ch, [0, .06, 0])), [R(.215), R(.17), R(.135)], ry), top, 0, sp);
    if (dress) obj('frus', T(W3([hp[0], hp[1] - .36, .0]), [R(.5 + .05 * sin(b * PI)), R(.92), R(.46)], ry), top, 0, sp);
    cap(W3(add(nk, [0, -.06, 0])), W3(nk), R(.052), skin); obj('sph', T(W3(hd), [R(.115), R(.145), R(.125)], ry), skin, 0, .3);
    obj('sph', T(W3(add(hd, [0, .045, -.025])), [R(.13), R(.135), R(.132)], ry, -.35), hair, 0, .8);
    if (hs === 1) { obj('sph', T(W3(add(hd, [0, -.16, -.10])), [R(.15), R(.27), R(.075)], ry, .15), hair, 0, .8); } if (hs === 2) obj('sph', T(W3(add(hd, [0, .19, -.05])), R(.082)), hair, 0, .8); if (hs === 3) obj('sph', T(W3(add(hd, [0, .07, -.04])), [R(.21), R(.2), R(.18)], ry), hair, 0, .4);
    { [-1, 1].forEach(q => obj('sph', T(W3(add(hd, [q * .042, .008, .112])), [R(.013), R(.019), R(.012)], ry), [.03, .02, .05])); const mo = mic ? .008 + .016 * Math.abs(sin(b * PI * 2)) : .008; obj('sph', T(W3(add(hd, [0, -.062, .108])), [R(.026), R(mo), R(.012)], ry), [.5, .08, .12]); }
    if (of === 'cape') obj('frus', T(W3([ch[0], .82 + Y, -.2]), [R(.52 + .06 * sin(b * PI / 2)), R(1.3), R(.1)], ry, .1), bot, 0, 1.1);
    if (of === 'wings') for (let q = -1; q < 2; q += 2) for (let f = 0; f < 8; f++) { const a = .25 + f * .235 + .1 * sin(b * PI / 2) + arch * .15, L = 1.45 - Math.abs(f - 2) * .14; const p0 = W3([q * .08, 1.35 + Y, -.17]), p1 = W3([q * sin(a) * L, 1.35 + Y + cos(a) * L, -.3 - f * .02]); const m = along(p0, p1, R(.115), R(.02)); for (let j = 4; j < 7; j++) m[j] *= .55; obj('sph', m, mix3(mix3(F.c1, F.c2, f / 7), [1, 1, 1], .25), .72, 1); }
  }
  // ---------- תפאורה ----------
  function props(A, bt, t) {
    const c1 = F.c1, c2 = F.c2, pu = 1 + .06 * F.b;
    if (A.includes('stairs')) for (let i = 0; i < 6; i++) { obj('box', T([0, .2 + i * .2, -3 - i * .55], [5.6 - i * .28, .4 + i * .4, .56]), [.1, .09, .17], 0, .9); obj('box', T([0, .405 + i * .4, -2.73 - i * .55], [5.6 - i * .28, .05, .04]), (i + Math.floor(bt)) % 2 ? c1 : c2, 1); }
    if (A.includes('piano')) { const Q = (dx, y, dz, sz, rz = 0) => T([-4.3 + dx * cos(.5) + dz * sin(.5), y, 1.2 - dx * sin(.5) + dz * cos(.5)], sz, .5, 0, rz), bl = [.06, .055, .1]; obj('box', Q(0, 1.15, 0, [2, .42, 2.5]), bl, 0, 1.4); obj('box', Q(-.55, 1.95, -.1, [2, .05, 2.4], .65), bl, 0, 1.4); obj('box', Q(1.15, 1.12, .1, [.45, .08, 2.1]), [.95, .95, .95], .4); obj('box', Q(1.0, 1.4, .1, [.06, .2, 2.1]), bl, 0, 1.4); [[-.7, -.95], [.7, -.95], [0, 1]].forEach(([x, z]) => obj('cyl', Q(x, .48, z, [.07, .96, .07]), [.1, .1, .14])); person({ x: -2.55, z: .55, y: .1, ry: -PI / 2 + .5, bt, mv: 'calm', of: 'suit', skin: hex('#c98a5e'), hair: hex('#1d1524'), top: [.9, .9, .95], bot: [.1, .1, .15], lite: true, s: 1.35 }); }
    if (A.includes('heart')) { obj('heart', T([0, 5, -5.2], [2.7 * pu, 2.7 * pu, 1.6], sin(t * .4) * .25), c1, .72, 1); obj('heart', T([0, 5, -5.55], [3.1 * pu, 3.1 * pu, .6], sin(t * .4) * .25), c2, .9); }
    if (A.includes('star')) { obj('star', T([0, 5.2, -5.2], [2.9 * pu, 2.9 * pu, 1.8], 0, 0, t * .25), [1, .82, .3], .55, 1.4); obj('star', T([0, 5.2, -5.6], [3.4 * pu, 3.4 * pu, .6], 0, 0, t * .25), c1, .9); }
    if (A.includes('moon')) { obj('moon', T([-4.4, 5.9 + .2 * sin(t * .6), -3.8], [2, 2, 1.6], .25, 0, -.3), [1, .93, .7], .72, .6); [[-2.4, 7.4, .22], [-6.6, 7.6, .16], [3.4, 7, .24], [5.4, 5.6, .18], [6.7, 7.7, .2]].forEach(([x, y, r], i) => { obj('star', T([x, y + .1 * sin(t + i), -3.8], r, sin(t + i)), [1, .9, .55], .9); obj('cyl', T([x, y + 3, -3.8], [.008, 6, .008]), [.4, .4, .5], .4); }); }
    if (A.includes('ring')) for (let i = 0; i < 3; i++) obj('tor', T([0, 2.6 + i * .1, -2.6 - i * 1.3], (2.6 + i * .5) * (1 + .03 * F.b), i === 1 ? sin(t * .5) * .3 : 0), (i + Math.floor(bt / 2)) % 2 ? c1 : c2, 1);
    if (A.includes('disco')) { const p = [0, 7.6, .6]; obj('cyl', T([0, 9.6, .6], [.02, 3.4, .02]), [.5, .5, .6]); obj('sph', T(p, .85, t * .6), [.75, .76, .85], .15, 1.99); for (let i = 0; i < 14; i++) { const a = i * 2.4 + t * .6, e = -.2 - (i % 5) * .22; F.later.push([p, norm([cos(a) * cos(e), sin(e), sin(a) * cos(e)]), 11, .22, i % 2 ? [1, 1, 1] : c2, .3]); } }
    if (A.includes('cage')) { for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI + t * .1; obj('cyl', T([cos(a) * 2.1, 2, 1.2 + sin(a) * 2.1], [.035, 4, .035]), i % 2 ? c1 : c2, 1); } obj('tor', T([0, 4, 1.2], 2.1, 0, PI / 2), c1, 1); }
  }
  // ---------- תאורה ----------
  function lights(L, bt, t) {
    const n = 12, c1 = F.c1, c2 = F.c2, S = calm() ? .35 : 1, b = F.b, out = [];
    for (let i = 0; i < n; i++) {
      const bk = i >= 6, j = i % 6, x = (j - 2.5) * (bk ? 3.5 : 3.7), p = [x, bk ? 10.1 : 11.1, bk ? -6.4 : 4.4]; let tg = [x * .5, 0, bk ? 1 : 0], a = .5, r = 1.15, c = (i + (L === 'pulse' ? Math.floor(bt / 2) : 0)) % 2 ? c1 : c2;
      if (L === 'soft') { tg = [x * .28, 0, bk ? 2 : 1]; a = .34; r = 1.7; }
      if (L === 'sweep') { tg = [x + sin(t * .7 * S + j * .6) * 7, 0, (bk ? 6 : 1) + cos(t * .5 * S + j) * 5]; a = .55; }
      if (L === 'cross') { tg = [-x * 1.35 + sin(t * .4 * S) * 1.5, 0, bk ? 5 : -1]; a = .6; r = .85; }
      if (L === 'fan') { const o = sin(bt * PI / 8 * S); tg = [x * (1.2 + o * 2.4), bk ? 3 + 5 * (.5 + .5 * o) : 0, bk ? 17 : 2]; a = .7; r = .95; }
      if (L === 'pulse') { tg = [x * .8, 0, bk ? 5 : 0]; a = .28 + .5 * b * S; r = 1.05; }
      if (L === 'laser') { tg = [x * .5, 0, bk ? 1 : 0]; a = .26; r = 1.3; }
      out.push([p, norm(sub(tg, p)), bk ? 17 : 12.5, r, c, a]);
    }
    if (L === 'laser') for (let i = 0; i < 16; i++) { const q = i < 8 ? -1 : 1, j = i % 8, a = (j - 3.5) * .13 + sin(t * .8 * S + q) * .3; out.push([[q * 9.4, .6 + 0 * j, -6.6], norm([-q * (.55 + .4 * sin(t * .5 * S)) + sin(a) * .7, .2 + .34 * (.5 + .5 * sin(t * S + j * .5)), 1.1]), 30, .05, i % 2 ? c1 : c2, 1.6]); }
    return out;
  }
  function truss(ar) {
    const c = [.13, .13, .18]; [[4.4, 11.5, 11], [-6.4, 10.5, 10.4]].forEach(([z, y, x]) => { [-.22, .22].forEach(o => { obj('box', T([0, y + o, z + .2], [x * 2, .07, .07]), c, 0, .9); obj('box', T([0, y + o, z - .2], [x * 2, .07, .07]), c, 0, .9); }); for (let i = -10; i <= 10; i++) obj('box', T([i * x / 10, y, z + .2], [.045, .62, .045], 0, 0, i % 2 ? .75 : -.75), c, 0, .9); });
    [[-11, 4.4, 11.5], [11, 4.4, 11.5], [-10.8, -6.4, 10.5], [10.8, -6.4, 10.5]].forEach(([x, z, h]) => obj('box', T([x, h / 2 - .7, z], [.34, h + 1.5, .34]), c, 0, .7)); [-10.9, 10.9].forEach(x => obj('box', T([x, 11, -1], [.16, .4, 11]), c, 0, .8));
  }
  const BG = { none: 0, waves: 1, space: 2, fire: 3, ocean: 4, hearts: 5, neon: 6, aurora: 7, kaleido: 8, city: 9, water: 10, eq: 11 }, FX = { pyro: 1, sparks: 2, confetti: 3, snow: 4, smoke: 5, bubbles: 6, hearts: 7, glitter: 8, fireworks: 9, rain: 10 }, FL = { none: 0, rings: 1, grid: 2, rays: 3 };
  function people(bt) {
    const a = scene.act, h = scene.hero, lift = scene.lift, n = a.dn; person({ y: lift, z: 1.4, bt, mv: a.mv, mic: true, of: a.of, s: 1.55, ry: a.mv === 'power' ? sin(bt * PI / 16) * .25 : sin(bt * PI / 8) * .18, ...h });
    if (lift > .01) { obj('cyl', T([0, lift / 2, 1.4], [1.25, lift, 1.25]), [.09, .08, .15], 0, .9); obj('cyl', T([0, lift - .03, 1.4], [1.28, .06, 1.28]), F.c1, 1); }
    const sp = [[-2.9, .1], [2.9, .1], [-5.2, -1], [5.2, -1], [-1.6, -1.9], [1.6, -1.9]]; for (let i = 0; i < n; i++) person({ x: sp[i][0], z: sp[i][1], bt, mv: 'dance', of: 'sparkle', top: i % 2 ? sc(F.c1, .55) : sc(F.c2, .55), bot: [.07, .06, .11], skin: hex(['#f6cfae', '#c98a5e', '#6f4429', '#e8b088', '#9a6240', '#f6cfae'][i]), hair: hex(['#1d1524', '#4a2c1c', '#8c5a2b'][i % 3]), hs: i % 3, lite: true, s: 1.4 });
  }
  function draw(now) {
    const dt = Math.min(.1, (now - lastT) / 1000 || .016); lastT = now; const a = scene.act, ar = scene.arena, t = now / 1000;
    const song = typeof SND !== 'undefined' && SND.song && SND.ctx ? SND.ctx.currentTime - SND.song.t0 : null, bt = Math.max(0, song != null && song > -1 ? song : t) * (scene.bpm / 60), pb = 1 - (bt % 1);
    scene.lift = mix(scene.lift || 0, a.pr.includes('lift') ? 1.5 + .5 * sin(bt * PI / 16) : 0, 1 - Math.exp(-dt * 3));
    const [e, tg] = camStep(bt, dt), V = mul(persp(.82, W / H, .15, 190), look(e, tg)), c1 = hex(a.c1), c2 = hex(a.c2), hall = ar.hl === 'sunset' ? [.20, .07, .13] : ar.hl === 'sky' ? [.015, .02, .06] : [.018, .012, .04], bk = .75 + .35 * pb;
    const warm = [1, .9, .78]; F = { V, e, t, b: calm() ? .5 : pb * pb, c1, c2, fog: hall, z: H * (1 / Math.tan(.41)) / 2, later: [], L: new Float32Array([-6, 6.5, 3, 6, 6.5, 3, 0, 5.5, -3.5, 0, 7.5, 7]), K: new Float32Array([...sc(c1, 1.5 * bk), ...sc(c2, 1.5 * bk), ...sc(mix3(c1, c2, .5), .9), ...sc(warm, 1.25)]) };
    cur = null; buf = null; for (const k in P) P[k].bm = null;
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(...hall, 1); gl.depthMask(true); gl.colorMask(true, true, true, true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.disable(gl.STENCIL_TEST);
    const sh = ar.sh, mode = BG[a.bg] || 0, tx = a.tx === 'none' ? 0 : (() => { const q = (t - scene.t0) % 16; return q < 6 ? clamp(Math.min(q, 6 - q) * 1.6, 0, 1) : 0; })();
    if (ar.hl !== 'dark') { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); parts(20, ar.hl === 'sky' ? 1100 : 350); gl.depthMask(true); gl.disable(gl.BLEND); }
    obj('box', T([0, -1.55, 10], [120, .2, 110]), [.016, .012, .035], 0, 0);
    // רצפה משקפת
    gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.ALWAYS, 1, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE); gl.colorMask(false, false, false, false); gl.depthMask(false); use(P.floor); bind(M['f_' + sh], [['aP', 3]]); gl.drawArrays(gl.TRIANGLES, 0, M['f_' + sh].n);
    gl.colorMask(true, true, true, true); gl.depthMask(true); gl.stencilFunc(gl.EQUAL, 1, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP); gl.clear(gl.DEPTH_BUFFER_BIT); F.V = mul(V, T([0, 0, 0], [1, -1, 1])); cur = null; const Z = F.later;
    screen(ar.sc, mode, tx * .8, .95); if (quality > .6) { people(bt); props(a.pr, bt, t); } F.later = Z; Z.length = 0;
    gl.disable(gl.STENCIL_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); F.V = V; cur = null;
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); use(P.floor); gl.uniform1f(P.floor.u.uO, FL[a.fl] || 0); bind(M['f_' + sh], [['aP', 3]]); gl.drawArrays(gl.TRIANGLES, 0, M['f_' + sh].n); gl.disable(gl.BLEND);
    // עולם
    obj('s_' + sh, ID, [.07, .06, .12], 0, .6); const ac = hex(ar.co); obj('s_' + sh, T([0, -.06, 0], [1.004, .07, 1.004]), ac, 1); obj('s_' + sh, T([0, -1.1, 0], [1.004, .04, 1.004]), sc(ac, .45 + .5 * F.b), 1);
    truss(ar); screen(ar.sc, mode, tx); if (ar.sd === 'water') { const k = [F.c1, F.c2]; F.c1 = [.02, .18, .5]; F.c2 = mix3(ac, [.6, .9, 1], .7); cur = null; screen('water', 10); [F.c1, F.c2] = k; cur = null; } if (ar.sd === 'towers') screen('towers', mode === 0 ? 11 : mode);
    people(bt); props(a.pr, bt, t);
    // מאחורי המסך, רמקולים
    obj('box', T([0, 4.6, -9.1], [21, 9.6, .3]), [.03, .03, .05]); [-9.6, 9.6].forEach(x => { obj('box', T([x, 8.6, 5.4], [.9, 3.6, .7], x > 0 ? -.2 : .2), [.05, .05, .07], 0, .8); });
    const Ls = lights(a.li, bt, t); Ls.slice(0, 12).forEach(l => { obj('box', T([l[0][0], l[0][1] + .15, l[0][2]], .3), [.1, .1, .13], 0, 1); obj('sph', T(add(l[0], sc(l[1], .16)), .17), mix3(l[4], [1, 1, 1], .4), 1); });
    { const m = crowdFor(sh); use(P.crowd); bind(m, [['aP', 3], ['aS', 4]]); gl.uniform1f(P.crowd.u.uT, bt); gl.uniform1f(P.crowd.u.uN, scene.energy == null ? .8 : scene.energy); gl.drawArrays(gl.POINTS, 0, m.n); }
    // אור ואפקטים
    gl.enable(gl.BLEND); gl.depthMask(false); gl.blendFunc(gl.ONE, gl.ONE); Ls.concat(F.later).forEach(l => beam(...l)); beam([0, 10.8, 6.5], norm(sub([0, scene.lift + .6, 1.4], [0, 10.8, 6.5])), 11.4 - scene.lift, 1.05, [1, .95, .86], .34);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); if (ar.sd === 'fire') parts(1, 500, .85 + .5 * F.b, 1);
    a.fx.forEach(f => { const k = f === 'pyro' ? (bt % 8 < 3.4 ? 1.15 : .3) : f === 'sparks' ? (bt % 8 >= 4 ? 1 : .55) : 1; parts(FX[f], f === 'smoke' ? 110 : f === 'bubbles' || f === 'hearts' ? 130 : f === 'glitter' ? 260 : f === 'confetti' || f === 'snow' ? 700 : 1000, k); });
    gl.depthMask(true); gl.disable(gl.BLEND);
    // התאמת איכות למכשיר
    if (dt > .036) slow++; else slow = Math.max(0, slow - .5); if (slow > 45 && quality > .5) { quality = quality > .8 ? .75 : .5; slow = 0; size(); }
  }
  function size() { if (!host) return; const r = host.getBoundingClientRect(); W = Math.max(2, r.width); H = Math.max(2, r.height); const d = Math.min(window.devicePixelRatio || 1, scene && scene.fixed ? 1 : 1.75) * quality; const w = Math.round(W * d), h = Math.round(H * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } H = h; W = w; }
  function frame(now) { raf = 0; if (!host || !cv.isConnected || !scene) return; const r = host.getBoundingClientRect(); if (r.bottom > -20 && r.top < innerHeight + 20 && r.width > 2) { if (Math.abs(r.width / r.height - W / H) > .01 || F.w !== r.width) { size(); } try { draw(now); F.w = r.width; } catch (e) { console.warn('3D', e); ok = false; const x = host; host = null; x.remove(); return; } } else lastT = now; raf = requestAnimationFrame(frame); }
  function kick() { if (!raf && ok) raf = requestAnimationFrame(frame); }
  function text(a, b) { // שם השיר על המסך
    const key = a + '|' + b; if (txt.key === key) return; txt.key = key; const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const x = c.getContext('2d'); x.textAlign = 'center'; x.fillStyle = '#fff'; x.shadowColor = 'rgba(0,0,0,.0)';
    const fit = (s, y, z, w) => { let f = z; do { x.font = `${w} ${f}px Rubik, system-ui, sans-serif`; f -= 4; } while (x.measureText(s).width > 940 && f > 18); x.fillText(s, 512, y); }; fit(a, 140, 112, 900); fit(b, 215, 52, 500);
    gl.bindTexture(gl.TEXTURE_2D, txt.t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  }
  return {
    get ok() { return init(); }, get cam() { return cam.mode; }, get scene() { return scene; }, setCam,
    mount(el, s) {
      if (!init()) return false; const same = scene && scene.key === s.key; host = el; if (cv.parentNode !== el) el.prepend(cv); s.t0 = same ? scene.t0 : performance.now() / 1000; s.lift = same ? scene.lift : 0; scene = s; cv.tabIndex = s.fixed ? -1 : 0; cv.style.pointerEvents = s.fixed ? 'none' : ''; cv.setAttribute('aria-label', s.label || '');
      if (!same) setCam(s.cam || 'auto'); else if (s.onCam) s.onCam(cam.mode); text(s.t1 || '', s.t2 || ''); size(); kick(); return true;
    },
    photo() { if (!ok || !scene) return null; draw(performance.now()); return cv.toDataURL('image/png'); },
    stats: () => ({ quality, slow, w: cv && cv.width, h: cv && cv.height, err: gl && gl.getError() }), hex, step: () => draw(performance.now()),
  };
})();

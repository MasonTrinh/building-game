// Shapes shared by every scene. A shape returns vec2(distance, material).
export const LIBRARY = `
uniform vec2 uSize; uniform vec3 uEye,uTarget,uSkyTop,uSkyLow,uGround,uRoof,uOrb,uSun,uSunColor; uniform vec4 uLamp; uniform float uLens,uFog;
out vec4 color;
bool seeThrough=false;
#define GROUND 1.
#define CAM 2.
#define LAM 3.
#define WHITE 4.
#define DARK 5.
#define STONE 6.
#define WOOD 7.
#define ROOF 8.
#define WALL 9.
#define WATER 10.
#define GLASS 11.
#define LIGHT 12.
#define LEAF 13.
#define CLOAK 14.
#define FOAM 15.
#define TOAD 16.
#define ORB 17.
#define PAPER 18.
#define SUONG 19.
#define PLUM 20.
#define BRASS 21.
vec2 add(vec2 a,vec2 b){return a.x<b.x?a:b;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float ball(vec3 p,float r){return length(p)-r;}
float egg(vec3 p,vec3 r){float k=length(p/r);return (k-1.)*min(r.x,min(r.y,r.z));}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float tube(vec3 p,float h,float r){vec2 d=abs(vec2(length(p.xz),p.y))-vec2(r,h);return min(max(d.x,d.y),0.)+length(max(d,0.))-.02;}
float stick(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r;}
float cone(vec3 p,float h,float r1,float r2){float t=clamp(p.y/h,0.,1.);return max(length(p.xz)-mix(r1,r2,t),max(-p.y,p.y-h))*.8;}
vec2 slime(vec3 p,float mat,float s,float face,float isSick){
  p.xz=rot(face)*p.xz;p/=s;
  float body=smin(ball(p-vec3(0,.72,0),.66),egg(p-vec3(0,.3,0),vec3(.98,.42,.92)),.42);
  body=smax(body,-p.y,.12);
  vec2 r=seeThrough?vec2(1e5,0):vec2(body,mat);
  vec3 e=vec3(abs(p.x),p.yz)-vec3(.25,.86,.6);
  if(isSick>.5){r=add(r,vec2(stick(e,vec3(-.09,0,.03),vec3(.09,-.03,.0),.025),DARK));}
  else{r=add(r,vec2(egg(e,vec3(.145,.18,.09)),WHITE));r=add(r,vec2(egg(e-vec3(-.02,-.01,.065),vec3(.08,.105,.05)),DARK));r=add(r,vec2(ball(e-vec3(.012,.04,.115),.026),WHITE));
  r=add(r,vec2(stick(vec3(abs(p.x),p.yz),vec3(0,.66,.735),vec3(.06,.685,.725),.02),DARK));}
  return vec2(r.x*s,r.y);
}
vec2 orb(vec3 p,float s){return vec2(ball(p,s),ORB);}
vec2 house(vec3 p,float s,float face){
  p.xz=rot(face)*p.xz;p/=s;
  float wall=smax(egg(p-vec3(0,.5,0),vec3(1.,1.05,1.)),-p.y,.05);
  vec3 h=p-vec3(0,1.15,0);float roof=smax(egg(h,vec3(1.5,.95,1.5)),-h.y+.06*sin(atan(p.x,p.z)*9.),.12);
  vec2 r=add(vec2(wall,WALL),vec2(roof,ROOF));
  r=add(r,vec2(max(box(p-vec3(0,.36,.95),vec3(.27,.42,.14),.13),-p.y),WOOD));
  r=add(r,vec2(ball(p-vec3(.56,.8,.72),.15),LIGHT));r=add(r,vec2(ball(p-vec3(-.56,.8,.72),.15),LIGHT));
  r=add(r,vec2(tube(p-vec3(.6,2.02,-.2),.3,.12),STONE));
  return vec2(r.x*s*.85,r.y);
}
vec2 rock(vec3 p,vec3 s,float seed){float d=box(p,s,min(s.x,min(s.y,s.z))*.55);d+=.09*sin(p.x*3.1+seed)*sin(p.y*2.7+seed*2.)*sin(p.z*3.3);return vec2(d*.75,STONE);}
vec2 tree(vec3 p,float s,float seed){
  p/=s;p.x+=.12*sin(p.y*1.1+seed);
  float trunk=cone(p,5.6,.42,.2);trunk=smin(trunk,egg(p,vec3(.95,.3,.95)),.4);
  float top=smin(smin(egg(p-vec3(0,5.5,0),vec3(1.9,.95,1.9)),egg(p-vec3(.95,4.8,.4),vec3(1.1,.55,1.1)),.3),egg(p-vec3(-1.,5.,-.3),vec3(1.,.5,1.)),.3);
  vec2 r=add(vec2(trunk,WOOD),vec2(top,LEAF));return vec2(r.x*s*.7,r.y);
}
vec2 healer(vec3 p,float s,float face,float isOpen){
  p.xz=rot(face)*p.xz;p/=s;
  float cloak=smin(cone(p,2.1,.86+.05*sin(atan(p.x,p.z)*8.),.34),egg(p-vec3(0,2.15,-.03),vec3(.47,.54,.5)),.2);
  float hollow=egg(p-vec3(0,2.13,.33),vec3(.31,.37,.33));
  if(isOpen>.5)hollow=min(hollow,box(p-vec3(0,.95,.7),vec3(.26+.12*(1.6-p.y),.98,.8),.12));
  cloak=smax(cloak,-hollow,.05);
  vec2 r=vec2(cloak,CLOAK);
  if(isOpen>.5){float inner=smin(egg(p-vec3(0,.72,.12),vec3(.6,.72,.5)),ball(p-vec3(0,2.08,.1),.3),.75);if(!seeThrough)r=add(r,vec2(inner,SUONG));}
  else r=add(r,vec2(ball(p-vec3(0,2.1,.05),.3),SUONG));
  vec3 e=vec3(abs(p.x),p.yz)-vec3(.115,2.13,.35);r=add(r,vec2(egg(e,vec3(.055,.07,.04)),isOpen>.5?WHITE:LIGHT));
  r=add(r,vec2(stick(p,vec3(.78,0,.42),vec3(.72,2.35,.38),.045),WOOD));r=add(r,vec2(ball(p-vec3(.72,2.42,.38),.13),BRASS));
  return vec2(r.x*s*.75,r.y);
}
vec2 toad(vec3 p,float s,float face){
  p.xz=rot(face)*p.xz;p/=s;
  float d=smin(egg(p-vec3(0,.55,0),vec3(.95,.62,.85)),egg(p-vec3(0,1.,.25),vec3(.68,.42,.55)),.25);
  vec3 q=vec3(abs(p.x),p.yz);d=smin(d,egg(q-vec3(.78,.22,.35),vec3(.3,.24,.55)),.15);d=smin(d,ball(q-vec3(.4,1.4,.35),.2),.08);
  vec2 r=vec2(d,TOAD);r=add(r,vec2(ball(q-vec3(.42,1.44,.46),.14),WHITE));r=add(r,vec2(ball(q-vec3(.43,1.44,.555),.07),DARK));
  r=add(r,vec2(stick(q,vec3(0,.93,.8),vec3(.42,1.,.62),.018),DARK));return vec2(r.x*s*.9,r.y);
}
vec2 hills(vec3 p,float z){float d=egg(p-vec3(-13.,-1.,z),vec3(11.,6.5,6.));d=min(d,egg(p-vec3(3.,-1.5,z-5.),vec3(13.,8.5,6.)));d=min(d,egg(p-vec3(17.,-1.,z+1.),vec3(10.,6.,6.)));return vec2(d*.8,GROUND);}
// Grass blades and small flowers scattered on cells, density 0..1.
vec2 grass(vec3 p,float density,float flowers){
  if(p.y>.75)return vec2(max(p.y-.45,.2),LEAF);
  vec2 c=floor(p.xz/.8),h=vec2(hash(c),hash(c+9.3));vec3 q=p-vec3((c.x+.3+.4*h.x)*.8,0.,(c.y+.3+.4*h.y)*.8);
  if(h.x>density)return vec2(.25,LEAF);
  float a=h.y*6.;q.xz=rot(a)*q.xz;float s=.7+.7*hash(c+3.);
  float d=stick(q,vec3(0),vec3(.09,.34*s,.02),.02);d=min(d,stick(q,vec3(.03,0,.03),vec3(-.1,.26*s,.05),.018));d=min(d,stick(q,vec3(0,0,-.03),vec3(.01,.4*s,-.08),.018));
  vec2 r=vec2(d*.6,LEAF);if(hash(c+5.)<flowers){r=add(r,vec2(ball(q-vec3(.01,.42*s,-.08),.065)*.6,ROOF));}return r;
}
vec2 jar(vec3 p,float s){p/=s;vec2 r=seeThrough?vec2(1e5,0):vec2(smin(tube(p-vec3(0,.4,0),.34,.3),tube(p-vec3(0,.82,0),.08,.17),.12),GLASS);r=add(r,vec2(tube(p-vec3(0,.96,0),.06,.2),WOOD));return vec2(r.x*s,r.y);}
`;

export const SHADING = `
vec2 march(vec3 o,vec3 d,float far){float t=.05;vec2 h=vec2(0);for(int i=0;i<170;i++){h=map(o+d*t);if(h.x<.0012*t||t>far)break;t+=h.x*.86;}return vec2(t,t>far?0.:h.y);}
vec3 getNormal(vec3 p){vec2 e=vec2(.0018,-.0018);return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
float shadow(vec3 o,vec3 d,float far){float s=1.,t=.04;for(int i=0;i<44;i++){float h=map(o+d*t).x;s=min(s,9.*h/t);t+=clamp(h,.03,.5);if(s<.01||t>far)break;}return clamp(s,0.,1.);}
float corner(vec3 p,vec3 n){float a=0.,w=1.;for(int i=1;i<6;i++){float h=.09*float(i);a+=w*(h-map(p+n*h).x);w*=.72;}return clamp(1.-1.15*a,0.,1.);}
bool isJelly(float m){return m==CAM||m==LAM||m==GLASS||m==PLUM||m==SUONG;}
vec3 getColor(float m,vec3 p){
  if(m==GROUND)return uGround*(.78+.42*noise(p.xz*1.7))*(.92+.16*noise(p.xz*9.));
  if(m==CAM)return vec3(.95,.2,.045);if(m==LAM)return vec3(.03,.38,.58);if(m==WHITE)return vec3(.95);if(m==DARK)return vec3(.012,.01,.02);
  if(m==STONE)return vec3(.24,.23,.27)*(.75+.5*noise(p.xy*2.+p.z));if(m==WOOD)return vec3(.2,.095,.045)*(.7+.6*noise(vec2(p.x*9.+p.z*1.2,p.y*.9+p.z*.4)));
  if(m==ROOF)return uRoof*(.82+.3*noise(p.xz*3.));if(m==WALL)return vec3(.78,.62,.42);if(m==WATER)return vec3(.05,.27,.36);
  if(m==GLASS)return vec3(.42,.55,.63);if(m==LEAF)return vec3(.05,.2,.11)*(.7+.7*noise(p.xz*3.));if(m==CLOAK)return vec3(.13,.085,.19);
  if(m==FOAM)return mix(vec3(.3,.62,.72),vec3(.86,.95,.97),smoothstep(.35,.75,noise(vec2(p.x*3.4,p.y*.45))));
  if(m==TOAD)return vec3(.24,.32,.07)*(.75+.5*noise(p.xy*5.));if(m==PAPER)return vec3(.82,.74,.56);if(m==SUONG)return vec3(.5,.34,.68);if(m==PLUM)return vec3(.42,.07,.22);if(m==BRASS)return vec3(.62,.36,.07);
  return vec3(1);
}
vec3 getSky(vec3 d){float g=smoothstep(-.08,.6,d.y);vec3 c=mix(uSkyLow,uSkyTop,g);return c+uSunColor*.3*pow(max(dot(d,normalize(uSun)),0.),24.);}
vec3 shade(vec3 p,vec3 d,float m,float t){
  if(m==LIGHT)return vec3(2.4,1.65,.7);if(m==ORB)return uOrb*(1.5+1.2*pow(max(dot(-d,getNormal(p)),0.),2.));
  vec3 n=getNormal(p),l=normalize(uSun),c=getColor(m,p);
  float s=shadow(p+n*.015,l,16.),o=corner(p,n),jelly=isJelly(m)?1.:0.;
  float light=max(dot(n,l),0.);light=mix(light,light*.6+.4,jelly);
  vec3 sum=c*(uSunColor*light*mix(s,.45+.55*s,jelly)*1.55+mix(uSkyLow,uSkyTop,.5+.5*n.y)*o*.85+uGround*max(-n.y,0.)*.25);
  if(uLamp.w>0.){vec3 q=uLamp.xyz-p;float r=length(q);q/=r;float ls=shadow(p+n*.02,q,r-.35);sum+=c*(uOrb*.5+vec3(.7,.5,.25))*uLamp.w*(max(dot(n,q),0.)*ls+.12)/(1.+r*r*.16);}
  float edge=pow(1.-max(dot(n,-d),0.),3.);vec3 h=normalize(l-d);
  float shine=isJelly(m)?1.1:m==WATER?1.2:m==WHITE||m==DARK?.8:m==BRASS?1.:.05;
  sum+=uSunColor*shine*pow(max(dot(n,h),0.),m==BRASS?30.:90.)*s*1.6;
  if(shine>.5)sum=mix(sum,getSky(reflect(d,n)),edge*(m==WATER?.75:.42)+(m==WATER?.12:0.));
  if(jelly>.5)sum+=c*edge*.5;
  return sum;
}
vec3 trace(vec3 o,vec3 d){
  float far=60.;vec2 h=march(o,d,far);if(h.y<.5)return getSky(d);
  vec3 c=shade(o+d*h.x,d,h.y,h.x);float t=h.x;
  if(isJelly(h.y)){seeThrough=true;vec3 p=o+d*(t+.02);vec2 b=march(p,d,far);vec3 back=b.y<.5?getSky(d):shade(p+d*b.x,d,b.y,b.x);seeThrough=false;
    float clear=b.y==ORB?.82:h.y==GLASS?.5:.24;c=mix(c,back*mix(vec3(1),getColor(h.y,p)*1.7,h.y==GLASS?.3:.6),clear);if(b.y==ORB)c+=uOrb*.35;}
  return mix(c,uSkyLow,1.-exp(-pow(t*uFog,2.)));
}
void main(){
  vec2 u=(gl_FragCoord.xy-.5*uSize)/uSize.y*2.;vec3 f=normalize(uTarget-uEye),r=normalize(cross(f,vec3(0,1,0))),v=cross(r,f);
  vec3 c=trace(uEye,normalize(f*uLens+r*u.x+v*u.y));
  c*=.8;c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,1.12);c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));
  c*=1.-.1*dot(u*vec2(.5,.8),u*vec2(.5,.8));color=vec4(c+(hash(gl_FragCoord.xy)-.5)/255.,1);
}
`;

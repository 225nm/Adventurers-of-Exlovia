#version 300 es
precision highp float; precision highp int;
out vec4 outColor;
uniform vec2 uRes; uniform vec4 uView; // center x,y, height, yaw
uniform float uPitch; uniform int uPass;
uniform vec3 J[24];
#define PI 3.14159265
float sat(float x){return clamp(x,0.,1.);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
float sph(vec3 p,float r){return length(p)-r;}
float ell(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k1<1e-4?-min(r.x,min(r.y,r.z)):k0*(k0-1.)/k1;}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cap(vec3 p,vec3 a,vec3 b,float ra,float rb){vec3 pa=p-a,ba=b-a;float h=sat(dot(pa,ba)/dot(ba,ba));return length(pa-ba*h)-mix(ra,rb,h);}
float cyl(vec3 p,float h,float r,float e){vec2 d=abs(vec2(length(p.xz),p.y))-vec2(r,h)+e;return min(max(d.x,d.y),0.)+length(max(d,0.))-e;}
float tor(vec3 p,float R,float r){return length(vec2(length(p.xz)-R,p.y))-r;}
vec3 loc(vec3 p,vec3 a,vec3 b,vec3 ref){vec3 y=normalize(b-a),x=normalize(cross(y,ref)),z=cross(x,y);p-=a;return vec3(dot(p,x),dot(p,y),dot(p,z));}
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.55+vn(p*2.1)*.3+vn(p*4.3)*.15;}
vec4 R; // distance, material, two surface coordinates
void U(float d,float m,vec2 uv){if(d<R.x)R=vec4(d,m,uv);}
void U(float d,float m){U(d,m,vec2(0));}
vec3 sat3(vec3 c){return clamp(c,0.,1.);}
struct Mat{vec3 c;float metal;float gloss;float glow;};
// world to torso, set at the start of every map()
mat3 TB;
void torso(){vec3 f=J[20],u=J[22],s=cross(u,f);TB=transpose(mat3(s,u,f));}
// turns a direction on the ground so that the way dir faces becomes +z
vec2 turnTo(vec2 v,vec3 dir){vec2 d=normalize(dir.xz);return vec2(v.x*d.y-v.y*d.x,v.x*d.x+v.y*d.y);}
// head space, looking along +z
vec3 face(vec3 p){vec3 e=p-J[3];e.xz=turnTo(e.xz,J[18]);e.yz=rot(-J[18].y)*e.yz;return e/1.12;}
// foot space: the sole on y 0, toes along +z, tipped by toe around the ball of the foot
vec3 foot3(vec3 p,vec3 an,vec3 f,float toe){vec3 q=p-vec3(an.x,an.y-.09,an.z);q.xz=turnTo(q.xz,f);q.yz-=vec2(.09,0);q.yz=rot(toe)*q.yz;q.yz+=vec2(.09,0);return q;}
// a head with a small nose and chin, e from face()
float headShape(vec3 e){
  float d=smin(ell(e-vec3(0,.020,-.008),vec3(.096,.118,.112)),ell(e-vec3(0,-.062,.026),vec3(.062,.066,.070)),.055);
  d=smin(d,cap(e,vec3(0,.004,.098),vec3(0,-.030,.116),.007,.013),.022);
  d=smin(d,ell(e-vec3(0,-.066,.088),vec3(.022,.012,.012)),.014);
  return smin(d,ell(e-vec3(0,-.104,.068),vec3(.022,.018,.020)),.026);
}
// painted features on that head: the skin color at e
vec3 facePaint(vec3 e,vec3 skin,vec3 iris,vec3 brow,vec3 lips){
  vec3 c=skin;float x=abs(e.x),y=e.y;
  if(e.z<.02)return c;
  c=mix(c,skin*vec3(1.06,.80,.76),.55*exp(-dot(vec2(x-.058,y+.036),vec2(x-.058,y+.036))*1400.));
  vec2 q=vec2(x-.043,y-.004);
  float open=length(q/vec2(.0235,.0155))-1.;
  if(open<0.){c=vec3(.95,.95,.97);
    float ir=length(q-vec2(-.002,0));
    if(ir<.0130)c=iris;if(ir<.0065)c=vec3(.05,.04,.08);
    if(length(q-vec2(-.006,.006))<.0040)c=vec3(1.3);
    if(q.y>.0085)c*=.55;}
  // lash line, thicker toward the outside
  float lash=abs(length((q-vec2(0,-.002))/vec2(.0255,.0185))-1.)*.02;
  if(q.y>.001&&lash<.0042+.10*max(q.x,0.))c=vec3(.13,.07,.09);
  if(abs(y-.040+abs(x-.040)*abs(x-.040)*6.)<.0052&&x>.018&&x<.070)c=brow;
  float ly=y+.066-e.x*e.x*4.;
  if(abs(ly)<.0085-x*.28&&x<.026)c=lips*(ly>0.?.82:1.);
  return c;
}
// a closed hand around a grip that runs along g
float fist(vec3 p,vec3 ha,vec3 el,vec3 g){
  float d=smin(ell(p-ha,vec3(.040,.040,.040)),cap(p,mix(el,ha,.86),ha,.027,.032),.02);
  vec3 o=normalize(cross(g,normalize(ha-el)));
  for(int i=0;i<4;i++){vec3 k=ha+g*(float(i)-1.5)*.019;d=smin(d,cap(p,k-o*.030+normalize(ha-el)*.016,k+o*.026+normalize(ha-el)*.026,.0125,.0115),.006);}
  return d;
}

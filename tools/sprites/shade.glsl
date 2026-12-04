Mat material(vec4 h,vec3 p,inout vec3 n);
vec3 nrm(vec3 p){vec2 e=vec2(1,-1)*.0007;return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
float shadow(vec3 p,vec3 l){float r=1.,t=.012+.016*hash(gl_FragCoord.xy);for(int i=0;i<50;i++){float d=map(p+l*t).x;r=min(r,.5+.5*d/(.035*t+.004));if(r<0.)break;t+=clamp(d*.8,.006,.08);if(t>1.6)break;}r=sat(r);return r*r*(3.-2.*r);}
float occ(vec3 p,vec3 n){float o=0.,s=1.;for(int i=0;i<6;i++){float h=.008+.032*float(i);o+=(h-map(p+n*h).x)*s;s*=.78;}return sat(1.-2.6*o);}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*uRes)/uRes.y*uView.z+uView.xy;
  mat2 ya=rot(uView.w),pi=rot(uPitch);
  #define TOW(v) (v.yz=pi*v.yz,v.xz=ya*v.xz)
  vec3 ro=vec3(uv,3.),rd=vec3(0,0,-1);
  ro.y-=.95;TOW(ro);ro.y+=.95;TOW(rd);
  float t=0.;vec4 h;bool hit=false;
  for(int i=0;i<260;i++){h=map(ro+rd*t);if(h.x<.0006){hit=true;break;}t+=h.x*.62;if(t>6.)break;}
  if(!hit){outColor=vec4(0);return;}
  vec3 p=ro+rd*t,n=nrm(p);
  if(uPass==1){float z=sat((t-1.)/4.)*255.;outColor=vec4(floor(z)/255.,fract(z),(h.y*8.)/255.,1.);return;}
  if(uPass==2){vec3 v=n;v.xz=transpose(ya)*v.xz;v.yz=transpose(pi)*v.yz;outColor=vec4(v*.5+.5,1.);return;}
  vec3 ng=n;Mat m=material(h,p,n);
  vec3 L=normalize(vec3(-.55,.8,.62));TOW(L);
  vec3 B=normalize(vec3(.85,.35,-.45));TOW(B);
  vec3 V=-rd;
  float ce=sat((map(p-ng*.014).x+.014)/.014*1.3-.35);
  float ao=occ(p,ng);float sh=shadow(p+ng*.004,L);
  float ndl=dot(n,L);
  float lit=smoothstep(-.08,.75,ndl)*sh;
  vec3 sun=vec3(1.18,1.08,.92),sky=vec3(.5,.6,.86),grd=vec3(.36,.34,.3);
  vec3 amb=mix(grd,sky,.5+.5*n.y)*(.35+.65*ao);
  vec3 c=m.c*(sun*lit*1.02+amb*.86);
  float fre=pow(1.-sat(dot(n,V)),3.);
  vec3 H=normalize(L+V);
  // polished metal mirrors a simple sky: bright above, a dark horizon, warm ground
  vec3 r=reflect(rd,n);
  float e=r.y;
  vec3 env=mix(vec3(.30,.30,.30),vec3(.13,.15,.22),smoothstep(-.7,-.05,e));
  env=mix(env,vec3(.72,.82,1.),smoothstep(-.02,.32,e));
  env=mix(env,vec3(1.12),smoothstep(.45,.95,e));
  env+=sun*pow(sat(dot(r,L)),18.)*1.1*sh;
  vec3 mc=m.c*(env*(.35+.65*ao)*.95+sun*lit*.38+amb*.22);
  c=mix(c,mc,m.metal);
  c+=sun*sh*pow(sat(dot(n,H)),mix(12.,140.,m.gloss))*m.gloss*mix(.35,.9,m.metal);
  c+=vec3(.75,.88,1.1)*pow(sat(dot(n,B)),2.)*fre*1.1*(.3+.7*ao);
  c*=mix(.52,1.,ao);
  c+=m.c*ce*(.12+.30*lit)*mix(.5,1.,m.metal);
  c=mix(c,m.c*1.6,m.glow);
  c=c/(1.+max(c-.78,0.)*.55);
  outColor=vec4(pow(sat3(c),vec3(1./1.15)),1.);
}

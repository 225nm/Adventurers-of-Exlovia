// The mage: a pointed hat, long fair hair, a robe with a mantle and a staff with a crystal
// materials: 1 skin 2 gold 3 robe 4 hat 5 leather 6 hair 7 mantle 8 wood 9 crystal 10 lining
float lock(vec3 p,vec3 a,vec3 b,vec3 c,vec3 d,float r0,float r1,float r2){
  return smin(smin(cap(p,a,b,r0,r1),cap(p,b,c,r1,r2),.02),cap(p,c,d,r2,.008),.02);
}
#define HATTILT .30
void sleeve(vec3 p,vec3 sh,vec3 el,vec3 ha,vec3 grip,float s){
  U(cap(p,sh,el,.058,.050),3.,vec2(1,0));
  vec3 w=loc(p,el,ha,vec3(0,0,1));float L=length(ha-el);
  float y=w.y/L;
  // the sleeve opens into a wide bell that hangs from the wrist
  vec3 hang=vec3(0,-1,0);hang-=normalize(ha-el)*dot(hang,normalize(ha-el));
  float down=dot(p-mix(el,ha,sat(y)),normalize(hang+1e-4));
  float bell=smoothstep(.15,.95,y);
  float rr=.048+.052*bell;
  vec3 ax=p-mix(el,ha,clamp(y,-.1,.92));
  vec3 off=ax-normalize(hang+1e-4)*.045*bell;
  float an=atan(dot(off,normalize(cross(hang+1e-4,ha-el))),dot(off,normalize(hang+1e-4)));
  float d=length(off-normalize(ha-el)*dot(off,normalize(ha-el)))-rr-.006*sin(an*6.)*bell;
  float body=max(d,max(-y*L-.03,(y-.90)*L));
  body=max(body,-max(d+.010,-(y-.55)*L));
  U(body*.7,3.,vec2((.90-y)*L,0));
  U(fist(p,ha,el,grip),1.,vec2(9));
}
vec4 map(vec3 p){
  R=vec4(9.,0,0,0);torso();
  vec3 pel=J[0],ch=J[1],nk=J[2];float ph=J[21].x;
  vec3 c=TB*(p-ch);
  // bodice and waist
  float b=smin(ell(c-vec3(0,.060,.0),vec3(.150,.125,.105)),ell(c-vec3(0,-.13,0),vec3(.108,.150,.088)),.10);
  b=smin(b,ell(vec3(abs(c.x),c.yz)-vec3(.058,.030,.062),vec3(.060,.056,.052)),.045);
  U(b*.85,3.,vec2(1,0));
  U(cap(p,ch+J[22]*.12,J[3]-vec3(0,.03,0),.044,.040),1.,vec2(9));
  // corset panel with lacing
  float pan=max(b-.007,max(abs(c.x)-.052-.10*(c.y+.05),max(c.y+.005,-c.y-.20)));
  U(max(pan,-c.z)*.8,5.,vec2(c.x,c.y));
  // belt
  vec3 bq=TB*(p-pel)-vec3(0,.095,0);bq.yz=rot(.0)*bq.yz;
  float by=bq.y+.10*bq.x;
  U(max(abs(length(bq.xz*vec2(1,1.14))-.126)-.012,abs(by)-.019)*.8,5.);
  U(ell(vec3(bq.x-.0,by,bq.z-.122),vec3(.028,.028,.014)),2.);
  // a pouch and a small book at the hip
  vec3 pc=p-pel-vec3(-.150,.005,.035);U(box(pc,vec3(.020,.052,.042),.010),5.);U(box(pc-vec3(-.016,.0,0),vec3(.008,.018,.012),.004),2.);
  // the robe's skirt: gathered at the waist, full at the ground, following the feet
  vec3 s=p-pel-vec3(0,.10,0);
  float bot=pel.y+.10-.035;
  float h=sat(-s.y/bot);
  vec2 feet=(J[12].xz+J[15].xz)*.5-pel.xz;
  vec2 lean=feet*h+vec2(0,-.10*h*h*(1.+J[21].y*6.))+vec2(sin(ph-h*2.)*.012,cos(ph-h*2.)*.010)*h;
  vec2 q=s.xz-lean;float a=atan(q.x,q.y);
  float stride=length(J[12].xz-J[15].xz);
  float r0=.114+.060*smoothstep(0.,.22,h)+.135*h+.05*stride*h;
  float fold=(sin(a*8.+.8+ph*0.+sin(ph)*.35)*.6+sin(a*13.-1.3+h*2.)*.4)*.028*smoothstep(.05,.8,h);
  float sk=length(q*vec2(1.,1.08))-r0-fold;
  float hem=s.y+bot+.012*sin(a*8.+.8);
  float cl=max(sk,max(s.y,-hem));
  cl=max(cl,-max(sk+.012,hem-.25));
  // open at the front over a lighter underskirt
  float open=abs(a-.15)*length(q)-.075*smoothstep(.12,1.,h)-.004;
  U(max(cl,-max(open,sk*0.-1.))*.55,3.,vec2(min(hem,open*1.0),a));
  float under=max(sk+.020,max(s.y+.05,-hem-.0+.02));
  U(max(under,max(open-.03,-q.y))*.55,10.,vec2(hem-.02,a));
  // boots peeking out
  for(int i=0;i<2;i++){vec3 an=i==0?J[12]:J[15];
    vec3 ft=foot3(p,an,normalize(vec3(i==0?-.2:.2,0,1)),i==0?J[23].x:J[23].y);
    float bt=smin(ell(ft-vec3(0,.038,.055),vec3(.040,.036,.095)),cap(ft,vec3(0,.05,0),vec3(0,.30,0),.040,.050),.03);
    U(smax(bt,-ft.y,.008),5.);}
  // mantle over the shoulders
  vec3 m=c-vec3(0,.185,-.005);
  float my=sat(-m.y/.23);
  float mr=.060+.232*pow(my,.60);
  float ma=atan(m.x,m.z);
  float md=length(m.xz*vec2(1.,1.42-.12*my))-mr-.009*sin(ma*9.)*my;
  float mh=m.y+.205-.045*cos(ma*1.)+.02*cos(ma*2.);
  float mt=max(abs(md)-.011,max(m.y-.005,-mh));
  U(mt*.6,7.,vec2(mh,ma));
  U(tor((m-vec3(0,.004,0))*vec3(1,1,1.2),.062,.012),2.);
  U(ell(c-vec3(0,.115,.150),vec3(.022,.028,.014)),9.,vec2(1));U(ell(c-vec3(0,.115,.144),vec3(.030,.036,.013)),2.);
  // a high collar, open at the front
  vec3 kq=c-vec3(0,.215,.002);float ka=atan(kq.x,kq.z);
  float kr=length(kq.xz*vec2(1.,1.08))-(.074+max(kq.y+.03,0.)*.42);
  float kt=.052-.050*exp(-ka*ka*2.6);
  U(max(abs(kr)-.009,max(-kq.y-.035,kq.y-kt))*.7,7.,vec2(kt-kq.y+.012,ka));
  // head
  vec3 e=face(p);
  U(headShape(e)*.9,1.,e.xy);
  vec3 t=e-vec3(0,.070,-.010);t.yz=rot(HATTILT)*t.yz;
  float ra=length(t.xz);float ta=atan(t.x,t.z);
  float wave=.020*sin(ta*2.+.6)+.012*sin(ta*3.-1.)-.10*ra*ra*1.2;
  // hair: a cap around the head, locks by the face, and a long mane down the back
  float strand=sin(atan(e.x,e.z+.01-max(-e.y,0.)*.3)*22.+sin(e.y*14.)*.9)*.0018;
  float hc=ell(e-vec3(0,.018,-.020),vec3(.116,.140,.124));
  hc=smax(hc,e.z-.062+.45*max(e.y-.02,0.)-max(abs(e.x)-.070,0.)*1.2,.02);
  float sl=9.;
  vec3 ex=vec3(abs(e.x),e.yz);
  float sd=sin(ph-1.)*.006*sign(e.x);
  sl=tress(ex,vec3(.094,.050,.036),vec3(.126,-.10,.050),vec3(.102+sd,-.28,.095),.029);
  sl=smin(sl,tress(ex,vec3(.080,.050,.066),vec3(.098,-.06,.098),vec3(.070+sd,-.20,.100),.027),.012);
  sl=smin(sl,tress(ex,vec3(.056,.050,.092),vec3(.074,-.01,.118),vec3(.066,-.095,.092),.019),.010);
  float bk=9.;
  for(int i=0;i<5;i++){float f=float(i)-2.;
    float sw=sin(ph-.8*abs(f))*.016;
    bk=smin(bk,lock(e,vec3(f*.030,.03,-.090),vec3(f*.052,-.16,-.175+.008*f*f),vec3(f*.062+sw,-.36,-.265+.010*f*f-J[21].y*.5),vec3(f*.050+sw*2.,-.62+.035*abs(f),-.300-J[21].y),.052,.058,.048),.022);}
  float hair=smin(smin(hc,sl,.018),bk,.03)+strand;
  // nothing sticks up through the hat
  hair=smax(hair,t.y-wave*smoothstep(.08,.26,ra)*1.3+.004,.006);
  U(hair*.7,6.,vec2(e.x,e.y));
  // hat: a wide soft brim and a tall crown that flops back
  float brim=max(abs(t.y-wave*smoothstep(.08,.26,ra)*1.3)-.0085,ra-.235);
  U(smax(brim,ra-.235,.006)*.62,4.,vec2(.235-ra,t.y-wave));
  float cr=9.;vec3 A=vec3(0,0,0),prev=A;float pr=.120;
  for(int i=1;i<=6;i++){float f=float(i)/6.;
    vec3 n1=vec3(.03*sin(f*3.),.34*f-.10*f*f*f,-.045*f-.20*f*f*f);
    float r1=mix(.120,.012,pow(f,.82))+.006*sin(f*19.);
    cr=smin(cr,cap(t,prev,n1,pr,r1),.012);prev=n1;pr=r1;}
  cr=max(cr,-t.y-.005);
  U(cr*.8,4.,vec2(9,t.y));
  U(max(cr-.008,abs(t.y-.032)-.019)*.8,2.);
  U(sph((t-vec3(.085,.034,.094))/vec3(1),.021),9.,vec2(1));
  U(sph(t-prev,.020),2.);
  // arms, staff in the right hand
  vec3 g=J[16];
  sleeve(p,J[4],J[5],J[6],g,-1.);sleeve(p,J[7],J[8],J[9],normalize(vec3(.3,1,.2)),1.);
  vec3 w=loc(p,J[6],J[6]+g,J[19]);
  float tw=.0035*sin(w.y*30.+atan(w.x,w.z)*2.);
  float st=max(length(w.xz+vec2(.006*sin(w.y*9.),.004*cos(w.y*7.)))-.0155-tw,abs(w.y+.18)-.85);
  U(st*.8,8.,vec2(w.y,0));
  vec3 k=w-vec3(0,.79,0);
  U(tor(w-vec3(0,.655,0),.017,.011),2.);U(tor(w-vec3(0,-1.01,0),.014,.011),2.);
  // two gold horns hold the crystal
  float ring=length(vec2(length(k.xy)-.098,k.z))-.0125*(1.1-.8*smoothstep(-.02,.10,k.y));
  ring=max(ring,-(.03-abs(k.x)+max(.0-k.y,0.)*9.)*step(0.,k.y)-.0);
  U(max(ring,k.y-.085)*.8,2.);
  vec3 cq=abs(k);float cry=max(dot(cq,normalize(vec3(1.,.48,0.))),max(dot(cq,normalize(vec3(0.,.48,1.))),dot(cq,normalize(vec3(.72,.46,.72)))))-.036;
  U(cry*.9,9.,vec2(2,0));
  return R;
}
Mat material(vec4 h,vec3 p,inout vec3 n){
  float m=h.y;Mat o=Mat(vec3(.5),0.,.1,0.);
  float g1=fbm(p.xy*9.+p.z*7.),g2=fbm(p.yz*23.+p.x*17.);
  if(m<1.5){o=Mat(vec3(1.,.79,.66),0.,.03,.34);
    if(h.z<5.){vec3 e=face(p);vec3 sk=vec3(1.,.79,.66);
      float x=abs(e.x);
      sk=mix(sk,vec3(.98,.58,.50),.45*exp(-dot(vec2(x-.056,e.y+.040),vec2(x-.056,e.y+.040))*1500.));
      // a small calm mouth, the hat hides the rest
      if(e.z>.03&&x<.017&&abs(e.y+.073-x*x*9.)<.0034)sk=vec3(.62,.28,.26);
      sk*=mix(vec3(.50,.36,.42),vec3(1),smoothstep(-.012,-.058,e.y+e.z*.10-.010));
      o.c=sk;}}
  else if(m<2.5)o=Mat(vec3(1.,.70,.26)*(.78+.36*g2),1.,.6,0.);
  else if(m<3.5){o=Mat(vec3(.14,.24,.60)*(.80+.36*g1),0.,.05,0.);
    if(h.z<.046&&h.z>.012)o=Mat(vec3(.95,.72,.32),.4,.3,0.);}
  else if(m<4.5){o=Mat(vec3(.40,.17,.58)*(.80+.36*g1),0.,.05,0.);
    if(h.z<.020)o=Mat(vec3(.95,.72,.32),.4,.3,0.);}
  else if(m<5.5){o=Mat(vec3(.40,.22,.13)*(.8+.4*g1),0.,.2,0.);
    if(abs(h.z)<.03&&h.w<-.01&&h.w>-.19){float z1=abs(abs(fract(h.w*18.)-.5)*.10-.025-abs(h.z)*.9+.0);if(z1<.006)o=Mat(vec3(.95,.72,.32),.4,.3,0.);}}
  else if(m<6.5){o=Mat(vec3(1.06,.80,.38)*(.88+.2*g1),0.,.16,.20);o.c*=.90+.12*sin(h.z*95.+sin(h.w*14.)*1.5);o.c=mix(o.c,o.c*vec3(.90,.74,.60),smoothstep(-.2,-.6,h.w));}
  else if(m<7.5){o=Mat(vec3(.42,.18,.60)*(.80+.36*g1),0.,.05,0.);
    if(h.z<.036&&h.z>.010)o=Mat(vec3(.95,.72,.32),.4,.3,0.);}
  else if(m<8.5)o=Mat(vec3(.46,.28,.16)*(.65+.6*fbm(vec2(h.z*7.,p.x*60.))),0.,.1,0.);
  else if(m<9.5)o=Mat(vec3(.35,.78,1.05),.35,1.,h.z>1.5?.55+.4*J[23].z:.25);
  else {o=Mat(vec3(.80,.80,.92)*(.85+.2*g1),0.,.04,0.);if(h.z<.030&&h.z>.010)o.c=vec3(.45,.50,.80);}
  return o;
}

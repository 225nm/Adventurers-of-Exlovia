// The ranger: a green hood and cloak, leather armor, a longbow and a quiver
// materials: 1 skin 2 brass 3 cloak 4 tunic 5 leather 6 hair 7 trousers 8 wood 9 steel 10 feathers 11 string 12 dark leather
void leg(vec3 p,vec3 hip,vec3 kn,vec3 an,float s,float toe){
  vec3 f=normalize(vec3(s*.25,0,1));
  U(smin(cap(p,hip,kn,.088,.058),ell(p-hip-vec3(-s*.02,.01,-.01),vec3(.078)),.03),7.);
  vec3 g=loc(p,kn,an,f);float L=length(an-kn),y=g.y/L;
  float rr=.054+.016*exp(-pow((y-.36)/.24,2.));
  U(cap(p,kn,an,.054,.040),7.);
  // tall boots, folded over below the knee, with two straps
  float bt=max(length(g.xz)-rr-.006,max(L*.16-g.y,g.y-L));
  U(bt*.8,12.,vec2(y,0));
  float cf=max(abs(length(g.xz)-rr-.016-.05*(.24-y))-.010,abs(g.y-L*.22)-.040);
  U(cf*.75,5.);
  U(tor((g-vec3(0,L*.55,0)),.074,.0075),5.);U(tor((g-vec3(0,L*.78,0)),.060,.0075),5.);
  vec3 ft=foot3(p,an,f,toe);
  float foot=smin(ell(ft-vec3(0,.042,.052),vec3(.046,.042,.118)),sph(ft-vec3(0,.060,-.012),.050),.04);
  U(smax(foot,-ft.y,.010),12.,vec2(2));
}
void arm(vec3 p,vec3 sh,vec3 el,vec3 ha,vec3 grip,float s){
  float cr=.003*sin(dot(p,normalize(el-sh))*120.);
  U((cap(p,sh,el,.062,.048)+cr)*.9,4.);
  U(cap(p,el,ha,.048,.036),4.);
  vec3 w=loc(p,el,ha,vec3(0,0,1));float L=length(ha-el),y=w.y/L;
  U(max(length(w.xz)-mix(.056,.044,y),abs(w.y-L*.54)-L*.30)*.8,5.,vec2(y,8));
  U(tor(w-vec3(0,L*.26,0),.050,.006),2.);U(tor(w-vec3(0,L*.82,0),.043,.006),2.);
  // leather cap on the shoulder
  vec3 q=TB*(p-sh);q.xy=rot(s*.5)*q.xy;
  float d=ell(q-vec3(0,0,0),vec3(.092,.082,.094));d=max(d,-(q.y+.020));
  U(d*.85,5.,vec2(q.y,7));
  U(fist(p,ha,el,grip),12.);
}
vec4 map(vec3 p){
  R=vec4(9.,0,0,0);torso();
  vec3 pel=J[0],ch=J[1];float ph=J[21].x;
  leg(p,J[10],J[11],J[12],-1.,J[23].x);leg(p,J[13],J[14],J[15],1.,J[23].y);
  vec3 c=TB*(p-ch);
  // leather jerkin over the tunic
  float b=smin(ell(c-vec3(0,.055,.005),vec3(.178,.145,.122)),ell(c-vec3(0,-.13,0),vec3(.130,.160,.102)),.10);
  U(b*.85,5.,vec2(c.x,c.y));
  float seam=abs(c.x)-.006;U(max(b-.003,max(seam,-c.z))*.8,12.);
  // chest strap for the quiver
  float sd=abs(c.y*.78+c.x*.62-.035)-.021;U(max(abs(b-.005)-.007,sd)*.7,12.);
  U(ell(c-vec3(.020,.030,.140),vec3(.026,.026,.012)),2.);
  // belt, pouches and a knife
  vec3 bq=TB*(p-pel)-vec3(0,.085,0);
  U(max(abs(length(bq.xz*vec2(1,1.16))-.146)-.013,abs(bq.y)-.021)*.8,12.);
  U(box(bq-vec3(0,0,.128),vec3(.028,.026,.010),.006),2.);
  U(box(bq-vec3(-.130,-.040,.050),vec3(.026,.042,.036),.012),5.);U(sph(bq-vec3(-.158,-.035,.050),.009),2.);
  U(cap(bq,vec3(-.100,-.02,.105),vec3(-.120,-.02,.130),.012,.012),2.);
  // tunic skirt, split at the sides
  vec3 s=p-pel-vec3(0,.07,0);float a=atan(s.x,s.z),h=sat(-s.y/.30);
  vec2 lean=(J[11].xz+J[14].xz-2.*pel.xz)*.26*h;
  float sr=length((s.xz-lean)*vec2(1,1.06))-(.152+.095*h+.012*sin(a*9.+sin(ph)*.6)*h);
  float hem=s.y+.27+.02*cos(a*2.);
  float sk=max(abs(sr)-.007,max(s.y,-hem));
  U(sk*.6,4.,vec2(hem,a));
  U(cap(p,ch+J[22]*.11,J[3]-vec3(0,.03,0),.056,.052),1.,vec2(9));
  // head in a hood
  vec3 e=face(p);
  U(headShape(e)*.9,1.,e.xy);
  float hr=ell(e-vec3(0,.030,-.010),vec3(.108,.128,.122));
  hr=smax(hr,e.z-.066-.030*sin(e.x*60.)+.9*max(.072-e.y,0.),.008);
  U(hr*.8,6.,vec2(e.x,e.y));
  // a scarf over the nose and mouth
  float sc=headShape(e*vec3(1,1,1))-.010-.003*sin(e.y*95.+e.x*e.x*420.);
  sc=max(sc,e.y+.004-.10*abs(e.x));
  U(max(sc,-e.z-.02)*.75,4.,vec2(9,0));
  // hair swept across the forehead
  U(min(tress(e,vec3(-.055,.110,.070),vec3(.000,.085,.125),vec3(.070,.030,.092),.026),tress(e,vec3(-.030,.112,.070),vec3(-.070,.080,.105),vec3(-.086,.020,.070),.022)),6.,vec2(e.x,e.y));
  float hood=ell(e-vec3(0,.022,-.020),vec3(.146,.170,.158));
  hood=smin(hood,cap(e,vec3(0,.09,-.11),vec3(0,.02,-.245),.070,.018),.09);
  hood=smin(hood,ell(e-vec3(0,-.13,-.020),vec3(.125,.070,.120)),.05);
  float fr=e.z-.074-.42*(e.y-.06)+.30*max(-e.y-.05,0.);
  float shell=max(hood,-(hood+.016));
  float hole=length(vec3(e.x/.104,(e.y-.006)/.138,0.))-1.;
  shell=smax(shell,-max(hole*.11,-e.z+.00),.010);
  shell=max(shell,fr-.040);
  U(shell*.7,3.,vec2(9,e.y));
  // cowl round the neck, and the cloak down the back
  vec3 m=c-vec3(0,.200,-.005);float my=sat(-m.y/.20),ma=atan(m.x,m.z);
  float md=length(m.xz*vec2(1.,1.36))-(.084+.190*pow(my,.62))-.010*sin(ma*7.+1.)*my;
  float mh=m.y+.150+.050*cos(ma)-.03*cos(ma*2.);
  U(max(abs(md)-.012,max(m.y-.02,-mh))*.6,3.,vec2(mh,ma));
  U(ell(c-vec3(-.02,.118,.150),vec3(.026,.032,.013)),2.);
  vec3 k=p-ch;k.xz=turnTo(k.xz,J[20]);k-=vec3(0,.130,-.105);
  float ky=sat(-k.y/.82),wd=.200+.14*pow(ky,.8),fx=k.x/wd;
  float back=-.04-(.17+J[21].y)*pow(ky,1.3)-.022*sin(ky*6.+1.-ph)*ky;
  float fo=(sin(fx*8.+ky*1.5-ph)*.026+sin(fx*15.-ky*2.)*.010)*smoothstep(.02,.5,ky);
  float zz=k.z-back-fo-.10*fx*fx*(1.-.5*ky);
  float hm=.82+.030*sin(fx*11.)+.02*sin(fx*27.);
  U(smax(abs(zz)*.72-.009,max(abs(k.x)-wd,max(k.y,-k.y-hm)),.012)*.62,3.,vec2(min(hm+k.y,wd-abs(k.x)),0));
  // quiver across the back
  vec3 qa=ch+transpose(TB)*vec3(.10,-.20,-.215),qb=ch+transpose(TB)*vec3(-.185,.235,-.175);
  vec3 q=loc(p,qa,qb,vec3(0,0,1));float QL=length(qb-qa);
  U(max(length(q.xz)-.052-.016*q.y/QL,abs(q.y-QL*.5)-QL*.5)*.85,5.,vec2(q.y,9));
  U(tor(q-vec3(0,QL,0),.066,.010),2.);U(tor(q-vec3(0,QL*.45,0),.062,.007),12.);
  for(int i=0;i<5;i++){float f=float(i);vec3 o=vec3(.034*sin(f*2.4),0,.034*cos(f*2.4));
    float ln=QL+.105+.025*sin(f*5.);
    U(cap(q,o,o+vec3(0,ln,0),.0055,.0055),8.);
    vec3 v=q-o*1.15-vec3(0,ln-.035,0);v.xz=rot(f*1.3)*v.xz;
    U(min(box(v,vec3(.021,.037,.0035),.002),box(v,vec3(.0035,.037,.021),.002)),10.,vec2(f,0));}
  // the bow in the left hand
  vec3 B=J[9],up=J[16],fw=normalize(J[17]-up*dot(J[17],up)),sx=cross(up,fw);
  arm(p,J[4],J[5],J[6],normalize(vec3(.2,1,.3)),-1.);arm(p,J[7],J[8],J[9],up,1.);
  vec3 w=p-B;w=vec3(dot(w,sx),dot(w,up),dot(w,fw));
  float dr=J[21].z;float ay=abs(w.y);
  float Lb=.64-.06*dr;
  float cv=.030-(.62+.34*dr)*ay*ay+1.6*pow(max(ay-.46,0.),2.);
  float th=mix(.021,.0095,sat(ay/Lb));
  float bow=max(length(vec2(w.x,(w.z-cv)*.80))-th,ay-Lb);
  U(bow*.6,8.,vec2(w.y,0));
  U(max(length(vec2(w.x,w.z-cv))-.025,ay-.060)*.75,12.);
  for(int i=0;i<2;i++){float y1=i==0?.15:.46;U(max(length(vec2(w.x,w.z-cv))-th-.005,abs(ay-y1)-.011)*.6,2.);}
  float tz=.030-(.62+.34*dr)*Lb*Lb+1.6*pow(Lb-.46,2.);
  vec3 nock=vec3(0,0,tz);
  if(dr>.05){vec3 o=J[6]-B;nock=mix(nock,vec3(dot(o,sx),dot(o,up),dot(o,fw))+vec3(0,0,.03),dr);}
  vec3 ws=vec3(w.x,w.y,w.z);
  U(min(cap(ws,vec3(0,Lb,tz),nock,.0042,.0042),cap(ws,vec3(0,-Lb,tz),nock,.0042,.0042)),11.);
  if(dr>.05){vec3 tip=vec3(0,.012,.13);vec3 sh0=nock;
    U(cap(w,sh0,tip,.0075,.0075),8.);
    vec3 d=normalize(tip-sh0);vec3 z=loc(w,tip,tip+d,vec3(1,0,0.01));
    U(max(abs(z.x)*1.+abs(z.z)*1.-.024*sat((.075-z.y)/.075),max(-z.y,z.y-.075))*.6,9.);
    vec3 v=loc(w,sh0+d*.055,sh0+d,vec3(1,0,.01));U(min(box(v,vec3(.021,.036,.0035),.002),box(v,vec3(.0035,.036,.021),.002)),10.);}
  return R;
}
Mat material(vec4 h,vec3 p,inout vec3 n){
  float m=h.y;Mat o=Mat(vec3(.5),0.,.1,0.);
  float g1=fbm(p.xy*9.+p.z*7.),g2=fbm(p.yz*23.+p.x*17.);
  if(m<1.5){o=Mat(vec3(.84,.60,.46),0.,.03,.12);
    if(h.z<5.){vec3 e=face(p);vec3 sk=vec3(.84,.60,.46);
      // narrowed eyes: a dark line with a little color under it
      vec2 q=vec2(abs(e.x)-.042,e.y-.014);
      float ln=q.y+q.x*q.x*14.-q.x*.10;
      if(e.z>.02&&abs(q.x)<.021){if(abs(ln)<.0052)sk=vec3(.10,.06,.06);else if(ln<0.&&ln>-.0125&&abs(q.x+.002)<.0085)sk=vec3(.16,.30,.14);}
      o.c=sk;}}
  else if(m<2.5)o=Mat(vec3(.95,.68,.30)*(.78+.36*g2),1.,.55,0.);
  else if(m<3.5){o=Mat(vec3(.17,.43,.20)*(.78+.40*g1),0.,.04,0.);
    if(h.z<.030&&h.z>.012)o.c=vec3(.62,.66,.30);}
  else if(m<4.5){o=Mat(vec3(.58,.53,.36)*(.80+.34*g1),0.,.04,0.);if(h.z<.030&&h.z>.012)o.c=vec3(.34,.40,.18);}
  else if(m<5.5){o=Mat(vec3(.50,.29,.15)*(.72+.5*g1),0.,.22,0.);if(g2>.72)o.c*=1.18;}
  else if(m<6.5){o=Mat(vec3(.42,.22,.12)*(.85+.3*g1),0.,.2,.1);o.c*=.88+.2*sin(h.z*110.);}
  else if(m<7.5)o=Mat(vec3(.34,.32,.30)*(.80+.36*g1),0.,.04,0.);
  else if(m<8.5)o=Mat(vec3(.62,.38,.19)*(.7+.5*fbm(vec2(h.z*8.,p.x*50.))),0.,.25,0.);
  else if(m<9.5)o=Mat(vec3(.85,.90,1.),1.,.9,0.);
  else if(m<10.5)o=Mat(mod(h.z,2.)<.5?vec3(.88,.20,.16):vec3(.95,.93,.86),0.,.05,.1);
  else if(m<11.5)o=Mat(vec3(.95,.93,.85),0.,.1,.4);
  else o=Mat(vec3(.31,.18,.11)*(.75+.45*g1),0.,.25,0.);
  return o;
}

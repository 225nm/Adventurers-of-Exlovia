// materials: 1 steel 2 gold 3 blue cloth 4 red cape 5 leather 6 dark (gaps) 7 blade 8 shield face 9 mail 10 plume
float heater(vec2 q){ // shield outline, about 1 tall
  q.x=abs(q.x);
  float top=q.y-.40-.05*q.x;
  float side=length(q-vec2(-.46,.16))-.80; 
  float s=q.y>.16?q.x-.34:side;
  return smax(top,s,.04);
}
void leg(vec3 p,vec3 hip,vec3 kn,vec3 an,float s,float toe){
  vec3 f=normalize(vec3(s*.25,0,1));
  vec3 q=loc(p,hip,kn,f);float L=length(kn-hip);
  if(length(p-kn)>.75)return;
  // thigh: plate over the front, leather behind
  U(cap(p,hip,kn,.098,.066),5.);
  float th=cap(p,mix(hip,kn,.28),mix(hip,kn,.82),.104,.084);
  U(th,1.,vec2(q.y/L,0));
  // knee cop with a fan plate
  vec3 k=loc(p,kn,kn+(an-kn),f);
  vec3 kf=p-kn-normalize(f+vec3(0,.1,0))*.022;
  U(ell(kf,vec3(.078,.088,.080)),1.,vec2(0));
  vec3 kr=loc(p,kn,kn+f,vec3(0,1,0));
  vec3 kw=p-kn-normalize(cross(vec3(0,1,0),f))*s*.066;U(ell(loc(kw,vec3(0),vec3(0,1,0),f),vec3(.030,.058,.046)),2.);
  // greave, swelling at the calf
  float LL=length(an-kn);
  vec3 g=loc(p,kn,an,f);
  float y=g.y/LL;
  float rr=.060+.022*exp(-pow((y-.36)/.25,2.));
  float shin=dot(normalize(g.xz+1e-4),normalize(vec2(dot(f,normalize(cross(normalize(an-kn),f))),dot(f,cross(normalize(cross(normalize(an-kn),f)),normalize(an-kn))))));rr+=.012*smoothstep(.90,1.,shin);
  float gv=max(length(g.xz)-rr,abs(g.y-LL*.5)-LL*.44);
  U(gv*.8,1.,vec2(y,1));
  U(tor(g-vec3(0,LL*.12,0),.074,.009),2.);
  U(tor(g-vec3(0,LL*.93,0),.062,.011),2.);
  // sabaton: overlapping lames along the foot
  vec3 ft=foot3(p,an,f,toe);
  vec3 fb=ft-vec3(0,.045,.055);
  float foot=smin(ell(fb,vec3(.052,.046,.130)),sph(ft-vec3(0,.062,-.015),.052),.05);
  foot=smax(foot,-ft.y,.01);
  float lam=sat((fract((ft.z+.02)*22.)-.75)*4.)*step(0.,ft.z);
  U(foot+lam*.004,1.,vec2(ft.z,2));
}
void arm(vec3 p,vec3 sh,vec3 el,vec3 ha,float s){
  vec3 ref=vec3(0,0,1);
  U(cap(p,sh,el,.066,.054),9.);
  U(cap(p,mix(sh,el,.42),mix(sh,el,.86),.068,.060),1.);
  vec3 e=loc(p,sh,el,ref);
  U(ell(p-el,vec3(.068)),1.);
  vec3 out1=normalize(el-(sh+ha)*.5+vec3(s*.02,0,0));
  vec3 c=loc(p,el+out1*.03,el+out1,vec3(0,1,.01));
  U(ell(c,vec3(.074,.030,.074)),1.);U(tor(c,.070,.009),2.);
  vec3 w=loc(p,el,ha,ref);float L=length(ha-el);
  // forearm flares into the gauntlet's cuff
  float y=w.y/L;
  float r=mix(.050,.048,y)+.030*smoothstep(.95,.45,y)*smoothstep(.25,.45,y);
  U(max(length(w.xz)-r,abs(w.y-L*.52)-L*.40)*.8,1.);
  U(tor(w-vec3(0,L*.44,0),.076,.009),2.);
  // gauntlet: a fist with four knuckles
  vec3 hp=p-ha;
  U(smin(ell(hp,vec3(.056,.050,.058)),cap(p,mix(el,ha,.85),ha,.044,.046),.02),1.);
}
void pauldron(vec3 p,vec3 sh,float s){
  vec3 q=TB*(p-sh)-vec3(s*.015,.005,0);
  q.xy=rot(s*.50)*q.xy; // tip the caps outward
  for(int i=0;i<3;i++){
    float f=float(i);
    vec3 c=q-vec3(s*.028*f,-.044*f,0);
    vec3 r=vec3(.128-.011*f,.112-.008*f,.130-.010*f);
    float d=ell(c,r);
    d=smax(d,-(c.y+.018),.008);
    d=max(d,-ell(c+vec3(0,.02,0),r-.012));
    U(d*.85,1.,vec2(c.y,3));
    vec3 tc=c+vec3(0,.018,0);
    float rim=length(vec2(length(tc.xz/vec2(r.x,r.z))-.985,0.)*.12);
    U(length(vec2(rim,tc.y))-.0085,i==0?2.:2.);
  }
}
vec4 map(vec3 p){
  R=vec4(9.,0,0,0);torso();
  vec3 pel=J[0],ch=J[1],nk=J[2],hd=J[3];
  // legs
  leg(p,J[10],J[11],J[12],-1.,J[23].x);leg(p,J[13],J[14],J[15],1.,J[23].y);
  // torso: breastplate with a keel, narrow waist
  vec3 c=TB*(p-ch);
  float keel=.020*exp(-abs(c.x)*26.)*smoothstep(-.2,.02,c.y)*step(0.,c.z);
  float br=smin(ell(c-vec3(0,.055,.012),vec3(.208,.165,.150)),ell(c-vec3(0,-.10,.0),vec3(.150,.150,.118)),.09)-keel;
  float fl=.0045*sin(atan(c.x,c.y+.34)*34.)*smoothstep(.10,.02,c.y)*smoothstep(-.13,-.06,c.y)*step(0.,c.z);
  U((br+fl)*.8,1.,vec2(c.x,c.y));
  float pl2=max(br-.012,(c.y+.075+.10*exp(-abs(c.x)*9.)*-1.)*1.);U(pl2*.8,1.,vec2(c.x,4));
  U(max(br-.017,abs(c.y+.075-.10*exp(-abs(c.x)*9.))-.006)*.7,2.);
  // gold edge over the chest, following the armour
  float edge=abs(c.y-(.110+1.2*c.x*c.x))-.0075;
  U(max(br-.006,edge)*.8,2.);
  // fauld: three hoops over the hips
  for(int i=0;i<3;i++){float f=float(i);
    vec3 q=p-pel-vec3(0,.115-.047*f,0);q.z*=1.18;
    float rr=.150+.013*f-q.y*.22;
    U(max(abs(length(q.xz)-rr)-.010,abs(q.y)-.029)*.8,1.,vec2(q.y,5));}
  vec3 bq=p-pel-vec3(0,.150,0);bq.z*=1.2;
  U(max(abs(length(bq.xz)-.140)-.016,abs(bq.y)-.020)*.8,5.);
  U(box(p-pel-vec3(0,.150,.130),vec3(.034,.028,.012),.006),2.);
  // blue surcoat under the hoops, in folds, split over each leg
  vec3 s=p-pel;float a=atan(s.x,s.z);float ph0=J[21].x;
  float h=sat((.02-s.y)/.36);
  float fold=sin(a*9.+1.+sin(ph0)*.6)*.5+sin(a*5.-.6)*.5;
  vec2 lean=mix(vec2(0),(J[11].xz+J[14].xz)*.28,h);
  float sr=length((s.xz-lean)/vec2(1.,.92))-(.150+.105*h+fold*.017*h);
  float hem=-.335+.02*sin(a*2.)-.03*cos(a);
  float cloth=max(abs(sr)-.007,max(s.y-.03,hem-s.y));
  float split=min(abs(abs(a)-.62),9.)*length(s.xz)-.055*h;
  cloth=max(cloth,-split);
  U(cloth*.6,3.,vec2(s.y-hem,a));
  // neck and gorget
  U(cap(p,ch+vec3(0,.1,0),hd,.075,.07),9.);
  vec3 gq=TB*(p-nk);
  U(max(abs(length(gq.xz*vec2(1.,1.05))-(.098-gq.y*.35))-.010,abs(gq.y)-.042)*.8,1.);
  U(tor(gq-vec3(0,.042,0),.084,.009),2.);
  // helmet
  vec3 e=face(p);
  float skull=ell(e-vec3(0,.030,-.014),vec3(.104,.142,.132));
  float tail=ell(e-vec3(0,-.070,-.040),vec3(.092,.095,.105));
  float helm=smin(skull,tail,.07);
  helm=smax(helm,-(e.y+.135),.012);
  U(helm*.85,1.,vec2(e.x,6));
  // visor: drawn to a ridge in front, with a sight slit and breaths below it
  vec3 v=e-vec3(0,-.025,.030);
  float prow=.165-.95*abs(e.x)-.55*max(e.y+.02,0.)-.30*max(-e.y-.05,0.);
  float beak=smax(ell(v,vec3(.112,.112,.165)),(v.z-prow)*.62,.030);
  beak=smax(beak,-(e.y+.140+e.z*.12),.010);
  beak=smax(beak,e.y-.068+abs(e.x)*.15,.008);
  beak=smax(beak,-(e.z-.005+e.y*.25),.006);
  float slit=max(abs(e.y-.030+abs(e.x)*.10)-.0095,max(-e.z+.03,abs(e.x)-.088));
  slit=max(slit,-(abs(e.x)-.006));
  vec2 bh=vec2(abs(e.x)-.036,e.y+.050);
  float br2=max(max(abs(fract(bh.x/.019+.5)-.5)*.019-.0052,abs(bh.x-.003)-.030),max(abs(bh.y+abs(e.x)*.3)-.022,-e.z+.03));
  float cut=min(slit,br2);
  U(smax(beak,-cut,.003)*.7,1.,vec2(e.x,7));
  U(max(beak+.009,-e.z+.02)*.8,6.);
  float brow=max(abs(e.y-.062+abs(e.x)*.15)-.0075,-e.z+.005);
  U(max(brow,abs(beak-.002)-.007)*.6,2.);
  vec3 pv=vec3(abs(e.x),e.yz)-vec3(.104,.012,.005);U(ell(pv,vec3(.013,.024,.024)),2.);
  float cm=max(abs(e.x)-.007,abs(length((e.yz-vec2(.03,-.014))/vec2(.148,.138))-1.)*.14-.010);
  U(max(cm,-e.y+.06)*.8,2.);
  // plume: one thick crest of horsehair that falls behind the helmet
  vec3 pl=e-vec3(0,.168,-.03);
  float pd=9.,pt=0.;vec3 pa=vec3(0,-.005,.01);
  for(int i=1;i<=9;i++){float f=float(i)/9.;
    vec3 pb=vec3(.018*sin(f*5.),.085*sin(f*2.5)-.30*f*f*.95+.02,-.33*f+.07*f*f);
    float ra=.018+.040*sin(min((f-.11)*3.0,2.7)),rb=.018+.040*sin(min(f*3.0,2.85));
    float d=cap(pl,pa,pb,max(ra,.010),max(rb,.006));
    if(d<pd)pt=f;pd=smin(pd,d,.02);pa=pb;}
  float strand=atan(pl.x*2.4,pl.y+pl.z*.4+.05);
  pd+=.006*sin(strand*13.);
  U(pd*.7,10.,vec2(strand,pt));
  // arms
  arm(p,J[4],J[5],J[6],-1.);arm(p,J[7],J[8],J[9],1.);
  pauldron(p,J[4],-1.);pauldron(p,J[7],1.);
  // cape: hangs from the shoulders, blown back a little
  vec3 k=p-ch;k.xz=turnTo(k.xz,J[20]);k-=vec3(0,.130,-.12);
  float ky=sat(-k.y/1.15);
  float wd=.215+.20*pow(ky,.8);
  float ph=J[21].x;float back=-.05-(.30+J[21].y)*pow(ky,1.35)-.025*sin(ky*7.+1.-ph)*ky;
  float fx=k.x/wd;
  float fd2=(sin(fx*9.5+ky*1.5-ph)*.034+sin(fx*17.-ky*2.)*.012)*smoothstep(.02,.5,ky);
  float zz=k.z-back-fd2-.11*fx*fx*(1.-.55*ky);
  float hm=1.15+.02*sin(fx*9.);
  float cp=smax(abs(zz)*.72-.008,max(abs(k.x)-wd,max(k.y-.0,-k.y-hm)),.012);
  U(cp*.62,4.,vec2(min(hm+k.y,(wd-abs(k.x))),zz));
  // cape clasps
  vec3 cl=vec3(abs(c.x),c.yz)-vec3(.135,.100,.075);U(ell(cl,vec3(.026,.026,.016)),2.);
  // sword
  vec3 w=loc(p,J[6],J[6]+J[16],J[19]);
  float bl=w.y-.07;float bw=.046*(1.-.25*sat(bl/.85))*sat((.90-bl)/.10);
  float blade=max((abs(w.x)/1.+abs(w.z)*2.6-bw)*.36,max(-bl,bl-.90));
  U(blade,7.,vec2(w.x/max(bw,.001),bl));
  float gx=abs(w.x);
  U(box(w-vec3(0,.062-gx*gx*-1.1,0),vec3(.125,.014,.017),.008)*.8,2.);
  U(sph(vec3(gx,w.yz)-vec3(.125,.079,0),.020),2.);
  U(cyl(w-vec3(0,-.035,0),.095,.0165,.004),5.,vec2(w.y,9));
  U(sph(w-vec3(0,-.145,0),.030),2.);
  // shield on the left forearm
  vec3 sc=J[9]+J[17]*.085;
  vec3 up=vec3(0,1,0);vec3 sx=normalize(cross(up,J[17])),sy=cross(J[17],sx);
  vec3 d=p-sc;d=vec3(dot(d,sx),dot(d,sy),dot(d,J[17]));
  if(length(d)<.85){
  d.y+=.02;d.z+=d.x*d.x*.75+d.y*d.y*.12;
  float sh=heater(d.xy*1.32)/1.32;
  float face=smax(sh,abs(d.z)-.014,.008);
  U(face*.72,8.,vec2(d.x,d.y));
  U(max(abs(sh+.004)-.015,abs(d.z)-.024)*.72,2.);
  }
  return R;
}
float star(vec2 q,float r){ // eight pointed star
  float a=atan(q.x,q.y),l=length(q);
  float k=abs(fract(a/(PI/4.)+.5)-.5)*2.;
  float big=abs(fract(a/(PI/2.)+.5)-.5)*2.;
  return l-mix(r*.30,max(r*(1.-big*1.6),r*.62),pow(1.-k,1.7));
}
Mat material(vec4 h,vec3 p,inout vec3 n){
  float m=h.y;Mat o=Mat(vec3(.5),0.,.1,0.);
  float g1=fbm(p.xy*9.+p.z*7.),g2=fbm(p.yz*23.+p.x*17.);
  if(m<1.5){o=Mat(vec3(.70,.75,.85)*(.80+.34*g1),1.,.55,0.);n=normalize(n+.10*(vec3(g2,g1,fbm(p.zx*19.))-.5));
    if(h.w==4.||h.w==7.)o.c*=1.04;}
  else if(m<2.5)o=Mat(vec3(1.0,.70,.26)*(.78+.36*g2),1.,.6,0.);
  else if(m<3.5){o=Mat(vec3(.13,.24,.55)*(.82+.34*g1),0.,.04,0.);
    if(h.z<.040&&h.z>.014)o=Mat(vec3(.95,.72,.32),.4,.3,0.);}
  else if(m<4.5){o=Mat(vec3(.86,.13,.13)*(.80+.36*g1),0.,.04,0.);
    
    if(h.z<.034&&h.z>.014)o=Mat(vec3(.95,.70,.30),.4,.3,0.);}
  else if(m<5.5){o=Mat(vec3(.36,.20,.11),0.,.2,0.);if(h.w==9.)o.c*=.75+.35*step(.45,fract(h.z*45.));}
  else if(m<6.5)o=Mat(vec3(.02,.02,.04),0.,0.,0.);
  else if(m<7.5){o=Mat(vec3(.88,.93,1.02),1.,.9,0.);if(abs(h.z)<.22&&h.w<.6)o.c*=.72;}
  else if(m<8.5){o=Mat(vec3(.15,.31,.72)*(.78+.4*g1),0.,.25,0.);if(g2>.80)o.c=mix(o.c,vec3(.45,.5,.6),.35);
    vec2 q=h.zw-vec2(0,.07);
    float st=star(q,.165);
    if(st<0.)o=Mat(vec3(1.1,.84,.38),.25,.4,0.);
    if(length(q)<.030)o=Mat(vec3(.95,.97,1.),.2,.6,0.);
  }
  else if(m<9.5){o=Mat(vec3(.30,.32,.38),.5,.4,0.);o.c*=.65+.5*step(.5,fract(p.y*60.+.5*step(.5,fract(p.x*40.))));}
  else {o=Mat(vec3(.80,.13,.13),0.,.1,0.);o.c*=.84+.22*sin(h.z*26.);}
  return o;
}

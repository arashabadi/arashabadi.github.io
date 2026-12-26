// A small path tracer for the stand-in room. Units are centimetres.
// clang -O3 -march=native -ffast-math -o room room.c && nice -n 19 ./room W H SPP x0 x1 y0 y1 out.raw
// Uses 3 processor cores unless THREADS says otherwise. NIGHT=1 skips the sun, for the last picture.
// SUN=2 keeps one of the 17 sun positions only. MEMO=1 puts the robot on the bookcase, for Night shift.
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <pthread.h>
#include <stdatomic.h>
typedef struct{float x,y,z;}V; typedef unsigned int u32;
static inline V v(float x,float y,float z){return(V){x,y,z};} static inline V add(V a,V b){return v(a.x+b.x,a.y+b.y,a.z+b.z);} static inline V sub(V a,V b){return v(a.x-b.x,a.y-b.y,a.z-b.z);}
static inline V mul(V a,float s){return v(a.x*s,a.y*s,a.z*s);} static inline V mulv(V a,V b){return v(a.x*b.x,a.y*b.y,a.z*b.z);} static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static inline V cross(V a,V b){return v(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);} static inline V norm(V a){return mul(a,1/sqrtf(dot(a,a)));}
enum{BOX,ELL,CONE}; enum{PLAIN,PLANK,PAPER,RUG,MAT,DESK,PICT,FABRIC,LEAF,RULER,PAGE,PLASTER};
typedef struct{int type,pat;V c,h;float r;V X,Y,Z,col;float gloss,emit;int ghost;V lo,hi;}P; static P S[900];static int nS=0;
static u32 sr=12345;static float R(void){sr^=sr<<13;sr^=sr>>17;sr^=sr<<5;return(sr>>8)/16777216.f;}
static P*put(int t,V c,V h,float r,V col,int pat){P*p=&S[nS++];memset(p,0,sizeof*p);p->type=t;p->c=c;p->h=h;p->r=r;p->col=col;p->pat=pat;p->X=v(1,0,0);p->Y=v(0,1,0);p->Z=v(0,0,1);return p;}
static void rot(P*p,float yaw,float pitch,float roll){yaw*=.0174533f;pitch*=.0174533f;roll*=.0174533f;V a[3]={v(1,0,0),v(0,1,0),v(0,0,1)};for(int i=0;i<3;i++){V q=a[i];float c=cosf(roll),s=sinf(roll);q=v(c*q.x-s*q.y,s*q.x+c*q.y,q.z);c=cosf(pitch);s=sinf(pitch);q=v(q.x,c*q.y-s*q.z,s*q.y+c*q.z);c=cosf(yaw);s=sinf(yaw);q=v(c*q.x+s*q.z,q.y,-s*q.x+c*q.z);a[i]=q;}p->X=a[0];p->Y=a[1];p->Z=a[2];}
// box from corner to corner
static P*bx(float x0,float x1,float y0,float y1,float z0,float z1,float r,V col,int pat){return put(BOX,v((x0+x1)/2,(y0+y1)/2,(z0+z1)/2),v((x1-x0)/2,(y1-y0)/2,(z1-z0)/2),r,col,pat);}
static P*el(float x,float y,float z,float a,float b,float c,V col){return put(ELL,v(x,y,z),v(a,b,c),0,col,0);}
// upright cone or cylinder: radius r0 at the bottom, r1 at the top
static P*cy(float x,float y0,float y1,float z,float r0,float r1,V col){return put(CONE,v(x,(y0+y1)/2,z),v(r0,(y1-y0)/2,r1),0,col,0);}
typedef struct{V c;float r;V e;}Lamp;static Lamp LP[8];static int nL=0;
static void scene(void){
 V wall=v(.63,.66,.62),trim=v(.80,.78,.72),oak=v(.56,.36,.19),dark=v(.13,.10,.08),green=v(.12,.21,.17),brass=v(.70,.48,.18),cream=v(.82,.77,.66),rust=v(.55,.17,.07),navy=v(.07,.12,.24),ink=v(.05,.055,.06);
 bx(-400,400,-60,-1.3,-400,400,0,v(.19,.115,.07),DESK)->gloss=.35;               // desk
 bx(-400,400,-60,200,-90,-85,0,v(.105,.125,.135),PLAIN)->ghost=1;                        // workshop wall
 bx(-8,27,-1.3,-1.0,27.5,50,.05,v(.055,.16,.145),MAT);                           // cutting mat
 // shell: floor, left wall, back wall with a window
 bx(-.5,14.6,-1.0,0,-.5,10.5,.03,oak,PLANK)->gloss=.25;
 bx(-.5,0,0,12.2,-.5,10.5,.03,wall,PAPER);
 float wx0=2.6,wx1=6.6,wy0=4.0,wy1=10.0;
 bx(0,wx0,0,12.2,-.5,0,0,wall,PAPER);bx(wx1,14.6,0,12.2,-.5,0,0,wall,PAPER);bx(wx0,wx1,0,wy0,-.5,0,0,wall,PAPER);bx(wx0,wx1,wy1,12.2,-.5,0,0,wall,PAPER);
 bx(wx0-.3,wx1+.3,wy0-.45,wy0,-.5,.55,.05,trim,0);bx(wx0-.3,wx1+.3,wy1,wy1+.35,-.4,.2,.05,trim,0);bx(wx0-.3,wx0,wy0,wy1,-.4,.2,.04,trim,0);bx(wx1,wx1+.3,wy0,wy1,-.4,.2,.04,trim,0);
 bx((wx0+wx1)/2-.09,(wx0+wx1)/2+.09,wy0,wy1,-.35,-.15,.02,trim,0);bx(wx0,wx1,7.1,7.28,-.35,-.15,.02,trim,0);
 bx(0,14.6,0,.75,0,.14,.03,trim,0);bx(0,.14,0,.75,0,10.5,.03,trim,0);
 // curtains
 {P*p=cy(4.6,-3.1,3.1,.62,.09,.09,brass);rot(p,0,0,90);p->c=v(4.6,10.75,.62);p->gloss=.7;}
 for(int s=0;s<2;s++)for(int i=0;i<6;i++){float x=s?7.5-i*.27:1.7+i*.27;el(x,7.05,.6+.09*(i&1),.19,3.75,.17,v(.66,.60,.49));}
 // sofa
 {V f=green;bx(.75,3.9,.45,1.75,3.0,8.9,.25,f,FABRIC);bx(.45,1.5,.45,4.6,3.0,8.9,.42,f,FABRIC);bx(.6,3.95,.45,3.0,2.5,3.45,.38,f,FABRIC);bx(.6,3.95,.45,3.0,8.45,9.4,.38,f,FABRIC);
  bx(1.35,4.05,1.6,2.4,3.5,5.93,.3,mul(f,1.12),FABRIC);bx(1.35,4.05,1.6,2.4,5.97,8.4,.3,mul(f,1.12),FABRIC);
  P*p=put(BOX,v(2.15,3.45,4.5),v(.95,.95,.36),.33,cream,FABRIC);rot(p,78,-16,8);p=put(BOX,v(2.1,3.4,7.5),v(.9,.9,.36),.33,rust,FABRIC);rot(p,100,-18,-10);
  float q[4][2]={{1,2.9},{3.6,2.9},{1,9},{3.6,9}};for(int i=0;i<4;i++)cy(q[i][0],0,.5,q[i][1],.1,.15,dark);}
 // rug, table and what is on it
 {P*p=bx(4.7,11.2,0,.09,3.6,8.9,.03,rust,RUG);rot(p,-4,0,0);}
 bx(5.9,9.7,2.05,2.3,4.7,7.4,.07,oak,PLANK)->gloss=.35;for(int i=0;i<4;i++)bx(i&1?9.25:6.1,i&1?9.5:6.35,.09,2.06,i&2?6.95:4.9,i&2?7.2:5.15,.03,mul(oak,.8),0);
 for(int i=0;i<2;i++){float x=i?9.0:6.8,z=i?5.3:6.6;cy(x,2.3,2.36,z,.42,.46,cream)->gloss=.7;cy(x,2.36,2.78,z,.19,.29,cream)->gloss=.7;cy(x,2.7,2.79,z,.24,.25,v(.10,.045,.02));}
 {P*p=put(BOX,v(8.35,2.33,6.55),v(.62,.02,.82),.005,v(.85,.84,.80),PAGE);rot(p,18,0,0);p=cy(0,-.55,.55,0,.035,.035,v(.75,.45,.05));rot(p,40,0,90);p->c=v(8.5,2.4,6.5);
  V w=v(.75,.72,.66);p=put(ELL,v(7.75,2.66,5.35),v(.12,.38,.12),0,w,0);p=put(ELL,v(7.56,3.16,5.35),v(.1,.33,.1),0,w,0);rot(p,0,0,34);p=put(ELL,v(7.94,3.16,5.35),v(.1,.33,.1),0,w,0);rot(p,0,0,-34);} // a small antibody
 // bookcase
 {float x0=8.2,x1=13.0,z0=.15,z1=2.1;V w=v(.20,.24,.25);bx(x0,x0+.22,0,9.6,z0,z1,.03,w,0);bx(x1-.22,x1,0,9.6,z0,z1,.03,w,0);bx(x0,x1,.0,9.6,z0,z0+.1,.0,mul(w,.8),0);bx(x0-.15,x1+.15,9.55,9.8,z0,z1+.12,.04,w,0);
  float sy[5]={.35,2.55,4.4,6.2,7.95};for(int i=0;i<5;i++)bx(x0+.1,x1-.1,sy[i]-.18,sy[i],z0,z1-.03,.02,w,0);
  for(int i=0;i<2;i++){float a=x0+.3+i*2.13;bx(a,a+2.07,.42,2.3,z1-.1,z1+.06,.04,mul(w,1.18),0);el(a+1.03,1.4,z1+.14,.1,.1,.1,brass)->gloss=.8;}
  V pal[9]={rust,navy,cream,v(.60,.42,.10),v(.10,.24,.20),v(.42,.40,.36),v(.30,.07,.06),v(.16,.30,.38),ink};
  for(int s=1;s<5;s++){float x=x0+.34,end=s==2?x1-1.9:s==4?x0+2.7:s==3?x1-.4:x0+3.2;while(x<end){float w=.13+.2*R(),h=1.0+.42*R(),d=1.05+.35*R();P*p=bx(x,x+w,sy[s],sy[s]+h,z1-.2-d,z1-.2,.025,pal[(int)(R()*8.99f)],0);if(R()<.09){rot(p,0,0,-9);x+=.16;}x+=w+.012;}}
  el(12.05,4.95,1.2,.55,.55,.5,v(.58,.20,.09))->gloss=.5;cy(12.05,5.4,5.75,1.2,.16,.2,v(.58,.20,.09));
  {P*p=cy(0,-.09,.09,0,.62,.62,brass);rot(p,0,90,0);p->c=v(11.95,3.2,1.6);p->gloss=.6;p=cy(0,-.1,.1,0,.52,.52,v(.85,.83,.77));rot(p,0,90,0);p->c=v(11.95,3.2,1.62);p=bx(11.93,11.98,3.2,3.6,1.71,1.75,0,ink,0);p=bx(11.93,12.2,3.17,3.22,1.71,1.75,0,ink,0);}
  for(int i=0;i<3;i++)el(11.4+i*.55,8.2+(i==1?.05:0),1.2,.24,.24+.05*(i==1),.24,i==1?rust:cream);
  // plant on top
  cy(9.4,9.8,10.6,1.1,.36,.5,v(.62,.29,.15));for(int i=0;i<16;i++){float a=i*2.4f,t=25+R()*50;P*p=put(ELL,v(9.4+cosf(a)*.55*sinf(t*.0174f)*1.4f,10.75+.75*cosf(t*.0174f),1.1+sinf(a)*.55*sinf(t*.0174f)),v(.17,.72,.05),0,v(.07,.20+.07*R(),.07),0);rot(p,90-a*57.3f,t,0);}
  bx(11.2,12.6,9.8,10.35,.6,1.6,.03,v(.42,.40,.36),0);bx(11.35,12.5,10.35,10.65,.65,1.55,.03,navy,0);}
 // floor lamp and wall light
 cy(13.75,0,.16,3.0,.62,.55,brass)->gloss=.6;cy(13.75,.16,7.1,3.0,.06,.06,brass)->gloss=.6;{P*p=cy(13.75,6.7,8.35,3.0,1.0,.68,v(.88,.78,.58));p->emit=5.2;p->ghost=1;}LP[nL++]=(Lamp){{13.75,7.1,3.0},.33,{95,55,22}};
 cy(.32,8.3,8.42,2.0,.16,.16,brass);{P*p=el(.62,8.8,2.0,.34,.42,.34,v(.9,.8,.6));p->emit=9;p->ghost=1;}LP[nL++]=(Lamp){{.62,8.8,2.0},.26,{46,26,10}};
 // pictures on the left wall
 float fr[3][4]={{4.4,7.0,6.3,9.3},{6.8,8.3,8.3,10.1},{6.8,6.2,8.3,7.9}};for(int i=0;i<3;i++){float*f=fr[i];bx(0,.16,f[1],f[3],f[0],f[2],.03,i?ink:dark,0);P*p=bx(.1,.19,f[1]+.2,f[3]-.2,f[0]+.2,f[2]-.2,0,cream,PICT);p->r=0;p->gloss=.3;p->h.y+=i*1e-5f;}
 // running shoes by the open edge
 for(int i=0;i<2;i++){float x=11.9+i*1.0,z=8.9-i*.25,yaw=-24+i*13;V o=v(.72,.21,.05);float c=cosf(yaw*.01745f),s=sinf(yaw*.01745f);P*p=put(BOX,v(x,.16,z),v(.36,.13,.95),.12,v(.82,.82,.78),0);rot(p,yaw,0,0);p=put(ELL,v(x+s*.35f,.36,z+c*.35f),v(.33,.3,.58),0,o,0);rot(p,yaw,0,0);p=put(ELL,v(x-s*.5f,.52,z-c*.5f),v(.31,.42,.42),0,o,0);rot(p,yaw,0,0);p=put(ELL,v(x-s*.5f,.93,z-c*.5f),v(.19,.06,.27),0,ink,0);rot(p,yaw,0,0);for(int k=0;k<3;k++){p=put(BOX,v(x+s*(.02f+k*.16f),.60-.03*k,z+c*(.02f+k*.16f)),v(.2,.02,.03),.01,v(.88,.88,.85),0);rot(p,yaw,14,0);}}
 // open book on the floor
 for(int i=0;i<2;i++){P*p=put(BOX,v(10.3+(i?.42:-.42),.2,9.55),v(.45,.04,.6),.01,v(.84,.82,.75),PAGE);rot(p,0,0,i?9:-9);p=put(BOX,v(10.3+(i?.43:-.43),.13,9.55),v(.48,.03,.64),.01,rust,0);rot(p,0,0,i?9:-9);}
 // the desk around it: only visible at the end
 {V steel=v(.55,.56,.57);P*p;
  float mx=33,mz=-3;cy(mx,-1.3,8.2,mz,3.9,4.1,v(.075,.09,.10))->gloss=.8;cy(mx,8.0,8.22,mz,3.7,3.75,v(.05,.022,.01))->gloss=.6;for(int i=0;i<60;i++){float a=-1.5f+i*.0508f;el(mx-3.9-2.4*cosf(a),3.5+2.9*sinf(a),mz,.52,.52,.62,v(.075,.09,.10))->gloss=.8;} // mug
  p=cy(0,-8.5,8.5,0,.37,.37,v(.72,.42,.05));rot(p,64,0,90);p->c=v(-12,-.62,38);p->gloss=.4;{V d=p->Y;P*q=cy(0,-.9,.9,0,.37,.06,v(.74,.55,.34));q->X=p->X;q->Y=p->Y;q->Z=p->Z;q->c=add(p->c,mul(d,9.4));}
  p=bx(0,0,0,0,0,0,0,steel,0);nS--;p=put(BOX,v(10,-.9,34),v(11.5,.07,1.5),.02,v(.66,.52,.30),RULER);rot(p,-3,0,0);p->gloss=.4;
  p=cy(0,-6.2,6.2,0,.42,.42,steel);rot(p,-38,0,90);p->c=v(31,-.85,19);p->gloss=.8;p=put(BOX,add(p->c,mul(p->Y,7.6)),v(.04,1.6,.32),0,v(.7,.71,.72),0);p->X=S[nS-2].X;p->Y=S[nS-2].Y;p->Z=S[nS-2].Z;p->gloss=.9;
  cy(-43,-1.3,5.2,3,2.1,2.1,cream)->gloss=.4;cy(-43,1,3.6,3,2.13,2.13,rust)->gloss=.3;cy(-43,5.2,6.4,3,1.6,.6,cream);cy(-43,6.4,8.2,3,.55,.2,rust);
  cy(-52,-1.3,7.5,-6,3,3,v(.36,.38,.37))->gloss=.5;for(int i=0;i<7;i++){float a=i*.9f,t=5+R()*8;p=cy(0,-7.5,7.5,0,.22,.27,i%3?mul(oak,1+.3f*R()):rust);rot(p,a*57,t,0);p->c=v(-52+cosf(a)*1.6,8.5,-6+sinf(a)*1.4);P*q=el(0,0,0,.34,1.1,.34,i%2?dark:v(.5,.36,.2));q->X=p->X;q->Y=p->Y;q->Z=p->Z;q->c=add(p->c,mul(p->Y,8.2));}
  for(int i=0;i<2;i++){p=cy(0,-2.2,2.2,0,.52,.52,i?ink:brass);rot(p,18,0,90);p->c=v(24+i*.35,-.48,27+i*1.12);p->gloss=.6;p=cy(0,-.15,.15,0,.2,.2,steel);p->X=S[nS-2].X;p->Y=S[nS-2].Y;p->Z=S[nS-2].Z;p->c=add(S[nS-2].c,mul(p->Y,2.3));}
  for(int i=0;i<12;i++){p=put(BOX,v(-2+R()*9,-.93,29+R()*3),v(.12+.5*R(),.06,.1+.25*R()),.01,i%3?oak:i%2?trim:green,0);rot(p,R()*180,0,0);}
  p=cy(19,-1.0,-.85,26.2,1.21,1.21,v(.60,.60,.60));p->gloss=.8;}
}
// MEMO, one centimetre tall: the same boxes as in the game
static void part(float x,float y,float z,float yaw,float a,float b,float c,float w,float h,float d,float r,V col){float u=.08f,s=sinf(yaw*.01745f),k=cosf(yaw*.01745f);a*=u;b*=u;c*=u;P*p=put(BOX,v(x+k*a+s*c,y+b,z-s*a+k*c),v(w*u/2,h*u/2,d*u/2),r,col,PLAIN);rot(p,yaw,0,0);p->gloss=.25;}
static void robot(float x,float y,float z,float yaw){V hot=v(.69,.066,.012),ink=v(.008,.01,.011),stone=v(.32,.33,.31),cream=v(.95,.88,.72),blue=v(.12,.42,1);
#define B(...) part(x,y,z,yaw,__VA_ARGS__)
 for(int i=-1;i<2;i+=2){B(1.7*i,2.4,0,2,3.2,2.4,.02,stone);B(1.7*i,.5,.3,2.4,1,3.4,.02,ink);B(4.5*i,7,0,1.3,3.4,1.8,.03,hot);B(4.5*i,4.6,0,1.5,1.6,2,.03,ink);B(1.4*i,11.9,2.92,1,1.5,.2,0,cream);B(4*i,11.8,0,.8,2,2,.02,ink);}
 B(0,6.5,0,7.2,5,4.4,.06,hot);B(0,4.3,0,7.4,.9,4.6,.02,ink);B(0,6.8,2.1,4.2,3,.6,.02,v(.02,.03,.05));B(0,6.8,2.45,1.8,1.8,.3,.01,blue);B(0,11.8,0,7.6,5.2,5.4,.08,hot);B(0,11.8,2.6,6,3.2,.5,.02,ink);B(0,15.1,0,.7,1.6,.7,.01,ink);B(0,16.2,0,1.3,1.3,1.3,.04,blue);
}
typedef struct{V lo,hi;int a,b,n;}N;static N T[2000];static int nT=0,ord[900];
static void bounds(P*p){V e=p->h;if(p->type==CONE){float r=fmaxf(p->h.x,p->h.z);e=v(r,p->h.y,r);}V d=v(fabsf(p->X.x)*e.x+fabsf(p->Y.x)*e.y+fabsf(p->Z.x)*e.z,fabsf(p->X.y)*e.x+fabsf(p->Y.y)*e.y+fabsf(p->Z.y)*e.z,fabsf(p->X.z)*e.x+fabsf(p->Y.z)*e.y+fabsf(p->Z.z)*e.z);d=add(d,v(1e-3,1e-3,1e-3));p->lo=sub(p->c,d);p->hi=add(p->c,d);}
static int ax_;static int cmp(const void*a,const void*b){float x=((float*)&S[*(int*)a].c)[ax_],y=((float*)&S[*(int*)b].c)[ax_];return x<y?-1:x>y;}
static int build(int s,int n){int me=nT++;V lo=v(1e9,1e9,1e9),hi=v(-1e9,-1e9,-1e9),cl=lo,ch=hi;for(int i=s;i<s+n;i++){P*p=&S[ord[i]];for(int k=0;k<3;k++){float*L=(float*)&lo,*H=(float*)&hi,*a=(float*)&p->lo,*b=(float*)&p->hi,*c=(float*)&p->c,*x=(float*)&cl,*y=(float*)&ch;if(a[k]<L[k])L[k]=a[k];if(b[k]>H[k])H[k]=b[k];if(c[k]<x[k])x[k]=c[k];if(c[k]>y[k])y[k]=c[k];}}
 T[me].lo=lo;T[me].hi=hi;if(n<=3){T[me].n=n;T[me].a=s;return me;}V d=sub(ch,cl);ax_=d.x>d.y?(d.x>d.z?0:2):(d.y>d.z?1:2);qsort(ord+s,n,sizeof(int),cmp);int l=build(s,n/2),r=build(s+n/2,n-n/2);T[me].n=0;T[me].a=l;T[me].b=r;return me;}
static inline float slab(V lo,V hi,V o,V i,float tm){float a=(lo.x-o.x)*i.x,b=(hi.x-o.x)*i.x,n=fminf(a,b),f=fmaxf(a,b);a=(lo.y-o.y)*i.y;b=(hi.y-o.y)*i.y;n=fmaxf(n,fminf(a,b));f=fminf(f,fmaxf(a,b));a=(lo.z-o.z)*i.z;b=(hi.z-o.z)*i.z;n=fmaxf(n,fminf(a,b));f=fminf(f,fmaxf(a,b));return f>=fmaxf(n,0)&&n<tm?n:1e30f;}
static inline float sg(float x){return x<0?-1:1;}
static float hit(const P*p,V o,V d,V*nn){V q=sub(o,p->c);V a=v(dot(q,p->X),dot(q,p->Y),dot(q,p->Z)),b=v(dot(d,p->X),dot(d,p->Y),dot(d,p->Z));V n;float t=-1;
 if(p->type==BOX){V m=v(1/(b.x==0?1e-9f:b.x),1/(b.y==0?1e-9f:b.y),1/(b.z==0?1e-9f:b.z)),h=p->h;V t1=v(-a.x*m.x-fabsf(m.x)*h.x,-a.y*m.y-fabsf(m.y)*h.y,-a.z*m.z-fabsf(m.z)*h.z),t2=v(-a.x*m.x+fabsf(m.x)*h.x,-a.y*m.y+fabsf(m.y)*h.y,-a.z*m.z+fabsf(m.z)*h.z);float tn=fmaxf(fmaxf(t1.x,t1.y),t1.z),tf=fminf(fminf(t2.x,t2.y),t2.z);if(tn>tf||tn<1e-3f)return -1;
  if(p->r<=0){n=tn==t1.x?v(-sg(b.x),0,0):tn==t1.y?v(0,-sg(b.y),0):v(0,0,-sg(b.z));t=tn;}
  else{float r=p->r;V s=v(h.x-r,h.y-r,h.z-r);V ps=add(a,mul(b,tn));V g=v(sg(ps.x),sg(ps.y),sg(ps.z));V ro=mulv(a,g),rd=mulv(b,g);ps=sub(mulv(ps,g),s);float mx=fmaxf(ps.x,ps.y),my=fmaxf(ps.y,ps.z),mz=fmaxf(ps.z,ps.x);if(fminf(fminf(mx,my),mz)<0)t=tn;
   else{V oc=sub(ro,s),dd=mulv(rd,rd),oo=mulv(oc,oc),od=mulv(oc,rd);float r2=r*r,best=1e20f,B=od.x+od.y+od.z,C=oo.x+oo.y+oo.z-r2,H=B*B-C;if(H>0)best=-B-sqrtf(H);
    #define EDGE(i,j,k) {float A=dd.i+dd.j;B=od.i+od.j;C=oo.i+oo.j-r2;H=B*B-A*C;if(H>0){H=(-B-sqrtf(H))/A;if(H>0&&H<best&&fabsf(ro.k+rd.k*H)<s.k)best=H;}}
    EDGE(y,z,x)EDGE(z,x,y)EDGE(x,y,z) if(best>1e19f)return -1;t=best;}
   V q2=add(a,mul(b,t));V u=v(fmaxf(fabsf(q2.x)-s.x,0),fmaxf(fabsf(q2.y)-s.y,0),fmaxf(fabsf(q2.z)-s.z,0));n=norm(v(u.x*sg(q2.x)+1e-9f,u.y*sg(q2.y),u.z*sg(q2.z)));}}
 else if(p->type==ELL){V i=v(1/p->h.x,1/p->h.y,1/p->h.z),e=mulv(a,i),f=mulv(b,i);float A=dot(f,f),B=dot(e,f),C=dot(e,e)-1,H=B*B-A*C;if(H<0)return -1;H=sqrtf(H);t=(-B-H)/A;if(t<1e-3f)return -1;V q2=add(e,mul(f,t));n=norm(mulv(q2,i));}
 else{float hh=p->h.y,r0=p->h.x,r1=p->h.z,k=(r1-r0)/(2*hh),m=(r0+r1)/2;float best=1e20f;float A=b.x*b.x+b.z*b.z-k*k*b.y*b.y,rr=m+k*a.y,B=a.x*b.x+a.z*b.z-k*b.y*rr,C=a.x*a.x+a.z*a.z-rr*rr,H=B*B-A*C;
  if(H>0&&fabsf(A)>1e-9f){H=sqrtf(H);for(int s=-1;s<2;s+=2){float u=(-B+s*H)/A;if(u>1e-3f&&u<best&&fabsf(a.y+b.y*u)<hh&&m+k*(a.y+b.y*u)>0){best=u;V q2=add(a,mul(b,u));n=norm(v(q2.x,-k*(m+k*q2.y),q2.z));}}}
  for(int s=-1;s<2;s+=2){float u=(s*hh-a.y)/b.y;if(u>1e-3f&&u<best){float x=a.x+b.x*u,z=a.z+b.z*u,r=s<0?r0:r1;if(x*x+z*z<r*r){best=u;n=v(0,s,0);}}}if(best>1e19f)return -1;t=best;}
 if(nn)*nn=add(add(mul(p->X,n.x),mul(p->Y,n.y)),mul(p->Z,n.z));return t;}
static int trace(V o,V d,float*tm,V*n,int any){int st[64],k=0,id=-1;st[k++]=0;V i=v(1/(fabsf(d.x)<1e-9f?1e-9f:d.x),1/(fabsf(d.y)<1e-9f?1e-9f:d.y),1/(fabsf(d.z)<1e-9f?1e-9f:d.z));while(k){N*q=&T[st[--k]];if(slab(q->lo,q->hi,o,i,*tm)>1e29f)continue;if(q->n){for(int j=q->a;j<q->a+q->n;j++){const P*p=&S[ord[j]];if(any&&p->ghost)continue;V m;float t=hit(p,o,d,any?0:&m);if(t>0&&t<*tm){*tm=t;id=ord[j];if(any)return id;*n=m;}}}else{float a=slab(T[q->a].lo,T[q->a].hi,o,i,*tm),b=slab(T[q->b].lo,T[q->b].hi,o,i,*tm);if(a<b){if(b<1e29f)st[k++]=q->b;st[k++]=q->a;}else{if(a<1e29f)st[k++]=q->a;if(b<1e29f)st[k++]=q->b;}}}return id;}
static float h2(float x,float y){float s=sinf(x*127.1f+y*311.7f)*43758.547f;return s-floorf(s);} static float ns(float x,float y){float i=floorf(x),j=floorf(y),f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);return(h2(i,j)*(1-f)+h2(i+1,j)*f)*(1-g)+(h2(i,j+1)*(1-f)+h2(i+1,j+1)*f)*g;}
static float grain(float a,float b){return .5f*ns(a*.35f,b*9)+.3f*ns(a*.9f,b*24)+.2f*ns(a*3,b*60);}
static V tint(const P*p,V w,V n){V q=sub(w,p->c),l=v(dot(q,p->X),dot(q,p->Y),dot(q,p->Z)),c=p->col;switch(p->pat){
 case PLANK:{float k=floorf(l.z/1.15f),s=h2(k,3)*20+floorf((l.x+h2(k,1)*9)/6.5f)*7;c=mul(c,(.68f+.42f*h2(k,s))*(.72f+.5f*grain(l.x+s,l.z)));float e=fabsf(l.z/1.15f-k-.5f);if(e>.475f)c=mul(c,.4f);break;}
 case DESK:c=mul(c,.5f+1.0f*grain(l.x*.12f,l.z*.12f));break;
 case PAPER:{float a=fabsf(n.x)>.5f?w.z:w.x,b=w.y;float u=(a+b)*.62f,t=(a-b)*.62f;u=fabsf(u-floorf(u)-.5f);t=fabsf(t-floorf(t)-.5f);if(u>.462f||t>.462f)c=mul(c,.86f);else if(u<.07f&&t<.07f)c=mulv(c,v(.82,.70,.50));if(b<4.1f&&0)c=mul(c,.8f);c=mul(c,.96f+.08f*ns(a*9,b*9));break;}
 case RUG:{float a=fabsf(l.x)/p->h.x,b=fabsf(l.z)/p->h.z,e=fminf((1-a)*p->h.x,(1-b)*p->h.z);V nv=v(.05,.08,.16),cr=v(.72,.62,.45);if(e<.22f)c=nv;else if(e<.32f)c=cr;else if(e<.85f){float k=(a*p->h.x+b*p->h.z)*2.6f;k=fabsf(k-floorf(k)-.5f);c=k<.16f?cr:mul(c,.7f);}else if(e<.95f)c=cr;else{float d=a*1.25f+b;if(d<.42f)c=d<.16f?c:(d<.22f?cr:nv);else{float x=l.x*1.5f,z=l.z*1.5f;x=x-floorf(x)-.5f;z=z-floorf(z)-.5f;float k=fabsf(x)+fabsf(z);if(k<.2f)c=cr;else if(k<.3f)c=nv;}}c=mul(c,.72f+.5f*ns(l.x*22,l.z*22));break;}
 case MAT:{float a=l.x-floorf(l.x),b=l.z-floorf(l.z),A=l.x/5-floorf(l.x/5),B=l.z/5-floorf(l.z/5);if(A<.012f||B<.012f)c=v(.34,.42,.36);else if(a<.035f||b<.035f)c=mul(c,1.7f);break;}
 case PICT:{float a=l.z/p->h.z,b=l.y/p->h.y;if(p->h.y>1){float hz=-.15f+.18f*sinf(a*3.1f+1)+.05f*sinf(a*11);c=b<hz-.35f?v(.08,.17,.16):b<hz?v(.20,.33,.31):hypotf((a-.35f)*.62f,b-.45f)<.17f?v(.72,.30,.08):v(.72,.66,.50);}else if(p->h.y>.7005f||((int)(p->c.y*10))%2){float r=hypotf(a*.62f,b);c=r<.16f?v(.10,.14,.26):r<.52f?v(.45,.54,.60):v(.80,.77,.68);}else{float u=fabsf(a)-(b>0?b*.62f:0);c=(b<0?fabsf(a)<.13f&&b>-.68f:fabsf(u)<.14f&&b<.66f)?v(.55,.17,.07):v(.80,.77,.68);}break;}
 case FABRIC:c=mul(c,.70f+.35f*ns(w.x*20+w.y*7,w.z*20+w.y*13)+.2f*ns(w.x*55,w.z*55+w.y*55));break;
 case RULER:{float a=l.x+p->h.x,k=a-floorf(a);if(l.z<-p->h.z+((int)a%5==0?.95f:.55f)&&k<.07f)c=mul(c,.15f);break;}
 case PAGE:{float k=l.z*7;k=k-floorf(k);if(k<.34f&&fabsf(l.x)<p->h.x*.78f&&fabsf(l.z)<p->h.z*.8f&&h2(floorf(l.z*7),floorf(l.x*9))<.86f)c=mul(c,.55f);break;}}
 return c;}
#define NS 17
static V sunD[NS];static int suns=NS,sun0=0;static int W,H,SPP;static float X0,X1,Y0,Y1;static float*out;static atomic_int row;
static V sky(V d){if(d.y<0)return v(0,0,0);float k=.45f+.55f*d.y+.9f*powf(fmaxf(dot(d,norm(v(.75,.5,.45))),0),3);return v(k,k,k);}
static inline float rn(u32*s){*s^=*s<<13;*s^=*s>>17;*s^=*s<<5;return(*s>>8)/16777216.f;}
static void basis(V n,V*a,V*b){*a=norm(fabsf(n.x)>.7f?cross(n,v(0,1,0)):cross(n,v(1,0,0)));*b=cross(n,*a);}
static V eye,cr,cu,cf;static float foc;
static void*work(void*_){float acc[(NS+2)*3];for(int y;(y=atomic_fetch_add(&row,1))<H;)for(int x=0;x<W;x++){u32 s=(y*7919u+x*104729u+17u)*2654435761u|1u;for(int i=0;i<8;i++)rn(&s);memset(acc,0,sizeof acc);
 for(int i=0;i<SPP;i++){float a=X0+(X1-X0)*(x+rn(&s))/W,b=Y0+(Y1-Y0)*(y+rn(&s))/H;V d=add(cf,add(mul(cr,(a-.5f)*1.2f),mul(cu,(.5f-b)*.675f)));V fp=add(eye,mul(d,foc));float r=sqrtf(rn(&s))*.62f,t=6.2832f*rn(&s);V o=add(eye,add(mul(cr,r*cosf(t)),mul(cu,r*sinf(t))));d=norm(sub(fp,o));V th=v(1,1,1);
  for(int k=0;k<5;k++){float tm=1e9;V n;int id=trace(o,d,&tm,&n,0);if(id<0){V e=mulv(th,sky(d));acc[0]+=e.x;acc[1]+=e.y;acc[2]+=e.z;break;}const P*p=&S[id];V w=add(o,mul(d,tm));if(p->emit&&k==0){V e=mulv(th,mul(v(1,.60,.25),p->emit*(.55f+.45f*fabsf(dot(n,d)))));acc[3]+=e.x;acc[4]+=e.y;acc[5]+=e.z;}
   float c=-dot(n,d);if(c<0){n=mul(n,-1);c=-c;}V q=add(w,mul(n,2e-3f));if(p->gloss>0){float F=(.04f+.96f*powf(1-c,5))*p->gloss*1.6f;if(rn(&s)<F){V m=add(d,mul(n,2*c));float ro=.12f;m=norm(add(m,mul(v(rn(&s)-.5f,rn(&s)-.5f,rn(&s)-.5f),ro)));if(dot(m,n)<=0)break;o=q;d=m;continue;}}
   th=mulv(th,tint(p,w,n));V A,B;basis(n,&A,&B);
   for(int j=0;j<nL;j++){float z=2*rn(&s)-1,f=6.2832f*rn(&s),g=sqrtf(1-z*z);V l=add(LP[j].c,mul(v(g*cosf(f),g*sinf(f),z),LP[j].r));V e=sub(l,q);float D=dot(e,e);float L=sqrtf(D);e=mul(e,1/L);float co=dot(e,n);if(co<=0)continue;float u=L-.01f;if(trace(q,e,&u,0,1)>=0)continue;V z2=mul(mulv(th,LP[j].e),co/(D+.4f)*.32f);if(k){z2.x=fminf(z2.x,2.5f);z2.y=fminf(z2.y,2);z2.z=fminf(z2.z,1.5f);}acc[3]+=z2.x;acc[4]+=z2.y;acc[5]+=z2.z;}
   for(int j=sun0;j<suns;j++){V e=sunD[j];if(dot(e,n)<-.05f)continue;V ea,eb;basis(e,&ea,&eb);float R1=sqrtf(rn(&s))*.035f,f=6.2832f*rn(&s);e=norm(add(e,add(mul(ea,R1*cosf(f)),mul(eb,R1*sinf(f)))));float co=dot(e,n);if(co<=0)continue;float u=1e9;
     if(trace(q,e,&u,0,1)>=0)continue;acc[6+j*3]+=th.x*co;acc[7+j*3]+=th.y*co;acc[8+j*3]+=th.z*co;}
   float r1=rn(&s),f=6.2832f*rn(&s),sr1=sqrtf(r1);d=norm(add(add(mul(A,sr1*cosf(f)),mul(B,sr1*sinf(f))),mul(n,sqrtf(1-r1))));o=q;}}
 float*o=out+(size_t)(y*W+x)*(NS+2)*3;for(int i=0;i<(NS+2)*3;i++)o[i]=acc[i]/SPP;}return 0;}
int main(int c,char**a){W=atoi(a[1]);H=atoi(a[2]);SPP=atoi(a[3]);X0=atof(a[4]);X1=atof(a[5]);Y0=atof(a[6]);Y1=atof(a[7]);if(getenv("NIGHT"))suns=0;if(getenv("SUN")){sun0=atoi(getenv("SUN"));suns=sun0+1;}scene();if(getenv("MEMO"))robot(10.55,9.8,1.35,34);for(int i=0;i<nS;i++){bounds(&S[i]);ord[i]=i;}build(0,nS);
 // the sun starts behind the window, passes over the open side and sets at the right
 for(int i=0;i<NS;i++){float t=i/(NS-1.f),az=(-12+158*t)*.0174533f,e=t<.5f?36+20*sinf(3.14159f*t):56-46*powf((t-.5f)*2,1.5f);e*=.0174533f;sunD[i]=v(cosf(e)*sinf(az),sinf(e),-cosf(e)*cosf(az));}
 V at=v(1.6,3.1,3.2);eye=add(at,mul(v(23.4,16.9,39.8),1.5f));cf=norm(sub(at,eye));cr=norm(cross(cf,v(0,1,0)));cu=cross(cr,cf);foc=dot(sub(v(7.5,3,5.5),eye),cf);
 out=calloc((size_t)W*H*(NS+2)*3,4);pthread_t th[32];int nt=getenv("THREADS")?atoi(getenv("THREADS")):3;for(int i=0;i<nt;i++)pthread_create(&th[i],0,work,0);for(int i=0;i<nt;i++)pthread_join(th[i],0);FILE*f=fopen(a[8],"wb");fwrite(out,4,(size_t)W*H*(NS+2)*3,f);fclose(f);fprintf(stderr,"%d parts\n",nS);}

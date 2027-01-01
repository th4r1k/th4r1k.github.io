#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <pthread.h>
typedef float f; typedef struct{f x,y,z;}v3;
static int W,H,NS; static f S[400][4]; static f wor[96][96][96],per[96][96][96]; static v3 pt[24][24][24]; static float*out; static f CX,CY,ZO;
static f R01(){return rand()/(f)RAND_MAX;} static f sat(f x){return x<0?0:x>1?1:x;} static f ss(f a,f b,f x){x=sat((x-a)/(b-a));return x*x*(3-2*x);}
static f worl(f x,f y,f z,int n){int a=floorf(x),b=floorf(y),c=floorf(z);f m=9;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)for(int k=-1;k<2;k++){v3 p=pt[((a+i)%n+n)%n][((b+j)%n+n)%n][((c+k)%n+n)%n];f dx=a+i+p.x-x,dy=b+j+p.y-y,dz=c+k+p.z-z;f d=dx*dx+dy*dy+dz*dz;if(d<m)m=d;}return 1-sqrtf(m);}
static f tri(f g[96][96][96],f x,f y,f z){x-=floorf(x);y-=floorf(y);z-=floorf(z);x*=96;y*=96;z*=96;int a=x,b=y,c=z;f u=x-a,v=y-b,w=z-c;a%=96;b%=96;c%=96;int A=(a+1)%96,B=(b+1)%96,C=(c+1)%96;
#define L(p,q,t) ((p)+((q)-(p))*(t))
return L(L(L(g[c][b][a],g[c][b][A],u),L(g[c][B][a],g[c][B][A],u),v),L(L(g[C][b][a],g[C][b][A],u),L(g[C][B][a],g[C][B][A],u),v),w);}
static f dens(f x,f y,f z,int fino){ if(y<-.06f)return 0; f q=tri(per,x*.23f,y*.23f,z*.23f)-.5f; f xx=x+q*.5f,yy=y+(tri(per,z*.2f+.3f,x*.2f,y*.2f)-.5f)*.4f;
 f d=9; for(int i=0;i<NS;i++){f dx=xx-S[i][0],dy=yy-S[i][1],dz=z-S[i][2];f r=S[i][3];f e2=dx*dx+dy*dy+dz*dz;f lim=r+.9f;if(e2>lim*lim)continue;f e=sqrtf(e2)-r;f h=sat(.5f+.5f*(d-e)/.10f);d=L(d,e,h)-.10f*h*(1-h);}
 if(d>.55f)return 0; f n=tri(wor,x*.42f,y*.42f,z*.42f); d-=(n-.45f)*.62f; if(d>.3f)return 0; n=tri(wor,x*1.1f+.2f,y*1.1f,z*1.1f);d-=(n-.45f)*.26f; if(fino){n=tri(wor,x*2.9f,y*2.9f+.4f,z*2.9f);d-=(n-.45f)*.075f;n=tri(per,x*7,y*7,z*7);d-=(n-.5f)*.06f;}
 f b=ss(-.05f,.10f,y+(tri(per,x*.9f,.3f,z*.9f)-.5f)*.16f); return ss(.0f,-.17f,d)*b; }
static f lx,ly,lz;
static void px(int i,int j){ f u=(i+.5f-W*.5f)/H,v=(H*.5f-j-.5f)/H; f dx=u*.62f,dy=v*.62f,dz=1;f l=1/sqrtf(dx*dx+dy*dy+1);dx*=l;dy*=l;dz*=l; f ox=CX,oy=CY,oz=ZO; f T=1,A=0,B=0; f t=-ZO-3.6f,fim=-ZO+3.6f; t+=.05f*fmodf(sinf(i*12.9898f+j*78.233f)*43758.5f+1e5f,1);
 f mu=dx*lx+dy*ly+dz*lz; f fase=.62f+.38f*powf(sat(.5f+.5f*mu),3);
 while(t<fim&&T>.01f){f x=ox+dx*t,y=oy+dy*t,z=oz+dz*t;f d=dens(x,y,z,1); if(d<=.002f){t+=.05f;continue;}
  f od=0,q=.05f;for(int k=0;k<8;k++){od+=dens(x+lx*q,y+ly*q,z+lz*q,k<2)*(.05f+.07f*k);q+=.05f+.07f*k;}
  f ou=dens(x,y+.3f,z,0)*.3f+dens(x,y+.8f,z,0)*.5f; f sol=(expf(-od*9)+.34f*expf(-od*2.4f)+.10f*expf(-od*.5f))*fase; f amb=(.35f+.65f*expf(-ou*2.2f))*(.55f+.45f*ss(0,2.5f,y));
  f p=.03f;f a=1-expf(-d*p*20);A+=T*a*sol;B+=T*a*amb;T*=1-a;t+=p;}
 f a=1-T;float*o=out+3*(j*W+i);o[0]=a>1e-3f?A/a:0;o[1]=a>1e-3f?B/a:0;o[2]=a;}
static void*fio(void*q){for(int j=(long)q;j<H;j+=2)for(int i=0;i<W;i++)px(i,j);return 0;}
int main(int c,char**v){W=atoi(v[1]);H=atoi(v[2]);srand(atoi(v[3]));CX=atof(v[5]);CY=atof(v[6]);ZO=-atof(v[7]);
 for(int i=0;i<24;i++)for(int j=0;j<24;j++)for(int k=0;k<24;k++)pt[i][j][k]=(v3){R01(),R01(),R01()};
 for(int k=0;k<96;k++)for(int j=0;j<96;j++)for(int i=0;i<96;i++){f x=i/96.f,y=j/96.f,z=k/96.f;wor[k][j][i]=worl(x*6,y*6,z*6,6)*.65f+worl(x*12,y*12,z*12,12)*.25f+worl(x*24,y*24,z*24,24)*.10f;
  f s=0,am=.5f;int n=6;for(int o=0;o<2;o++){f X=x*n,Y=y*n,Z=z*n;int a=X,b=Y,C=Z;f U=X-a,V=Y-b,Q=Z-C;U=U*U*(3-2*U);V=V*V*(3-2*V);Q=Q*Q*(3-2*Q);
#define P(i,j,k) pt[((i)%n)][((j)%n)][((k)%n)].x
  s+=am*L(L(L(P(a,b,C),P(a+1,b,C),U),L(P(a,b+1,C),P(a+1,b+1,C),U),V),L(L(P(a,b,C+1),P(a+1,b,C+1),U),L(P(a,b+1,C+1),P(a+1,b+1,C+1),U),V),Q);am*=.5f;n*=2;}per[k][j][i]=s/.75f;}
 FILE*g=fopen(v[8],"r");while(NS<400&&fscanf(g,"%f %f %f %f",&S[NS][0],&S[NS][1],&S[NS][2],&S[NS][3])==4)NS++;
 f az=atof(v[9]),el=atof(v[10]);lx=sinf(az)*cosf(el);ly=sinf(el);lz=-cosf(az)*cosf(el);
 out=calloc(W*H*3,4);pthread_t t[2];for(long i=0;i<2;i++)pthread_create(t+i,0,fio,(void*)i);for(int i=0;i<2;i++)pthread_join(t[i],0);FILE*o=fopen(v[4],"wb");fwrite(out,4,W*H*3,o);return 0;}

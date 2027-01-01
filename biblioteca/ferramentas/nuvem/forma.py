import random,sys
random.seed(int(sys.argv[2]));o=open(sys.argv[1],'w');g=random.gauss;u=random.uniform
def torre(x,z,h,r,n):
    for i in range(n):
        k=i/(n-1);R=r*(1-.42*k)*u(.75,1.12);print(x+g(0,r*.28)+k*.35,max(.25,k*h)+u(-.1,.1),z+g(0,r*.3),R,file=o)
        for _ in range(3):
            import math;a=u(0,6.28);print(x+math.cos(a)*R*.85+k*.35,k*h+u(.1,.5)*R,z+math.sin(a)*R*.85,R*u(.35,.55),file=o)
torre(.2,0,3.0,.95,9);torre(-1.25,.1,1.55,.8,6);torre(1.55,-.1,1.3,.72,5);torre(-2.45,0,.6,.55,3);torre(2.65,.1,.5,.5,3)

import sys,numpy as np,cv2; import os; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','arte')); import ceu
def monta(raw,W,H,t):
    n=np.fromfile(raw,np.uint8).reshape(H,W,3).astype(np.float32)/255; j=(np.arange(H)+.5)/H; el=(1-j)**2*1.0472; u=((np.arange(W)+.5)/W-.5)*2*np.pi; U,E=np.meshgrid(u,el)
    d=np.stack([np.sin(U)*np.cos(E),np.cos(U)*np.cos(E),np.sin(E)],-1); c=ceu.ceu(d,t); q=ceu.ceu(np.array([[0,1,np.tan(np.radians(5))]])/1.004,t)[0]; f=ceu.ceu(np.array([[0,-.866,.5]]),t)[0]
    b=ceu.ceu(np.stack([d[...,0],d[...,1],.10+d[...,2]*.6],-1)/np.linalg.norm(np.stack([d[...,0],d[...,1],.10+d[...,2]*.6],-1),axis=-1,keepdims=True),t); noite=np.clip((t-.5)/1.1,0,1)
    k=(n[...,:1]**2)*q*np.array([1.25,.92,.8])*(1.5*(1-noite)+.28*noite)+n[...,1:2]*(f*.45+b*.55)*1.18; l=np.exp(-E*16)[...,None]; k=k*(1-l*.42)+c*l*.42; a=n[...,2:3]; r=c*(1-a)+k*a
    # reprojeta para elevação linear 0-45 graus
    HH=int(W*45/360); e2=np.radians(45*(1-(np.arange(HH)+.5)/HH)); jj=(1-np.sqrt(e2/1.0472))*H-.5; m=cv2.remap(r.astype(np.float32),np.tile(np.arange(W,dtype=np.float32),(HH,1)),np.tile(jj.astype(np.float32)[:,None],(1,W)),cv2.INTER_LINEAR)
    x=np.clip(m,0,None); x=np.where(x<.72,x,.72+.28*(1-np.exp(-(x-.72)/.42))); s=np.where(x<=.0031308,x*12.92,1.055*np.clip(x,1e-6,1)**(1/2.4)-.055); return (s*255).astype(np.uint8)[...,::-1]
if __name__=='__main__':
    raw,W,H,o=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]; ts=[float(x) for x in sys.argv[5].split(',')] if len(sys.argv)>5 else [.2]; cv2.imwrite(o,np.vstack([monta(raw,W,H,t) for t in ts]))

"""Find three smooth outlines that one solid can cast. Shapes are lists of simple parts, so the page can redraw them at any size."""
import numpy as np, json, multiprocessing as mp, sys
from png import save
N=56
g=(np.arange(N)+.5)/N
P0=dict(sw=.092,aw=.088,sp=.37,hy=.47,top=.87,
 hx=.665,hy2=.875,hr=.078, tx=.585,ty=.715, px=.475,py=.47,
 e1x=.72,e1y=.565,f1x=.88,f1y=.66, e2x=.38,e2y=.66,f2x=.24,f2y=.52,
 k1x=.70,k1y=.40,a1x=.66,a1y=.13, k2x=.37,k2y=.25,a2x=.12,a2y=.24, lr=.062,ar=.044,tr=.082,
 wall=.42,tw=.235,th=.64,kw=.30,kh=.84,gw=.07,gh=.19)
K=list(P0)
def parts(q):
    r=lambda *a:[a[0]]+[round(float(v),4) for v in a[1:]]
    a=[r('c',.5,.13,.5,.33,q['sw'],q['sw']),r('c',.5,.33,.5,q['hy'],q['sw']*.8,q['sw']*.8)]
    for s in(-1,1): a.append(r('c',.5+s*.05,q['hy']+.03,.5+s*q['sp'],q['top'],q['aw']*.86,q['aw']))
    L,R,T=q['lr'],q['ar'],q['tr']; S=(q['tx'],q['ty']);H=(q['px'],q['py'])
    m=[r('c',*S,*H,T,T*.8),r('c',S[0],S[1]+.02,q['hx'],q['hy2'],.04,.04),r('c',q['hx'],q['hy2'],q['hx'],q['hy2']+.01,q['hr'],q['hr']),
       r('c',S[0]+.01,S[1]-.01,q['e1x'],q['e1y'],R*1.15,R),r('c',q['e1x'],q['e1y'],q['f1x'],q['f1y'],R,R*.85),
       r('c',S[0]-.02,S[1],q['e2x'],q['e2y'],R*1.15,R),r('c',q['e2x'],q['e2y'],q['f2x'],q['f2y'],R,R*.85),
       r('c',*H,q['k1x'],q['k1y'],L*1.2,L*.9),r('c',q['k1x'],q['k1y'],q['a1x'],q['a1y'],L*.9,L*.66),r('c',q['a1x'],q['a1y']-.035,q['a1x']+.095,q['a1y']-.045,L*.62,L*.5),
       r('c',*H,q['k2x'],q['k2y'],L*1.2,L*.9),r('c',q['k2x'],q['k2y'],q['a2x'],q['a2y'],L*.9,L*.66),r('c',q['a2x']-.01,q['a2y'],q['a2x']-.035,q['a2y']-.085,L*.62,L*.5)]
    c=[r('b',.04,.96,.04,q['wall'])]
    for u,v,t in((.04,.04+q['tw'],q['th']),(.96-q['tw'],.96,q['th']),(.5-q['kw']/2,.5+q['kw']/2,q['kh'])):
        c.append(r('b',u,v,.04,t)); w=(v-u)/5
        for k in(0,2,4): c.append(r('b',u+k*w,u+(k+1)*w,t-.03,t+.07))
    c+=[r('-b',.5-q['gw'],.5+q['gw'],-.2,q['gh']),r('-c',.5,q['gh'],.5,q['gh']-.05,q['gw'],q['gw'])]
    return [a,m,c]
def field(ps,U,V,k):
    d=None;cut=None
    for t,*a in ps:
        if t[-1]=='c':
            ax,ay,bx,by,r1,r2=a;ex,ey=bx-ax,by-ay;h=np.clip(((U-ax)*ex+(V-ay)*ey)/(ex*ex+ey*ey+1e-9),0,1);e=np.sqrt((U-ax-h*ex)**2+(V-ay-h*ey)**2)-r1-(r2-r1)*h
        else:
            x0,x1,y0,y1=a;dx=np.abs(U-(x0+x1)/2)-(x1-x0)/2;dy=np.abs(V-(y0+y1)/2)-(y1-y0)/2;e=np.sqrt(np.maximum(dx,0)**2+np.maximum(dy,0)**2)+np.minimum(np.maximum(dx,dy),0)
        if t[0]=='-': cut=e if cut is None else np.minimum(cut,e)
        elif d is None: d=e
        elif k: h=np.maximum(k-np.abs(d-e),0)/k; d=np.minimum(d,e)-h*h*k/4
        else: d=np.minimum(d,e)
    return d if cut is None else np.maximum(d,-cut)
SM=(.05,.035,0)
def grids(q):
    a,m,c=parts(q); A,B=np.meshgrid(g,g,indexing='ij')
    return field(a,A,B,SM[0]),field(m,B,1-A,SM[1]),field(c,B,1-A,SM[2])   # [x,y] [z,y] [x,z]
def lost(P,Q,R,e):
    f=lambda P,Q,R:P[:,:,None]&Q.T[None]&R[:,None,:]
    o=[]
    for i,s in enumerate((P,Q,R)):
        t=[(x<0) if j==i else (x<-e) for j,x in enumerate((P,Q,R))]; h=f(*t); v=[h.any(2),h.any(0).T,h.any(1)][i]; o.append(((s<0)&~v).sum()/(s<0).sum())
    return o
SOFT=dict(sw=.02,aw=.02,hr=.015,lr=.012,ar=.01,tr=.015,wall=.08,tw=.06,th=.08,kw=.08,kh=.06,gw=.02,gh=.06)
def cost(q):
    F=grids(q);l=lost(*F,.012);dev=sum(((q[k]-P0[k])/SOFT.get(k,.055))**2 for k in K)
    return sum(l)+2*max(l)+.003*dev,l
def run(seed):
    r=np.random.default_rng(seed);q=dict(P0);c,l=cost(q)
    for it in range(2600):
        n=dict(q);s=.45 if it<1500 else .15
        for k in r.choice(K,r.integers(1,4),replace=False): n[k]=float(n[k]+r.normal()*s*SOFT.get(k,.055))
        if .46-n['kw']/2-n['tw']<.055 or n['hr']<.068 or n['th']<n['wall']+.1 or n['kh']<n['th']+.1 or n['kh']>.89 or n['a2x']<.1 or n['a1y']<.12 or n['hy2']+n['hr']>.965 or n['f1x']>.92 or n['sp']+n['aw']>.465 or n['top']+n['aw']>.965: continue
        c2,l2=cost(n)
        if c2<c:q,c,l=n,c2,l2
    return c,[round(float(x),4) for x in l],q
if __name__=='__main__':
    print('start',cost(P0))
    with mp.Pool(3) as p: r=sorted(p.map(run,range(48)),key=lambda t:t[0])
    for x in r[:4]: print(round(x[0],3),x[1])
    # smooth.json also has two small hand edits: a lower head and a closed gap under the arm
    json.dump(dict(parts=parts(r[0][2]),smooth=SM),open('found.json','w'))
    M=220;t=(np.arange(M)+.5)/M;U,V=np.meshgrid(t,1-t);rows=[]
    for x in [(0,0,P0)]+r[:2]: rows.append(np.concatenate([np.where(field(p,U,V,k)<0,30,235) for p,k in zip(parts(x[2]),SM)],1))
    save('smooth.png',np.concatenate(rows),1)

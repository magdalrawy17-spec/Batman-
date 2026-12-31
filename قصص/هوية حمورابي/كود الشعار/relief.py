import numpy as np,sys,os
from PIL import Image
from scipy import ndimage as nd
D=os.path.dirname(os.path.abspath(__file__));Z=2000
M=lambda k:np.asarray(Image.open(f"{D}/m_{k}.png").convert("L").resize((Z,Z),Image.LANCZOS),np.float32)/255
G=nd.gaussian_filter;rng=np.random.default_rng(4)
def puff(m,r):  # a rounded swell r px wide at the edges
    d=nd.distance_transform_edt(m>.5);k=np.clip(d/r,0,1);return np.sqrt(1-(1-k)**2)
H=np.zeros((Z,Z),np.float32);A=np.zeros((Z,Z),np.float32)
def add(k,base,h,r,over=True,soft=2.):
    global H,A
    m=M(k)
    if k=="curls":m=m*nd.binary_erosion(M("beard")>.5,iterations=6)
    s=G(base*(m>.5)+h*puff(m,r),soft)
    if over:H=np.where(m>.5,np.maximum(H*0+s,s),H)
    else:H=H+G(h*puff(m,r),soft)
    A=np.maximum(A,m)
add("robe",26,46,190);add("folds",0,9,11,False,3);add("bun",40,44,90);add("buncurls",0,13,8,False,1.6);add("neck",44,40,80)
add("face",62,62,170,soft=4);add("cheek",0,16,110,False,14);add("brow",0,17,16,False,3);add("eyelid",0,13,14,False,2);add("eyeball",0,9,34,False,1.5);add("pupil",0,-7,12,False,2)
add("nostril",0,15,24,False,4);add("beard",72,58,120,soft=3);add("curls",0,17,8,False,1.6);add("lips",128,14,18,soft=2);add("stache",122,26,26,soft=2);add("ear",112,22,26,soft=2);add("earin",0,-11,9,False,2)
add("dome",80,95,330,soft=4);add("brim",120,46,58,soft=3);add("necklace",92,24,26,soft=2)
def bricks(w,h,bw,bh,seed=3):
    yy,xx=np.mgrid[0:h,0:w].astype(np.float32);r=np.random.default_rng(seed);row=(yy//bh).astype(int);x2=xx+(row%2)*bw/2;col=(x2//bw).astype(int)
    fx=np.minimum(x2%bw,bw-x2%bw);fy=np.minimum(yy%bh,bh-yy%bh);e=np.clip(np.minimum(fx,fy)/11,0,1);tab=r.random((row.max()+1,col.max()+1));return np.sqrt(1-(1-e)**2)*10,tab[row,col].astype(np.float32),e
def noise(h,w,s,seed):return (lambda n:(n-n.mean())/n.std())(G(np.random.default_rng(seed).standard_normal((h,w)).astype(np.float32),s))
def normals(H,k=1.):
    gy,gx=np.gradient(H);n=np.dstack([-gx*k,-gy*k,np.ones_like(H)]);return n/np.linalg.norm(n,axis=2,keepdims=True)
unit=lambda v:np.array(v,float)/np.linalg.norm(v)
def shade(N,albedo,metal,rough,lights,amb):
    V=np.array([0,0,1.]);out=albedo*amb
    for l,c,s in lights:
        l=unit(l);h=unit(l+V);nl=np.clip(N@l,0,1)[...,None];nh=np.clip(N@h,0,1)[...,None];p=2/np.clip(rough,.05,1)**2
        f=metal*albedo+(1-metal)*.05;out=out+np.array(c)*s*(nl*albedo*(1-metal*.45)+f*(p+8)/14*nh**p*nl*.9)
    return out
def ao(H,s):return np.clip(1-(G(H,s)-H)/70,.25,1.12)[...,None]
def cast(H,dx,dy,n=70,k=.9):
    S=np.zeros_like(H)
    for i in range(2,n,3):S=np.maximum(S,nd.shift(H,(dy*i,dx*i),order=0)-H-i*k)
    return 1-.72*np.clip(G(S,5)/26,0,1)[...,None]
tone=lambda x:np.clip(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0,1)**(1/2.2)
LT=[((-.62,-.62,.52),(1,.86,.62),1.28),((.9,-.1,.35),(1,.55,.25),.75),((-.2,.9,.4),(.35,.55,1),.3)]
def head():
    n=noise(Z,Z,1.3,1)*.55+noise(Z,Z,7,2)*1.0+noise(Z,Z,40,3)*2.2;h=H+n*(A>.5)
    pits=np.clip(noise(Z,Z,3.2,5)-2.3,0,1)*9;h=h-pits*(A>.5);return h,n
GOLD=np.array([1.,.60,.18]);DARK=np.array([.13,.075,.035])
def wall(w,h,bw,bh):
    b,tab,e=bricks(w,h,bw,bh);n=noise(h,w,2,11)*.4+noise(h,w,14,12)*1.1;HB=b+n
    base=np.array([.018,.075,.30])[None,None]*(.55+.9*tab[...,None])+np.array([0,.05,.06])*np.clip(noise(h,w,30,13),0,2)[...,None]*.35
    alb=base*(e[...,None]**.5)+np.array([.10,.075,.045])*(1-e[...,None])*.6;return HB,alb*.62
def compose(w,h,ox,oy,scale,bw,bh,extra=None):
    HB,alb=wall(w,h,bw,bh);z=int(Z*scale);h0,n0=head();hh=nd.zoom(h0,scale,order=1)*scale;aa=nd.zoom(A,scale,order=1);nn=nd.zoom(n0,scale,order=1);z=hh.shape[0]
    HH=np.zeros((h,w),np.float32);AA=np.zeros((h,w),np.float32);NN=np.zeros((h,w),np.float32)
    x0,x1=max(0,ox),min(w,ox+z);y0,y1=max(0,oy),min(h,oy+z);sl=(slice(y0-oy,y1-oy),slice(x0-ox,x1-ox));HH[y0:y1,x0:x1]=hh[sl];AA[y0:y1,x0:x1]=aa[sl];NN[y0:y1,x0:x1]=nn[sl]
    ey=[np.zeros((h,w),np.float32) for _ in range(2)]
    for q,k in enumerate(("eyeball","pupil")):ey[q][y0:y1,x0:x1]=nd.zoom(M(k),scale,order=1)[sl]
    if extra is not None:
        for m,hgt,rad in extra:
            q=m>.5;n9=noise(h,w,1.2,21)*.5+noise(h,w,6,22)*.8;HH=np.where(q&(AA<.5),G(hgt*.35*q+hgt*puff(m,rad),1.6)+n9,HH);AA=np.maximum(AA,m);NN=np.where(q,n9,NN)
    full=np.where(AA>.5,HH+12,HB);occ=ao(full,16*scale)*ao(full,45*scale)
    wear=np.clip((occ[...,0]-.86)*4+NN*.05,0,1)[...,None];gold=DARK+(GOLD-DARK)*(.25+.75*wear)
    e0,e1=ey[0][...,None],ey[1][...,None];gold=gold*(1-e0)+np.array([.86,.80,.66])*e0;gold=gold*(1-e1)+np.array([.01,.03,.16])*e1
    a=AA[...,None];al=alb*(1-a)+gold*a;N=normals(full,.85/max(scale,.5)**.3);ro=.42*(1-a)+(.40-.10*wear)*a
    img=shade(N,al,a*.95*(1-e0),ro,LT,.20)*occ*cast(full,.75,.72,int(110*scale)+20)
    return img,AA
def vign(w,h,cx,cy,rx,ry,lo):
    yy,xx=np.mgrid[0:h,0:w];d=((xx/w-cx)/rx)**2+((yy/h-cy)/ry)**2;return (lo+(1-lo)*np.exp(-d))[...,None]
def finish(img,out,size,k=1.):
    b=np.clip(img-1,0,3);img=img+np.dstack([G(b[...,i],14) for i in range(3)])*.4
    Image.fromarray((tone(img*k)*255).astype(np.uint8)).resize(size,Image.LANCZOS).save(out)
if __name__=="__main__":
    if sys.argv[1]=="avatar":
        img,_=compose(1600,1600,-245,-75,1.0,300,120);img*=vign(1600,1600,.52,.45,.6,.6,.16);finish(img,D+"/avatar.png",(1024,1024),1.12)
    else:
        W,Hh=2560,1440;m=lambda k:np.asarray(Image.open(f"{D}/b_{k}.png").convert("L"),np.float32)/255
        img,_=compose(W,Hh,330,300,.44,226,90,[(m("scene"),30,26),(m("line"),16,7),(m("title"),44,20)])
        img*=vign(W,Hh,.5,.5,.62,.62,.28);finish(img,D+"/banner0.png",(W,Hh),1.12)

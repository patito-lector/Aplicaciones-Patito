import numpy as np,wave,subprocess
from scipy.signal import butter,sosfilt,lfilter
R=48000;rng=np.random.default_rng(7);sq=np.sqrt
def bp(x,a,b):return sosfilt(butter(2,[a,b],'band',fs=R,output='sos'),x)
def norm(x,v):return x/np.abs(x).max()*v
def whoosh(d=.55,f0=350,f1=2600,v=.42,sub=True):
    n=int(d*R);u=np.arange(n)/n;x=rng.normal(size=n);y=np.zeros(n);B=256;z1=z2=0
    c=f0+(f1-f0)*np.sin(np.pi*np.minimum(1,u*1.05))**1.3
    for i in range(0,n,B): # filtro de estado variable, por muestra
        f=2*np.sin(np.pi*min(c[i],9000)/R);q=.75
        for j in range(i,min(n,i+B)):
            z1+=f*z2;h=x[j]-z1-q*z2;z2+=f*h;y[j]=z2
    e=np.sin(np.pi*u**.75)**2;return norm(y*e,v)
def click(v=.5):
    def g(f,a):
        n=int(.03*R);t=np.arange(n)/R;return a*(np.sin(2*np.pi*f*t)*np.exp(-t/.0022)+.6*np.sin(2*np.pi*f*2.3*t)*np.exp(-t/.0012)+.5*bp(rng.normal(size=n),1800,9000)*np.exp(-t/.0011))
    o=np.zeros(int(.13*R));a=g(1900,1);o[:len(a)]+=a;b=g(2500,.55);k=int(.075*R);o[k:k+len(b)]+=b;return norm(o,v)
def tecla(v=.2):
    n=int(.045*R);t=np.arange(n)/R;f=rng.uniform(900,1400);return norm(bp(rng.normal(size=n),700,6000)*np.exp(-t/.0035)+.7*np.sin(2*np.pi*f*t)*np.exp(-t/.004)+.6*np.sin(2*np.pi*210*t)*np.exp(-t/.009),v*rng.uniform(.75,1))
def pop(v=.35,f=420,h=950):
    n=int(.11*R);t=np.arange(n)/R;fr=f+(h-f)*(1-np.exp(-t/.022));return norm(np.sin(2*np.pi*np.cumsum(fr)/R)*np.exp(-t/.026)*np.minimum(1,t/.002),v)
def tic(v=.2):
    n=int(.03*R);t=np.arange(n)/R;return norm(np.sin(2*np.pi*3100*t)*np.exp(-t/.0016)+.8*bp(rng.normal(size=n),1500,5000)*np.exp(-t/.0018),v*rng.uniform(.8,1))
def golpe(v=.5):
    n=int(.22*R);t=np.arange(n)/R;f=70+110*np.exp(-t/.03);return norm(np.sin(2*np.pi*np.cumsum(f)/R)*np.exp(-t/.055)+.25*bp(rng.normal(size=n),300,1800)*np.exp(-t/.01),v)
def brillo(v=.22):
    o=np.zeros(int(.9*R))
    for k,f in enumerate((1568,2093,2637,3136)):
        n=int(.6*R);t=np.arange(n)/R;i=int(k*.055*R);o[i:i+n]+=np.sin(2*np.pi*f*t)*np.exp(-t/.13)*np.minimum(1,t/.002)
    return norm(o,v)
def papel(v=.28,d=.26):
    n=int(d*R);u=np.arange(n)/n;g=np.repeat(rng.uniform(.3,1,n//400+1),400)[:n];return norm(bp(rng.normal(size=n),1500,7500)*lfilter([.02],[1,-.98],g)*np.sin(np.pi*u**.6)**1.5,v)
def desliza(d,v=.13):
    o=np.zeros(int((d+.1)*R));n=max(4,int(d*6))
    for q in range(n):
        u=(q+.5)/n;x=sq(u/2) if u<.5 else 1-sq((1-u)/2);i=int(x*d*R);k=tic(v);o[i:i+len(k)]+=k
    return o
def armar(sal,vid,durs,ev):
    ini=[];o=0
    for d in durs:ini.append(o);o+=d/30-.3
    T=o+.3;w=np.zeros((int(T*R)+R,2))
    def pon(t,x,p=0):
        i=int(t*R);j=min(len(w),i+len(x));x=x[:j-i];w[i:j,0]+=x*sq((1-p)/2)*1.414;w[i:j,1]+=x*sq((1+p)/2)*1.414
    for k,s in enumerate(ini):
        if k==len(ini)-1:pon(s-.08,whoosh(.5,300,1900,.26))
        elif k:pon(s+.2,pop(.2,360+30*(k%3),760+60*(k%3)))
        for t,x,*p in ev(k):pon(s+t,x,*(p or [0]))
    w=w[:int(T*R)];r=int(.021*R);z=w.copy()
    for g,a in((r,.10),(int(.037*R),.07),(int(.059*R),.04)):z[g:]+=w[:-g,::-1]*a
    z=np.tanh(z*1.15);z*=.8/np.abs(z).max();h=wave.open('sfx.wav','wb');h.setnchannels(2);h.setsampwidth(2);h.setframerate(R);h.writeframes((z*32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',vid,'-i','sfx.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart',sal],check=True);print(sal,round(T,2),[round(x,2) for x in ini])
inicio=lambda:[(.02,whoosh(.55,300,1900,.26)),(.2,pop(.3)),(.36,pop(.3,500,1100)),(.62,golpe(.28))]
fin=lambda:[(.2,pop(.28)),(.36,pop(.28,500,1100)),(.62,golpe(.25)),(.8,brillo())]
def app(k):
    return [inicio,lambda:[(1.1,desliza(2))],
     lambda:[(.9,click())]+[(1.2+.075*(i+1),tecla()) for i in range(14)]+[(2.33,pop(.28)),(3.5,click()),(3.62,brillo(.2))],
     lambda:[(1.2,desliza(1.6))],
     lambda:[(1.3,click()),(1.38,pop(.32)),(2,desliza(1)),(3.6,click()),(3.68,pop(.24)),(4.6,click()),(4.68,pop(.34,600,1300))],
     lambda:[(1.3,click()),(2.5,golpe(.32))]+[(x,tic(.12)) for x in(3.3,4.3)],fin][k]()
def sitio(k):
    def maq():
        l=[(1.05,click())]
        for i in range(1,15): # 14 dientes, con la misma curva de la manivela
            q=i/14;u=sq(q/2) if q<.5 else 1-sq((1-q)/2);l.append((1.05+1.25*u,tic(.26)))
        for i in range(26):t=rng.uniform(1.15,2.7);l.append((t,tecla(.09),rng.uniform(-.6,.6)))
        return l+[(2.76,golpe(.55)),(3.52,brillo(.24)),(4.2,desliza(.7))]
    return [inicio,lambda:[x for t in(1.15,2.25,3.25) for x in((t,click()),)],lambda:[(.9,desliza(2.6))],maq,
     lambda:[(.9,desliza(1)),(2.2,desliza(.5)),(3.15,click())]+[(3.45+.09*i,pop(.2,380+40*i,850+60*i),(-1)**i*.35) for i in range(4)],
     lambda:[x for t in(1.15,2.25) for x in((t,click()),)],
     lambda:[x for t in(1.15,2.15,3.15) for x in((t,click()),(t+.06,papel(.13,.16),.3))],fin][k]()
armar('patito-app-video-efectos.mp4','vid/patito-app-video.mp4',[84,108,138,102,162,150,108],app)
subprocess.run(['cp','sfx.wav','a.wav'])
armar('patito-sitio-video-efectos.mp4','sit/patito-sitio-video.mp4',[84,120,114,192,150,102,120,114],sitio)

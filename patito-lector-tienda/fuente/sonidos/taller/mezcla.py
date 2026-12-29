# Arma lluvia.mp3 y cafe.mp3. Uso: mezcla.py <carpeta npm con los paquetes> <salida>
import subprocess,sys,numpy as np
from scipy import signal
R=sys.argv[1]+'/sounds-for-focus/package/audio/';OUT=sys.argv[2]+'/';sr=44100;rng=np.random.default_rng(7)
def lee(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',R+f,'-ac','2','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout,'f4').reshape(-1,2).astype(float)
def filt(x,t,f,o=2):return signal.sosfiltfilt(signal.butter(o,f,t,fs=sr,output='sos'),x,axis=0)
def vuelta(x,n):
    m=len(x)-n;u=np.linspace(0,np.pi/2,m)[:,None];y=x[:n].copy();y[:m]=x[:m]*np.sin(u)+x[n:n+m]*np.cos(u);return y
def rms(x):return np.sqrt((x**2).mean())
def guarda(n,x,kb,nivel):
    x=x*nivel/rms(x);p=np.abs(x).max()
    if p>.8:x=np.where(np.abs(x)>.55,np.sign(x)*(.55+.3*np.tanh((np.abs(x)-.55)/.3)),x)
    a=int(.5*sr);y=np.concatenate([x[-a:],x,x[:a]]) # medio segundo de más a cada lado: la app repite solo el centro
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(sr),'-ac','2','-i','-','-c:a','libmp3lame','-b:a',kb,OUT+n+'.mp3'],input=y.astype('f4').tobytes(),check=True)
    print(n,'dura',len(x)/sr,'rms',round(rms(x),3),'pico',round(np.abs(x).max(),2),'salto',np.abs(x[0]-x[-1]).max().round(3));return x
# ---- lluvia: la grabación tal cual, con menos retumbe y un brillo suave
ll=lee('rain/rain-on-window.mp3');ll=filt(ll,'highpass',110);ll=ll-.45*filt(ll,'lowpass',420,1)+.35*filt(ll,'highpass',2500,1)
ll=vuelta(ll,int(30*sr));guarda('lluvia',ll,'112k',.085)
# ---- melodía lofi: 16 compases a 72, original
bpm=72;b=60/bpm;L=int(round(64*b*sr));T=L/sr
def cero():return np.zeros((L,2))
def pone(dst,s,t,pan=.5):
    i=(int(t*sr)+np.arange(len(s)))%L;np.add.at(dst[:,0],i,s*np.cos(pan*np.pi/2)*1.41);np.add.at(dst[:,1],i,s*np.sin(pan*np.pi/2)*1.41)
hz=lambda m:440*2**((m-69)/12)
def tecla(m,d,v):
    t=np.arange(int((d+1.6)*sr))/sr;f=hz(m);e=np.exp(-t*(.8+m/110))*np.minimum(1,t/.006);s=np.sin(2*np.pi*f*t+ .55*v*np.exp(-t*5)*np.sin(2*np.pi*f*t)+.10*np.exp(-t*14)*np.sin(2*np.pi*f*7*t))+.18*np.exp(-t*2)*np.sin(4*np.pi*f*t)
    return v*s*e*np.where(t<d,1,np.exp(-(t-d)*5))
def campana(m,d,v):
    t=np.arange(int((d+1.8)*sr))/sr;f=hz(m);return v*np.minimum(1,t/.012)*np.exp(-t*2.1)*(np.sin(2*np.pi*f*t*(1)+.02*np.sin(2*np.pi*4.6*t))+.12*np.exp(-t*6)*np.sin(8*np.pi*f*t))
def bajo(m,d,v):
    t=np.arange(int((d+.25)*sr))/sr;f=hz(m);return v*np.minimum(1,t/.015)*np.exp(-t*.9)*np.where(t<d,1,np.exp(-(t-d)*18))*(np.sin(2*np.pi*f*t)+.22*np.sin(4*np.pi*f*t))
AC=[([53,57,60,64,67],41),([52,55,59,62],40),([50,53,57,60,64],38),([48,52,55,59,62],36),([53,57,60,64],41),([52,56,59,62],40),([57,60,64,67,71],45),([55,58,62,65],43)]
piano,mel,baj,bat=cero(),cero(),cero(),cero()
for c in range(16):
    n,r=AC[c%8];t0=c*4*b
    for beat,d,v in((0,2.3,.30),(2.5,1.2,.20)):
        for k,m in enumerate(q for q in n if q>=52):pone(piano,tecla(m,d*b,v*(.85+.3*rng.random())),t0+beat*b+k*.017+rng.random()*.008,.35+.3*k/len(n))
    for beat,d,m in((0,1.4,r),(1.75,.6,r),(2.5,1.2,r+7 if c%2 else r)):pone(baj,bajo(m,d*b,.5),t0+beat*b)
    sw=.16*b
    for beat in((0,2.5) if c%2==0 else (0,1.75,2.5)):
        t=np.arange(int(.35*sr))/sr;pone(bat,.62*np.exp(-t*13)*np.sin(2*np.pi*(46*t+2.6*(1-np.exp(-t*28)))),t0+beat*b)
    for beat in(1,3):
        t=np.arange(int(.22*sr))/sr;w=rng.standard_normal(len(t));w=signal.sosfilt(signal.butter(2,[700,3800],'bandpass',fs=sr,output='sos'),w);pone(bat,.26*w*np.exp(-t*24)*np.minimum(1,t/.002)+.10*np.sin(2*np.pi*185*t)*np.exp(-t*28),t0+beat*b+.012)
    for h in range(8):
        t=np.arange(int(.06*sr))/sr;w=signal.sosfilt(signal.butter(2,6000,'highpass',fs=sr,output='sos'),rng.standard_normal(len(t)));pone(bat,(.055 if h%2 else .035)*w*np.exp(-t*85),t0+h*.5*b+(sw if h%2 else 0)+rng.random()*.006,.6)
ME={1:[(1,76,1),(2.66,74,.6),(3.33,71,1)],3:[(1.5,72,.8),(2.66,74,.6),(3.33,67,1.6)],5:[(1,71,.8),(2,74,.6),(2.66,76,1.4)],7:[(.66,74,.6),(1.33,72,.6),(2.66,70,1.6)],9:[(.66,79,.8),(2,76,.6),(2.66,74,1.4)],11:[(1,76,.6),(1.66,74,.6),(2.66,72,1.6)],13:[(1.33,71,.8),(2.66,68,1.4)],14:[(1,72,.6),(1.66,76,.6),(2.66,79,1.6)]}
for c,ns in ME.items():
    for beat,m,d in ns:pone(mel,campana(m,d*b,.17),(c*4+beat)*b,.62)
# sala: eco corto y suave, en círculo para que la vuelta calce
def sala(x,seg,ag):
    n=int(seg*sr);h=np.stack([rng.standard_normal(n) for _ in(0,1)],1)*np.exp(-np.linspace(0,6.5,n))[:,None];h=signal.sosfilt(signal.butter(1,ag,'lowpass',fs=sr,output='sos'),h,axis=0);h/=np.sqrt((h**2).sum(0));N=len(x)
    return np.stack([np.fft.irfft(np.fft.rfft(x[:,k])*np.fft.rfft(h[:,k],N),N) for k in(0,1)],1)
mu=piano*.9+mel+sala(piano*.5+mel,1.7,2600)*.35;duck=np.ones(L)
for c in range(16):
    for beat in(0,2.5):i=(int((c*4+beat)*b*sr)+np.arange(int(.3*sr)))%L;duck[i]=np.minimum(duck[i],1-.22*np.exp(-np.linspace(0,5,len(i))))
mu=mu*duck[:,None]+baj*.4+bat*.62
t=np.arange(L)/sr;w=.0016*np.sin(2*np.pi*round(.55*T)/T*t)+.00022*np.sin(2*np.pi*round(5.2*T)/T*t) # vaivén de casete
ix=(np.arange(L)+w*sr)%L;i0=ix.astype(int);fr=(ix-i0)[:,None];mu=mu[i0]*(1-fr)+mu[(i0+1)%L]*fr
tri=lambda x,ty,f,o=2:filt(np.concatenate([x]*3),ty,f,o)[len(x):2*len(x)]
mu=tri(mu,'lowpass',3300);mu=np.tanh(mu*1.1)/1.1
cr=np.zeros((L,2))
for _ in range(int(T*5)):
    n=int(.004*sr);pone(cr,rng.standard_normal(n)*np.exp(-np.linspace(0,7,n))*rng.random()**3*.10,rng.random()*T,rng.random())
mu+=tri(cr,'lowpass',5500)
# ---- cafetería: conversaciones y tazas, a la distancia
bar=lee('places/crowded-bar.mp3');cf=lee('places/cafe.mp3')
def sinpitos(x,n):
    # quita zumbidos fijos: líneas angostas que sobresalen en el promedio de toda la grabación
    f,P=signal.welch(x.mean(1),sr,nperseg=32768);d=10*np.log10(P+1e-20);m=signal.medfilt(d,61);k=[i for i in range(1,len(f)-1) if 250<f[i]<6000 and d[i]-m[i]>5 and d[i]==d[max(0,i-20):i+21].max()]
    for i in k:x=signal.filtfilt(*signal.iirnotch(f[i],f[i]/14,sr),x,axis=0)
    print(n,'zumbidos quitados',[(round(f[i]),round(d[i]-m[i])) for i in k]);return x
bar=sinpitos(bar,'bar');cf=sinpitos(cf,'cafe')
def pareja(x):
    e=np.sqrt(tri2(np.abs(x).mean(1)**2,1.2));return x*(np.median(e)/np.maximum(e,1e-5))[:,None]**.6
def tri2(e,s):n=int(s*sr);k=np.hanning(n);return signal.fftconvolve(e,k/k.sum(),'same').clip(1e-12)
bar=vuelta(pareja(filt(filt(bar,'highpass',170),'lowpass',2300,1)),L);bar=bar*.62+sala(bar,1.1,2200)*.5
k0=int(60*sr);cf=vuelta(pareja(filt(filt(cf[k0:k0+L+4*sr],'highpass',220),'lowpass',3800,1)),L)
amb=bar/rms(bar)+.5*cf/rms(cf);oye=lambda x:rms(filt(x,'highpass',300));mz=amb/oye(amb)*.85+mu/oye(mu)
print('se oye en celular: voces/música dB',round(20*np.log10(oye(amb/oye(amb)*.85)/1),1))
guarda('musica_sola',mu,'96k',.085);guarda('cafe',mz,'112k',.085)

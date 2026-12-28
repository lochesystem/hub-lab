"""Sons isolados do projeto O Sino da Vazante e variações para Caçada."""
from pathlib import Path
import json
import numpy as np
from scipy.signal import butter,sosfilt
rng=np.random.default_rng(439)
R=44100
track=np.zeros((R*12,2))
def noise(t,lo=200,hi=3000):
 a=sosfilt(butter(2,[lo,hi],btype='bandpass',fs=R,output='sos'),rng.normal(size=len(t)))
 return a/(np.std(a)+.00001)
def put(s,wav,x=160,vol=1):
 n=int(s*R);w=wav[:max(0,len(track)-n)]*vol
 if not len(w):return
 pan=(x-160)/370
 track[n:n+len(w),0]+=w*(.76-pan);track[n:n+len(w),1]+=w*(.76+pan)
def time(d):return np.arange(round(R*d))/R
def tone(t,f):return np.sin(2*np.pi*f*t)
def swoosh(s,x,vol=1,d=.26):
 t=time(d);q=t/d
 put(s,(noise(t,130,960)*.125+noise(t,700,4600)*.049)*np.sin(np.pi*q)**3+.04*tone(t,950-420*q)*np.sin(np.pi*q)**4,x,vol)
def bell(s,x,vol=.25,f=229,d=2.4):
 t=time(d);y=t*0
 for n,k in enumerate([1,2.04,2.77,4.23,5.62,7.12,8.9]):
  y+=tone(t,f*k)*np.exp(-(2+n*1.35)*t/d)/(1+n*.36)
 put(s,y*np.minimum(1,t*500)*np.minimum(1,(d-t)*15)*.38,x,vol)
def thump(s,x,vol=1):
 t=time(.54)
 put(s,.51*np.sin(2*np.pi*(56*t-3*np.exp(-42*t)))*np.exp(-10*t)+.23*noise(t,45,640)*np.exp(-15*t)+.19*noise(t,1200,7200)*np.exp(-58*t),x,vol)
def step(s,x,v):
 t=time(.095)
 put(s,(.16*noise(t,230,1850)+.18*tone(t,148)+.065*noise(t,2500,5700))*np.exp(-52*t),x,v)
def bark(s,x):
 t=time(.21)
 freq=np.cumsum(360+180*np.sin(t*22)+20*noise(t,60,240))/R
 put(s,np.tanh(2*(tone(freq,1)+tone(freq,2)*.53+noise(t,560,1550)*.45))*np.exp(-11*t)*np.minimum(1,t*150),x,.26)
from scipy.signal import resample_poly
swoosh(0,160,1,.21)
thump(.3,160,.72)
bell(.3,160,.22,440,.75)
thump(1.1,160,1.22)
bell(1.7,160,.38,651,1.15)
thump(1.7,160,.51)
step(2.9,160,.53)
swoosh(3.1,160,.46)
thump(3.45,160,.42)
thump(4.05,160,1)
bell(4.05,160,.36,151,1.1)
bell(4.14,160,.16,302,.86)
swoosh(5.2,160,1.3,.25)
t=time(.48)
put(5.24,noise(t,175,7000)*np.exp(-14*t)*.22+noise(t,43,176)*.17*np.exp(-5*t))
bark(5.8,160)
swoosh(6.1,160,.85,.19)
bell(6.4,160,.17,760,.35)
swoosh(6.8,160,.95,.16)
t=time(.28)
put(6.8,(.27*tone(t,197)+.16*tone(t,396)+.13*noise(t,1600,6800))*np.exp(-25*t))
bell(7.15,160,.24,360,.45)
swoosh(7.65,160,.62,.13)
bell(7.65,160,.105,880,.19)
times=[0,.3,1.1,1.7,2.9,3.1,3.45,4.05,5.2,5.8,6.1,6.4,6.8,7.15,7.65,7.9]
keys='swing hit damage parry step jump land break dash growl lunge wing arrow ok guard'.split()
out=Path('experiments/cacada')
clips={}
audio=resample_poly(np.tanh(track[:,0]*1.54)*.86,80,147)
for k,a,b in zip(keys,times,times[1:]):
 clips[k]=[a,round(b-a,3)]
 audio[round(b*24000)-360:round(b*24000)]*=np.linspace(1,0,360)
(out/'pulso.json').write_text(json.dumps(clips,indent=2)+'\n')
(audio[:round(times[-1]*24000)]*32767).astype('<i2').tofile(out/'pulso.pcm')

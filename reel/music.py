"""Bespoke 120 bpm chiptune score, 10 bars at 48 kHz."""
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io.wavfile import read,write
from pathlib import Path
import os
os.chdir(Path(__file__).resolve().parent)
S=48000
M=S*20
r=np.random.default_rng(717)
mix=np.zeros((M,2)); lead=mix.copy(); bits=mix.copy(); kit=mix.copy()
tau=np.pi*2
def hz(p):
    if isinstance(p,str):
        p='C D EF G A B'.index(p[0])+12*(1+int(p[-1]))+('#' in p)
    return 440*2**((p-69)/12)
def put(bus,start,wav,amp=1,pan=0):
    a=round(start*S)
    n=min(M-a,len(wav))
    if n<=0:return
    bus[a:a+n]+=amp*wav[:n,None]*np.sqrt([1-pan,1+pan])
def noise(t,frq):
    return sosfilt(butter(2,frq,fs=S,output='sos',btype='highpass'),r.standard_normal(len(t)))
def tone(start,note,dur,amp,patch,pan=0):
    f=hz(note)
    t=np.arange(round(S*(dur+.045)))/S
    # Short amplitude ramps retain the crisp attack without clicks.
    env=np.minimum(1,t/.0035)*np.exp(-np.maximum(t-dur,0)/.008)
    phase=t*f
    if patch=='lead':
        phase+=.0039*f/36*np.sin(tau*5.7*t)*np.minimum(t/.2,1)-.08*np.exp(-t/.014)
        env*=.67+.33*np.exp(-t/.045)
        width=.255+.08*np.sin(t*13)
        # Additive synthesis keeps the pulse train below Nyquist.
        v=sum(2*np.sin(np.pi*k*width)/(np.pi*k)*np.cos(k*tau*phase) for k in range(1,min(12,int(11500/f))))
        put(lead,start,v*env,amp,pan)
    if patch=='arp':
        v=sum(np.sin(k*tau*phase)/k for k in (1,3,5,7))
        put(bits,start,v*env*np.exp(-t/.088),amp,pan)
    if patch=='bass':
        ph=phase%1
        tri=4*abs(ph-.5)-1
        v=.74*tri+.21*np.sin(2*tau*phase)+.17*np.cos(3*tau*phase)
        put(bits,start,v*env*(.66+.34*np.exp(-t/.06)),amp)
    if patch=='glint':
        v=np.sin(tau*phase)+.2*np.sin(2*tau*phase)
        put(lead,start,v*env*np.exp(-t/.095),amp,pan)
def line(bar,notation,amp=.245):
    for k,token in enumerate(notation.split()):
        step,n,l=token.split('/')
        tone(bar*2+.125*float(step),n,.125*float(l)-.03,amp,'lead',.055*(-1)**k)
# The opening three notes turn into the chord of the course's success chime.
line(0,'0/E5/2 2/G5/1 3/C6/3 7/B5/1 8/G5/2 11/D5/1 12/E5/2 14/G5/1')
line(1,'0/D5/2 3/G5/1 4/A5/2 6/G5/1 8/D5/2 10/B4/1 11/D5/1 14/G4/2',.18)
line(2,'0/C5/3 9/G4/1 10/E5/2 12/G5/2 14/C6/2')
line(3,'0/A5/2 2/F5/2 4/D5/2 6/E5/2 8/F5/2 11/E5/1 12/D5/3')
line(4,'0/C5/2 2/F5/1 3/A5/3 6/C6/2 8/A5/2 10/G5/1 12/E5/2 14/F5/2')
line(5,'0/D5/1 2/G5/1 4/B5/2 6/D6/1 7/B5/1 8/A5/3 11/G5/1 12/D5/1 13/E5/1 14/G5/2')
line(6,'0/E5/2 2/G5/1 3/C6/3 7/E6/1 8/C6/2 10/A5/1 12/G5/2 14/E5/1')
line(7,'0/F5/2 2/A5/1 3/C6/2 6/A5/1 7/F5/1 8/C5/2 11/F5/1 12/A5/2 14/C6/1')
line(8,'0/B5/2 2/G5/2 4/D5/1 6/G5/1 7/A5/1 8/B5/2 10/D6/2 12/B5/1 13/A5/1 14/G5/2')
line(9,'0/E5/2 2/G5/1 3/C6/6',.255)
chords=[(36,[60,64,67,74]),(35,[59,62,67,69]),(36,[60,64,67,72]),(38,[62,65,69,72]),(41,[60,64,65,69]),(31,[59,62,67,69]),(33,[57,60,64,67]),(41,[57,60,64,65]),(31,[59,62,65,69]),(36,[60,64,67,74])]
for bar,(root,chord) in enumerate(chords):
    base=bar*2
    for j in range(16):
        if bar==9 and j>=9:break
        if bar==2 and 3<=j<=7:continue
        m=[0,1,2,3,2,1,3,2,0,1,2,1,2,3,1,2][j]
        tone(base+.125*j,chord[m],.088,.064 if bar not in(1,2) else .05,'arp',.38 if j%2 else -.38)
    for j,n,d in ([(0,0,3),(3,12,1),(4,0,2),(7,7,1),(8,0,3),(11,12,1),(12,7,2),(14,12,1)] if bar<9 else [(0,0,3),(3,12,2),(5,0,5)]):
        tone(base+j*.125,root+n,d*.125-.022,.24,'bass')
    for j in ([0,3] if bar==9 else [0,6,8,11] if bar%2==0 else [0,3,8,10]):
        t=np.arange(int(S*.34))/S
        kick=np.sin(tau*(55*t+2.55*(1-np.exp(-t/.017))))*np.exp(-t/.085)*np.minimum(t/.001,1)
        put(kit,base+j*.125,kick+.035*noise(t,6500)*np.exp(-t/.011),.38)
    if bar==9:continue
    for j in ([4,12,14,15] if bar==8 else [4,12]):
        t=np.arange(int(S*.2))/S
        snap=.5*np.sin(tau*(185*t+.42*(1-np.exp(-t/.006))))*np.exp(-t/.046)
        n=noise(t,1500);n=np.repeat(n[::3],3)
        put(kit,base+j*.125,snap+n*.52*np.exp(-t/.04),.18 if j<=12 else .106)
    for j in (range(0,16,2) if bar!=5 else [0,2,4,6,7,8,10,12,13,14,15]):
        t=np.arange(S//5)/S
        hat=noise(t,7600)*np.exp(-t/(.048 if j==14 else .015))
        put(kit,base+j*.125,hat,.038 if j%4==0 else .065,.23 if j%4 else -.25)
# Fast little pickup glissandi at the cuts.
for when,notes in [(1.75,[72,76,79,83]),(5.75,[67,72,76,79]),(10.25,[62,67,71,74]),(17.75,[67,71,74,79]),(19,[79,84,88,91])]:
    for j,n in enumerate(notes):tone(when+j/16,n,.09,.103,'glint',-.48+.32*j)
for j in range(18):
    t=np.arange(1200)/S
    put(kit,(73+j*2.55)/30,(.4*noise(t,3300)+.6*np.sin(tau*(850+140*(j%3))*t))*np.exp(-t/.006),.084,.23)
for tm in [0,2,6,8.5,12,14,16,18]:
    t=np.arange(16000)/S
    put(kit,tm,noise(t,5800)*np.exp(-t/.083),.062,.12)
rate,chime=read('../Success chime.wav')
assert rate==S
put(mix,4.5,chime.astype(float)/32768,1.65)
def delay(a,seconds,amp):
    n=int(S*seconds)
    mix[n:]+=amp*a[:-n,::-1]
delay(lead,.1875,.18);delay(lead,.375,.11);delay(bits,.125,.04)
pulse=(np.arange(M)/S)%0.5
mix+=kit+(lead+bits)*(.77+.23*(1-np.exp(-pulse[:,None]/.065)))
mix=sosfilt(butter(2,38,fs=S,btype='highpass',output='sos'),mix,axis=0)
mix=sosfilt(butter(2,12400,fs=S,btype='lowpass',output='sos'),mix,axis=0)
mix=np.tanh(mix*1.65)*.91
mix[:125]*=np.linspace(0,1,125)[:,None]
mix[-24000:]*=np.linspace(1,0,24000)[:,None]
print('rms dB',20*np.log10(np.sqrt(np.mean(mix**2))))
write('music.wav',S,np.round(mix*32767).astype(np.int16))

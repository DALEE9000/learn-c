"""Learn C — 600 frames, 48 kHz. Run from the course folder after rendering."""
from pathlib import Path
import math, os, subprocess, sys, json, re
from functools import lru_cache
import imageio_ffmpeg
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
import numpy as np
os.chdir(Path(__file__).resolve().parent)
ff=imageio_ffmpeg.get_ffmpeg_exe()
S=1080
W=(S,S)
PAPER='#FAF8F0'
WHITE='#FFFDF6'
MINT='#6AFFBF'
GREEN='#00684E'
INK='#10252E'
LIME='#ADFFD7'
HOT='#FFAD67'
MONO='consolab'
BODY='georgia'
fans=json.loads(Path('heat.json').read_text())
def cut(x):return max(0,min(x,1))
def ease(x):return .5-.5*math.cos(math.pi*cut(x))
def pop(x):return 1-(1-cut(x))**3
def lerp(a,b,k):return a+(b-a)*k
@lru_cache(None)
def font(face,size):return ImageFont.truetype('C:/Windows/Fonts/'+face+'.ttf',round(size))
def length(s,face,size,gap=0):
    f=font(face,size)
    return sum(f.getlength(c) for c in s)+gap*(len(s)-1)
def write(d,x,y,s,size,color=WHITE,face=BODY,gap=0,align='left'):
    f=font(face,size)
    if align!='left':x-=length(s,face,size,gap)*(1 if align=='right' else .5)
    for c in s:
        d.text((round(x),round(y)),c,fill=color,font=f,anchor='ls')
        x+=f.getlength(c)+gap
    return x-gap
def logo(d,x,y,size,dark=True,center=False):
    face='georgiab';it='georgiaz';gap=-.057*size
    width=length('Learn',face,size,gap)+size*.19+length('C',it,size)
    if center:x-=width/2
    end=write(d,x,y,'Learn',size,WHITE if dark else INK,face,gap)
    write(d,end+size*.19,y,'C',size,MINT if dark else GREEN,it)
def meter(d,no,x=895,y=97,ink=MINT):
    for j in range(8):
        h=2+round((1+math.sin((no/30)*16+j*1.14+math.cos(j*2+no*.5)))*1.49)
        for i in range(h):d.rectangle((x+15*j,y-i*10,x+15*j+10,y+6-i*10),ink)
def label(d,t,n,ink=MINT):
    d.rectangle((68,76,84,92),ink)
    write(d,103,97,t,33,ink,MONO,2)
    meter(d,n,ink=ink)
@lru_cache(None)
def shade(top,bottom):
    fy=np.linspace(0,1,S)
    g=(np.clip(1-fy/top,0,1)**1.45*.92 if top else 0)+(np.clip(1-(1-fy)/bottom,0,1)**1.7*.91 if bottom else 0)
    g=np.clip(g[:,None]+.08*np.abs(np.linspace(-1,1,S)[None,:])**3,0,.97)
    return Image.fromarray((g*255).astype(np.uint8))
def photo(key,i,top,bottom):
    a=Image.open('frames/'+key+str(i)+'.jpg').convert('RGB')
    a=ImageEnhance.Color(a).enhance(1.13)
    a=Image.composite(Image.new('RGB',W,'#031317'),a,shade(top,bottom))
    return a,ImageDraw.Draw(a)
def hero(j):
    a,d=photo('hero',j,.59,.18)
    delta=int(23*(1-pop(j/10)))
    logo(d,56,193+delta,178)
    meter(d,j,887,108)
    x=write(d,67,278+delta,'From ',61,WHITE,'georgia',-1.5)
    x=write(d,x+1,277+delta,'printf',63,MINT,'consola',-2)
    write(d,x,278+delta,' to CUDA.',61,WHITE,'georgia',-1.5)
    return a
def pulse_pointer(im,rel,x,y,pressed):
    over=Image.new('RGBA',W)
    dr=ImageDraw.Draw(over)
    if pressed:
        rr=19+rel*7
        dr.ellipse((x-rr,y-rr,x+rr,y+rr),outline=(119,255,200,round(255*(1-cut(rel/9)))),width=6)
    c=1-.17*math.sin(math.pi*cut(rel/6))
    pts=[(x+round(c*i),y+round(c*j)) for i,j in [(0,0),(1,53),(15,39),(26,62),(38,56),(27,34),(48,34)]]
    dr.polygon(pts,fill=WHITE)
    dr.line(pts+[pts[0]],fill='#071827',width=4,joint='curve')
    im.paste(over,(0,0),over)
@lru_cache(4)
def ui_frame(s):
    return Image.open('ui/'+s+'.png').convert('RGB')
def ui(j):
    if j>=75:
        x=j-75
        f=ui_frame('win'+str(x))
        zoom=1+.115*pop(x/11)+.035*x/45
        center=(.50,.50)
    else:
        k=sum(j>=round(13+q*2.55) for q in range(18))
        f=ui_frame(str(k) if j<65 else 'hover')
        zoom=1
        center=(.42,.70)
        if 13<=j<60:
            u=(j-13)/47
            side=(324-u*11)*f.width/560
            left=f.width*30/560
            top=f.width*286/560
            height=f.width*192/560
            a=Image.new('RGB',W,'#11151E')
            shot=f.resize((S,round(height*S/side)),Image.Resampling.LANCZOS,box=(left,top,left+side,top+height))
            a.paste(shot,(0,222))
            d=ImageDraw.Draw(a)
            label(d,'CHALLENGE  2 / 2',j)
            d.line((68,152,1008,152),'#344149',2)
            write(d,68,977,'main.c',42,'#95AAC4',MONO)
            return a
    side=f.width/zoom
    left=(f.width-side)*center[0]
    top=(f.width-side)*center[1]
    a=f.resize(W,Image.Resampling.LANCZOS,box=(left,top,left+side,top+side))
    if 60<=j<75:
        u=pop((j-60)/7)
        pulse_pointer(a,max(0,j-68),round(lerp(1130,893,u)),round(lerp(779,997,u)-22*math.sin(u*math.pi)),j>=68)
    return a
def terminal(j):
    a,d=photo('terminal',j,.58,.095)
    off=round(21*(1-pop(j/8)))
    label(d,'SERIAL OUTPUT',j)
    write(d,61,189+off,'Trace each byte.',91,WHITE,BODY,-3)
    k=j//15
    for i,c in enumerate('READY'):
        col=MINT if i==k else WHITE
        x=69+i*52
        write(d,x,266+off,c,58,col,MONO)
        if i==k:d.rectangle((x,277+off,x+32,283+off),MINT)
    write(d,369,263+off,'0b'+format(ord('READY'[k]),'08b'),45,MINT,MONO,3)
    return a
def gauge(d,x,y,val,units,amount,ink):
    end=write(d,x,y,str(val),72,WHITE,MONO,-3)
    write(d,end+12,y,units,40,ink,MONO)
    for m in range(30):
        xx=x+4+14*m
        d.rectangle((xx,y+29,xx+9,y+47),ink if m<round(amount*30) else '#385158')
def thermal(j):
    a,d=photo('fan',j,.46,.36)
    f=fans[j];boost=f['boost']
    col=HOT if boost else MINT
    label(d,'PHYSICS PLAYGROUND',j,col)
    write(d,61,189+round(15*(1-pop((j-61 if boost else j)/7))),'Thermal boost.' if boost else 'Restricted airflow.',85,WHITE,BODY,-3)
    gauge(d,64,962,round(f['heat']),'°C',f['heat']/100,HOT)
    gauge(d,585,962,format(round(f['spin']*2400),','),'RPM',f['spin'],MINT)
    return a
def code(d,src,y):
    size=min(47,round(46*940/length(src,MONO,46)))
    x=67
    for token in re.findall(r'[a-zA-Z_]+|[0-9]+u?|.',src):
        color='#87C9FA' if token=='unsigned' else '#FFCE82' if token[0].isdigit() or token=='SHIFT' else MINT if token in ['rd','page','acc','ins','address','left','right'] else WHITE
        x=write(d,x,y,token,size,color,MONO)
def project(key,j):
    a,d=photo(key,j,.46,.348)
    number,title,src={
     'cpu':(16,'ARM Thumb decoder','unsigned rd = (ins >> 8) & 7u;'),
     'ram':(18,'Virtual memory','unsigned page = address >> SHIFT;'),
     'gpu':(20,'CUDA tile lab','acc[y][x] += left[y][k] * right[k][x];')
    }[key]
    label(d,'PROJECT  '+str(number)+' / 20',j)
    write(d,61,206+int(23*(1-pop(j/9))),title,91,WHITE,BODY,-3.4)
    code(d,src,984+int(22*(1-pop(j/9))))
    return a

def chip(d,x,y,step,j):
    def rect(x1,y1,x2,y2,ink):
        d.rectangle((x+x1*step,y+y1*step,x+(x2+1)*step-1,y+(y2+1)*step-1),ink)
    for axis in [-1,1]:
        for k in range(-6,7,3):
            rect(k,axis*10-1,k,axis*10+1,INK)
            rect(axis*10-1,k,axis*10+1,k,INK)
    rect(-8,-9,8,9,INK);rect(-9,-8,9,8,INK);rect(-7,-7,7,7,GREEN)
    rect(-6,-6,6,6,INK)
    c=['0111110','1111111','1100011','1100000','1100000','1100000','1100011','1111111','0111110']
    for row,line in enumerate(c):
        for i,bit in enumerate(line):
            if bit=='1':rect(i-3,row-4,i-3,row-4,MINT if row>j%23-3 else WHITE)
    rect(-8,-8,-8,-8,MINT)
def end(j):
    im=Image.new('RGB',W,PAPER)
    d=ImageDraw.Draw(im)
    y=243;unit=10
    for sign in [-1,1]:
        for k in range(-2,3):
            axis=540+sign*110
            x1=540+sign*(194+abs(k)*41)
            y1=y+k*30
            x2=x1+sign*(56+13*abs(k))
            y2=y1+int(math.copysign(56+13*abs(k),k)) if k else y1
            pts=[(axis,y1),(x1,y1),(x2,y2),(540+sign*550,y2)]
            d.line(pts,'#9CBFB3',width=4,joint='curve')
            section=(j*11+74*k)%490
            xpos=axis+section*sign;t=cut((xpos-x1)/(x2-x1))
            ypos=round(lerp(y1,y2,t))
            d.rectangle((xpos-7,ypos-7,xpos+7,ypos+7),GREEN)
    chip(d,535,y-5,10,j)
    logo(d,540,612+int(28*(1-pop(j/8))),192,False,True)
    d.line((95,699,985,699),'#B2C5BD',2)
    for i,(x,n,desc) in enumerate([(201,101,'Chapters'),(540,610,'Challenges'),(879,20,'Projects')]):
        dy=int(29*(1-pop((j-2*i)/8)))
        write(d,x,844+dy,str(n),105,GREEN,'georgia',-5,'center')
        write(d,x,919+dy,desc,45,INK,'seguisb',-1,'center')
        if i<2:d.line((370+i*340,769,370+i*340,923),'#B2C5BD',2)
    return im
def pixels(im,j,next_shot):
    # A brief pixel shutter, in phase with the 16th notes.
    over=ImageDraw.Draw(im)
    for y in range(15):
        for x in range(15):
            speed=1-y/14
            noise=(x*37+y*13+x*y*7)%19/19
            phase=j/7*1.56-speed*.85-noise*.46
            if phase<=0:continue
            if phase>.22:
                box=(72*x,72*y,72*x+72,72*y+72)
                im.paste(next_shot.crop(box),box)
            else:
                over.rectangle((72*x,72*y,72*x+71,72*y+71),MINT if phase>.095 else GREEN)
    return im
def frame(i):
    if i<60:
        a=hero(i)
        return pixels(a,i-52,ui(0)) if i>=53 else a
    if i<180:return ui(i-60)
    if i<255:return terminal(i-180)
    if i<360:return thermal(i-255)
    if i<540:
        a=project(['cpu','ram','gpu'][(i-360)//60],i%60)
        return pixels(a,i-532,end(0)) if i>=533 else a
    return end(i-540)
if __name__=='__main__':
    if '--preview' in sys.argv:
        for i in (0,30,54,66,105,142,182,210,252,287,340,383,439,511,558):
            frame(i).save('proofs/shot'+str(i)+'.png')
    else:
        args=[ff,'-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1080','-r','30','-i','-','-i','music.wav',
             '-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
             '-c:v','libx264','-preset','medium','-crf','16','-maxrate','13M','-bufsize','22M','-g','60','-threads','6',
             '-bsf:v','h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1','-profile:v','high','-level:v','4.1','-c:a','aac','-b:a','192k','-af','volume=-1dB','-ar','48000',
             '-metadata','title=Learn C | From printf to CUDA','-movflags','+faststart','../Learn-C-20s.mp4']
        proc=subprocess.Popen(args,stdin=subprocess.PIPE)
        try:
            for i in range(600):
                a=frame(i)
                if i==24:a.save('../Learn-C-cover.jpg',quality=96,subsampling=0)
                proc.stdin.write(a.tobytes())
                if i%120==0:print(i,flush=True)
        finally:
            proc.stdin.close()
            assert proc.wait()==0

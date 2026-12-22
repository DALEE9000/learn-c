"""Decode and validate the actual delivery file."""
import subprocess as sp, imageio_ffmpeg as ff, os, sys
from pathlib import Path
from PIL import Image,ImageStat
import numpy as np
os.chdir(Path(__file__).resolve().parent)
clip=Path('../Learn-C-20s.mp4')
raw=clip.read_bytes()
assert raw.index(b'moov')<raw.index(b'mdat')
cmd=[ff.get_ffmpeg_exe(),'-hide_banner','-i',str(clip)]
res=sp.run(cmd+['-vf','scale=320:320','-an','-pix_fmt','rgb24','-f','rawvideo','pipe:1'],capture_output=True,check=True)
details=res.stderr.decode(errors='replace')
for line in details.splitlines():
    if any(t in line for t in ('Stream #0:','Duration:','frame=')):print(line.strip())
assert 'Duration: 00:00:20.00' in details and '1080x1080' in details
frames=np.frombuffer(res.stdout,dtype=np.uint8).reshape(-1,320,320,3)
assert len(frames)==600
assert np.min(frames[:,::5,::5].std(axis=(1,2,3)))>15
out=Image.new('RGB',(1280,960))
for i,n in enumerate([19,63,117,147,219,270,346,382,432,496,552,599]):
    out.paste(Image.fromarray(frames[n]),(320*(i%4),320*(i//4)))
out.save('checked.jpg',quality=95)
audio=sp.run(cmd+['-vn','-ac','2','-ar','48000','-f','f32le','pipe:1'],capture_output=True,check=True)
data=np.frombuffer(audio.stdout,'<f4').reshape(-1,2)
assert 20*48000<=len(data)<20*48000+1024
assert np.isfinite(data).all() and abs(data).max()<1
assert (np.std(data[:19*48000].reshape(19,-1),axis=1)>.03).all()
print('Peak',round(20*np.log10(abs(data).max()),2),'dBFS')
print('Verified 600 frames + stereo audio, fast start, size',clip.stat().st_size,'bytes')

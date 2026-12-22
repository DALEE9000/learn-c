import {writeFileSync} from 'node:fs'

// A small chip with the same mint traces and stepped C as the course banner.
const glyph = ['011110','110011','110000','110000','110000','110011','011110']
function pixel(x,y) {
  const a=Math.abs(x-16), b=Math.abs(y-16)
  if (Math.hypot(Math.max(0,a-9),Math.max(0,b-9)) > 7) return 0
  const pins = z=>Math.abs(z-6)<1 || Math.abs(z-2)<1
  if ((pins(a) && b<14 && b>9)||(pins(b) && a<14 && a>9)) return 0x58e6b0
  if (Math.max(a,b)<=10 && Math.max(a,b)>=8) return 0x58e6b0
  if (glyph[Math.floor((y-9)/2)]?.[Math.floor((x-10)/2)]==='1') return 0x91ffce
  return 0x10232b
}
const sizes=[16,24,32,48,64,128,256]
const header=Buffer.alloc(6+16*sizes.length)
header.writeUInt16LE(1,2)
header.writeUInt16LE(sizes.length,4)
let offset=header.length
const images=sizes.map((size,i)=>{
  const data=Buffer.alloc(40+size*size*4+Math.ceil(size/32)*4*size)
  data.writeUInt32LE(40)
  data.writeUInt32LE(size,4)
  data.writeUInt32LE(size*2,8)
  data.writeUInt16LE(1,12)
  data.writeUInt16LE(32,14)
  for (let y=0;y<size;y++) for (let x=0;x<size;x++) {
    const c=pixel((x+.5)*32/size,(size-y-.5)*32/size)
    if (c) data.writeUInt32LE(0xff000000+c,40+4*(y*size+x))
  }
  const pos=6+16*i
  header[pos]=header[pos+1]=size%256
  header.writeUInt16LE(1,pos+4)
  header.writeUInt16LE(32,pos+6)
  header.writeUInt32LE(data.length,pos+8)
  header.writeUInt32LE(offset,pos+12)
  offset+=data.length
  return data
})
writeFileSync('desktop/build/chip.ico',Buffer.concat([header,...images]))

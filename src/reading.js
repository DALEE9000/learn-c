import examples from '../course/examples.json'
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
export function reading(l){
 if(l.id===0)return `<div class="reading">
  <p>Suppose we put two messages in the program. What will you see?</p>
  <pre>printf("Power on");\nprintf("Ready\\n");</pre>
  <p>The console shows <code>Power onReady</code>. The line break in your C file makes the code easier to read. Only a newline in the message moves the output to the next line.</p>
  <p>Try <code>printf("Power on\\n");</code> for the first call. On the next page, you’ll write the second one.</p>
  </div>`
 const {captions,names,rows,lines}=examples[l.id]
 const [first,second]=rows
 const name=i=>'<code>'+safe(names[i])+'</code>'
 const show=(n,i)=>'<code>'+safe(names[i])+' = '+n+'</code>'
 const change=first[1]===second[1]?`${name(1)} stays at ${first[1]}. The change first shows up in ${name(2)}.`:`${name(1)} moves from ${first[1]} to ${second[1]}.`
 return `<div class="reading">
  <p>${safe(captions[0])} Start with ${show(first[0],0)}. ${safe(captions[1])}</p>
  <div class="ledger"><table><thead><tr>${names.map(n=>'<th>'+safe(n)+'</th>').join('')}</tr></thead><tbody>${rows.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')}</tbody></table></div>
  <p>${change} ${safe(captions[2])}</p>
  </div>`
}
export function calculation(l){
 const {lines}=examples[l.id]
 return '<pre>'+safe(lines)+'</pre><p>Read each row from left to right. Change only the first value, then follow it through the two calculations.</p>'
}
// A small copperplate-style drawing printed with the lesson heading.
export function plate(chapter){
 const parts=[],ink='var(--engraving)',paper='var(--bg)'
 const line=(d,color=ink,width=1.25,fill='none')=>parts.push(`<path d="${d}" fill="${fill}" stroke="${color}" stroke-width="${width}" stroke-linejoin="round"/>`)
 const pt=(x,y,z=0)=>[153+(x-y)*1.46,91+(x+y)*.64-z]
 const face=(points,fill,width=1.4)=>line('M'+points.map(a=>pt(...a).join(',')).join('L')+'Z',ink,width,fill)
 const edge=(x,y,u,v,z=0,w=1)=>line('M'+pt(x,y,z)+'L'+pt(u,v,z),ink,w)
 parts.push('<circle cx="210" cy="66" r="60" fill="var(--illustration)"/>')
 for(let i=0;i<12;i++)edge(-28+i*2,42,-8+i*2,42,0,.45)
 for(const side of [0,1]){
  const xy=(x,y,z)=>z==null?(side?[y,x]:[x,y]):(side?[y,x,z]:[x,y,z])
  for(let j=-27;j<=27;j+=6){
   const x=37+(j%4)
   edge(...xy(32,j),...xy(49,j),0,.75)
   face([xy(28,j,6),xy(x,j,6),xy(x+3,j,1),xy(x+7,j,1),xy(x+7,j+2,1),xy(x+3,j+2,1),xy(x,j+2,6),xy(28,j+2,6)],paper,1.1)
   face([xy(x+3,j+2,1),xy(x,j+2,6),xy(x,j+2,4),xy(x+3,j+2,-1)],ink,.65)
  }
 }
 face([[-32,32,2],[32,32,2],[32,32,14],[-32,32,14]],ink)
 face([[32,32,2],[32,-32,2],[32,-32,14],[32,32,14]],paper)
 for(let j=-31;j<32;j+=2)line('M'+pt(32,j,2)+'L'+pt(32,j+2,14),ink,.75)
 face([[-32,-32,14],[32,-32,14],[32,32,14],[-32,32,14]],paper)
 for(let j=-30;j<31;j+=1.6)edge(-30,j,30,j,14,.38)
 face([[-19,-19,15],[19,-19,15],[19,19,15],[-19,19,15]],paper)
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   const x=i*9-17,y=j*9-17
   face([[x,y,16],[x+7,y,16],[x+7,y+7,16],[x,y+7,16]],(i+j+chapter)%4===0?'var(--accent)':ink,.6)
 }
 for(const d of ['M40 47h27l27 13','M208 110l32 17h40','M71 147h-26V127'])line(d,ink,.85)
 parts.push('<circle cx="36" cy="47" r="3" fill="'+ink+'"/><circle cx="283" cy="127" r="3" fill="'+ink+'"/>')
 return '<svg class="art" aria-hidden="true" viewBox="0 0 310 170">'+parts.join('')+'</svg>'
}

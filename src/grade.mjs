// Tokenize before checking the filled regions. A comment or string containing
// the right operator must never count as an operation in the expression.
const tokenPattern = /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\*[\s\S]*?\*\/|\/\/[^\n]*|[A-Za-z_]\w*|(?:0[xX][\da-fA-F']+|0[bB][01']+|(?:\d[\d']*\.?\d*|\.\d+)(?:[Ee][+-]?\d+)?)[uUlLfF]*|>>=|<<=|[-+*/%^&|<>!=]=|&&|\|\||<<|>>|\+\+|--|->|##|\S/g
export const tokens = code => (code.replace(/\\\r?\n/g,'').match(tokenPattern)||[]).filter(t=>!t.startsWith('/*')&&!t.startsWith('//'))
const gap='♦'
const scaffold='Keep the supplied code in place and edit only the TODO. Reset restores the starter. You can try a different program in Playground.'
function capture(l,code){
 const template=tokens(l.starter.replaceAll('/* TODO */',gap)), actual=tokens(code)
 const index=template.findIndex(t=>t.includes(gap))
 if(index<0||template.slice(0,index).some((t,i)=>actual[i]!==t))return null
 const last=template.findLastIndex(t=>t.includes(gap))
 const tail=template.length-1-last, end=actual.length-tail
 if(end<=index||template.slice(last+1).some((t,i)=>actual[end+i]!==t))return null
 const fill=actual.slice(index,end)
 if(template[index]!==gap){
   const [left,right]=template[index].split(gap)
   if(fill.length!==1||!fill[0].startsWith(left)||!fill[0].endsWith(right))return null
 }
 if(index!==last){
   const middle=template.slice(index+1,last)
   const at=fill.findIndex((t,i)=>t===middle[0] && middle.every((v,j)=>fill[i+j]===v))
   if(at<1||at+middle.length>=fill.length)return null
   return [fill.slice(0,at),fill.slice(at+middle.length)]
 }
 return [fill]
}

// Each entry describes concepts, not a canonical answer. A slash between
// alternatives is represented by a colon, so division itself is unambiguous.
const requirements={
 2:'rows * cols',6:'sizeof int',8:'double:float ticks',9:"c - '0'",10:'pos % +',
 11:'pc +=:+',12:'i size &&',14:'!',15:'t >=:<=:>:<',16:'x ?',17:"case 'w' puts break",
 18:"if c '1' n",19:'i <=:<:!=:>=:>',20:"|| c '#'",21:'goto cleanup',22:'x *',
 23:'static',25:'sum n -',26:'x +',28:'saved = EOF',29:'rate =',30:'PIN',
 31:'n -',34:'strlen line',35:'if inside words',36:'a j x >:<',37:'>',38:'mid +',
 39:'s j tmp',40:'n digit *',41:'n %',42:'* p =',43:'& status',45:'sizeof a /',
 46:'[ ]',47:'ports +:&',52:'depth ++:+=:+',53:'strcmp * a b',54:'q -> y',
 55:'offsetof Pair value',56:'e data t',58:'p next',59:'p l',60:'i % +',61:'strcmp keys token',
 62:'m len',63:'sort a i n',70:'x y > < -',71:'n',72:'+',75:'toupper c',76:'stop_requested',
 81:'s b i ^=:^',82:'int value return',83:'CHAR_BIT /',86:'& b',87:'capacity -',
 90:'cols -',91:'UINT_MAX a b -',93:'n',94:'header index width * +',95:'bytes block / %',
 96:'strcmp s "." ".."',97:'writers --:-=:-',98:'align ~ -',99:'left right start len +',
 102:'head tail % ==',103:'index * /',105:'r +',106:'offset / sizeof ram',107:'a b >=:<=',
 108:'saved *',109:'& ~',110:'uint32_t x +',111:'ins >> &',112:'<<',114:'top +',115:'code * /',
 117:'active ^',118:'else run =',119:'sizeof ram',121:'&& size start len -',122:'ready current !:==',
 123:'used mask |=:|',124:'blocks off size / % *',125:'blockIdx blockDim threadIdx * +',
 126:'n threads / +',127:'row width lane * +',128:'i step +',129:'upload kernel download * +',
 130:'lane %',131:'st n c a b + -',132:'start n cursor',133:'switch ins >> case acc v',
 134:'period on -',135:'tick % if putchar',136:'if i y a x *',104:'if a b ='
}
function division(fill){
 const parts=fill.filter(t=>t!=='('&&t!==')')
 const slash=parts.indexOf('/')
 const read=arr=>{
   let cast=arr.length===2&&['double','float'].includes(arr[0])
   const value=arr[cast?1:0]||''
   if(arr.length!==(cast?2:1)||!/^\d+(\.\d*)?([eE][+-]?\d+)?[fFlL]?$/.test(value))return {}
   return {num:Number(value.replace(/[fFlL]$/,'')),fp:cast||/[.eE]/.test(value)}
 }
 const a=read(parts.slice(0,slash)),b=read(parts.slice(slash+1))
 if(slash<0||a.num!==5||b.num!==2||!(a.fp||b.fp))
   return 'Divide 5 by 2 with / and make at least one operand floating point. A literal result like 2.5 skips the operation.'
}
function checkBuild(l,code){
 const marked=text=>text.replace(/\/\* Part (\d+) \*\//g,(_,n)=>' PART_MARK_'+n+' ')
 const slots=marked(l.starter).split(/\/\* TODO \d+ \*\//).map(tokens)
 const input=tokens(marked(code))
 let pos=0
 const at=(a,i)=>a.every((t,j)=>t===input[i+j])
 if(!at(slots[0],0))return scaffold
 pos=slots[0].length
 for(const [i,part] of l.parts.entries()){
   const label='Part '+(i+1)+' · '+part.label+'. '
   if(code.includes('/* TODO '+(i+1)+' */'))return label+'Complete this component before testing the full build.'
   const next=slots[i+1]
   let j=pos
   while(j<input.length&&!at(next,j))j++
   if(j===pos||j===input.length)return label+scaffold
   const chunk=input.slice(pos,j)
   const original=tokens(part.code)
   const missing=part.method.split(' ').find(group=>!group.split(':').some(v=>chunk.includes(v)))
   if(missing)return label+'Use '+missing.split(':').join(' or ')+'. '+part.hint
   if(['#','puts','printf','putchar','exit','return',';','{','}'].some(t=>chunk.includes(t)&&!original.includes(t)))return label+scaffold
   pos=j+next.length
 }
 return pos===input.length?null:scaffold
}
export function checkMethod(l,code){
 if(l.project)return checkBuild(l,code)
 if(code.includes('/* TODO */'))return 'Replace each /* TODO */ first. Use Hint if you’re stuck.'
 const pieces=capture(l,code)
 if(!pieces)return scaffold
 const fill=pieces.flat(), t=new Set(fill)
 if(l.id===3)return division(fill) || null
 if(l.id===83&&!pieces[1].includes('CHAR_BIT'))return 'Print CHAR_BIT in the second blank.'
 if(l.id===13&&!/^0x20u$/i.test(fill.join('')))return 'Use an unsigned hexadecimal literal with a U suffix.'
 if(l.id===84&&!/^0b11110000u?$/i.test(fill.join('').replaceAll("'","")))return 'Write the mask in binary with a 0b prefix.'
 if(l.id===85&&!fill.some(v=>/^\d+[.eE]/.test(v)||v==='double'))return 'Use a double expression to select the branch.'
 if(l.id===112&&!fill.some(v=>/^1u$/i.test(v)))return 'Start from an unsigned 1u before shifting.'
 if(l.id===26&&fill.filter(x=>x==='x').length<2)return 'Add two parenthesized copies of x.'
 if(l.id===14&&fill.filter(x=>x==='!').length!==2)return 'Apply logical negation twice.'
 if(l.id===42&&fill.join('').includes('led'))return 'Use the pointer p to modify the LED.'
 if(l.id===29&&t.has('int'))return 'Assign to the existing rate instead of declaring a local copy.'
 if(l.id===83&&pieces[0].includes('4'))return 'Use the bit width and CHAR_BIT for the first expression.'
 if(l.id===0&&fill[0]!==String.raw`"System online\n"`)return fill[0].replace(/[ \t]+\\n"/,'\\n"')===String.raw`"System online\n"`
   ? String.raw`Remove the extra space after online. The newline escape \n goes immediately after the e.`
   : String.raw`Replace only the TODO with System online. Keep the capital S and put \n immediately after online.`
 if(l.id==='drill0'&&fill.filter(v=>v.startsWith('"')).join('')!==String.raw`"Ready\n"`)return 'Include the newline escape inside the second message.'
 if(l.id==='drill13'&&!/^0xa5u$/i.test(fill.join('')))return 'Use unsigned hexadecimal notation.'
 const ref=capture(l,l.answer).flat()
 if(l.fill){
   if(l.id==='drill3'&&!fill.some(t=>t==='double'||t==='float'||/\d\.|\.\d|\d[eE]/.test(t)))return 'Make one operand floating point before the division.'
   if(l.id==='drill17'&&fill.filter(t=>t==='puts').length!==1)return 'Share a single puts call between the two labels.'
   // Keep a single expression in the supplied slot. Prevent an invented
   // output path, unused helper calls or an unrelated constant branch.
   const forbidden=['#','##','asm','goto','exit','return','printf','fputs','puts','putchar',';','{','}','?',',','if','&&','||','=']
   if(forbidden.some(t=>!ref.includes(t)&&fill.includes(t)))return scaffold
   if(fill.some(t=>t.startsWith('"')&&!ref.includes(t)))return 'Use the supplied data and keep the requested text exactly as shown.'
 }
 // Disallow changing the output path, adding a second statement to a
 // one-expression blank or hiding the technique in dead code.
 for(const token of ['#','##','printf','fprintf','putchar','puts','fwrite','exit','_Exit','system','asm','__asm__','goto','"','return',';','{','}','?',',','if','&&','||']){
   if(!ref.includes(token)&&t.has(token)&&!l.labBody)return scaffold
 }
 if(l.labBody&&['#','printf','puts','putchar','exit','fwrite','stdout','scanf','getchar'].some(v=>t.has(v)&&!ref.includes(v)))return 'Work with the supplied data and leave input and output in the original program.'
 if(!l.fill&&!l.extended&&![0,4,5,17,64,65,74,96,135].includes(l.id)&&fill.some(v=>v.startsWith('"')))return scaffold
 const rule=l.method??requirements[l.id]
 if(rule){
   const missing=rule.split(' ').find(r=>r&&!r.split(':').some(v=>t.has(v)))
   if(missing)return 'Use '+missing.split(':').join(' or ')+' in your solution. '+l.hint
 }
 return null
}



// Re-run the learner's expression on different data, even in early lessons
// where stdin has not been introduced. Match fixture tokens, not whitespace.
const variants={
 2:[['3, cols = 5','7, cols = 4','28'],['3, cols = 5','0, cols = 9','0']],
 7:[['255','250','252']],8:[['ticks=7','ticks=13','6.5']],
 11:[['pc=8','pc=16','20']],12:[['i=-1','i=3','1'],['i=-1','i=4','0']],
 26:[['DOUBLE(2+1)','DOUBLE(3+4)','42']],
 31:[['7,11,42','1,2,3,4','4']],36:[['3,1,2','9,2,4','249']],
 45:[['4,5,6','9,4,5,2','20']],63:[['4,3,1,2','9,3,5,3','3359']],
 70:[['9,1,4','8,2,6','268']],77:[['pins=1','pins=5','13']],
 78:[['r=15','r=2','4']],79:[['0xABCD','0x3E24','E']],80:[['0x34,0x12','0xFF,0x80','80FF']],
 81:[['1,2,7','4,7,8,12','7']],87:[['capacity=8','capacity=13','12']],
 91:[['UINT_MAX - 2','5','9']],94:[['16, width = 8, index = 3','8,width=4,index=5','28']],
 95:[['bytes=13','bytes=12','3'],['bytes=13','bytes=0','0']],
 98:[['13,align=8','16,align=4','16'],['13,align=8','17,align=4','20']],
 99:[['24,8','32,8','16']],102:[['head=7','head=4','space']],
 103:[['index=17','index=32','2']],105:[['7,5','11,25','36']],106:[['offset=8','offset=4','22']],
 107:[['4,b=7','7,b=7','higher or same']],108:[['saved=2','saved=4','1008']],
 109:[['0x08000101','0x08002013','08002012']],110:[['0x100000002ULL','0x1FFFFFFFFULL','0']],
 111:[['0x232A','0x270F','r7 15']],112:[['gpio=2','gpio=9','41']],
 114:[['top=99','top=49','2000']],115:[['code=1365','code=2048','1650']],
 119:[['4,2','7,8','78']],120:[['0x2ABC','0x7345','5345']],
 121:[['start=12','start=8','ok'],['start=12','start=0','ok']],
 122:[['1,0,1','1,1,0','1']],123:[['0b1011','0b0010','3']],
 124:[['off=21','off=33','145']],125:[['3,blockDim=32,threadIdx=5','2,blockDim=64,threadIdx=7','135']],
 126:[['n=1000','n=1024','4'],['n=1000','n=257','2']],
 127:[['2,width=16,lane=3','4,width=32,lane=1','129']],
 128:[['1,2,3,4','5,6,7,8','26']],129:[['5,kernel=2,download=4','6,kernel=5,download=9','30']],
 133:[['0x15,0x22,0x31','0x18,0x33,0x21','8 5 6']]
}
export function caseCount(l){return l.tests.length+(l.variants?.length||variants[l.id]?.length||0)}
export function casesFor(l,code){
 const extra=(l.variants||variants[l.id]||[]).map(([from,to,want])=>{
  const spans=Array.from(code.matchAll(tokenPattern)).filter(m=>!m[0].startsWith('//')&&!m[0].startsWith('/*'))
  const target=tokens(from)
  const i=spans.findIndex((_,j)=>target.every((v,k)=>spans[j+k]?.[0]===v))
  if(i<0)throw Error('Keep the original sample data in place for the extra tests.')
  const end=spans[i+target.length-1]
  return ['',''+want,code.slice(0,spans[i].index)+to+code.slice(end.index+end[0].length),'Try '+to+' in place of '+from]
 })
 return [...l.tests,...extra]
}

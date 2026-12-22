import drills from '../course/drills.json' with {type:'json'}
import chapters from '../course/readings.lab'
import goals from '../course/components.lab'

const briefs=new Map(goals.trim().split(/\r?\n/).map(row=>{
 const [id,...parts]=row.split('¦')
 return [+id,parts]
}))
const essays=chapters.trim().split(/\r?\n/).map((row,i)=>{
 const [id,title,...parts]=row.split('¦')
 if(+id!==i||!parts.length)throw Error('Invalid reading for '+id)
 return {title,parts}
})

// Stable names keep a learner on the same page even when moving between labs.
export function journey(l){
 const pages=[]
 const add=(key,name,body='',extra={})=>pages.push({key,name,body,...extra})
 const exercise=drills[l.id],project=l.project
 const first=()=>exercise&&add('practice',exercise.title,exercise.task,{edit:exercise,slot:2})
 const original=()=>add('challenge',project?'Test your build':l.title,l.task,{edit:l,slot:1})
 const insight=essays[l.id]
 add('intro',project?'The brief':l.skill,project?l.overview:l.body)
 if(project)add('plan','Plan the build',l.plan)
 else add('demo','Run the example','',{edit:l,slot:0})
 if(exercise?.after)original()
 // Keep a question and its explanation together. A long reading can have
 // a second page rather than pushing the navigation below a wall of text.
 let chunks=[]
 for(const p of insight.parts){
  if(!chunks.length||(chunks.at(-1)+' '+p).split(/\s+/).length>93)chunks.push(p)
  else chunks[chunks.length-1]+='¶'+p
 }
 chunks.forEach((body,i)=>add('idea'+i,i?'One step further':insight.title,body))
 if(!project)add('walk','Walk through the code',l.detail)
 if(!exercise?.after)first()
 add('predict',project?'Think through a failure':'Quick check')
 add('paper',l.id===0?'Two calls, one line?':'Follow the values')
 if(project){
  add('cases','Trace a test case')
  const tasks=briefs.get(l.id)
  if(tasks?.length!==l.parts.length)throw Error('Missing project goal for '+l.title)
  l.parts.forEach((part,i)=>add('part'+i,part.label,tasks[i],{edit:l,slot:1,part:i}))
 }
 if(exercise?.after)first()
 else original()
 const coding=pages.filter(p=>p.slot>0)
 for(const [i,p] of coding.entries()){
  p.label=project?(p.part==null?'Integration test':'Part '+(i+1)+' of '+l.parts.length):'Challenge '+(i+1)+' of '+coding.length
  if(!project&&p.key==='challenge')p.name=l.skill
 }
 return pages
}

export function locate(l,pages,s){
 const index=pages.findIndex(p=>p.key===s.steps?.[l.id])
 if(index>=0)return index
 return s.mode===1&&s.id===l.id?pages.findIndex(p=>p.key==='challenge'):0
}
export function draftKey(l,step){return l.id+'-'+step.slot}
export function passed(s,l,step){
 if(step.key==='predict')return s.practice?.[l.id]===true
 return s.checks?.[l.id+'-'+step.key]===true
}
export function remaining(pages,s,l){
 return pages.find(p=>p.slot>0&&!passed(s,l,p))
}

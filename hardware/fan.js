import {initial,defaults,cool,steady} from './physics.js'
export function fanBench(el,lesson){
 el.innerHTML=`<div class="fan-bench">
  <div class="fan-read"><b></b><b></b><b></b></div>
  <div class="fan-track"><div></div></div>
  <div class="fan-controls"><strong></strong><button data-hw="air" aria-pressed="false">Restrict airflow</button></div>
  <div class="fan-info">Simulated chip · boost at 78 °C · release at 65 °C · heat ×12 · rotation ÷14</div></div>`
 const panel=el.firstElementChild,bar=panel.querySelector('.fan-track div'),air=panel.querySelector('button')
 const [pwm,rpm,temp,status]=panel.querySelectorAll('b,strong')
 const write=(node,s)=>{if(node.textContent!==s)node.textContent=s}
 let restricted=false
 function reset(){Object.assign(state,initial('fan'),{displayPhase:0,rotorAngle:0})}
 function toggle(){
  restricted=!restricted
  air.setAttribute('aria-pressed',restricted)
  air.textContent=restricted?'Restore airflow':'Restrict airflow'
 }
 function update(values,dt,custom,instant){
  const [request,,output]=values
  const command=Math.max(0,Math.min(100,output))/100
  const config={...defaults.fan,pwm:100*command,block:restricted?99:0,protect:restricted||state.boost}
  if(instant)steady(state,config)
  else{
    const n=Math.max(1,Math.ceil(dt/.003))
    for(let j=0;j<n;j++)cool(state,config,dt/n,12)
  }
  const {duty,flow}=state
  state.rotorAngle=state.angle/14
  state.displayPhase=(state.displayPhase+dt*.95)%1
  state.high=state.displayPhase<duty
  const hot=state.heat>=78
  const limited=!custom&&lesson===16&&request>3
  const clipped=output>100||output<0
  write(pwm,'PWM '+Math.round(duty*100)+'%')
  write(rpm,Math.round(2400*state.spin).toLocaleString('en-US')+' RPM')
  write(temp,'Chip '+Math.round(state.heat)+' °C')
  bar.style.transform='scaleX('+flow.toFixed(3)+')'
  panel.dataset.boost=state.boost?'on':'off'
  panel.dataset.level=hot||state.boost?'hot':restricted||limited||clipped?'limit':'ok'
  write(status,state.boost?(restricted?'Thermal boost · full speed':'Cooling · boost active'):hot?'Hot chip · '+(restricted?'restore airflow':'increase cooling'):
   restricted?'Heating · boost at 78 °C':clipped?'Model clamps '+output+'% to '+(output>100?100:0)+'%':
   limited?'C limit · '+request+' → 3 → 90%':duty===1?'Full rated command':duty===0?'Drive off':state.spin<duty-.02?'Spinning up':state.spin>duty+.02?'Coasting down':'Airflow · vents open')
 }
 const state={reset,update,toggle}
 reset()
 return state
}

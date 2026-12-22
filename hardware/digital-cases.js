import {clocks} from './digital.js'
const byte=['byte','Data byte',0,255,1,'']
const bits=x=>'0x'+x.toString(16).toUpperCase().padStart(2,'0')
function die(gpu){
 const n=gpu?32:8
 return {
  title:gpu?'GPU':'CPU',question:gpu?'What does it cost to switch 32 lines?':'Can a bit change quickly enough?',
  controls:[byte,['volts','Supply',.6,1.4,.05,'V'],['mhz','Pattern rate',100,2500,50,'MHz'],['ff','Load per bit',10,200,5,'fF'],['ohms','Driver resistance',500,5000,100,'Ω']],
  presets:[['One bit',{byte:1}],['All bits',{byte:255}],['Heavy load',{ff:180,ohms:4000}]],
  example:'unsigned field = 15u;\nreturn field << 3;',
  meters:[['Probe voltage','V',s=>s.volts,3],['Active lines','bits',s=>s.active,0],['Dynamic power','mW',s=>s.power,3],['High margin','ps',s=>s.margin,1]],
  status:s=>s.margin<0?'Misses 70% threshold':s.active+' / '+n+' lines · '+(s.high?'charging':'discharging'),
  why:'Keep the pattern rate fixed and compare one bit with all eight. Then leave the pattern alone and double the supply voltage. Look at the power meter. You have to move more charge, and each unit of charge costs more energy.',
  model:(gpu?'The byte repeats four times across a modeled 32-bit path. ':'A modeled eight-bit path alternates between zero and your byte. ')+
   'Each selected line charges and discharges through the same resistance. The probe follows a reference switching line. Margin is the time left after reaching 70% of the supply. For full swings each bit draws CV²f. Here we correct for incomplete swings. Bars show normalized voltage. These are illustrative loads, excluding leakage, clock trees and unrelated core activity.'
 }
}
export const digitalCases={
 cpu:die(false),gpu:die(true),
 terminal:{
  title:'Serial port',question:'What if two clocks disagree?',
  example:"return 'A' + 3;",
  controls:[byte,['baud','Sender rate',2400,19200,100,'baud'],['offset','Receiver error',-12,12,.5,'%']],
  presets:[['Match clocks',{offset:0}],['Fast receiver',{offset:9}],['Alternating bits',{byte:85}]],
  meters:[['Line','V',s=>s.volts,1],['Sampled byte','dec',s=>s.rx,0],['Bit width','µs',(s,p)=>1e6/p.baud,1],['RX period','µs',(s,p)=>1e6/(p.baud*(1+p.offset/100)),1]],
  status:s=>s.symbol+' · '+(s.valid?bits(s.byte)+' → '+bits(s.rx):'Framing error'),
  why:'Send alternating bits. At the start edge both clocks agree on where the frame begins. Make the receiver a little too fast. By the last sample its idea of the middle of a bit may be an entire bit early.',
  model:'An ideal 3.3 V UART sends one low start bit, eight data bits least significant first, one high stop bit and two idle periods. The meter and display predict the complete frame from one center sample per bit. The lamps show the transmitted byte. Noise, jitter and oversampling are omitted.'
 },
 bus:{
  title:'Bus',question:'Who pulls the wire back up?',
  example:'return (0x48u << 1) | 1u;',
  controls:[byte,['kHz','Clock',50,1000,25,'kHz'],['pull','Pull-up',1000,10000,100,'Ω'],['pf','Line capacitance',20,500,10,'pF']],
  presets:[['Long cable',{pf:420}],['Weak pull-up',{pull:10000}],['Slow clock',{kHz:100}]],
  meters:[['Data','V',s=>s.signal,2],['Clock','V',s=>s.clock,2],['Rise 30–70%','ns',s=>s.rise,0],['Clock margin','ns',s=>s.margin*1e9,0]],
  status:s=>s.margin<=0?'Clock never reaches high':'Bit '+(7-s.index)+' · '+bits(s.byte)+' → '+bits(s.rx),
  why:'Start by increasing capacitance. Each extra picofarad needs charge before the line reads high. A long cable can turn a perfectly good byte into a timing problem. See how much of the high interval you can recover with a slower clock.',
  model:'Two open-drain lines sink low ideally and charge toward 3.3 V with time constant RC. High begins at 70%. The clock has 50% duty. A repeated eight-bit pattern is sampled at 75% of each period with a nominal clock. This isolates electrical edges and omits arbitration, framing, acknowledgement and clock stretching.'
 },
 ram:{
  title:'DRAM',question:'How do you read a charge without losing it?',
  example:'return 1u << 7;',
  controls:[byte,['slot','Column',0,31,1,''],['ff','Cell capacitance',10,50,1,'fF'],['line','Bit line',60,500,5,'fF'],['age','Age before read',0,180,1,'ms'],['retention','Leakage time',20,200,5,'ms']],
  presets:[['Fresh',{age:0}],['Long wait',{age:150}],['Write zero',{byte:0}]],
  meters:[['Bit line D7','V',s=>s.line,3],['Cell D7','V',s=>s.cell,3],['Sense signal','mV',s=>s.margin,2],['Cell charge','fC',s=>s.charge,2]],
  status:s=>s.stage+' · column '+s.slot,
  why:'Follow the most significant bit, D7. The tiny cell shares charge with a much larger bit line initially at half the supply. Look at how little the line moves before amplification. Wait longer before reading and that first nudge becomes smaller still.',
  model:'Each 50 ns cycle repeats a read at the chosen age. The cell leaks exponentially toward half of 1.2 V. Initial signal equals cell contrast × Ccell/(Ccell + Cline). Ideal sensing regenerates the sign and restores the cell before precharge. The grid shows a magnified logical column. Noise and sense offset could defeat a real read.'
 },
 panel:{
  title:'RGB panel',question:'How can one driver light twelve rows?',
  example:'unsigned red = 4, green = 2;\nreturn red | green;',
  controls:[['color','RGB mask',0,7,1,''],['row','Probe row',0,11,1,''],['col','Probe column',0,23,1,''],['hz','Frame rate',50,200,5,'Hz'],['duty','Row duty',0,100,1,'%'],['ma','Per emitter',1,20,1,'mA']],
  presets:[['White',{color:7}],['Red',{color:4}],['Dim',{duty:25}]],
  meters:[['Pixel','mA',s=>s.current,1],['Pixel mean','mA',s=>s.avg,2],['Scan row','index',s=>s.line,0],['Row time','µs',(s,p)=>1e6/(p.hz*12),0]],
  status:s=>'Row '+s.line+' · '+(s.on?'enabled':'blanked'),
  why:'Pick white and watch the meter only when your row is selected. Three emitters are on, but only for a fraction of each frame. Now double the scan frequency. The pulses are more frequent and shorter. What happens to the average?',
  model:'One of twelve rows is driven at a time with a constant-current source for each enabled color. Mean pixel current equals emitter count × peak current × row duty / 12. The dim background is a persistence overlay. Driver delays, color calibration and stray light are omitted.'
 }
}
for(const [type,info] of Object.entries(digitalCases)){
 info.speed=clocks[type];info.step=info.speed/25
 info.unit=info.speed<1e-7?'ns':info.speed<.0001?'µs':'ms'
 info.clock='1 s on screen = '+Number((info.speed*({'ms':1e3,'µs':1e6,'ns':1e9}[info.unit])).toPrecision(3))+' '+info.unit
}

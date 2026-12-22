export function chip(){
let traces='',pins='',stars=''
for(let i=0;i<7;i++){
 let y=14+i*23,x=48+(i%3)*19
 traces+='<path d="M0 '+y+' h'+x+' l22 '+(i<3?22:-22)+' h95" stroke="'+(i%3?'#18534d':'#278375')+'"/><circle cx="'+x+'" cy="'+y+'" r="3" fill="#287e71"/>'
 for(let side of [-1,1]){
 let x=side===1?54:-72
 pins+='<rect x="'+x+'" y="'+(i*14-44)+'" width="18" height="8" rx="2" fill="#125951"/><rect x="'+x+'" y="'+(i*14-46)+'" width="18" height="5" rx="1" fill="#77e7c6"/>'
 }
}
for(let [x,y] of [[72,65],[120,135],[315,46],[290,125],[350,99],[133,31],[42,107],[264,22]]){
 stars+='<path transform="translate('+x+' '+y+')" fill="#81ffcc" d="M-1 -5h2v4h4v2h-4v4h-2V1h-4v-2h4z" filter="url(#glow)"/>'
}
return `<svg class="art" viewBox="0 0 400 170" aria-hidden="true">
<defs>
<filter id="glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<linearGradient id="lid" x2="0.7" y2="1"><stop stop-color="#34726c"/><stop offset="1" stop-color="#0b292d"/></linearGradient>
<pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1" fill="#287065"/></pattern>
</defs>
<rect width="400" height="170" fill="url(#dots)" opacity=".55"/>
<g fill="none" stroke-width="1.5">${traces}<g transform="translate(400 0) scale(-1 1)">${traces}</g></g>
${stars}
<g transform="translate(205 87) scale(1 .68) rotate(45)">
<rect x="-63" y="-63" width="141" height="141" rx="12" fill="#071c22" stroke="#1c7269" stroke-width="2"/>
${pins}<g transform="rotate(90)">${pins}</g>
<rect x="-50" y="-50" width="112" height="112" rx="9" fill="#031b1e" stroke="#25dba1" stroke-width="3" filter="url(#glow)"/>
<rect x="-55" y="-55" width="112" height="112" rx="9" fill="#103839" stroke="#258c78" stroke-width="2"/>
<rect x="-63" y="-63" width="112" height="112" rx="9" fill="url(#lid)" stroke="#85ffce" stroke-width="2"/>
<rect x="-55" y="-55" width="96" height="96" rx="5" fill="#0b2229" stroke="#4dae96" stroke-width="2"/>
<circle cx="-45" cy="31" r="3" fill="#66f6c2"/>
<path transform="translate(-7 -7)" fill="#67ffc6" filter="url(#glow)" d="M-16 -29H15V-22H23V-11H10V-17H-9V-11H-15V12H-9V18H10V12H23V23H15V30H-16V23H-24V16H-29V-16H-24V-23H-16Z"/>
</g></svg>`
}

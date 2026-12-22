// The lab editor, C download and standalone compiler checks use the same source.
const headers={
 stdint:/\b(?:u?int\d+_t|U?INT\d+_(?:MIN|MAX))\b/,
 stddef:/\boffsetof\b/,
 limits:/\b(?:CHAR_BIT|INT_MAX)\b/,
 string:/\b(?:memset|memcpy|memmove|strspn|strcmp|strstr|strchr|strlen)\b/,
 stdlib:/\b(?:abs|malloc|free|realloc|strtol|qsort)\b/,
 stdatomic:/\b(?:atomic_\w+|_Atomic)\b/,
 ctype:/\b(?:isspace|isdigit|toupper)\b/,
 stdarg:/\bva_list\b/,
 math:/\bsqrt\b/,
 assert:/\bassert\b/
}
export function program(s,value){
 const [input,operation,result]=s.lines
 const body=[
   input.replace('@',value),...s.setup.split('\n'),operation,result,
   'printf("%d %d %d\\n", '+s.names.join(', ')+');','return 0;'
 ].filter(Boolean).map(line=>'    '+line).join('\n')
 const src=(s.helper?s.helper+'\n\n':'')+'int main(void) {\n'+body+'\n}\n'
 return ['stdio',...Object.keys(headers).filter(h=>headers[h].test(src))]
  .map(h=>'#include <'+h+'.h>').join('\n')+'\n\n'+src
}

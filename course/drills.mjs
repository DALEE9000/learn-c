// Each additional exercise has its own editor, hint and compiler cases.
// First let the learner change an existing line. Then ask them to write it.
import {program} from '../hardware/program.js'

const drills={}
function practice(id,title,task,hint,method,src,output,changes=[],input='',headers='',complete=false){
 const [before,fill,after]=src.split('~')
 const wrap=code=>'#include <stdio.h>\n'+headers+'\nint main(void) {\n    '+(complete ? code+'\n' : code.replaceAll('\n','\n    ')+'\n    return 0;\n}\n')
 const starter=wrap(before+'/* TODO */'+after)
 drills[id]={id:'drill'+id,title,task,hint,method,after:true,starter,answer:wrap(before+fill+after),fill,tests:[[input,output]],variants:changes}
}
const c=String.raw
practice(0,'Two signs of life','The first line tells you that the board has power. Add a second printf statement that prints Ready on its own line. End it with a newline.','Use the same shape as the line above. Put Ready and the newline escape between the quotes, then close the call and add a semicolon.','printf',c`printf("Power on\n");
~printf("Ready\n");~`,'Power on\nReady')
practice(1,'Give the reading a name','Declare an int named temperature and initialize it to 21. The line below will print it.','Start with the type, then the name, an equals sign and the reading.','int temperature =',c`~int temperature = 21;~
printf("%d\n", temperature);`,'21')
practice(2,'Allow for a spare row','Add one spare row to the board. Calculate the total number of chips using both rows and cols.','Group the addition first. The spare row has the same number of columns as every other row.','rows cols + *',c`int rows = 3, cols = 5;
int count = ~(rows + 1) * cols~;
printf("%d\n", count);`,'20',[['3, cols = 5','6, cols = 2','14'],['3, cols = 5','0, cols = 8','8']])
practice(3,'A divider that travels','The input voltage can change. Compute half of supply using floating-point division, even when supply is odd.','Use supply as the numerator and give the divisor a decimal point.','supply /',c`int supply = 7;
double measured = ~supply / 2.0~;
printf("%.2f\n", measured);`,'3.50',[['supply = 7','supply = 9','4.50'],['supply = 7','supply = 2','1.00']])
practice(4,'Listen for the next byte','The first byte selects a port. Read the next byte into command. The display echoes only that second byte.','Calling getchar again consumes the next available byte.','getchar',c`int port = getchar();
int command = ~getchar()~;
if (command != EOF) printf("%c\n", command);`,'R',[],'1R')
drills[4].tests.push(['2W','W'],['3',''])
practice(5,'Leave a trail','Add two puts calls between the first and last messages. Print Clock, then Memory, each on its own line.','One puts call for each event. It supplies its own newline.','puts',c`puts("Power");
~puts("Clock");
puts("Memory");~
puts("Ready");`,'Power\nClock\nMemory\nReady')
practice(6,'Budget for a pair','Two int readings sit back to back. Use sizeof and CHAR_BIT to compute their combined width in bits.','Multiply the width of one int in bytes by the bits per byte and by two.','sizeof int CHAR_BIT *',c`size_t bits = ~2 * sizeof(int) * CHAR_BIT~;
printf("%zu\n", bits);`,'64',[],'','#include <limits.h>\n')
practice(7,'Cross the rollover','Add ticks to count and store the result back in count. The conversion to uint8_t does the wrapping.','Use an assignment. Let the destination type keep the low eight bits.','count ticks +:+=',c`uint8_t count = 252;
int ticks = 7;
~count = count + ticks;~
printf("%d\n", count);`,'3',[['count = 252','count = 18','25'],['ticks = 7','ticks = 4','0']],'','#include <stdint.h>\n')
practice(8,'Average two readings','Compute the mean of the two readings. Add them first and use a cast before dividing by 2.','Cast the parenthesized sum to double before the division.','a b double + /',c`const int a = 8, b = 11;
double mean = ~(double)(a + b) / 2~;
printf("%.1f\n", mean);`,'9.5',[['8, b = 11','3, b = 6','4.5']])
practice(9,'Decode a pair','The two input characters are decimal digits. Turn them into one number, with the left digit in the tens place.',"Subtract '0' from each character. Multiply the left value by ten before adding the right one.",'left right * + -',c`int left = getchar(), right = getchar();
int n = ~(left - '0') * 10 + (right - '0')~;
printf("%d\n", n);`,'42',[],'42')
drills[9].tests.push(['09','9'],['71','71'])
practice(10,'Skip ahead','Move head forward by three slots. Use size to wrap the result around this buffer.','Take the remainder after the entire addition.','head size + %',c`int head = 6, size = 8;
int next = ~(head + 3) % size~;
printf("%d\n", next);`,'1',[['6, size = 8','4, size = 5','2'],['6, size = 8','1, size = 8','4']])
practice(11,'Save the old address','Use a single postfix increment to give old the current address and then advance address by one.','Write ++ after the variable to yield its original value.','address ++',c`int address = 12;
int old = ~address++~;
printf("%d %d\n", old, address);`,'12 13',[['address = 12','address = 0','0 1']])
practice(12,'Guard both ends','A byte can be sent if it lies between low and high, including both endpoints. Test both limits.','Use two comparisons joined by &&. Each comparison needs its own copy of value.','value low high &&',c`int value = 9, low = 3, high = 9;
printf("%d\n", ~value >= low && value <= high~);`,'1',[['value = 9','value = 2','0'],['value = 9','value = 3','1'],['value = 9','value = 10','0']])
practice(13,'A register in hex','The low nibble is 5 and the high nibble is A. Write the byte as an unsigned hexadecimal literal.','Use the 0x prefix, the two digits in high-to-low order and a u suffix.','',c`unsigned command = ~0xA5u~;
printf("%u\n", command);`,'165')
practice(14,'Both switches','Return a normalized 1 only if both readings are nonzero. Use logical AND.','The && operator already gives a 0 or a 1.','a b &&',c`int a = 4, b = 2;
printf("%d\n", ~a && b~);`,'1',[['a = 4','a = 0','0'],['b = 2','b = 0','0']])
practice(15,'Add a warning band','Insert an else if branch that prints warm for readings of 5 or 6. Leave the existing high and low branches intact.','The first branch already handles seven and up. Use puts for the new message.','else if t puts',c`int t = getchar() - '0';
if (t >= 7) puts("hot");
~else if (t >= 5) puts("warm");~
else puts("ok");`,'warm',[],'5')
drills[15].tests.push(['4','ok'],['6','warm'],['8','hot'])
practice(16,'Keep a motor turning','Use a conditional expression to enforce a minimum speed of 2, then multiply the selected value by 10.','Put parentheses around the entire conditional expression before multiplying.','speed ? *',c`int speed = getchar() - '0';
int drive = ~(speed < 2 ? 2 : speed) * 10~;
printf("%d\n", drive);`,'20',[],'1')
drills[16].tests.push(['2','20'],['7','70'])
practice(17,'Two keys, one action','Make both s and S print stop. Share one puts call and keep the default case separate.','Put the two case labels together and end the shared action with break.','case puts break',c`switch (getchar()) {
    ~case 's': case 'S': puts("stop"); break;~
    default: puts("?");
}`,'stop',[],'s')
drills[17].tests.push(['S','stop'],['x','?'])
practice(18,'Count complete lines','Read to EOF and count only newline characters. A final line without a newline does not count.','Use a while loop to read each character and an if to test for the newline escape.','while getchar EOF if lines',c`int c, lines = 0;
~while ((c = getchar()) != EOF) {
    if (c == '\n') ++lines;
}~
printf("%d\n", lines);`,'2',[],'a\nb\nc')
drills[18].tests.push(['','0'],['z\n','1'])
practice(19,'Scan a table of ticks','Write the entire for loop. Add the even ticks starting at 0 and stopping before limit.','Increase the counter by two on each pass. Add it to sum inside the loop.','for sum limit',c`int sum = 0, limit = 7;
~for (int i = 0; i < limit; i += 2) sum += i;~
printf("%d\n", sum);`,'12',[['limit = 7','limit = 6','6'],['limit = 7','limit = 1','0']])
practice(20,'Filter the stream','Inside the loop, stop at # and skip spaces. Leave every other byte for putchar.','Use break for the end marker and continue for a space.','if c break continue',c`int c;
while ((c = getchar()) != EOF) {
    ~if (c == '#') break;
    if (c == ' ') continue;~
    putchar(c);
}`,'AB',[],'A B#CD')
drills[20].tests.push([' #Z',''],['1  2 3','123'])
practice(21,'Leave through one exit','A sensor can be absent or faulty. Send either failure to the close label. Print a sample only when both checks pass.','Combine the two failure conditions with ||, then jump to close.','if ! present fault || goto close',c`int present = 1, fault = 1;
~if (!present || fault) goto close;~
puts("sample");
close:
puts("released");`,'released',[['present = 1, fault = 1','present = 1, fault = 0','sample\nreleased'],['present = 1, fault = 1','present = 0, fault = 0','released']])
practice(27,'Build for two boards','Use a preprocessor condition to include the first message only when HAS_LED is nonzero. We’ll build both versions.','Begin a #if directive using the name HAS_LED. The matching #endif is already there.','# if HAS_LED',c`~#if HAS_LED~
puts("LED fitted");
#endif
puts("boot");`,'LED fitted\nboot',[['HAS_LED 1','HAS_LED 0','boot']],'','#define HAS_LED 1\n')
practice(29,'A temporary speed','Inside the braces, declare a separate int named speed and set it to twice the base value. The outer speed must survive.','A new declaration inside the block gives its name a shorter lifetime. Multiply base by two.','int speed = base *',c`int base = 4;
int speed = 3;
{
    ~int speed = base * 2;~
    printf("%d ", speed);
}
printf("%d\n", speed);`,'8 3',[['base = 4','base = 7','14 3']])
practice(42,'Adjust a reading in place','A calibration adds offset to the reading. Apply it through p so the original object changes.','Dereference p on the left of +=. The offset may be negative.','* p +=:= offset',c`int reading = 20, offset = 3;
int *p = &reading;
~*p += offset;~
printf("%d\n", reading);`,'23',[['offset = 3','offset = -2','18'],['reading = 20','reading = 17','20']])
practice(82,'Connect the caller','The function above main is only declared. Define int twice(int n) below main so it returns twice its argument.','Repeat the declaration without its final semicolon. Add a function body with a return statement.','int twice n return *:+',c`printf("%d\n", twice(6));
    return 0;
}

~int twice(int n) {
    return n * 2;
}~`,'12',[['twice(6)','twice(9)','18']],'','int twice(int n);\n',true)
practice(86,'Independent destinations','Write the reading through dst using the value at src. The pointers refer to separate objects.','Dereference both pointers. Write the destination on the left of the assignment.','* dst = src',c`int sensor = 19, saved = 0;
int *restrict dst = &saved;
const int *restrict src = &sensor;
~*dst = *src;~
printf("%d %d\n", sensor, saved);`,'19 19',[['sensor = 19','sensor = 7','7 7']])
practice(138,'Locate the line ending','Call strchr to find the first newline in frame. If the newline is absent, the diagnostic should report -1.','Pass frame first and the newline character in single quotes second.','strchr frame',c`char frame[] = "OK\n";
char *end = ~strchr(frame, '\n')~;
printf("%d\n", end ? (int)(end - frame) : -1);`,'2',[[c`"OK\n"`,'"OK"','-1'],[c`"OK\n"`,c`"FAULT\n"`,'5']],'','#include <string.h>\n')
practice(140,'Room for a digit','A decimal display tops out at limit. If the last digit is fixed, what is the largest prefix you can have before appending it? Use integer division.','The final value is ten times the prefix plus digit. Take digit away from limit before dividing by ten.','limit - digit /',c`int limit = 255, digit = 6;
int prefix = ~(limit - digit) / 10~;
printf("%d\n", prefix);`,'24',[['digit = 6','digit = 5','25'],['limit = 255','limit = 100','9']])
practice(142,'Skip the channel','The first two bytes hold a channel and a colon. Give puts a pointer to the first character of the reading.','Move the pointer s forward by two characters.','s +:[',c`const char *s = "2:715";
const char *reading = ~s + 2~;
puts(reading);`,'715',[['"2:715"','"1:03"','03']])
practice(152,'Catch the outgoing bit','Before shifting a 16-bit register, check whether bit 15 is set. Use a mask.','Combine crc with 0x8000u using bitwise AND. A nonzero result means the bit was set.','crc &',c`unsigned crc = 0x8012u;
int high = (~crc & 0x8000u~) != 0;
printf("%d\n", high);`,'1',[['0x8012u','0x7fffu','0'],['0x8012u','0x8000u','1']])
practice(179,'Pick the starting node','For an array of distances, give the source node distance zero. Leave every other node at 99.','Use src as an array subscript on the left of an assignment.','distance [ src ] =',c`int distance[] = {99, 99, 99};
int src = 1;
~distance[src] = 0;~
printf("%d %d %d\n", distance[0], distance[1], distance[2]);`,'99 0 99',[['src = 1','src = 2','99 99 0'],['src = 1','src = 0','0 99 99']])
practice(236,'Read the phase timer','Use the pointer d to find the time since the phase started. Subtract the stored timestamp from now.','The arrow operator selects since through the pointer. The two unsigned values can be subtracted across a wrap.','now - d -> since',c`struct Driver { unsigned since; } driver = {17};
struct Driver *d = &driver;
unsigned now = 23;
unsigned elapsed = ~now - d->since~;
printf("%u\n", elapsed);`,'6',[['now = 23','now = 30','13'],['{17}','{4294967295u}','24']])
practice(246,'Keep the low byte','Use a bit mask to keep just bits 0 through 7 of word. Print the low byte in hexadecimal.','Use bitwise AND with eight one bits. Two hexadecimal F digits give you those bits.','word &',c`unsigned word = 0x7B31u;
unsigned low = ~word & 0xffu~;
printf("%02X\n", low);`,'31',[['0x7B31u','0xff00u','00'],['0x7B31u','0x01A5u','A5']])
for(const id of [86,138,140,142,152,179,236,246])drills[id].after=false

// Small isolated operations precede a longer repair. Each prompt names
// the contract of just one expression from the corresponding hardware lab.
// id, line, technique, prompt. The lab supplies the input sweep and hints.
const tasks=`
22 1 twice gain Call twice with gain. Leave the extra offset to the following line.
23 1 history presses Invoke the counter with the supplied number of presses.
24 1 / base_rate divisor Find the baud rate by dividing the base rate by the configured divisor.
25 1 recursive_sum depth Ask the recursive helper for the sum down from depth.
26 1 EXTRA pairs * Apply EXTRA to pairs first, then double the expanded result.
28 1 reads - Convert the number of reads into the zero-based index of the most recent one.
30 1 PIN group ? Use PIN to select pin 5 when group is true and pin 2 otherwise.
31 2 adc slot [ Fetch one reading from the ADC array using the computed slot.
32 2 bins slot [ Read the counter that belongs to this digit.
33 1 strlen tag Count the text characters before the terminator with strlen.
34 1 received ? A buffer has eight bytes. Keep the number received if it fits alongside a terminator, or keep seven.
35 1 scan_words bytes Pass the text "A  BC D E" to scan_words with the supplied byte count. Preserve the double space.
36 1 insert3 a reading Call insert3 on the array and the new reading. Keep its returned position.
37 1 strlen length >:< Compare length with the length of "CORE". A tie must give zero.
38 2 slot a [ ? Look up the matched element, or yield zero when the search returns a negative slot.
39 1 pos - Find the mirror index of pos in a five-character string.
40 1 prefix * Shift the decimal prefix one place left to leave room for another digit.
41 1 number / % Extract just the tens digit by dividing and taking a remainder.
43 1 read_code out & code Pass code and the address of out to read_code.
44 2 end back * - Walk back from end by the supplied distance and dereference the resulting pointer.
45 2 sum45 buf count Call the summing helper with both the buffer and its element count.
46 1 row * + Use a stride of four to locate column 3 in the requested row.
47 1 strlen * slot Measure the string reached through the pointer in slot.
48 1 handler load Invoke the selected function pointer on load.
49 1 sample % Wrap the sample number into one of eight slots.
50 2 grow50 capacity Ask grow50 to resize to the supplied capacity.
51 2 handlers [ index Call the function stored at index with no arguments.
52 1 strspn decl pos + Use strspn to count consecutive stars beginning at the requested position in decl.
53 2 names [ index Read the first character of the name at index.
54 2 q -> * + Combine the point’s two coordinates as 16 times x plus y. Access both through q.
55 1 sizeof offsetof index * + Find the byte offset of value in row index. Include padding using sizeof and offsetof.
56 2 m tag ? Select the temperature for a nonzero tag and the speed otherwise.
57 2 kept << Move the retained field up by two bit positions.
58 2 walk58 nodes slot + Start the traversal at the node that is slot elements past nodes.
59 2 tree slot key ? Return the key only if the selected node matches it. Otherwise return zero.
60 1 probe60 table key Ask the probing helper which slot belongs to key.
61 1 strcmp token words Compare the selected word with "int". Return one for a match.
62 1 sizeof size + Allow space for a Header62 and the extra payload bytes. One byte is already included.
63 2 a slot [ Read the item at the partition position.
64 2 buf size [ - Retrieve the final printed hex digit using the formatted length.
65 2 cmd width ok ? Return the last scanned character when one field converted, or '?' otherwise.
66 1 strtol text end & Call strtol in base ten and let it update the end pointer.
67 2 need capacity ? Signal success with 1 when the text and its terminator fit. Otherwise return 128.
68 2 strlen buf Measure the resulting string after the overlapping move.
69 1 add69 third Sum three arguments with add69. Supply the count, then 4, 7 and third.
70 2 sorted slot [ Look up the requested rank in the sorted array.
71 1 request ? Limit this read to five bytes. Keep smaller requests intact.
72 1 month + Convert a zero-based month to its human number.
73 1 code ? A zero jump code resumes with 1. Preserve all other codes.
74 1 strstr logs line Search the selected log line for "ERR". Return 1 if present and 0 otherwise.
75 1 toupper unsigned char key Convert key to unsigned char before handing it to toupper.
76 2 pending ? Select 0x81 for a pending event and 0x18 for idle.
77 1 1u << bit Build a one-bit mask from an unsigned one and the selected bit number.
78 2 cleared ^ bit << Toggle the requested bit in cleared. Preserve the others.
79 1 >> offset Shift 0xABCDu right by the chosen offset. The next line will isolate four bits.
80 1 high << | Shift high up by eight bits and join it to the low byte 0x34.
81 1 payload ^ Mix payload into a running XOR initialized to 0xA5.
83 1 words sizeof uint32_t * Measure how many bytes the requested number of uint32_t objects occupies.
84 2 mask shift << Move the binary mask left by the supplied number of places.
85 1 WIDTH85 type ? Apply WIDTH85 to 1.0 when type is nonzero, otherwise apply it to 1.
87 1 size - Find the final valid index for an array of size elements.
88 1 year * + Form the November version number as a four-digit year followed by 11.
89 2 unsigned char word & slot Inspect byte slot of word through a pointer to unsigned char.
90 2 matrix cols [ - Read the last column in the second row of the matrix.
91 2 extra room ? Return 1 if the extra amount fits in the remaining room, otherwise 128.
92 1 strlen argv arg Measure the argument at position arg.
93 2 sent - Nine bytes were requested. How many bytes are left to send?
94 1 index * + Skip a 16-byte header and index records of eight bytes each.
95 1 bytes / + Round up the number of eight-byte blocks required for bytes.
96 1 strcmp p || Detect either special directory entry "." or ".." with two string comparisons.
97 2 writers == Report whether every writer has closed the pipe.
98 1 cursor & ~ + Round cursor up to a multiple of eight using an inverted low-bit mask.
99 2 slot ? A block at slot 8 touches its neighbor and grows to 12. Otherwise it keeps size 4.
100 1 atomic_fetch_add count & hits Add hits atomically and keep the value from before the addition.
101 1 atomic_load_explicit flag memory_order_acquire & Read the publication flag with acquire ordering.
102 1 head + % Move ahead one place in an eight-slot ring.
103 2 offset / Find the cache line that contains this byte offset. Lines hold 64 bytes.
104 1 resource ? Choose the smaller of resource and 5 as the first lock.
105 2 r0 r1 + Add the two register arguments.
106 2 base slot [ / Convert the byte offset to a four-byte word index and load the value from base.
107 2 unsigned b >=:<= Compare 16u against b as unsigned values. Return 1 when 16u is at least as large.
108 1 saved - * The stack begins at byte 32 and grows downward. Reserve four bytes per saved register.
109 2 entry & ~ Clear bit zero of entry without changing the address bits.
110 1 uint32_t reg delta + Narrow reg to 32 bits before adding delta.
111 2 instruction >> & Extract bits 10 through 8 as a register number.
112 1 1u pin << Form an unsigned GPIO mask with only the selected pin high.
113 2 ack & ~ Clear the acknowledged bits from 0xC3 and leave the rest intact.
114 1 reload + Count timer ticks from zero through reload, including both endpoints.
115 1 raw * / Convert the eight-bit sample to millivolts. Full scale 255 means 3300 mV. Multiply before dividing.
116 2 baud / wire Compute the number of complete frames per second from the baud rate and bits per frame.
117 1 active - * Each buffer holds 16 bytes. Find the starting byte of the buffer other than active.
118 2 run ? Light all eight LEDs when the run lasts at least three samples. Otherwise leave them dark.
119 2 ram slot [ Inspect the byte in RAM at slot.
120 1 frames va >> & * Use the upper bits of va to index frames. Scale the frame number by eight and preserve the low three offset bits.
121 2 length space ? Return 1 when the requested length fits, or 128 when it would exceed the remaining space.
122 2 blocked first ? Choose the next task after first if blocked is set. Otherwise keep first.
123 2 old | + The occupied bits start at the low end. OR old with its successor to reserve the next bit.
124 1 pos / Find the eight-byte block containing file position pos.
125 1 block * Calculate the first thread index in this block of eight.
126 1 elements + / Round up the block count for a launch with 32 threads per block.
127 2 column * + Add column to a base of 64 elements, then convert to a byte address for four-byte elements.
128 2 data lane partner [ + Combine the values from this lane and its partner.
129 1 kernels * Each kernel would need two transfers if run alone. Compute the naive transfer count.
130 2 active - How many of the 32 lanes are idle?
131 1 stack top -- Pop one value by decrementing top before indexing the stack.
132 1 writes % Wrap the write count around three log slots.
133 1 operand + Add operand to the initial accumulator value 5.
134 2 high_ms - Find the off time in a cycle lasting 1000 milliseconds.
135 1 tick % Use the remainder to test whether the tick is even.
136 1 lane < Compute the guard that protects a vector with three elements.
`
const repairs=`
137 1 length ? Reserve one of sixteen bytes for the terminator. Clamp length to 15.
139 1 isdigit code unsigned char Test the byte with isdigit after converting to unsigned char. Normalize the result to 0 or 1.
141 1 separator == Accept only a colon as the separator.
143 2 sums slot += Add seven to the selected channel’s sum and return its new value.
144 2 reading before ? Choose the larger of reading and before.
145 1 count == Detect a channel with no samples.
146 1 total double / * Divide total by two in floating point, scale the result by ten and convert to int.
147 1 length >:< Report whether length exceeds the fifteen-byte payload limit.
148 2 stats slot sample += Accumulate the new sample in the selected slot and use the updated value.
149 2 word >> uint8_t Shift the upper byte down and cast it to uint8_t.
150 2 upper low | Merge the aligned upper byte with low.
151 1 byte << Align byte with the high eight bits of a 16-bit register.
153 2 version channel | Combine the version field with the low channel bits.
154 1 length + Include the one-byte header when calculating how many bytes to cover.
155 2 word & Use a mask to test the sign bit of the 16-bit word. Return exactly 0 or 1.
156 2 sign wire ? Subtract 65536 from wire when the sign bit is set. Otherwise keep wire.
157 2 received expected ? Return 0x80 if the received byte differs from expected. Otherwise return zero.
158 2 header & Keep only the low four channel bits.
159 1 channel <=:>= Test whether channel fits into the low four bits. The supplied input is nonnegative.
160 2 mask ^ Flip only the masked bit in the byte 0x5A.
161 1 slotId * Compute the byte address of slotId when each slot holds four bytes.
162 2 index ? Encode the next free slot as index plus one. For the last slot, number 7, emit 255 instead.
163 2 links slot [ Read the link at the head slot.
164 2 versions slot +=:++ Increment the selected generation and use its new value.
165 1 unsigned index < Cast index to unsigned and check it against an eight-slot capacity with one comparison.
166 1 handle & Keep the three low slot bits from handle.
167 2 owner & ~ Clear the owner mask from the full eight-bit occupancy map.
168 2 next slot oldHead = Link the selected slot to oldHead and yield the stored value.
169 2 visits limit >:< Report when visits strictly exceeds limit.
170 1 freeCount + Account for three active slots alongside the free count.
171 1 depth - Find the index of the last item in a stack of this depth.
172 2 attempts successful - Find the number of rejected releases.
173 1 from * + Locate column 2 of row from in a flat four-column matrix.
174 2 weight old ? Keep the cheaper of the new edge weight and the old cost.
175 2 skip ^ Toggle the excluded node off in an all-ones byte.
176 1 distance ? Keep the smaller of distance and 12.
177 1 distance - Find the remaining room between distance and the reserved value 255.
178 2 prev slot from = Store from as the predecessor at slot and use the value you just stored.
180 1 weight >:< Treat only positive weights as edges.
181 1 parent dest [ Follow the first parent link backward from dest.
182 1 index - Map a forward index to its mirror position in four entries.
183 1 vertices * Calculate the number of cells in a square adjacency matrix.
184 1 source * + Locate column 2 in the source row of a four-column table.
185 1 strspn line Use strspn to measure just the run of leading spaces.
186 1 p [ == Test whether the first byte at p is a plus sign.
187 2 earlier first ? Keep the first diagnostic when earlier is set. Otherwise use the letter T.
188 1 result && Check that result is between −10 and 10 inclusive.
189 1 inner + Evaluate the group by adding four to inner before the outer multiplication.
190 2 prefix digit + Add the new digit to the already shifted prefix.
191 1 long factor * INT_MAX Use long long for the product of factor and 60000. Test whether it exceeds INT_MAX.
192 1 divisor != Detect a nonzero divisor before the next expression attempts division.
193 1 factor * Multiply factor by three before the addition on the next line.
194 1 debit - Subtract debit from 22. Leave the next subtraction for the line below.
195 1 suffix tail [ Test whether the byte at the tail position is the string terminator.
196 1 offset + Convert a zero-based offset to a one-based column.
197 1 record * Calculate the starting byte of a five-byte record.
198 1 key ^ Combine the character S with key using XOR.
199 1 used == Test whether all sixteen slots are in use.
200 1 finished ? Emit the commit marker 0xA5 only for a finished record. Use zero for the other case.
201 1 op [ == Look up op in the string "DS" and test for the letter S.
202 2 table slot key = Store 50 plus key at the selected slot and return the stored value.
203 1 torn - Determine how many complete records precede the torn one. Record numbers start at one.
204 2 key check && ^ Require key below eight and check equal to the XOR of key and 42.
205 1 used - Find the last occupied position when used slots are filled from zero.
206 1 bit << ^ Flip the selected bit in 45 with a one-bit mask.
207 1 op [ != Read the selected character in "SDX". Any character other than X finishes the record.
208 2 mask & ~ Remove the deleted entries from an eight-bit all-ones map.
209 1 int64_t gain * Cast 30000 to int64_t before multiplying by gain.
210 1 halfSteps ? + Add a bias of −1 for negative halfSteps and +1 otherwise.
211 2 wide INT16_MAX ? / Clamp wide to INT16_MAX before dividing by 256.
212 2 wide INT16_MIN ? / Raise wide to at least INT16_MIN before dividing by 256.
213 1 delay % - Starting at index 2, move back by delay within an eight-slot ring. Keep the dividend nonnegative.
214 1 history in = Store in at index 2 of history. Use the value of that assignment.
215 1 weights tap [ Select the coefficient that belongs to tap.
216 1 steady * Multiply a steady input by the sum of the filter weights 1, 2 and 1.
217 1 abs sample Use abs to measure the magnitude of this signed sample.
218 1 magnitude * + Add the square of magnitude to an energy of 900.
219 1 adc - Remove the midpoint bias of 128 from the ADC reading.
220 2 scaled ? Limit scaled to a maximum of 127.
221 1 cap - Build a candidate wrap mask by subtracting one from cap.
222 1 position + & Advance one position and wrap with the mask for eight entries.
223 1 atomic_load_explicit tail memory_order_acquire & Load tail with acquire ordering.
224 2 after tail != Check that the proposed next position differs from tail.
225 1 q value = Assign value to the first element of q before publishing.
226 1 atomic_load_explicit published memory_order_acquire & Acquire the published count before reading the entry.
227 1 queue tail [ Copy the queue entry at tail.
228 1 tail & + Advance tail with a mask for eight slots.
229 1 occupied + Count the slots that would be occupied after one more admission.
230 1 burst ? - A burst can use five free slots. Count only the excess, or return zero if it fits.
231 1 drain231 count Ask drain231 to consume the requested count.
232 1 cmd == Recognize a question mark as a control character.
233 1 address << Shift the device address left by one to make room for the direction bit.
234 2 prefix read | Add the read bit to prefix with bitwise OR.
235 1 driver phase = Assign phase to the driver’s state member and return that value.
237 2 now start uint8_t - Subtract start from now and narrow the difference to an eight-bit unsigned value.
238 1 ticks >=:<= Trigger a timeout at eight ticks or later.
239 1 address * Double the address to encode a write.
240 1 complete ? Select state 3 after completion. Until then remain in state 2.
241 1 high << Move high into the upper byte position.
242 1 low | Merge low with the fixed high byte in 0x1900.
243 1 events - Find the zero-based index of the final event.
244 1 raw / * Convert raw from units of 1/256 to tenths. Divide in floating point before scaling and truncating.
245 1 used - Subtract used from a capacity of sixteen bytes.
247 1 index * Convert a halfword index to a byte offset.
248 2 address + Step past a two-byte instruction.
249 2 ins >> Move the five high opcode bits of a 16-bit halfword down to bit zero.
250 2 ins >> & Extract the three register bits beginning at bit 8.
251 1 regs [ Save register 2 before computing the new result.
252 2 uint8_t before amount - Use unsigned subtraction and narrow the difference to eight bits.
253 2 result == Set the zero flag only for a zero result.
254 1 uint32_t value >> Cast value to uint32_t and extract bit 31.
255 1 step * + Compute the fetch address from a base of 0x10 and a two-byte stride.
256 1 op || Recognize opcodes 4, 6 and 7 with equality tests joined by logical OR.
257 1 limit && Require limit to lie between 1 and 8 inclusive.
258 2 previous first ? Select first when previous is negative. Otherwise retain previous.
259 2 release limit + Add the relative limit to release to form an absolute deadline.
260 2 planned period + Schedule the next release one period after planned.
261 1 finish >:< Flag a finish strictly after tick 10.
262 2 late cost ? - Count excess work beyond seven only for a late job. Otherwise return zero.
263 1 remaining != Test whether work remains.
264 2 due previous ? Choose task 4 when its due time is earlier than previous. Keep task 2 on a tie or a later deadline.
265 2 next previous && != Count a transition only if next is nonnegative and differs from previous.
266 2 remaining == Test for completion after the decrement.
267 1 late >:< Return one when lateness is positive.
268 1 idle - Find the busy ticks in a twenty-tick window.
269 2 map slot [ < Test whether the mapping at slot is negative.
270 2 owner frame [ == Test whether frame has the unowned marker −1.
271 1 hand % + Advance the clock hand by one, wrapping at eight frames.
272 2 bits slot & ~ << Clear just the reference bit at slot.
273 1 page * Find the backing-store offset of a sixteen-byte page.
274 2 slot & ~ << Clear bit slot in an eight-bit all-ones map.
275 1 dirty != Normalize dirty to a zero or a one.
276 2 map slot page % = Store the next page number modulo four at slot. Use the stored result.
277 1 address >> Remove the low four offset bits to get the page number.
278 1 address & Isolate the low four offset bits.
279 2 modified << | Keep bit zero high and put modified into bit one.
280 2 translated value * = Store value through translated and return the assigned value.
281 1 row * + Locate column 7 in a display with 24 pixels per row.
282 1 clear < Test whether a fragment at depth 40 is nearer than the clear value. Smaller depth wins.
283 1 x - Measure the signed displacement of x from the origin at 8.
284 1 x * - Compute the determinant of the vectors (8, 4) and (x − 4, 4) in that order.
285 1 x - Subtract the left edge at 7 from x to obtain the closing-edge distance.
286 1 x && Accept a point when both reversed edge values, 7 minus x and x minus 17, are nonpositive.
287 1 incoming < Compare incoming against a stored depth of 54. Reject ties.
288 1 depth ? Keep the nearer of depth and 90. Smaller values are nearer.
289 1 width * Find twice the area of a triangle with this width and height 6.
290 1 right ? Clamp the rightmost column to the largest legal index on a 24-column panel.
291 1 layer ? Choose color 3 for layer zero and color 6 otherwise.
292 1 x ? Keep x if it is below 24. Otherwise return 23.
293 1 row * + Find column 5 in a row-major array with seven columns.
294 1 lane < Only lanes below 11 contain real elements. Compute the validity flag.
295 2 terms * Each product is 2 times 3. Compute the total for the supplied number of terms.
296 1 k * + Find column 2 of row k in a five-column matrix.
297 1 lane / % * Map a lane into the right four columns of an eight-column matrix. Rows hold four lanes.
298 1 lane / % * Map a lane into a four-column tile beginning at row 4, column zero of an eight-column matrix.
299 1 length + / Round up the number of four-element phases required to cover length.
300 2 partial term + Accumulate term into the existing partial sum.
301 1 width - Find the index of the last participating lane.
302 1 lane / % * Locate the lane’s output in an eight-column matrix. The four-column tile starts at row 2, column 1.
303 1 width + / Round up the number of four-column blocks needed to cover width.
304 2 actual != Report an error whenever actual differs from 42.
`
export function makeDrills(labs){
 const result={...drills}
 for(const row of (tasks+repairs).trim().split(/\r?\n/).filter(Boolean)){
  const match=row.match(/^(\d+) ([12]) (.*?) ([A-Z](?:[a-z]| ).*)$/)
  if(!match)throw Error(row)
  const [,id,slot,method,task]=match
  const lab=labs[id]
  const full=program(lab,lab.value)
  const line=lab.lines[slot]
  const fill=line.slice(line.indexOf('=')+1,-1).trim()
  const starter=full.replace(line,()=>line.slice(0,line.indexOf('=')+1)+' /* TODO */;')
  if(!fill||starter===full||id in result)throw Error(row)
  const input=n=>lab.lines[0].replace('@',n)
  const expected=n=>[n,...lab.samples.slice((n-lab.min)*2,(n-lab.min)*2+2)].join(' ')
  const samples=[...new Set([lab.value,lab.min,lab.max,Math.floor((lab.min+lab.max)/2)])]
  result[id]={title:'Find '+lab.names[slot],id:'drill'+id,task,method,fill,starter,answer:full,hint:lab.captions[slot],
   tests:[['',expected(lab.value)]],variants:samples.slice(1).map(n=>[input(lab.value),input(n),expected(n)])}
 }
 return result
}

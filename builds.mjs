export const briefs=[]
function project(c,title,overview,plan,tests,source){
 const parts=[]
 const answer=source.trim().replace(/«(.+?)»/gs,(_,spec)=>{
  let [label,hint,method,code]=spec.split('¦')
  if(!code)throw Error(title+' '+spec)
  parts.push({label,hint,method,code})
  return '/* Part '+parts.length+' */ '+code
 })+'\n'
 const starter=parts.reduce((text,p,i)=>text.replace('/* Part '+(i+1)+' */ '+p.code,'/* Part '+(i+1)+' */ /* TODO '+(i+1)+' */'),answer)
 briefs.push({c,title,overview,plan,tests,answer,starter,parts})
}
project(2,'Build a serial monitor',
'Your monitor receives 0 and 1 readings from a switch. Spaces and line breaks are harmless. Any other byte indicates a damaged sample. A # ends the frame. Report how often the switch was high, how many samples were lost and the high percentage.',
'Trace 01x1#0 on paper. Four bytes arrive before the marker, but only three count toward the percentage. The last zero belongs to a future frame. Keep counters as integers and convert once at the end. If there are no valid samples, report 0.0 percent.',
['01x1#0','1111','x#','10 00\n1','1?0#11'],
String.raw`
#include <stdio.h>

int main(void) {
    int high = 0;
    int low = 0;
    int damaged = 0;
    int byte;

    // Read just the first frame.
    while ((byte = getchar()) != EOF) {
        «Frame boundary¦Break on the character # before counting it.¦byte break if¦if (byte == '#') break;»
        if (byte == ' ' || byte == '\n') continue;

        // Keep the three categories mutually exclusive.
        «Classify a sample¦Switch on byte. Count '0' in low and '1' in high. Use default for damaged.¦switch case low high damaged default break¦switch (byte) {
        case '0':
            ++low;
            break;
        case '1':
            ++high;
            break;
        default:
            ++damaged;
        }»
    }

    int valid = «Count accepted samples¦Combine the two valid counters only.¦low high +¦low + high»;
    double percent = 0.0;
    if (valid > 0) {
        «Convert to a percentage¦Multiply high by 100.0 before dividing by valid.¦percent high valid * /¦percent = high * 100.0 / valid;»
    }

    printf("valid=%d high=%d lost=%d\n", valid, high, damaged);
    printf("duty=%.1f%%\n", percent);
    return 0;
}
`)
project(5,'Build a rolling recorder',
'Keep a history of the four most recent single-digit readings. Ignore other bytes. A status request should be able to print the retained samples oldest first and display their maximum. You have space for exactly four ints.',
'Compare the states after 12, 1234 and 12345. cursor always names the next write. Before the first wrap the oldest slot is zero. Once full, the next slot to overwrite is also the oldest. Track the count separately so zero is a valid sample.',
['12345','91','7a009462','bad','0000'],
String.raw`
#include <stdio.h>
enum { CAP = 4 };

static void push(int *data, int *cursor, int *count, int value) {
    «Write a reading¦Use the index stored through cursor to update data.¦data cursor * value¦data[*cursor] = value;»
    «Advance the ring¦Move the cursor forward by one and wrap it modulo CAP.¦cursor * % CAP¦*cursor = (*cursor + 1) % CAP;»
    if (*count < CAP) ++*count;
}

static int peak(const int *data, int count) {
    int best = data[0];
    «Find the peak¦Loop over the remaining occupied elements and update best only for a larger value.¦for:while best data count if¦for (int i = 1; i < count; i++) {
        if (data[i] > best) best = data[i];
    }»
    return best;
}

static void display(const int *data, int count, int cursor) {
    if (!count) {
        puts("empty");
        return;
    }
    int first = count == CAP ? cursor : 0;
    for (int i = 0; i < count; i++) {
        int slot = «Recover time order¦Move i positions past first, wrapping at CAP.¦first i % CAP +¦(first + i) % CAP»;
        printf("%d ", data[slot]);
    }
    printf("peak=%d\n", peak(data, count));
}

int main(void) {
    int data[CAP] = {0};
    int cursor = 0, count = 0, ch;
    while ((ch = getchar()) != EOF) {
        if (ch < '0' || ch > '9') continue;
        «Connect input to storage¦Call push with data, addresses of cursor and count, and the decoded digit.¦push cursor count & ch -¦push(data, &cursor, &count, ch - '0');»
    }
    display(data, count, cursor);
    return 0;
}
`)
project(8,'Build a packet inspector',
'Decode space-separated hexadecimal event bytes from a logic analyzer. The high nibble is the channel and the low nibble is its flags. Maintain a count and the union of observed flags per channel. Report only active channels in numerical order.',
'For bytes 21 and 24, both events belong to channel two. Combining the flags should give five. A repeated byte must increase the count without cancelling a flag. Run an empty capture and one that contains a channel with zero flags.',
['21 24 03','FF 10 13 13','00 00 80','A5 0C AF 81 0A',''],
String.raw`
#include <stdint.h>
#include <stdio.h>

enum { CHANNELS = 16 };
typedef struct { unsigned count, flags; } Summary;

static void record(Summary *entry, unsigned flags) {
    ++entry->count;
    «Combine flags¦OR new flags into the field through the entry pointer.¦entry -> flags |=:|¦entry->flags |= flags;»
}

static void inspect(Summary *table, uint8_t byte) {
    unsigned channel = «Decode channel¦Shift byte by one nibble to the right.¦byte >>¦byte >> 4»;
    unsigned flags = «Isolate flags¦Keep the four lowest bits with AND.¦byte &¦byte & 0x0fu»;
    «Pass a record¦Call record with the address of the correct table element and its flags.¦record channel flags table¦record(&table[channel], flags);»
}

static void report(const Summary *table) {
    for (unsigned i = 0; i < CHANNELS; ++i) {
        const Summary *item = &table[i];
        «Skip idle channels¦Skip an entry only if its count is zero, even when flags are zero.¦count continue¦if (!item->count) continue;»
        printf("ch%u n=%u mask=%X\n", i, item->count, item->flags);
    }
}

int main(void) {
    Summary table[CHANNELS] = {0};
    unsigned code;
    while (scanf("%2x", &code) == 1) {
        inspect(table, (uint8_t)code);
    }
    report(table);
    return 0;
}
`)
project(11,'Build a bounded spooler',
'A producer offers digits faster than an output device can process them. A dot drains one job and end of input drains the rest. Record rejected jobs and write accepted bytes in FIFO order. Model both roles on one thread.',
'The four-slot ring keeps one slot vacant. Work through 1234.5 on paper. The fourth offer is dropped. The dot creates space for five. A separate atomic counter tracks losses, but a real concurrent queue would also need synchronization for access to the slots.',
['1234.5','...45','123456789','1.2.3.4.','123...456'],
String.raw`
#include <stdio.h>
#include <stdbool.h>
#include <stdatomic.h>

enum { SIZE = 4 };
typedef struct {
    char data[SIZE];
    unsigned read, write;
    atomic_uint rejected;
} Queue;

static unsigned next(unsigned i) {
    return «Wrap a slot¦Advance i modulo SIZE.¦i % SIZE¦(i+1) % SIZE»;
}

static void offer(Queue *q, char byte) {
    unsigned after = next(q->write);
    if («Detect a full ring¦The write must leave one slot empty before read.¦after read ==¦after == q->read») {
        «Count a loss¦Use atomic_fetch_add_explicit with relaxed ordering to add one.¦atomic_fetch_add_explicit rejected memory_order_relaxed¦atomic_fetch_add_explicit(&q->rejected, 1, memory_order_relaxed);»
        return;
    }
    q->data[q->write] = byte;
    q->write = after;
}

static bool send_one(Queue *q, FILE *out) {
    if (q->read == q->write) return false;
    int byte = «Select the next byte¦Use the read cursor as the data subscript.¦data read¦q->data[q->read]»;
    if (fputc(byte, out) == EOF) return false;
    «Commit the read¦Advance read with next only after a successful write.¦read next =¦q->read = next(q->read);»
    return true;
}

int main(void) {
    Queue q = {0};
    int c;
    while ((c=getchar()) != EOF) {
        if (c == '.') send_one(&q, stdout);
        else if (c >= '0' && c <= '9') offer(&q, (char)c);
    }
    while (send_one(&q, stdout)) {}
    if (ferror(stdout)) return 1;
    printf(" rejected=%u\n", atomic_load(&q.rejected));
    return 0;
}
`)
project(13,'Build a board bring-up test',
'Decode a synthetic instruction stream that drives a four-pin board. Hex bytes use opcode one to set a pin, two to clear it and three to toggle it. Reject unsupported commands and invalid pin numbers before touching the model register.',
'This instruction encoding is for our simulated board. It borrows the mask-and-shift method used to decode Thumb instructions. Each accepted command records a snapshot. RAM holds the simulated output latch, so a read-modify-write is allowed here.',
['10 11 20 32','13 13 33','04 44 14 22','12 30 31 32 33'],
String.raw`
#include <stdint.h>
#include <stdbool.h>
#include <stdio.h>
typedef struct {
    volatile uint32_t output;
    unsigned accepted, errors;
} Board;

static bool apply(Board *b, unsigned op, unsigned pin) {
    if (pin >= 4) return false;
    uint32_t mask = «Create the mask¦Shift unsigned 1u by pin.¦1u pin <<¦1u << pin»;
    switch (op) {
    case 1:
        «Drive high¦Use OR assignment on output with mask.¦output mask |=¦b->output |= mask;»
        break;
    case 2:
        «Drive low¦AND output with the complement of mask.¦output mask &= ~¦b->output &= ~mask;»
        break;
    case 3:
        «Toggle a pin¦Use XOR assignment to invert only the selected bit.¦output mask ^=¦b->output ^= mask;»
        break;
    default:
        return false;
    }
    return true;
}

static void execute(Board *b, unsigned instruction) {
    unsigned op = instruction >> 4;
    unsigned pin = instruction & 15;
    if («Dispatch the operation¦Pass the board pointer, opcode and pin to apply.¦apply op pin b¦apply(b, op, pin)») {
        ++b->accepted;
        printf("%X ", (unsigned)b->output);
    } else {
        ++b->errors;
    }
}

int main(void) {
    Board board = {0};
    unsigned byte;
    while (scanf("%2x", &byte)==1) execute(&board, byte);
    printf("ok=%u errors=%u\n", board.accepted, board.errors);
    return 0;
}
`)
project(16,'Build a compute dispatcher',
'A kernel receives a request for a section of a sixteen-element shared buffer. Validate its bounds, split it into blocks of four threads and update each selected sample exactly once. Report launch geometry and a checksum for the entire memory image.',
'Keep logical thread indices relative to the request. Check every index before adding the base offset. A partial final block must leave neighboring elements unchanged. A length of zero at the end is a valid request with no work.',
['3 5 2','0 16 1','15 2 4','16 0 3','5 1 7'],
String.raw`
#include <stdio.h>
#include <stdbool.h>

enum { WORDS = 16, WIDTH = 4 };
typedef struct { unsigned base, length, increment; } Job;

static bool valid(Job j) {
    return «Validate the range¦Check base against WORDS before comparing length with remaining space.¦base length WORDS && -¦j.base <= WORDS && j.length <= WORDS - j.base»;
}

static unsigned launch(unsigned *mem, Job j) {
    unsigned blocks = «Round up the launch¦Add WIDTH minus one to length before dividing by WIDTH.¦length WIDTH / +¦(j.length + WIDTH - 1) / WIDTH»;
    for (unsigned block=0; block<blocks; ++block) {
        for (unsigned lane=0; lane<WIDTH; ++lane) {
            unsigned i = «Compute thread ID¦Use block, WIDTH and lane to form a unique index.¦block WIDTH lane * +¦block * WIDTH + lane»;
            «Guard the tail¦Skip threads with i at or beyond the requested length.¦i length continue¦if (i >= j.length) continue;»
            «Write inside the window¦Add increment to mem at base plus i.¦mem base i increment +=¦mem[j.base+i] += j.increment;»
        }
    }
    return blocks;
}

int main(void) {
    unsigned memory[WORDS] = {0};
    Job job;
    if (scanf("%u%u%u", &job.base, &job.length, &job.increment)!=3) return 1;
    if (!valid(job)) {
        puts("rejected");
        return 0;
    }
    unsigned blocks = launch(memory,job);
    unsigned checksum = 0;
    for (unsigned i=0; i<WORDS; ++i) checksum += memory[i]*(i+1);
    printf("blocks=%u checksum=%u\n", blocks, checksum);
    return 0;
}
`)

const contracts=[
[
 'decimal¦for:while isdigit digit:value:result¦Parse nonempty decimal text through MAX_VALUE, reject overflow before multiplication and write the result only on success.',
 'parse¦decimal channel value¦Require one digit and a colon, check the channel and parse the remaining digits. Commit a complete Reading only on success.',
 'add¦count sum peak¦Update the selected channel’s count, sum and highest value in place.',
 'report¦printf count sum peak double¦Skip silent channels. Print channel, count, mean to one decimal and peak in index order, then the rejection count.'
],[
 'put16¦>> p x¦Serialize x into two bytes, most significant first.',
 'get16¦<< p |¦Read two big-endian bytes as one unsigned word.',
 'crc16¦0xffff:0xFFFF 0x1021:0x1021u ^:^= <<:<<=¦Start at 0xFFFF, mix each byte high, then do eight shift and conditional XOR steps with 0x1021.',
 'encode¦put16 crc16 VERSION¦Pack the version and channel, store sequence and signed reading, then append the payload CRC.',
 'decode¦get16 signed16 crc16 FRAME VERSION¦Validate length, version and CRC first. Unpack the low nibble, sequence and signed value into out.'
],[
 'init¦nodes next NONE SLOTS¦Clear all counters, point head at slot zero and link free slots in index order, ending at NONE.',
 'take¦head next version peak live¦Return an invalid ticket if empty. Otherwise unlink a slot, mark it live, advance its version, clear its bytes and update counts.',
 'lookup¦index version live NULL¦Return a pointer only for a valid index, live slot and matching generation.',
 'release¦lookup head live count¦Use lookup to reject stale handles. Return valid slots to the head and decrease count exactly once.',
 'audit¦next live SLOTS count¦Reject invalid indices, cycles or live nodes on the free chain. Confirm that free plus live equals capacity.'
],[
 'choose¦settled dist INF¦Scan for the closest unsettled node with finite distance. Return minus one when none qualifies.',
 'relax¦prev dist INF¦Check for overflow before adding the link cost. Store a better distance and its predecessor together.',
 'solve¦choose relax settled cost¦Initialize routes with only the source at distance zero. Settle one minimum at a time and relax its positive outgoing links.',
 'show¦prev printf INF¦Handle an unreachable target. Walk backward to the source and print the cost and path in forward order.'
],[
 'accept¦peek expected pos¦Consume one matching token after optional whitespace. Return false without consuming a different token.',
 'atom¦accept expression depth isdigit bounded¦Parse a decimal literal or parenthesized expression. Limit nesting to 16, require a closing parenthesis and report missing numbers.',
 'product¦atom accept bounded fail¦Fold multiplication and division left to right. Widen products, enforce range and report zero divisors.',
 'expression¦product peek bounded¦Consume one product, then fold plus or minus and another product while no error has occurred.'
],[
 'append¦record MARK check COMMITTED used¦Refuse a full log. Stage the fields and checksum with an invalid marker. Commit and advance only when finish is true.',
 'apply¦present OP KEY VALUE¦Set the selected key’s presence from the S opcode and retain the latest value.',
 'recover¦record MARK check apply used¦Clear volatile state and replay valid committed records. Stop on the first invalid marker, key or checksum.',
 'damage¦record used VALUE ^:^=¦Flip the low bit of the final committed value without updating the checksum. Leave an empty log alone.'
],[
 'scale¦int64_t UNITY gain /¦Use a wide product and round half away from zero before dividing by UNITY.',
 'saturate¦INT16_MAX INT16_MIN clipped¦Clamp both output rails. Increment the clipped counter exactly once per out-of-range input.',
 'smooth¦TAPS delayed history index¦Insert the input into the ring, compute the normalized three-tap [1,2,1] convolution and advance the cursor.',
 'measure¦abs peak energy count¦Track absolute peak, total squared magnitude and sample count using a wide energy accumulator.'
],[
 'next¦MASK &¦Use the power-of-two ring mask to advance one position.',
 'push¦atomic_load_explicit memory_order_acquire memory_order_release next data atomic_store_explicit¦Reserve one empty slot. Observe tail with acquire and publish head with release after copying the input byte.',
 'pop¦atomic_load_explicit memory_order_acquire memory_order_release next data atomic_store_explicit¦Check published head, copy the queued byte through out, then release the advanced tail.',
 'on_rx¦push atomic_fetch_add_explicit memory_order_relaxed¦Attempt one nonblocking push. Count a failed arrival with a relaxed atomic increment.'
],[
 'address_byte¦address read << |¦Combine the seven-bit address with the direction bit.',
 'enter¦state since now¦Store the new state and its start time together.',
 'finish¦DONE ERROR puts¦Print STOP or ABORT and record the corresponding terminal state.',
 'event¦switch enter finish send address_byte TIMEOUT¦Handle START, write address, register selection, repeated START, read address and both data bytes. Abort after four ticks, on N or an unexpected event. Ignore terminal events.'
],[
 'load¦scanf bytes size IMAGE_SIZE >>¦Read hex halfwords into a bounded image in little-endian byte order.',
 'fetch¦pc bytes size <<¦Check alignment and room for two bytes. Read a halfword and advance the byte PC by two on success.',
 'decode¦>> &¦Return the high five opcode bits, next three register bits and low eight immediate bits.',
 'execute¦rd imm negative zero switch¦Execute opcodes 4, 6 and 7 as move, add and subtract. Reject other codes. Update the destination and both flags.'
],[
 'release¦release remaining period due¦On an arrival, replenish cost, set the absolute deadline and advance the next release by a period.',
 'expire¦remaining missed due¦Count unfinished work at its deadline and discard it once.',
 'pick¦remaining due count¦Select the earliest deadline among tasks with work. Break ties by lower index and return minus one for idle.',
 'tick¦pick trace switches remaining finished idle¦Count direct task switches, trace idle as a dot or the job as A onward, and execute one unit of the selected job.'
],[
 'select_frame¦hand FRAMES referenced¦Rotate through frames. Accept free or unreferenced slots, clearing each reference bit you skip.',
 'evict¦dirty writes map memcpy¦Save a dirty resident page to disk, count the write and invalidate its mapping. Ignore an unused frame.',
 'load¦select_frame evict memcpy faults referenced¦Resolve hits or service misses, install both mapping directions, refresh the reference bit and return the frame pointer.',
 'translate¦PAGES SIZE SHIFT load dirty¦Reject invalid addresses. Load the page, mark stores dirty and return the correct byte pointer.'
],[
 'edge¦a b p * -¦Return the signed determinant of the edge and the vector to p.',
 'inside¦edge && ||¦Accept both vertex windings including boundary points. Test all three directed edges.',
 'fragment¦offset color depth¦Write ink and depth only for a strictly nearer fragment.',
 'draw¦edge inside fragment WIDTH HEIGHT¦Discard zero-area triangles, clip their bounding box and test integer points before writing fragments.'
],[
 'get¦rows cols data¦Read a matrix element, returning zero outside either dimension.',
 'reference¦data cols *¦Compute a scalar dot product using direct row-major indexing, independently of get.',
 'stage¦get left right loads¦Fill both input tiles with zero-padded values using row, col and base. Count two logical loads per lane.',
 'block¦stage phases stores TILE¦Accumulate all K phases into a tile of sums, count phases and commit only in-bounds outputs while counting stores.'
]]
const extraCases=[
 '0:1\n0:2\n1:03\n3:8\n2:0','7 32768 -1 1','AAFFARAARR','4 4 0 3\n0 1 7\n0 1 1\n1 3 2\n2 3 1',
 ' 20 / ( 4 + 1 ) * 3 - 9','S 3 12 D 3 S 2 0 X 1 4 R','-5 384 3 -10 22 -18 100 0',
 'abcde..fghij/k/','SA.SAHL','2201 3202 3A03 2307','2 9\n3 1 2\n5 2 3','R 1 W 9 42 R 17 R 25 R 33 R 9',
 '7 -2 22 1 10 7 1 T','5 7 3 9'
]
export function synthesize(p,c){
 const index=Number(p.file.slice(0,2))-1
 const parts=contracts[index].map(line=>{
   const [label,method,task]=line.split('¦')
   const head=new RegExp('^static [^\\n]*\\b'+label+'\\([^;{]*\\) \\{\\n','m').exec(p.program)
   if(!head)throw Error('Missing function '+label)
   const start=head.index+head[0].length
   const end=p.program.indexOf('\n}',start)
   const code=p.program.slice(start,end)
   const lessons=p.chapters.flatMap(ch=>ch.items).filter(t=>t.start>=start&&t.start<end)
   return {label,method,task,start,end,code,hint:lessons.map(t=>t.body).join(' ')||task}
 })
 let answer=p.program,starter=answer
 for(let i=parts.length-1;i>=0;i--){
   const {start,end}=parts[i]
   const prefix=answer.slice(0,start)+'    /* Part '+(i+1)+' */\n'
   answer=prefix+answer.slice(start)
   starter=prefix+'    /* TODO '+(i+1)+' */'+starter.slice(end)
 }
 return {c,title:'Build · '+p.name,overview:p.context,
   plan:'Implement the missing functions in one file. Keep the signatures and numbered Part comments. Complete each body using its contract, then run the whole program. Your draft survives closing the app.¶Compare the sample output with the values you predict by hand. The final tests include a fresh case from outside the guided lessons.',
   tests:[...p.tests.map(t=>t[0]),extraCases[index]],starter,answer,parts}
}

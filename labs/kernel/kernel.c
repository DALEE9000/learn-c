#include <stdint.h>

extern uint32_t _stack, _data, _edata, _load, _bss, _end;
void reset(void);
static void fault(void) { for (;;) {} }
__attribute__((section(".vectors"),used))
const uintptr_t vectors[16] = {
    (uintptr_t)&_stack, (uintptr_t)reset, (uintptr_t)fault, (uintptr_t)fault
};

volatile unsigned a, b, ticks;
volatile unsigned period = 3;
static void task_a(void) { ++a; }
static void task_b(void) { ++b; }

__attribute__((noinline))
void checkpoint(void) { __asm__ volatile ("nop"); }

void reset(void) {
    uint32_t *src = &_load;
    for (uint32_t *p = &_data; p < &_edata; ) *p++ = *src++;
    for (uint32_t *p = &_bss; p < &_end; ) *p++ = 0;

    for (;;) {
        if (ticks % 2 == 0) task_a();
        if (ticks % period == 0) task_b();
        if (++ticks == 6) checkpoint();
    }
}

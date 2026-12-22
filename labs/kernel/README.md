# Boot your first dispatcher

Use an Arm GNU bare-metal toolchain, QEMU with Arm system emulation and arm-none-eabi-gdb or gdb-multiarch. Run these commands from the extracted folder.

```sh
arm-none-eabi-gcc -mcpu=cortex-m3 -mthumb -g -Og -ffreestanding -nostdlib -T kernel.ld kernel.c -o kernel.elf
arm-none-eabi-objdump -h -d kernel.elf
qemu-system-arm -M mps2-an385 -kernel kernel.elf -nographic -S -gdb tcp:127.0.0.1:1234
```

In a second terminal run `arm-none-eabi-gdb kernel.elf` and enter

```
target remote 127.0.0.1:1234
x/2wx 0
break reset
continue
info registers
break checkpoint
continue
print ticks
print a
print b
print period
```

1. Look for 0x20010000 in the first word at zero. The second word points to reset with its low bit set. Find reset in the disassembly.
2. Follow the copy from the load address to RAM. The initialized period should be 3. Zeroing BSS prepares the counters.
3. Expect ticks = 6, a = 3, b = 2. These ticks count passes through the loop. There is no clock interrupt.
4. Change period to 4. Predict B at tick 12, move the checkpoint there, rebuild and restart QEMU. Expect 3.
5. Replace the two if statements with a table of periods and void function pointers. Add task C every five passes. After 12 passes expect a = 6, b = 3, c = 3.
6. Stretch goal — add a SysTick handler at vector 15, count elapsed interrupts and dispatch outside the handler. Define a policy for missed deadlines before adding slow work.

This tiny cooperative kernel has no isolation, preemption or separate stacks. Leave interrupts disabled at the peripheral level until you have installed handlers. Exit QEMU with Ctrl+A then X.

ENTRY(reset)
MEMORY {
    ROM (rx) : ORIGIN = 0, LENGTH = 256K
    RAM (rwx) : ORIGIN = 0x20000000, LENGTH = 64K
}
SECTIONS {
    .vectors : { KEEP(*(.vectors)) } > ROM
    .text : { *(.text*) *(.rodata*) } > ROM
    .data : { _data = .; *(.data*) . = ALIGN(4); _edata = .; } > RAM AT > ROM
    _load = LOADADDR(.data);
    .bss : { _bss = .; *(.bss*) *(COMMON) . = ALIGN(4); _end = .; } > RAM
    _stack = ORIGIN(RAM) + LENGTH(RAM);
}

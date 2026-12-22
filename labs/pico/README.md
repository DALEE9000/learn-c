# A one-second heartbeat

Target the original RP2040 Raspberry Pi Pico without wireless. The Pico W controls its LED differently. This project uses only the onboard LED.

Install CMake, an Arm GNU embedded compiler and the Raspberry Pi Pico SDK with submodules. Point PICO_SDK_PATH at the SDK root. From this folder run

```sh
cmake -S . -B build -DPICO_BOARD=pico
cmake --build build
```

1. Inspect main.c. gpio_init configures the pin for software control. The direction must be output before the program drives the LED.
2. Loading firmware replaces the existing application. Use a spare board or keep a backup of its current firmware. Hold BOOTSEL while connecting the Pico by USB. Release it and copy build/heartbeat.uf2 onto the RPI-RP2 volume.
3. Expect a short flash followed by a longer pause. Change on to 800, rebuild and reload. The period stays roughly constant while the bright phase lengthens.
4. Implement two 100 ms flashes separated by 100 ms of darkness and finish with 700 ms dark. Sketch a timing diagram before you code. Confirm ten cycles take about ten seconds.
5. Replace blocking delays with a phase index and deadlines using time_us_64(). Check deadlines on every loop iteration and advance from the previous deadline to limit drift. Count how much other work fits between transitions.

Keep on no greater than period. Unsigned subtraction wraps if this invariant fails.

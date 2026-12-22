#include "pico/stdlib.h"

int main(void) {
    const uint led = PICO_DEFAULT_LED_PIN;
    const unsigned period = 1000, on = 300;
    gpio_init(led);
    gpio_set_dir(led, GPIO_OUT);
    for (;;) {
        gpio_put(led, 1);
        sleep_ms(on);
        gpio_put(led, 0);
        sleep_ms(period - on);
    }
}

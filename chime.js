const key = 'learn-c-chime'
let context, sound, playing

export const chimeEnabled = () => localStorage.getItem(key) !== 'off'

export function toggleChime() {
  const enabled = !chimeEnabled()
  localStorage.setItem(key, enabled ? 'on' : 'off')
  if (!enabled) playing?.stop()
}

// Unlock audio on the actual button press, before the compiler replies.
export function prepareChime() {
  if (!chimeEnabled() || !window.AudioContext) return
  try {
    context ??= new AudioContext()
    if (context.state !== 'running') context.resume().catch(() => {})
  } catch {
    // A browser may block audio. Answer checking should still work.
  }
}

function makeChime(ctx) {
  const rate = ctx.sampleRate
  const buffer = ctx.createBuffer(1, Math.ceil(rate * 0.92), rate)
  const samples = buffer.getChannelData(0)
  // E5, G5, C6. A short glassy overtone fades into a softer ringing tail.
  for (const [offset, hz, decay] of [[0, 659.25, .075], [.09, 784, .085], [.19, 1046.5, .125]]) {
    const start = Math.round(offset * rate)
    for (let i = start; i < samples.length; i++) {
      const t = (i - start) / rate
      const phase = 2 * Math.PI * hz * t
      const attack = 1 - Math.exp(-t / .003)
      const fade = Math.min(1, (samples.length - i) / (.03 * rate))
      const bell = Math.sin(phase) + .2 * Math.exp(-t / .045) * Math.sin(2.01 * phase)
      samples[i] += .13 * attack * Math.exp(-t / decay) * fade * bell
    }
  }
  return buffer
}

export function playChime() {
  if (!chimeEnabled() || !context || context.state === 'closed') return
  try {
    sound ??= makeChime(context)
    playing?.stop()
    const source = context.createBufferSource()
    source.buffer = sound
    source.connect(context.destination)
    source.start()
    playing = source
    source.onended = () => {
      source.disconnect()
      if (playing === source) playing = null
    }
  } catch {
    // Playback is optional even when the device changes mid-challenge.
  }
}

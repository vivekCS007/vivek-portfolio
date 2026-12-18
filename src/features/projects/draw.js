// Original project illustrations. The point field and waveform are illustrative, not product data.
const orange = '#ff5529'
function surface(canvas) {
  const w = canvas.clientWidth,
    h = canvas.clientHeight
  const dpr = Math.min(devicePixelRatio, 2)
  canvas.width = Math.round(w * dpr)
  canvas.height = Math.round(h * dpr)
  const ctx = canvas.getContext('2d')
  ctx.scale(canvas.width / 600, canvas.height / 400)
  return ctx
}
export function drawVectors(canvas) {
  const ctx = surface(canvas)
  let seed = 41
  function random() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  for (let layer = 0; layer < 2; layer++) {
    ctx.save()
    if (layer) {
      ctx.translate(600, 400)
      ctx.rotate(Math.PI)
    }
    for (let i = 0; i < 33; i++) {
      for (let j = -12; j < 145; j++) {
        const x = j * 5,
          t = i / 32
        const y =
          57 +
          Math.sin(x / 118 + 0.7) * 51 +
          Math.cos(x / 72 + t) * 22 +
          (t - 0.5) * (96 + Math.sin(x / 78 + 1) * 45) +
          28 * Math.cos(x / 121 + 4 * t)
        const size = (0.55 + random() * 0.95) * (1.4 - t * 0.6)
        ctx.fillStyle = random() < 0.09 ? '#fff' : orange
        ctx.globalAlpha = random() * 0.4 + 0.53
        ctx.beginPath()
        ctx.arc(x, y, size, 0, Math.PI * 2)
        ctx.fill()
      }
    }
    ctx.restore()
  }
}
export function drawWave(canvas) {
  const ctx = surface(canvas)
  const pulse = (x, c, w) => Math.exp(-(((x - c) / w) ** 2))
  for (let x = 0; x <= 600; x += 5) {
    const h =
      2 +
      (0.45 + 0.55 * Math.cos(x * 1.25) ** 2) *
        (22 * pulse(x, 75, 18) +
          82 * pulse(x, 168, 34) +
          134 * pulse(x, 255, 32) +
          52 * pulse(x, 341, 33) +
          102 * pulse(x, 415, 25) +
          38 * pulse(x, 472, 22) +
          18 * pulse(x, 527, 19))
    ctx.fillStyle = x > 202 && x < 303 ? orange : '#191919'
    ctx.fillRect(x, 188 - h, 2.8, 2 * h)
  }
}

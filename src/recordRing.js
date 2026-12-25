const TAU = 2 * Math.PI
const marks = Array.from({ length: 156 }, (_, i) => {
  const angle = (i * TAU) / 156
  return { angle, x: Math.sin(angle), y: -Math.cos(angle) }
})

// 与唱片的旋转解耦，十二点始终对应歌曲开头。
export function createRing(canvas, accent) {
  const ctx = canvas.getContext('2d')
  const radius = 212
  return function draw({ progress, phase, energy, pointer, hover, dragging }) {
    const scale = canvas.width / 496
    ctx.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height / 2)
    ctx.clearRect(-248, -248, 496, 496)
    ctx.strokeStyle = accent
    ctx.lineCap = 'round'
    ctx.globalAlpha = 0.17
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.arc(0, 0, 205, 0, TAU)
    ctx.stroke()
    const end = TAU * progress
    ctx.globalAlpha = 1
    ctx.lineWidth = dragging ? 3 : 1.7
    ctx.beginPath()
    ctx.arc(0, 0, 205, -Math.PI / 2, end - Math.PI / 2)
    ctx.stroke()
    ctx.lineWidth = 2.65
    for (const { angle: a, x, y } of marks) {
      const near = hover * Math.pow(Math.max(0, Math.cos(a - pointer)), 32)
      const crest =
        0.5 +
        0.25 * Math.sin(7 * a + phase) +
        0.16 * Math.sin(13 * a - phase * 1.5) +
        0.09 * Math.sin(35 * a + phase * 0.5)
      const length = 3 + near * 9 + energy * (2 + 20 * crest * crest)
      ctx.globalAlpha = Math.min(1, (a <= end ? 0.94 : 0.32 + crest * 0.28) + near * 0.45)
      ctx.beginPath()
      ctx.moveTo(x * radius, y * radius)
      ctx.lineTo(x * (radius + length), y * (radius + length))
      ctx.stroke()
    }
    ctx.globalAlpha = 1
    ctx.fillStyle = accent
    ctx.strokeStyle = '#fafafa'
    ctx.lineWidth = 1.6
    ctx.beginPath()
    ctx.arc(205 * Math.sin(end), -205 * Math.cos(end), dragging ? 6 : 4.2, 0, TAU)
    ctx.fill()
    ctx.stroke()
  }
}

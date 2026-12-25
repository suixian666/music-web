<script setup>
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import gsap from 'gsap'
import { format, reduced } from '../library'
import { createVinyl } from '../vinyl'
import { createRing } from '../recordRing'

const props = defineProps({ song: Object, running: Boolean, time: Number, seekable: Boolean })
const emit = defineEmits(['scrub', 'seek'])
const table = ref(null),
  disc = ref(null),
  vinyl = ref(null),
  label = ref(null),
  ring = ref(null)
const shown = shallowRef(props.song)
const changing = ref(!reduced)
const dragging = ref(false)
const canSeek = computed(() => props.seekable && props.song.duration > 0)
const fraction = computed(() => Math.min(1, Math.max(0, props.time / props.song.duration || 0)))
const armAngle = computed(() =>
  props.running && !changing.value && !dragging.value ? 1 + 10 * fraction.value : -18,
)
const TAU = Math.PI * 2
const motor = TAU / 11
const state = { angle: 0, speed: 0, energy: 0, phase: 0, hover: 0, x: 0, y: 0, pointer: 0 }
const cursor = { x: 0, y: 0, hover: 0 }
let webgl,
  drawRing,
  resize,
  visibility,
  swap,
  grip,
  visible = true,
  dirty = true
const clamp = gsap.utils.clamp

function coordinate(e) {
  const r = table.value.getBoundingClientRect()
  const x = (2 * (e.clientX - r.left)) / r.width - 1
  const y = (2 * (e.clientY - r.top)) / r.height - 1
  return { x, y, radius: Math.hypot(x, y), angle: Math.atan2(x, -y) }
}
function take(e) {
  if (!canSeek.value || changing.value || grip || e.button !== 0) return
  const pt = coordinate(e)
  if (pt.radius > 1) return
  e.preventDefault()
  table.value.setPointerCapture(e.pointerId)
  table.value.focus({ preventScroll: true })
  const time = pt.radius > 0.81 ? (((pt.angle + TAU) % TAU) / TAU) * props.song.duration : props.time
  grip = {
    id: e.pointerId,
    angle: pt.angle,
    last: e.timeStamp,
    time,
    velocity: 0,
    center: pt.radius < 0.12,
  }
  dragging.value = true
  state.speed = 0
  emit('scrub', time)
  move(e)
}
function move(e) {
  const pt = coordinate(e)
  cursor.x = clamp(-1, 1, pt.x)
  cursor.y = clamp(-1, 1, pt.y)
  cursor.hover = pt.radius <= 1 ? 1 : 0
  state.pointer = pt.angle
  dirty = true
  if (!grip || grip.id !== e.pointerId) return
  if (pt.radius < 0.12) {
    grip.center = true
    grip.velocity = 0
    return
  }
  const diff = pt.angle - grip.angle
  // 跨越角度边界时取最短转角，避免进度突跳一整圈。
  const delta = grip.center ? 0 : Math.atan2(Math.sin(diff), Math.cos(diff))
  const dt = Math.max(8, e.timeStamp - grip.last) / 1000
  grip.velocity = (delta / dt) * 0.6 + grip.velocity * 0.4
  grip.last = e.timeStamp
  grip.angle = pt.angle
  grip.center = false
  grip.time = clamp(
    0,
    Math.max(0, props.song.duration - 0.05),
    grip.time + (delta / TAU) * props.song.duration,
  )
  state.angle += delta
  emit('scrub', grip.time)
}
function release(e) {
  if (!grip || grip.id !== e.pointerId) return
  state.speed =
    !reduced && e.type === 'pointerup' && e.timeStamp - grip.last < 85 ? clamp(-4, 4, grip.velocity) : 0
  grip = null
  dragging.value = false
  emit('scrub', null)
  if (table.value.hasPointerCapture(e.pointerId)) table.value.releasePointerCapture(e.pointerId)
}
function leave() {
  cursor.hover = 0
  cursor.x = cursor.y = 0
  dirty = true
}
function keys(e) {
  if (!canSeek.value || dragging.value) return
  const duration = props.song.duration
  const offsets = {
    ArrowLeft: -5,
    ArrowDown: -5,
    ArrowRight: 5,
    ArrowUp: 5,
    Home: -duration,
    End: duration,
  }
  if (!Object.hasOwn(offsets, e.key)) return
  e.preventDefault()
  emit('seek', clamp(0, duration, props.time + offsets[e.key]))
}
function frame(_, ms) {
  if (!visible) return
  const dt = Math.min(ms / 1000, 0.05)
  const driving = props.running && !changing.value && !dragging.value && !reduced
  const target = driving ? motor : 0
  const hover = cursor.hover && !reduced ? 1 : 0
  const easing = 1 - Math.exp(-dt * 9)
  if (
    !dirty &&
    !driving &&
    !dragging.value &&
    Math.abs(state.speed) < 0.001 &&
    state.energy < 0.002 &&
    Math.abs(state.hover - hover) < 0.001 &&
    Math.abs(state.x - cursor.x) < 0.002 &&
    Math.abs(state.y - cursor.y) < 0.002
  )
    return
  dirty = false
  state.speed += (target - state.speed) * (1 - Math.exp(-dt * (driving ? 4.8 : 3.9)))
  state.angle = (state.angle + state.speed * dt) % TAU
  state.energy += ((driving ? 1 : 0) - state.energy) * easing
  state.phase = (state.phase + (dt * state.energy * TAU * (props.song.bpm || 100)) / 120) % (TAU * 2)
  for (const key of ['x', 'y']) state[key] += (cursor[key] - state[key]) * easing
  state.hover += (hover - state.hover) * easing
  const rot = 'rotate(' + state.angle + 'rad)'
  label.value.style.transform = rot
  if (webgl) webgl.draw(state.angle, state.x * state.hover, state.y * state.hover, state.hover)
  else vinyl.value.style.transform = rot
  drawRing({ ...state, progress: fraction.value, dragging: dragging.value })
}
function size() {
  const width = table.value.clientWidth
  if (!width) return
  const pixels = Math.min(1400, Math.round(width * Math.max(1.5, window.devicePixelRatio)))
  ring.value.width = ring.value.height = pixels
  webgl?.resize(Math.round((pixels * 404) / 496))
  dirty = true
}
function changeRecord(song) {
  swap?.kill()
  grip = null
  dragging.value = false
  dirty = true
  if (reduced) {
    shown.value = song
    return
  }
  changing.value = true
  const slide = disc.value
  swap = gsap
    .timeline({
      onComplete: () => {
        changing.value = false
      },
    })
    .to(
      slide,
      { xPercent: -58, yPercent: 12, rotation: -32, opacity: 0, duration: 0.36, ease: 'power2.in' },
      0.27,
    )
    .call(() => {
      shown.value = song
      state.angle = 0
      state.speed = 0
      dirty = true
    })
    .fromTo(
      slide,
      { xPercent: 52, yPercent: -8, rotation: 30, opacity: 0 },
      {
        xPercent: 0,
        yPercent: 0,
        rotation: 0,
        opacity: 1,
        duration: 0.56,
        ease: 'power3.out',
        immediateRender: false,
      },
    )
}
watch(
  () => props.song.id,
  () => changeRecord(props.song),
)
watch(fraction, () => (dirty = true))
onMounted(() => {
  webgl = createVinyl(vinyl.value)
  drawRing = createRing(ring.value, getComputedStyle(table.value).getPropertyValue('--accent').trim())
  resize = new ResizeObserver(size)
  resize.observe(table.value)
  visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    dirty = true
  })
  visibility.observe(table.value)
  size()
  if (!reduced) {
    swap = gsap
      .timeline({ onComplete: () => (changing.value = false) })
      .fromTo(
        disc.value,
        { xPercent: -20, rotation: -38, opacity: 0 },
        { xPercent: 0, rotation: 0, opacity: 1, duration: 0.78, ease: 'power3.out' },
      )
  }
  gsap.ticker.add(frame)
})
onBeforeUnmount(() => {
  gsap.ticker.remove(frame)
  swap?.kill()
  resize?.disconnect()
  visibility?.disconnect()
  webgl?.dispose()
})
</script>
<template>
  <div
    id="turntable"
    ref="table"
    :class="{ scrubbing: dragging, interactive: canSeek }"
    :role="canSeek ? 'slider' : 'img'"
    :tabindex="canSeek ? 0 : undefined"
    :aria-label="canSeek ? '转动唱片调整进度' : '黑胶唱片'"
    :aria-valuemin="canSeek ? 0 : undefined"
    :aria-valuemax="canSeek ? song.duration : undefined"
    :aria-valuenow="canSeek ? Math.round(time) : undefined"
    :aria-valuetext="canSeek ? format(time) : undefined"
    @pointerdown="take"
    @pointermove="move"
    @pointerleave="leave"
    @pointerup="release"
    @pointercancel="release"
    @lostpointercapture="release"
    @keydown="keys"
  >
    <canvas class="ring" ref="ring" aria-hidden="true"></canvas>
    <div class="mechanism" aria-hidden="true">
      <div ref="disc" class="record">
        <canvas class="surface" ref="vinyl"></canvas>
        <div class="label" ref="label">
          <Cover :src="shown.cover" />
          <svg class="print" viewBox="0 0 200 200">
            <defs>
              <path id="label-top" d="M10 100a90 90 0 0 1 180 0" />
              <path id="label-bottom" d="M6 100a94 94 0 0 0 188 0" />
            </defs>
            <text>
              <textPath href="#label-top" startOffset="50%">
                {{ shown.artist }}　/　{{ shown.title }}
              </textPath>
            </text>
            <text>
              <textPath href="#label-bottom" startOffset="50%">
                {{ shown.genre }}　·　{{ shown.bpm }} BPM
              </textPath>
            </text>
            <circle cx="8" cy="100" r="3.7" fill="var(--accent)" />
            <path d="M188 97h8v6h-8z" fill="white" />
          </svg>
        </div>
        <span class="spindle"></span>
      </div>
      <svg class="tonearm" viewBox="0 0 400 400">
        <defs>
          <linearGradient id="arm-silver">
            <stop stop-color="#747678" />
            <stop offset=".19" stop-color="#d4d5d7" />
            <stop offset=".38" stop-color="#fff" />
            <stop offset=".67" stop-color="#bcbec0" />
            <stop offset="1" stop-color="#68696a" />
          </linearGradient>
          <linearGradient id="arm-black" x1="0" x2="1" y1="0" y2="1">
            <stop stop-color="#515354" />
            <stop offset=".48" stop-color="#1a1b1c" />
            <stop offset="1" stop-color="#343638" />
          </linearGradient>
        </defs>
        <circle cx="387" cy="8" r="24" fill="url(#arm-silver)" />
        <circle cx="387" cy="8" r="21" fill="#202224" />
        <g id="arm" :style="{ transform: 'rotate(' + armAngle + 'deg)' }">
          <path
            d="M387 12V155 Q387 168 378 177 L361 195"
            fill="none"
            stroke="#55585a"
            stroke-width="10"
          />
          <path
            d="M387 12V155 Q387 168 378 177 L361 195"
            fill="none"
            stroke="#c8c9cc"
            stroke-width="8"
          />
          <path d="M385 12V155 Q385 168 376 177 L359 195" fill="none" stroke="#fff" stroke-width="2" />
          <rect x="380" y="24" width="14" height="29" rx="2" fill="url(#arm-silver)" />
          <rect x="380" y="31" width="14" height="3" fill="#38393b" />
          <g transform="translate(366 190) rotate(42)">
            <rect x="-7" y="17" width="14" height="8" rx="2" fill="var(--accent)" />
            <rect
              x="-11"
              y="-14"
              width="22"
              height="36"
              rx="4"
              fill="url(#arm-black)"
              stroke="#818181"
            />
            <path d="M-6 -9H6 M-6 -5H6 M-6 -1H6" stroke="#737374" stroke-width="1.5" />
            <path d="M8 9h19" stroke="#343434" stroke-width="4" stroke-linecap="round" />
          </g>
        </g>
        <circle cx="387" cy="8" r="15" fill="url(#arm-silver)" />
        <circle cx="387" cy="8" r="12" fill="url(#arm-black)" />
        <circle cx="387" cy="8" r="3" fill="#c9cbcc" />
      </svg>
    </div>
    <Transition name="cue"
      ><div class="readout" v-if="dragging">
        {{ format(time) }}<small> / {{ format(song.duration) }}</small>
      </div></Transition
    >
  </div>
</template>
<style scoped>
#turntable {
  position: relative;
  width: clamp(295px, min(38vw, 59vh), 570px);
  max-width: 100%;
  aspect-ratio: 1;
  isolation: isolate;
  user-select: none;
  border-radius: 50%;
}
#turntable.interactive {
  cursor: grab;
  touch-action: none;
}
#turntable.scrubbing {
  cursor: grabbing;
}
#turntable > * {
  pointer-events: none;
}
.ring,
.mechanism,
.record,
.tonearm,
.surface,
.print {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.mechanism {
  inset: 9.67742%;
  width: auto;
  height: auto;
}
.record {
  border-radius: 50%;
  background: #131314;
  box-shadow:
    0 2px 0 #151516,
    0 6px 8px #1e171530,
    0 18px 24px -10px #15141644;
  transition: box-shadow 0.45s;
}
#turntable:hover .record {
  box-shadow:
    0 3px 0 #18181a,
    0 7px 10px #1e17152e,
    0 24px 28px -8px #15141654;
}
.surface {
  width: 101%;
  height: 101%;
  inset: -0.5%;
  border-radius: 50%;
  background:
    repeating-radial-gradient(#ffffff0d 0 0.7px, #0005 1px 2px, #aaa1 2.4px 2.9px),
    conic-gradient(
      from 6deg,
      #121214,
      #323235 10%,
      #171717 15%,
      #131314 29%,
      #363638 39%,
      #121214 50%,
      #323235 60%,
      #171717 65%,
      #131314 79%,
      #363638 89%,
      #121214
    );
}
.label {
  position: absolute;
  inset: 22.8%;
  background: #171719;
  border-radius: 50%;
  display: grid;
  place-items: center;
  box-shadow:
    0 0 0 1px #666,
    0 0 0 4px #0d0d0f,
    0 0 0 5px #ffffff20;
}
.label .art {
  border-radius: 50%;
  width: 84%;
  box-shadow: 0 0 0 1px #555;
}
.print {
  font-size: 8px;
  letter-spacing: 1.45px;
  font-weight: 600;
  text-anchor: middle;
  fill: #f4f4f4;
}
.spindle {
  position: absolute;
  inset: 47.75%;
  border-radius: 50%;
  background: radial-gradient(circle at 34% 28%, white, #d6d6d6 29%, #74777a 75%, #202124);
  box-shadow:
    0 0 0 2px #18191b,
    0 0 0 3px #ffffff74,
    1px 2px 6px #111b;
}
.tonearm {
  overflow: visible;
  filter: drop-shadow(3px 6px 3px #10101045);
}
#arm {
  transform-origin: 387px 8px;
  transition: transform 0.48s cubic-bezier(0.33, 0.05, 0.15, 1);
}
.readout {
  position: absolute;
  left: 50%;
  top: 50%;
  translate: -50% -50%;
  color: white;
  background: rgba(16, 16, 18, 0.92);
  border: 1px solid #ffffff38;
  box-shadow: 0 6px 18px #0003;
  padding: 9px 16px;
  border-radius: 28px;
  font: 600 19px/1.2 Arial;
  font-variant-numeric: tabular-nums;
}
.readout small {
  font-size: 13px;
  color: #ccc;
  font-weight: 400;
}
.cue-enter-active,
.cue-leave-active {
  transition:
    opacity 0.2s,
    scale 0.2s;
}
.cue-enter-from,
.cue-leave-to {
  opacity: 0;
  scale: 0.88;
}
</style>

<script setup>
import { ref, computed, onBeforeUnmount } from 'vue'
import { current, tracks } from '../library'
import TrackList from './TrackList.vue'

const tempo = computed(() => current.value?.bpm || tracks.value[0]?.bpm || 100)
const patterns = [
  [
    [0, 4, 8, 12],
    [4, 12],
    [2, 6, 10, 14],
  ],
  [
    [0, 3, 8, 10],
    [4, 11, 12],
    [0, 2, 4, 6, 8, 10, 12, 14, 15],
  ],
  [
    [0, 7, 10],
    [4, 12, 15],
    [1, 3, 6, 9, 10, 14],
  ],
]
const labels = ['底鼓', '军鼓', '踩镲']
const active = ref(-1),
  lanes = ref([])
let index = 0,
  timer,
  context,
  noise
function preset() {
  lanes.value = patterns[index].map((lane) => [...lane])
  index = (index + 1) % patterns.length
}
preset()
function position(i, j) {
  const angle = (j * Math.PI) / 8,
    radius = 45 - 11 * i
  return { left: 50 + radius * Math.sin(angle) + '%', top: 50 - radius * Math.cos(angle) + '%' }
}
function change(lane, step) {
  const i = lane.indexOf(step)
  if (i < 0) lane.push(step)
  else lane.splice(i, 1)
}
function hit(lane) {
  const t = context.currentTime
  const gain = context.createGain(),
    life = [0.22, 0.14, 0.052][lane]
  gain.gain.setValueAtTime([0.28, 0.105, 0.09][lane], t)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + life)
  gain.connect(context.destination)
  let src
  if (lane === 0) {
    src = context.createOscillator()
    src.frequency.setValueAtTime(145, t)
    src.frequency.exponentialRampToValueAtTime(42, t + 0.09)
    src.connect(gain)
  } else {
    src = context.createBufferSource()
    src.buffer = noise
    const filter = context.createBiquadFilter()
    filter.type = lane === 1 ? 'bandpass' : 'highpass'
    filter.frequency.value = lane === 1 ? 2100 : 7600
    src.connect(filter).connect(gain)
  }
  src.start(t)
  src.stop(t + life)
}
function tick() {
  active.value = (active.value + 1) % 16
  lanes.value.forEach((lane, i) => {
    if (lane.includes(active.value)) hit(i)
  })
  timer = setTimeout(tick, 15000 / tempo.value)
}
function toggle() {
  if (active.value >= 0) {
    clearTimeout(timer)
    active.value = -1
    return
  }
  if (!context) {
    context = new AudioContext()
    noise = context.createBuffer(1, Math.floor(context.sampleRate * 0.22), context.sampleRate)
    const data = noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  }
  context.resume()
  tick()
}
onBeforeUnmount(() => {
  clearTimeout(timer)
  context?.close()
})
</script>
<template>
  <main id="lab" class="shelf">
    <div class="wrap">
      <h1>节拍工坊</h1>
      <div class="workshop">
        <div>
          <p class="tempo">{{ tempo }} BPM　/　16 步</p>
          <h2>编一段节奏</h2>
          <p>点亮圆环上的节拍，试听三种鼓声的组合。</p>
          <div id="legend">
            <span v-for="name in labels" :key="name">{{ name }}</span>
          </div>
          <div class="lab-actions">
            <button class="primary" @click="toggle">{{ active >= 0 ? '停止试听' : '试听节拍' }}</button>
            <button @click="preset">换个节奏</button>
            <button @click="lanes = [[], [], []]">清空</button>
          </div>
        </div>
        <div id="sequencer">
          <template v-for="(lane, i) in lanes" :key="i">
            <i :style="{ width: 90 - i * 22 + '%' }"></i>
            <button
              v-for="j in 16"
              :key="j"
              :style="position(i, j - 1)"
              :class="['track' + i, { on: lane.includes(j - 1), tick: j - 1 === active }]"
              :title="labels[i] + ' · 第 ' + j + ' 步'"
              :aria-pressed="lane.includes(j - 1)"
              @click="change(lane, j - 1)"
            ></button>
          </template>
        </div>
      </div>
      <TrackList :songs="tracks" id="labSongs" />
    </div>
  </main>
</template>

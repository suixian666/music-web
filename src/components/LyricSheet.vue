<script setup>
import { computed, ref, onMounted, onBeforeUnmount, watch } from 'vue'
import gsap from 'gsap'
import { format, reduced } from '../library'

const props = defineProps({ lines: Array, time: Number, running: Boolean, seekable: Boolean })
defineEmits(['seek'])
const sheet = ref(null)
const active = computed(() => props.lines.findLastIndex(([start]) => start <= props.time))
let resizeObserver

function align(animate) {
  const list = sheet.value
  const frame = list.parentElement
  const row = list.children[Math.max(0, active.value)]
  if (!row) return
  const center = row.offsetTop + row.offsetHeight / 2 - frame.clientHeight / 2
  const offset = Math.max(0, Math.min(center, list.offsetHeight - frame.clientHeight))
  gsap.to(list, {
    y: -offset,
    duration: animate && !reduced ? 0.48 : 0,
    ease: 'power3.out',
    overwrite: true,
  })
}
watch(active, () => align(true), { flush: 'post' })
onMounted(() => {
  resizeObserver = new ResizeObserver(() => align(false))
  resizeObserver.observe(sheet.value.parentElement)
  resizeObserver.observe(sheet.value)
  align(false)
})
onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  gsap.killTweensOf(sheet.value)
})
</script>
<template>
  <div class="lyrics" aria-label="歌词" :class="{ moving: running }">
    <div class="lyric-sheet" ref="sheet">
      <button
        v-for="([time, line], i) in lines"
        :key="i"
        :class="{ sung: i === active }"
        :aria-current="i === active ? 'true' : undefined"
        :title="seekable ? '跳转至 ' + format(time) : ''"
        :disabled="!seekable"
        :tabindex="i === Math.max(0, active) ? 0 : -1"
        @click="$emit('seek', time)"
        @keydown.up.prevent="active > 0 && $emit('seek', lines[active - 1][0])"
        @keydown.down.prevent="active + 1 < lines.length && $emit('seek', lines[active + 1][0])"
      >
        <span class="lyric-bars" v-if="i === active" aria-hidden="true"><i /><i /><i /><i /></span>
        <span class="verse">{{ line }}</span>
      </button>
    </div>
  </div>
</template>
<style scoped>
.lyrics {
  --line: clamp(40px, 6.15vh, 60px);
  margin: clamp(22px, 4.2vh, 52px) 0 0 -32px;
  height: calc(7 * var(--line));
  overflow: clip;
  mask-image: linear-gradient(transparent, #000 7%, #000 93%, transparent);
}
.lyric-sheet {
  position: relative;
}
.lyric-sheet button {
  width: 100%;
  padding: 5px 4px 5px 32px;
  min-height: var(--line);
  position: relative;
  color: #77777c;
  justify-content: flex-start;
  text-align: left;
  font-size: clamp(17px, 1.34vw, 21px);
  line-height: 1.55;
  transition: color 0.32s;
}
.lyric-sheet button:disabled {
  opacity: 1;
}
.lyric-sheet button:hover {
  color: var(--ink);
}
.verse {
  display: block;
  max-width: 87%;
  transform-origin: left;
  transition: transform 0.38s;
  overflow-wrap: anywhere;
}
.lyric-sheet button.sung {
  color: var(--accent);
  font-weight: 700;
}
.sung .verse {
  transform: scale(1.13);
}
.lyric-bars {
  position: absolute;
  left: 3px;
  height: 20px;
  display: flex;
  align-items: center;
  gap: 2px;
}
.lyric-bars i {
  width: 3px;
  background: currentColor;
  height: 45%;
  border-radius: 10px;
}
.lyric-bars i:nth-child(2) {
  height: 95%;
  animation-delay: -0.25s;
}
.lyric-bars i:nth-child(3) {
  height: 65%;
  animation-delay: -0.4s;
}
.lyric-bars i:nth-child(4) {
  height: 38%;
  animation-delay: -0.15s;
}
.moving i {
  animation: meter-pulse 0.46s ease-in-out infinite alternate;
}
@keyframes meter-pulse {
  from {
    transform: scaleY(0.38);
  }
  to {
    transform: scaleY(1.15);
  }
}
@media (max-height: 680px) {
  .lyrics {
    height: calc(5 * var(--line));
    margin-top: 16px;
  }
}
</style>

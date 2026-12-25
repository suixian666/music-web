<script setup>
import { computed, ref } from 'vue'
import { format } from '../library'
const props = defineProps({ duration: Number, time: Number, preview: Boolean })
const emit = defineEmits(['seek', 'scrub'])
const fraction = computed(() => Math.min(1, Math.max(0, props.time / props.duration || 0)))
const pointer = ref(null)
let dragging = false
function inspect(e) {
  const rect = e.currentTarget.getBoundingClientRect()
  pointer.value = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
}
function start(e) {
  if (e.button !== 0) return
  dragging = true
  e.currentTarget.setPointerCapture(e.pointerId)
  inspect(e)
}
function input(e) {
  emit(dragging ? 'scrub' : 'seek', e.target.valueAsNumber)
}
function finish() {
  if (!dragging) return
  dragging = false
  pointer.value = null
  emit('scrub', null)
}
</script>
<template>
  <div class="progress" :style="{ '--played': fraction * 100 + '%' }">
    <div class="rail"><span /></div>
    <input
      type="range"
      min="0"
      :max="duration"
      step="0.1"
      :value="time"
      :aria-label="preview ? '歌词预览进度' : '播放进度'"
      :aria-valuetext="format(time) + ' / ' + format(duration)"
      @pointerdown="start"
      @pointermove="inspect"
      @pointerleave="pointer = null"
      @input="input"
      @pointerup="finish"
      @pointercancel="finish"
      @lostpointercapture="finish"
    />
    <output v-if="pointer != null" :style="{ left: pointer * 100 + '%' }" aria-hidden="true">{{
      format(pointer * duration)
    }}</output>
  </div>
</template>
<style scoped>
.progress {
  position: absolute;
  left: 22px;
  right: 22px;
  top: 0;
  height: 22px;
  transform: translateY(-50%);
  display: flex;
  align-items: center;
  z-index: 1;
}
.rail {
  height: 3px;
  background: #dadadd;
  width: 100%;
  border-radius: 5px;
  transition: height 0.18s;
}
.rail span {
  display: block;
  width: var(--played);
  height: 100%;
  background: var(--accent);
  border-radius: inherit;
  position: relative;
}
.rail span:after {
  content: '';
  position: absolute;
  right: 0;
  top: 50%;
  width: 8px;
  height: 8px;
  background: var(--accent);
  border-radius: 50%;
  transform: translate(50%, -50%);
  transition:
    box-shadow 0.2s,
    scale 0.2s;
}
.progress:hover .rail,
.progress:focus-within .rail {
  height: 5px;
}
.progress:hover .rail span:after,
.progress:focus-within .rail span:after {
  box-shadow:
    0 0 0 2px white,
    0 0 0 6px #dc1f2e20;
}
input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  opacity: 0;
  appearance: none;
  touch-action: none;
}
input::-webkit-slider-thumb {
  appearance: none;
  width: 1px;
  height: 22px;
}
input::-moz-range-thumb {
  width: 1px;
  height: 22px;
}
output {
  position: absolute;
  bottom: calc(100% + 3px);
  transform: translateX(-50%);
  padding: 4px 10px;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  background: #242427;
  color: #fff;
  border-radius: 6px;
  pointer-events: none;
}
</style>

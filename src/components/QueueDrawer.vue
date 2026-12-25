<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { current, queue, format, likes, like, select, reduced } from '../library'
import ReactionIcon from './ReactionIcon.vue'

defineProps({ running: Boolean })
const emit = defineEmits(['close', 'dismiss', 'toggle'])
const panel = ref(null)
const list = ref(null)
function revealCurrent(smooth = false) {
  const el = list.value.querySelector('[aria-current="true"]')
  if (!el) return
  el.scrollIntoView({ block: 'nearest', behavior: smooth && !reduced ? 'smooth' : 'instant' })
}
function choose(song) {
  if (song.id === current.value.id) emit('toggle')
  else select(song, queue.value, false)
}
function outside(event) {
  if (!panel.value.contains(event.target) && !event.target.closest('footer')) emit('dismiss')
}
watch(current, () => revealCurrent(true), { flush: 'post' })
onMounted(() => {
  revealCurrent()
  panel.value.focus({ preventScroll: true })
  document.addEventListener('click', outside)
})
onBeforeUnmount(() => document.removeEventListener('click', outside))
</script>

<template>
  <aside id="play-queue" ref="panel" tabindex="-1" aria-labelledby="queue-title">
    <div class="queue-head">
      <h2 id="queue-title">播放列表</h2>
      <span>{{ queue.length }} 首</span>
      <button title="收起播放列表" @click="emit('close')"><Icon name="close" /></button>
    </div>
    <ol ref="list">
      <li
        v-for="song in queue"
        :key="song.id"
        :aria-current="song.id === current.id ? 'true' : undefined"
      >
        <button
          class="track"
          @click="choose(song)"
          :title="song.id === current.id ? (running ? '暂停' : '继续') : '切换到' + song.title"
        >
          <span class="artwork">
            <Cover :src="song.cover" />
            <span
              v-if="song.id === current.id"
              class="equalizer"
              :class="{ moving: running }"
              aria-hidden="true"
            >
              <i v-for="n in 4" :key="n"></i>
            </span>
          </span>
          <span class="track-name"
            >{{ song.title }}<small>{{ song.artist }}</small></span
          >
          <time>{{ format(song.duration) }}</time>
        </button>
        <button
          class="save"
          :title="likes.includes(song.id) ? '取消收藏' : '收藏'"
          :aria-pressed="likes.includes(song.id)"
          @click="like(song.id)"
        >
          <ReactionIcon name="heart" :on="likes.includes(song.id)" />
        </button>
      </li>
    </ol>
  </aside>
</template>

<style scoped>
#play-queue {
  position: fixed;
  z-index: 10;
  right: 18px;
  bottom: var(--dock-space);
  width: var(--queue-width);
  max-height: calc(100dvh - var(--dock-space) - 18px);
  display: flex;
  flex-direction: column;
  background: #fff;
  border: 1px solid #17171714;
  box-shadow:
    0 12px 42px -10px #18181b30,
    0 2px 10px #18181b0a;
  border-radius: 20px;
  outline: none;
}
.queue-head {
  display: flex;
  align-items: center;
  padding: 18px 18px 16px 24px;
  gap: 11px;
  border-bottom: 1px solid #ededee;
}
h2 {
  text-align: left;
  letter-spacing: 0;
  font-size: 21px;
}
.queue-head span {
  color: var(--gray);
  font-size: 14px;
}
.queue-head button {
  margin-left: auto;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  color: #59595c;
}
.queue-head button:hover {
  color: var(--accent);
  background: var(--soft);
}
.queue-head svg {
  width: 19px;
}
ol {
  list-style: none;
  margin: 10px 6px 12px 10px;
  padding: 0 4px 0 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: #d4d4d6 transparent;
}
li {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 0 9px 0 12px;
  border-radius: 12px;
  transition: background 0.2s;
}
li:hover {
  background: #f7f7f8;
}
li[aria-current] {
  background: var(--soft);
  color: var(--accent);
}
.track {
  flex: 1;
  min-width: 0;
  justify-content: flex-start;
  gap: 13px;
  padding: 10px 0;
  text-align: left;
}
.artwork {
  position: relative;
  width: 44px;
  flex: none;
  overflow: hidden;
  border-radius: 7px;
}
.track-name,
small {
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}
.track-name {
  font-weight: 600;
}
small {
  display: block;
  color: var(--gray);
  margin-top: 3px;
  font-weight: 400;
}
time {
  margin-left: auto;
  color: var(--gray);
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}
.save {
  padding: 8px;
  flex: none;
  color: #5e6063;
}
.save:hover {
  color: var(--accent);
}
.save :deep(svg) {
  width: 17px;
  height: 17px;
}
.equalizer {
  position: absolute;
  inset: 0;
  background: #1116;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 2px;
}
.equalizer i {
  background: white;
  height: 16px;
  width: 3px;
  border-radius: 2px;
  transform: scaleY(0.28);
}
.moving i {
  animation: beat 0.52s ease-in-out infinite alternate;
}
.moving i:nth-child(2) {
  animation-delay: -0.45s;
}
.moving i:nth-child(3) {
  animation-delay: -0.26s;
}
.moving i:nth-child(4) {
  animation-delay: -0.1s;
}
@keyframes beat {
  to {
    transform: scaleY(1);
  }
}
</style>

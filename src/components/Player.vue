<script setup>
import { computed, ref, watch, onBeforeUnmount } from 'vue'
import { current, expanded, queue, dialog, volume, mode, likes, step, format, like } from '../library'
import SongDetail from './SongDetail.vue'
import ReactionIcon from './ReactionIcon.vue'
import SeekBar from './SeekBar.vue'
import QueueDrawer from './QueueDrawer.vue'
import { useTransport } from '../useTransport'
const { preview, running, position, jump, playPause, scrub } = useTransport()
const queueOpen = ref(false)
const queueButton = ref(null)
function closeQueue() {
  queueOpen.value = false
  queueButton.value?.focus({ preventScroll: true })
}
watch([expanded, dialog], () => {
  queueOpen.value = false
})
const canControl = computed(() => !!current.value?.audioUrl || preview.value)
const action = computed(() => (running.value ? '暂停' : '播放') + (preview.value ? '歌词预览' : ''))
function onKey(e) {
  if (queueOpen.value && e.key === 'Escape') {
    e.preventDefault()
    closeQueue()
    return
  }
  if (dialog.value || e.target.matches('input,textarea') || e.defaultPrevented) return
  if (e.key === 'Escape') expanded.value = false
  if (!current.value) return
  if (e.code === 'Space' && !e.target.closest('button')) {
    e.preventDefault()
    playPause()
  }
  if (e.key === 'ArrowRight') step(1)
  if (e.key === 'ArrowLeft') step(-1)
}
window.addEventListener('keydown', onKey)
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  document.body.style.overflow = ''
})
watch(expanded, (open) => (document.body.style.overflow = open ? 'hidden' : ''))
</script>
<template>
  <template v-if="current">
    <Transition name="focus">
      <SongDetail
        v-if="expanded"
        :class="{ 'with-queue': queueOpen }"
        :running="running"
        :position="position"
        :seekable="canControl"
        @scrub="scrub"
        @seek="jump"
      />
    </Transition>
    <footer aria-label="音乐播放器">
      <SeekBar
        v-if="canControl"
        :key="current.id"
        :preview="preview"
        :time="position"
        :duration="current.duration"
        @scrub="scrub"
        @seek="jump"
      />
      <div class="dock">
        <div id="identity">
          <button id="mini" title="曲目详情" @click="expanded = !expanded">
            <Cover :src="current.cover" />
          </button>
          <button id="songName" @click="expanded = !expanded">
            {{ current.title }}<small>{{ current.artist }}</small>
          </button>
          <button
            id="heart"
            :aria-pressed="likes.includes(current.id)"
            :class="{ active: likes.includes(current.id) }"
            :title="likes.includes(current.id) ? '取消收藏' : '收藏'"
            @click="like(current.id)"
          >
            <ReactionIcon name="heart" :key="current.id" :on="likes.includes(current.id)" />
          </button>
        </div>
        <div id="center">
          <div class="controls">
            <button title="上一首" :disabled="queue.length < 2" @click="step(-1)">
              <Icon name="prev" />
            </button>
            <button v-if="canControl" id="play" :title="action" :aria-label="action" @click="playPause">
              <Icon :name="running ? 'pause' : 'play'" />
            </button>
            <button v-else class="outline" @click="expanded = !expanded">
              {{ expanded ? '收起详情' : '曲目详情' }}
            </button>
            <button title="下一首" :disabled="queue.length < 2" @click="step(1)">
              <Icon name="next" />
            </button>
          </div>
        </div>
        <div id="tools">
          <span v-if="preview" class="preview-label" title="静音歌词预览"
            ><Icon name="mute" />歌词预览</span
          >
          <span v-if="canControl" class="stamp"
            ><time>{{ format(position) }}</time> / {{ format(current.duration) }}</span
          >
          <template v-if="current.audioUrl">
            <button :title="['顺序循环', '随机播放', '单曲循环'][mode]" @click="mode = (mode + 1) % 3">
              <Icon :name="['repeat', 'shuffle', 'one'][mode]" />
            </button>
            <Icon :name="volume ? 'sound' : 'mute'" />
            <input type="range" id="vol" v-model.number="volume" aria-label="音量" />
          </template>
          <button
            ref="queueButton"
            title="当前列表"
            aria-controls="play-queue"
            :aria-expanded="queueOpen"
            @click="queueOpen = !queueOpen"
          >
            <Icon name="list" /> {{ queue.length }}
          </button>
          <button
            v-if="canControl"
            :title="expanded ? '收起详情' : '展开详情'"
            @click="expanded = !expanded"
          >
            <Icon :name="expanded ? 'down' : 'up'" />
          </button>
        </div>
      </div>
    </footer>
    <Transition name="drawer">
      <QueueDrawer
        v-if="queueOpen"
        :running="running"
        @toggle="playPause"
        @close="closeQueue"
        @dismiss="queueOpen = false"
      />
    </Transition>
  </template>
</template>

<style scoped>
footer {
  position: fixed;
  z-index: 9;
  left: 0;
  right: 0;
  bottom: var(--dock-bottom);
  width: clamp(820px, 69vw, 990px);
  max-width: calc(100vw - 44px);
  margin-inline: auto;
  background: rgba(255, 255, 255, 0.96);
  border: 1px solid #14171d14;
  border-radius: 20px;
  backdrop-filter: blur(24px);
  box-shadow:
    0 12px 36px -9px #19191c33,
    0 2px 8px #19191c0a;
  animation: rise 0.35s ease-out;
}
.drawer-enter-active {
  transition: transform 0.42s cubic-bezier(0.18, 0.86, 0.28, 1);
}
.drawer-leave-active {
  transition: transform 0.28s cubic-bezier(0.48, 0, 0.72, 0.25);
  pointer-events: none;
}
.drawer-enter-from,
.drawer-leave-to {
  transform: translateX(calc(100% + 60px));
}
#tools button[aria-expanded='true'] {
  color: var(--accent);
}
.dock {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: center;
  gap: 18px;
  height: var(--dock-height);
  padding: 0 24px 0 16px;
}
#identity {
  gap: 12px;
  min-width: 0;
}
#mini {
  width: 50px;
  flex: none;
  overflow: hidden;
  border-radius: 10px;
}
#songName {
  font-weight: 600;
  line-height: 1.35;
}
#songName small {
  font-weight: 400;
  margin-top: 5px;
}
#heart {
  padding: 7px;
}
.controls {
  justify-content: center;
  gap: 24px;
}
.controls button {
  padding: 5px;
  transition:
    scale 0.2s,
    color 0.2s,
    background 0.2s;
}
.controls button:active {
  scale: 0.9;
}
#play {
  background: var(--accent);
  color: white;
  width: 42px;
  height: 42px;
  border-radius: 50%;
}
#play:hover {
  background: var(--hover);
  scale: 1.07;
}
#play svg {
  width: 19px;
}
#tools {
  gap: 16px;
  justify-self: end;
  white-space: nowrap;
}
#tools button {
  padding: 5px 0;
  gap: 4px;
}
#tools svg {
  width: 20px;
  height: 20px;
}
.preview-label,
.stamp {
  color: #77777d;
  font-size: 13px;
}
.preview-label {
  display: flex;
  align-items: center;
  gap: 5px;
}
#tools .preview-label svg {
  width: 16px;
  height: 16px;
}
.stamp {
  font-variant-numeric: tabular-nums;
  word-spacing: 1px;
  border-right: 1px solid #ddd;
  padding-right: 16px;
}
.stamp time {
  color: var(--ink);
}
#vol {
  width: 56px;
  height: 4px;
  margin: 0 0 0 -10px;
}
@media (max-width: 1250px) {
  #tools {
    gap: 12px;
  }
  .dock {
    gap: 10px;
    padding-right: 16px;
  }
  .stamp {
    padding-right: 10px;
  }
}
@media (max-height: 760px) {
  #mini {
    width: 46px;
  }
}
</style>

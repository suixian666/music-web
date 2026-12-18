<script setup>
import { computed, watch, onBeforeUnmount } from 'vue'
import {
  current,
  expanded,
  queue,
  dialog,
  playing,
  volume,
  elapsed,
  mode,
  likes,
  audioError,
  step,
  toggle,
  seek,
  format,
  like,
} from '../library'
import TrackList from './TrackList.vue'

const related = computed(() => {
  const list = queue.value
  const i = list.findIndex((t) => t.id === current.value?.id)
  return list
    .slice(i + 1)
    .concat(list.slice(0, i))
    .slice(0, 2)
})
function onKey(e) {
  if (dialog.value || e.target.matches('input,textarea')) return
  if (e.key === 'Escape') expanded.value = false
  if (!current.value) return
  if (e.code === 'Space' && !e.target.closest('button')) {
    e.preventDefault()
    toggle()
  }
  if (e.key === 'ArrowRight') step(1)
  if (e.key === 'ArrowLeft') step(-1)
}
window.addEventListener('keydown', onKey)
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
watch(expanded, (open) => (document.body.style.overflow = open ? 'hidden' : ''))
</script>
<template>
  <template v-if="current">
    <Transition name="focus">
      <section v-if="expanded" id="focus" :class="{ isPlaying: playing }">
        <button id="collapse" title="收起详情" @click="expanded = false"><Icon name="down" /></button>
        <div id="turntable">
          <Transition name="disc">
            <div :key="current.id" class="record">
              <Cover :src="current.cover" />
            </div>
          </Transition>
          <div id="arm"></div>
        </div>
        <div id="trackinfo" :key="current.id">
          <h2>{{ current.title }}</h2>
          <p>
            {{ current.artist }}　/　{{ current.genre }}　/　{{ current.bpm }} BPM　/　{{
              format(current.duration)
            }}
          </p>
          <p v-if="audioError">音频加载失败</p>
          <h3 v-if="related.length">接下来</h3>
          <TrackList id="related" :songs="related" related />
        </div>
      </section>
    </Transition>
    <footer>
      <div class="wrap dock">
        <div id="identity">
          <button id="mini" title="曲目详情" @click="expanded = !expanded">
            <Cover :src="current.cover" />
          </button>
          <button id="songName" @click="expanded = !expanded">
            {{ current.title }}<small>{{ current.artist }}</small>
          </button>
          <button
            id="heart"
            :class="{ active: likes.includes(current.id) }"
            :title="likes.includes(current.id) ? '取消收藏' : '收藏'"
            @click="like(current.id)"
          >
            <Icon name="heart" />
          </button>
        </div>
        <div id="center">
          <div class="controls">
            <button title="上一首" :disabled="queue.length < 2" @click="step(-1)">
              <Icon name="prev" />
            </button>
            <button v-if="current.audioUrl" id="play" :title="playing ? '暂停' : '播放'" @click="toggle">
              <Icon :name="playing ? 'pause' : 'play'" />
            </button>
            <button v-else class="outline" @click="expanded = !expanded">
              {{ expanded ? '收起详情' : '曲目详情' }}
            </button>
            <button title="下一首" :disabled="queue.length < 2" @click="step(1)">
              <Icon name="next" />
            </button>
          </div>
          <div class="progress" v-if="current.audioUrl">
            <time>{{ format(elapsed) }}</time>
            <input
              type="range"
              aria-label="播放进度"
              min="0"
              :max="current.duration"
              :value="elapsed"
              step="0.1"
              @input="seek($event.target.value)"
            />
            <time>{{ format(current.duration) }}</time>
          </div>
        </div>
        <div id="tools">
          <template v-if="current.audioUrl">
            <button :title="['顺序循环', '随机播放', '单曲循环'][mode]" @click="mode = (mode + 1) % 3">
              <Icon :name="['repeat', 'shuffle', 'one'][mode]" />
            </button>
            <Icon :name="volume ? 'sound' : 'mute'" />
            <input type="range" id="vol" v-model.number="volume" aria-label="音量" />
          </template>
          <button title="当前列表" @click="dialog = '当前列表'">
            <Icon name="list" /> {{ queue.length }}
          </button>
        </div>
      </div>
    </footer>
  </template>
</template>

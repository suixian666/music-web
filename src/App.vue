<script setup>
import { onMounted, ref, watch, nextTick } from 'vue'
import gsap from 'gsap'
import { dialog, page, param, reduced, ready, load, error, historyTracks, queue } from './library'
import HomeView from './components/HomeView.vue'
import LibraryView from './components/LibraryView.vue'
import SiteHeader from './components/SiteHeader.vue'
import Player from './components/Player.vue'
import TrackList from './components/TrackList.vue'
import Workshop from './components/Workshop.vue'

const loading = ref(!reduced)
const panel = ref(null)
let meter
function reveal() {
  if (!ready.value) return
  meter?.kill()
  loading.value = false
}
onMounted(async () => {
  if (!reduced)
    meter = gsap.to('#meter i', {
      scaleY: (i) => 0.15 + 0.85 * Math.abs(Math.sin(i / 3)),
      duration: 0.22,
      stagger: { each: 0.04, repeat: -1, yoyo: true },
      ease: 'sine.inOut',
    })
  await Promise.all([load(), new Promise((resolve) => setTimeout(resolve, reduced ? 0 : 1200))])
  if (error.value) {
    meter?.kill()
    loading.value = false
  } else reveal()
})
watch(dialog, async (value) => {
  await nextTick()
  if (value) panel.value.showModal()
  else panel.value.close()
})
function hover(e) {
  if (reduced) return
  const box = e.target.closest('.picture,.person,#mini')
  if (!box || box.contains(e.relatedTarget)) return
  gsap.to(box.querySelector('.art'), {
    scale: e.type === 'pointerover' ? 1.08 : 1,
    duration: 0.52,
    ease: 'power3.out',
    overwrite: true,
  })
}
</script>

<template>
  <Transition name="opening">
    <div v-if="loading" id="intro">
      <div id="meter" role="status" aria-label="加载中"><i v-for="n in 21" :key="n"></i></div>
      <button v-if="ready" id="skip" @click="reveal">跳过动画</button>
    </div>
  </Transition>
  <div class="empty" v-if="error">
    <p>{{ error }}</p>
    <button class="outline" @click="load">重新加载</button>
  </div>
  <div v-else-if="!ready && !loading" class="empty" role="status">正在读取音乐库…</div>
  <div v-else-if="ready && !loading" @pointerover="hover" @pointerout="hover">
    <SiteHeader />
    <Transition name="page" mode="out-in">
      <HomeView v-if="page === 'home'" />
      <Workshop v-else-if="page === 'lab'" />
      <LibraryView v-else :key="page + '/' + param" />
    </Transition>
    <Player />
    <dialog ref="panel" @close="dialog = ''" @click.self="dialog = ''">
      <div class="heading">
        <h2>{{ dialog }}</h2>
        <button title="关闭" @click="dialog = ''"><Icon name="close" /></button>
      </div>
      <TrackList :songs="dialog === '最近浏览' ? historyTracks : queue" />
    </dialog>
  </div>
</template>

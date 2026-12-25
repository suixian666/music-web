<script setup>
import { computed, onMounted, onBeforeUnmount, ref, watch, nextTick } from 'vue'
import gsap from 'gsap'
import { dialog, page, param, reduced, ready, load, error, historyTracks } from './library'
import HomeView from './components/HomeView.vue'
import LibraryView from './components/LibraryView.vue'
import SiteHeader from './components/SiteHeader.vue'
import Player from './components/Player.vue'
import TrackList from './components/TrackList.vue'
import Workshop from './components/Workshop.vue'
import AuthView from './components/AuthView.vue'
import AuthCurtain from './components/AuthCurtain.vue'

const authPage = computed(() => page.value === 'login' || page.value === 'register')
const loading = ref(!reduced && !authPage.value)
const panel = ref(null)
const meter = ref(null)
const barCount = 88
let stopWave

function animateWave() {
  const bars = meter.value.querySelectorAll('line')
  const start = gsap.ticker.time
  let finishStart
  const draw = (time) => {
    const t = time - start
    // 音符先入场。曲库尚未就绪时保留最后一段，避免提前闭环。
    const sweep = gsap.utils.clamp(0, 1, (t - 0.32) / 1.35)
    if (sweep === 1 && ready.value) finishStart ??= time
    const finish = finishStart == null ? 0 : (time - finishStart) / 0.36
    const progress = 0.85 * sweep + 0.15 * Math.min(1, finish)
    const head = progress * (barCount + 3)
    bars.forEach((bar, i) => {
      if (i >= head) return
      const grow = Math.min(1, (head - i) / 4)
      const angle = (i / barCount) * 2 * Math.PI
      const pulse = Math.sin(5 * angle - 5 * t) + 0.6 * Math.sin(9 * angle + 7 * t)
      bar.setAttribute('opacity', grow)
      bar.setAttribute('y2', -96 - grow * (18 + 9 * pulse))
    })
    if (finish >= 2) {
      stopWave()
      loading.value = false
    }
  }
  gsap.ticker.add(draw)
  return () => gsap.ticker.remove(draw)
}
onMounted(async () => {
  if (!reduced && !authPage.value) stopWave = animateWave()
  await load()
  if (error.value) {
    stopWave?.()
    loading.value = false
  }
})
watch(
  authPage,
  (visible) => {
    document.body.classList.toggle('auth-route', visible)
    document.documentElement.classList.toggle('auth-route', visible)
  },
  { immediate: true },
)
onBeforeUnmount(() => {
  stopWave?.()
  document.body.classList.remove('auth-route')
  document.documentElement.classList.remove('auth-route')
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
  <AuthView v-if="authPage" :mode="page" />
  <template v-else>
    <Transition name="opening">
      <div v-if="loading" id="intro">
        <div id="meter" ref="meter" role="status" aria-label="加载中">
          <svg class="intro-wave" viewBox="-136 -136 272 272" aria-hidden="true">
            <line
              v-for="n in barCount"
              :key="n"
              :transform="'rotate(' + ((n - 1) * 360) / barCount + ')'"
              y1="-96"
              y2="-96"
              opacity="0"
            />
          </svg>
          <svg class="intro-note" viewBox="0 0 40 40" fill="currentColor" aria-hidden="true">
            <circle cx="20" cy="20" r="16.75" />
            <path d="M18.5 11.5 33 7v5L22 15.4V26h-3.5Z" fill="white" />
            <ellipse
              cx="16.8"
              cy="26.4"
              rx="5.45"
              ry="4.1"
              transform="rotate(-26 16.8 26.4)"
              fill="white"
            />
            <path
              d="M7 20a13 13 0 0 1 7.3-11.7M10.2 19a10 10 0 0 1 5.2-7.8"
              fill="none"
              stroke="white"
              stroke-width="1.65"
              stroke-linecap="round"
            />
            <circle cx="33.5" cy="6.5" r="4.5" stroke="white" stroke-width="1.25" />
          </svg>
        </div>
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
        <TrackList v-if="dialog" :songs="historyTracks" />
      </dialog>
    </div>
  </template>
  <AuthCurtain />
</template>

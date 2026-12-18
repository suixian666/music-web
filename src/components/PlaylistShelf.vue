<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import gsap from 'gsap'
import { categories, go, playlists, reduced } from '../library'

const props = defineProps({ home: Boolean })
const tab = ref(0)
const slide = ref(0)
const grid = ref(null)
const labels = computed(() => [props.home ? '为你推荐' : '全部', ...categories.value])
const filtered = computed(() =>
  tab.value
    ? playlists.value.filter((p) => p.categories?.includes(labels.value[tab.value]))
    : playlists.value,
)
const pages = computed(() => Math.ceil(filtered.value.length / 5))
const cards = computed(() =>
  props.home ? filtered.value.slice(slide.value * 5, slide.value * 5 + 5) : filtered.value,
)
const dots = ref(null)
let start = null
let blockUntil = 0
let direction = 1
let trail

function setTab(i) {
  tab.value = i
  slide.value = 0
}
function shift(d) {
  direction = d
  if (pages.value > 1) slide.value = (slide.value + d + pages.value) % pages.value
  else setTab((tab.value + d + labels.value.length) % labels.value.length)
}
watch(
  cards,
  () => {
    if (!reduced && grid.value?.childElementCount) {
      gsap.fromTo(
        grid.value.children,
        { x: 24 * direction, opacity: 0 },
        { x: 0, opacity: 1, stagger: 0.045, duration: 0.46, overwrite: true },
      )
    }
  },
  { flush: 'post' },
)

function move(e) {
  if (start === null) return
  const dx = e.clientX - start
  if (Math.abs(dx) < 6) return
  e.currentTarget.setPointerCapture(e.pointerId)
  if (reduced) return
  if (!trail) {
    trail = [...dots.value.children]
    gsap.set(trail, { x: start, y: e.clientY, opacity: 1 })
  }
  gsap.to(trail, {
    x: e.clientX,
    y: e.clientY,
    duration: (i) => 0.055 + i * 0.048,
    overwrite: true,
    ease: 'power1.out',
  })
  gsap.to(grid.value, { x: dx * 0.4, duration: 0.14, overwrite: true })
}
function release(e) {
  if (start === null) return
  const dx = e.clientX - start
  start = null
  if (Math.abs(dx) > 6) blockUntil = Date.now() + 240
  if (Math.abs(dx) > 65 && e.type === 'pointerup') shift(-Math.sign(dx))
  if (trail) {
    gsap.to(trail, { opacity: 0, duration: 0.23 })
    gsap.to(grid.value, { x: 0, duration: 0.6, ease: 'elastic.out(1,.8)', overwrite: true })
    trail = null
  }
}
function openList(id) {
  if (Date.now() > blockUntil) go('mix', id)
}
onBeforeUnmount(() => {
  if (trail) gsap.killTweensOf(trail)
})
</script>

<template>
  <section :class="{ shelf: home }" id="playlists">
    <div :class="{ wrap: home }">
      <h1>{{ home ? '歌单推荐' : '分类歌单' }}</h1>
      <div class="tabs">
        <button v-for="(label, i) in labels" :key="label" :class="{ on: tab === i }" @click="setTab(i)">
          {{ label }}
        </button>
      </div>
      <div
        id="carousel"
        @pointerdown="home && $event.button === 0 && (start = $event.clientX)"
        @pointermove="move"
        @pointerup="release"
        @pointercancel="release"
        @pointerleave="!$event.currentTarget.hasPointerCapture($event.pointerId) && (start = null)"
      >
        <div class="covers" ref="grid" id="cards">
          <article v-for="list in cards" class="tile" :key="list.id">
            <button class="picture" :title="list.title" @click="openList(list.id)">
              <Cover :src="list.cover" /><span class="pop"><Icon name="list" /></span>
            </button>
            <button class="name" @click="openList(list.id)">{{ list.title }}</button>
            <small
              >{{ tab ? labels[tab] : list.categories?.[0] }}　·　{{ list.trackIds.length }} 首</small
            >
          </article>
        </div>
      </div>
      <div v-if="home" class="dots" :style="{ visibility: pages > 1 ? 'visible' : 'hidden' }">
        <button
          v-for="n in pages"
          :key="n"
          :title="'第 ' + n + ' 页'"
          :class="{ on: slide === n - 1 }"
          @click="slide = n - 1"
        ></button>
      </div>
    </div>
    <template v-if="home">
      <button class="edge before" title="上一组歌单" @click="shift(-1)"><Icon name="left" /></button>
      <button class="edge after" title="下一组歌单" @click="shift(1)"><Icon name="right" /></button>
      <div ref="dots" class="trail" aria-hidden="true">
        <i v-for="n in 9" :key="n" :style="{ width: 15 - n * 1.35 + 'px' }"></i>
      </div>
    </template>
  </section>
</template>

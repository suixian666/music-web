<script setup>
import { computed, ref, onMounted, onBeforeUnmount } from 'vue'
import gsap from 'gsap'
import { tracks, boards, go, select, reduced, features } from '../library'
import PlaylistShelf from './PlaylistShelf.vue'
import TrackList from './TrackList.vue'
import Features from './Features.vue'
import ArtistGrid from './ArtistGrid.vue'

const style = ref('全部')
const family = (t) => ['电子', '浩室', '氛围', '舞曲'].find((s) => t.genre?.includes(s)) || t.genre
const styles = computed(() => ['全部', ...new Set(tracks.value.map(family).filter(Boolean))].slice(0, 6))
const singles = computed(() =>
  tracks.value.filter((t) => style.value === '全部' || family(t) === style.value).slice(0, 9),
)
const root = ref(null)
let context
onMounted(() => {
  if (reduced) return
  context = gsap.context(() => {
    gsap
      .timeline()
      .from('#playlists h1,.tabs', { opacity: 0, y: 15, stagger: 0.055, duration: 0.38 })
      .from(
        '.tile',
        {
          opacity: 0,
          y: 38,
          rotation: 2,
          duration: 0.64,
          ease: 'power3.out',
          stagger: 0.08,
          clearProps: 'opacity,transform',
        },
        0.12,
      )
      .from('#fresh,.dots', { opacity: 0, y: 14, duration: 0.52 }, 0.34)
  }, root.value)
})
onBeforeUnmount(() => context?.revert())
</script>
<template>
  <main id="home" ref="root">
    <PlaylistShelf home />
    <section id="fresh" class="shelf">
      <div class="wrap">
        <h2>新歌首发</h2>
        <div class="toolbar">
          <button class="outline" @click="go('new')"><Icon name="list" />查看全部</button>
          <div class="tabs">
            <button v-for="s in styles" :key="s" :class="{ on: style === s }" @click="style = s">
              {{ s }}
            </button>
          </div>
        </div>
        <TrackList id="singles" :songs="singles" :key="style" />
      </div>
    </section>
    <section class="shelf" v-if="features.length">
      <div class="wrap"><Features home /></div>
    </section>
    <section class="shelf">
      <div class="wrap">
        <h2>排行榜</h2>
        <div id="ranks">
          <article class="rank" v-for="(board, i) in boards" :key="board.name">
            <h3>{{ board.name }}</h3>
            <button
              v-for="(song, n) in board.songs.slice(0, 3)"
              :key="song.id"
              @click="select(song, board.songs)"
            >
              {{ n + 1
              }}<span
                >{{ song.title }}<small>{{ song.artist }}</small></span
              >
            </button>
            <button @click="go('charts', i)">查看全部 ›</button>
          </article>
        </div>
      </div>
    </section>
    <section class="shelf">
      <div class="wrap"><ArtistGrid home /></div>
    </section>
  </main>
</template>

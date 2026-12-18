<script setup>
import { computed } from 'vue'
import {
  page,
  param,
  tracks,
  playlists,
  artists,
  boards,
  likes,
  resolveIds,
  go,
  select,
} from '../library'
import PlaylistShelf from './PlaylistShelf.vue'
import ArtistGrid from './ArtistGrid.vue'
import TrackList from './TrackList.vue'
import Features from './Features.vue'

const boardIndex = computed(() => (boards.value[Number(param.value)] ? Number(param.value) : 0))
const detail = computed(() => {
  if (page.value === 'charts') return boards.value[boardIndex.value]
  if (page.value === 'mine')
    return { name: '我的收藏', desc: '点击歌曲旁的爱心即可收藏', songs: resolveIds(likes.value) }
  if (page.value === 'mix') {
    const list = playlists.value.find((v) => String(v.id) === param.value)
    if (list)
      return {
        name: list.title,
        desc: list.categories?.join(' / '),
        cover: list.cover,
        songs: resolveIds(list.trackIds),
      }
  }
  if (page.value === 'artist') {
    const a = artists.value.find((v) => String(v.id) === param.value)
    if (a) return { ...a, desc: '音乐人', songs: tracks.value.filter((t) => t.artist === a.name) }
  }
  return { name: '新歌首发', desc: '本期上新', songs: tracks.value }
})
</script>
<template>
  <main id="page" class="shelf">
    <div id="body" class="wrap">
      <PlaylistShelf v-if="page === 'mixes'" />
      <ArtistGrid v-else-if="page === 'artists'" />
      <Features v-else-if="page === 'features'" />
      <template v-else>
        <div class="tabs" v-if="page === 'charts'">
          <button
            v-for="(board, i) in boards"
            :key="i"
            :class="{ on: i === boardIndex }"
            @click="go('charts', i)"
          >
            {{ board.name }}
          </button>
        </div>
        <div class="introMix">
          <Cover v-if="detail.cover" :src="detail.cover" />
          <div>
            <h1>{{ detail.name }}</h1>
            <p>{{ detail.desc }}　·　{{ detail.songs.length }} 首</p>
            <button
              v-if="detail.songs.length"
              class="primary"
              @click="select(detail.songs[0], detail.songs)"
            >
              <Icon name="list" />浏览曲目
            </button>
          </div>
        </div>
        <TrackList numbered :songs="detail.songs" id="results" />
      </template>
    </div>
  </main>
</template>

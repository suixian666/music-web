<script setup>
import { ref, computed } from 'vue'
import { tracks, artists, playlists, page, go, select, dialog, features } from '../library'
import { authUser, displayName, avatarInitial, isLoggedIn, logout } from '../auth'

const nav = computed(() => ({
  home: '首页',
  artists: '音乐人',
  new: '新歌',
  charts: '排行榜',
  mixes: '分类歌单',
  ...(features.value.length ? { features: '精彩推荐' } : {}),
}))
const active = computed(() => ({ mix: 'mixes', artist: 'artists' })[page.value] || page.value)
const query = ref('')
const open = ref(false)
const input = ref(null)
const results = computed(() => {
  const q = query.value.toLowerCase().trim()
  const matches = (text) => text.toLowerCase().includes(q)
  const items = tracks.value
    .filter((t) => matches([t.title, t.artist, t.genre].join(' ')))
    .map((t) => ({ name: t.title, tag: t.artist, action: () => select(t, tracks.value) }))
  if (!q) return items.slice(0, 4)
  for (const artist of artists.value.filter((a) => matches(a.name))) {
    items.push({ name: artist.name, tag: '音乐人', action: () => go('artist', artist.id) })
  }
  for (const list of playlists.value.filter((p) => matches(p.title))) {
    items.push({ name: list.title, tag: '歌单', action: () => go('mix', list.id) })
  }
  return items
})
function pick(item) {
  if (!item) return
  query.value = ''
  open.value = false
  input.value.blur()
  item.action()
}
function showSearch() {
  input.value.focus()
  open.value = true
}
function randomSong() {
  const songs = tracks.value
  select(songs[Math.floor(Math.random() * songs.length)], songs)
}
</script>

<template>
  <header>
    <div class="wrap top">
      <nav id="primary">
        <button :class="{ on: !['mine', 'lab'].includes(page) }" @click="go('home')">音乐馆</button>
        <button :class="{ on: page === 'mine' }" @click="go('mine')">我的音乐</button>
        <button :class="{ on: page === 'lab' }" @click="go('lab')">节拍工坊</button>
      </nav>
      <div
        class="search"
        @focusout="!$event.currentTarget.contains($event.relatedTarget) && (open = false)"
        @keydown.esc="open = false"
      >
        <input
          v-model="query"
          ref="input"
          aria-label="搜索"
          placeholder="搜索歌曲、音乐人、歌单"
          autocomplete="off"
          @focus="open = true"
          @input="open = true"
          @keydown.enter="pick(results[0])"
        />
        <button id="find" title="搜索" @click="showSearch">
          <Icon name="search" />
        </button>
        <div id="suggest" v-if="open">
          <b v-if="!query">推荐搜索</b>
          <button v-for="(item, i) in results" :key="i" @click="pick(item)">
            {{ item.name }}<small>{{ item.tag }}</small>
          </button>
          <small v-if="!results.length">没有匹配的结果</small>
        </div>
      </div>
      <a v-if="!isLoggedIn" class="account-link" href="#login" @click.prevent="go('login')">
        <Icon name="user" />登录
      </a>
      <div v-else class="account-session">
        <span class="account-chip" :title="displayName">
          <span class="account-avatar" aria-hidden="true">{{ avatarInitial }}</span>
          <span class="account-name">{{ displayName }}</span>
        </span>
        <button type="button" class="account-logout" @click="logout">退出登录</button>
      </div>
      <button title="最近浏览" @click="dialog = '最近浏览'"><Icon name="history" /></button>
      <button class="primary" @click="randomSong" :disabled="!tracks.length">
        <Icon name="shuffle" />随机选歌
      </button>
    </div>
    <nav id="sub" class="wrap">
      <button v-for="(name, key) in nav" :key="key" :class="{ on: active === key }" @click="go(key)">
        {{ name }}
      </button>
    </nav>
  </header>
</template>

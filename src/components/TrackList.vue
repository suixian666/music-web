<script setup>
import { current, format, like, likes, select, queue } from '../library'
defineProps({ songs: Array, numbered: Boolean, related: Boolean })
</script>

<template>
  <div>
    <div
      v-for="(song, i) in songs"
      :key="song.id"
      class="row"
      :class="{ playing: current?.id === song.id }"
    >
      <em v-if="numbered">{{ String(i + 1).padStart(2, '0') }}</em>
      <button
        class="songArt"
        :title="'查看 ' + song.title"
        @click="select(song, related ? queue : songs)"
      >
        <Cover :src="song.cover" /><span class="pop"
          ><Icon :name="song.audioUrl ? 'play' : 'right'"
        /></span>
      </button>
      <button class="info" @click="select(song, related ? queue : songs)">
        {{ song.title }}<small>{{ song.artist }}</small>
      </button>
      <em v-if="numbered">{{ song.genre }}</em
      ><time>{{ format(song.duration) }}</time>
      <button
        class="fav"
        :class="{ active: likes.includes(song.id) }"
        :aria-pressed="likes.includes(song.id)"
        :title="likes.includes(song.id) ? '取消收藏' : '收藏'"
        @click="like(song.id)"
      >
        <Icon name="heart" />
      </button>
    </div>
    <p class="empty" v-if="!songs.length">这里还没有歌曲</p>
  </div>
</template>

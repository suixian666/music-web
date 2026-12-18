<script setup>
import { artists, go } from '../library'
defineProps({ home: Boolean })
</script>
<template>
  <h2>音乐人</h2>
  <div id="people">
    <button
      v-for="a in artists.slice(0, home ? 5 : artists.length)"
      :key="a.id"
      class="person"
      @click="go('artist', a.id)"
    >
      <Cover :src="a.cover" />{{ a.name }}
    </button>
  </div>
</template>

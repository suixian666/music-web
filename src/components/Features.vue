<script setup>
import { ref, computed } from 'vue'
import { features, go } from '../library'
const props = defineProps({ home: Boolean })
const slide = ref(0)
const shown = computed(() =>
  props.home ? features.value.slice(slide.value, slide.value + 1) : features.value,
)
</script>
<template>
  <div v-if="features.length">
    <h2>精彩推荐</h2>
    <TransitionGroup name="wipe" tag="div" :class="{ stage: home }">
      <button
        v-for="item in shown"
        :key="item.title"
        class="featureCard"
        @click="go('mix', item.playlistId)"
      >
        <span
          class="posterArt"
          :style="{
            backgroundImage: 'url(' + JSON.stringify(item.image) + ')',
            backgroundPositionY: (item.position ?? 0) + '%',
            backgroundSize: item.position == null ? 'cover' : '100% 304%',
          }"
        ></span>
        <span class="copy"
          ><strong>{{ item.title }}</strong
          ><span>{{ item.description }}</span
          ><b>查看歌单</b></span
        >
      </button>
    </TransitionGroup>
    <div v-if="home" class="dots">
      <button
        v-for="(item, i) in features"
        :key="i"
        :title="item.title"
        :class="{ on: slide === i }"
        @click="slide = i"
      ></button>
    </div>
  </div>
</template>

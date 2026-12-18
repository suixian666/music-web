<script setup>
import { computed } from 'vue'

const props = defineProps({ src: String })
const style = computed(() => {
  // 本地插画以图集保存，接口也可直接提供图片 URL。
  const key = props.src || ''
  if (key.startsWith('poster:')) {
    const i = Number(key.split(':')[1])
    return {
      '--photo': 'url(./images/posters.png)',
      '--size': '455% 304%',
      '--x': [78, 80, 79][i] + '%',
      '--y': i * 50 + '%',
    }
  }
  if (key.startsWith('art:')) {
    const i = Number(key.split(':')[1])
    const pos = ['0.3%', '50%', '99.7%']
    return {
      '--photo': 'url(./images/arts.png)',
      '--size': '303% 303%',
      '--x': pos[i % 3],
      '--y': pos[Math.floor(i / 3)],
    }
  }
  return { '--photo': key ? 'url(' + JSON.stringify(key) + ')' : 'none' }
})
</script>

<template><span class="art" :style="style" aria-hidden="true"></span></template>

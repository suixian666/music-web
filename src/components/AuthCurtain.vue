<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { authCurtainState, registerAuthCurtain, resetAuthCurtain } from '../auth-curtain'

const curtain = ref(null)
const inner = ref(null)

onMounted(() => registerAuthCurtain(curtain.value, inner.value))
onBeforeUnmount(() => {
  resetAuthCurtain()
  registerAuthCurtain(null)
})
</script>

<template>
  <div
    ref="curtain"
    class="auth-curtain"
    :class="{ 'is-active': authCurtainState.active }"
    :aria-hidden="!authCurtainState.active"
    role="status"
    aria-live="polite"
    aria-atomic="true"
  >
    <div ref="inner" class="auth-curtain__inner">
      <div class="auth-curtain__mark" aria-hidden="true">音乐馆</div>
      <div class="auth-curtain__grooves" aria-hidden="true"></div>
      <div class="auth-curtain__content">
        <span class="auth-curtain__eyebrow">A 面</span>
        <strong class="auth-curtain__title">正在进入音乐馆</strong>
        <span class="auth-curtain__meta">把喜欢的声音，带到下一面。</span>
      </div>
    </div>
  </div>
</template>

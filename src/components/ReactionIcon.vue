<script setup>
import { ref, watch } from 'vue'
import { reduced } from '../library'
const props = defineProps({ name: String, on: Boolean })
const motion = ref('')
watch(
  () => props.on,
  (on, _, cleanup) => {
    if (reduced) return
    motion.value = on ? 'pop' : 'undo'
    const timer = setTimeout(() => (motion.value = ''), 680)
    cleanup(() => clearTimeout(timer))
  },
)
</script>
<template>
  <span class="reaction" :class="[name, motion, { selected: on }]" aria-hidden="true">
    <Icon :name="name" />
    <span v-if="motion === 'pop' && name === 'heart'" class="sparks">
      <i v-for="i in 7" :key="i" :style="{ rotate: (i * 360) / 7 + 'deg' }" />
    </span>
    <span v-if="motion === 'pop' && name === 'thumb'" class="plus">+1</span>
  </span>
</template>
<style scoped>
.reaction {
  position: relative;
  display: inline-grid;
  place-items: center;
  pointer-events: none;
}
.reaction svg {
  width: 20px;
  height: 20px;
}
.thumb svg {
  width: 16px;
  height: 16px;
}
.selected {
  color: var(--accent);
}
.selected svg {
  fill: currentColor;
}
.selected.thumb svg {
  fill: var(--soft);
}
.pop.heart svg {
  animation: beat 0.52s ease-out;
}
.pop.thumb svg {
  animation: cheer 0.5s ease-out;
  transform-origin: 35% 85%;
}
.undo svg {
  animation: release 0.32s ease-out;
}
.sparks,
.sparks i {
  position: absolute;
  inset: 0;
}
.sparks i:after {
  content: '';
  position: absolute;
  left: calc(50% - 1.5px);
  top: calc(50% - 1.5px);
  width: 3px;
  height: 4px;
  border-radius: 6px;
  background: var(--accent);
  animation: spark 0.48s 0.05s ease-out both;
}
.sparks i:nth-child(even):after {
  height: 3px;
  background: #ff727a;
  animation-delay: 0.11s;
}
.plus {
  position: absolute;
  left: 40%;
  top: -4px;
  white-space: nowrap;
  color: var(--accent);
  font: bold 13px Arial;
  animation: float-up 0.65s ease-out both;
}
@keyframes beat {
  0% {
    transform: scale(0.65);
  }
  40% {
    transform: scale(1.36);
  }
  68% {
    transform: scale(0.88);
  }
  86% {
    transform: scale(1.08);
  }
}
@keyframes cheer {
  0% {
    transform: rotate(12deg) scale(0.8);
  }
  38% {
    transform: rotate(-23deg) scale(1.34);
  }
  74% {
    transform: rotate(6deg) scale(0.94);
  }
}
@keyframes release {
  40% {
    transform: scale(0.72);
  }
  76% {
    transform: scale(1.06);
  }
}
@keyframes spark {
  0% {
    opacity: 0;
    transform: translateY(-7px) scale(0.3);
  }
  30% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translateY(-24px) scale(0.7);
  }
}
@keyframes float-up {
  0% {
    opacity: 0;
    transform: translateY(0);
  }
  30% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translateY(-24px);
  }
}
</style>

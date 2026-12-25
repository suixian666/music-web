import { computed, ref, watch } from 'vue'
import { current, elapsed, expanded, playing, seek, toggle } from './library'

// 有音源时始终使用 HTMLAudioElement 的时钟。详情页和悬浮播放器共享静音预览进度。
export function useTransport() {
  const preview = computed(
    () => !current.value?.audioUrl && !!current.value?.lyrics?.length && current.value.duration > 0,
  )
  const previewTime = ref(0)
  const paused = ref(false)
  const running = computed(() => (preview.value ? !paused.value : playing.value))
  const cue = ref(null)
  let resume = false
  const position = computed(() => cue.value ?? (preview.value ? previewTime.value : elapsed.value))
  watch(current, () => {
    cue.value = null
    paused.value = false
    previewTime.value = 0
  })
  watch(
    [current, running],
    ([song, active], _, cleanup) => {
      if (!active || !preview.value) return
      let last = performance.now()
      const timer = setInterval(() => {
        const now = performance.now()
        previewTime.value = (previewTime.value + (now - last) / 1000) % song.duration
        last = now
      }, 80)
      cleanup(() => clearInterval(timer))
    },
    { immediate: true },
  )

  function jump(seconds) {
    if (preview.value) previewTime.value = Number(seconds)
    else seek(seconds)
  }
  // 拖动只移动预览时间轴，松手时再跳转音频，避免连续请求媒体片段。
  function scrub(seconds) {
    if (seconds == null) {
      if (cue.value == null) return
      jump(cue.value)
      cue.value = null
      if (resume) playPause()
      return
    }
    if (cue.value == null) {
      resume = running.value
      if (resume) playPause()
    }
    cue.value = seconds
  }
  watch(expanded, (open) => {
    if (!open && cue.value != null) scrub(null)
  })
  function playPause() {
    if (cue.value != null) return
    if (!preview.value) return toggle()
    paused.value = !paused.value
  }
  return { preview, running, position, jump, playPause, scrub }
}

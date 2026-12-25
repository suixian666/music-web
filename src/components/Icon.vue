<script setup>
defineProps({ name: { type: String, required: true } })
const icons = {
  up: 'M5 15l7-7 7 7',
  comment:
    'M21 11.5c0 4.8-4.1 8.5-9.1 8.5-1.5 0-3-.3-4.2-.9L3 21l1.3-4.7A8 8 0 0 1 3 11.5C3 6.8 7 3 12 3s9 3.8 9 8.5ZM8 10h8M8 14h5',
  thumb:
    'M7 10H3v11h4V10Zm0 10c3 0 3 1 6 1h4q2 0 2.5-2L21 11q.2-2-2-2h-5c.7-3 1-6-1.6-6.7Q11 2 11 4c0 2-2 4-4 6',
  history: 'M3 10a9 9 0 1 1 1.4 7M3 4v6h6M12 7v5l3 2',
  repeat: 'M5 7h14l-3-3M19 17H5l3 3M19 7q5 4 1 8M5 17q-5-4-1-8',
  one: 'M5 7h14l-3-3M19 17H5l3 3M19 7q5 4 1 8M5 17q-5-4-1-8M11 10l1-1v6',
  play: 'M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z',
  pause: 'M5 4h5v16H5zM14 4h5v16h-5z',
  prev: 'M4 4h2v16H4zM20 4L7 12l13 8Z',
  next: 'M20 4h-2v16h2zM4 4l13 8-13 8Z',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
  full: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
  heart: 'M12 21C9 18 2 14 2 8.5A5.35 5.35 0 0 1 12 5.6A5.35 5.35 0 0 1 22 8.5C22 14 15 18 12 21Z',
  left: 'M15 5l-7 7 7 7',
  right: 'M9 5l7 7-7 7',
  down: 'M5 9l7 7 7-7',
  list: 'M3 5h18M3 11h11M3 17h8M18 10v8a2.5 2.5 0 1 1-2-2.45h2M18 10l4 2',
  shuffle: 'M2 6h2c6 0 9 12 14 12h4M2 18h2q3 0 5-3.5M14.5 8Q16 6 18 6h4M19 3l3 3-3 3M19 15l3 3-3 3',
  close: 'M5 5l14 14M19 5L5 19',
  sound: 'M3 9h4l5-5v16l-5-5H3ZM16 8q3 4 0 8M19 5q6 7 0 14',
  mute: 'M3 9h4l5-5v16l-5-5H3ZM16 9l6 6m0-6-6 6',
  user: 'M20 21a8 8 0 0 0-16 0M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z',
  alert:
    'M12 9v4M12 17h.01M10.3 3.86 2.1 17.5A1.5 1.5 0 0 0 3.4 19.75h17.2a1.5 1.5 0 0 0 1.3-2.25L13.7 3.86a2 2 0 0 0-3.4 0Z',
}
</script>

<template>
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    stroke="currentColor"
    stroke-width="1.7"
    stroke-linecap="round"
    stroke-linejoin="round"
    :fill="['prev', 'next', 'play', 'pause'].includes(name) ? 'currentColor' : 'none'"
  >
    <path :d="icons[name]" />
  </svg>
</template>

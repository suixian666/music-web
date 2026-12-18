import { ref, computed, shallowRef, watch } from 'vue'
import { getCatalog } from './services/catalog'

export const catalog = shallowRef({ tracks: [], artists: [], playlists: [], features: [] })
export const error = ref('')
export const ready = ref(false)
export const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
export const tracks = computed(() => catalog.value.tracks)
export const playlists = computed(() => catalog.value.playlists)
export const artists = computed(() => catalog.value.artists)
export const features = computed(() =>
  (catalog.value.features || []).filter((f) => playlists.value.some((p) => p.id === f.playlistId)),
)
export const byId = computed(() => new Map(tracks.value.map((t) => [t.id, t])))
export const resolveIds = (ids) => ids.map((id) => byId.value.get(id)).filter(Boolean)

export async function load() {
  error.value = ''
  try {
    catalog.value = await getCatalog()
    ready.value = true
  } catch (e) {
    error.value = '无法读取音乐库，' + e.message
  }
}

function localIds(key) {
  let data
  try {
    data = JSON.parse(localStorage.getItem(key))
  } catch {
    data = []
  }
  const ids = ref(Array.isArray(data) ? data : [])
  watch(ids, (v) => {
    try {
      localStorage.setItem(key, JSON.stringify(v))
    } catch {
      /* 浏览器禁止存储时只保留当前会话 */
    }
  })
  return ids
}

export const likes = localIds('music.likes')
const recent = localIds('music.recent')
export const historyTracks = computed(() => resolveIds(recent.value))
export function like(id) {
  likes.value = likes.value.includes(id) ? likes.value.filter((n) => n !== id) : [id, ...likes.value]
}
export const categories = computed(() => [
  ...new Set(playlists.value.flatMap((p) => p.categories || [])),
])
export const boards = computed(() => {
  const counts = new Map()
  for (const list of playlists.value) {
    for (const id of new Set(list.trackIds)) counts.set(id, (counts.get(id) || 0) + 1)
  }
  return [
    ['快节奏榜', '节拍由快到慢', (t) => -t.bpm],
    ['慢节奏榜', '节拍由慢到快', (t) => t.bpm],
    ['长曲榜', '时长由长到短', (t) => -t.duration],
    ['短曲榜', '时长由短到长', (t) => t.duration],
    ['歌单收录榜', '按歌单收录次数排序', (t) => -(counts.get(t.id) || 0)],
  ].map(([name, desc, score]) => ({
    name,
    desc,
    songs: [...tracks.value].sort((a, b) => score(a) - score(b)),
  }))
})

const hash = ref(location.hash)
export const page = computed(() => hash.value.slice(1).split('/')[0] || 'home')
export const param = computed(() => hash.value.split('/')[1] || '')
export const dialog = ref('')
export const expanded = ref(false)
window.addEventListener('hashchange', () => {
  hash.value = location.hash
  expanded.value = false
  dialog.value = ''
  window.scrollTo(0, 0)
})
export function go(key, id) {
  location.hash = key + (id === undefined ? '' : '/' + id)
  window.scrollTo(0, 0)
}

export const current = shallowRef(null)
export const queue = shallowRef([])
export const playing = ref(false)
export const elapsed = ref(0)
export const volume = ref(65)
export const mode = ref(0)
export const audioError = ref(false)
const audio = new Audio()
audio.volume = volume.value / 100
watch(volume, (v) => (audio.volume = v / 100))
audio.onplay = () => (playing.value = true)
audio.onpause = () => (playing.value = false)
audio.ontimeupdate = () => (elapsed.value = audio.currentTime)
audio.onended = () => step(1, true)
audio.onerror = () => {
  audioError.value = !!current.value?.audioUrl
}
export const format = (seconds) =>
  Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0')
export function seek(seconds) {
  if (Number.isFinite(audio.duration)) audio.currentTime = Number(seconds)
}
export function toggle() {
  if (!current.value?.audioUrl) return
  if (audio.paused) {
    audioError.value = false
    audio.play().catch((e) => {
      if (e.name !== 'AbortError') audioError.value = true
    })
  } else audio.pause()
}
export function select(song, list, open = true) {
  if (!song) return
  audio.pause()
  audio.removeAttribute('src')
  audio.load()
  elapsed.value = 0
  audioError.value = false
  current.value = song
  queue.value = list
  recent.value = [song.id, ...recent.value.filter((v) => v !== song.id)].slice(0, 100)
  dialog.value = ''
  if (open) expanded.value = true
  if (song.audioUrl) {
    audio.src = song.audioUrl
    toggle()
  }
}
export function step(dir, ended = false) {
  const list = queue.value
  if (!list.length) return
  const i = list.findIndex((t) => t.id === current.value.id)
  if (ended && mode.value === 2) {
    seek(0)
    toggle()
    return
  }
  const d = mode.value === 1 && list.length > 1 ? 1 + Math.floor(Math.random() * (list.length - 1)) : dir
  select(list[(i + list.length + d) % list.length], list, false)
}

import { computed, ref, watch } from 'vue'
import { current } from './library'

function savedList(key) {
  let saved
  try {
    saved = JSON.parse(localStorage.getItem(key))
  } catch {
    saved = null
  }
  const items = ref(Array.isArray(saved) ? saved : [])
  watch(items, (data) => {
    try {
      localStorage.setItem(key, JSON.stringify(data))
    } catch {
      sessionOnly.value = true
    }
  })
  return items
}
export const sessionOnly = ref(false)
const posts = savedList('music.comments')
const votes = savedList('music.commentVotes')
export const comments = computed(() => {
  const song = current.value
  if (!song) return []
  const entries = [...(song.comments || []), ...posts.value.filter((c) => c.trackId === song.id)]
  return entries.map((entry) => {
    const key = JSON.stringify([song.id, entry.id])
    const liked = votes.value.includes(key)
    return { ...entry, key, liked, score: (entry.likes || 0) + Number(liked) }
  })
})
export function publish(text, replyTo) {
  if (!text.trim()) return
  posts.value = [
    {
      id: crypto.randomUUID?.() ?? 'local-' + Date.now(),
      trackId: current.value.id,
      author: '我',
      mine: true,
      body: text.trim(),
      createdAt: new Date().toISOString(),
      replyTo,
    },
    ...posts.value,
  ]
}
export function vote(key) {
  votes.value = votes.value.includes(key) ? votes.value.filter((k) => k !== key) : [...votes.value, key]
}
export function removePost(entry) {
  posts.value = posts.value.filter((c) => c.id !== entry.id || c.trackId !== current.value.id)
  votes.value = votes.value.filter((key) => key !== entry.key)
}

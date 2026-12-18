import sample from '../data/catalog.json'

export async function getCatalog() {
  const endpoint = import.meta.env.VITE_CATALOG_URL
  if (!endpoint) return sample
  const response = await fetch(endpoint, { signal: AbortSignal.timeout(12000) })
  if (!response.ok) throw new Error('曲库请求失败（' + response.status + '）')
  const data = await response.json()
  for (const key of ['tracks', 'artists', 'playlists']) {
    if (!Array.isArray(data[key])) throw new Error('曲库缺少 ' + key)
  }
  if (data.playlists.some((item) => !Array.isArray(item.trackIds))) {
    throw new Error('歌单缺少 trackIds')
  }
  return data
}

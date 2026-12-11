/** Pull a YouTube video id out of a lesson link. Returns null for every other URL. */
export function youtubeId(url: string): string | null {
  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    return null
  }
  const host = parsed.hostname.replace(/^www\./, '')
  if (host === 'youtu.be') return validId(parsed.pathname.slice(1))
  if (host !== 'youtube.com' && host !== 'm.youtube.com' && host !== 'youtube-nocookie.com') return null
  if (parsed.pathname === '/watch') return validId(parsed.searchParams.get('v') ?? '')
  const embed = /^\/embed\/([\w-]{11})/.exec(parsed.pathname)
  if (embed) return embed[1]
  const shorts = /^\/shorts\/([\w-]{11})/.exec(parsed.pathname)
  if (shorts) return shorts[1]
  return null
}

function validId(value: string): string | null {
  return /^[\w-]{11}$/.test(value) ? value : null
}

/** YouTube's own thumbnail for a video id. The id comes from a curriculum link. */
export function youtubePoster(id: string): string {
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`
}

export function youtubeEmbed(id: string): string {
  return `https://www.youtube-nocookie.com/embed/${id}?rel=0`
}

export function youtubeWatch(id: string): string {
  return `https://www.youtube.com/watch?v=${id}`
}

export function resolveYouTubeMusic(link, firstVideo = '') {
  if (!link) return null;
  try {
    const url = new URL(link);
    if (!['music.youtube.com', 'www.youtube.com', 'youtube.com', 'youtu.be', 'm.youtube.com'].includes(url.hostname) || url.protocol !== 'https:') return null;
    const list = url.searchParams.get('list');
    if (list && /^[a-zA-Z0-9_-]+$/.test(list)) {
      const videoId = /^[a-zA-Z0-9_-]{11}$/.test(firstVideo) ? firstVideo : '';
      return { kind: 'playlist', listId: list, videoId, openUrl: `https://music.youtube.com/playlist?list=${encodeURIComponent(list)}`, embedUrl: `https://www.youtube.com/embed/${videoId || 'videoseries'}?list=${encodeURIComponent(list)}&playsinline=1&rel=0` };
    }
    const video = url.hostname === 'youtu.be' ? url.pathname.slice(1) : url.searchParams.get('v');
    if (video && /^[a-zA-Z0-9_-]{11}$/.test(video)) {
      return { kind: 'track', videoId: video, openUrl: `https://music.youtube.com/watch?v=${video}`, embedUrl: `https://www.youtube.com/embed/${video}?playsinline=1&rel=0` };
    }
  } catch {}
  return null;
}
export function resolveSpotifyMusic(link) {
  if (!link) return null;
  let match = /^spotify:(playlist|album|track|artist|episode|show):([a-zA-Z0-9]{22})$/.exec(link);
  if (!match) {
    try {
      const url = new URL(link);
      if (url.protocol !== 'https:' || url.hostname !== 'open.spotify.com') return null;
      match = /^\/(?:intl-[^/]+\/|embed\/)?(playlist|album|track|artist|episode|show)\/([a-zA-Z0-9]{22})\/?$/.exec(url.pathname);
    } catch { return null; }
  }
  if (!match) return null;
  const [, kind, id] = match;
  return { provider: 'spotify', kind, openUrl: `https://open.spotify.com/${kind}/${id}`, embedUrl: `https://open.spotify.com/embed/${kind}/${id}?utm_source=generator&theme=0`, height: kind === 'track' ? 152 : 352 };
}

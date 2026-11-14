import React from 'react';
import { MUSIC } from './content.js';
import { resolveSpotifyMusic, resolveYouTubeMusic } from './musicLink.js';
import YouTubePlaylistPlayer from './YouTubePlaylistPlayer.jsx';

function MusicMark({ spotify = false }) {
  if (spotify) return <svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><circle cx="14" cy="14" r="13" fill="#1ed760"/><path d="M7 10c4.5-1.3 9-1 13 1M8 14c3.9-1.1 7.7-.8 11 .8M9 18c3-.8 5.8-.5 8.5.6" stroke="#132f1c" strokeWidth="1.8" strokeLinecap="round"/></svg>;
  return <svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><circle cx="14" cy="14" r="13" fill="#e54d3f"/><circle cx="14" cy="14" r="8.2" stroke="white" strokeWidth="1.4"/><path d="M12 9.5L19 14l-7 4.5V9.5Z" fill="white"/></svg>;
}

export default function MusicSection() {
  const spotify = resolveSpotifyMusic(MUSIC.url);
  const source = spotify || resolveYouTubeMusic(MUSIC.url, MUSIC.firstVideo);
  const provider = spotify ? 'Spotify' : 'YouTube Music';
  return (
    <section className="shell section music-section" id="music" aria-labelledby="music-title">
      <div className="music-copy">
        <p className="eyebrow">The soundtrack behind the screen</p>
        <h2 id="music-title">A little music.<span>A lot of ideas.</span></h2>
        <p>A few songs in the background, a few ideas on the screen. A little company for the hours spent designing and building.</p>
        <a className="music-external" href={source?.openUrl || 'https://music.youtube.com/'} target="_blank" rel="noopener noreferrer"><MusicMark spotify={!!spotify} />{source ? `Listen on ${provider}` : `Open ${provider}`}<span aria-hidden="true">↗</span></a>
      </div>
      <div className="music-card">
        <div className="music-card-heading"><span className="music-provider"><MusicMark spotify={!!spotify} />{provider}</span><span className="music-card-label">MY DAILY ROTATION</span></div>
        {spotify ? <div className="music-player is-spotify" style={{ height: spotify.height }}><iframe src={spotify.embedUrl} title={`${MUSIC.title} — Spotify ${spotify.kind}`} width="100%" height={spotify.height} loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" /></div> : source ? <YouTubePlaylistPlayer source={source} title={MUSIC.title} /> : <div className="music-awaiting"><div className="music-record" aria-hidden="true"><span /></div><div><span className="music-awaiting-kicker">A PERSONAL SOUNDTRACK</span><h3>{MUSIC.title}</h3><p>My daily rotation, coming soon.</p></div></div>}
        <div className="music-card-footer"><span>{MUSIC.title}</span><span>{source ? 'Press play. Find a little inspiration.' : 'Music for the creative process.'}</span></div>
      </div>
    </section>
  );
}

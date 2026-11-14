import React from 'react';

let apiPromise;
function loadPlayerApi() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (apiPromise) return apiPromise;
  apiPromise = new Promise((resolve, reject) => {
    const previous = window.onYouTubeIframeAPIReady;
    const timer = window.setTimeout(() => reject(new Error('YouTube player timed out')), 12000);
    window.onYouTubeIframeAPIReady = () => {
      window.clearTimeout(timer);
      resolve(window.YT);
      if (typeof previous === 'function') previous();
    };
    let script = document.querySelector('script[data-music-player-api]');
    if (!script) {
      script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.dataset.musicPlayerApi = 'true';
      script.onerror = () => { window.clearTimeout(timer); reject(new Error('YouTube player unavailable')); };
      document.head.appendChild(script);
    }
  }).catch(error => { apiPromise = undefined; throw error; });
  return apiPromise;
}

export default function YouTubePlaylistPlayer({ source, title }) {
  const mount = React.useRef(null);
  const frame = React.useRef(null);
  const [enabled, setEnabled] = React.useState(false);
  const [ready, setReady] = React.useState(false);
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    if (!('IntersectionObserver' in window)) { setEnabled(true); return; }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setEnabled(true); observer.disconnect(); }
    }, { rootMargin: '200px' });
    observer.observe(frame.current);
    return () => observer.disconnect();
  }, []);

  React.useEffect(() => {
    if (!enabled || failed) return;
    let cancelled = false, player, startupTimeout;
    setReady(false);
    const fail = code => { if (!cancelled) setFailed(code || 'unavailable'); };
    loadPlayerApi().then(YT => {
      if (cancelled) return;
      // Apply the referrer policy BEFORE the player request, not in onReady afterwards.
      const target = document.createElement('iframe');
      const embed = new URL(source.embedUrl);
      embed.searchParams.set('enablejsapi', '1');
      embed.searchParams.set('origin', window.location.origin);
      embed.searchParams.set('widget_referrer', window.location.origin + window.location.pathname);
      target.title = `${title} — YouTube Music`;
      target.referrerPolicy = 'strict-origin-when-cross-origin';
      target.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      target.allowFullscreen = true;
      target.src = embed.toString();
      mount.current.replaceChildren(target);
      startupTimeout = window.setTimeout(() => { fail('player-timeout'); }, 15000);
      player = new YT.Player(target, {
        events: {
          onReady: event => {
            if (cancelled) return;
            window.clearTimeout(startupTimeout);
            const iframe = event.target.getIframe();
            iframe.title = `${title} — YouTube Music`;
            iframe.referrerPolicy = 'strict-origin-when-cross-origin';
            setReady(true);
          },
          onError: event => { window.clearTimeout(startupTimeout); fail(event.data); },
        },
      });
    }).catch(error => { fail(error.message); });
    return () => { cancelled = true; window.clearTimeout(startupTimeout); if (player) player.destroy(); };
  }, [enabled, failed, source.embedUrl, title]);

  return (
    <div ref={frame} className={'music-player' + (failed ? ' has-fallback' : '')}>
      <div ref={mount} className="music-api-mount" style={{ visibility: failed ? 'hidden' : 'visible' }} />
      {!ready && !failed && <div className="music-player-loading" role="status">Loading your soundtrack...</div>}
      {failed && <div className="music-player-fallback">
        <div className="music-record" aria-hidden="true"><span /></div>
        <p>{failed === 101 || failed === 150 ? 'This upload is available on YouTube Music, but not in embedded players.' : 'The player could not load here. Listen directly on YouTube Music.'}</p>
        <a href={source.openUrl} target="_blank" rel="noopener noreferrer">Open playlist <span aria-hidden="true">↗</span></a>
      </div>}
    </div>
  );
}

import React from 'react';

export default function PortraitReveal() {
  const [hovered, setHovered] = React.useState(false);
  const [pinned, setPinned] = React.useState(false);
  const [loaded, setLoaded] = React.useState(false);
  const [previewing, setPreviewing] = React.useState(false);
  const preview = React.useRef({ played: false, start: 0, cancelled: false });
  const button = React.useRef(null);
  const target = React.useRef({ x: 0, y: 0, radius: 85, initialized: false });
  const spot = React.useRef({ x: 0, y: 0, radius: 0 });
  const revealed = loaded && (hovered || pinned);

  React.useEffect(() => {
    if (!loaded || preview.current.played || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || preview.current.played) return;
      preview.current.played = true;
      preview.current.start = performance.now() + 350;
      setPreviewing(true);
      observer.disconnect();
    }, { threshold: .5 });
    observer.observe(button.current);
    return () => observer.disconnect();
  }, [loaded]);

  React.useEffect(() => {
    let frame, previous;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tick = now => {
      const dt = previous === undefined ? 16.667 : Math.min(now - previous, 64);
      previous = now;
      const aim = target.current, point = spot.current;
      let previewRadius = 0;
      const cueActive = previewing && !preview.current.cancelled;
      if (cueActive) {
        const phase = Math.max(0, Math.min(1, (now - preview.current.start) / 1500));
        const ease = phase * phase * (3 - 2 * phase);
        aim.x = button.current.clientWidth * (.36 + .28 * ease);
        aim.y = button.current.clientHeight * (.18 + .24 * ease);
        aim.initialized = true;
        previewRadius = Math.min(100, button.current.clientWidth * .29) * Math.sin(Math.PI * phase);
        if (point.radius < .5) { point.x = aim.x; point.y = aim.y; }
        if (phase === 1) { preview.current.cancelled = true; setPreviewing(false); }
      }
      if (!aim.initialized) {
        aim.x = button.current.clientWidth * .5;
        aim.y = button.current.clientHeight * .32;
        aim.initialized = true;
        point.x = aim.x; point.y = aim.y;
      }
      const follow = reduced ? 1 : 1 - Math.exp(-dt / 55);
      const grow = reduced ? 1 : 1 - Math.exp(-dt / 90);
      point.x += (aim.x - point.x) * follow;
      point.y += (aim.y - point.y) * follow;
      point.radius += ((revealed ? aim.radius : previewRadius) - point.radius) * grow;
      button.current.style.setProperty('--reveal-x', `${point.x}px`);
      button.current.style.setProperty('--reveal-y', `${point.y}px`);
      button.current.style.setProperty('--reveal-radius', `${point.radius}px`);
      if (revealed || (cueActive && !preview.current.cancelled) || point.radius > .1) frame = requestAnimationFrame(tick);
      else button.current.style.setProperty('--reveal-radius', '0px');
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [revealed, previewing]);

  const cancelPreview = () => {
    preview.current.played = true;
    preview.current.cancelled = true;
    setPreviewing(false);
  };

  const moveSpot = event => {
    cancelPreview();
    const rect = event.currentTarget.getBoundingClientRect();
    const aim = target.current;
    aim.x = Math.max(0, Math.min(rect.width, event.clientX - rect.left));
    aim.y = Math.max(0, Math.min(rect.height, event.clientY - rect.top));
    aim.radius = Math.max(65, Math.min(115, rect.width * .31));
    aim.initialized = true;
    if (spot.current.radius < .5) { spot.current.x = aim.x; spot.current.y = aim.y; }
  };
  const toggle = event => {
    cancelPreview();
    const mouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (event.detail === 0 || !mouse) setPinned(value => !value);
  };
  const onKeyDown = event => {
    cancelPreview();
    if (event.key === 'Escape') { setPinned(false); setHovered(false); }
    const moves = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] };
    if (moves[event.key]) {
      event.preventDefault(); setPinned(true);
      const [dx, dy] = moves[event.key], aim = target.current;
      aim.x = Math.max(0, Math.min(button.current.clientWidth, aim.x + dx));
      aim.y = Math.max(0, Math.min(button.current.clientHeight, aim.y + dy));
    }
  };

  return (
    <figure className={'about-portrait' + (revealed || previewing ? ' is-transformed' : '')}>
      <div className="about-portrait-glow" aria-hidden="true" />
      <button ref={button} type="button" className="portrait-reveal" aria-pressed={revealed}
        aria-label="Explore my favorite character through a spotlight. Hover or tap a part of the portrait; use arrow keys to move the spotlight and Escape to close."
        onPointerEnter={event => { moveSpot(event); if (event.pointerType === 'mouse') setHovered(true); }}
        onPointerMove={moveSpot} onPointerDown={moveSpot}
        onPointerLeave={() => setHovered(false)}
        onPointerCancel={() => { setHovered(false); setPinned(false); }}
        onClick={toggle} onBlur={() => { setPinned(false); setHovered(false); }} onKeyDown={onKeyDown}>
        <img className="portrait-human" src="/images/nash-about-cutout.png" alt="Geoffrey Nash Erestain smiling with his arms crossed" width="1122" height="1402" loading="lazy" decoding="async" draggable="false" />
        <span className="portrait-character-layer" aria-hidden="true">
          <span className="portrait-spotlight">
          <img className="portrait-character" src="/images/favorite-character-cutout.png" alt="" width="1122" height="1402" loading="lazy" decoding="async" draggable="false" onLoad={() => setLoaded(true)} onError={() => setLoaded(false)} />
          </span>
        </span>
      </button>
      <figcaption><span className="portrait-caption-dot" /><span className="portrait-hint-mouse">Hover to discover, a little at a time</span><span className="portrait-hint-touch">Tap a spot to reveal my favorite character</span></figcaption>
    </figure>
  );
}

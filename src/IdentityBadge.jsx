import React from 'react';
import { makeLaceRibbon } from './laceGeometry.js';

const github = 'https://github.com/Shan-IT12';
const BADGE_SCALE = .8;
const BADGE_TOP = 120;
const MOTION_SPEED = 1.5;

// Limit total tether length, so every direction shares one circular boundary.
function limitToTether(x, y, anchorY) {
  const dx = x - 18, dy = BADGE_TOP + y - anchorY;
  const distance = Math.hypot(dx, dy);
  const maxLength = Math.hypot(18, BADGE_TOP - anchorY) + 220;
  const freeLength = maxLength - 25;
  if (distance <= freeLength) return { x, y, maxLength };
  const radius = freeLength + 25 * Math.tanh((distance - freeLength) / 25);
  const scale = radius / distance;
  return { x: 18 + dx * scale, y: anchorY - BADGE_TOP + dy * scale, maxLength };
}

export default function IdentityBadge({ active = true }) {
  const [flipped, setFlipped] = React.useState(false);
  const [photoMissing, setPhotoMissing] = React.useState(false);
  const [dragging, setDragging] = React.useState(false);
  const [width, setWidth] = React.useState(400);
  const stage = React.useRef(null);
  const rig = React.useRef(null);
  const tether = React.useRef(null);
  const ribbonClip = React.useRef(null);
  const ribbonEdge = React.useRef(null);
  const ribbonSeams = React.useRef([]);
  const navbarMask = React.useRef(null);
  const laceSvg = React.useRef(null);
  const ribbonSegments = React.useRef([]);
  const flipTwist = React.useRef(0);
  const torsion = React.useRef({ angle: 0, velocity: 0 });
  const fabricSway = React.useRef({ offset: 0, velocity: 0 });
  const connector = React.useRef({ angle: 0, velocity: 0 });
  React.useEffect(() => { flipTwist.current = flipped ? 180 : 0; }, [flipped]);
  const motion = React.useRef({ x: 0, y: 0, angle: -5, vx: 0, vy: 0, va: 0, tiltX: 0, tiltY: 0, vtiltX: 0, vtiltY: 0 });
  const drag = React.useRef(null);
  const hover = React.useRef({ x: 0, y: 0, active: false });
  const reduced = React.useRef(false);
  const anchor = React.useRef(-24);
  const entrance = React.useRef({ started: false, falling: false });

  React.useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(stage.current);
    return () => observer.disconnect();
  }, []);

  React.useLayoutEffect(() => {
    if (!active) return;
    const query = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => { reduced.current = query.matches; };
    update(); query.addEventListener('change', update);
    let frame, previous;
    const header = document.querySelector('.site-header');
    const navbar = document.querySelector('.header-inner');
    const stageDocumentTop = stage.current.getBoundingClientRect().top + window.scrollY;
    // The drawing starts behind the navbar at its original document position.
    // Its origin never follows scrolling; only the occlusion mask follows the sticky bar.
    const drawAnchorY = (header?.offsetHeight || 84) - stageDocumentTop - 12;
    const syncNavbarMask = () => {
      const bounds = stage.current.getBoundingClientRect();
      const bottom = navbar?.getBoundingClientRect().bottom || 0;
      navbarMask.current.setAttribute('y', bottom - bounds.top - .5);
      laceSvg.current.style.visibility = drag.current || (bounds.bottom > bottom && bounds.top <= window.innerHeight - 100) ? 'visible' : 'hidden';
    };
    syncNavbarMask();
    window.addEventListener('scroll', syncNavbarMask, { passive: true });
    window.addEventListener('resize', syncNavbarMask);
    // The whole suspension lives in the hero's local coordinates, independent of scrolling.
    const anchorY = -24;
    if (!drag.current && Math.abs(motion.current.y) > 420 && entrance.current.started) {
      Object.assign(motion.current, { x: 0, y: 0, vx: 0, vy: 0, va: 0 });
      entrance.current.falling = false;
    }
    anchor.current = anchorY;
    if (!entrance.current.started) {
      entrance.current.started = true;
      entrance.current.falling = !reduced.current;
      if (!reduced.current) {
        Object.assign(motion.current, { x: -10, y: -BADGE_TOP - 340, angle: -9, vx: 0, vy: 0, va: 0 });
      }
      const m = motion.current;
      rig.current.style.transform = `translate(${m.x}px, ${m.y}px) rotate(${m.angle}deg) scale(${BADGE_SCALE})`;
    }
    const tick = time => {
      const elapsed = previous === undefined ? 1 / 60 : Math.min(Math.max((time - previous) / 1000, 0), .064);
      previous = time;
      const m = motion.current;
      const held = drag.current;
      const targetX = held ? held.targetX : 0;
      const targetY = held ? held.targetY : 0;
      const bearing = -Math.atan2(m.x - 18, BADGE_TOP + m.y - anchorY) * 180 / Math.PI;
      // Unwrap angles to preserve a continuous rotation through the +/-180 seam.
      const desiredAngle = entrance.current.falling ? -6 : bearing + (held ? held.grip * 5 : -4);
      const angleDifference = ((desiredAngle - m.angle + 180) % 360 + 360) % 360 - 180;
      const targetAngle = m.angle + angleDifference;
      const pointer = hover.current;
      const hoverX = pointer.active ? pointer.x : 0;
      const hoverY = pointer.active ? pointer.y : 0;
      const idle = !held && !entrance.current.falling && !reduced.current;
      const tiltX = reduced.current ? 0 : Math.tanh(m.vy / 850) * -7 - hoverY * 10 + (idle ? Math.sin(time / 2600) * .7 : 0);
      const tiltY = reduced.current ? 0 : Math.tanh(m.vx / 850) * 9 + (held ? held.grip * 3 : 0) + hoverX * 14 + (idle ? Math.sin(time / 2100) * 1.3 : 0);
      // Small integration steps keep the spring stable across frame rates and pauses.
      const simulationTime = elapsed * MOTION_SPEED;
      const steps = Math.max(1, Math.ceil(simulationTime / (1 / 120)));
      const dt = simulationTime / steps;
      for (let step = 0; step < steps; step++) {
        if (!held && !entrance.current.falling) {
          // Free motion is a hanging mass: gravity, radial lace tension and light air drag.
          // There is no horizontal or vertical spring pulling it to a preset screen position.
          const rx = m.x - 18, ry = BADGE_TOP + m.y - anchorY;
          const length = Math.max(1, Math.hypot(rx, ry));
          const nx = rx / length, ny = ry / length;
          const gravity = 1250, elasticity = 95;
          const restingLength = Math.hypot(18, BADGE_TOP - anchorY);
          const relaxedLength = restingLength - gravity / elasticity;
          const extension = Math.max(0, length - relaxedLength);
          const radialSpeed = m.vx * nx + m.vy * ny;
          const tension = extension > 0 ? Math.max(0, extension * elasticity + radialSpeed * 14) : 0;
          // A very light breeze keeps the settled ID alive without restarting a bounce.
          const breeze = reduced.current ? 0 : Math.sin(time / 1700) * 14 + Math.sin(time / 3100) * 4;
          m.vx += (-nx * tension - m.vx * 1.1 + breeze) * dt;
          m.vy += (gravity - ny * tension - m.vy * 1.1) * dt;
          m.x += m.vx * dt;
          m.y += m.vy * dt;
        }
        for (const [position, velocity, target] of [['x', 'vx', targetX], ['y', 'vy', targetY], ['angle', 'va', targetAngle], ['tiltX', 'vtiltX', tiltX], ['tiltY', 'vtiltY', tiltY]]) {
          if (!held && !entrance.current.falling && (position === 'x' || position === 'y')) continue;
          const angular = position === 'angle';
          const tilting = position.startsWith('tilt');
          const stiffness = tilting ? 188 : angular ? (held ? 95 : 60) : held ? 2200 : 53;
          const damping = tilting ? 27.5 : angular ? (held ? 16 : 10) : held ? 90 : 9.375;
          m[velocity] += ((target - m[position]) * stiffness - m[velocity] * damping) * dt;
          m[position] += m[velocity] * dt;
        }
      }
      // Only a front/back flip twists the ribbon; swinging cannot accumulate turns.
      const twistTarget = flipTwist.current;
      for (let step = 0; step < steps; step++) {
        const twist = torsion.current;
        twist.velocity += ((twistTarget - twist.angle) * 64 - twist.velocity * 16) * dt;
        twist.angle = Math.max(0, Math.min(180, twist.angle + twist.velocity * dt));
      }
      if (reduced.current) Object.assign(torsion.current, { angle: flipTwist.current, velocity: 0 });
      // Keep release momentum inside the same circular boundary.
      const ropeX = m.x - 18, ropeY = BADGE_TOP + m.y - anchorY;
      const radius = Math.hypot(ropeX, ropeY);
      const maximum = Math.hypot(18, BADGE_TOP - anchorY) + 220;
      if (radius > maximum && !entrance.current.falling) {
        const nx = ropeX / radius, ny = ropeY / radius;
        m.x = 18 + nx * maximum; m.y = anchorY - BADGE_TOP + ny * maximum;
        const outward = m.vx * nx + m.vy * ny;
        if (outward > 0) { m.vx -= 1.2 * outward * nx; m.vy -= 1.2 * outward * ny; }
      }
      if (entrance.current.falling && m.y >= 0) entrance.current.falling = false;
      if (reduced.current) Object.assign(m, {x: targetX, y: targetY, angle: -4, vx: 0, vy: 0, va: 0, tiltX: 0, tiltY: 0, vtiltX: 0, vtiltY: 0});
      const badgeScale = BADGE_SCALE;
      m.scale = badgeScale;
      rig.current.style.transform = `translate(${m.x}px, ${m.y}px) rotate(${m.angle}deg) scale(${badgeScale})`;
      const surface = rig.current.style;
      const speed = Math.min(1, Math.hypot(m.vx, m.vy) / 1100);
      surface.setProperty('--tilt-x', `${m.tiltX}deg`);
      surface.setProperty('--tilt-y', `${m.tiltY}deg`);
      surface.setProperty('--shine-x', `${50 + Math.sin(m.angle * Math.PI / 180) * 22 + m.tiltY * 1.3}%`);
      surface.setProperty('--shine-y', `${38 - m.tiltX * 1.5}%`);
      surface.setProperty('--shine-angle', `${112 + m.tiltY * .8}deg`);
      surface.setProperty('--shine-opacity', `${.27 + speed * .12 + Math.min(1, Math.hypot(m.tiltX, m.tiltY) / 18) * .16}`);
      surface.setProperty('--shadow-x', `${5 - m.tiltY * .3}px`);
      surface.setProperty('--shadow-y', `${12 + Math.abs(m.tiltX) * .3}px`);
      const rad = m.angle * Math.PI / 180;
      const start = { x: width / 2 + 18, y: drawAnchorY };
      // The upper clasp pivots at the top of the ring; it is not welded to the card.
      const pivot = { x: width / 2 + m.x + Math.sin(rad) * 17 * badgeScale, y: BADGE_TOP + m.y - Math.cos(rad) * 17 * badgeScale };
      const laceAngle = -Math.atan2(pivot.x - start.x, pivot.y - start.y) * 180 / Math.PI;
      const relativeAngle = ((laceAngle - m.angle + 180) % 360 + 360) % 360 - 180;
      const jointTarget = reduced.current ? 0 : 48 * Math.tanh((relativeAngle - m.vx * .012) / 48);
      const joint = connector.current;
      for (let step = 0; step < steps; step++) {
        joint.velocity += ((jointTarget - joint.angle) * 100 - joint.velocity * 18) * dt;
        joint.angle += joint.velocity * dt;
      }
      if (reduced.current) Object.assign(joint, { angle: 0, velocity: 0 });
      surface.setProperty('--clasp-angle', `${joint.angle}deg`);
      surface.setProperty('--hardware-turn', `${torsion.current.angle}deg`);
      const claspRad = rad + joint.angle * Math.PI / 180;
      // Rotate the fabric attachment with the clasp, keeping it seated inside the metal cap.
      const end = { x: pivot.x + Math.sin(claspRad) * 14 * badgeScale, y: pivot.y - Math.cos(claspRad) * 14 * badgeScale };
      const distance = Math.hypot(end.x - start.x, end.y - start.y);
      const restLength = Math.hypot(18, BADGE_TOP - anchorY);
      const tension = Math.max(1, distance / restLength);
      const handle = Math.min(80, distance * .28) / tension;
      // A damped fabric bend trails the card's motion without adding any axial twist.
      const nx = -(end.y - start.y) / Math.max(1, distance);
      const ny = (end.x - start.x) / Math.max(1, distance);
      const crossSpeed = m.vx * nx + m.vy * ny;
      const upperPull = Math.tanh(-crossSpeed / 400) * 85 + Math.sin(bearing * Math.PI / 180) * 24;
      const bendRange = Math.min(110, distance * .38);
      const bendTarget = reduced.current ? 0 : Math.max(-bendRange, Math.min(bendRange, upperPull / Math.sqrt(tension)));
      const sway = fabricSway.current;
      for (let step = 0; step < steps; step++) {
        sway.velocity += ((bendTarget - sway.offset) * 64 - sway.velocity * 12) * dt;
        sway.offset += sway.velocity * dt;
      }
      if (reduced.current) Object.assign(sway, { offset: 0, velocity: 0 });
      // Concentrate the bend near the upper quarter, where the fabric leaves its anchor.
      const controlA = { x: start.x + (end.x - start.x) * .12 + nx * sway.offset * 1.25, y: start.y + (end.y - start.y) * .24 + ny * sway.offset * 1.25 };
      // Keep the fabric leaving the header downward, even during a strong upper bend.
      // Otherwise the curve can skim behind the header and look like a missing strip.
      if (end.y > start.y + 40) {
        controlA.y = Math.max(start.y + Math.min(44, (end.y - start.y) * .3), controlA.y);
        controlA.x = start.x + 64 * Math.tanh((controlA.x - start.x) / 64);
      }
      // Keep the bottom tangent aligned to the clip as the upper ribbon sways.
      const controlB = { x: end.x + Math.sin(claspRad) * handle, y: end.y - Math.cos(claspRad) * handle };
      const path = `M ${start.x} ${start.y} C ${controlA.x} ${controlA.y}, ${controlB.x} ${controlB.y}, ${end.x} ${end.y}`;
      tether.current.setAttribute('d', path);
      const ribbon = makeLaceRibbon(start, controlA, controlB, end, torsion.current.angle);
      ribbonClip.current.setAttribute('d', ribbon.outline);
      ribbonEdge.current.setAttribute('d', ribbon.outline);
      ribbonSeams.current[0].setAttribute('d', ribbon.leftEdge);
      ribbonSeams.current[1].setAttribute('d', ribbon.rightEdge);
      ribbon.segments.forEach((segment, i) => {
        const element = ribbonSegments.current[i];
        element.setAttribute('points', segment.points);
        element.setAttribute('fill', segment.fill);
        element.setAttribute('stroke', segment.fill);
      });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      query.removeEventListener('change', update);
      window.removeEventListener('scroll', syncNavbarMask);
      window.removeEventListener('resize', syncNavbarMask);
    };
  }, [width, active]);

  const trackHover = event => {
    if (event.pointerType === 'touch') return;
    const rect = stage.current.getBoundingClientRect();
    const m = motion.current, rad = m.angle * Math.PI / 180;
    const dx = event.clientX - rect.left - stage.current.clientWidth / 2 - m.x;
    const dy = event.clientY - rect.top - BADGE_TOP - m.y;
    // Use the stable card plane, so the hover response cannot feed back on its own bounds.
    const x = (dx * Math.cos(rad) + dy * Math.sin(rad)) / (m.scale || BADGE_SCALE);
    const y = (-dx * Math.sin(rad) + dy * Math.cos(rad)) / (m.scale || BADGE_SCALE);
    hover.current = { x: Math.max(-1, Math.min(1, x / 135)), y: Math.max(-1, Math.min(1, (y - 193) / 193)), active: true };
  };

  const startDrag = event => {
    if (event.button !== 0 || event.target.closest('a')) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    laceSvg.current.style.visibility = 'visible';
    entrance.current.falling = false;
    const rad = motion.current.angle * Math.PI / 180;
    const rect = stage.current.getBoundingClientRect();
    const relativeX = event.clientX - rect.left - stage.current.clientWidth / 2 - motion.current.x;
    const relativeY = event.clientY - rect.top - BADGE_TOP - motion.current.y;
    const grip = Math.max(-1, Math.min(1, (relativeX * Math.cos(rad) + relativeY * Math.sin(rad)) / (135 * (motion.current.scale || BADGE_SCALE))));
    drag.current = { grip, id: event.pointerId, x: event.clientX, y: event.clientY, startX: motion.current.x, startY: motion.current.y, targetX: motion.current.x, targetY: motion.current.y, moved: false, lastTime: performance.now(), vx: 0, vy: 0 };
    setDragging(true);
  };
  const moveDrag = event => {
    const d = drag.current;
    if (!d || d.id !== event.pointerId) return;
    const dx = event.clientX - d.x, dy = event.clientY - d.y;
    if (Math.hypot(dx, dy) > 6) d.moved = true;
    const target = limitToTether(d.startX + dx, d.startY + dy, anchor.current);
    const now = performance.now();
    const dt = Math.max((now - d.lastTime) / 1000, .008);
    d.vx = d.vx * .4 + (target.x - d.targetX) / dt * .6;
    d.vy = d.vy * .4 + (target.y - d.targetY) / dt * .6;
    d.lastTime = now;
    d.targetX = target.x;
    d.targetY = target.y;
  };
  const endDrag = event => {
    const d = drag.current;
    if (!d || d.id !== event.pointerId) return;
    if (d.moved && event.type === 'pointerup' && !reduced.current && performance.now() - d.lastTime < 90) {
      const m = motion.current;
      const flick = velocity => 1600 * Math.tanh(velocity / 1600);
      m.vx = m.vx * .7 + flick(d.vx) * .3;
      m.vy = m.vy * .7 + flick(d.vy) * .3;
    }
    drag.current = null; setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    if (!d.moved && event.type === 'pointerup') setFlipped(value => !value);
  };

  return (
    <div className="badge-scene" style={{ visibility: active ? 'visible' : 'hidden' }}>
      <div ref={stage} className={'badge-stage' + (dragging ? ' is-dragging' : '')} onPointerMove={trackHover} onPointerLeave={() => { hover.current.active = false; }}>
        <svg ref={laceSvg} className="badge-tether" viewBox={`0 0 ${width} 480`} preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <path ref={tether} id="moving-lace" d={`M${width/2} -24 L${width/2} 130`} />
            <clipPath id="lace-fabric"><path ref={ribbonClip} /></clipPath>
            <clipPath id="navbar-lace-mask"><rect ref={navbarMask} x="-5000" y="-5000" width="10000" height="10000" /></clipPath>
          </defs>
          <g clipPath="url(#navbar-lace-mask)">
          <path ref={ribbonEdge} fill="#c76d36" stroke="#bd784b" strokeWidth=".7" />
          <g clipPath="url(#lace-fabric)">
            {Array.from({ length: 40 }, (_, i) => <polygon key={i} ref={element => { ribbonSegments.current[i] = element; }} strokeWidth="1" strokeLinejoin="round" />)}
            <use href="#moving-lace" stroke="#fff5" strokeWidth="19" fill="none" strokeDasharray=".35 2" opacity=".12" />
            <text fill="#fffaf4" fontFamily="Inter Variable, sans-serif" dominantBaseline="central">
              <textPath href="#moving-lace" startOffset="8">
                {Array.from({ length: 32 }, (_, i) => (
                  <React.Fragment key={i}>
                    <tspan dx="14" fontSize="8.5" fontWeight="750" letterSpacing="-.4">nash.</tspan>
                    <tspan dx="8" fontSize="6" fontWeight="400" letterSpacing="0">&#183;</tspan>
                    <tspan dx="8" fontSize="6" fontWeight="450" letterSpacing=".15">web developer</tspan>
                  </React.Fragment>
                ))}
              </textPath>
            </text>
          </g>
          <path ref={element => { ribbonSeams.current[0] = element; }} fill="none" stroke="#fff7ed" strokeOpacity=".6" strokeWidth=".65" />
          <path ref={element => { ribbonSeams.current[1] = element; }} fill="none" stroke="#ffffff" strokeOpacity=".38" strokeWidth=".65" />
          </g>
        </svg>
        <div ref={rig} className={'badge-rig' + (flipped ? ' is-flipped' : '')}>
          <div className="badge-clip" aria-hidden="true">
            <div className="clip-clasp">
              <svg viewBox="0 0 24 28" fill="none">
                <defs><linearGradient id="cap-metal" x1="0" y1="5" x2="24" y2="18" gradientUnits="userSpaceOnUse"><stop stopColor="#99a7b0"/><stop offset=".28" stopColor="#e5ebee"/><stop offset=".47" stopColor="#ffffff"/><stop offset=".64" stopColor="#d3dce0"/><stop offset="1" stopColor="#98a7b0"/></linearGradient></defs>
                <rect x="1" y="6" width="22" height="14" rx="3.5" fill="url(#cap-metal)" stroke="#a5b0b7" strokeWidth=".65"/>
                <path d="M3 8H21M3 17.5H21" stroke="#eef2ed" strokeOpacity=".7" strokeWidth=".6"/>
                <path d="M4 10V16M20 10V16" stroke="#a5b2ba" strokeOpacity=".45"/>
                <path d="M9 20V23.5a3 3 0 0 0 6 0V20" fill="#d2dce0" stroke="#fbffff" strokeWidth="1.2"/>
                <circle cx="12" cy="23.5" r="1.5" fill="#7a8b95"/><text x="12" y="14.8" textAnchor="middle" fill="#7e8b92" fontSize="3.5" fontWeight="650" letterSpacing=".5">GN.</text>
              </svg>
            </div>
            <div className="clip-swivel">
              <svg viewBox="0 0 24 41" fill="none">
                <defs><clipPath id="ring-behind-card"><rect x="0" y="0" width="24" height="20"/><rect x="0" y="34" width="24" height="6" rx="2"/></clipPath><linearGradient id="ring-metal" x1="5" y1="2" x2="20" y2="34" gradientUnits="userSpaceOnUse"><stop stopColor="#eef5f2"/><stop offset=".35" stopColor="#b6c3ca"/><stop offset=".62" stopColor="#f4faf6"/><stop offset="1" stopColor="#c2cdd3"/></linearGradient></defs>
                <g clipPath="url(#ring-behind-card)">
                  <path d="M16 3C2 -2 -2 21 7 31C8 35 10 37 12 37" stroke="#8798a2" strokeWidth="2.8"/>
                  <path d="M16 3C2 -2 -2 21 7 31C8 35 10 37 12 37" stroke="url(#ring-metal)" strokeWidth="1.7"/>
                </g>
                <path d="M16 3C26 12 20 37 12 37" stroke="#8798a2" strokeWidth="2.8" strokeLinecap="round"/>
                <path d="M16 3C26 12 20 37 12 37" stroke="url(#ring-metal)" strokeWidth="1.7" strokeLinecap="round"/>
                <path d="M18.5 9C21 16 18 30 15 33" stroke="#fff" strokeOpacity=".8" strokeWidth=".55" strokeLinecap="round"/>
              </svg>
            </div>
          </div>
          <div className={'id-card' + (flipped ? ' is-flipped' : '')} tabIndex={0} role="group" aria-label="Interactive portfolio ID. Drag to pull. Press Enter or Space to flip."
            onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={event => { if (drag.current) endDrag(event); }}
            onKeyDown={event => { if (event.target === event.currentTarget && ['Enter', ' '].includes(event.key)) { event.preventDefault(); setFlipped(value => !value); } }}>
            <div className="id-card-tilt"><div className="id-card-inner">
              <span className="id-edge id-edge-left" aria-hidden="true" />
              <span className="id-edge id-edge-right" aria-hidden="true" />
              <span className="id-edge id-edge-top" aria-hidden="true" />
              <span className="id-edge id-edge-bottom" aria-hidden="true" />
              <div className="id-face id-front" aria-hidden={flipped} inert={flipped ? true : undefined}>
                <div className="id-punch" />
                <div className="id-topline"><span>INDEPENDENT TALENT</span><b>GN<span>.</span></b></div>
                <h2 className="id-title">DEVELOPER<span>&amp; CREATIVE THINKER</span></h2>
                <div className="id-photo-wrap">
                  <span className="portrait-word" aria-hidden="true">CREATE.</span>
                  <span className="portrait-disc" aria-hidden="true" />
                  <span className="portrait-cross" aria-hidden="true">&#10035;</span>
                  <span className="portrait-side" aria-hidden="true">CODE WITH PURPOSE / DESIGN WITH SOUL</span>
                  {photoMissing ? <div className="id-photo-placeholder"><strong>GN.</strong><span>Geoffrey Nash Erestain</span></div> : <img src="/images/nash-cutout.png" alt="Geoffrey Nash Erestain" className="id-photo" draggable="false" onError={() => setPhotoMissing(true)} />}
                  <span className="id-photo-label">GEOFFREY NASH ERESTAIN</span>
                  <span className="id-edition">VOL. 01 / 2026</span>
                </div>
                <div className="id-name"><strong>PORTFOLIO</strong><span>EST. 2026</span></div>
                <div className="id-bottomline"><span>WEB DEVELOPER / FREELANCER</span><span className="id-star">✳</span></div>
              </div>
              <div className="id-face id-back" aria-hidden={!flipped} inert={!flipped ? true : undefined}>
                <div className="id-punch" />
                <div className="id-topline"><span>LET’S BUILD SOMETHING.</span><b>GN<span>.</span></b></div>
                <h2 className="id-title">LET’S CONNECT<span>GOOD IDEAS START WITH A HELLO.</span></h2>
                <a className="id-qr-link" href={github} target="_blank" rel="noopener noreferrer" aria-label="Visit Shan-IT12 on GitHub" onClick={event => event.stopPropagation()}>
                  <img src="/images/github-qr.svg" alt="Scan to open github.com/Shan-IT12" draggable="false" />
                </a>
                <div className="id-github"><span>FIND ME ON GITHUB</span><strong>@Shan-IT12 ↗</strong></div>
                <div className="id-bottomline"><span>SCAN IT. CLICK IT. SAY HELLO.</span><span className="id-star">✳</span></div>
              </div>
            </div></div>
          </div>
        </div>
      </div>
    </div>
  );
}


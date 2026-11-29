import React from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/inter';
import { CONTACTS, EDUCATION, EXPERIENCE, STATS } from './content.js';
import './styles.css';
import IdentityBadge from './IdentityBadge.jsx';
import PortraitReveal from './PortraitReveal.jsx';
import MusicSection from './MusicSection.jsx';
import Work from './WorkSection.jsx';
import Skills from './SkillsSection.jsx';
import Contact from './ContactSection.jsx';
import Footer from './Footer.jsx';

const links = [
  ['about', 'About'],
  ['projects', 'Work'],
  ['skills', 'Skills'],
  ['contact', 'Contact'],
];

const email = CONTACTS[0].href;

function resetOpeningPosition() {
  window.history.scrollRestoration = 'manual';
  if (window.location.hash) {
    window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
  }
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
}

const loadingMessages = ['Getting things ready...', 'Loading the details...', 'Putting ideas together...', 'Almost there...', 'Welcome to my portfolio.'];

function IntroLoader({ onComplete }) {
  const [progress, setProgress] = React.useState(0);
  const [leaving, setLeaving] = React.useState(false);

  React.useEffect(() => {
    let ready = false;
    let frame;
    let finishTimer;
    let exitTimer;
    let cancelled = false;
    const started = performance.now();
    const pageReady = document.readyState === 'complete'
      ? Promise.resolve()
      : new Promise(resolve => window.addEventListener('load', resolve, { once: true }));
    const fallback = window.setTimeout(() => { ready = true; }, 6000);
    Promise.all([pageReady, document.fonts?.ready]).then(() => { ready = true; });

    const tick = now => {
      if (cancelled) return;
      // The intro has a short presentation phase, then waits for actual page readiness.
      const value = Math.min(ready ? 100 : 94, Math.floor((now - started) / 32));
      setProgress(value);
      if (value < 100) frame = requestAnimationFrame(tick);
      else finishTimer = window.setTimeout(() => {
        setLeaving(true);
        exitTimer = window.setTimeout(onComplete, 450);
      }, 350);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      clearTimeout(fallback);
      clearTimeout(finishTimer);
      clearTimeout(exitTimer);
    };
  }, [onComplete]);

  const message = loadingMessages[Math.min(4, Math.floor(progress / 24))];
  return (
    <div className={'intro-loader' + (leaving ? ' is-leaving' : '')}>
      <div className="loader-content">
        <div className="loader-brandline"><span className="loader-wordmark">nash<span>.</span></span><span className="loader-edition">Developer &amp;<br />creative thinker</span></div>
        <p className="loader-eyebrow">A little creativity is loading</p>
        <div className="loader-number" aria-hidden="true">{progress}<span>%</span></div>
        <div className="loader-track" role="progressbar" aria-label="Loading portfolio" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
          <div className="loader-fill" style={{ transform: `scaleX(${progress / 100})` }} />
        </div>
        <p className="loader-message" role="status" aria-live="polite"><span key={message}>{message}</span></p>
        <div className="loader-signoff" aria-hidden="true"><span>IDEAS</span><i /><span>CODE</span><i /><span>DESIGN</span></div>
      </div>
    </div>
  );
}

function Arrow({ direction = 'up' }) {
  const glyphs = { up: '↗', down: '↓', top: '↑' };
  return <span className="arrow" aria-hidden="true">{glyphs[direction]}</span>;
}

function Brand() {
  return (
    <a className="brand-link" href="#home" aria-label="Geoffrey Nash Erestain, home">
      <span className="brand" aria-hidden="true">GN<span>.</span></span>
      <span className="brand-meta">
        <strong>nash<span>.</span></strong>
        <small><i aria-hidden="true" />Available</small>
      </span>
    </a>
  );
}

function Header() {
  const [scrolled, setScrolled] = React.useState(false);
  const [active, setActive] = React.useState('');

  React.useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (y < 240) setActive('');
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    if (!('IntersectionObserver' in window)) {
      return () => window.removeEventListener('scroll', onScroll);
    }

    const targets = links.map(([id]) => document.getElementById(id)).filter(Boolean);
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (visible[0]) setActive(visible[0].target.id);
    }, { rootMargin: '-32% 0px -52% 0px', threshold: [0.05, 0.25, 0.5] });

    targets.forEach(el => observer.observe(el));
    return () => {
      window.removeEventListener('scroll', onScroll);
      observer.disconnect();
    };
  }, []);

  return (
    <header className={'site-header' + (scrolled ? ' is-scrolled' : '')}>
      <div className="shell header-inner">
        <Brand />
        <nav aria-label="Main navigation">
          <ul className="nav-list">
            {links.map(([id, label]) => (
              <li key={id}>
                <a href={'#' + id} aria-current={active === id ? 'location' : undefined}>{label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <a className="hire" href={email}>Hire me <Arrow /></a>
      </div>
    </header>
  );
}

const heroStacks = [
  { label: 'React & JavaScript', logo: 'images/tech/react.svg', tag: 'Frontend' },
  { label: 'Node.js & Express', logo: 'images/tech/nodejs.svg', tag: 'Backend' },
  { label: 'MongoDB & MySQL', logo: 'images/tech/mongodb.svg', tag: 'Database' },
  { label: 'Tailwind CSS', logo: 'images/tech/tailwindcss.svg', tag: 'Styling' },
  { label: 'HTML & CSS', logo: 'images/tech/html5.svg', tag: 'Web Core' },
  { label: 'Vite', logo: 'images/tech/vitejs.svg', tag: 'Tooling' },
  { label: 'Git & GitHub', logo: 'images/tech/github.svg', tag: 'Workflow' },
  { label: 'OpenAI & Claude AI', logo: 'images/tech/claude.svg', tag: 'AI APIs' },
  { label: 'C#', logo: 'images/tech/csharp.svg', tag: 'Systems' },
];

function TechTypewriter({ active }) {
  const [word, setWord] = React.useState(0);
  const [text, setText] = React.useState('');
  const [paused, setPaused] = React.useState(false);
  const stateRef = React.useRef({ word: 0, position: 0, deleting: false });

  React.useEffect(() => {
    if (!active) return;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timer;

    const tick = () => {
      const current = stateRef.current;
      const stack = heroStacks[current.word].label;
      if (paused) {
        timer = window.setTimeout(tick, 220);
        return;
      }
      current.position += current.deleting ? -1 : 1;
      setText(stack.slice(0, current.position));
      let delay = current.deleting ? 36 : 78;
      if (!current.deleting && current.position === stack.length) {
        current.deleting = true;
        delay = 1750;
      } else if (current.deleting && current.position === 0) {
        current.deleting = false;
        current.word = (current.word + 1) % heroStacks.length;
        setWord(current.word);
        delay = 280;
      }
      timer = window.setTimeout(tick, delay);
    };

    const restart = () => {
      window.clearTimeout(timer);
      if (preference.matches) {
        setText(heroStacks[stateRef.current.word].label);
      } else {
        timer = window.setTimeout(tick, 180);
      }
    };

    restart();
    preference.addEventListener('change', restart);
    return () => {
      window.clearTimeout(timer);
      preference.removeEventListener('change', restart);
    };
  }, [active, paused]);

  const cycleStack = () => {
    const next = (stateRef.current.word + 1) % heroStacks.length;
    stateRef.current = { word: next, position: heroStacks[next].label.length, deleting: true };
    setWord(next);
    setText(heroStacks[next].label);
  };

  const currentStack = heroStacks[word];

  return (
    <button
      type="button"
      className="hero-stack"
      onClick={cycleStack}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-label={`Currently building with ${currentStack.label}. Click to cycle tech stack.`}
    >
      <span className="sr-only">Tech stack: {heroStacks.map(item => item.label).join(', ')}.</span>
      <span className="stack-symbol" aria-hidden="true" key={currentStack.logo}>
        <img src={import.meta.env.BASE_URL + currentStack.logo} alt="" width="22" height="22" />
      </span>
      <div className="stack-copy" aria-hidden="true">
        <span className="typewriter-caption">Building with · <em>{currentStack.tag}</em></span>
        <span className="typewriter-text">{text}<span className="typewriter-cursor" /></span>
      </div>
      <span className="stack-cycle" aria-hidden="true">
        <span>{String(word + 1).padStart(2, '0')}/{String(heroStacks.length).padStart(2, '0')}</span>
        <i title="Next stack">↻</i>
      </span>
    </button>
  );
}

function formatManilaTime() {
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Manila',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date());
  } catch {
    return '';
  }
}

function Hero({ ready }) {
  const cardRef = React.useRef(null);
  const [time, setTime] = React.useState(formatManilaTime);
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    const interval = window.setInterval(() => setTime(formatManilaTime()), 30000);
    return () => window.clearInterval(interval);
  }, []);

  const handlePointerMove = event => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
    card.style.setProperty('--my', `${event.clientY - rect.top}px`);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACTS[0].val);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = email;
    }
  };

  return (
    <section className="hero shell" aria-labelledby="intro-title">
      <div className="hero-presentation">
      <div
        ref={cardRef}
        className={'hero-content' + (ready ? ' is-ready' : '')}
        onPointerMove={handlePointerMove}
      >
        <div className="hero-topline hero-stagger-1">
          <p className="hero-greeting"><span className="greeting-line" aria-hidden="true" />Hi there! I'm <strong>Geoffrey Nash.</strong></p>
          {time && <span className="hero-live-pill" aria-label={`Local time in Philippines: ${time}`}><i aria-hidden="true" />PH · {time}</span>}
        </div>
        <h1 id="intro-title" className="hero-stagger-2"><span className="hero-heading-accent">Welcome to</span><span>my <span className="portfolio-word">portfolio<svg viewBox="0 0 360 18" preserveAspectRatio="none" aria-hidden="true"><path d="M4 12C93 2 244 1 354 8M19 17C112 8 245 8 329 12" /></svg></span><span className="period hero-period">.</span></span></h1>
        <div className="hero-stagger-3"><TechTypewriter active={ready} /></div>
        <p className="hero-intro hero-stagger-4">
          I turn ideas into clean, thoughtful websites and web apps. Currently building <a href="#learnmatch">LearnMatch</a>,
          helping Filipino students find the right college course.
        </p>
        <div className="hero-actions hero-stagger-5">
          <a className="button button-primary" href="#projects">View my work <Arrow direction="down" /></a>
          <a className="button button-secondary" href={email}>Get in touch <Arrow /></a>
          <button type="button" className={'hero-copy-btn' + (copied ? ' is-copied' : '')} onClick={handleCopyEmail} aria-live="polite">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {copied ? <path d="m5 13 4 4L19 7" /> : <><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></>}
            </svg>
            <span>{copied ? 'Email copied!' : 'Copy email'}</span>
          </button>
        </div>
      </div>
      <IdentityBadge active={ready} />
      </div>

    </section>
  );
}

function Tags({ items, className = '' }) {
  return <ul className={'tags ' + className}>{items.map(item => <li key={item}>{item}</li>)}</ul>;
}

function About() {
  const section = React.useRef(null);
  const [visible, setVisible] = React.useState(false);
  React.useEffect(() => {
    if (!('IntersectionObserver' in window)) { setVisible(true); return; }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); observer.disconnect(); }
    }, { threshold: .12 });
    observer.observe(section.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={section} className={'shell section about about-showcase' + (visible ? ' is-visible' : '')} id="about" aria-labelledby="about-title" tabIndex={-1}>
      <div className="about-heading">
        <p className="eyebrow">A little more about the person behind the screen</p>
        <h2 id="about-title">About me<span className="period">.</span></h2>
      </div>
      <div className="about-layout">
        <div className="about-introduction">
          <p className="about-hello">Hi, I'm</p>
          <h3>Geoffrey <span>Nash Erestain<span className="period">.</span></span></h3>
          <p className="about-role">Web developer. Freelancer.<br />Creative thinker.</p>
          <a className="button button-primary" href={email}>Let's talk <Arrow /></a>
        </div>
        <PortraitReveal />
        <div className="about-copy">
          <h3>Curious by nature.<br />Detail-driven by habit.</h3>
          <p>I'm an IT student at STI College San Jose Del Monte who loves figuring out how things work—and how to make them feel effortless for the people using them.</p>
          <p>Whether I'm taking on a freelance site, designing visuals, or editing a video, I care about the small touches: clean structure, smooth flow, and work that feels intentional rather than rushed.</p>
          <p>Off the clock, I'm usually exploring new tools, unwinding with late-night playlists, or recharging with coffee before jumping into the next build.</p>
          <a className="about-work-link" href="#projects">Explore my work <Arrow /></a>
        </div>
      </div>
      <dl className="stats">
        {STATS.map(({ num, label, note, icon }) => (
          <div className="stat-card" key={label}>
            <div className="stat-top">
              <dd>{num}</dd>
              <span className="stat-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  {icon === 'projects' ? <><rect x="3" y="4" width="18" height="14" rx="2.5" /><path d="m9 9-2 2 2 2m6-4 2 2-2 2M8 21h8" /></>
                    : icon === 'clients' ? <><circle cx="9" cy="8" r="3" /><path d="M3 20v-2.5a5.5 5.5 0 0 1 11 0V20m3.5-11.5 1 2 2 .3-1.5 1.4.4 2-1.9-1-1.9 1 .4-2L14.5 10.8l2-.3 1-2Z" /></>
                    : <><path d="M4 9h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9Zm12 1h2a2.5 2.5 0 0 1 0 5h-2M7 4c0 1.2 1 1.5 1 2.5M11 4c0 1.2 1 1.5 1 2.5" /></>}
                </svg>
              </span>
            </div>
            <dt>{label}</dt>
            <span className="stat-note">{note}</span>
          </div>
        ))}
      </dl>
    </section>
  );
}

function JourneyIcon({ type }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {type === 'barista' ? <><path d="M7 8h10l-1 13H8L7 8ZM6 8h12M9 4h6l2 4M13 4l2-3" /><path d="M9 12h6M10 16h4" /></> : <><rect x="3" y="4" width="18" height="13" rx="2" /><path d="M8 21h8M12 17v4M9 8l-3 3 3 3M15 8l3 3-3 3" /></>}
  </svg>;
}

function Journey() {
  return (
    <section className="shell section journey" id="journey" aria-label="Education and experience">
      <div className="journey-column">
        <h2><span className="journey-heading-mark" aria-hidden="true">01</span>Education</h2>
        <ul className="journey-list">
          {EDUCATION.map(({ name, years, logo, href }) => <li key={name}>
            <a className="journey-card education-card" href={href} target="_blank" rel="noopener noreferrer">
              <span className="school-logo"><img src={logo} alt="" loading="lazy" /></span>
              <div className="journey-details"><h3>{name}</h3><span className="journey-date">{years}</span></div>
              <span className="journey-link-arrow" aria-hidden="true">↗</span>
            </a>
          </li>)}
        </ul>
      </div>
      <div className="journey-column">
        <h2><span className="journey-heading-mark" aria-hidden="true">02</span>Experience</h2>
        <ul className="journey-list">
          {EXPERIENCE.map(({ title, description, icon }) => <li className="journey-card experience-card" key={title}>
            <span className={'experience-icon ' + icon}><JourneyIcon type={icon} /></span>
            <div className="journey-details"><h3>{title}</h3><span className="journey-description">{description}</span></div>
          </li>)}
        </ul>
      </div>
    </section>
  );
}

function App() {
  const [loading, setLoading] = React.useState(true);
  const finishLoading = React.useCallback(() => {
    // Reset before revealing the hero and starting the badge entrance animation.
    resetOpeningPosition();
    setLoading(false);
  }, []);
  React.useEffect(() => {
    if (!loading) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previousOverflow; };
  }, [loading]);

  return (
    <>
      <div className="ambient-background" aria-hidden="true">
        <span className="gradient-wash wash-orange" />
        <span className="gradient-wash wash-gold" />
        <span className="gradient-wash wash-peach" />
        <span className="gradient-wash wash-lavender" />
        <svg className="ambient-waves" viewBox="0 0 1600 1000" preserveAspectRatio="none">
          <defs>
            <linearGradient id="ambient-ribbon" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#e78b56" stopOpacity=".28"/><stop offset=".48" stopColor="#d9a1bd" stopOpacity=".2"/><stop offset="1" stopColor="#b8a4e7" stopOpacity=".3"/></linearGradient>
            <linearGradient id="ambient-contour"><stop stopColor="#e89e68" stopOpacity=".05"/><stop offset=".4" stopColor="#d28eaf" stopOpacity=".45"/><stop offset="1" stopColor="#aa9cda" stopOpacity=".1"/></linearGradient>
          </defs>
          <g className="wave-layer wave-layer-one">
            <path d="M-160 380C180 90 430 740 850 460S1390 120 1760 370L1760 420C1360 170 1200 300 860 505S170 160-160 440Z" fill="url(#ambient-ribbon)"/>
            <path d="M-160 360C180 70 430 720 850 440S1390 100 1760 350" fill="none" stroke="url(#ambient-contour)" strokeWidth="1.2"/>
            <path d="M-160 455C180 180 460 790 870 525S1400 185 1760 440" fill="none" stroke="url(#ambient-contour)" strokeWidth=".8"/>
          </g>
          <g className="wave-layer wave-layer-two">
            <path d="M-160 760C210 1030 540 390 940 700S1510 1030 1760 650L1760 685C1510 1070 1300 1000 930 735S210 1070-160 795Z" fill="url(#ambient-ribbon)" opacity=".6"/>
            <path d="M-160 735C210 1005 540 365 940 675S1510 1005 1760 625" fill="none" stroke="url(#ambient-contour)" strokeWidth="1"/>
          </g>
        </svg>
      </div>
      {loading && <IntroLoader onComplete={finishLoading} />}
      <div className={'portfolio' + (loading ? ' is-loading' : '')} inert={loading ? true : undefined} aria-hidden={loading ? true : undefined}>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Header />
      <div id="home">
        <main id="main-content" tabIndex={-1}>
          <Hero ready={!loading} />
          <About />
          <Journey />
          <MusicSection />
          <Work />
          <Skills />
          <Contact />
        </main>
      </div>
      <Footer />
      </div>
    </>
  );
}

resetOpeningPosition();
createRoot(document.getElementById('root')).render(<App />);

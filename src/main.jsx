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
  return <a className="brand" href="#home" aria-label="Geoffrey Nash Erestain, home">GN<span>.</span></a>;
}

function Header() {
  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Brand />
        <nav aria-label="Main navigation">
          <ul className="nav-list">
            {links.map(([id, label]) => <li key={id}><a href={'#' + id}>{label}</a></li>)}
          </ul>
        </nav>
        <a className="hire" href={email}>Hire me <Arrow /></a>
      </div>
    </header>
  );
}

const heroStacks = ['React & JavaScript', 'Node.js & Express', 'MongoDB & MySQL', 'Tailwind CSS', 'HTML & CSS', 'Vite', 'Git & GitHub', 'OpenAI & Claude AI', 'C#'];

function TechTypewriter({ active }) {
  const [text, setText] = React.useState('');
  React.useEffect(() => {
    if (!active) return;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timer;
    let word = 0, position = 0, deleting = false;
    const tick = () => {
      const stack = heroStacks[word];
      position += deleting ? -1 : 1;
      setText(stack.slice(0, position));
      let delay = deleting ? 40 : 85;
      if (!deleting && position === stack.length) { deleting = true; delay = 1700; }
      else if (deleting && position === 0) { deleting = false; word = (word + 1) % heroStacks.length; delay = 300; }
      timer = window.setTimeout(tick, delay);
    };
    const restart = () => {
      window.clearTimeout(timer);
      if (preference.matches) setText(heroStacks[0]);
      else { word = 0; position = 0; deleting = false; setText(''); timer = window.setTimeout(tick, 200); }
    };
    restart();
    preference.addEventListener('change', restart);
    return () => { window.clearTimeout(timer); preference.removeEventListener('change', restart); };
  }, [active]);

  return (
    <div className="hero-stack">
      <span className="sr-only">Tech stack: {heroStacks.join(', ')}.</span>
      <span className="stack-symbol" aria-hidden="true">&lt;/&gt;</span>
      <div aria-hidden="true"><span className="typewriter-caption">Building with</span><span className="typewriter-text">{text}<span className="typewriter-cursor" /></span></div>
    </div>
  );
}

function Hero({ ready }) {
  return (
    <section className="hero shell" aria-labelledby="intro-title">
      <div className="hero-presentation">
      <div className={'hero-content' + (ready ? ' is-ready' : '')}>
        <p className="hero-greeting"><span className="greeting-line" aria-hidden="true" />Hi there! I'm <strong>Geoffrey Nash.</strong></p>
        <h1 id="intro-title"><span className="hero-heading-accent">Welcome to</span><span>my <span className="portfolio-word">portfolio<svg viewBox="0 0 360 18" preserveAspectRatio="none" aria-hidden="true"><path d="M4 12C93 2 244 1 354 8M19 17C112 8 245 8 329 12" /></svg></span><span className="period">.</span></span></h1>
        <TechTypewriter active={ready} />
        <p className="hero-intro">
          I turn ideas into clean, thoughtful websites and web apps. Currently building <a href="#learnmatch">LearnMatch</a>,
          helping Filipino students find the right college course.
        </p>
        <div className="hero-actions">
          <a className="button button-primary" href="#projects">View my work <Arrow direction="down" /></a>
          <a className="button button-secondary" href={email}>Get in touch <Arrow /></a>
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
          <h3>Thoughtful design.<br />Functional code.</h3>
          <p>I'm a web developer and freelancer who enjoys bringing ideas to life through code and design. I build responsive websites and web apps with React, Node.js, and modern web tools.</p>
          <p>Currently, I'm developing <a href="#learnmatch">LearnMatch</a> to help Filipino senior high school students explore college courses through their personality, skills, and interests.</p>
          <p>Beyond development, I also work in graphic design and video editing.</p>
          <a className="about-work-link" href="#projects">Explore my work <Arrow /></a>
        </div>
      </div>
      <dl className="stats">
        {STATS.map(({ num, label }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{num}</dd>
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

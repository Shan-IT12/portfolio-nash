import React from 'react';
import { PROJECTS, PROCESS } from './content.js';

const categories = [
  ['all', 'Projects', '</>'],
  ['design', 'Creative design', '✳'],
  ['process', 'How I work', '◎'],
];

function Stack({ items }) {
  return <ul className="tags">{items.map(item => <li key={item}><span>{item}</span></li>)}</ul>;
}

function ProcessIcon({ step }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {step === '01' ? <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5M11 8v6M8 11h6" /></>
      : step === '02' ? <><rect x="3" y="4" width="18" height="16" rx="3" /><path d="M3 9h18M9 9v11" /></>
      : step === '03' ? <><path d="m8 7-5 5 5 5m8-10 5 5-5 5m-3-14-2 18" /></>
      : <><path d="M5 12h14m-6-6 6 6-6 6" /></>}
  </svg>;
}

function LearnMatchPreview() {
  return <div className="work-preview learnmatch-preview" role="img" aria-label="Illustrated LearnMatch interface: personality, skills, and interests lead to college course recommendations.">
    <div className="work-browser">
      <div className="work-browser-bar"><span className="browser-dots"><i /><i /><i /></span><span>LearnMatch / Find your direction</span><span>↗</span></div>
      <div className="lm-preview-content">
        <div className="lm-preview-nav"><strong><span>✳</span> LearnMatch</strong><span>Made for your next chapter</span></div>
        <span className="lm-preview-kicker">YOUR FUTURE, A LITTLE CLEARER</span>
        <h4>The right course.<br /><em>A more confident you.</em></h4>
        <p>Discover where your personality, skills,<br />and interests can take you.</p>
        <div className="lm-preview-path"><span>01 Personality</span><i /><span>02 Skills</span><i /><span>03 Interests</span></div>
        <div className="lm-preview-result"><span className="lm-result-symbol">✧</span><div><small>YOUR NEXT STEP</small><strong>Explore your course matches</strong></div><span>↗</span></div>
      </div>
    </div>
    <span className="work-preview-label">INTERFACE CONCEPT</span>
  </div>;
}

function ProjectPreview({ index }) {
  return <div className={`work-thumbnail thumbnail-${index}`} aria-hidden="true">
    <span className="thumbnail-index">0{index + 2}</span>
    {index === 0 ? <div className="invitation-preview"><span>TOGETHER WITH LOVE</span><strong>You're invited.</strong><i /><small>A day to remember</small></div>
      : index === 1 ? <div className="game-preview"><span>YOUR NEXT MOVE?</span><div>✊ <em>✋</em> ✌</div><small>ROCK · PAPER · SCISSORS</small></div>
      : index === 2 ? <div className="valentine-preview"><span>♡</span><strong>A little love,<br />a little interaction.</strong></div>
      : index === 3 ? <div className="editing-preview"><span>▶</span><div><i /><i /><i /><i /><i /><i /><i /></div><small>STORIES IN MOTION</small></div>
      : <div className="graphic-preview"><span>MAKE<br /><em>IT</em> MATTER.</span><i>✳</i></div>}
  </div>;
}

export default function WorkSection() {
  const [category, setCategory] = React.useState('all');
  const [expanded, setExpanded] = React.useState(false);
  const [featured, ...others] = PROJECTS;
  const projects = others.map((project, index) => ({ ...project, index })).filter(project => category === 'all' || project.index >= 3);

  return <section className="shell section work-showcase" id="projects" aria-labelledby="work-title" tabIndex={-1}>
    <div className="work-heading"><p className="eyebrow">A few things I've brought to life</p><h2 id="work-title">Selected work<span className="period">.</span></h2><p>Ideas turned into experiences. Here's a closer look.</p></div>
    <div className="work-filters" role="group" aria-label="Filter selected work">
      {categories.map(([id, label, icon]) => <button type="button" key={id} aria-pressed={category === id} aria-controls="work-results" onClick={() => setCategory(id)}><span aria-hidden="true">{icon}</span>{label}</button>)}
    </div>
    <div id="work-results" className="work-results" key={category}>
      {category === 'process' ? <div className="work-process">
        <div className="work-process-header">
          <p className="eyebrow">Behind the builds</p>
          <h3>From first spark to live launch<span className="period">.</span></h3>
          <p>A simple, collaborative four-step workflow I follow for web apps, client sites, and creative projects.</p>
        </div>
        <ol className="work-process-grid">
          {PROCESS.map(({ step, phase, title, desc, deliverable }) => <li className="work-process-step" key={step}>
            <div className="work-process-top">
              <span className="work-process-badge"><strong>{step}</strong>{phase}</span>
              <span className="work-process-icon"><ProcessIcon step={step} /></span>
            </div>
            <h4>{title}</h4>
            <p>{desc}</p>
            <span className="work-process-deliverable">{deliverable}</span>
          </li>)}
        </ol>
        <div className="work-process-footer">
          <p><strong>Have an idea in mind?</strong> Let's walk through it and build something thoughtful together.</p>
          <a className="work-detail-button work-visit-button" href="#contact">Start a project<span aria-hidden="true">&#8599;</span></a>
        </div>
      </div> : <>
        {category === 'all' && <article className="work-feature" id="learnmatch" tabIndex={-1}>
          <LearnMatchPreview />
          <div className="work-feature-copy"><div className="work-feature-meta"><span>FEATURED PROJECT</span><span className="work-ongoing">In development</span></div><h3>{featured.title}<span className="period">.</span></h3><p className="work-feature-lead">A better direction starts with knowing yourself.</p><p>{featured.desc}</p><Stack items={featured.stack} /><div className="work-feature-actions"><a className="work-detail-button work-visit-button" href="https://learnmatch.online" target="_blank" rel="noopener noreferrer">Visit LearnMatch<span aria-hidden="true">&#8599;</span></a><button type="button" className="work-detail-button" aria-expanded={expanded} aria-controls="learnmatch-details" onClick={() => setExpanded(value => !value)}>{expanded ? 'Less about LearnMatch' : 'Inside LearnMatch'}<span aria-hidden="true">{expanded ? '−' : '↗'}</span></button></div></div>
          <div className="work-feature-details" id="learnmatch-details" hidden={!expanded}><div><span>01 / UNDERSTAND</span><h4>Personality</h4><p>An MBTI personality assessment helps students understand how they think and learn.</p></div><div><span>02 / DISCOVER</span><h4>Skills & interests</h4><p>Skills proficiency ratings and personal interests give each recommendation more context.</p></div><div><span>03 / EXPLORE</span><h4>Course matches</h4><p>AI-powered recommendations help Filipino SHS students explore college courses that fit them.</p></div></div>
        </article>}
        <div className="work-secondary-heading"><span>{category === 'design' ? 'Creative explorations' : 'More things I’ve made'}</span><span>{projects.length.toString().padStart(2, '0')} PROJECTS</span></div>
        <div className="work-card-grid">{projects.map(project => <article className="work-project-card" key={project.title}><ProjectPreview index={project.index} /><div className="work-project-copy"><span className="work-project-type">{project.badge === 'freelance' ? 'CLIENT WORK' : project.index >= 3 ? 'CREATIVE WORK' : 'PERSONAL PROJECT'}</span><h3>{project.title}</h3><p>{project.desc}</p><Stack items={project.stack} /></div></article>)}</div>
      </>}
    </div>
  </section>;
}

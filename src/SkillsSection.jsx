import React from 'react';
import { TECH, SOFT, LEARNING, SERVICES } from './content.js';

const toolGroups = [
  ['Frontend', ['HTML', 'CSS', 'JavaScript', 'React', 'Tailwind CSS', 'Vite']],
  ['Backend & data', ['Node.js', 'Express', 'MongoDB', 'MySQL', 'C#']],
  ['AI & workflow', ['Claude API', 'OpenAI API', 'Git', 'GitHub']],
  ['Design & editing', ['Illustrator', 'Premiere', 'Canva']],
];

function SkillIcon({ type }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {type === 'code' ? <><path d="m8 7-5 5 5 5m8-10 5 5-5 5m-3-14-2 18" /></>
      : type === 'people' ? <><circle cx="9" cy="8" r="3" /><path d="M3 21v-3a6 6 0 0 1 12 0v3m2-16a3 3 0 0 1 0 6m1 4a5 5 0 0 1 3 5" /></>
      : type === 'learn' ? <><path d="m2 9 10-5 10 5-10 5L2 9Zm4 3v6c4 3 8 3 12 0v-6m4-3v8" /></>
      : type === 'Web Design' ? <><rect x="3" y="4" width="18" height="16" rx="3" /><path d="M3 9h18M9 9v11M6 6.5h.01M9 6.5h.01" /></>
      : type === 'Landing Pages' ? <><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 8h6m-6 4h6m-6 4h3m4 0 2 2 3-3" /></>
      : type === 'Graphic Design' ? <><path d="m12 3 8 8-8 10-8-10 8-8Zm0 0v9" /><circle cx="12" cy="14" r="2" /></>
      : <><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m10 9 5 3-5 3V9Z" /></>}
  </svg>;
}

function SkillArtwork({ type }) {
  return <div className={'skills-artwork skills-artwork-' + type} aria-hidden="true">
    {type === 'collaborate' ? <>
      <svg viewBox="0 0 360 86" fill="none"><path d="M40 45h280" stroke="currentColor" strokeOpacity=".15" strokeDasharray="3 6" /><path d="M92 45c38-48 138-48 176 0M92 45c38 48 138 48 176 0" stroke="currentColor" strokeOpacity=".17" /><circle cx="180" cy="44" r="35" stroke="currentColor" strokeOpacity=".12" /><circle cx="180" cy="44" r="26" stroke="currentColor" strokeOpacity=".15" /></svg>
      <div className="skills-people-nodes"><span><SkillIcon type="people" /></span><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="m5 12 4 4 10-10" /></svg></span><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M4 5h16v11H9l-5 4V5Z" /><path d="M8 9h8m-8 3h5" /></svg></span></div>
      <span className="skills-art-caption">Different perspectives. Better ideas.</span>
    </> : <>
      <svg viewBox="0 0 360 86" fill="none"><path d="M20 70h320M20 45h320M20 20h320" stroke="currentColor" strokeOpacity=".07" /><path d="M32 66h65V49h72V32h72V15h80" stroke="currentColor" strokeOpacity=".16" strokeWidth="18" strokeLinejoin="round" /><path className="skills-growth-line" d="M32 64c48 0 51-16 85-16s49-16 81-16 60-18 112-18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="4 5" /><circle cx="32" cy="64" r="4" fill="currentColor" fillOpacity=".35" /><circle cx="198" cy="32" r="4" fill="currentColor" fillOpacity=".5" /><circle cx="310" cy="14" r="6" fill="currentColor" /><circle cx="310" cy="14" r="11" stroke="currentColor" strokeOpacity=".2" /><path d="m306 15 4-4 4 4m-4-4v7" stroke="white" strokeWidth="1.1" /></svg>
      <span className="skills-art-caption">One new skill. One step forward.</span>
    </>}
  </div>;
}

export default function SkillsSection() {
  return <section className="shell section skills-showcase" id="skills" aria-labelledby="skills-title" tabIndex={-1}>
    <div className="skills-intro"><div><p className="eyebrow">The craft behind the work</p><h2 id="skills-title">Skills &amp; tools<span className="period">.</span></h2></div><p>A mix of technical know-how, creative thinking, and a curiosity to keep learning.</p></div>
    <div className="skills-bento">
      <article className="skills-panel skills-technical"><div className="skills-panel-heading"><span className="skills-icon"><SkillIcon type="code" /></span><div><span className="skills-kicker">01 / BUILD</span><h3>From idea to interface.</h3></div></div><p className="skills-panel-description">The tools I use to bring websites and digital experiences to life.</p>
        <div className="skills-tool-groups">{toolGroups.map(([label, names]) => <div className="skills-tool-row" key={label}><h4>{label}</h4><ul>{names.map(name => { const tool = TECH.find(item => item.name === name); return <li key={name}><img src={import.meta.env.BASE_URL + tool.logo} alt="" width="18" height="18" loading="lazy" /><span>{name}</span></li>; })}</ul></div>)}</div>
        <div className="skills-build-note"><span className="skills-build-code">&lt;build /&gt;</span><span>Thoughtful design.<br /><strong>Purposeful code.</strong></span><span className="skills-note-spark" aria-hidden="true">&#10035;</span></div>
      </article>
      <article className="skills-panel skills-human"><div className="skills-panel-heading"><span className="skills-icon"><SkillIcon type="people" /></span><div><span className="skills-kicker">02 / COLLABORATE</span><h3>Good work starts with people.</h3></div></div><p className="skills-panel-description">How I approach a project, a challenge, or a team.</p><ul className="skills-human-list">{SOFT.map(item => <li key={item}><span aria-hidden="true">✓</span>{item}</li>)}</ul><SkillArtwork type="collaborate" /></article>
      <article className="skills-panel skills-learning"><div className="skills-panel-heading"><span className="skills-icon"><SkillIcon type="learn" /></span><div><span className="skills-kicker">03 / GROW</span><h3>Always a work in progress.</h3></div></div><p className="skills-panel-description">A few things I'm exploring next.</p><ul className="skills-learning-list">{LEARNING.map((item, index) => <li key={item}><span>{String(index + 1).padStart(2, '0')}</span>{item}<i aria-hidden="true">↗</i></li>)}</ul><SkillArtwork type="grow" /></article>
    </div>
    <div className="skills-services"><div className="skills-services-heading"><span className="skills-kicker">LET'S MAKE SOMETHING</span><h3>What I can help you with.</h3></div><div className="skills-service-grid">{SERVICES.map(service => <a href="#contact" className="skills-service" key={service}><span className="skills-service-icon"><SkillIcon type={service} /></span><span>{service}</span><span className="skills-service-arrow" aria-hidden="true">↗</span></a>)}</div></div>
  </section>;
}

import React from 'react';
import { CONTACTS } from './content.js';

function SocialIcon({ type }) {
  if (type === 'GitHub') return <img src={import.meta.env.BASE_URL + 'images/tech/github.svg'} width="18" height="18" alt="" />;
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{type === 'Email' ? <><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m4 7 8 6 8-6" /></> : <><rect x="3" y="3" width="18" height="18" rx="4" /><path d="M8 10v7m0-10v.01M12 17v-7m0 3a3 3 0 0 1 6 0v4" /></>}</svg>;
}

export default function Footer() {
  return <footer className="site-footer">
    <div className="shell footer-content">
      <div className="footer-main">
        <div className="footer-about"><a className="footer-wordmark" href="#home" aria-label="Geoffrey Nash Erestain, home"><span className="footer-monogram">GN<span>.</span></span><span>nash<span>.</span></span></a><p>Thoughtful websites. Creative ideas.<br />Built with care, one detail at a time.</p><span className="footer-location"><i />Based in the Philippines</span></div>
        <nav className="footer-navigation" aria-label="Footer navigation"><h2>Explore</h2><ul>{[['home', 'Home'], ['about', 'About me'], ['projects', 'Selected work'], ['skills', 'Skills & tools'], ['contact', 'Contact']].map(([id, label]) => <li key={id}><a href={'#' + id}>{label}<span aria-hidden="true">↗</span></a></li>)}</ul></nav>
        <div className="footer-connect"><h2>Find me online</h2><ul className="footer-socials">{CONTACTS.map(({ type, href }) => <li key={type}><a href={href} aria-label={type === 'Email' ? 'Email Geoffrey Nash Erestain' : `Geoffrey Nash Erestain on ${type}`} title={type} target={type === 'Email' ? undefined : '_blank'} rel={type === 'Email' ? undefined : 'noopener noreferrer'}><SocialIcon type={type} /></a></li>)}</ul><a className="footer-email" href={CONTACTS[0].href}>{CONTACTS[0].val}<span aria-hidden="true">↗</span></a><span className="footer-signature">A little curiosity goes a long way.<span aria-hidden="true">✳</span></span></div>
      </div>
      <div className="footer-bottom"><p>© {new Date().getFullYear()} Geoffrey Nash Erestain<span>Made with care &amp; a little coffee.</span></p><a className="footer-top" href="#home">Back to top<span aria-hidden="true">↑</span></a></div>
    </div>
  </footer>;
}

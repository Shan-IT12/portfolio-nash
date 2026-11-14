import React from 'react';
import { CONTACTS } from './content.js';
import { createContactDraft } from './contactDraft.js';

function ContactIcon({ type }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {type === 'Email' ? <><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m4 7 8 6 8-6" /></>
      : type === 'LinkedIn' ? <><rect x="3" y="3" width="18" height="18" rx="4" /><path d="M8 10v7m0-10v.01M12 17v-7m0 3a3 3 0 0 1 6 0v4" /></>
      : type === 'send' ? <><path d="m21 3-7 18-4-7-7-4L21 3Zm0 0L10 14" /></>
      : type === 'copy' ? <><rect x="8" y="8" width="12" height="13" rx="2" /><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" /></>
      : <><path d="M9 19c-4 1-4-2-6-2m12 5v-4a3.5 3.5 0 0 0-1-3c4-.4 7-2 7-6a5 5 0 0 0-1-3.5A4.5 4.5 0 0 0 20 2s-2 0-4 1.5a13 13 0 0 0-8 0C6 2 4 2 4 2a4.5 4.5 0 0 0 0 3.5A5 5 0 0 0 3 9c0 4 3 5.6 7 6a3.5 3.5 0 0 0-1 3v4" /></>}
  </svg>;
}

export default function ContactSection() {
  const [status, setStatus] = React.useState('');
  const [copyStatus, setCopyStatus] = React.useState('');
  const email = CONTACTS.find(contact => contact.type === 'Email');
  const submit = event => {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    if (!fields.name.trim() || !fields.message.trim()) {
      setStatus('Please add your name and a short message.');
      return;
    }
    window.location.href = createContactDraft(fields, email.val);
    setStatus('Continue in your email app to review and send your message.');
  };
  const copyEmail = async () => {
    try { await navigator.clipboard.writeText(email.val); setCopyStatus('Email copied!'); }
    catch { setCopyStatus(`Copy this address: ${email.val}`); }
  };

  return <section className="shell section contact-showcase" id="contact" aria-labelledby="contact-title" tabIndex={-1}>
    <div className="contact-section-heading"><p className="eyebrow">Good things start with a conversation</p><span>HAVE AN IDEA? I'M ALL EARS.</span></div>
    <div className="contact-studio">
      <div className="contact-studio-intro">
        <span className="contact-availability"><i />Open to opportunities</span>
        <h2 id="contact-title">Your next idea.<br /><span>Let's build it.</span></h2>
        <p>Have a project in mind, a question, or just want to say hello? I'd love to hear from you.</p>
        <div className="contact-person"><img src="images/nash-about-cutout.png" alt="" width="44" height="44" loading="lazy" /><div><strong>Geoffrey Nash Erestain</strong><span>Developer &amp; creative thinker · Philippines</span></div><span className="contact-person-spark" aria-hidden="true">✳</span></div>
        <div className="contact-find-heading"><span>FIND ME ELSEWHERE</span><i /></div>
        <ul className="contact-socials">{CONTACTS.map(({ type, val, href }) => <li key={type}><a href={href} target={type === 'Email' ? undefined : '_blank'} rel={type === 'Email' ? undefined : 'noopener noreferrer'}><span className={'contact-social-icon social-' + type.toLowerCase()}><ContactIcon type={type} /></span><span><small>{type}</small><strong>{val}</strong></span><span className="contact-social-arrow" aria-hidden="true">↗</span></a></li>)}</ul>
        <div className="contact-copy-row"><button type="button" onClick={copyEmail}><ContactIcon type="copy" />Copy email address</button><span role="status">{copyStatus}</span></div>
      </div>
      <div className="contact-form-panel">
        <div className="contact-form-title"><span className="contact-form-symbol"><ContactIcon type="send" /></span><div><span>LET'S TALK DETAILS</span><h3>What's on your mind?</h3></div></div>
        <form onSubmit={submit} className="contact-message-form">
          <div className="contact-input-row"><label htmlFor="contact-name">Your name<input id="contact-name" name="name" autoComplete="name" placeholder="How should I call you?" required maxLength={100} /></label><label htmlFor="contact-email">Email address<input id="contact-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required maxLength={254} /></label></div>
          <fieldset><legend>I'm interested in...</legend><div className="contact-topics">{['Website', 'Design', 'Collaboration', 'Just saying hi'].map((topic, index) => <label key={topic}><input type="radio" name="topic" value={topic} defaultChecked={index === 0} /><span>{topic}</span></label>)}</div></fieldset>
          <label htmlFor="contact-message">Your message<textarea id="contact-message" name="message" rows={6} placeholder="Tell me a little about your idea..." required minLength={10} maxLength={3000} /></label>
          <button className="contact-submit" type="submit">Let's start a conversation<ContactIcon type="send" /></button>
          <p className="contact-form-note">Opens your email app with a draft ready to review and send.</p>
          <p className="contact-form-status" role="status">{status}</p>
        </form>
        <div className="contact-form-signoff"><span>IDEAS WELCOME. ALWAYS.</span><span aria-hidden="true">✧</span></div>
      </div>
    </div>
  </section>;
}

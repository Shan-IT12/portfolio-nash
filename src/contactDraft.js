export function createContactDraft({ name, email, topic, message }, recipient) {
  const subject = `${topic} inquiry from ${name.trim()}`;
  const body = `Hi Nash,\n\n${message.trim()}\n\nFrom: ${name.trim()}\nEmail: ${email.trim()}`;
  return `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

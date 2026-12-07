import { byId } from './dom.js';

const WHATSAPP = 'https://wa.me/96181355893';

export function initContact() {
  // The form never posts anywhere: it opens WhatsApp with the brief filled in.
  byId('contact-form').onsubmit = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const message = [
      'Hi Omar! I would like to discuss a project.',
      'Name: ' + form.get('first') + ' ' + form.get('last'),
      'Email: ' + form.get('email'),
      'Phone: ' + (form.get('phone') || 'Not provided'),
      'Project type: ' + form.get('type'),
      'Deadline: ' + (form.get('deadline') || 'Flexible'),
      'Brief: ' + form.get('brief'),
    ].join('\n');
    location.href = WHATSAPP + '?text=' + encodeURIComponent(message);
  };

  // Beirut local time in the contact section and the header.
  const tick = () => {
    try {
      const time = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Beirut', hour: '2-digit', minute: '2-digit' }).format(new Date());
      byId('clock').textContent = time + ' local time';
      byId('clock-top').textContent = time;
    } catch {}
  };
  tick();
  setInterval(tick, 3e4);
}

// The project form writes a WhatsApp message; nothing is sent until the visitor
// presses send in WhatsApp.
const labels = { first: 'first name', last: 'last name', email: 'email address', type: 'project type', brief: 'project brief' };
const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

export function initInquiry() {
  const form = document.querySelector('[data-inquiry]');
  if (!form) return;
  const error = form.querySelector('[data-inquiry-error]');
  const status = form.querySelector('[data-inquiry-status]');
  const number = form.dataset.whatsapp;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const bad = [];
    for (const field of form.elements) {
      if (!field.name) continue;
      const value = field.value.trim();
      const invalid = (field.required && !value) || (field.type === 'email' && value && !emailOk(value));
      field.setAttribute('aria-invalid', String(invalid));
      if (invalid) bad.push(field);
    }
    if (bad.length) {
      error.hidden = false;
      error.textContent = `Please check your ${bad.map((f) => labels[f.name] || f.name).join(', ')}.`;
      bad[0].focus();
      return;
    }
    error.hidden = true;
    const v = Object.fromEntries([...new FormData(form)].map(([k, val]) => [k, String(val).trim()]));
    const text = [
      `Hi Omar, I'm ${v.first} ${v.last}.`,
      `Email: ${v.email}`,
      v.phone ? `Phone: ${v.phone}` : '',
      `Project type: ${v.type}`,
      v.deadline ? `Deadline: ${v.deadline}` : '',
      '',
      v.brief,
    ]
      .filter((line, i, all) => line !== '' || (i > 0 && all[i - 1] !== ''))
      .join('\n');
    const win = window.open(`https://wa.me/${number}?text=${encodeURIComponent(text)}`, '_blank');
    if (win) {
      win.opener = null;
      status.textContent = 'WhatsApp opened in a new tab with your message. Review it there and press send.';
    } else {
      status.textContent = 'Your browser blocked the new tab. Allow pop-ups for this site, or use the WhatsApp link beside the form.';
    }
  });

  form.addEventListener('input', (e) => {
    if (e.target.getAttribute('aria-invalid') === 'true') e.target.setAttribute('aria-invalid', 'false');
  });
}

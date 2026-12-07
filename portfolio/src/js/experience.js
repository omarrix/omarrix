import { experience, education } from './data.js';
import { byId, el } from './dom.js';

const row = (item, withDate) => {
  const li = el('li', 'row-i');
  const company = el('div', 'co', item.co);
  if (withDate && item.when) company.append(el('small', 'when', item.when));
  li.append(el('h3', '', item.role), company, el('p', '', item.text));
  return li;
};

export function initExperience() {
  experience.forEach((item) => byId('timeline').append(row(item, true)));
  education.forEach((item) => byId('edu').append(row(item)));
}

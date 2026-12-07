import { el } from './dom.js';

// Wraps every word of a heading in <span class="w"><span style="--i:n">word</span></span>
// so the CSS can stagger the reveal. <sup> elements are left untouched.
export function splitWords(root) {
  let index = 0;
  const walk = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === 3) {
        const fragment = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            fragment.append(' ');
            return;
          }
          const word = el('span', 'w');
          const inner = el('span', '', part);
          inner.style.setProperty('--i', index++);
          word.append(inner);
          fragment.append(word);
        });
        child.replaceWith(fragment);
      } else if (child.nodeType === 1 && child.tagName !== 'SUP') {
        walk(child);
      }
    });
  };
  walk(root);
}

// Button labels get an inner <b> that the CSS rolls on hover.
export function wrapButtonLabel(label) {
  label.replaceChildren(el('b', '', label.textContent));
}

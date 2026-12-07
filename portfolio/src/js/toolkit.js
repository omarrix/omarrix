import { tools } from './data.js';
import { byId, el, icon } from './dom.js';

// The 3D keypad registers itself here once it loads, so the chips can press its keys.
let keypad = null;
export const setKeypad = (api) => {
  keypad = api;
};

export function showTool(index) {
  const tool = tools[index];
  const glyph = byId('tool-glyph');
  glyph.replaceChildren(tool.glyph === 'spark' ? icon('spark', 'f') : tool.glyph);
  // Restart the pop animation.
  glyph.classList.remove('pop');
  void glyph.offsetWidth;
  glyph.classList.add('pop');
  byId('tool-name').textContent = tool.name;
  byId('tool-use').textContent = tool.use;
  [...byId('tool-chips').children].forEach((chip, i) => chip.setAttribute('aria-pressed', String(index === i)));
}

export function initToolkit() {
  const chips = byId('tool-chips');
  tools.forEach((tool, index) => {
    const chip = el('button', '', tool.glyph === 'spark' ? null : tool.glyph);
    chip.type = 'button';
    chip.title = tool.name;
    chip.setAttribute('aria-label', tool.name);
    if (tool.glyph === 'spark') chip.append(icon('spark', 'f'));
    chip.onclick = () => {
      showTool(index);
      if (keypad) keypad.press(index);
    };
    chips.append(chip);
  });
  showTool(0);
}

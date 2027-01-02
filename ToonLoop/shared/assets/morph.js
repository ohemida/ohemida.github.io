// Updates the page in place instead of replacing it: elements that did not change stay the same
// elements, so their CSS animations (animated frames, name effects, banners) keep running.
// Used for the Shop, where every preview, equip or purchase redraws the page.

function syncElement(from, to) {
  for (const {name} of [...from.attributes]) if (!to.hasAttribute(name)) from.removeAttribute(name);
  for (const {name, value} of [...to.attributes]) if (from.getAttribute(name) !== value) from.setAttribute(name, value);
  // Form state lives in properties, not attributes.
  if (from instanceof HTMLInputElement && from !== document.activeElement) {
    if (from.type === 'checkbox' || from.type === 'radio') from.checked = to.checked;
    else if (from.type !== 'file') from.value = to.value;
  }
  if (from instanceof HTMLSelectElement && from !== document.activeElement) from.value = to.value;
}

function morphChildren(from, to) {
  const before = [...from.childNodes],
    after = [...to.childNodes];
  after.forEach((next, i) => {
    const node = before[i];
    if (!node) return from.appendChild(next);
    if (node.nodeType !== next.nodeType || node.nodeName !== next.nodeName) return from.replaceChild(next, node);
    if (node.nodeType !== Node.ELEMENT_NODE) {
      if (node.nodeValue !== next.nodeValue) node.nodeValue = next.nodeValue;
      return;
    }
    if (node.isEqualNode(next)) return;
    syncElement(node, next);
    // A changed picture or video is replaced whole; everything else is patched child by child.
    if (['IMG', 'VIDEO', 'AUDIO', 'SVG', 'svg', 'TEXTAREA'].includes(node.nodeName)) {
      if (!node.isEqualNode(next)) from.replaceChild(next, node);
      return;
    }
    morphChildren(node, next);
  });
  for (let i = before.length - 1; i >= after.length; i--) before[i].remove();
}

/** Puts `html` into `root`, keeping every element that is unchanged. */
export function morphHTML(root, html) {
  const template = document.createElement('template');
  template.innerHTML = html;
  morphChildren(root, template.content);
}

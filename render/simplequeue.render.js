function renderSimpleQueue(svg, step) {
  svg.innerHTML = '';
  if (!step) {
    const t = svgEl('text', { x: 450, y: 100, fill: '#7c8a9c', 'text-anchor': 'middle', 'font-size': 14 });
    t.textContent = 'Enqueue a value to begin.';
    svg.appendChild(t);
    return;
  }

  const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent-simplequeue').trim();
  const { queue, highlight, pending } = step;
  const boxW = 70, boxH = 50, gap = 4;
  const startX = 40, y = 80;

  queue.forEach((val, i) => {
    const x = startX + i * (boxW + gap);
    const isHighlighted = i === highlight;
    const rect = svgEl('rect', { x, y: y - boxH / 2, width: boxW, height: boxH, rx: 6, fill: isHighlighted ? accent : '#131b26', stroke: isHighlighted ? accent : '#2a3a4d', 'stroke-width': isHighlighted ? 2.5 : 1.5 });
    const text = svgEl('text', { x: x + boxW / 2, y: y + 5, 'text-anchor': 'middle', fill: isHighlighted ? '#0a0e13' : '#e6edf3', 'font-size': 15, 'font-weight': 700 });
    text.textContent = val;
    svg.appendChild(rect);
    svg.appendChild(text);

    if (i === 0) {
      const label = svgEl('text', { x: x + boxW / 2, y: y - boxH / 2 - 12, 'text-anchor': 'middle', fill: '#60a5fa', 'font-size': 11, 'font-weight': 700 });
      label.textContent = 'front';
      svg.appendChild(label);
    }
    if (i === queue.length - 1) {
      const label = svgEl('text', { x: x + boxW / 2, y: y + boxH / 2 + 22, 'text-anchor': 'middle', fill: '#34d399', 'font-size': 11, 'font-weight': 700 });
      label.textContent = 'back';
      svg.appendChild(label);
    }
  });

  if (pending !== null && pending !== undefined) {
    const x = startX + queue.length * (boxW + gap);
    const rect = svgEl('rect', { x, y: y - boxH / 2, width: boxW, height: boxH, rx: 6, fill: '#131b26', stroke: accent, 'stroke-dasharray': '4 3' });
    const text = svgEl('text', { x: x + boxW / 2, y: y + 5, 'text-anchor': 'middle', fill: accent, 'font-size': 15, 'font-weight': 700 });
    text.textContent = pending;
    svg.appendChild(rect);
    svg.appendChild(text);
  }

  const rightEdge = startX + (queue.length + (pending !== null && pending !== undefined ? 1 : 0)) * (boxW + gap) + 40;
  svg.setAttribute('viewBox', `0 0 ${Math.max(rightEdge, 400)} 180`);
}

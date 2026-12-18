function renderStack(svg, step) {
  svg.innerHTML = '';
  if (!step) {
    const t = svgEl('text', { x: 450, y: 130, fill: '#7c8a9c', 'text-anchor': 'middle', 'font-size': 14 });
    t.textContent = 'Push a value to begin.';
    svg.appendChild(t);
    return;
  }

  const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent-stack').trim();
  const { stack, highlight, pending } = step;
  const boxW = 100, boxH = 40, gap = 4;
  const baseX = 60, baseY = 320;

  stack.forEach((val, i) => {
    const y = baseY - i * (boxH + gap) - boxH;
    const isHighlighted = i === highlight;
    const rect = svgEl('rect', {
      x: baseX, y, width: boxW, height: boxH, rx: 6,
      fill: isHighlighted ? accent : '#131b26', stroke: isHighlighted ? accent : '#2a3a4d', 'stroke-width': isHighlighted ? 2.5 : 1.5,
    });
    const text = svgEl('text', { x: baseX + boxW / 2, y: y + boxH / 2 + 5, 'text-anchor': 'middle', fill: isHighlighted ? '#0a0e13' : '#e6edf3', 'font-size': 15, 'font-weight': 700 });
    text.textContent = val;
    svg.appendChild(rect);
    svg.appendChild(text);

    if (i === stack.length - 1) {
      const topLabel = svgEl('text', { x: baseX + boxW + 14, y: y + boxH / 2 + 5, fill: accent, 'font-size': 11.5, 'font-weight': 700 });
      topLabel.textContent = '\u2190 top';
      svg.appendChild(topLabel);
    }
  });

  if (pending !== null && pending !== undefined) {
    const y = baseY - stack.length * (boxH + gap) - boxH;
    const rect = svgEl('rect', { x: baseX, y, width: boxW, height: boxH, rx: 6, fill: '#131b26', stroke: accent, 'stroke-dasharray': '4 3' });
    const text = svgEl('text', { x: baseX + boxW / 2, y: y + boxH / 2 + 5, 'text-anchor': 'middle', fill: accent, 'font-size': 15, 'font-weight': 700 });
    text.textContent = pending;
    svg.appendChild(rect);
    svg.appendChild(text);
  }

  // base line
  const baseLine = svgEl('line', { x1: baseX - 10, y1: baseY, x2: baseX + boxW + 10, y2: baseY, stroke: '#3a4b60', 'stroke-width': 2 });
  svg.appendChild(baseLine);

  svg.setAttribute('viewBox', `0 0 400 360`);
}

function renderHanoi(svg, step, maxDisks) {
  svg.innerHTML = '';
  if (!step) {
    const t = svgEl('text', { x: 350, y: 130, fill: '#7c8a9c', 'text-anchor': 'middle', 'font-size': 14 });
    t.textContent = 'Enter a number of disks and press Run.';
    svg.appendChild(t);
    return;
  }

  const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent-hanoi').trim();
  const { pegs, from, to, disk } = step;

  const pegBaseY = 230, pegHeight = 160, pegXs = { A: 120, B: 350, C: 580 };
  const diskH = 22, maxDiskW = 160, minDiskW = 40;

  function diskWidth(size) {
    if (maxDisks <= 1) return maxDiskW;
    return minDiskW + (size - 1) * ((maxDiskW - minDiskW) / (maxDisks - 1));
  }

  const baseLine = svgEl('line', { x1: 60, y1: pegBaseY, x2: 640, y2: pegBaseY, stroke: '#3a4b60', 'stroke-width': 3 });
  svg.appendChild(baseLine);

  ['A', 'B', 'C'].forEach(label => {
    const x = pegXs[label];
    const pole = svgEl('line', { x1: x, y1: pegBaseY, x2: x, y2: pegBaseY - pegHeight, stroke: '#3a4b60', 'stroke-width': 5, 'stroke-linecap': 'round' });
    svg.appendChild(pole);
    const labelText = svgEl('text', { x, y: pegBaseY + 24, 'text-anchor': 'middle', fill: '#7c8a9c', 'font-size': 13, 'font-weight': 700 });
    labelText.textContent = label;
    svg.appendChild(labelText);

    const stack = pegs[label];
    stack.forEach((size, i) => {
      const w = diskWidth(size);
      const y = pegBaseY - (i + 1) * diskH;
      const isMoving = label === to && i === stack.length - 1 && size === disk;
      const rect = svgEl('rect', {
        x: x - w / 2, y, width: w, height: diskH - 3, rx: 5,
        fill: isMoving ? accent : '#131b26',
        stroke: isMoving ? accent : '#2a3a4d', 'stroke-width': isMoving ? 2 : 1.5,
      });
      const text = svgEl('text', { x, y: y + diskH / 2, 'text-anchor': 'middle', fill: isMoving ? '#0a0e13' : '#e6edf3', 'font-size': 11, 'font-weight': 700, 'font-family': "'JetBrains Mono', monospace" });
      text.textContent = size;
      svg.appendChild(rect);
      svg.appendChild(text);
    });
  });

  if (from && to) {
    const midX = (pegXs[from] + pegXs[to]) / 2;
    const label = svgEl('text', { x: midX, y: 30, 'text-anchor': 'middle', fill: accent, 'font-size': 13, 'font-weight': 700 });
    label.textContent = `${from} \u2192 ${to}`;
    svg.appendChild(label);
  }

  svg.setAttribute('viewBox', `0 0 700 300`);
}

function renderCircularQueue(svg, step) {
  svg.innerHTML = '';
  if (!step) {
    const t = svgEl('text', { x: 450, y: 180, fill: '#7c8a9c', 'text-anchor': 'middle', 'font-size': 14 });
    t.textContent = 'Set a capacity to begin.';
    svg.appendChild(t);
    return;
  }

  const cx = 260, cy = 180, r = 130;
  const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent-queue').trim();
  const { queue, front, rear, count, capacity, highlightIndex } = step;

  const defs = svgEl('defs');
  const marker = svgEl('marker', { id: 'arrowhead-cq', markerWidth: 8, markerHeight: 8, refX: 6, refY: 3, orient: 'auto' });
  marker.appendChild(svgEl('path', { d: 'M0,0 L6,3 L0,6 Z', fill: accent }));
  defs.appendChild(marker);
  svg.appendChild(defs);

  // segments around circle
  const segAngle = (2 * Math.PI) / capacity;
  const segR = 46;

  for (let i = 0; i < capacity; i++) {
    const angle = -Math.PI / 2 + i * segAngle; // start at top
    const midAngle = angle + segAngle / 2;
    const isFilled = queue[i] !== null && queue[i] !== undefined;
    const isHighlighted = highlightIndex === i;

    // wedge path
    const x1 = cx + r * Math.cos(angle), y1 = cy + r * Math.sin(angle);
    const x2 = cx + r * Math.cos(angle + segAngle), y2 = cy + r * Math.sin(angle + segAngle);
    const ix1 = cx + segR * Math.cos(angle), iy1 = cy + segR * Math.sin(angle);
    const ix2 = cx + segR * Math.cos(angle + segAngle), iy2 = cy + segR * Math.sin(angle + segAngle);

    const largeArc = segAngle > Math.PI ? 1 : 0;
    const d = [
      `M ${ix1} ${iy1}`,
      `L ${x1} ${y1}`,
      `A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2}`,
      `L ${ix2} ${iy2}`,
      `A ${segR} ${segR} 0 ${largeArc} 0 ${ix1} ${iy1}`,
      'Z',
    ].join(' ');

    const path = svgEl('path', {
      d,
      fill: isHighlighted ? accent : (isFilled ? '#1e2a3a' : '#131b26'),
      stroke: '#2a3a4d',
      'stroke-width': 1.5,
    });
    svg.appendChild(path);

    // index label
    const labelR = r + 22;
    const lx = cx + labelR * Math.cos(midAngle), ly = cy + labelR * Math.sin(midAngle);
    const idxText = svgEl('text', { x: lx, y: ly + 4, 'text-anchor': 'middle', fill: '#7c8a9c', 'font-size': 12 });
    idxText.textContent = i;
    svg.appendChild(idxText);

    // value label
    if (isFilled) {
      const valR = (r + segR) / 2;
      const vx = cx + valR * Math.cos(midAngle), vy = cy + valR * Math.sin(midAngle);
      const valText = svgEl('text', {
        x: vx, y: vy + 5, 'text-anchor': 'middle',
        fill: isHighlighted ? '#0a0e13' : '#e6edf3', 'font-size': 14, 'font-weight': 700,
      });
      valText.textContent = queue[i];
      svg.appendChild(valText);
    }

    // front / rear pointer arrows
    if (front === i) {
      const pR = r + 45;
      const px = cx + pR * Math.cos(midAngle), py = cy + pR * Math.sin(midAngle);
      const arrow = svgEl('text', { x: px, y: py, 'text-anchor': 'middle', fill: accent, 'font-size': 11, 'font-weight': 700 });
      arrow.textContent = 'FRONT';
      svg.appendChild(arrow);
    }
    if (rear === i && count > 0) {
      const pR = r + (front === i ? 60 : 45);
      const px = cx + pR * Math.cos(midAngle), py = cy + pR * Math.sin(midAngle);
      const arrow = svgEl('text', { x: px, y: py, 'text-anchor': 'middle', fill: '#22c55e', 'font-size': 11, 'font-weight': 700 });
      arrow.textContent = 'REAR';
      svg.appendChild(arrow);
    }
  }

  // center info
  const centerLabel = svgEl('text', { x: cx, y: cy - 6, 'text-anchor': 'middle', fill: '#e6edf3', 'font-size': 13, 'font-weight': 600 });
  centerLabel.textContent = `${count} / ${capacity}`;
  const centerSub = svgEl('text', { x: cx, y: cy + 12, 'text-anchor': 'middle', fill: '#7c8a9c', 'font-size': 10 });
  centerSub.textContent = 'filled';
  svg.appendChild(centerLabel);
  svg.appendChild(centerSub);

  // side legend panel
  const legendX = 560;
  const rows = [
    ['front', front], ['rear', rear], ['count', count], ['capacity', capacity],
  ];
  rows.forEach(([k, v], i) => {
    const ly = 100 + i * 34;
    const box = svgEl('rect', { x: legendX, y: ly, width: 220, height: 26, rx: 4, fill: '#0d1319', stroke: '#2a3a4d' });
    const kt = svgEl('text', { x: legendX + 10, y: ly + 17, fill: '#7c8a9c', 'font-size': 12 });
    kt.textContent = k;
    const vt = svgEl('text', { x: legendX + 200, y: ly + 17, 'text-anchor': 'end', fill: '#e6edf3', 'font-size': 12, 'font-weight': 700 });
    vt.textContent = v;
    svg.appendChild(box); svg.appendChild(kt); svg.appendChild(vt);
  });
}

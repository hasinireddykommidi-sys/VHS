function renderDoublyLinkedList(svg, step) {
  svg.innerHTML = '';
  if (!step) {
    const t = svgEl('text', { x: 450, y: 130, fill: '#7c8a9c', 'text-anchor': 'middle', 'font-size': 14 });
    t.textContent = 'No list yet — insert a node to begin.';
    svg.appendChild(t);
    return;
  }

  const boxW = 90, boxH = 56, gapX = 74, startX = 60, y = 110;
  const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent-dll').trim();
  const nodes = step.nodes || [];
  const direction = step.direction || null;

  const defs = svgEl('defs');
  const fwdMarker = svgEl('marker', { id: 'arrowhead-dll-fwd', markerWidth: 8, markerHeight: 8, refX: 6, refY: 3, orient: 'auto' });
  fwdMarker.appendChild(svgEl('path', { d: 'M0,0 L6,3 L0,6 Z', fill: '#4a5b70' }));
  defs.appendChild(fwdMarker);
  const bwdMarker = svgEl('marker', { id: 'arrowhead-dll-bwd', markerWidth: 8, markerHeight: 8, refX: 2, refY: 3, orient: 'auto' });
  bwdMarker.appendChild(svgEl('path', { d: 'M6,0 L0,3 L6,6 Z', fill: '#4a5b70' }));
  defs.appendChild(bwdMarker);
  svg.appendChild(defs);

  nodes.forEach((node, i) => {
    const x = startX + i * (boxW + gapX);
    const isHighlighted = step.highlight === node.id;
    const highlightColor = direction === 'backward' ? '#fb923c' : accent;

    const rect = svgEl('rect', {
      x, y, width: boxW, height: boxH, rx: 8,
      fill: isHighlighted ? highlightColor : '#131b26',
      stroke: isHighlighted ? highlightColor : '#2a3a4d',
    });
    const label = svgEl('text', { x: x + boxW / 2, y: y + boxH / 2 + 5, 'text-anchor': 'middle', fill: isHighlighted ? '#0a0e13' : '#e6edf3', 'font-size': 16, 'font-weight': 600 });
    label.textContent = node.value;
    svg.appendChild(rect);
    svg.appendChild(label);

    const idxLabel = svgEl('text', { x: x + boxW / 2, y: y - 12, 'text-anchor': 'middle', fill: '#7c8a9c', 'font-size': 11 });
    idxLabel.textContent = i === 0 ? 'head' : (i === nodes.length - 1 ? 'tail' : `node ${i}`);
    svg.appendChild(idxLabel);

    if (i < nodes.length - 1) {
      const nextLine = svgEl('line', { x1: x + boxW, y1: y + boxH / 2 - 8, x2: x + gapX + boxW - 8, y2: y + boxH / 2 - 8, stroke: '#4a5b70', 'stroke-width': 2, 'marker-end': 'url(#arrowhead-dll-fwd)' });
      svg.appendChild(nextLine);
      const prevLine = svgEl('line', { x1: x + gapX + boxW - boxW, y1: y + boxH / 2 + 10, x2: x + boxW + 6, y2: y + boxH / 2 + 10, stroke: '#4a5b70', 'stroke-width': 2, 'marker-end': 'url(#arrowhead-dll-bwd)' });
      svg.appendChild(prevLine);
    }
  });

  if (nodes.length > 0) {
    const lastX = startX + nodes.length * (boxW + gapX) - gapX + boxW;
    const noneFwd = svgEl('text', { x: lastX + 34, y: y + boxH / 2 - 4, fill: '#7c8a9c', 'font-size': 12 });
    noneFwd.textContent = 'None';
    svg.appendChild(noneFwd);
    const line = svgEl('line', { x1: lastX, y1: y + boxH / 2 - 8, x2: lastX + 24, y2: y + boxH / 2 - 8, stroke: '#4a5b70', 'stroke-width': 2, 'marker-end': 'url(#arrowhead-dll-fwd)' });
    svg.appendChild(line);

    const noneBwd = svgEl('text', { x: startX - 56, y: y + boxH / 2 + 14, fill: '#7c8a9c', 'font-size': 12 });
    noneBwd.textContent = 'None';
    svg.appendChild(noneBwd);
    const line2 = svgEl('line', { x1: startX - 24, y1: y + boxH / 2 + 10, x2: startX, y2: y + boxH / 2 + 10, stroke: '#4a5b70', 'stroke-width': 2, 'marker-end': 'url(#arrowhead-dll-bwd)' });
    svg.appendChild(line2);
  }

  if (step.newNode) {
    const nx = 60, ny = 220;
    const rect = svgEl('rect', { x: nx, y: ny, width: boxW, height: boxH, rx: 8, fill: '#131b26', stroke: accent, 'stroke-dasharray': '4 3' });
    const label = svgEl('text', { x: nx + boxW / 2, y: ny + boxH / 2 + 5, 'text-anchor': 'middle', fill: accent, 'font-size': 16, 'font-weight': 600 });
    label.textContent = step.newNode.value;
    const tag = svgEl('text', { x: nx + boxW / 2, y: ny - 10, 'text-anchor': 'middle', fill: '#7c8a9c', 'font-size': 11 });
    tag.textContent = 'new node';
    svg.appendChild(rect); svg.appendChild(label); svg.appendChild(tag);
  }

  const rightEdge = startX + Math.max(nodes.length, 1) * (boxW + gapX) + 80;
  svg.setAttribute('viewBox', `0 0 ${Math.max(rightEdge, 500)} 320`);
}

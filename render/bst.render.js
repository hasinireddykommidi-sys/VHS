function renderBST(svg, step) {
  svg.innerHTML = '';
  if (!step) {
    const t = svgEl('text', { x: 450, y: 130, fill: '#7c8a9c', 'text-anchor': 'middle', 'font-size': 14 });
    t.textContent = 'Insert a value to begin.';
    svg.appendChild(t);
    return;
  }

  const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent-bst').trim();
  const { tree, currentId, insertedId, found } = step;

  if (!tree) {
    const t = svgEl('text', { x: 450, y: 130, fill: '#7c8a9c', 'text-anchor': 'middle', 'font-size': 14 });
    t.textContent = 'Tree is empty.';
    svg.appendChild(t);
    return;
  }

  const { nodes, edges } = layoutBSTTree(tree);
  const nodeById = new Map(nodes.map(n => [n.id, n]));

  const xSpacing = 64, ySpacing = 80, startX = 50, startY = 40;
  const radius = 22;

  function pos(n) { return { x: startX + n.x * xSpacing, y: startY + n.y * ySpacing }; }

  const defs = svgEl('defs');
  const marker = svgEl('marker', { id: 'arrowhead-bst', markerWidth: 8, markerHeight: 8, refX: 6, refY: 3, orient: 'auto' });
  marker.appendChild(svgEl('path', { d: 'M0,0 L6,3 L0,6 Z', fill: '#3a4b60' }));
  defs.appendChild(marker);
  svg.appendChild(defs);

  edges.forEach(({ from, to }) => {
    const a = nodeById.get(from), b = nodeById.get(to);
    if (!a || !b) return;
    const pa = pos(a), pb = pos(b);
    const line = svgEl('line', { x1: pa.x, y1: pa.y + radius, x2: pb.x, y2: pb.y - radius, stroke: '#2a3a4d', 'stroke-width': 1.5, 'marker-end': 'url(#arrowhead-bst)' });
    svg.appendChild(line);
  });

  nodes.forEach(n => {
    const { x, y } = pos(n);
    const isCurrent = n.id === currentId;
    const isInserted = n.id === insertedId;
    let fill = '#131b26', stroke = '#2a3a4d', textColor = '#e6edf3';

    if (isInserted) { fill = '#34d399'; stroke = '#34d399'; textColor = '#0a0e13'; }
    else if (isCurrent) {
      if (found === true) { fill = '#34d399'; stroke = '#34d399'; textColor = '#0a0e13'; }
      else if (found === false) { fill = '#ef4444'; stroke = '#ef4444'; textColor = '#0a0e13'; }
      else { fill = accent; stroke = accent; textColor = '#0a0e13'; }
    }

    const circle = svgEl('circle', { cx: x, cy: y, r: radius, fill, stroke, 'stroke-width': isCurrent || isInserted ? 2.5 : 1.5 });
    const text = svgEl('text', { x, y: y + 5, 'text-anchor': 'middle', fill: textColor, 'font-size': 14, 'font-weight': 700, 'font-family': "'JetBrains Mono', monospace" });
    text.textContent = n.value;
    svg.appendChild(circle);
    svg.appendChild(text);
  });

  const maxX = Math.max(...nodes.map(n => pos(n).x), 200) + 60;
  const maxY = Math.max(...nodes.map(n => pos(n).y), 200) + 50;
  svg.setAttribute('viewBox', `0 0 ${maxX} ${maxY}`);
}

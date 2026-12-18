function renderFibonacciTree(svg, allSteps, currentIndex) {
  svg.innerHTML = '';
  if (!allSteps || allSteps.length === 0) {
    const t = svgEl('text', { x: 400, y: 130, fill: '#7c8a9c', 'text-anchor': 'middle', 'font-size': 14 });
    t.textContent = 'Enter a number and press Run to trace the call tree.';
    svg.appendChild(t);
    return;
  }

  const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent-fibonacci').trim();
  const currentStep = allSteps[currentIndex];

  // the trailing 'done' summary step has nodeId:null and isn't part of the
  // actual call tree — build the model from the last real tree step instead.
  const treeIndex = currentStep.phase === 'done' ? currentIndex - 1 : currentIndex;
  if (treeIndex < 0) {
    svg.setAttribute('viewBox', `0 0 400 100`);
    return;
  }
  const { nodes, edges } = buildTreeModel(allSteps, treeIndex);
  const nodeById = new Map(nodes.map(n => [n.id, n]));
  const activeId = currentStep.phase === 'done' ? null : currentStep.nodeId;

  const leafSpacing = 56, depthSpacing = 78, startX = 40, startY = 30, radius = 19;

  function pos(n) { return { x: startX + n.x * leafSpacing, y: startY + n.y * depthSpacing }; }

  const defs = svgEl('defs');
  const marker = svgEl('marker', { id: 'arrowhead-fib', markerWidth: 8, markerHeight: 8, refX: 6, refY: 3, orient: 'auto' });
  marker.appendChild(svgEl('path', { d: 'M0,0 L6,3 L0,6 Z', fill: '#2a3a4d' }));
  defs.appendChild(marker);
  svg.appendChild(defs);

  edges.forEach(({ from, to }) => {
    const a = nodeById.get(from), b = nodeById.get(to);
    if (!a || !b) return;
    const pa = pos(a), pb = pos(b);
    const line = svgEl('line', { x1: pa.x, y1: pa.y + radius, x2: pb.x, y2: pb.y - radius, stroke: '#2a3a4d', 'stroke-width': 1.5, 'marker-end': 'url(#arrowhead-fib)' });
    svg.appendChild(line);
  });

  nodes.forEach(node => {
    const { x, y } = pos(node);
    const isActive = node.id === activeId;
    let fill = '#131b26', stroke = '#2a3a4d', textColor = '#e6edf3';

    if (node.phase === 'base') { fill = '#0f1c17'; stroke = '#2f6b4f'; textColor = '#8fd9b6'; }
    else if (node.phase === 'return') { fill = isActive ? accent : '#0f1c17'; stroke = isActive ? accent : '#2f6b4f'; textColor = isActive ? '#0a0e13' : '#8fd9b6'; }
    else if (node.phase === 'call') { stroke = isActive ? accent : '#3a4b60'; }

    if (isActive && node.phase !== 'return') { fill = accent; stroke = accent; textColor = '#0a0e13'; }

    const circle = svgEl('circle', { cx: x, cy: y, r: radius, fill, stroke, 'stroke-width': isActive ? 2.5 : 1.5 });
    const label = svgEl('text', { x, y: y - 2, 'text-anchor': 'middle', fill: textColor, 'font-size': 10.5, 'font-weight': 700, 'font-family': "'JetBrains Mono', monospace" });
    label.textContent = `fib(${node.n})`;
    svg.appendChild(circle);
    svg.appendChild(label);

    if (node.returnValue !== null && node.returnValue !== undefined) {
      const sub = svgEl('text', { x, y: y + 11, 'text-anchor': 'middle', fill: textColor, 'font-size': 9, 'font-family': "'JetBrains Mono', monospace" });
      sub.textContent = `=${node.returnValue}`;
      svg.appendChild(sub);
    }
  });

  const allX = nodes.map(n => pos(n).x);
  const allY = nodes.map(n => pos(n).y);
  const maxX = Math.max(...allX, 200) + 50;
  const maxY = Math.max(...allY, 200) + 40;
  svg.setAttribute('viewBox', `0 0 ${maxX} ${maxY}`);
}

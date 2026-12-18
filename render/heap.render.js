// Renders an array as a binary heap tree: node i has children 2i+1, 2i+2.
// Also draws the underlying array as a row of cells below the tree, since
// that's the actual data structure — the tree is just a visualization aid.

function heapNodePosition(index, maxDepth) {
  const depth = Math.floor(Math.log2(index + 1));
  const posInLevel = index - (Math.pow(2, depth) - 1);
  const levelWidth = Math.pow(2, depth);
  const totalWidth = Math.pow(2, maxDepth);
  const slot = totalWidth / levelWidth;
  const x = slot * posInLevel + slot / 2;
  return { x, y: depth };
}

function renderHeap(svg, step, opts = {}) {
  svg.innerHTML = '';
  const accentVarName = opts.accentVar || '--accent-heap';
  const accent = getComputedStyle(document.documentElement).getPropertyValue(accentVarName).trim();

  if (!step) {
    const t = svgEl('text', { x: 450, y: 130, fill: '#7c8a9c', 'text-anchor': 'middle', 'font-size': 14 });
    t.textContent = 'Insert a value to begin.';
    svg.appendChild(t);
    return;
  }

  const array = step.heap || step.array || [];
  const heapSize = step.heapSize !== undefined ? step.heapSize : array.length;
  const sortedFrom = step.sortedFrom !== undefined ? step.sortedFrom : array.length;
  const current = step.current !== undefined ? step.current : -1;
  const compareWith = step.compareWith !== undefined ? step.compareWith : -1;

  if (array.length === 0) {
    const t = svgEl('text', { x: 450, y: 130, fill: '#7c8a9c', 'text-anchor': 'middle', 'font-size': 14 });
    t.textContent = 'Heap is empty.';
    svg.appendChild(t);
    return;
  }

  const maxDepth = Math.max(1, Math.floor(Math.log2(Math.max(heapSize, 1))) + 1);
  const treeWidth = 620, treeTop = 30, levelHeight = 62, nodeRadius = 20;

  const defs = svgEl('defs');
  const marker = svgEl('marker', { id: 'arrowhead-heap', markerWidth: 8, markerHeight: 8, refX: 6, refY: 3, orient: 'auto' });
  marker.appendChild(svgEl('path', { d: 'M0,0 L6,3 L0,6 Z', fill: '#2a3a4d' }));
  defs.appendChild(marker);
  svg.appendChild(defs);

  function pos(i) {
    const { x, y } = heapNodePosition(i, maxDepth);
    return { cx: 40 + (x / Math.pow(2, maxDepth)) * treeWidth, cy: treeTop + y * levelHeight };
  }

  // edges (only within active heap region)
  for (let i = 0; i < heapSize; i++) {
    const left = 2 * i + 1, right = 2 * i + 2;
    [left, right].forEach(c => {
      if (c < heapSize) {
        const a = pos(i), b = pos(c);
        const line = svgEl('line', { x1: a.cx, y1: a.cy + nodeRadius, x2: b.cx, y2: b.cy - nodeRadius, stroke: '#2a3a4d', 'stroke-width': 1.5 });
        svg.appendChild(line);
      }
    });
  }

  array.forEach((val, i) => {
    const { cx, cy } = pos(i);
    const inHeap = i < heapSize;
    const isSorted = i >= sortedFrom;
    let fill = '#131b26', stroke = '#2a3a4d', textColor = '#e6edf3';

    if (isSorted) { fill = '#0f1c17'; stroke = '#2f6b4f'; textColor = '#8fd9b6'; }
    else if (i === current) { fill = accent; stroke = accent; textColor = '#0a0e13'; }
    else if (i === compareWith) { fill = '#fb923c'; stroke = '#fb923c'; textColor = '#0a0e13'; }
    else if (!inHeap) { fill = '#0d1319'; stroke = '#1f2b3a'; textColor = '#4a5568'; }

    const circle = svgEl('circle', { cx, cy, r: nodeRadius, fill, stroke, 'stroke-width': (i === current || i === compareWith) ? 2.5 : 1.5 });
    const text = svgEl('text', { x: cx, y: cy + 5, 'text-anchor': 'middle', fill: textColor, 'font-size': 13, 'font-weight': 700, 'font-family': "'JetBrains Mono', monospace" });
    text.textContent = val;
    svg.appendChild(circle);
    svg.appendChild(text);
  });

  // array row below the tree
  const arrayY = treeTop + maxDepth * levelHeight + 46;
  const cellSize = 34, cellGap = 4, arrStartX = 40;
  array.forEach((val, i) => {
    const x = arrStartX + i * (cellSize + cellGap);
    const inHeap = i < heapSize;
    const isSorted = i >= sortedFrom;
    let fill = '#131b26', stroke = '#2a3a4d', textColor = '#e6edf3';
    if (isSorted) { fill = '#0f1c17'; stroke = '#2f6b4f'; textColor = '#8fd9b6'; }
    else if (i === current) { fill = accent; stroke = accent; textColor = '#0a0e13'; }
    else if (i === compareWith) { fill = '#fb923c'; stroke = '#fb923c'; textColor = '#0a0e13'; }
    else if (!inHeap) { fill = '#0d1319'; stroke = '#1f2b3a'; textColor = '#4a5568'; }

    const rect = svgEl('rect', { x, y: arrayY, width: cellSize, height: cellSize, rx: 5, fill, stroke, 'stroke-width': 1.5 });
    const text = svgEl('text', { x: x + cellSize / 2, y: arrayY + cellSize / 2 + 5, 'text-anchor': 'middle', fill: textColor, 'font-size': 12, 'font-weight': 600, 'font-family': "'JetBrains Mono', monospace" });
    text.textContent = val;
    svg.appendChild(rect);
    svg.appendChild(text);
    const idx = svgEl('text', { x: x + cellSize / 2, y: arrayY + cellSize + 16, 'text-anchor': 'middle', fill: '#5c6b7f', 'font-size': 9.5 });
    idx.textContent = i;
    svg.appendChild(idx);
  });

  const rightEdge = Math.max(arrStartX + array.length * (cellSize + cellGap), 40 + treeWidth) + 40;
  svg.setAttribute('viewBox', `0 0 ${rightEdge} ${arrayY + cellSize + 40}`);
}

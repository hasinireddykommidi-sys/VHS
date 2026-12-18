const SVG_NS = 'http://www.w3.org/2000/svg';

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
}

function renderLinkedList(svg, step) {
  svg.innerHTML = '';
  if (!step) {
    const t = svgEl('text', { x: 450, y: 130, fill: '#7c8a9c', 'text-anchor': 'middle', 'font-size': 14 });
    t.textContent = 'No list yet — insert a node to begin.';
    svg.appendChild(t);
    return;
  }

  const boxW = 90, boxH = 56, gapX = 60, startX = 40, y = 90;
  const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent-linkedlist').trim();

  const nodes = step.nodes || [];

  nodes.forEach((node, i) => {
    const x = startX + i * (boxW + gapX);
    const isHighlighted = step.highlight === node.id;

    const g = svgEl('g', { class: 'node-box' });
    const rect = svgEl('rect', {
      x, y, width: boxW, height: boxH, rx: 8,
      fill: isHighlighted ? accent : '#131b26',
      stroke: isHighlighted ? accent : '#2a3a4d',
    });
    const label = svgEl('text', {
      x: x + boxW / 2, y: y + boxH / 2 + 5, 'text-anchor': 'middle',
      fill: isHighlighted ? '#0a0e13' : '#e6edf3', 'font-size': 16, 'font-weight': 600,
    });
    label.textContent = node.value;

    const idxLabel = svgEl('text', {
      x: x + boxW / 2, y: y - 10, 'text-anchor': 'middle',
      fill: '#7c8a9c', 'font-size': 11,
    });
    idxLabel.textContent = i === 0 ? 'head' : `node ${i}`;

    g.appendChild(rect);
    g.appendChild(label);
    svg.appendChild(idxLabel);
    svg.appendChild(g);

    // arrow to next
    if (i < nodes.length - 1) {
      const arrowY = y + boxH / 2;
      const line = svgEl('line', {
        x1: x + boxW, y1: arrowY, x2: x + boxW + gapX - 6, y2: arrowY,
        stroke: '#4a5b70', 'stroke-width': 2, 'marker-end': 'url(#arrowhead-ll)',
      });
      svg.appendChild(line);
    }
  });

  // "None" terminator
  if (nodes.length > 0) {
    const lastX = startX + nodes.length * (boxW + gapX) - gapX + boxW;
    const noneLabel = svgEl('text', {
      x: lastX + 30, y: y + boxH / 2 + 5, fill: '#7c8a9c', 'font-size': 13,
    });
    noneLabel.textContent = 'None';
    const line = svgEl('line', {
      x1: lastX, y1: y + boxH / 2, x2: lastX + 24, y2: y + boxH / 2,
      stroke: '#4a5b70', 'stroke-width': 2, 'marker-end': 'url(#arrowhead-ll)',
    });
    svg.appendChild(line);
    svg.appendChild(noneLabel);
  }

  // new (pending) node, shown floating above if not yet linked in
  if (step.newNode) {
    const nx = 40;
    const ny = 190;
    const g = svgEl('g');
    const rect = svgEl('rect', {
      x: nx, y: ny, width: boxW, height: boxH, rx: 8,
      fill: '#131b26', stroke: accent, 'stroke-dasharray': '4 3',
    });
    const label = svgEl('text', {
      x: nx + boxW / 2, y: ny + boxH / 2 + 5, 'text-anchor': 'middle',
      fill: accent, 'font-size': 16, 'font-weight': 600,
    });
    label.textContent = step.newNode.value;
    const tag = svgEl('text', { x: nx + boxW / 2, y: ny - 10, 'text-anchor': 'middle', fill: '#7c8a9c', 'font-size': 11 });
    tag.textContent = 'new node';
    g.appendChild(rect);
    g.appendChild(label);
    svg.appendChild(tag);
    svg.appendChild(g);
  }

  // arrowhead marker def
  const defs = svgEl('defs');
  const marker = svgEl('marker', {
    id: 'arrowhead-ll', markerWidth: 8, markerHeight: 8, refX: 6, refY: 3, orient: 'auto',
  });
  const path = svgEl('path', { d: 'M0,0 L6,3 L0,6 Z', fill: '#4a5b70' });
  marker.appendChild(path);
  defs.appendChild(marker);
  svg.appendChild(defs);
}

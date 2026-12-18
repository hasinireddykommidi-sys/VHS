function renderGraph(svg, graph, step, opts = {}) {
  svg.innerHTML = '';
  const accentVarName = opts.accentVar || '--accent-dfs';
  const accent = getComputedStyle(document.documentElement).getPropertyValue(accentVarName).trim();

  if (!graph || graph.nodes.length === 0) {
    const t = svgEl('text', { x: 220, y: 190, fill: '#7c8a9c', 'text-anchor': 'middle', 'font-size': 14 });
    t.textContent = 'Enter an edge list (e.g. A-B,B-C) and pick a start node.';
    svg.appendChild(t);
    return;
  }

  const cx = 220, cy = 190, r = 140;
  const n = graph.nodes.length;
  const positions = {};
  graph.nodes.forEach((label, i) => {
    const angle = -Math.PI / 2 + (2 * Math.PI * i) / n;
    positions[label] = { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
  });

  const visited = step ? (step.visited || []) : [];
  const current = step ? step.current : null;
  const frontier = step ? (step.stack || step.queue || []) : [];

  const defs = svgEl('defs');
  const marker = svgEl('marker', { id: 'arrowhead-graph', markerWidth: 8, markerHeight: 8, refX: 7, refY: 3, orient: 'auto' });
  marker.appendChild(svgEl('path', { d: 'M0,0 L6,3 L0,6 Z', fill: '#3a4b60' }));
  defs.appendChild(marker);
  svg.appendChild(defs);

  const drawn = new Set();
  graph.edges.forEach(({ from, to, weight }) => {
    const key = graph.directed ? `${from}>${to}` : [from, to].sort().join('-');
    if (drawn.has(key)) return;
    drawn.add(key);
    const a = positions[from], b = positions[to];
    if (!a || !b) return;
    const nodeR = 22;
    const dx = b.x - a.x, dy = b.y - a.y;
    const dist = Math.sqrt(dx * dx + dy * dy) || 1;
    const ux = dx / dist, uy = dy / dist;
    const isRelaxed = step && step.relaxEdge && ((step.relaxEdge.from === from && step.relaxEdge.to === to) || (!graph.directed && step.relaxEdge.from === to && step.relaxEdge.to === from));
    const line = svgEl('line', {
      x1: a.x + ux * nodeR, y1: a.y + uy * nodeR,
      x2: b.x - ux * nodeR, y2: b.y - uy * nodeR,
      stroke: isRelaxed ? accent : '#2a3a4d', 'stroke-width': isRelaxed ? 2.5 : 1.5,
      ...(graph.directed ? { 'marker-end': 'url(#arrowhead-graph)' } : {}),
    });
    svg.appendChild(line);

    if (weight !== undefined) {
      const midX = (a.x + b.x) / 2, midY = (a.y + b.y) / 2;
      const bg = svgEl('circle', { cx: midX, cy: midY, r: 10, fill: '#0a0e13' });
      const label = svgEl('text', { x: midX, y: midY + 4, 'text-anchor': 'middle', fill: '#7c8a9c', 'font-size': 10.5, 'font-family': "'JetBrains Mono', monospace" });
      label.textContent = weight;
      svg.appendChild(bg);
      svg.appendChild(label);
    }
  });

  graph.nodes.forEach(label => {
    const { x, y } = positions[label];
    const isVisited = visited.includes(label);
    const isCurrent = label === current;
    const isFrontier = frontier.includes(label);
    let fill = '#131b26', stroke = '#2a3a4d', textColor = '#e6edf3';

    if (isCurrent) { fill = accent; stroke = accent; textColor = '#0a0e13'; }
    else if (isVisited) { fill = '#0f1c17'; stroke = '#2f6b4f'; textColor = '#8fd9b6'; }
    else if (isFrontier) { fill = '#131b26'; stroke = '#fb923c'; textColor = '#e6edf3'; }

    const circle = svgEl('circle', { cx: x, cy: y, r: 22, fill, stroke, 'stroke-width': isCurrent ? 3 : (isFrontier ? 2 : 1.5), 'stroke-dasharray': isFrontier && !isCurrent ? '4 3' : 'none' });
    const text = svgEl('text', { x, y: y + 5, 'text-anchor': 'middle', fill: textColor, 'font-size': 14, 'font-weight': 700 });
    text.textContent = label;
    svg.appendChild(circle);
    svg.appendChild(text);

    if (step && step.distances && step.distances[label] !== undefined) {
      const d = step.distances[label];
      const distLabel = svgEl('text', { x, y: y - 30, 'text-anchor': 'middle', fill: isVisited ? '#8fd9b6' : '#7c8a9c', 'font-size': 11, 'font-weight': 700, 'font-family': "'JetBrains Mono', monospace" });
      distLabel.textContent = d === Infinity ? '\u221e' : d;
      svg.appendChild(distLabel);
    }
  });

  svg.setAttribute('viewBox', `0 0 440 380`);
}

// Renders the adjacency matrix as an HTML table into a container element.
function renderAdjacencyMatrix(containerEl, graph) {
  containerEl.innerHTML = '';
  if (!graph || graph.nodes.length === 0) {
    containerEl.innerHTML = '<div class="detail-empty">No graph yet.</div>';
    return;
  }
  const table = document.createElement('table');
  table.className = 'adj-matrix-table';

  const headRow = document.createElement('tr');
  headRow.appendChild(document.createElement('th'));
  graph.nodes.forEach(n => {
    const th = document.createElement('th');
    th.textContent = n;
    headRow.appendChild(th);
  });
  table.appendChild(headRow);

  graph.nodes.forEach(rowNode => {
    const tr = document.createElement('tr');
    const th = document.createElement('th');
    th.textContent = rowNode;
    tr.appendChild(th);
    graph.nodes.forEach(colNode => {
      const td = document.createElement('td');
      td.textContent = (graph.adjacency[rowNode] || []).includes(colNode) ? '1' : '0';
      tr.appendChild(td);
    });
    table.appendChild(tr);
  });

  containerEl.appendChild(table);
}

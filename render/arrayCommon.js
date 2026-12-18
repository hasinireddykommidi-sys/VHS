// Shared helpers for array-based visualizers (Binary Search, Bubble Sort).
// Draws a single horizontal row of cells with index labels underneath.

function drawArrayRow(svg, values, opts = {}) {
  const {
    startX = 40, y = 90, cellSize = 46, cellGap = 6,
    cellColorFn = () => ({ fill: '#131b26', stroke: '#2a3a4d', textColor: '#e6edf3' }),
    showIndices = true,
  } = opts;

  values.forEach((val, i) => {
    const x = startX + i * (cellSize + cellGap);
    const { fill, stroke, textColor, strokeWidth = 1.5 } = cellColorFn(i, val);

    const rect = svgEl('rect', {
      x, y: y - cellSize / 2, width: cellSize, height: cellSize, rx: 8,
      fill, stroke, 'stroke-width': strokeWidth,
    });
    const text = svgEl('text', {
      x: x + cellSize / 2, y: y + 6, 'text-anchor': 'middle',
      fill: textColor, 'font-size': 17, 'font-family': "'JetBrains Mono', monospace", 'font-weight': 700,
    });
    text.textContent = val;
    svg.appendChild(rect);
    svg.appendChild(text);

    if (showIndices) {
      const idx = svgEl('text', {
        x: x + cellSize / 2, y: y + cellSize / 2 + 20, 'text-anchor': 'middle',
        fill: '#5c6b7f', 'font-size': 11, 'font-family': "'JetBrains Mono', monospace",
      });
      idx.textContent = i;
      svg.appendChild(idx);
    }
  });

  return startX + values.length * (cellSize + cellGap) - cellGap; // rightmost edge x
}

function drawPointerArrow(svg, cellX, cellSize, y, label, color, tier = 0) {
  const arrowTopY = y + cellSize / 2 + 34 + tier * 30;
  const arrowBottomY = arrowTopY + 22;
  const line = svgEl('line', {
    x1: cellX, y1: arrowBottomY, x2: cellX, y2: arrowTopY,
    stroke: color, 'stroke-width': 2, 'marker-end': 'url(#arrowhead-pointer-shared)',
  });
  svg.appendChild(line);
  const text = svgEl('text', {
    x: cellX, y: arrowBottomY + 16, 'text-anchor': 'middle',
    fill: color, 'font-size': 11.5, 'font-family': "'JetBrains Mono', monospace", 'font-weight': 700,
  });
  text.textContent = label;
  svg.appendChild(text);
}

// Given a list of {x, label, color} pointers, assigns each a vertical tier
// so that any pointers whose labels would horizontally overlap get stacked
// on separate rows instead of colliding. Returns the same objects with a
// `tier` field added, plus the max tier used (for sizing the canvas).
function assignPointerTiers(pointers, minSpacing = 72) {
  const placed = []; // { x, tier }
  let maxTier = 0;
  pointers.forEach(p => {
    let tier = 0;
    // find the lowest tier where this x doesn't collide with anything already there
    // eslint-disable-next-line no-constant-condition
    while (placed.some(q => q.tier === tier && Math.abs(q.x - p.x) < minSpacing)) {
      tier++;
    }
    placed.push({ x: p.x, tier });
    p.tier = tier;
    if (tier > maxTier) maxTier = tier;
  });
  return maxTier;
}

function ensurePointerMarker(svg) {
  if (svg.querySelector('#arrowhead-pointer-shared')) return;
  const defs = svg.querySelector('defs') || svgEl('defs');
  const marker = svgEl('marker', { id: 'arrowhead-pointer-shared', markerWidth: 8, markerHeight: 8, refX: 4, refY: 7, orient: 'auto' });
  marker.appendChild(svgEl('path', { d: 'M0,7 L4,0 L8,7 Z', fill: '#34d399' }));
  defs.appendChild(marker);
  if (!svg.contains(defs)) svg.appendChild(defs);
}

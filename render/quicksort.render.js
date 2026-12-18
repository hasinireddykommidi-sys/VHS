function renderQuickSort(svg, step) {
  svg.innerHTML = '';
  ensurePointerMarker(svg);

  if (!step) {
    const t = svgEl('text', { x: 450, y: 130, fill: '#7c8a9c', 'text-anchor': 'middle', 'font-size': 14 });
    t.textContent = 'Enter an array and press Sort.';
    svg.appendChild(t);
    return;
  }

  const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent-quicksort').trim();
  const { array, low, high, pivotIndex, i, j, settled } = step;
  const cellSize = 44;
  const settledSet = new Set(settled || []);

  const rightEdge = drawArrayRow(svg, array, {
    startX: 30, y: 100, cellSize, cellGap: 5,
    cellColorFn: (idx) => {
      if (idx === pivotIndex) return { fill: '#fbbf24', stroke: '#fbbf24', textColor: '#0a0e13', strokeWidth: 2.5 };
      if (settledSet.has(idx)) return { fill: '#0f1c17', stroke: '#2f6b4f', textColor: '#8fd9b6' };
      if (idx === j) return { fill: accent, stroke: accent, textColor: '#0a0e13', strokeWidth: 2 };
      if (idx === i) return { fill: '#131b26', stroke: '#60a5fa', textColor: '#e6edf3', strokeWidth: 2.5 };
      if (low !== null && idx >= low && idx <= high) return { fill: '#131b26', stroke: '#3a4b60', textColor: '#e6edf3' };
      return { fill: '#0d1319', stroke: '#1f2b3a', textColor: '#4a5568' };
    },
  });

  const cellX = (idx) => 30 + idx * (cellSize + 5) + cellSize / 2;
  const labels = [];
  if (i !== null && i >= 0) labels.push({ x: cellX(i), label: `i = ${i}`, color: '#60a5fa' });
  if (j !== null && j >= 0) labels.push({ x: cellX(j), label: `j = ${j}`, color: accent });
  if (pivotIndex !== null && pivotIndex !== i && pivotIndex !== j) {
    labels.push({ x: cellX(pivotIndex), label: 'pivot', color: '#fbbf24' });
  }
  const maxTier = assignPointerTiers(labels, 74);
  labels.forEach(l => drawPointerArrow(svg, l.x, cellSize, 100, l.label, l.color, l.tier));

  // active [low, high] range bracket above the array
  if (low !== null && high !== null) {
    const x1 = cellX(low) - cellSize / 2, x2 = cellX(high) + cellSize / 2;
    const bracketY = 100 - cellSize / 2 - 16;
    const bracket = svgEl('path', {
      d: `M ${x1} ${bracketY + 6} L ${x1} ${bracketY} L ${x2} ${bracketY} L ${x2} ${bracketY + 6}`,
      fill: 'none', stroke: '#5c6b7f', 'stroke-width': 1.5,
    });
    svg.appendChild(bracket);
    const rangeLabel = svgEl('text', { x: (x1 + x2) / 2, y: bracketY - 6, 'text-anchor': 'middle', fill: '#5c6b7f', 'font-size': 10.5, 'font-family': "'JetBrains Mono', monospace" });
    rangeLabel.textContent = `[${low}..${high}]`;
    svg.appendChild(rangeLabel);
  }

  svg.setAttribute('viewBox', `0 0 ${Math.max(rightEdge + 40, 400)} ${230 + maxTier * 30}`);
}

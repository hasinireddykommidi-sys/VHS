function renderSelectionSort(svg, step) {
  svg.innerHTML = '';
  ensurePointerMarker(svg);

  if (!step) {
    const t = svgEl('text', { x: 450, y: 130, fill: '#7c8a9c', 'text-anchor': 'middle', 'font-size': 14 });
    t.textContent = 'Enter an array and press Sort.';
    svg.appendChild(t);
    return;
  }

  const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent-selectionsort').trim();
  const { array, sortedUpTo, currentPos, minIndex, compareIndex } = step;
  const cellSize = 44;

  const rightEdge = drawArrayRow(svg, array, {
    startX: 30, y: 90, cellSize, cellGap: 5,
    cellColorFn: (i) => {
      if (i === minIndex) return { fill: '#34d399', stroke: '#34d399', textColor: '#0a0e13', strokeWidth: 2.5 };
      if (i === compareIndex) return { fill: accent, stroke: accent, textColor: '#0a0e13', strokeWidth: 2.5 };
      if (i === currentPos) return { fill: '#131b26', stroke: '#fb923c', textColor: '#e6edf3', strokeWidth: 2.5 };
      if (i < sortedUpTo) return { fill: '#0f1c17', stroke: '#2f6b4f', textColor: '#8fd9b6' };
      return { fill: '#131b26', stroke: '#2a3a4d', textColor: '#e6edf3' };
    },
  });

  const labels = [];
  const cellX = (i) => 30 + i * (cellSize + 5) + cellSize / 2;
  if (currentPos >= 0) labels.push({ x: cellX(currentPos), label: 'pos', color: '#fb923c' });
  if (minIndex >= 0) labels.push({ x: cellX(minIndex), label: 'min', color: '#34d399' });
  if (compareIndex >= 0) labels.push({ x: cellX(compareIndex), label: 'comparing', color: accent });
  const maxTier = assignPointerTiers(labels, 78);
  labels.forEach(l => drawPointerArrow(svg, l.x, cellSize, 90, l.label, l.color, l.tier));

  if (sortedUpTo > 0 && sortedUpTo < array.length) {
    const dividerX = 30 + sortedUpTo * (cellSize + 5) - 2.5;
    const line = svgEl('line', { x1: dividerX, y1: 90 - cellSize / 2 - 8, x2: dividerX, y2: 90 + cellSize / 2 + 8, stroke: '#2f6b4f', 'stroke-width': 1.5, 'stroke-dasharray': '4 3' });
    svg.appendChild(line);
    const label = svgEl('text', { x: dividerX, y: 90 - cellSize / 2 - 14, 'text-anchor': 'middle', fill: '#2f6b4f', 'font-size': 9.5 });
    label.textContent = 'sorted \u2192';
    svg.appendChild(label);
  }

  svg.setAttribute('viewBox', `0 0 ${Math.max(rightEdge + 40, 400)} ${200 + maxTier * 30}`);
}

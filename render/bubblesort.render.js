function renderBubbleSort(svg, step) {
  svg.innerHTML = '';
  ensurePointerMarker(svg);

  if (!step) {
    const t = svgEl('text', { x: 450, y: 130, fill: '#7c8a9c', 'text-anchor': 'middle', 'font-size': 14 });
    t.textContent = 'Enter an array and press Sort.';
    svg.appendChild(t);
    return;
  }

  const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent-bubblesort').trim();
  const { array, compareIndices, swapped, sortedFrom } = step;
  const cellSize = 44;

  const rightEdge = drawArrayRow(svg, array, {
    startX: 30, y: 90, cellSize, cellGap: 5,
    cellColorFn: (i) => {
      const isComparing = compareIndices.includes(i);
      const isSorted = i >= sortedFrom;
      if (isComparing) {
        if (swapped) return { fill: '#34d399', stroke: '#34d399', textColor: '#0a0e13', strokeWidth: 2.5 };
        return { fill: accent, stroke: accent, textColor: '#0a0e13', strokeWidth: 2.5 };
      }
      if (isSorted) return { fill: '#0f1c17', stroke: '#2f6b4f', textColor: '#8fd9b6' };
      return { fill: '#131b26', stroke: '#2a3a4d', textColor: '#e6edf3' };
    },
  });

  if (compareIndices.length === 2) {
    const cellX = (i) => 30 + i * (cellSize + 5) + cellSize / 2;
    const label = swapped ? 'swapped!' : 'comparing';
    const color = swapped ? '#34d399' : accent;
    const midX = (cellX(compareIndices[0]) + cellX(compareIndices[1])) / 2;
    const text = svgEl('text', {
      x: midX, y: 90 + cellSize / 2 + 34, 'text-anchor': 'middle',
      fill: color, 'font-size': 12.5, 'font-weight': 700, 'font-family': "'JetBrains Mono', monospace",
    });
    text.textContent = label;
    svg.appendChild(text);
  }

  svg.setAttribute('viewBox', `0 0 ${Math.max(rightEdge + 40, 400)} 180`);
}

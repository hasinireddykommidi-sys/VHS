function renderLinearSearch(svg, step) {
  svg.innerHTML = '';
  ensurePointerMarker(svg);

  if (!step) {
    const t = svgEl('text', { x: 450, y: 130, fill: '#7c8a9c', 'text-anchor': 'middle', 'font-size': 14 });
    t.textContent = 'Enter an array and a target, then press Search.';
    svg.appendChild(t);
    return;
  }

  const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent-linearsearch').trim();
  const { array, current, found } = step;
  const cellSize = 44;

  const rightEdge = drawArrayRow(svg, array, {
    startX: 30, y: 90, cellSize, cellGap: 5,
    cellColorFn: (i) => {
      if (i === current) {
        if (found === true) return { fill: '#34d399', stroke: '#34d399', textColor: '#0a0e13', strokeWidth: 2.5 };
        if (found === false) return { fill: '#ef4444', stroke: '#ef4444', textColor: '#0a0e13', strokeWidth: 2.5 };
        return { fill: accent, stroke: accent, textColor: '#0a0e13', strokeWidth: 2.5 };
      }
      if (current >= 0 && i < current) return { fill: '#0d1319', stroke: '#1f2b3a', textColor: '#4a5568' }; // already checked
      return { fill: '#131b26', stroke: '#2a3a4d', textColor: '#e6edf3' };
    },
  });

  if (current >= 0) {
    const cellX = 30 + current * (cellSize + 5) + cellSize / 2;
    drawPointerArrow(svg, cellX, cellSize, 90, `i = ${current}`, accent);
  }

  svg.setAttribute('viewBox', `0 0 ${Math.max(rightEdge + 40, 400)} 200`);
}

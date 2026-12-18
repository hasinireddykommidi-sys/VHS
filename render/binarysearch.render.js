function renderBinarySearch(svg, step) {
  svg.innerHTML = '';
  ensurePointerMarker(svg);

  if (!step) {
    const t = svgEl('text', { x: 450, y: 130, fill: '#7c8a9c', 'text-anchor': 'middle', 'font-size': 14 });
    t.textContent = 'Enter a sorted array and a target, then press Search.';
    svg.appendChild(t);
    return;
  }

  const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent-binarysearch').trim();
  const { array, low, high, mid, found } = step;
  const cellSize = 44;

  const rightEdge = drawArrayRow(svg, array, {
    startX: 30, y: 90, cellSize, cellGap: 5,
    cellColorFn: (i) => {
      const inRange = i >= low && i <= high;
      if (i === mid) {
        if (found === true) return { fill: '#34d399', stroke: '#34d399', textColor: '#0a0e13', strokeWidth: 2.5 };
        if (found === false) return { fill: '#ef4444', stroke: '#ef4444', textColor: '#0a0e13', strokeWidth: 2.5 };
        return { fill: accent, stroke: accent, textColor: '#0a0e13', strokeWidth: 2.5 };
      }
      if (inRange) return { fill: '#131b26', stroke: '#3a4b60', textColor: '#e6edf3' };
      return { fill: '#0d1319', stroke: '#1f2b3a', textColor: '#4a5568' }; // eliminated range, dimmed
    },
  });

  // low / mid / high pointer arrows — stacked into separate rows if they'd collide
  const cellX = (i) => 30 + i * (cellSize + 5) + cellSize / 2;
  let maxTier = 0;
  if (low <= high) {
    const pointers = [
      { x: cellX(low), label: `low = ${low}`, color: '#60a5fa' },
    ];
    if (mid !== null) pointers.push({ x: cellX(mid), label: `mid = ${mid}`, color: accent });
    pointers.push({ x: cellX(high), label: `high = ${high}`, color: '#fb923c' });

    maxTier = assignPointerTiers(pointers, 78);
    pointers.forEach(p => drawPointerArrow(svg, p.x, cellSize, 90, p.label, p.color, p.tier));
  }

  svg.setAttribute('viewBox', `0 0 ${Math.max(rightEdge + 40, 400)} ${200 + maxTier * 30}`);
}

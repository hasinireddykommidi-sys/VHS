function renderRecursion(svg, step) {
  svg.innerHTML = '';
  if (!step) {
    const t = svgEl('text', { x: 450, y: 130, fill: '#7c8a9c', 'text-anchor': 'middle', 'font-size': 14 });
    t.textContent = 'Enter a number and press Run to trace the call stack.';
    svg.appendChild(t);
    return;
  }

  const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent-recursion').trim();
  const { callStack, phase, activeId, returning } = step;

  const boxW = 150, boxH = 64, gapX = 70, startX = 40, y = 60;

  const defs = svgEl('defs');
  const marker = svgEl('marker', { id: 'arrowhead-recursion', markerWidth: 8, markerHeight: 8, refX: 6, refY: 3, orient: 'auto' });
  marker.appendChild(svgEl('path', { d: 'M0,0 L6,3 L0,6 Z', fill: '#4a5b70' }));
  defs.appendChild(marker);
  const returnMarker = svgEl('marker', { id: 'arrowhead-return', markerWidth: 8, markerHeight: 8, refX: 6, refY: 3, orient: 'auto' });
  returnMarker.appendChild(svgEl('path', { d: 'M0,0 L6,3 L0,6 Z', fill: '#34d399' }));
  defs.appendChild(returnMarker);
  svg.appendChild(defs);

  if (callStack.length === 0) {
    const t = svgEl('text', { x: 350, y: 100, fill: '#34d399', 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700 });
    t.textContent = phase === 'done' ? step.description : 'Call stack is empty.';
    svg.appendChild(t);
    svg.setAttribute('viewBox', `0 0 700 200`);
    return;
  }

  callStack.forEach((frame, i) => {
    const x = startX + i * (boxW + gapX);
    const isActive = frame.id === activeId;
    const isReturning = isActive && phase === 'return';

    let boxFill = '#131b26', borderColor = '#2a3a4d';
    if (isReturning) { boxFill = '#0f1c17'; borderColor = '#34d399'; }
    else if (isActive) { boxFill = accent; borderColor = accent; }

    const rect = svgEl('rect', {
      x, y, width: boxW, height: boxH, rx: 8,
      fill: boxFill, stroke: borderColor, 'stroke-width': isActive ? 2.5 : 1.5,
    });
    const title = svgEl('text', {
      x: x + boxW / 2, y: y + 24, 'text-anchor': 'middle',
      fill: isActive && !isReturning ? '#0a0e13' : '#e6edf3',
      'font-size': 14, 'font-weight': 700, 'font-family': "'JetBrains Mono', monospace",
    });
    title.textContent = `factorial(${frame.n})`;
    svg.appendChild(rect);
    svg.appendChild(title);

    const sub = svgEl('text', {
      x: x + boxW / 2, y: y + 46, 'text-anchor': 'middle',
      fill: isActive && !isReturning ? '#0a0e13' : '#8b949e',
      'font-size': 12, 'font-family': "'JetBrains Mono', monospace",
    });
    sub.textContent = frame.returnValue !== null ? `returns ${frame.returnValue}` : 'n = ' + frame.n;
    svg.appendChild(sub);

    // call arrow to the next frame
    if (i < callStack.length - 1) {
      const line = svgEl('line', {
        x1: x + boxW, y1: y + boxH / 2 - 10, x2: x + boxW + gapX - 6, y2: y + boxH / 2 - 10,
        stroke: '#4a5b70', 'stroke-width': 2, 'marker-end': 'url(#arrowhead-recursion)',
      });
      svg.appendChild(line);
      const callLabel = svgEl('text', { x: x + boxW + gapX / 2, y: y + boxH / 2 - 18, 'text-anchor': 'middle', fill: '#7c8a9c', 'font-size': 10 });
      callLabel.textContent = 'calls';
      svg.appendChild(callLabel);
    }
  });

  // return arrow: drawn from the active (returning) frame back to its caller
  if (phase === 'return' && callStack.length > 1) {
    const activeIdx = callStack.findIndex(f => f.id === activeId);
    if (activeIdx > 0) {
      const fromX = startX + activeIdx * (boxW + gapX);
      const toX = startX + (activeIdx - 1) * (boxW + gapX) + boxW;
      const arrowY = y + boxH / 2 + 16;
      const line = svgEl('line', {
        x1: fromX, y1: arrowY, x2: toX, y2: arrowY,
        stroke: '#34d399', 'stroke-width': 2.5, 'marker-end': 'url(#arrowhead-return)',
      });
      svg.appendChild(line);
      const label = svgEl('text', { x: (fromX + toX) / 2, y: arrowY + 16, 'text-anchor': 'middle', fill: '#34d399', 'font-size': 11, 'font-weight': 700 });
      label.textContent = `Returns ${returning}`;
      svg.appendChild(label);
    }
  }

  const rightEdge = startX + callStack.length * (boxW + gapX) - gapX + boxW + 40;
  svg.setAttribute('viewBox', `0 0 ${Math.max(rightEdge, 400)} 160`);
}

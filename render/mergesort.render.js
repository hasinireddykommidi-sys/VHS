function renderMergeSort(svg, allSteps, currentIndex) {
  svg.innerHTML = '';
  if (!allSteps || allSteps.length === 0) {
    const t = svgEl('text', { x: 600, y: 200, fill: '#7c8a9c', 'text-anchor': 'middle', 'font-size': 14 });
    t.textContent = 'Enter an array and press Sort to begin.';
    svg.appendChild(t);
    return;
  }

  const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent-merge').trim();
  const { nodes, edges } = buildTreeModel(allSteps, currentIndex);
  const currentStep = allSteps[currentIndex];
  const nodeById = new Map(nodes.map(n => [n.id, n]));

  const leafSpacing = 84;
  const depthSpacing = 128; // extra room reserved for index labels + pointer annotation
  const startX = 80;
  const startY = 36;
  const cellSize = 30;
  const cellGap = 3;

  function posFor(node) {
    return { x: startX + node.x * leafSpacing, y: startY + node.y * depthSpacing };
  }
  function widthFor(arr) {
    return arr.length * (cellSize + cellGap) - cellGap;
  }
  function hasChildren(nodeId) {
    return edges.some(e => e.from === nodeId);
  }

  // is there an active leaf-vs-leaf (no-grandchildren) comparison right now?
  let activeCompare = null;
  if (currentStep.phase === 'compare') {
    const lc = nodeById.get(currentStep.leftChildId);
    const rc = nodeById.get(currentStep.rightChildId);
    if (lc && rc && !hasChildren(lc.id) && !hasChildren(rc.id)) {
      activeCompare = { leftId: lc.id, rightId: rc.id, i: currentStep.i, j: currentStep.j };
    }
  }

  const defs = svgEl('defs');
  const marker = svgEl('marker', { id: 'arrowhead-ms', markerWidth: 8, markerHeight: 8, refX: 6, refY: 3, orient: 'auto' });
  marker.appendChild(svgEl('path', { d: 'M0,0 L6,3 L0,6 Z', fill: '#3a4b60' }));
  defs.appendChild(marker);
  const pointerMarker = svgEl('marker', { id: 'arrowhead-pointer', markerWidth: 8, markerHeight: 8, refX: 4, refY: 7, orient: 'auto' });
  pointerMarker.appendChild(svgEl('path', { d: 'M0,7 L4,0 L8,7 Z', fill: '#34d399' }));
  defs.appendChild(pointerMarker);
  svg.appendChild(defs);

  // edges
  edges.forEach(({ from, to }) => {
    const a = nodeById.get(from), b = nodeById.get(to);
    if (!a || !b) return;
    const pa = posFor(a), pb = posFor(b);
    const line = svgEl('line', {
      x1: pa.x, y1: pa.y + 15, x2: pb.x, y2: pb.y - 18,
      stroke: '#2a3a4d', 'stroke-width': 1.5, 'marker-end': 'url(#arrowhead-ms)',
    });
    svg.appendChild(line);
  });

  nodes.forEach(node => {
    const { x, y } = posFor(node);
    const isCurrent = node.id === currentStep.nodeId;
    const isActiveLeftChild = activeCompare && node.id === activeCompare.leftId;
    const isActiveRightChild = activeCompare && node.id === activeCompare.rightId;

    let arr;
    let boxFill = '#131b26';
    let borderColor = '#2a3a4d';
    let borderWidth = 1.5;
    let textColor = '#e6edf3';

    if (node.phase === 'merge') {
      arr = node.output;
      if (isCurrent) { boxFill = accent; borderColor = accent; borderWidth = 2; textColor = '#0a0e13'; }
      else { boxFill = '#0f1c17'; borderColor = '#2f6b4f'; }
    } else if (node.phase === 'compare') {
      arr = node.output;
      if (isCurrent) { borderColor = accent; borderWidth = 2.5; }
    } else if (node.phase === 'split') {
      arr = node.array;
      if (isCurrent) { borderColor = accent; borderWidth = 2.5; }
      else { borderColor = '#3a4b60'; }
    } else { // base
      arr = node.array;
      boxFill = '#0f1c17'; borderColor = '#2f6b4f';
    }

    const showIndices = node.phase === 'base' || isActiveLeftChild || isActiveRightChild;
    const pointerIdx = isActiveLeftChild ? activeCompare.i : (isActiveRightChild ? activeCompare.j : -1);
    const consumedUpTo = pointerIdx >= 0 ? pointerIdx : -1;

    if (arr.length === 0) arr = ['\u00b7'];
    const boxW = widthFor(arr);
    const boxH = cellSize;

    const g = svgEl('g');

    if (isCurrent) {
      const halo = svgEl('rect', {
        x: x - boxW / 2 - 4, y: y - boxH / 2 - 4, width: boxW + 8, height: boxH + 8, rx: 8,
        fill: 'none', stroke: accent, 'stroke-width': 1, 'stroke-dasharray': '3 2', opacity: 0.5,
      });
      g.appendChild(halo);
    }

    arr.forEach((val, i) => {
      const cx = x - boxW / 2 + i * (cellSize + cellGap);
      const isPointerCell = i === pointerIdx;
      const isConsumed = consumedUpTo >= 0 && i < consumedUpTo;

      const rect = svgEl('rect', {
        x: cx, y: y - boxH / 2, width: cellSize, height: boxH, rx: 5,
        fill: isPointerCell ? '#34d399' : boxFill,
        stroke: isPointerCell ? '#34d399' : borderColor,
        'stroke-width': isPointerCell ? 2 : borderWidth,
        opacity: isConsumed ? 0.3 : 1,
      });
      const text = svgEl('text', {
        x: cx + cellSize / 2, y: y + 4, 'text-anchor': 'middle',
        fill: isPointerCell ? '#0a0e13' : textColor,
        'font-size': 12, 'font-family': "'JetBrains Mono', monospace", 'font-weight': 600,
        opacity: isConsumed ? 0.5 : 1,
      });
      text.textContent = val;
      g.appendChild(rect);
      g.appendChild(text);

      if (showIndices) {
        const idxText = svgEl('text', {
          x: cx + cellSize / 2, y: y + boxH / 2 + 16, 'text-anchor': 'middle',
          fill: '#5c6b7f', 'font-size': 9.5, 'font-family': "'JetBrains Mono', monospace",
        });
        idxText.textContent = i;
        g.appendChild(idxText);
      }
    });

    svg.appendChild(g);
  });

  // active pointer annotation: i=/j= arrows + question, drawn once below the active pair
  if (activeCompare) {
    const lc = nodeById.get(activeCompare.leftId);
    const rc = nodeById.get(activeCompare.rightId);
    const lPos = posFor(lc), rPos = posFor(rc);
    const lArr = lc.array, rArr = rc.array;
    const lBoxW = widthFor(lArr), rBoxW = widthFor(rArr);

    const lCellX = lPos.x - lBoxW / 2 + activeCompare.i * (cellSize + cellGap) + cellSize / 2;
    const rCellX = rPos.x - rBoxW / 2 + activeCompare.j * (cellSize + cellGap) + cellSize / 2;

    const arrowTopY = lPos.y + cellSize / 2 + 30; // below index labels
    const arrowBottomY = arrowTopY + 30;

    // "left" / "right" captions
    const leftCaption = svgEl('text', { x: lPos.x - lBoxW / 2 - 14, y: lPos.y + 4, 'text-anchor': 'end', fill: '#7c8a9c', 'font-size': 11 });
    leftCaption.textContent = 'left';
    svg.appendChild(leftCaption);
    const rightCaption = svgEl('text', { x: rPos.x + rBoxW / 2 + 14, y: rPos.y + 4, 'text-anchor': 'start', fill: '#7c8a9c', 'font-size': 11 });
    rightCaption.textContent = 'right';
    svg.appendChild(rightCaption);

    [{ cellX: lCellX, label: `i = ${activeCompare.i}` }, { cellX: rCellX, label: `j = ${activeCompare.j}` }].forEach(({ cellX, label }) => {
      const arrow = svgEl('line', {
        x1: cellX, y1: arrowBottomY, x2: cellX, y2: arrowTopY,
        stroke: '#34d399', 'stroke-width': 2, 'marker-end': 'url(#arrowhead-pointer)',
      });
      svg.appendChild(arrow);
      const label_ = svgEl('text', {
        x: cellX, y: arrowBottomY + 16, 'text-anchor': 'middle', fill: '#34d399',
        'font-size': 11, 'font-family': "'JetBrains Mono', monospace", 'font-weight': 700,
      });
      label_.textContent = label;
      svg.appendChild(label_);
    });

    const lVal = lArr[activeCompare.i], rVal = rArr[activeCompare.j];
    const questionY = arrowBottomY + 34;
    const questionX = (lCellX + rCellX) / 2;
    const question = svgEl('text', {
      x: questionX, y: questionY, 'text-anchor': 'middle', fill: '#e6edf3', 'font-size': 12.5, 'font-weight': 600,
    });
    question.textContent = `is ${lVal} < ${rVal} ?`;
    svg.appendChild(question);
  }

  const allX = nodes.map(n => posFor(n).x);
  const allY = nodes.map(n => posFor(n).y);
  let maxX = Math.max(...allX, 200) + 90;
  let maxY = Math.max(...allY, 200) + 40;
  if (activeCompare) maxY += 70; // room for the pointer annotation below the deepest row
  svg.setAttribute('viewBox', `0 0 ${maxX} ${maxY}`);
}

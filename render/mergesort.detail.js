function el(tag, className, text) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text !== undefined) e.textContent = text;
  return e;
}

function cellStrip(values, opts = {}) {
  const { activeIndex = -1, consumedUpTo = -1, tag = null } = opts;
  const strip = el('div', 'cell-strip');
  values.forEach((v, idx) => {
    const cell = el('div', 'cell', String(v));
    if (idx === activeIndex) {
      cell.classList.add('pointer-active');
      if (tag) {
        const t = el('span', 'cell-pointer-tag', tag);
        cell.appendChild(t);
      }
    }
    if (idx < consumedUpTo) cell.classList.add('consumed');
    strip.appendChild(cell);
  });
  return strip;
}

function renderMergeDetail(panelEl, step) {
  panelEl.innerHTML = '';

  if (!step) {
    panelEl.appendChild(el('div', 'detail-empty', 'Press Sort to see each comparison, with pointers, spelled out here.'));
    return;
  }

  const content = el('div', 'detail-content');

  if (step.phase === 'compare') {
    content.appendChild(el('div', 'detail-label', 'comparing'));
    const rows = el('div', 'detail-rows');

    const leftRow = el('div', 'detail-row');
    leftRow.appendChild(el('div', 'detail-row-label', 'left'));
    leftRow.appendChild(cellStrip(step.left, { activeIndex: step.i, tag: `i = ${step.i}` }));
    rows.appendChild(leftRow);

    const rightRow = el('div', 'detail-row');
    rightRow.appendChild(el('div', 'detail-row-label', 'right'));
    rightRow.appendChild(cellStrip(step.right, { activeIndex: step.j, tag: `j = ${step.j}` }));
    rows.appendChild(rightRow);

    content.appendChild(rows);

    const lv = step.left[step.i], rv = step.right[step.j];
    const goesLeft = lv < rv;
    const q = el('div', 'detail-question');
    q.innerHTML = `Is <strong>${lv}</strong> &lt; <strong>${rv}</strong>? &nbsp; <span class="${goesLeft ? 'yes' : 'no'}">${goesLeft ? `Yes \u2014 take ${lv} from left` : `No \u2014 take ${rv} from right`}</span>`;
    content.appendChild(q);

    if (step.output.length) {
      content.appendChild(el('div', 'detail-sub', `output so far: [${step.output.join(', ')}]`));
    }
  } else if (step.phase === 'merge') {
    content.appendChild(el('div', 'detail-label', 'merge complete'));
    const rows = el('div', 'detail-rows');
    const row = el('div', 'detail-row');
    row.appendChild(el('div', 'detail-row-label', 'result'));
    row.appendChild(cellStrip(step.output));
    rows.appendChild(row);
    content.appendChild(rows);
    content.appendChild(el('div', 'detail-sub', `left [${step.left.join(', ')}] + right [${step.right.join(', ')}] merged in sorted order`));
  } else if (step.phase === 'split') {
    content.appendChild(el('div', 'detail-label', 'splitting'));
    const rows = el('div', 'detail-rows');
    const row = el('div', 'detail-row');
    row.appendChild(el('div', 'detail-row-label', 'array'));
    row.appendChild(cellStrip(step.array, { activeIndex: -1 }));
    rows.appendChild(row);
    content.appendChild(rows);
    content.appendChild(el('div', 'detail-sub', `mid = ${step.mid} \u2014 splitting into [0, ${step.mid}) and [${step.mid}, ${step.array.length})`));
  } else if (step.phase === 'base') {
    content.appendChild(el('div', 'detail-label', 'base case'));
    const rows = el('div', 'detail-rows');
    const row = el('div', 'detail-row');
    row.appendChild(el('div', 'detail-row-label', 'array'));
    row.appendChild(cellStrip(step.array));
    rows.appendChild(row);
    content.appendChild(rows);
    content.appendChild(el('div', 'detail-sub', 'a single element is already sorted \u2014 return as is'));
  }

  panelEl.appendChild(content);
}

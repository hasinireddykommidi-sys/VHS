function renderKnapsack(containerEl, itemsEl, step, weights, values) {
  containerEl.innerHTML = '';
  itemsEl.innerHTML = '';

  weights.forEach((w, i) => {
    const chip = document.createElement('div');
    chip.className = 'knapsack-item-chip';
    if (step && step.itemIndex === i) chip.classList.add('active');
    chip.textContent = `item ${i + 1}: w=${w}, v=${values[i]}`;
    itemsEl.appendChild(chip);
  });

  if (!step) {
    containerEl.innerHTML = '<div class="detail-empty">Press Solve to build the table.</div>';
    return;
  }

  const { table, row, col, decision, compareRow, compareColSkip, compareColTake } = step;
  const capacity = table[0].length - 1;

  const wrap = document.createElement('div');
  wrap.style.overflowX = 'auto';
  const t = document.createElement('table');
  t.className = 'adj-matrix-table knapsack-table';

  const headRow = document.createElement('tr');
  const cornerTh = document.createElement('th');
  cornerTh.textContent = 'items \\ cap';
  headRow.appendChild(cornerTh);
  for (let w = 0; w <= capacity; w++) {
    const th = document.createElement('th');
    th.textContent = w;
    headRow.appendChild(th);
  }
  t.appendChild(headRow);

  table.forEach((rowData, i) => {
    const tr = document.createElement('tr');
    const th = document.createElement('th');
    th.textContent = i === 0 ? '\u2205' : `+item ${i}`;
    tr.appendChild(th);
    rowData.forEach((val, w) => {
      const td = document.createElement('td');
      td.textContent = val;
      const isCurrent = i === row && w === col;
      const isCompareSkip = i === compareRow && w === compareColSkip;
      const isCompareTake = i === compareRow && w === compareColTake;
      if (isCurrent) {
        td.classList.add(decision === 'take' ? 'cell-take' : decision === 'skip' || decision === 'skip-too-heavy' ? 'cell-skip' : 'cell-current');
      } else if (isCompareSkip || isCompareTake) {
        td.classList.add('cell-comparing');
      }
      tr.appendChild(td);
    });
    t.appendChild(tr);
  });

  wrap.appendChild(t);
  containerEl.appendChild(wrap);
}

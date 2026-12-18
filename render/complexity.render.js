function renderComplexityPanel(data) {
  const wrap = document.createElement('div');
  wrap.className = 'complexity-panel';

  const label = document.createElement('div');
  label.className = 'code-pane-label';
  label.style.borderTop = '1px solid var(--border)';
  label.textContent = 'complexity';
  wrap.appendChild(label);

  const body = document.createElement('div');
  body.className = 'complexity-body';

  if (data.type === 'searchSort') {
    const row = document.createElement('div');
    row.className = 'complexity-bigo-row';
    [['best', data.best, 'good'], ['average', data.average, 'mid'], ['worst', data.worst, 'bad']].forEach(([k, v, tone]) => {
      const cell = document.createElement('div');
      cell.className = 'complexity-cell';
      cell.innerHTML = `<span class="complexity-k">${k}</span><span class="complexity-badge tone-${tone}">${v}</span>`;
      row.appendChild(cell);
    });
    body.appendChild(row);
  } else if (data.type === 'single') {
    const row = document.createElement('div');
    row.className = 'complexity-bigo-row';
    const cell = document.createElement('div');
    cell.className = 'complexity-cell';
    cell.innerHTML = `<span class="complexity-k">time</span><span class="complexity-badge tone-mid">${data.time}</span>`;
    row.appendChild(cell);
    body.appendChild(row);
  } else if (data.type === 'ops') {
    const list = document.createElement('div');
    list.className = 'complexity-ops-list';
    data.ops.forEach(([label_, value]) => {
      const item = document.createElement('div');
      item.className = 'complexity-op-item';
      item.innerHTML = `<span class="complexity-k">${label_}</span><span class="complexity-badge tone-mid">${value}</span>`;
      list.appendChild(item);
    });
    body.appendChild(list);
  }

  const spaceRow = document.createElement('div');
  spaceRow.className = 'complexity-space-row';
  spaceRow.innerHTML = `<span class="complexity-k">space</span><span class="complexity-badge tone-mid">${data.space}</span>`;
  body.appendChild(spaceRow);

  if (data.note) {
    const note = document.createElement('div');
    note.className = 'complexity-note';
    note.textContent = data.note;
    body.appendChild(note);
  }

  wrap.appendChild(body);
  return wrap;
}

function attachComplexityPanels() {
  Object.entries(COMPLEXITY_DATA).forEach(([moduleId, data]) => {
    const section = document.getElementById(`module-${moduleId}`);
    if (!section) return;
    const codePane = section.querySelector('.code-pane');
    if (!codePane) return;
    codePane.appendChild(renderComplexityPanel(data));
  });
}

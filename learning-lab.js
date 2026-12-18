// ===================== INTERACTIVE LEARNING LAB =====================
// Adds two independent learning modes without changing the existing visualizers:
// 1) Predict the Next Step quiz, generated from real algorithm step engines.
// 2) Side-by-side sorting comparison using the same input and synchronized progress.

(function () {
  const ALGO_NAMES = {
    binary: 'Binary Search',
    linear: 'Linear Search',
    bubble: 'Bubble Sort',
    insertion: 'Insertion Sort',
    selection: 'Selection Sort',
    quick: 'Quick Sort',
    heap: 'Heap Sort',
  };

  function randomArray(size = 7, max = 30) {
    const values = new Set();
    while (values.size < size) values.add(1 + Math.floor(Math.random() * max));
    return [...values];
  }

  function shuffle(items) {
    const arr = [...items];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function getSortRun(key, input) {
    if (key === 'bubble') return bubbleSortSteps(input);
    if (key === 'insertion') return insertionSortSteps(input);
    if (key === 'selection') return selectionSortSteps(input);
    if (key === 'quick') return quickSortSteps(input);
    if (key === 'heap') return heapSortSteps(input);
    throw new Error(`Unsupported sorting algorithm: ${key}`);
  }

  function getQuizRun(key) {
    const input = randomArray(7, 35);
    if (key === 'binary') {
      const sorted = [...input].sort((a, b) => a - b);
      const chooseExisting = Math.random() < 0.75;
      const target = chooseExisting
        ? sorted[Math.floor(Math.random() * sorted.length)]
        : 40 + Math.floor(Math.random() * 10);
      return { ...binarySearchSteps(sorted, target), input: sorted, target };
    }
    if (key === 'linear') {
      const chooseExisting = Math.random() < 0.75;
      const target = chooseExisting
        ? input[Math.floor(Math.random() * input.length)]
        : 40 + Math.floor(Math.random() * 10);
      return { ...linearSearchSteps(input, target), input, target };
    }
    return { ...getSortRun(key, input), input };
  }

  function activeIndicesForStep(key, step) {
    if (!step) return [];
    if (key === 'binary') return [step.low, step.mid, step.high].filter(Number.isInteger);
    if (key === 'linear') return Number.isInteger(step.current) && step.current >= 0 ? [step.current] : [];
    if (key === 'bubble') return step.compareIndices || [];
    if (key === 'insertion') return [step.keyIndex, step.compareIndex].filter(i => Number.isInteger(i) && i >= 0);
    if (key === 'selection') return [step.currentPos, step.minIndex, step.compareIndex].filter(i => Number.isInteger(i) && i >= 0);
    if (key === 'quick') return [step.pivotIndex, step.i, step.j].filter(i => Number.isInteger(i) && i >= 0);
    if (key === 'heap') return [step.current, step.compareWith].filter(i => Number.isInteger(i) && i >= 0);
    return [];
  }

  function settledIndicesForStep(key, step) {
    if (!step) return [];
    if (key === 'quick') return step.settled || [];
    if (key === 'bubble' && Number.isInteger(step.sortedFrom)) {
      return step.array.map((_, i) => i).filter(i => i >= step.sortedFrom);
    }
    if (key === 'selection' && Number.isInteger(step.sortedUpTo)) {
      return step.array.map((_, i) => i).filter(i => i < step.sortedUpTo);
    }
    if (key === 'heap' && Number.isInteger(step.sortedFrom)) {
      return step.array.map((_, i) => i).filter(i => i >= step.sortedFrom);
    }
    return [];
  }

  function renderLabArray(container, values, active = [], settled = [], bars = false) {
    container.innerHTML = '';
    if (!values || !values.length) return;
    const max = Math.max(...values.map(v => Math.abs(Number(v)) || 1), 1);
    values.forEach((value, index) => {
      const cell = document.createElement('div');
      cell.className = 'lab-cell';
      if (active.includes(index)) cell.classList.add('active');
      if (settled.includes(index)) cell.classList.add('settled');
      cell.dataset.index = index;
      cell.textContent = value;
      if (bars) {
        const numeric = Math.abs(Number(value)) || 1;
        cell.style.setProperty('--bar-height', `${46 + Math.round((numeric / max) * 64)}px`);
      }
      container.appendChild(cell);
    });
  }

  function contextForStep(key, step, run) {
    if (!step) return '';
    if (key === 'binary') {
      return `target=${run.target}   low=${step.low ?? '—'}   mid=${step.mid ?? '—'}   high=${step.high ?? '—'}`;
    }
    if (key === 'linear') return `target=${run.target}   current=${step.current >= 0 ? step.current : '—'}`;
    if (key === 'bubble') return `sorted region starts at index ${step.sortedFrom ?? '—'}`;
    if (key === 'insertion') return `key=${step.key ?? '—'}   compare index=${step.compareIndex ?? '—'}`;
    if (key === 'selection') return `position=${step.currentPos ?? '—'}   min index=${step.minIndex ?? '—'}`;
    if (key === 'quick') return `low=${step.low ?? '—'}   high=${step.high ?? '—'}   pivot index=${step.pivotIndex ?? '—'}`;
    return '';
  }

  // ---------- Quiz ----------
  const quizAlgo = document.getElementById('quiz-algorithm');
  const quizNew = document.getElementById('quiz-new');
  const quizArray = document.getElementById('quiz-array');
  const quizTitle = document.getElementById('quiz-title');
  const quizLabel = document.getElementById('quiz-label');
  const quizStepNumber = document.getElementById('quiz-step-number');
  const quizCurrent = document.getElementById('quiz-current-action');
  const quizContext = document.getElementById('quiz-context');
  const quizOptions = document.getElementById('quiz-options');
  const quizFeedback = document.getElementById('quiz-feedback');
  const quizReveal = document.getElementById('quiz-reveal');
  const quizNext = document.getElementById('quiz-next');
  const quizScore = document.getElementById('quiz-score');
  const quizScoreFill = document.getElementById('quiz-score-fill');
  const quizBuddy = typeof ensureVisualBuddy === 'function' ? ensureVisualBuddy(document.querySelector('#module-quiz .viz-pane')) : null;
  const compareBuddy = typeof ensureVisualBuddy === 'function' ? ensureVisualBuddy(document.querySelector('#module-compare .viz-pane')) : null;

  let quizCorrect = 0;
  let quizAnswered = 0;
  let currentQuestion = null;

  const quizKeys = ['binary', 'linear', 'bubble', 'insertion', 'selection', 'quick'];

  function buildDistractors(run, currentIndex, correctDescription) {
    const allOtherDescriptions = run.steps
      .map(s => s.description)
      .filter((d, i) => i !== currentIndex + 1 && i !== currentIndex && d !== correctDescription);

    // Pull from the same execution first: these are plausible algorithm actions,
    // but they are not the immediate next recorded step from the displayed state.
    let distractors = shuffle([...new Set(allOtherDescriptions)]).slice(0, 3);
    const fallbacks = [
      'Restart the algorithm from the beginning',
      'Mark the whole array as complete immediately',
      'Skip directly to the final result without another operation',
      'Reverse the current array before continuing',
    ];
    for (const item of fallbacks) {
      if (distractors.length >= 3) break;
      if (item !== correctDescription && !distractors.includes(item)) distractors.push(item);
    }
    return distractors.slice(0, 3);
  }

  function newQuizQuestion() {
    const selected = quizAlgo.value;
    const key = selected === 'mixed' ? quizKeys[Math.floor(Math.random() * quizKeys.length)] : selected;
    const run = getQuizRun(key);

    // Avoid the initial setup and final completion step where possible.
    const maxCurrent = Math.max(1, run.steps.length - 2);
    const minCurrent = run.steps.length > 3 ? 1 : 0;
    const currentIndex = Math.min(maxCurrent, minCurrent + Math.floor(Math.random() * (maxCurrent - minCurrent + 1)));
    const current = run.steps[currentIndex];
    const next = run.steps[currentIndex + 1];

    if (!next) return newQuizQuestion();

    const correct = next.description;
    const options = shuffle([correct, ...buildDistractors(run, currentIndex, correct)]);
    currentQuestion = { key, run, currentIndex, current, next, correct, options, locked: false };

    quizLabel.textContent = ALGO_NAMES[key];
    if (quizBuddy) updateVisualBuddy(quizBuddy, current.description);
    quizTitle.textContent = `Predict step ${currentIndex + 2}`;
    quizStepNumber.textContent = `Step ${currentIndex + 1} of ${run.steps.length}`;
    quizCurrent.textContent = current.description;
    quizContext.textContent = contextForStep(key, current, run);
    renderLabArray(quizArray, current.array || run.input, activeIndicesForStep(key, current), settledIndicesForStep(key, current));

    quizOptions.innerHTML = '';
    options.forEach(optionText => {
      const button = document.createElement('button');
      button.className = 'quiz-option';
      button.textContent = optionText;
      button.addEventListener('click', () => answerQuiz(button, optionText));
      quizOptions.appendChild(button);
    });

    quizFeedback.textContent = '';
    quizFeedback.className = 'quiz-feedback';
    quizReveal.disabled = false;
    quizNext.disabled = true;
  }

  function lockQuiz(correctButton) {
    currentQuestion.locked = true;
    [...quizOptions.children].forEach(btn => {
      btn.disabled = true;
      if (btn.textContent === currentQuestion.correct) btn.classList.add('correct');
    });
    if (correctButton) correctButton.classList.add('correct');
    quizReveal.disabled = true;
    quizNext.disabled = false;
  }

  function updateQuizScore() {
    quizScore.textContent = `${quizCorrect} / ${quizAnswered}`;
    const pct = quizAnswered ? (quizCorrect / quizAnswered) * 100 : 0;
    quizScoreFill.style.width = `${pct}%`;
  }

  function answerQuiz(button, answer) {
    if (!currentQuestion || currentQuestion.locked) return;
    quizAnswered++;
    if (answer === currentQuestion.correct) {
      quizCorrect++;
      quizFeedback.textContent = `Exactly. ${currentQuestion.next.description}`;
      quizFeedback.className = 'quiz-feedback good';
      if (quizBuddy) updateVisualBuddy(quizBuddy, 'found correct step');
      lockQuiz(button);
    } else {
      button.classList.add('wrong');
      quizFeedback.textContent = `Not the immediate next step. The algorithm next does: ${currentQuestion.next.description}`;
      quizFeedback.className = 'quiz-feedback bad';
      if (quizBuddy) updateVisualBuddy(quizBuddy, 'thinking');
      lockQuiz();
    }
    updateQuizScore();
  }

  quizReveal.addEventListener('click', () => {
    if (!currentQuestion || currentQuestion.locked) return;
    quizAnswered++;
    quizFeedback.textContent = `Next step: ${currentQuestion.next.description}`;
    quizFeedback.className = 'quiz-feedback';
    lockQuiz();
    updateQuizScore();
  });
  quizNew.addEventListener('click', newQuizQuestion);
  quizNext.addEventListener('click', newQuizQuestion);
  quizAlgo.addEventListener('change', newQuizQuestion);

  // ---------- Comparison ----------
  const compareInput = document.getElementById('compare-input');
  const compareA = document.getElementById('compare-a');
  const compareB = document.getElementById('compare-b');
  const compareStart = document.getElementById('compare-start');
  const compareRandom = document.getElementById('compare-random');
  const comparePrev = document.getElementById('compare-prev');
  const comparePlay = document.getElementById('compare-play');
  const compareNext = document.getElementById('compare-next');
  const compareSpeed = document.getElementById('compare-speed');
  const compareVerdict = document.getElementById('compare-verdict');
  const compareInputPreview = document.getElementById('compare-input-preview');
  const compareInputSize = document.getElementById('compare-input-size');

  const SPEEDS = [0.5, 1, 1.5, 2];
  let compareSpeedIndex = 1;
  let compareState = null;
  let compareTimer = null;
  let comparePlaying = false;
  let compareFinishSoundPlayed = false;
  const compareSideTimers = { a: null, b: null };

  const COMPLEXITIES = {
    bubble: 'O(n²)', insertion: 'O(n²)', selection: 'O(n²)',
    quick: 'O(n log n) avg', heap: 'O(n log n)'
  };

  function parseComparisonInput() {
    const values = compareInput.value.split(',').map(v => Number(v.trim())).filter(Number.isFinite);
    if (values.length < 2) throw new Error('Enter at least two comma-separated numbers.');
    if (values.length > 14) throw new Error('Keep the comparison to 14 values or fewer so both visualizations stay readable.');
    return values;
  }

  function updateInputPreview(values) {
    compareInputPreview.innerHTML = values.map(v => `<span>${v}</span>`).join('');
    compareInputSize.textContent = `${values.length} ${values.length === 1 ? 'value' : 'values'}`;
  }

  function classifyStep(key, step) {
    const text = (step.description || '').toLowerCase();
    let comparison = 0, move = 0;
    if (key === 'bubble') { comparison = text.startsWith('comparing index') ? 1 : 0; move = step.swapped ? 1 : 0; }
    else if (key === 'insertion') { comparison = text.includes(' > ') && text.includes('shifting') ? 1 : 0; move = text.startsWith('shifted.') || text.startsWith('placing ') ? 1 : 0; }
    else if (key === 'selection') { comparison = text.startsWith('comparing index') ? 1 : 0; move = text.startsWith('swapping index') ? 1 : 0; }
    else if (key === 'quick') { comparison = text.startsWith('comparing index') ? 1 : 0; move = text.includes('swapping index') || text.startsWith('placing pivot') ? 1 : 0; }
    else if (key === 'heap') { comparison = text.startsWith('checking node') ? 1 : 0; move = step.swapped ? 1 : 0; }
    return { comparison, move };
  }

  function cumulativeMetrics(key, steps, index) {
    let comparisons = 0, moves = 0;
    for (let i = 0; i <= index && i < steps.length; i++) {
      const c = classifyStep(key, steps[i]); comparisons += c.comparison; moves += c.move;
    }
    return { comparisons, moves };
  }

  function sideIndex(side) { return side.index; }
  function sideFinished(side) { return side.index >= side.run.steps.length - 1; }

  function setSideIndex(sideName, index) {
    if (!compareState) return;
    const side = compareState[sideName];
    side.index = Math.max(0, Math.min(side.run.steps.length - 1, index));
    renderComparisonSide(sideName, side);
    renderSummary();
    if (compareState.a.index >= compareState.a.run.steps.length - 1 && compareState.b.index >= compareState.b.run.steps.length - 1) finishComparison();
  }

  function renderComparisonSide(sideName, side) {
    const steps = side.run.steps;
    const index = side.index;
    const step = steps[index];
    const metrics = cumulativeMetrics(side.key, steps, index);
    const pct = steps.length <= 1 ? 100 : (index / (steps.length - 1)) * 100;
    const status = sideFinished(side) ? 'COMPLETE' : (side.index > 0 ? 'RUNNING' : 'READY');
    document.getElementById(`compare-name-${sideName}`).textContent = ALGO_NAMES[side.key];
    document.getElementById(`compare-complexity-${sideName}`).textContent = COMPLEXITIES[side.key];
    document.getElementById(`compare-step-${sideName}`).textContent = `${index + 1} / ${steps.length}`;
    document.getElementById(`compare-desc-${sideName}`).textContent = step?.description || 'Ready.';
    document.getElementById(`compare-comparisons-${sideName}`).textContent = metrics.comparisons;
    document.getElementById(`compare-swaps-${sideName}`).textContent = metrics.moves;
    document.getElementById(`compare-total-${sideName}`).textContent = steps.length;
    document.getElementById(`compare-status-${sideName}`).textContent = status;
    document.getElementById(`compare-status-${sideName}`).className = `race-status ${status.toLowerCase()}`;
    document.getElementById(`compare-side-progress-${sideName}`).style.width = `${pct}%`;
    renderLabArray(document.getElementById(`compare-array-${sideName}`), step.array,
      activeIndicesForStep(side.key, step), settledIndicesForStep(side.key, step), true);
    const card = document.getElementById(`compare-card-${sideName}`);
    card.classList.toggle('is-complete', sideFinished(side));
  }

  function renderComparison() {
    if (!compareState) return;
    renderComparisonSide('a', compareState.a);
    renderComparisonSide('b', compareState.b);
    renderSummary();
  }

  function renderSummary() {
    if (!compareState) return;
    const a = compareState.a, b = compareState.b;
    const ma = cumulativeMetrics(a.key, a.run.steps, a.index);
    const mb = cumulativeMetrics(b.key, b.run.steps, b.index);
    const done = sideFinished(a) && sideFinished(b);
    document.getElementById('summary-head-a').textContent = ALGO_NAMES[a.key];
    document.getElementById('summary-head-b').textContent = ALGO_NAMES[b.key];
    document.getElementById('summary-comp-a').textContent = done ? ma.comparisons : `${ma.comparisons}*`;
    document.getElementById('summary-comp-b').textContent = done ? mb.comparisons : `${mb.comparisons}*`;
    document.getElementById('summary-moves-a').textContent = done ? ma.moves : `${ma.moves}*`;
    document.getElementById('summary-moves-b').textContent = done ? mb.moves : `${mb.moves}*`;
    document.getElementById('summary-steps-a').textContent = a.run.steps.length;
    document.getElementById('summary-steps-b').textContent = b.run.steps.length;
    document.getElementById('summary-complexity-a').textContent = COMPLEXITIES[a.key];
    document.getElementById('summary-complexity-b').textContent = COMPLEXITIES[b.key];
    const winner = (x,y) => x === y ? 'Tie' : (x < y ? ALGO_NAMES[a.key] : ALGO_NAMES[b.key]);
    document.getElementById('summary-comp-winner').textContent = done ? winner(ma.comparisons, mb.comparisons) : '—';
    document.getElementById('summary-moves-winner').textContent = done ? winner(ma.moves, mb.moves) : '—';
    document.getElementById('summary-steps-winner').textContent = done ? winner(a.run.steps.length, b.run.steps.length) : '—';
    document.getElementById('compare-summary-note').textContent = done ? 'Both algorithms finished. Compare the recorded behavior below.' : 'Metrics marked * are the current live counts.';
  }

  function finishComparison() {
    pauseComparison();
    if (!compareState || compareFinishSoundPlayed) return;
    compareFinishSoundPlayed = true;
    const a = compareState.a, b = compareState.b;
    const sa = a.run.steps.length, sb = b.run.steps.length;
    const winner = sa === sb ? 'Both algorithms used the same number of recorded steps.' : `${ALGO_NAMES[sa < sb ? a.key : b.key]} used fewer recorded steps on this input.`;
    compareVerdict.innerHTML = `<strong>🏆 Comparison complete.</strong> ${winner} One result does not make an algorithm universally better — try another input pattern.`;
    if (typeof playStepSound === 'function' && typeof soundToggle !== 'undefined') playStepSound(soundToggle.checked, { type: 'chime', kind: 'done' });
  }

  function startComparison() {
    pauseComparison();
    Object.values(compareSideTimers).forEach(t => t && clearTimeout(t));
    try {
      const input = parseComparisonInput();
      if (compareA.value === compareB.value) { compareVerdict.textContent = 'Choose two different algorithms to make the comparison meaningful.'; return; }
      const aRun = getSortRun(compareA.value, input), bRun = getSortRun(compareB.value, input);
      compareFinishSoundPlayed = false;
      compareState = { input, a: { key: compareA.value, run: aRun, index: 0 }, b: { key: compareB.value, run: bRun, index: 0 } };
      updateInputPreview(input);
      compareVerdict.innerHTML = '<strong>Race ready.</strong> Each algorithm has an independent timeline, so you can always see both states.';
      renderComparison();
    } catch (err) { compareVerdict.textContent = err.message; }
  }

  function stepComparison(delta) {
    if (!compareState) startComparison();
    if (!compareState) return;
    setSideIndex('a', compareState.a.index + delta);
    setSideIndex('b', compareState.b.index + delta);
  }

  function playComparison() {
    if (!compareState) startComparison();
    if (!compareState) return;
    if (sideFinished(compareState.a) && sideFinished(compareState.b)) return;
    comparePlaying = true; comparePlay.textContent = '⏸';
    const tick = () => {
      if (!comparePlaying || !compareState) return;
      if (!sideFinished(compareState.a)) compareState.a.index++;
      if (!sideFinished(compareState.b)) compareState.b.index++;
      renderComparison();
      if (sideFinished(compareState.a) && sideFinished(compareState.b)) { finishComparison(); return; }
      compareTimer = setTimeout(tick, 600 / SPEEDS[compareSpeedIndex]);
    };
    tick();
  }

  function pauseComparison() { comparePlaying = false; comparePlay.textContent = '▶'; if (compareTimer) clearTimeout(compareTimer); compareTimer = null; }

  function playSingleSide(sideName) {
    if (!compareState) startComparison();
    if (!compareState) return;
    const timerKey = sideName;
    if (compareSideTimers[timerKey]) { clearTimeout(compareSideTimers[timerKey]); compareSideTimers[timerKey] = null; return; }
    const tick = () => {
      if (!compareState || sideFinished(compareState[sideName])) { compareSideTimers[timerKey] = null; return; }
      setSideIndex(sideName, compareState[sideName].index + 1);
      compareSideTimers[timerKey] = setTimeout(tick, 600 / SPEEDS[compareSpeedIndex]);
    };
    tick();
  }

  function sideStep(sideName, delta) {
    pauseComparison();
    if (!compareState) startComparison();
    if (compareState) setSideIndex(sideName, compareState[sideName].index + delta);
  }

  compareStart.addEventListener('click', startComparison);
  compareRandom.addEventListener('click', () => { compareInput.value = randomArray(8, 30).join(', '); startComparison(); });
  comparePrev.addEventListener('click', () => { pauseComparison(); stepComparison(-1); });
  compareNext.addEventListener('click', () => { pauseComparison(); stepComparison(1); });
  comparePlay.addEventListener('click', () => comparePlaying ? pauseComparison() : playComparison());
  compareSpeed.addEventListener('click', () => { compareSpeedIndex = (compareSpeedIndex + 1) % SPEEDS.length; compareSpeed.textContent = `${SPEEDS[compareSpeedIndex]}x`; if (comparePlaying) { pauseComparison(); playComparison(); } });

  ['a','b'].forEach(side => {
    document.getElementById(`compare-${side}-prev`).addEventListener('click', () => sideStep(side, -1));
    document.getElementById(`compare-${side}-next`).addEventListener('click', () => sideStep(side, 1));
    document.getElementById(`compare-${side}-last`).addEventListener('click', () => { pauseComparison(); if (!compareState) startComparison(); if (compareState) setSideIndex(side, compareState[side].run.steps.length - 1); });
    document.getElementById(`compare-${side}-play`).addEventListener('click', () => playSingleSide(side));
  });

  // Initialize both new sections so they are ready when first opened.
  newQuizQuestion();
  startComparison();
})();

// ===================== Category switching =====================
function selectModule(moduleTab) {
  if (!moduleTab || moduleTab.classList.contains('tab-hidden')) return false;
  const moduleId = moduleTab.dataset.module;
  const modulePanel = moduleId ? document.getElementById(`module-${moduleId}`) : null;
  if (!modulePanel) {
    console.warn('DSA Visualizer: module panel not found:', moduleId);
    return false;
  }

  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.module').forEach(m => m.classList.remove('active'));
  moduleTab.classList.add('active');
  modulePanel.classList.add('active');
  stopAllPlayback();

  // Keep the category navigation in sync when a user opens an algorithm.
  const category = moduleTab.dataset.category;
  document.querySelectorAll('.category-tab').forEach(categoryTab => {
    categoryTab.classList.toggle('active', categoryTab.dataset.category === category);
  });
  window.dispatchEvent(new CustomEvent('dsa:module-open', {
    detail: { moduleId, category, title: moduleTab.textContent.trim() }
  }));
  return true;
}

document.querySelectorAll('.category-tab').forEach(catTab => {
  catTab.addEventListener('click', () => {
    document.querySelectorAll('.category-tab').forEach(t => t.classList.remove('active'));
    catTab.classList.add('active');

    const category = catTab.dataset.category;
    const moduleTabs = document.querySelectorAll('.tab');
    let firstVisible = null;
    moduleTabs.forEach(t => {
      const matches = t.dataset.category === category;
      t.classList.toggle('tab-hidden', !matches);
      if (matches && !firstVisible) firstVisible = t;
    });
    if (firstVisible && !window.VHS_DASHBOARD_NAVIGATING) selectModule(firstVisible);
    window.dispatchEvent(new CustomEvent('dsa:category-open', { detail: { category } }));
  });
});

// ===================== Tab switching =====================
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => selectModule(tab));
});

// hide all module tabs not in the initially active category (Data Structures)
document.querySelectorAll('.tab').forEach(t => {
  if (t.dataset.category !== 'data-structures') t.classList.add('tab-hidden');
});

// ===================== Narration =====================
const narrationToggle = document.getElementById('narrationToggle');
const soundToggle = document.getElementById('soundToggle');

const themeToggle = document.getElementById('themeToggle');
const accessibilityToggle = document.getElementById('accessibilityToggle');
const accessibilityPanel = document.getElementById('accessibilityPanel');
const largeTextToggle = document.getElementById('largeTextToggle');
const contrastToggle = document.getElementById('contrastToggle');
const motionToggle = document.getElementById('motionToggle');
const soundStyleSelect = document.getElementById('soundStyleSelect');

function applyUiPreference(key, enabled) {
  document.body.classList.toggle(key, enabled);
  localStorage.setItem(`dsa-${key}`, enabled ? '1' : '0');
}
function loadUiPreferences() {
  const light = localStorage.getItem('dsa-theme') === 'light';
  document.body.classList.toggle('light', light);
  if (themeToggle) themeToggle.textContent = light ? '🌙' : '☀️';
  if (soundStyleSelect) {
    const savedStyle = localStorage.getItem('dsa-sound-style') || 'playful';
    soundStyleSelect.value = savedStyle;
    window.dsaSoundStyle = savedStyle;
  }
  const prefs = { 'large-text': largeTextToggle, 'high-contrast': contrastToggle, 'reduce-motion': motionToggle };
  Object.entries(prefs).forEach(([key, el]) => {
    if (!el) return;
    const enabled = localStorage.getItem(`dsa-${key}`) === '1';
    el.checked = enabled;
    document.body.classList.toggle(key, enabled);
  });
}
if (themeToggle) themeToggle.addEventListener('click', () => {
  const light = !document.body.classList.contains('light');
  document.body.classList.toggle('light', light);
  themeToggle.textContent = light ? '🌙' : '☀️';
  localStorage.setItem('dsa-theme', light ? 'light' : 'dark');
});
if (accessibilityToggle && accessibilityPanel) accessibilityToggle.addEventListener('click', () => {
  const open = accessibilityPanel.hidden;
  accessibilityPanel.hidden = !open;
  accessibilityToggle.setAttribute('aria-expanded', String(open));
});
[
  [largeTextToggle, 'large-text'],
  [contrastToggle, 'high-contrast'],
  [motionToggle, 'reduce-motion']
].forEach(([el, key]) => {
  if (el) el.addEventListener('change', () => applyUiPreference(key, el.checked));
});
document.addEventListener('click', e => {
  if (accessibilityPanel && !accessibilityPanel.hidden && !accessibilityPanel.contains(e.target) && e.target !== accessibilityToggle) {
    accessibilityPanel.hidden = true;
    if (accessibilityToggle) accessibilityToggle.setAttribute('aria-expanded', 'false');
  }
});
if (soundStyleSelect) soundStyleSelect.addEventListener('change', () => {
  window.dsaSoundStyle = soundStyleSelect.value;
  localStorage.setItem('dsa-sound-style', soundStyleSelect.value);
});

loadUiPreferences();

// ===================== Browser speech narration (restored previous VHS voice) =====================
const narrationVoiceStatus = document.getElementById('narrationVoiceStatus');
const narrationVoiceTest = document.getElementById('narrationVoiceTest');
const vhsSpeech = ('speechSynthesis' in window) ? window.speechSynthesis : null;
let vhsNarrationRequestId = 0;
let vhsCurrentUtterance = null;
let vhsPreferredVoice = null;

function chooseVhsFemaleVoice() {
  if (!vhsSpeech) return null;
  const voices = vhsSpeech.getVoices() || [];
  const english = voices.filter(v => /^en([_-]|$)/i.test(v.lang || ''));
  if (!english.length) return null;

  // Prefer explicitly labelled female voices; voice.gender is not consistently
  // exposed by browsers, so names are used as a best-effort signal.
  const female = english.filter(v => /female|woman|(anika|belinda|annie|shelby|andrea|steph|auntie|grandma)/i.test(v.name || ''));
  const pool = female.length ? female : english;
  const score = v => {
    const n = (v.name || '').toLowerCase();
    let value = 0;
    if (/female/.test(n)) value += 100;
    if (/natural|neural|online/.test(n)) value += 25;
    if (/en-us/i.test(v.lang || '')) value += 12;
    if (/google|microsoft/.test(n)) value += 8;
    if (v.default) value += 2;
    if (/whisper|robot|test|croak/.test(n)) value -= 20;
    return value;
  };
  return [...pool].sort((a, b) => score(b) - score(a))[0] || null;
}

function refreshVhsNarrationVoice() {
  vhsPreferredVoice = chooseVhsFemaleVoice();
  if (vhsPreferredVoice) {
    setNarrationVoiceStatus(`Preferred female voice: ${vhsPreferredVoice.name} (${vhsPreferredVoice.lang}).`);
  } else if (vhsSpeech) {
    setNarrationVoiceStatus('No clearly labelled female English voice found; using an available English browser voice.');
  }
  return vhsPreferredVoice;
}

function setNarrationVoiceStatus(message, isError = false) {
  if (!narrationVoiceStatus) return;
  narrationVoiceStatus.textContent = message;
  narrationVoiceStatus.classList.toggle('is-error', isError);
  narrationVoiceStatus.classList.toggle('is-ready', !isError);
}

function cancelVhsNarration() {
  vhsNarrationRequestId++;
  if (vhsSpeech) vhsSpeech.cancel();
  vhsCurrentUtterance = null;
}
window.vhsNarration = { cancel: cancelVhsNarration };

if (!vhsSpeech) {
  setNarrationVoiceStatus('This browser does not support built-in speech narration.', true);
  if (narrationVoiceTest) narrationVoiceTest.disabled = true;
} else {
  setNarrationVoiceStatus('Loading available English voices…');
  refreshVhsNarrationVoice();
  if (typeof vhsSpeech.addEventListener === 'function') {
    vhsSpeech.addEventListener('voiceschanged', refreshVhsNarrationVoice);
  } else {
    vhsSpeech.onvoiceschanged = refreshVhsNarrationVoice;
  }
  // Some browsers populate the voice list shortly after page initialization.
  setTimeout(refreshVhsNarrationVoice, 300);
  setTimeout(refreshVhsNarrationVoice, 1200);
}

if (narrationToggle) {
  narrationToggle.addEventListener('change', () => {
    if (!narrationToggle.checked) cancelVhsNarration();
  });
}

function speakVhsText(text, rateMultiplier, requestId, onDone) {
  if (!vhsSpeech) {
    setNarrationVoiceStatus('Speech narration is not supported by this browser.', true);
    if (onDone) onDone();
    return;
  }

  // Prefer an available female English browser voice; fall back to the
  // browser's available English voice when no female-labelled voice exists.
  const selectedVoice = vhsPreferredVoice || refreshVhsNarrationVoice();
  const utterance = new SpeechSynthesisUtterance(String(text));
  if (selectedVoice) {
    utterance.voice = selectedVoice;
    utterance.lang = selectedVoice.lang || 'en-US';
  }
  utterance.rate = Math.min(2.5, Math.max(0.5, 1.0 * (rateMultiplier || 1)));
  utterance.pitch = 1.0;
  utterance.volume = 1.0;

  let completed = false;
  const finish = (error = null) => {
    if (completed) return;
    completed = true;
    if (requestId !== vhsNarrationRequestId) return;
    vhsCurrentUtterance = null;
    if (error && error !== 'canceled' && error !== 'interrupted') {
      setNarrationVoiceStatus(`Narration error: ${error}.`);
    }
    if (onDone) onDone();
  };

  utterance.onstart = () => {
    if (requestId === vhsNarrationRequestId) {
      setNarrationVoiceStatus(selectedVoice ? `Speaking with ${selectedVoice.name}.` : 'Speaking with the browser fallback voice.');
    }
  };
  utterance.onend = () => finish();
  utterance.onerror = event => finish(event.error || 'unknown');

  vhsCurrentUtterance = utterance;
  try {
    vhsSpeech.speak(utterance);
  } catch (error) {
    setNarrationVoiceStatus(`Could not start browser narration: ${error.message}`, true);
    finish('start-failed');
  }
}

function narrate(text, onDone, rateMultiplier = 1) {
  if (!narrationToggle || !narrationToggle.checked || !text || !vhsSpeech) return false;
  cancelVhsNarration();
  const requestId = vhsNarrationRequestId;
  speakVhsText(String(text), rateMultiplier, requestId, onDone);
  return true;
}

if (narrationVoiceTest) {
  narrationVoiceTest.addEventListener('click', () => {
    cancelVhsNarration();
    const requestId = vhsNarrationRequestId;
    speakVhsText(
      'Hello! This is the browser narration voice for the VHS DSA Learning platform. I will explain each algorithm step clearly and at a steady pace.',
      1, requestId, null
    );
  });
}

// ===================== Generic Step Player =====================
// Each module gets its own player instance controlling its own steps array.
function createStepPlayer({ playerEl, statusEl, codeEl, onRenderStep, getDescription, getLine, getSound }) {
  let steps = [];
  let index = -1;
  let playing = false;
  let timer = null;
  let playbackRun = 0;

  const SPEEDS = [0.5, 1, 1.5, 2];
  let speedIdx = 1;
  const BASE_INTERVAL = 1100;

  const btnPrev = playerEl.querySelector('[data-action="prev"]');
  const btnNext = playerEl.querySelector('[data-action="next"]');
  const btnPlay = playerEl.querySelector('[data-action="playpause"]');
  const btnSpeed = playerEl.querySelector('[data-action="speed"]');
  const fill = playerEl.querySelector('.progress-fill');
  const countLabel = playerEl.querySelector('.step-count');

  function currentInterval() { return BASE_INTERVAL / SPEEDS[speedIdx]; }

  function clearScheduledAdvance() {
    if (timer !== null) clearTimeout(timer);
    timer = null;
  }

  function highlightLine(line) {
    if (!codeEl) return;
    codeEl.querySelectorAll('span[data-line]').forEach(s => s.classList.remove('active-line'));
    if (line == null) return;
    const el = codeEl.querySelector(`span[data-line="${line}"]`);
    if (el) el.classList.add('active-line');
  }

  function renderCurrent(onSettled) {
    const step = index >= 0 ? steps[index] : null;
    onRenderStep(step, steps, index);
    if (step) {
      const description = getDescription(step);
      statusEl.textContent = description;
      highlightLine(getLine(step));
      const narrationStarted = narrate(description, onSettled, SPEEDS[speedIdx]);
      if (getSound) {
        try { playStepSound(soundToggle.checked, getSound(step)); }
        catch (e) { /* sound is a non-critical enhancement — never let it break playback */ }
      }
      countLabel.textContent = steps.length ? `${index + 1} / ${steps.length}` : '0 / 0';
      fill.style.width = steps.length ? `${((index + 1) / steps.length) * 100}%` : '0%';
      btnPrev.disabled = index <= 0;
      btnNext.disabled = index >= steps.length - 1;
      return narrationStarted;
    } else {
      highlightLine(null);
      if (onSettled) onSettled();
    }
    countLabel.textContent = steps.length ? `${index + 1} / ${steps.length}` : '0 / 0';
    fill.style.width = steps.length ? `${((index + 1) / steps.length) * 100}%` : '0%';
    btnPrev.disabled = index <= 0;
    btnNext.disabled = index >= steps.length - 1;
  }

  function pause() {
    playing = false;
    playbackRun++;
    clearScheduledAdvance();
    btnPlay.textContent = '▶';
    window.vhsNarration?.cancel();
  }

  function beginCurrentStep(runId) {
    if (!playing || runId !== playbackRun || index < 0 || index >= steps.length) return;

    // When narration is enabled, wait for the browser to finish speaking this
    // step before advancing. Without narration, retain the normal timed playback.
    const expectedIndex = index;
    const narrationStarted = renderCurrent(() => {
      if (!playing || runId !== playbackRun || index !== expectedIndex) return;
      advance(runId);
    });

    if (!narrationStarted) {
      timer = setTimeout(() => {
        timer = null;
        if (!playing || runId !== playbackRun || index !== expectedIndex) return;
        advance(runId);
      }, currentInterval());
    }
  }

  function advance(runId) {
    if (!playing || runId !== playbackRun) return;
    if (index >= steps.length - 1) {
      pause();
      return;
    }
    index++;
    beginCurrentStep(runId);
  }

  function load(newSteps, opts = {}) {
    pause();
    steps = newSteps || [];
    index = steps.length ? 0 : -1;
    if (opts.autoplay && steps.length > 1) {
      playing = true;
      btnPlay.textContent = '⏸';
      const runId = playbackRun;
      beginCurrentStep(runId);
    } else {
      renderCurrent();
    }
  }

  function next() {
    pause();
    if (index < steps.length - 1) {
      index++;
      renderCurrent();
    }
  }

  function prev() {
    pause();
    if (index > 0) {
      index--;
      renderCurrent();
    }
  }

  function play() {
    if (!steps.length || index >= steps.length - 1 || playing) return;
    playing = true;
    btnPlay.textContent = '⏸';
    const runId = playbackRun;
    beginCurrentStep(runId);
  }

  function cycleSpeed() {
    speedIdx = (speedIdx + 1) % SPEEDS.length;
    btnSpeed.textContent = `${SPEEDS[speedIdx]}x`;

    if (playing) {
      // Restart only the current step's timing/narration at the new speed.
      // playbackRun invalidates callbacks from the previous speed.
      clearScheduledAdvance();
      playbackRun++;
      const runId = playbackRun;
      window.vhsNarration?.cancel();
      beginCurrentStep(runId);
    }
  }

  btnPrev.addEventListener('click', prev);
  btnNext.addEventListener('click', next);
  btnPlay.addEventListener('click', () => (playing ? pause() : play()));
  if (btnSpeed) btnSpeed.addEventListener('click', cycleSpeed);

  return {
    load, next, prev, play, pause, stop: pause,
    get steps() { return steps; },
    get index() { return index; },
    get speed() { return SPEEDS[speedIdx]; },
  };
}
const allPlayers = [];
function stopAllPlayback() { allPlayers.forEach(p => p.stop()); }
window.stopAllPlayback = stopAllPlayback;

// ===================== LINKED LIST MODULE =====================
let llEngine = createLinkedListEngine([10, 20, 30]);
const llSvg = document.getElementById('ll-svg');

const llPlayer = createStepPlayer({
  playerEl: document.getElementById('ll-player'),
  statusEl: document.getElementById('ll-status'),
  codeEl: document.getElementById('code-linkedlist'),
  onRenderStep: (step) => renderLinkedList(llSvg, step),
  getDescription: (s) => s.description,
  getLine: (s) => s.line,
  getSound: (s) => {
    if (!s.nodes.length) return null;
    const vals = s.nodes.map(n => n.value).filter(v => typeof v === 'number');
    if (vals.length === 0) return null;
    const targetNode = s.newNode || s.nodes.find(n => n.id === s.highlight);
    if (!targetNode || typeof targetNode.value !== 'number') return null;
    return { type: 'tone', value: targetNode.value, min: Math.min(...vals), max: Math.max(...vals) };
  },
});
allPlayers.push(llPlayer);

document.getElementById('ll-insert').addEventListener('click', () => {
  const raw = document.getElementById('ll-value').value.trim();
  if (raw === '') return;
  const position = document.getElementById('ll-position').value;
  const steps = llEngine.insert(isNaN(raw) ? raw : Number(raw), position);
  llPlayer.load(steps, { autoplay: true });
  document.getElementById('ll-value').value = '';
});
document.getElementById('ll-delete').addEventListener('click', () => {
  const raw = document.getElementById('ll-value').value.trim();
  if (raw === '') return;
  const steps = llEngine.remove(isNaN(raw) ? raw : Number(raw));
  llPlayer.load(steps, { autoplay: true });
  document.getElementById('ll-value').value = '';
});
document.getElementById('ll-traverse').addEventListener('click', () => {
  llPlayer.load(llEngine.traverse(), { autoplay: true });
});
document.getElementById('ll-reset').addEventListener('click', () => {
  llEngine = createLinkedListEngine([]);
  llPlayer.load([]);
  renderLinkedList(llSvg, null);
});
renderLinkedList(llSvg, { nodes: llEngine.snapshot(), highlight: null, newNode: null });

// ===================== CIRCULAR QUEUE MODULE =====================
let cqEngine = createCircularQueueEngine(6);
cqEngine.enqueue(40); cqEngine.enqueue(17); cqEngine.enqueue(9); // default demo state
const cqSvg = document.getElementById('cq-svg');

const cqPlayer = createStepPlayer({
  playerEl: document.getElementById('cq-player'),
  statusEl: document.getElementById('cq-status'),
  codeEl: document.getElementById('code-queue'),
  onRenderStep: (step) => renderCircularQueue(cqSvg, step),
  getDescription: (s) => s.description,
  getLine: (s) => s.line,
  getSound: (s) => {
    if (s.highlightIndex === null || s.highlightIndex === undefined) return null;
    const val = s.queue[s.highlightIndex];
    if (val === null || typeof val !== 'number') return null;
    const filled = s.queue.filter(v => typeof v === 'number');
    if (filled.length === 0) return null;
    return { type: 'tone', value: val, min: Math.min(...filled), max: Math.max(...filled) };
  },
});
allPlayers.push(cqPlayer);

document.getElementById('cq-create').addEventListener('click', () => {
  const cap = parseInt(document.getElementById('cq-capacity').value, 10);
  if (!cap || cap < 2 || cap > 10) return;
  cqEngine = createCircularQueueEngine(cap);
  cqPlayer.load([]);
  renderCircularQueue(cqSvg, cqEngine.snapshot());
  document.getElementById('cq-status').textContent = `Capacity set to ${cap}. Ready to enqueue.`;
});
document.getElementById('cq-enqueue').addEventListener('click', () => {
  const raw = document.getElementById('cq-value').value.trim();
  if (raw === '') return;
  const steps = cqEngine.enqueue(isNaN(raw) ? raw : Number(raw));
  cqPlayer.load(steps, { autoplay: true });
  document.getElementById('cq-value').value = '';
});
document.getElementById('cq-dequeue').addEventListener('click', () => {
  const steps = cqEngine.dequeue();
  cqPlayer.load(steps, { autoplay: true });
});
renderCircularQueue(cqSvg, cqEngine.snapshot());

// ===================== MERGE SORT MODULE =====================
const msSvg = document.getElementById('ms-svg');
const msDetail = document.getElementById('ms-detail');
let msSteps = [];

const msPlayer = createStepPlayer({
  playerEl: document.getElementById('ms-player'),
  statusEl: document.getElementById('ms-status'),
  codeEl: document.getElementById('code-mergesort'),
  onRenderStep: (step, steps, index) => {
    renderMergeSort(msSvg, steps, index);
    renderMergeDetail(msDetail, step);
  },
  getDescription: (s) => s.description,
  getLine: (s) => s.line,
  getSound: (s) => {
    if (s.phase !== 'compare' || s.i === undefined) return null;
    const val = s.left[s.i];
    const all = [...s.left, ...s.right];
    return { type: 'tone', value: val, min: Math.min(...all), max: Math.max(...all) };
  },
});
allPlayers.push(msPlayer);

document.getElementById('ms-run').addEventListener('click', () => {
  const raw = document.getElementById('ms-array').value.trim();
  if (raw === '') return;
  const arr = raw.split(',').map(s => Number(s.trim())).filter(n => !isNaN(n));
  if (arr.length === 0) return;
  const { steps } = mergeSortSteps(arr);
  msSteps = steps;
  msPlayer.load(steps, { autoplay: true });
});

// ===================== BINARY SEARCH MODULE =====================
const bsSvg = document.getElementById('bs-svg');

const bsPlayer = createStepPlayer({
  playerEl: document.getElementById('bs-player'),
  statusEl: document.getElementById('bs-status'),
  codeEl: document.getElementById('code-binarysearch'),
  onRenderStep: (step) => renderBinarySearch(bsSvg, step),
  getDescription: (s) => s.description,
  getLine: (s) => s.line,
  getSound: (s) => {
    if (s.found === true) return { type: 'chime', kind: 'found' };
    if (s.found === false) return { type: 'chime', kind: 'notFound' };
    if (s.mid === null || s.mid === undefined) return null;
    return { type: 'tone', value: s.array[s.mid], min: Math.min(...s.array), max: Math.max(...s.array) };
  },
});
allPlayers.push(bsPlayer);

document.getElementById('bs-run').addEventListener('click', () => {
  const rawArr = document.getElementById('bs-array').value.trim();
  const rawTarget = document.getElementById('bs-target').value.trim();
  if (rawArr === '' || rawTarget === '') return;
  const arr = rawArr.split(',').map(s => Number(s.trim())).filter(n => !isNaN(n));
  const target = Number(rawTarget);
  if (arr.length === 0 || isNaN(target)) return;
  const { steps } = binarySearchSteps(arr, target);
  bsPlayer.load(steps, { autoplay: true });
});

// ===================== BUBBLE SORT MODULE =====================
const bbSvg = document.getElementById('bb-svg');

const bbPlayer = createStepPlayer({
  playerEl: document.getElementById('bb-player'),
  statusEl: document.getElementById('bb-status'),
  codeEl: document.getElementById('code-bubblesort'),
  onRenderStep: (step) => renderBubbleSort(bbSvg, step),
  getDescription: (s) => s.description,
  getLine: (s) => s.line,
  getSound: (s) => {
    if (s.compareIndices.length !== 2) return null;
    if (s.swapped) return { type: 'chime', kind: 'swap' };
    const val = s.array[s.compareIndices[0]];
    return { type: 'tone', value: val, min: Math.min(...s.array), max: Math.max(...s.array) };
  },
});
allPlayers.push(bbPlayer);

document.getElementById('bb-run').addEventListener('click', () => {
  const raw = document.getElementById('bb-array').value.trim();
  if (raw === '') return;
  const arr = raw.split(',').map(s => Number(s.trim())).filter(n => !isNaN(n));
  if (arr.length === 0) return;
  const { steps } = bubbleSortSteps(arr);
  bbPlayer.load(steps, { autoplay: true });
});

// ===================== LINEAR SEARCH MODULE =====================
const lsSvg = document.getElementById('ls-svg');

const lsPlayer = createStepPlayer({
  playerEl: document.getElementById('ls-player'),
  statusEl: document.getElementById('ls-status'),
  codeEl: document.getElementById('code-linearsearch'),
  onRenderStep: (step) => renderLinearSearch(lsSvg, step),
  getDescription: (s) => s.description,
  getLine: (s) => s.line,
  getSound: (s) => {
    if (s.found === true) return { type: 'chime', kind: 'found' };
    if (s.found === false) return { type: 'chime', kind: 'notFound' };
    if (s.current < 0) return null;
    return { type: 'tone', value: s.array[s.current], min: Math.min(...s.array), max: Math.max(...s.array) };
  },
});
allPlayers.push(lsPlayer);

document.getElementById('ls-run').addEventListener('click', () => {
  const rawArr = document.getElementById('ls-array').value.trim();
  const rawTarget = document.getElementById('ls-target').value.trim();
  if (rawArr === '' || rawTarget === '') return;
  const arr = rawArr.split(',').map(s => Number(s.trim())).filter(n => !isNaN(n));
  const target = Number(rawTarget);
  if (arr.length === 0 || isNaN(target)) return;
  const { steps } = linearSearchSteps(arr, target);
  lsPlayer.load(steps, { autoplay: true });
});

// ===================== INSERTION SORT MODULE =====================
const isSvg = document.getElementById('is-svg');

const isPlayer = createStepPlayer({
  playerEl: document.getElementById('is-player'),
  statusEl: document.getElementById('is-status'),
  codeEl: document.getElementById('code-insertionsort'),
  onRenderStep: (step) => renderInsertionSort(isSvg, step),
  getDescription: (s) => s.description,
  getLine: (s) => s.line,
  getSound: (s) => {
    if (s.description.startsWith('Shifted.') || s.description.startsWith('Placing ')) return { type: 'chime', kind: 'swap' };
    const idx = s.compareIndex >= 0 ? s.compareIndex : s.keyIndex;
    if (idx < 0 || idx === undefined) return null;
    return { type: 'tone', value: s.array[idx], min: Math.min(...s.array), max: Math.max(...s.array) };
  },
});
allPlayers.push(isPlayer);

document.getElementById('is-run').addEventListener('click', () => {
  const raw = document.getElementById('is-array').value.trim();
  if (raw === '') return;
  const arr = raw.split(',').map(s => Number(s.trim())).filter(n => !isNaN(n));
  if (arr.length === 0) return;
  const { steps } = insertionSortSteps(arr);
  isPlayer.load(steps, { autoplay: true });
});

// ===================== SELECTION SORT MODULE =====================
const ssSvg = document.getElementById('ss-svg');

const ssPlayer = createStepPlayer({
  playerEl: document.getElementById('ss-player'),
  statusEl: document.getElementById('ss-status'),
  codeEl: document.getElementById('code-selectionsort'),
  onRenderStep: (step) => renderSelectionSort(ssSvg, step),
  getDescription: (s) => s.description,
  getLine: (s) => s.line,
  getSound: (s) => {
    if (s.description.startsWith('Swapping index')) return { type: 'chime', kind: 'swap' };
    const idx = s.compareIndex >= 0 ? s.compareIndex : s.minIndex;
    if (idx < 0 || idx === undefined) return null;
    return { type: 'tone', value: s.array[idx], min: Math.min(...s.array), max: Math.max(...s.array) };
  },
});
allPlayers.push(ssPlayer);

document.getElementById('ss-run').addEventListener('click', () => {
  const raw = document.getElementById('ss-array').value.trim();
  if (raw === '') return;
  const arr = raw.split(',').map(s => Number(s.trim())).filter(n => !isNaN(n));
  if (arr.length === 0) return;
  const { steps } = selectionSortSteps(arr);
  ssPlayer.load(steps, { autoplay: true });
});

// ===================== QUICK SORT MODULE =====================
const qsSvg = document.getElementById('qs-svg');

const qsPlayer = createStepPlayer({
  playerEl: document.getElementById('qs-player'),
  statusEl: document.getElementById('qs-status'),
  codeEl: document.getElementById('code-quicksort'),
  onRenderStep: (step) => renderQuickSort(qsSvg, step),
  getDescription: (s) => s.description,
  getLine: (s) => s.line,
  getSound: (s) => {
    if (s.description.includes('Swapping index') || s.description.startsWith('Placing pivot')) return { type: 'chime', kind: 'swap' };
    const idx = s.j !== null && s.j >= 0 ? s.j : (s.i !== null && s.i >= 0 ? s.i : -1);
    if (idx < 0) return null;
    return { type: 'tone', value: s.array[idx], min: Math.min(...s.array), max: Math.max(...s.array) };
  },
});
allPlayers.push(qsPlayer);

document.getElementById('qs-run').addEventListener('click', () => {
  const raw = document.getElementById('qs-array').value.trim();
  if (raw === '') return;
  const arr = raw.split(',').map(s => Number(s.trim())).filter(n => !isNaN(n));
  if (arr.length === 0) return;
  const { steps } = quickSortSteps(arr);
  qsPlayer.load(steps, { autoplay: true });
});

// ===================== DEFAULT PREVIEW STATES ON LOAD =====================
// Every module starts with real, non-empty example data — nothing opens blank.
{
  const arr = document.getElementById('bs-array').value.split(',').map(s => Number(s.trim()));
  const target = Number(document.getElementById('bs-target').value);
  const { steps } = binarySearchSteps(arr, target);
  bsPlayer.load(steps); // no autoplay — just shows the loaded example at step 1
}
{
  const arr = document.getElementById('bb-array').value.split(',').map(s => Number(s.trim()));
  const { steps } = bubbleSortSteps(arr);
  bbPlayer.load(steps);
}
{
  const arr = document.getElementById('ls-array').value.split(',').map(s => Number(s.trim()));
  const target = Number(document.getElementById('ls-target').value);
  const { steps } = linearSearchSteps(arr, target);
  lsPlayer.load(steps);
}
{
  const arr = document.getElementById('is-array').value.split(',').map(s => Number(s.trim()));
  const { steps } = insertionSortSteps(arr);
  isPlayer.load(steps);
}
{
  const arr = document.getElementById('ss-array').value.split(',').map(s => Number(s.trim()));
  const { steps } = selectionSortSteps(arr);
  ssPlayer.load(steps);
}
{
  const arr = document.getElementById('qs-array').value.split(',').map(s => Number(s.trim()));
  const { steps } = quickSortSteps(arr);
  qsPlayer.load(steps);
}

// ===================== STACK MODULE =====================
let stEngine = createStackEngine([10, 20, 30]);
const stSvg = document.getElementById('st-svg');

const stPlayer = createStepPlayer({
  playerEl: document.getElementById('st-player'),
  statusEl: document.getElementById('st-status'),
  codeEl: document.getElementById('code-stack'),
  onRenderStep: (step) => renderStack(stSvg, step),
  getDescription: (s) => s.description,
  getLine: (s) => s.line,
  getSound: (s) => {
    if (s.pending !== null && s.pending !== undefined) return { type: 'chime', kind: 'push' };
    if (s.description.startsWith('Removed')) return { type: 'chime', kind: 'pop' };
    if (s.highlight >= 0 && typeof s.stack[s.highlight] === 'number') {
      return { type: 'tone', value: s.stack[s.highlight], min: Math.min(...s.stack), max: Math.max(...s.stack) };
    }
    return null;
  },
});
allPlayers.push(stPlayer);

document.getElementById('st-push').addEventListener('click', () => {
  const raw = document.getElementById('st-value').value.trim();
  if (raw === '') return;
  stPlayer.load(stEngine.push(isNaN(raw) ? raw : Number(raw)), { autoplay: true });
  document.getElementById('st-value').value = '';
});
document.getElementById('st-pop').addEventListener('click', () => {
  stPlayer.load(stEngine.pop(), { autoplay: true });
});
document.getElementById('st-peek').addEventListener('click', () => {
  stPlayer.load(stEngine.peek(), { autoplay: true });
});
renderStack(stSvg, { stack: stEngine.snapshot(), highlight: -1, pending: null });

// ===================== QUEUE (simple) MODULE =====================
let sqEngine = createQueueEngine([10, 20, 30]);
const sqSvg = document.getElementById('sq-svg');

const sqPlayer = createStepPlayer({
  playerEl: document.getElementById('sq-player'),
  statusEl: document.getElementById('sq-status'),
  codeEl: document.getElementById('code-simplequeue'),
  onRenderStep: (step) => renderSimpleQueue(sqSvg, step),
  getDescription: (s) => s.description,
  getLine: (s) => s.line,
  getSound: (s) => {
    if (s.pending !== null && s.pending !== undefined) return { type: 'chime', kind: 'push' };
    if (s.description.startsWith('Removed')) return { type: 'chime', kind: 'pop' };
    if (s.highlight >= 0 && typeof s.queue[s.highlight] === 'number') {
      return { type: 'tone', value: s.queue[s.highlight], min: Math.min(...s.queue), max: Math.max(...s.queue) };
    }
    return null;
  },
});
allPlayers.push(sqPlayer);

document.getElementById('sq-enqueue').addEventListener('click', () => {
  const raw = document.getElementById('sq-value').value.trim();
  if (raw === '') return;
  sqPlayer.load(sqEngine.enqueue(isNaN(raw) ? raw : Number(raw)), { autoplay: true });
  document.getElementById('sq-value').value = '';
});
document.getElementById('sq-dequeue').addEventListener('click', () => {
  sqPlayer.load(sqEngine.dequeue(), { autoplay: true });
});
renderSimpleQueue(sqSvg, { queue: sqEngine.snapshot(), highlight: -1, pending: null });

// ===================== DOUBLY LINKED LIST MODULE =====================
let dllEngine = createDoublyLinkedListEngine([10, 20, 30]);
const dllSvg = document.getElementById('dll-svg');

const dllPlayer = createStepPlayer({
  playerEl: document.getElementById('dll-player'),
  statusEl: document.getElementById('dll-status'),
  codeEl: document.getElementById('code-doublylinkedlist'),
  onRenderStep: (step) => renderDoublyLinkedList(dllSvg, step),
  getDescription: (s) => s.description,
  getLine: (s) => s.line,
  getSound: (s) => {
    if (!s.nodes.length) return null;
    const vals = s.nodes.map(n => n.value).filter(v => typeof v === 'number');
    if (vals.length === 0) return null;
    const targetNode = s.newNode || s.nodes.find(n => n.id === s.highlight);
    if (!targetNode || typeof targetNode.value !== 'number') return null;
    return { type: 'tone', value: targetNode.value, min: Math.min(...vals), max: Math.max(...vals) };
  },
});
allPlayers.push(dllPlayer);

document.getElementById('dll-insert').addEventListener('click', () => {
  const raw = document.getElementById('dll-value').value.trim();
  if (raw === '') return;
  const position = document.getElementById('dll-position').value;
  dllPlayer.load(dllEngine.insert(isNaN(raw) ? raw : Number(raw), position), { autoplay: true });
  document.getElementById('dll-value').value = '';
});
document.getElementById('dll-delete').addEventListener('click', () => {
  const raw = document.getElementById('dll-value').value.trim();
  if (raw === '') return;
  dllPlayer.load(dllEngine.remove(isNaN(raw) ? raw : Number(raw)), { autoplay: true });
  document.getElementById('dll-value').value = '';
});
document.getElementById('dll-forward').addEventListener('click', () => {
  dllPlayer.load(dllEngine.traverseForward(), { autoplay: true });
});
document.getElementById('dll-backward').addEventListener('click', () => {
  dllPlayer.load(dllEngine.traverseBackward(), { autoplay: true });
});
document.getElementById('dll-reset').addEventListener('click', () => {
  dllEngine = createDoublyLinkedListEngine([]);
  dllPlayer.load([]);
  renderDoublyLinkedList(dllSvg, null);
});
renderDoublyLinkedList(dllSvg, { nodes: dllEngine.snapshot(), highlight: null, newNode: null });

// ===================== BINARY SEARCH TREE MODULE =====================
let bstEngine = createBSTEngine();
[50, 30, 70, 20, 40].forEach(v => bstEngine.insert(v));
const bstSvg = document.getElementById('bst-svg');

const bstPlayer = createStepPlayer({
  playerEl: document.getElementById('bst-player'),
  statusEl: document.getElementById('bst-status'),
  codeEl: document.getElementById('code-bst'),
  onRenderStep: (step) => renderBST(bstSvg, step),
  getDescription: (s) => s.description,
  getLine: (s) => s.line,
  getSound: (s) => {
    if (!s.tree) return null;
    if (s.found === true) return { type: 'chime', kind: 'found' };
    if (s.found === false) return { type: 'chime', kind: 'notFound' };
    const targetId = s.insertedId || s.currentId;
    if (!targetId) return null;
    const allVals = [];
    let targetVal = null;
    (function walk(n) {
      if (!n) return;
      allVals.push(n.value);
      if (n.id === targetId) targetVal = n.value;
      walk(n.left); walk(n.right);
    })(s.tree);
    if (targetVal === null || allVals.length === 0) return null;
    return { type: 'tone', value: targetVal, min: Math.min(...allVals), max: Math.max(...allVals) };
  },
});
allPlayers.push(bstPlayer);

document.getElementById('bst-insert').addEventListener('click', () => {
  const raw = document.getElementById('bst-value').value.trim();
  if (raw === '' || isNaN(raw)) return;
  bstPlayer.load(bstEngine.insert(Number(raw)), { autoplay: true });
  document.getElementById('bst-value').value = '';
});
document.getElementById('bst-search').addEventListener('click', () => {
  const raw = document.getElementById('bst-value').value.trim();
  if (raw === '' || isNaN(raw)) return;
  bstPlayer.load(bstEngine.search(Number(raw)), { autoplay: true });
  document.getElementById('bst-value').value = '';
});
document.getElementById('bst-reset').addEventListener('click', () => {
  bstEngine = createBSTEngine();
  bstPlayer.load([]);
  renderBST(bstSvg, null);
});
renderBST(bstSvg, { tree: bstEngine.getRoot(), currentId: null, insertedId: null, found: null });

// ===================== HEAP MODULE =====================
let hpEngine = createHeapEngine([15, 10, 8, 5, 3, 1]);
const hpSvg = document.getElementById('hp-svg');

const hpPlayer = createStepPlayer({
  playerEl: document.getElementById('hp-player'),
  statusEl: document.getElementById('hp-status'),
  codeEl: document.getElementById('code-heap'),
  onRenderStep: (step) => renderHeap(hpSvg, step, { accentVar: '--accent-heap' }),
  getDescription: (s) => s.description,
  getLine: (s) => s.line,
  getSound: (s) => {
    const heap = s.heap || [];
    if (heap.length === 0) return null;
    const idx = s.current >= 0 ? s.current : (s.compareWith >= 0 ? s.compareWith : -1);
    if (idx < 0 || idx >= heap.length) return null;
    return { type: 'tone', value: heap[idx], min: Math.min(...heap), max: Math.max(...heap) };
  },
});
allPlayers.push(hpPlayer);

document.getElementById('hp-insert').addEventListener('click', () => {
  const raw = document.getElementById('hp-value').value.trim();
  if (raw === '' || isNaN(raw)) return;
  hpPlayer.load(hpEngine.insert(Number(raw)), { autoplay: true });
  document.getElementById('hp-value').value = '';
});
document.getElementById('hp-extract').addEventListener('click', () => {
  hpPlayer.load(hpEngine.extractMax().steps, { autoplay: true });
});
document.getElementById('hp-reset').addEventListener('click', () => {
  hpEngine = createHeapEngine([]);
  hpPlayer.load([]);
  renderHeap(hpSvg, null, { accentVar: '--accent-heap' });
});
renderHeap(hpSvg, { heap: hpEngine.snapshot(), current: -1, compareWith: -1 }, { accentVar: '--accent-heap' });

// ===================== HEAP SORT MODULE =====================
const hsSvg = document.getElementById('hs-svg');

const hsPlayer = createStepPlayer({
  playerEl: document.getElementById('hs-player'),
  statusEl: document.getElementById('hs-status'),
  codeEl: document.getElementById('code-heapsort'),
  onRenderStep: (step) => renderHeap(hsSvg, step, { accentVar: '--accent-heapsort' }),
  getDescription: (s) => s.description,
  getLine: (s) => s.line,
  getSound: (s) => {
    if (s.swapped) return { type: 'chime', kind: 'swap' };
    const arr = s.array || [];
    if (arr.length === 0) return null;
    const idx = s.current >= 0 ? s.current : (s.compareWith >= 0 ? s.compareWith : -1);
    if (idx < 0 || idx >= arr.length) return null;
    return { type: 'tone', value: arr[idx], min: Math.min(...arr), max: Math.max(...arr) };
  },
});
allPlayers.push(hsPlayer);

document.getElementById('hs-run').addEventListener('click', () => {
  const raw = document.getElementById('hs-array').value.trim();
  if (raw === '') return;
  const arr = raw.split(',').map(s => Number(s.trim())).filter(n => !isNaN(n));
  if (arr.length === 0) return;
  const { steps } = heapSortSteps(arr);
  hsPlayer.load(steps, { autoplay: true });
});

// ===================== DFS MODULE =====================
const dfsSvg = document.getElementById('dfs-svg');
const dfsMatrixEl = document.getElementById('dfs-matrix');
const dfsDetailEl = document.getElementById('dfs-detail');
let dfsGraph = parseGraph(document.getElementById('dfs-edges').value);

function renderTraversalDetail(panelEl, step) {
  panelEl.innerHTML = '';
  if (!step) { panelEl.innerHTML = '<div class="detail-empty">Frontier and visit order will appear here.</div>'; return; }
  const frontier = step.stack || step.queue || [];
  const frontierLabel = step.stack ? 'stack (top \u2192 right)' : 'queue (front \u2192 left)';
  const div = document.createElement('div');
  div.innerHTML = `<div class="detail-sub"><strong>${frontierLabel}:</strong> [${frontier.join(', ') || 'empty'}]</div>
    <div class="detail-sub"><strong>visited:</strong> [${(step.visited || []).join(', ') || 'none'}]</div>
    <div class="detail-sub"><strong>order so far:</strong> ${(step.order || []).join(' \u2192 ') || '\u2014'}</div>`;
  panelEl.appendChild(div);
}

const dfsPlayer = createStepPlayer({
  playerEl: document.getElementById('dfs-player'),
  statusEl: document.getElementById('dfs-status'),
  codeEl: document.getElementById('code-dfs'),
  onRenderStep: (step) => {
    renderGraph(dfsSvg, dfsGraph, step, { accentVar: '--accent-dfs' });
    renderTraversalDetail(dfsDetailEl, step);
  },
  getDescription: (s) => s.description,
  getLine: (s) => s.line,
  getSound: (s) => {
    if (!s.current || !dfsGraph.nodes.length) return null;
    const idx = dfsGraph.nodes.indexOf(s.current);
    if (idx < 0) return null;
    return { type: 'tone', value: idx, min: 0, max: Math.max(dfsGraph.nodes.length - 1, 1), opts: { wave: 'triangle' } };
  },
});
allPlayers.push(dfsPlayer);

document.getElementById('dfs-run').addEventListener('click', () => {
  const edgeText = document.getElementById('dfs-edges').value.trim();
  const start = document.getElementById('dfs-start').value.trim();
  if (edgeText === '' || start === '') return;
  dfsGraph = parseGraph(edgeText);
  renderAdjacencyMatrix(dfsMatrixEl, dfsGraph);
  const { steps } = dfsSteps(dfsGraph, start);
  dfsPlayer.load(steps, { autoplay: true });
});
renderAdjacencyMatrix(dfsMatrixEl, dfsGraph);

// ===================== BFS MODULE =====================
const bfsSvg = document.getElementById('bfs-svg');
const bfsMatrixEl = document.getElementById('bfs-matrix');
const bfsDetailEl = document.getElementById('bfs-detail');
let bfsGraph = parseGraph(document.getElementById('bfs-edges').value);

const bfsPlayer = createStepPlayer({
  playerEl: document.getElementById('bfs-player'),
  statusEl: document.getElementById('bfs-status'),
  codeEl: document.getElementById('code-bfs'),
  onRenderStep: (step) => {
    renderGraph(bfsSvg, bfsGraph, step, { accentVar: '--accent-bfs' });
    renderTraversalDetail(bfsDetailEl, step);
  },
  getDescription: (s) => s.description,
  getLine: (s) => s.line,
  getSound: (s) => {
    if (!s.current || !bfsGraph.nodes.length) return null;
    const idx = bfsGraph.nodes.indexOf(s.current);
    if (idx < 0) return null;
    return { type: 'tone', value: idx, min: 0, max: Math.max(bfsGraph.nodes.length - 1, 1), opts: { wave: 'triangle' } };
  },
});
allPlayers.push(bfsPlayer);

document.getElementById('bfs-run').addEventListener('click', () => {
  const edgeText = document.getElementById('bfs-edges').value.trim();
  const start = document.getElementById('bfs-start').value.trim();
  if (edgeText === '' || start === '') return;
  bfsGraph = parseGraph(edgeText);
  renderAdjacencyMatrix(bfsMatrixEl, bfsGraph);
  const { steps } = bfsSteps(bfsGraph, start);
  bfsPlayer.load(steps, { autoplay: true });
});
renderAdjacencyMatrix(bfsMatrixEl, bfsGraph);

// default preview for heap sort (non-autoplay)
{
  const arr = document.getElementById('hs-array').value.split(',').map(s => Number(s.trim()));
  const { steps } = heapSortSteps(arr);
  hsPlayer.load(steps);
}

// ===================== KNAPSACK MODULE =====================
const ksTableEl = document.getElementById('ks-table');
const ksItemsEl = document.getElementById('ks-items');
let ksWeights = [], ksValues = [];

const ksPlayer = createStepPlayer({
  playerEl: document.getElementById('ks-player'),
  statusEl: document.getElementById('ks-status'),
  codeEl: document.getElementById('code-knapsack'),
  onRenderStep: (step) => renderKnapsack(ksTableEl, ksItemsEl, step, ksWeights, ksValues),
  getDescription: (s) => s.description,
  getLine: (s) => s.line,
  getSound: (s) => {
    if (s.row === undefined || s.col < 0) return null;
    const val = s.table[s.row][s.col];
    const flat = s.table.flat();
    const max = Math.max(...flat, 1);
    if (s.decision === 'take') return { type: 'chime', kind: 'found' };
    return { type: 'tone', value: val, min: 0, max, opts: { wave: 'triangle', duration: 70 } };
  },
});
allPlayers.push(ksPlayer);

document.getElementById('ks-run').addEventListener('click', () => {
  const w = document.getElementById('ks-weights').value.trim();
  const v = document.getElementById('ks-values').value.trim();
  const cap = parseInt(document.getElementById('ks-capacity').value, 10);
  if (w === '' || v === '' || isNaN(cap) || cap < 0) return;
  ksWeights = w.split(',').map(s => Number(s.trim())).filter(n => !isNaN(n));
  ksValues = v.split(',').map(s => Number(s.trim())).filter(n => !isNaN(n));
  if (ksWeights.length === 0 || ksWeights.length !== ksValues.length) return;
  const { steps } = knapsackSteps(ksWeights, ksValues, cap);
  ksPlayer.load(steps, { autoplay: true });
});

// default preview (non-autoplay)
{
  ksWeights = document.getElementById('ks-weights').value.split(',').map(s => Number(s.trim()));
  ksValues = document.getElementById('ks-values').value.split(',').map(s => Number(s.trim()));
  const cap = parseInt(document.getElementById('ks-capacity').value, 10);
  const { steps } = knapsackSteps(ksWeights, ksValues, cap);
  ksPlayer.load(steps);
}

// ===================== DIJKSTRA MODULE =====================
const dijSvg = document.getElementById('dij-svg');
const dijMatrixEl = document.getElementById('dij-matrix');
const dijDetailEl = document.getElementById('dij-detail');
let dijGraph = parseWeightedGraph(document.getElementById('dij-edges').value);

function renderDijkstraDetail(panelEl, step) {
  panelEl.innerHTML = '';
  if (!step) { panelEl.innerHTML = '<div class="detail-empty">Distances will appear here.</div>'; return; }
  const div = document.createElement('div');
  const distEntries = Object.entries(step.distances || {}).map(([k, v]) => `${k}=${v === Infinity ? '\u221e' : v}`).join(', ');
  div.innerHTML = `<div class="detail-sub"><strong>distances:</strong> ${distEntries || '\u2014'}</div>
    <div class="detail-sub"><strong>visited:</strong> [${(step.visited || []).join(', ') || 'none'}]</div>`;
  panelEl.appendChild(div);
}

const dijPlayer = createStepPlayer({
  playerEl: document.getElementById('dij-player'),
  statusEl: document.getElementById('dij-status'),
  codeEl: document.getElementById('code-dijkstra'),
  onRenderStep: (step) => {
    renderGraph(dijSvg, dijGraph, step, { accentVar: '--accent-dijkstra' });
    renderDijkstraDetail(dijDetailEl, step);
  },
  getDescription: (s) => s.description,
  getLine: (s) => s.line,
  getSound: (s) => {
    if (!s.current) return null;
    const dist = s.distances[s.current];
    if (dist === undefined || dist === Infinity) return null;
    const finite = Object.values(s.distances).filter(d => d !== Infinity);
    const max = Math.max(...finite, 1);
    return { type: 'tone', value: dist, min: 0, max, opts: { wave: 'triangle' } };
  },
});
allPlayers.push(dijPlayer);

document.getElementById('dij-run').addEventListener('click', () => {
  const edgeText = document.getElementById('dij-edges').value.trim();
  const start = document.getElementById('dij-start').value.trim();
  if (edgeText === '' || start === '') return;
  dijGraph = parseWeightedGraph(edgeText);
  renderAdjacencyMatrix(dijMatrixEl, dijGraph);
  const { steps } = dijkstraSteps(dijGraph, start);
  dijPlayer.load(steps, { autoplay: true });
});
renderAdjacencyMatrix(dijMatrixEl, dijGraph);

// ===================== RECURSION MODULE =====================
const recSvg = document.getElementById('rec-svg');

const recPlayer = createStepPlayer({
  playerEl: document.getElementById('rec-player'),
  statusEl: document.getElementById('rec-status'),
  codeEl: document.getElementById('code-recursion'),
  onRenderStep: (step) => renderRecursion(recSvg, step),
  getDescription: (s) => s.description,
  getLine: (s) => s.line,
  getSound: (s) => {
    if (s.phase === 'return') return { type: 'chime', kind: 'pop' };
    if (s.phase === 'done') return { type: 'chime', kind: 'done' };
    const frame = s.callStack.find(f => f.id === s.activeId);
    if (!frame) return null;
    return { type: 'tone', value: frame.n, min: 0, max: 10, opts: { wave: 'triangle' } };
  },
});
allPlayers.push(recPlayer);

document.getElementById('rec-run').addEventListener('click', () => {
  const raw = document.getElementById('rec-n').value.trim();
  if (raw === '' || isNaN(raw)) return;
  const n = Math.max(0, Math.min(10, Math.floor(Number(raw))));
  const { steps } = recursionSteps(n);
  recPlayer.load(steps, { autoplay: true });
});

// default preview (non-autoplay)
{
  const n = Number(document.getElementById('rec-n').value);
  const { steps } = recursionSteps(n);
  recPlayer.load(steps);
}

// ===================== FIBONACCI (RECURSIVE) MODULE =====================
const fibrSvg = document.getElementById('fibr-svg');
let fibrSteps = [];

const fibrPlayer = createStepPlayer({
  playerEl: document.getElementById('fibr-player'),
  statusEl: document.getElementById('fibr-status'),
  codeEl: document.getElementById('code-fibonaccirecursive'),
  onRenderStep: (step, steps, index) => renderFibonacciTree(fibrSvg, steps, index),
  getDescription: (s) => s.description,
  getLine: (s) => s.line,
  getSound: (s) => {
    if (s.phase === 'return' || s.phase === 'base') return { type: 'chime', kind: 'pop' };
    if (s.phase === 'done') return { type: 'chime', kind: 'done' };
    if (s.n === null || s.n === undefined) return null;
    return { type: 'tone', value: s.n, min: 0, max: 8, opts: { wave: 'triangle' } };
  },
});
allPlayers.push(fibrPlayer);

document.getElementById('fibr-run').addEventListener('click', () => {
  const raw = document.getElementById('fibr-n').value.trim();
  if (raw === '' || isNaN(raw)) return;
  const n = Math.max(0, Math.min(8, Math.floor(Number(raw))));
  const { steps } = fibonacciRecursiveSteps(n);
  fibrSteps = steps;
  fibrPlayer.load(steps, { autoplay: true });
});

{
  const n = Number(document.getElementById('fibr-n').value);
  const { steps } = fibonacciRecursiveSteps(n);
  fibrSteps = steps;
  fibrPlayer.load(steps);
}

// ===================== TOWER OF HANOI MODULE =====================
const hnSvg = document.getElementById('hn-svg');
let hnMaxDisks = Number(document.getElementById('hn-disks').value);

const hnPlayer = createStepPlayer({
  playerEl: document.getElementById('hn-player'),
  statusEl: document.getElementById('hn-status'),
  codeEl: document.getElementById('code-hanoi'),
  onRenderStep: (step) => renderHanoi(hnSvg, step, hnMaxDisks),
  getDescription: (s) => s.description,
  getLine: (s) => s.line,
  getSound: (s) => {
    if (!s.disk) return null;
    const inverted = hnMaxDisks + 1 - s.disk; // larger disk -> lower pitch
    return { type: 'tone', value: inverted, min: 1, max: hnMaxDisks, opts: { wave: 'triangle', duration: 130 } };
  },
});
allPlayers.push(hnPlayer);

document.getElementById('hn-run').addEventListener('click', () => {
  const raw = document.getElementById('hn-disks').value.trim();
  if (raw === '' || isNaN(raw)) return;
  hnMaxDisks = Math.max(1, Math.min(6, Math.floor(Number(raw))));
  const { steps } = hanoiSteps(hnMaxDisks);
  hnPlayer.load(steps, { autoplay: true });
});

{
  const { steps } = hanoiSteps(hnMaxDisks);
  hnPlayer.load(steps);
}

// ===================== FIBONACCI (DP) MODULE =====================
const fibdSvg = document.getElementById('fibd-svg');

const fibdPlayer = createStepPlayer({
  playerEl: document.getElementById('fibd-player'),
  statusEl: document.getElementById('fibd-status'),
  codeEl: document.getElementById('code-fibonaccidp'),
  onRenderStep: (step) => {
    if (!step) { fibdSvg.innerHTML = '<text x="450" y="90" fill="#7c8a9c" text-anchor="middle" font-size="14">Enter a number and press Run.</text>'; return; }
    fibdSvg.innerHTML = '';
    ensurePointerMarker(fibdSvg);
    const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent-fibonaccidp').trim();
    const cellSize = 42;
    const rightEdge = drawArrayRow(fibdSvg, step.table, {
      startX: 30, y: 80, cellSize, cellGap: 5,
      cellColorFn: (i) => {
        if (i === step.current) return { fill: accent, stroke: accent, textColor: '#0a0e13', strokeWidth: 2.5 };
        if (i === step.sourceA || i === step.sourceB) return { fill: '#131b26', stroke: '#34d399', textColor: '#e6edf3', strokeWidth: 2 };
        return { fill: '#131b26', stroke: '#2a3a4d', textColor: '#e6edf3' };
      },
    });
    const cellX = (i) => 30 + i * (cellSize + 5) + cellSize / 2;
    const labels = [];
    if (step.sourceA >= 0) labels.push({ x: cellX(step.sourceA), label: `dp[${step.sourceA}]`, color: '#34d399' });
    if (step.sourceB >= 0) labels.push({ x: cellX(step.sourceB), label: `dp[${step.sourceB}]`, color: '#34d399' });
    const maxTier = assignPointerTiers(labels, 60);
    labels.forEach(l => drawPointerArrow(fibdSvg, l.x, cellSize, 80, l.label, l.color, l.tier));
    fibdSvg.setAttribute('viewBox', `0 0 ${Math.max(rightEdge + 40, 400)} ${180 + maxTier * 30}`);
  },
  getDescription: (s) => s.description,
  getLine: (s) => s.line,
  getSound: (s) => {
    if (s.current < 0) return null;
    const val = s.table[s.current];
    const max = Math.max(...s.table, 1);
    return { type: 'tone', value: val, min: 0, max };
  },
});
allPlayers.push(fibdPlayer);

document.getElementById('fibd-run').addEventListener('click', () => {
  const raw = document.getElementById('fibd-n').value.trim();
  if (raw === '' || isNaN(raw)) return;
  const n = Math.max(0, Math.min(20, Math.floor(Number(raw))));
  const { steps } = fibDPSteps(n);
  fibdPlayer.load(steps, { autoplay: true });
});

{
  const n = Number(document.getElementById('fibd-n').value);
  const { steps } = fibDPSteps(n);
  fibdPlayer.load(steps);
}

// ===================== LCS MODULE =====================
const lcsTableEl = document.getElementById('lcs-table');

const lcsPlayer = createStepPlayer({
  playerEl: document.getElementById('lcs-player'),
  statusEl: document.getElementById('lcs-status'),
  codeEl: document.getElementById('code-lcs'),
  onRenderStep: (step) => {
    lcsTableEl.innerHTML = '';
    if (!step) { lcsTableEl.innerHTML = '<div class="detail-empty">Press Solve to build the table.</div>'; return; }
    const { table, row, col, match } = step;
    const strA = document.getElementById('lcs-a').value.trim();
    const strB = document.getElementById('lcs-b').value.trim();
    const wrap = document.createElement('div');
    wrap.style.overflowX = 'auto';
    const t = document.createElement('table');
    t.className = 'adj-matrix-table knapsack-table';

    const headRow = document.createElement('tr');
    headRow.appendChild(document.createElement('th'));
    const emptyTh = document.createElement('th'); emptyTh.textContent = '\u2205'; headRow.appendChild(emptyTh);
    for (let j = 0; j < strB.length; j++) { const th = document.createElement('th'); th.textContent = strB[j]; headRow.appendChild(th); }
    t.appendChild(headRow);

    table.forEach((rowData, i) => {
      const tr = document.createElement('tr');
      const th = document.createElement('th');
      th.textContent = i === 0 ? '\u2205' : strA[i - 1];
      tr.appendChild(th);
      rowData.forEach((val, j) => {
        const td = document.createElement('td');
        td.textContent = val;
        if (i === row && j === col) td.classList.add(match === true ? 'cell-take' : match === false ? 'cell-comparing' : 'cell-current');
        tr.appendChild(td);
      });
      t.appendChild(tr);
    });
    wrap.appendChild(t);
    lcsTableEl.appendChild(wrap);
  },
  getDescription: (s) => s.description,
  getLine: (s) => s.line,
  getSound: (s) => {
    if (s.match === true) return { type: 'chime', kind: 'found' };
    if (s.row === undefined || s.col < 0) return null;
    const val = s.table[s.row][s.col];
    const max = Math.max(...s.table.flat(), 1);
    return { type: 'tone', value: val, min: 0, max, opts: { wave: 'triangle', duration: 70 } };
  },
});
allPlayers.push(lcsPlayer);

document.getElementById('lcs-run').addEventListener('click', () => {
  const a = document.getElementById('lcs-a').value.trim();
  const b = document.getElementById('lcs-b').value.trim();
  if (a === '' || b === '') return;
  const { steps } = lcsSteps(a, b);
  lcsPlayer.load(steps, { autoplay: true });
});

{
  const a = document.getElementById('lcs-a').value.trim();
  const b = document.getElementById('lcs-b').value.trim();
  const { steps } = lcsSteps(a, b);
  lcsPlayer.load(steps);
}

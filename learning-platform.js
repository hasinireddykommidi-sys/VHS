(() => {
  'use strict';

  const CATEGORY_INFO = {
    'data-structures': {
      title: 'Data Structures',
      description: 'Learn how data is organized, connected, stored and accessed.',
      icon: '▦'
    },
    searching: {
      title: 'Searching',
      description: 'Explore techniques for finding values efficiently in collections.',
      icon: '⌕'
    },
    sorting: {
      title: 'Sorting',
      description: 'Understand how ordering data changes the way algorithms work.',
      icon: '↕'
    },
    graphs: {
      title: 'Graphs',
      description: 'Explore traversal, shortest paths and relationships between nodes.',
      icon: '◎'
    },
    'dynamic-programming': {
      title: 'Dynamic Programming',
      description: 'Break problems into overlapping subproblems and reuse their results.',
      icon: '▤'
    },
    recursion: {
      title: 'Recursion',
      description: 'Understand how problems can be solved through smaller self-similar calls.',
      icon: '↻'
    },
    quiz: {
      title: 'Practice Quiz',
      description: 'Test your understanding with step-by-step algorithm questions.',
      icon: '?'
    },
    compare: {
      title: 'Algorithm Comparison',
      description: 'Compare approaches and understand their performance trade-offs.',
      icon: '⇄'
    },
    labs: {
      title: 'Learning Labs',
      description: 'Experiment with complexity, edge cases, recursion and graph building.',
      icon: '⌘'
    }
  };

  const DIFFICULTY = {
    linkedlist: 'Easy', doublylinkedlist: 'Easy', stack: 'Easy',
    simplequeue: 'Easy', queue: 'Medium', bst: 'Medium', heap: 'Medium',
    linearsearch: 'Easy', binarysearch: 'Easy',
    bubblesort: 'Easy', insertionsort: 'Easy', selectionsort: 'Easy',
    quicksort: 'Medium', heapsort: 'Medium', mergesort: 'Medium',
    dfs: 'Medium', bfs: 'Medium', dijkstra: 'Hard',
    knapsack: 'Hard', fibonaccidp: 'Easy', lcs: 'Hard',
    recursion: 'Easy', fibonaccirecursive: 'Easy', hanoi: 'Medium',
    quiz: 'Practice', compare: 'Tool',
    playground: 'Lab', complexitylab: 'Lab', edgecases: 'Lab',
    recursiontree: 'Lab', graphbuilder: 'Lab',
    arrayops: 'Easy', hashtable: 'Medium', trie: 'Medium', dsu: 'Medium',
    kruskal: 'Medium', prim: 'Medium', bellmanford: 'Hard', topological: 'Medium',
    coinchange: 'Medium', lis: 'Medium'
  };

  const STORAGE_KEY = 'dsa-learning-progress-v1';
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  function readProgress() {
    try {
      const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return {
        explored: Array.isArray(value.explored) ? value.explored : [],
        completed: Array.isArray(value.completed) ? value.completed : [],
        activity: Array.isArray(value.activity) ? value.activity : []
      };
    } catch (error) {
      console.warn('Could not read local learning progress.', error);
      return { explored: [], completed: [] };
    }
  }

  let progress = readProgress();
  let currentModule = $('.tab.active')?.dataset.module || null;
  let currentCategory = $('.category-tab.active')?.dataset.category || 'data-structures';

  function recordActivity(moduleId, action) {
    if (!moduleId) return;
    progress.activity = Array.isArray(progress.activity) ? progress.activity : [];
    progress.activity.unshift({ moduleId, action, at: new Date().toISOString() });
    progress.activity = progress.activity.slice(0, 80);
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
      window.dispatchEvent(new CustomEvent('vhs:progress-updated'));
    } catch (error) {
      console.warn('Could not save local learning progress.', error);
    }
  }

  function visibleTabs(category) {
    return $$('.tab').filter(tab => tab.dataset.category === category);
  }

  function updateOverview() {
    const info = CATEGORY_INFO[currentCategory] || CATEGORY_INFO['data-structures'];
    const topics = visibleTabs(currentCategory);
    const explored = topics.filter(tab => progress.explored.includes(tab.dataset.module)).length;
    const completed = topics.filter(tab => progress.completed.includes(tab.dataset.module)).length;
    const percent = topics.length ? Math.round((completed / topics.length) * 100) : 0;

    $('#learningCategoryTitle').textContent = info.title;
    $('#learningCategoryDescription').textContent = info.description;
    $('#learningTopicCount').textContent = `${topics.length} ${topics.length === 1 ? 'topic' : 'topics'}`;
    $('#learningCategoryProgress').textContent = `${completed} completed`;
    $('#learningProgressPercent').textContent = `${percent}%`;
    $('#learningProgressFill').style.width = `${percent}%`;
    $('#learningExploredCount').textContent = `${explored} explored`;

    const completeButton = $('#markTopicComplete');
    const isCompleted = currentModule && progress.completed.includes(currentModule);
    completeButton.disabled = !currentModule || !topics.some(tab => tab.dataset.module === currentModule);
    completeButton.textContent = isCompleted ? 'Completed ✓' : 'Mark topic complete';
    completeButton.classList.toggle('is-complete', Boolean(isCompleted));

    topics.forEach(tab => {
      tab.classList.toggle('is-explored', progress.explored.includes(tab.dataset.module));
      tab.classList.toggle('is-completed', progress.completed.includes(tab.dataset.module));
      const badge = $('.topic-progress-badge', tab);
      if (badge) {
        badge.textContent = progress.completed.includes(tab.dataset.module)
          ? 'Completed'
          : progress.explored.includes(tab.dataset.module) ? 'Explored' : 'Not started';
        badge.classList.toggle('is-done', progress.completed.includes(tab.dataset.module));
        badge.classList.toggle('is-started', progress.explored.includes(tab.dataset.module) && !progress.completed.includes(tab.dataset.module));
      }
    });

    const activeTab = currentModule ? $(`.tab[data-module="${CSS.escape(currentModule)}"]`) : null;
    if (activeTab) {
      completeButton.disabled = false;
    }
  }

  function decorateAlgorithmCards() {
    $$('.tab').forEach(tab => {
      const moduleId = tab.dataset.module;
      const difficulty = DIFFICULTY[moduleId] || 'Topic';
      tab.dataset.difficulty = difficulty.toLowerCase();
      if (!$('.topic-difficulty', tab)) {
        const difficultyEl = document.createElement('span');
        difficultyEl.className = `topic-difficulty difficulty-${difficulty.toLowerCase()}`;
        difficultyEl.textContent = difficulty;
        tab.appendChild(difficultyEl);
      }
      if (!$('.topic-progress-badge', tab)) {
        const progressEl = document.createElement('span');
        progressEl.className = 'topic-progress-badge';
        progressEl.textContent = 'Not started';
        tab.appendChild(progressEl);
      }
      tab.setAttribute('aria-label', `${tab.textContent.trim()}, ${difficulty}`);
    });
  }

  function openCategory(category) {
    if (!CATEGORY_INFO[category]) return;
    currentCategory = category;
    const topics = visibleTabs(category);
    if (currentModule && !topics.some(tab => tab.dataset.module === currentModule)) {
      currentModule = topics[0]?.dataset.module || null;
    }
    updateOverview();
  }

  function openModule(detail) {
    if (!detail?.moduleId) return;
    currentModule = detail.moduleId;
    currentCategory = detail.category || currentCategory;
    if (!progress.explored.includes(currentModule)) {
      progress.explored.push(currentModule);
      recordActivity(currentModule, 'explored');
      saveProgress();
    }
    updateOverview();
  }

  $('#markTopicComplete')?.addEventListener('click', () => {
    if (!currentModule) return;
    if (!progress.completed.includes(currentModule)) {
      progress.completed.push(currentModule);
      if (!progress.explored.includes(currentModule)) progress.explored.push(currentModule);
      recordActivity(currentModule, 'completed');
    } else {
      progress.completed = progress.completed.filter(id => id !== currentModule);
      recordActivity(currentModule, 'reopened');
    }
    saveProgress();
    updateOverview();
  });

  window.addEventListener('dsa:category-open', event => openCategory(event.detail?.category));
  window.addEventListener('dsa:module-open', event => openModule(event.detail));

  decorateAlgorithmCards();
  // Existing category switching initializes the active module before this script runs.
  openCategory(currentCategory);
  // Do not count the default module as explored before the learner opens it.
})();

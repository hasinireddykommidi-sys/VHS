(() => {
  'use strict';

  const STORAGE_KEY = 'dsa-learning-progress-v1';
  const CATEGORY_ORDER = [
    ['data-structures', 'Data Structures', '▦', 'Learn the structures used to store and organize information.'],
    ['searching', 'Searching Algorithms', '⌕', 'Find values efficiently in collections of data.'],
    ['sorting', 'Sorting Algorithms', '↕', 'Arrange data and understand different sorting strategies.'],
    ['graphs', 'Graph Algorithms', '◎', 'Explore traversal and shortest-path techniques.'],
    ['dynamic-programming', 'Dynamic Programming', '▤', 'Solve problems by reusing results of smaller subproblems.'],
    ['recursion', 'Recursion', '↻', 'Understand problems that break down into smaller calls.']
  ];
  const PRACTICE_GROUP = {
    id: 'practice',
    title: 'Practice & Learning Labs',
    icon: '⌘',
    description: 'Test your knowledge and experiment with algorithm behavior.',
    sourceCategories: ['quiz', 'compare', 'labs']
  };
  // These supplemental algorithms are first-class dashboard entries, not
  // nested under Data Structures, Graphs, or Dynamic Programming.
  const STANDALONE_TOPICS = [
    ['arrayops', 'Array Operations', '▤', 'Explore array access, updates, insertion and deletion.'],
    ['hashtable', 'Hash Table', '⌗', 'Understand hashing, collisions and probing.'],
    ['trie', 'Trie', '⌘', 'Explore prefix-based string storage and lookup.'],
    ['dsu', 'Disjoint Set Union', '⛓', 'Understand Find and Union operations across sets.'],
    ['kruskal', "Kruskal's Algorithm", '◎', 'Build a minimum spanning tree by selecting low-weight edges.'],
    ['prim', "Prim's Algorithm", '◉', 'Grow a minimum spanning tree from a starting vertex.'],
    ['bellmanford', 'Bellman-Ford', '⇢', 'Find shortest paths while handling negative edge weights.'],
    ['topological', 'Topological Sort', '↗', 'Order vertices in a directed acyclic graph.'],
    ['coinchange', 'Coin Change', '▦', 'Solve a coin selection problem using dynamic programming.'],
    ['lis', 'Longest Increasing Subsequence', '↗', 'Find the longest increasing subsequence in a sequence.']
  ];
  // Canonical labels prevent legacy navigation badges/status text from leaking
  // into the topic list (for example: "Linked ListEasyExplored").
  const MODULE_LABELS = {
    linkedlist: 'Linked List',
    doublylinkedlist: 'Doubly Linked List',
    stack: 'Stack',
    simplequeue: 'Queue',
    queue: 'Circular Queue',
    bst: 'Binary Search Tree',
    heap: 'Heap',
    linearsearch: 'Linear Search',
    binarysearch: 'Binary Search',
    bubblesort: 'Bubble Sort',
    insertionsort: 'Insertion Sort',
    selectionsort: 'Selection Sort',
    quicksort: 'Quick Sort',
    heapsort: 'Heap Sort',
    mergesort: 'Merge Sort',
    dfs: 'DFS',
    bfs: 'BFS',
    dijkstra: 'Dijkstra',
    knapsack: 'Knapsack',
    fibonaccidp: 'Fibonacci (DP)',
    lcs: 'Longest Common Subsequence',
    recursion: 'Factorial (Recursion)',
    fibonaccirecursive: 'Fibonacci (Recursion)',
    hanoi: 'Tower of Hanoi',
    quiz: 'Predict Next Step',
    compare: 'Algorithm Comparison',
    playground: 'Algorithm Playground',
    complexitylab: 'Complexity Lab',
    edgecases: 'Edge Case Lab',
    recursiontree: 'Recursion Tree',
    graphbuilder: 'Graph Builder',
    arrayops: 'Array Operations',
    hashtable: 'Hash Table',
    trie: 'Trie',
    dsu: 'Disjoint Set Union',
    kruskal: "Kruskal's Algorithm",
    prim: "Prim's Algorithm",
    bellmanford: 'Bellman-Ford',
    topological: 'Topological Sort',
    coinchange: 'Coin Change',
    lis: 'Longest Increasing Subsequence'
  };

  // LeetCode practice is embedded inside the matching Learning topics.
  // Each entry is [problem title, difficulty, canonical LeetCode slug].
  const LEETCODE_BY_GROUP = {
    'data-structures': [
      ['Design Linked List', 'Medium', 'design-linked-list'], ['Implement Stack using Queues', 'Easy', 'implement-stack-using-queues'],
      ['Implement Queue using Stacks', 'Easy', 'implement-queue-using-stacks'], ['Binary Tree Inorder Traversal', 'Easy', 'binary-tree-inorder-traversal'],
      ['Validate Binary Search Tree', 'Medium', 'validate-binary-search-tree'], ['Kth Largest Element in an Array', 'Medium', 'kth-largest-element-in-an-array']
    ],
    searching: [
      ['Binary Search', 'Easy', 'binary-search'], ['Search Insert Position', 'Easy', 'search-insert-position'],
      ['Find First and Last Position of Element in Sorted Array', 'Medium', 'find-first-and-last-position-of-element-in-sorted-array'],
      ['Search in Rotated Sorted Array', 'Medium', 'search-in-rotated-sorted-array'], ['Find Peak Element', 'Medium', 'find-peak-element']
    ],
    sorting: [
      ['Sort an Array', 'Medium', 'sort-an-array'], ['Sort Colors', 'Medium', 'sort-colors'],
      ['Merge Intervals', 'Medium', 'merge-intervals'], ['Largest Number', 'Medium', 'largest-number']
    ],
    graphs: [
      ['Number of Islands', 'Medium', 'number-of-islands'], ['Clone Graph', 'Medium', 'clone-graph'],
      ['Course Schedule', 'Medium', 'course-schedule'], ['Rotting Oranges', 'Medium', 'rotting-oranges'],
      ['Network Delay Time', 'Medium', 'network-delay-time'], ['Min Cost to Connect All Points', 'Medium', 'min-cost-to-connect-all-points']
    ],
    'dynamic-programming': [
      ['Climbing Stairs', 'Easy', 'climbing-stairs'], ['House Robber', 'Medium', 'house-robber'],
      ['Coin Change', 'Medium', 'coin-change'], ['Longest Increasing Subsequence', 'Medium', 'longest-increasing-subsequence'],
      ['Unique Paths', 'Medium', 'unique-paths'], ['Longest Common Subsequence', 'Medium', 'longest-common-subsequence']
    ],
    recursion: [
      ['Pow(x, n)', 'Medium', 'powx-n'], ['Subsets', 'Medium', 'subsets'],
      ['Permutations', 'Medium', 'permutations'], ['Combination Sum', 'Medium', 'combination-sum'],
      ['Generate Parentheses', 'Medium', 'generate-parentheses']
    ],
    'topic-arrayops': [
      ['Two Sum', 'Easy', 'two-sum'], ['Best Time to Buy and Sell Stock', 'Easy', 'best-time-to-buy-and-sell-stock'],
      ['Product of Array Except Self', 'Medium', 'product-of-array-except-self'], ['Maximum Subarray', 'Medium', 'maximum-subarray']
    ],
    'topic-hashtable': [
      ['Contains Duplicate', 'Easy', 'contains-duplicate'], ['Valid Anagram', 'Easy', 'valid-anagram'],
      ['Group Anagrams', 'Medium', 'group-anagrams'], ['Top K Frequent Elements', 'Medium', 'top-k-frequent-elements']
    ],
    'topic-trie': [
      ['Implement Trie (Prefix Tree)', 'Medium', 'implement-trie-prefix-tree'], ['Design Add and Search Words Data Structure', 'Medium', 'design-add-and-search-words-data-structure'],
      ['Word Search II', 'Hard', 'word-search-ii']
    ],
    'topic-dsu': [
      ['Number of Provinces', 'Medium', 'number-of-provinces'], ['Redundant Connection', 'Medium', 'redundant-connection'],
      ['Accounts Merge', 'Medium', 'accounts-merge']
    ],
    'topic-kruskal': [
      ['Min Cost to Connect All Points', 'Medium', 'min-cost-to-connect-all-points'], ['Connecting Cities With Minimum Cost', 'Medium', 'connecting-cities-with-minimum-cost']
    ],
    'topic-prim': [
      ['Min Cost to Connect All Points', 'Medium', 'min-cost-to-connect-all-points'], ['Optimize Water Distribution in a Village', 'Hard', 'optimize-water-distribution-in-a-village']
    ],
    'topic-bellmanford': [
      ['Cheapest Flights Within K Stops', 'Medium', 'cheapest-flights-within-k-stops'], ['Network Delay Time', 'Medium', 'network-delay-time']
    ],
    'topic-topological': [
      ['Course Schedule', 'Medium', 'course-schedule'], ['Course Schedule II', 'Medium', 'course-schedule-ii'],
      ['Alien Dictionary', 'Hard', 'alien-dictionary']
    ],
    'topic-coinchange': [
      ['Coin Change', 'Medium', 'coin-change'], ['Coin Change II', 'Medium', 'coin-change-ii']
    ],
    'topic-lis': [
      ['Longest Increasing Subsequence', 'Medium', 'longest-increasing-subsequence'], ['Number of Longest Increasing Subsequence', 'Medium', 'number-of-longest-increasing-subsequence']
    ]
  };
  const ROADMAP_STORAGE_KEY = 'vhs-learning-topic-leetcode-completed-v1';

  function readRoadmapCompleted() {
    try { const value = JSON.parse(localStorage.getItem(ROADMAP_STORAGE_KEY) || '[]'); return new Set(Array.isArray(value) ? value : []); }
    catch { return new Set(); }
  }

  function createLeetCodeTable(groupId) {
    const problems = LEETCODE_BY_GROUP[groupId];
    if (!problems || !problems.length) return null;
    const completed = readRoadmapCompleted();
    const section = document.createElement('section');
    section.className = 'vhs-topic-leetcode';
    section.style.display = 'block';
    section.style.width = '100%';
    section.setAttribute('aria-label', `LeetCode problems for ${groupId}`);
    const heading = document.createElement('div');
    heading.className = 'vhs-topic-leetcode-heading';
    const title = document.createElement('strong');
    title.textContent = 'Related LeetCode Problems';
    const count = document.createElement('small');
    count.textContent = `${problems.filter((_, i) => completed.has(`${groupId}:${i}`)).length}/${problems.length} completed`;
    heading.append(title, count);
    const table = document.createElement('table');
    table.className = 'vhs-topic-leetcode-table';
    table.style.display = 'table';
    table.style.width = '100%';
    table.innerHTML = '<thead><tr><th scope="col"></th><th scope="col">Problem</th><th scope="col">Difficulty</th><th scope="col">LeetCode</th></tr></thead>';
    const tbody = document.createElement('tbody');
    problems.forEach(([name, difficulty, slug], index) => {
      const key = `${groupId}:${index}`;
      const row = document.createElement('tr');
      const checkCell = document.createElement('td');
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox'; checkbox.checked = completed.has(key);
      checkbox.setAttribute('aria-label', `Mark ${name} completed`);
      checkbox.addEventListener('change', () => {
        const latest = readRoadmapCompleted(); checkbox.checked ? latest.add(key) : latest.delete(key);
        localStorage.setItem(ROADMAP_STORAGE_KEY, JSON.stringify([...latest]));
        window.VHS_RENDER_DASHBOARD?.();
      });
      checkCell.appendChild(checkbox);
      const nameCell = document.createElement('td'); nameCell.textContent = name;
      if (completed.has(key)) nameCell.className = 'is-completed';
      const difficultyCell = document.createElement('td');
      const badge = document.createElement('span'); badge.className = `vhs-roadmap-difficulty difficulty-${difficulty.toLowerCase()}`; badge.textContent = difficulty;
      difficultyCell.appendChild(badge);
      const linkCell = document.createElement('td');
      const link = document.createElement('a'); link.className = 'vhs-roadmap-leetcode-link';
      link.href = `https://leetcode.com/problems/${slug}/`; link.target = '_blank'; link.rel = 'noopener noreferrer';
      link.textContent = 'Open ↗'; link.title = `Open ${name} on LeetCode`; link.setAttribute('aria-label', `Open ${name} on LeetCode`);
      linkCell.appendChild(link); row.append(checkCell, nameCell, difficultyCell, linkCell); tbody.appendChild(row);
    });
    table.appendChild(tbody); section.append(heading, table); return section;
  }

  const DIFFICULTY = {
    linkedlist:'Easy', doublylinkedlist:'Easy', stack:'Easy', simplequeue:'Easy',
    queue:'Medium', bst:'Medium', heap:'Medium',
    linearsearch:'Easy', binarysearch:'Easy',
    bubblesort:'Easy', insertionsort:'Easy', selectionsort:'Easy',
    quicksort:'Medium', heapsort:'Medium', mergesort:'Medium',
    dfs:'Medium', bfs:'Medium', dijkstra:'Hard',
    knapsack:'Hard', fibonaccidp:'Easy', lcs:'Hard',
    recursion:'Easy', fibonaccirecursive:'Easy', hanoi:'Medium',
    quiz:'Practice', compare:'Tool', playground:'Lab', complexitylab:'Lab',
    edgecases:'Lab', recursiontree:'Lab', graphbuilder:'Lab',
    arrayops:'Easy', hashtable:'Medium', trie:'Medium', dsu:'Medium',
    kruskal:'Medium', prim:'Medium', bellmanford:'Hard', topological:'Medium',
    coinchange:'Medium', lis:'Medium'
  };

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  function readProgress() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return {
        explored: Array.isArray(saved.explored) ? saved.explored : [],
        completed: Array.isArray(saved.completed) ? saved.completed : [],
        activity: Array.isArray(saved.activity) ? saved.activity : []
      };
    } catch {
      return { explored: [], completed: [] };
    }
  }

  function getGroups() {
    const allTabs = $$('.tab');
    const standaloneIds = new Set(STANDALONE_TOPICS.map(([moduleId]) => moduleId));
    const groups = CATEGORY_ORDER.map(([id, title, icon, description]) => ({
      id, title, icon, description,
      tabs: allTabs.filter(tab => tab.dataset.category === id && !standaloneIds.has(tab.dataset.module))
    }));
    STANDALONE_TOPICS.forEach(([moduleId, title, icon, description]) => {
      const tab = allTabs.find(item => item.dataset.module === moduleId);
      if (tab) groups.push({ id: `topic-${moduleId}`, title, icon, description, tabs: [tab], standalone: true });
    });
    groups.push({
      ...PRACTICE_GROUP,
      tabs: allTabs.filter(tab => PRACTICE_GROUP.sourceCategories.includes(tab.dataset.category))
    });
    return groups.filter(group => group.tabs.length);
  }

  function progressFor(tabs) {
    const progress = readProgress();
    const completed = tabs.filter(tab => progress.completed.includes(tab.dataset.module)).length;
    const explored = tabs.filter(tab => progress.explored.includes(tab.dataset.module)).length;
    return { completed, explored, total: tabs.length, percent: tabs.length ? Math.round(completed / tabs.length * 100) : 0 };
  }
function renderDetailedProgress(groups, allTabs) {
  const host = document.getElementById('vhsDetailedProgress');
  if (!host) return;

  const saved = readProgress();
  const completed = new Set(saved.completed);
  const explored = new Set(saved.explored);
  const total = allTabs.length;

  // Count only modules that exist in the current dashboard.
  const completedCount = allTabs.filter(tab =>
    completed.has(tab.dataset.module)
  ).length;

  const exploredCount = allTabs.filter(tab =>
    explored.has(tab.dataset.module)
  ).length;

  const remaining = Math.max(0, total - completedCount);

  const leetcodeTotal = Object.values(LEETCODE_BY_GROUP)
    .reduce((sum, list) => sum + list.length, 0);

  const lcDone = readRoadmapCompleted().size;
  const activity = (saved.activity || []).slice(0, 5);
  const labels = Object.fromEntries(Object.entries(MODULE_LABELS));

  const categoryRows = groups
    .filter(g => !g.standalone && g.id !== 'practice')
    .map(group => {
      const done = group.tabs.filter(tab =>
        completed.has(tab.dataset.module)
      ).length;

      const pct = group.tabs.length
        ? Math.round(done / group.tabs.length * 100)
        : 0;

      return `
        <div class="vhs-detail-category">
          <div>
            <span>${group.title}</span>
            <strong>${done}/${group.tabs.length}</strong>
          </div>
          <div class="vhs-detail-track">
            <span style="width:${pct}%"></span>
          </div>
        </div>`;
    }).join('');

  const activityRows = activity.length
    ? activity.map(entry => {
        const title = labels[entry.moduleId] || entry.moduleId;

        const when = entry.at
          ? new Date(entry.at).toLocaleString([], {
              month: 'short',
              day: 'numeric',
              hour: 'numeric',
              minute: '2-digit'
            })
          : '';

        const action = entry.action === 'completed'
          ? 'Completed'
          : entry.action === 'reopened'
            ? 'Reopened'
            : 'Started exploring';

        return `
          <li>
            <span class="vhs-activity-dot"></span>
            <div>
              <strong>${title}</strong>
              <small>${action} · ${when}</small>
            </div>
          </li>`;
      }).join('')
    : '<li class="vhs-activity-empty">Your learning activity will appear here as you explore topics.</li>';

  host.innerHTML = `
    <div class="vhs-detail-topline">
      <div>
        <span class="vhs-progress-label">LEARNING OVERVIEW</span>
        <h2>Detailed progress</h2>
        <p>Track completed algorithms, explored topics, remaining work and LeetCode practice.</p>
      </div>
      <span class="vhs-detail-saved">Saved on this device</span>
    </div>

    <div class="vhs-detail-stats">
      <article>
        <small>Completed</small>
        <strong id="vhsDetailCompleted">${completedCount}</strong>
        <span id="vhsDetailCompletedTotal">of ${total} algorithms</span>
      </article>

      <article>
        <small>Explored</small>
        <strong id="vhsDetailExplored">${exploredCount}</strong>
        <span>topics opened</span>
      </article>

      <article>
        <small>Remaining</small>
        <strong id="vhsDetailRemaining">${remaining}</strong>
        <span>to complete</span>
      </article>

      <article>
        <small>LeetCode</small>
        <strong id="vhsDetailLeetCode">${lcDone}</strong>
        <span id="vhsDetailLeetCodeTotal">of ${leetcodeTotal} marked done</span>
      </article>
    </div>

    <div class="vhs-detail-columns">
      <section>
        <h3>Progress by category</h3>
        <div class="vhs-detail-categories" id="vhsDetailCategories">
          ${categoryRows}
        </div>
      </section>

      <section>
        <h3>Recent activity</h3>
        <ul class="vhs-detail-activity" id="vhsDetailActivity">
          ${activityRows}
        </ul>
      </section>
    </div>`;
}

  function renderDashboard() {
    const container = $('#vhsTopicAccordion');
    if (!container) return;
    const groups = getGroups();
    const allTabs = groups.flatMap(group => group.tabs);
    const overall = progressFor(allTabs);

    $('#vhsOverallPercent').textContent = `${overall.percent}%`;
    $('#vhsOverallFill').style.width = `${overall.percent}%`;
    $('#vhsOverallCount').textContent = `${overall.completed} of ${overall.total} algorithms completed`;
    // Ensure the detailed progress host exists even if an older HTML shell is used.
    let progressHost = document.getElementById('vhsDetailedProgress');
    if (!progressHost) {
      progressHost = document.createElement('section');
      progressHost.id = 'vhsDetailedProgress';
      progressHost.className = 'vhs-detailed-progress';
      progressHost.setAttribute('aria-live', 'polite');
      progressHost.setAttribute('aria-label', 'Detailed learning progress');
      const roadmap = document.querySelector('.vhs-roadmap-layout');
      if (roadmap && roadmap.parentNode) roadmap.parentNode.insertBefore(progressHost, roadmap);
      else container.parentNode.insertBefore(progressHost, container);
    }

    container.innerHTML = '';
    groups.forEach(group => {
      const stats = progressFor(group.tabs);
      const details = document.createElement('details');
      details.className = 'vhs-topic-group';
      details.dataset.group = group.id;

      const summary = document.createElement('summary');
      summary.className = 'vhs-topic-summary';
      summary.innerHTML = `
        <span class="vhs-topic-icon" aria-hidden="true">${group.icon}</span>
        <span class="vhs-topic-title-wrap">
          <strong class="vhs-topic-title"></strong>
          <small class="vhs-topic-description"></small>
        </span>
        <span class="vhs-topic-progress">
          <span class="vhs-topic-progress-track"><span style="width:${stats.percent}%"></span></span>
          <small>${stats.completed}/${stats.total}</small>
        </span>
        <span class="vhs-chevron" aria-hidden="true">›</span>`;
      $('.vhs-topic-title', summary).textContent = group.title;
      $('.vhs-topic-description', summary).textContent = group.description;

      if (group.standalone) {
        const topicTab = group.tabs[0];
        details.classList.add('vhs-standalone-topic');
        const content = document.createElement('div');
        content.className = 'vhs-topic-content';
        const launch = document.createElement('button');
        launch.type = 'button'; launch.className = 'vhs-algorithm-item';
        launch.innerHTML = '<span class="vhs-algorithm-status" aria-hidden="true">▶</span><span class="vhs-algorithm-name"></span><span class="vhs-difficulty"></span><span class="vhs-algorithm-state">Open visualizer</span>';
        $('.vhs-algorithm-name', launch).textContent = `Open ${group.title} visualizer`;
        $('.vhs-difficulty', launch).textContent = DIFFICULTY[topicTab.dataset.module] || 'Topic';
        launch.addEventListener('click', () => openAlgorithm(topicTab.dataset.module, topicTab.dataset.category, group.title));
        content.appendChild(launch);
        const leetcode = createLeetCodeTable(group.id);
        if (leetcode) content.appendChild(leetcode);
        details.append(summary, content);
        container.appendChild(details);
        return;
      }

      const content = document.createElement('div');
      content.className = 'vhs-topic-content';
      group.tabs.forEach(tab => {
        const id = tab.dataset.module;
        const name = MODULE_LABELS[id] || tab.getAttribute('aria-label') || tab.textContent.trim();
        const progress = readProgress();
        const completed = progress.completed.includes(id);
        const explored = progress.explored.includes(id);
        const difficulty = DIFFICULTY[id] || 'Topic';

        const item = document.createElement('button');
        item.type = 'button';
        item.className = 'vhs-algorithm-item';
        item.dataset.module = id;
        item.dataset.category = tab.dataset.category;
        item.classList.toggle('is-completed', completed);
        item.classList.toggle('is-explored', explored);
        item.innerHTML = `
          <span class="vhs-algorithm-status" aria-hidden="true">${completed ? '✓' : explored ? '◷' : '○'}</span>
          <span class="vhs-algorithm-name"></span>
          <span class="vhs-difficulty vhs-difficulty-${difficulty.toLowerCase()}"></span>
          <span class="vhs-algorithm-state"></span>`;
        $('.vhs-algorithm-name', item).textContent = name;
        $('.vhs-difficulty', item).textContent = difficulty;
        $('.vhs-algorithm-state', item).textContent = completed ? 'Completed' : explored ? 'Explored' : 'Not started';
        item.addEventListener('click', () => openAlgorithm(id, tab.dataset.category, name));
        content.appendChild(item);
      });

      // The category quiz is deliberately the final subtopic in this category.
      if (CATEGORY_ORDER.some(([categoryId]) => categoryId === group.id)) {
        const quizItem = document.createElement('button');
        quizItem.type = 'button';
        quizItem.className = 'vhs-algorithm-item vhs-category-quiz-subtopic';
        quizItem.dataset.categoryQuiz = group.id;
        const saved = (() => { try { return JSON.parse(localStorage.getItem('vhs-category-quiz-results-v1') || '{}')[group.id]; } catch { return null; } })();
        quizItem.innerHTML = `<span class="vhs-algorithm-status" aria-hidden="true">?</span><span class="vhs-algorithm-name">Category Quiz</span><span class="vhs-difficulty vhs-difficulty-practice">Assessment</span><span class="vhs-algorithm-state">${saved ? `Last score: ${saved.percent}%` : 'Not attempted'}</span>`;
        quizItem.addEventListener('click', () => window.dispatchEvent(new CustomEvent('vhs:start-category-quiz', { detail: { category: group.id, anchor: quizItem } })));
        content.appendChild(quizItem);
      }

      const leetcode = createLeetCodeTable(group.id);
      if (leetcode) content.appendChild(leetcode);
      details.append(summary, content);
      container.appendChild(details);
    });
    // Render after the topic DOM is rebuilt so the dashboard and its detail panel
    // always refresh together. Keep a visible fallback if a storage read fails.
    try {
      renderDetailedProgress(groups, allTabs);
      progressHost.hidden = false;
      progressHost.style.display = 'block';
    } catch (error) {
      console.error('[VHS] Detailed progress render failed:', error);
      progressHost.hidden = false;
      progressHost.style.display = 'block';
      progressHost.innerHTML = '<h2>Detailed progress</h2><p>Progress summary is temporarily unavailable. Refresh the page to try again.</p>';
    }
    window.dispatchEvent(new CustomEvent('vhs:dashboard-rendered'));
  }

  function openAlgorithm(moduleId, category, title) {
    const categoryTab = $(`.category-tab[data-category="${CSS.escape(category)}"]`);
    const moduleTab = $(`.tab[data-module="${CSS.escape(moduleId)}"]`);
    if (!categoryTab || !moduleTab) return;

    // The legacy navigation is retained as the controller for the original visualizer.
    window.VHS_DASHBOARD_NAVIGATING = true;
    categoryTab.click();
    window.VHS_DASHBOARD_NAVIGATING = false;
    moduleTab.click();

    $('#vhsBreadcrumbCategory').textContent =
      getGroups().find(group => group.tabs.some(tab => tab.dataset.module === moduleId))?.title || 'Learning';
    $('#vhsBreadcrumbAlgorithm').textContent = title;
    $('#vhsDashboard').hidden = true;
    $('#vhsVisualizerToolbar').hidden = false;
    document.body.classList.add('vhs-visualizer-open');
    window.scrollTo({ top: 0, behavior: 'instant' });
    updateCompleteButton();
  }

  function updateCompleteButton() {
    const active = $('.tab.active');
    if (!active) return;
    const completed = readProgress().completed.includes(active.dataset.module);
    const button = $('#vhsMarkComplete');
    button.textContent = completed ? 'Completed ✓' : 'Mark as completed';
    button.classList.toggle('is-complete', completed);
    button.setAttribute('aria-pressed', String(completed));
  }

  function returnToTopics() {
    // Leaving an algorithm must cancel every active player and narration.
    window.stopAllPlayback?.();
    $('#vhsDashboard').hidden = false;
    $('#vhsVisualizerToolbar').hidden = true;
    document.body.classList.remove('vhs-visualizer-open');
    renderDashboard();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  $('#vhsBackToTopics')?.addEventListener('click', returnToTopics);
  $('#vhsMarkComplete')?.addEventListener('click', () => {
    // The existing learning-platform module owns the progress state and persistence.
    // Reuse it so the dashboard and the future Firestore adapter share one path.
    const legacyComplete = $('#markTopicComplete');
    if (legacyComplete && !legacyComplete.disabled) legacyComplete.click();
    updateCompleteButton();
  });

  window.addEventListener('dsa:module-open', updateCompleteButton);
  window.addEventListener('storage', renderDashboard);
  window.addEventListener('vhs:progress-updated', renderDashboard);
  window.addEventListener('vhs:extra-topics-ready', renderDashboard);
  window.VHS_RENDER_DASHBOARD = renderDashboard;
  // Initial render plus a post-auth render prevents a blank panel when the
  // dashboard was hidden during initial script execution.
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderDashboard, { once: true });
  }
  renderDashboard();
  window.addEventListener('vhs:dashboard-visible', () => {
    requestAnimationFrame(renderDashboard);
  });
})();

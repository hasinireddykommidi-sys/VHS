(() => {
  'use strict';
  const PROGRESS_KEY = 'dsa-learning-progress-v1';
  const LEETCODE_KEY = 'vhs-learning-topic-leetcode-completed-v1';
  const CATEGORIES = [
    ['data-structures', 'Data Structures'],
    ['searching', 'Searching Algorithms'],
    ['sorting', 'Sorting Algorithms'],
    ['graphs', 'Graph Algorithms'],
    ['dynamic-programming', 'Dynamic Programming'],
    ['recursion', 'Recursion']
  ];
  const $ = id => document.getElementById(id);
  const read = (key, fallback) => {
    try { const value = JSON.parse(localStorage.getItem(key) || 'null'); return value ?? fallback; }
    catch (_) { return fallback; }
  };
  function refresh() {
    const host = $('vhsDetailedProgress');
    if (!host) return;
    const progress = read(PROGRESS_KEY, {});
    const completed = Array.isArray(progress.completed) ? progress.completed : [];
    const explored = Array.isArray(progress.explored) ? progress.explored : [];
    const activity = Array.isArray(progress.activity) ? progress.activity : [];
    const tabs = Array.from(document.querySelectorAll('.tab')).filter(tab =>
      !['quiz', 'compare', 'labs'].includes(tab.dataset.category)
    );
    const completedCount = tabs.filter(tab => completed.includes(tab.dataset.module)).length;
    const exploredCount = tabs.filter(tab => explored.includes(tab.dataset.module)).length;
    const lc = read(LEETCODE_KEY, []);
    const lcDone = Array.isArray(lc) ? lc.length : 0;
    const lcTotal = 59;
    $('vhsDetailCompleted').textContent = completedCount;
    $('vhsDetailCompletedTotal').textContent = `of ${tabs.length} algorithms`;
    $('vhsDetailExplored').textContent = exploredCount;
    $('vhsDetailRemaining').textContent = Math.max(0, tabs.length - completedCount);
    $('vhsDetailLeetCode').textContent = lcDone;
    $('vhsDetailLeetCodeTotal').textContent = `of ${lcTotal} marked done`;

    const rows = CATEGORIES.map(([id, label]) => {
      const members = tabs.filter(tab => tab.dataset.category === id);
      if (!members.length) return '';
      const done = members.filter(tab => completed.includes(tab.dataset.module)).length;
      const pct = Math.round(done / members.length * 100);
      return `<div class="vhs-detail-category"><div><span>${label}</span><strong>${done}/${members.length}</strong></div><div class="vhs-detail-track"><span style="width:${pct}%"></span></div></div>`;
    }).join('');
    $('vhsDetailCategories').innerHTML = rows || '<p>No category data is available yet.</p>';

    const names = {};
    tabs.forEach(tab => { names[tab.dataset.module] = tab.getAttribute('aria-label') || tab.textContent.trim(); });
    const items = activity.slice(0, 5).map(entry => {
      const name = names[entry.moduleId] || entry.moduleId || 'Learning activity';
      const action = entry.action === 'completed' ? 'Completed' : entry.action === 'reopened' ? 'Reopened' : 'Started exploring';
      const when = entry.at ? new Date(entry.at).toLocaleString([], {month:'short', day:'numeric', hour:'numeric', minute:'2-digit'}) : '';
      return `<li><span class="vhs-activity-dot"></span><div><strong>${escapeHTML(name)}</strong><small>${action}${when ? ' · ' + when : ''}</small></div></li>`;
    });
    $('vhsDetailActivity').innerHTML = items.length ? items.join('') : '<li class="vhs-activity-empty">Your learning activity will appear here as you explore topics.</li>';
    host.hidden = false;
    host.style.display = 'block';
    host.style.visibility = 'visible';
  }
  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  }
  function start() {
    refresh();
    window.addEventListener('vhs:progress-updated', refresh);
    window.addEventListener('vhs:dashboard-rendered', refresh);
    window.addEventListener('vhs:authenticated', refresh);
    window.addEventListener('storage', refresh);
    document.addEventListener('visibilitychange', refresh);
    // Dashboard authentication can reveal the initially hidden shell after module scripts run.
    const observer = new MutationObserver(refresh);
    observer.observe(document.body, { attributes: true, subtree: true, attributeFilter: ['hidden', 'class'] });
    window.setInterval(refresh, 1500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();    
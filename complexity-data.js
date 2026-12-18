// Complexity reference data, keyed by module id (matches data-module / #module-X).
// type: 'searchSort' shows Best/Average/Worst time. 'ops' shows per-operation
// time (the more meaningful framing for data structures). 'single' shows one
// time complexity (typical for graph/DP algorithms where best/worst aren't
// the usual framing students are taught).

const COMPLEXITY_DATA = {
  linkedlist: {
    type: 'ops', space: 'O(n)',
    ops: [['Insert (head)', 'O(1)'], ['Insert (tail)', 'O(n)'], ['Delete', 'O(n)'], ['Search', 'O(n)']],
  },
  doublylinkedlist: {
    type: 'ops', space: 'O(n)',
    ops: [['Insert (head/tail)', 'O(1)'], ['Delete (known node)', 'O(1)'], ['Search', 'O(n)'], ['Traverse (either dir.)', 'O(n)']],
  },
  stack: {
    type: 'ops', space: 'O(n)',
    ops: [['Push', 'O(1)'], ['Pop', 'O(1)'], ['Peek', 'O(1)']],
  },
  simplequeue: {
    type: 'ops', space: 'O(n)',
    ops: [['Enqueue', 'O(1)'], ['Dequeue', 'O(1)*'], ['Note', '*O(n) if shifting a plain array; O(1) with a real front pointer']],
  },
  queue: {
    type: 'ops', space: 'O(n)',
    ops: [['Enqueue', 'O(1)'], ['Dequeue', 'O(1)'], ['Note', 'Wraparound avoids the shifting cost a plain queue can have']],
  },
  bst: {
    type: 'ops', space: 'O(n)',
    ops: [['Insert (avg)', 'O(log n)'], ['Insert (worst)', 'O(n)'], ['Search (avg)', 'O(log n)'], ['Search (worst)', 'O(n)']],
    note: 'Worst case happens when the tree degenerates into a line (e.g. inserting sorted data).',
  },
  heap: {
    type: 'ops', space: 'O(n)',
    ops: [['Insert', 'O(log n)'], ['Extract Max', 'O(log n)'], ['Peek Max', 'O(1)'], ['Build heap (n items)', 'O(n)']],
  },
  linearsearch: {
    type: 'searchSort', space: 'O(1)',
    best: 'O(1)', average: 'O(n)', worst: 'O(n)',
  },
  binarysearch: {
    type: 'searchSort', space: 'O(1)',
    best: 'O(1)', average: 'O(log n)', worst: 'O(log n)',
  },
  bubblesort: {
    type: 'searchSort', space: 'O(1)',
    best: 'O(n)', average: 'O(n\u00b2)', worst: 'O(n\u00b2)',
    note: 'Best case O(n) only with an early-exit optimization when no swaps happen in a pass.',
  },
  insertionsort: {
    type: 'searchSort', space: 'O(1)',
    best: 'O(n)', average: 'O(n\u00b2)', worst: 'O(n\u00b2)',
  },
  selectionsort: {
    type: 'searchSort', space: 'O(1)',
    best: 'O(n\u00b2)', average: 'O(n\u00b2)', worst: 'O(n\u00b2)',
    note: 'Always scans the remaining array to find the minimum, even if already sorted.',
  },
  quicksort: {
    type: 'searchSort', space: 'O(log n)',
    best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n\u00b2)',
    note: 'Worst case happens on already-sorted input with this pivot choice (last element).',
  },
  heapsort: {
    type: 'searchSort', space: 'O(1)',
    best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)',
  },
  mergesort: {
    type: 'searchSort', space: 'O(n)',
    best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)',
  },
  dfs: {
    type: 'single', space: 'O(V)',
    time: 'O(V + E)',
    note: 'V = vertices, E = edges.',
  },
  bfs: {
    type: 'single', space: 'O(V)',
    time: 'O(V + E)',
    note: 'V = vertices, E = edges.',
  },
  dijkstra: {
    type: 'single', space: 'O(V)',
    time: 'O(V\u00b2)',
    note: 'This simple version scans for the minimum each round. A priority-queue version reaches O((V+E) log V).',
  },
  knapsack: {
    type: 'single', space: 'O(n \u00d7 W)',
    time: 'O(n \u00d7 W)',
    note: 'n = number of items, W = capacity. This is "pseudo-polynomial" — fast for small W, slow if W is huge.',
  },
  recursion: {
    type: 'single', space: 'O(n)',
    time: 'O(n)',
    note: 'Space is O(n) because each recursive call adds a frame to the call stack until the base case is hit.',
  },
  fibonaccirecursive: {
    type: 'single', space: 'O(n)',
    time: 'O(2\u207f)',
    note: 'Exponential because it recomputes the same sub-problems repeatedly — e.g. fib(3) is computed twice just within fib(5). Compare to the DP version.',
  },
  hanoi: {
    type: 'single', space: 'O(n)',
    time: 'O(2\u207f)',
    note: 'The number of moves itself is 2\u207f\u2212 1, so no algorithm can do better than exponential time here — it\'s inherent to the problem, not a sign of inefficiency.',
  },
  fibonaccidp: {
    type: 'single', space: 'O(n)',
    time: 'O(n)',
    note: 'Same problem as recursive Fibonacci, but each sub-problem is solved exactly once and reused — this is the whole point of DP.',
  },
  lcs: {
    type: 'single', space: 'O(m \u00d7 n)',
    time: 'O(m \u00d7 n)',
    note: 'm and n are the lengths of the two strings. Every cell in the table is computed exactly once.',
  },
};

if (typeof module !== 'undefined') module.exports = { COMPLEXITY_DATA };

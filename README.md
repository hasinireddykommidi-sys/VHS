# DSA Visualizer

A step-by-step algorithm visualizer covering twenty-four topics, organized into
six categories (Data Structures, Searching, Sorting, Graphs, Dynamic
Programming, Recursion) via a two-level nav — pick a category, then pick an
algorithm within it, instead of hunting through one long row of tabs.

**Recursion**
- **Factorial** — traces the call stack as boxes chained left to right (one
  per active call), then unwinds with a "Returns X" arrow flowing back to
  each caller as the recursion resolves. Dynamic on any `n` from 0–10.
- **Fibonacci (recursive)** — the naive, deliberately inefficient version.
  Unlike Factorial's straight chain, this branches into an actual call
  *tree* (two recursive calls per step), visually showing the exponential
  blowup — `fib(8)` alone makes 67 calls. Sets up Fibonacci (DP) as the fix.
- **Tower of Hanoi** — the classic 3-peg puzzle, rendered as real pegs and
  disks. Every move is verified never to place a larger disk on a smaller
  one, and the move count always matches the `2ⁿ − 1` formula exactly.

**Data structures**
- **Linked List** — insert (head/tail), delete, traversal, with node/arrow diagram
- **Doubly Linked List** — insert/delete plus forward AND backward traversal,
  with bidirectional prev/next arrows
- **Stack** — push/pop, LIFO, growing vertically with a "top" pointer
- **Queue** — enqueue/dequeue, FIFO, front/back labels
- **Circular Queue** — enqueue/dequeue with a circular pointer diagram
- **Binary Search Tree** — insert and search, in-order tree layout with
  live traversal highlighting
- **Heap** (max-heap) — insert (sift-up) and extract-max (sift-down), shown
  as both a tree and its underlying array simultaneously

**Searching**
- **Linear Search** — sequential scan with a moving pointer
- **Binary Search** — low/mid/high pointers on a sorted array, works for both
  found and not-found targets

**Sorting**
- **Bubble Sort** — pairwise comparisons and swaps, with a "sorted region" that
  visibly grows as the algorithm progresses
- **Insertion Sort** — builds a sorted region from the left, shifting larger
  elements right to make room for the current key
- **Selection Sort** — tracks a running minimum and swaps it into place each pass
- **Quick Sort** — Lomuto partitioning with a live pivot, `i`/`j` pointers, and
  a `[low..high]` range bracket showing the active partition
- **Heap Sort** — builds a max heap, then repeatedly extracts the root into
  the sorted region, shown as a live tree + array
- **Merge Sort** — dynamic input array, recursive split/merge tree diagram with
  live `i`/`j` pointer annotations matching the classic reference-tool style

**Graphs**
- **Depth First Search** — iterative, explicit-stack version, on a graph you
  define by typing an edge list (e.g. `A-B,B-C,A-C`). Shows the graph, the
  live stack contents, visited set, and the adjacency matrix side by side.
- **Breadth First Search** — same graph input, queue-based instead of stack-based
- **Dijkstra's Algorithm** — shortest paths on a weighted graph (edge list like
  `A-B:4,B-C:2`), with a live running distance shown above every node

**Dynamic programming**
- **0/1 Knapsack** — the classic DP table, filled cell by cell, with a live
  "take vs skip" comparison for every item/capacity combination
- **Fibonacci (DP)** — the bottom-up fix for the recursive version above:
  builds a 1D table left to right, each cell computed once from the two
  before it, with pointer arrows showing exactly which cells feed the
  current one — directly contrasts with the exponential recursive version
- **Longest Common Subsequence** — a 2D DP table (reusing the same grid style
  as Knapsack) comparing two strings character by character, color-coding
  matches versus the "take the better of two neighbors" case

Every module opens with a real, non-empty example already loaded — nothing
starts blank. Change the input and re-run to try your own data.

Every module also has a **complexity reference panel** below its code, showing
Big-O time (best/average/worst for search & sort algorithms, or the typical
single complexity for graph/DP algorithms) and space — plus a short note where
the "worst case" or framing needs context (e.g. why Quick Sort's worst case
happens on already-sorted input with this pivot choice).

Every module also supports **sonification** — a 🎵 Sound toggle next to
Narration that plays a tone for every value being compared, accessed, or
computed (pitched by where that value falls in the current range), plus
distinct chimes for discrete events (found/not-found, swap, push/pop, done).
This is the classic "sound of sorting" idea, extended to every algorithm type
here — search algorithms get a pitched scan plus a found/miss chime, graphs
get a tone per node visited (pitched by position in the node list), DP tables
get a tone per cell computed, and recursive algorithms get a tone per call
argument with a distinct "pop" sound on return.

All twenty-four run entirely in the browser — no backend, no build step, no dependencies.

## Interactive learning modes

- **Predict the Next Step Quiz** — generates questions from the real execution-step engines for Binary Search, Linear Search, Bubble Sort, Insertion Sort, Selection Sort, and Quick Sort. Learners inspect the current array/state, predict the immediate next operation, receive feedback, and build a running score.
- **Algorithm Comparison Mode** — runs two sorting algorithms side by side on the same custom or random input. The synchronized race shows each algorithm at the same relative execution progress and tracks recorded comparison events, swap/move events, and total visualization steps. Supported algorithms: Bubble Sort, Insertion Sort, Selection Sort, Quick Sort, and Heap Sort.


## How to run

VHS is a static website. It has no Python backend, no Piper installation,
no virtual environment, and no build step.

For local testing, serve this folder with any static file server (recommended)
and open the local URL in a modern browser. Firebase Authentication requires
a web origin and an internet connection; opening the file directly with
`file://` may not work for module imports or Firebase.

For live hosting, deploy this folder as a static site. See
`STATIC_DEPLOYMENT.md` for Render Static Site, Firebase Hosting and GitHub Pages
instructions.

Narration uses the browser's SpeechSynthesis API. The available voices and
their quality vary by browser and operating system. VHS prefers an English
voice that appears likely to be feminine based on its display name, but
browsers do not provide a reliable gender attribute and the exact same voice
cannot be guaranteed across devices.

## How it works

Each algorithm has:
1. An **engine** (`engines/*.js`) — runs the real algorithm on your input and records
   a "step" every time something meaningful happens (a comparison, a swap, a
   split, a pointer move).
2. A **renderer** (`render/*.js`) — draws the current step as an SVG diagram.
   The six array-based algorithms (Linear/Binary Search, Bubble/Insertion/
   Selection/Quick Sort) share a common renderer (`arrayCommon.js`) for the
   row-of-boxes layout and pointer arrows, so each one only needs its own
   color/highlight logic.
3. A shared **step player** (in `app.js`) — prev/next/play/pause + a speed toggle
   (0.5x/1x/1.5x/2x) that walk through the recorded steps, highlighting the
   matching line of code and (if you enable the 🔊 Narration toggle) speaking
   the step description aloud using your browser's built-in text-to-speech.
   New actions auto-play immediately — no need to press Play manually. When
   narration is on, playback waits for each sentence to finish before advancing.
   Manually clicking Prev/Next always cancels any pending autoplay first, so
   the display never jumps unexpectedly from a stale timer.

## Project structure

```
index.html                  # page structure, tabs, code panels, controls
style.css                    # dark theme, one accent color per module
app.js                        # tab switching, step player, wiring
audio.js                       # Web Audio sonification engine (tones + chimes)
complexity-data.js             # Big-O reference data for all 24 algorithms
engines/
  linkedlist.js                 # insert/delete/traverse step generator
  doublylinkedlist.js             # same, with prev/next + both traversal directions
  stack.js                          # push/pop step generator
  queue.js                            # enqueue/dequeue step generator (simple, non-circular)
  circularqueue.js                      # enqueue/dequeue step generator (wraparound)
  bst.js                                  # BST insert/search + tree layout
  heap.js                                   # max-heap insert/extract-max step generator
  linearsearch.js                             # sequential scan step generator
  binarysearch.js                               # low/mid/high step generator
  bubblesort.js                                   # compare/swap step generator
  insertionsort.js                                  # shift-and-insert step generator
  selectionsort.js                                    # find-min-and-swap step generator
  quicksort.js                                          # Lomuto partition step generator
  heapsort.js                                             # build-heap + extract step generator
  mergesort.js                                              # recursive merge sort step generator
  treeLayout.js                                               # merge-sort tree x/y positions
  graph.js                                                      # unweighted edge-list parser -> adjacency list
  dfs.js                                                          # stack-based traversal step generator
  bfs.js                                                            # queue-based traversal step generator
  weightedgraph.js                                                    # weighted edge-list parser (for Dijkstra)
  dijkstra.js                                                           # shortest-path step generator
  knapsack.js                                                             # 0/1 knapsack DP table step generator
  recursion.js                                                              # factorial call-stack step generator
render/
  linkedlist.render.js              # SVG node/arrow diagram
  doublylinkedlist.render.js          # SVG node diagram with bidirectional arrows
  stack.render.js                       # SVG vertical stack diagram
  simplequeue.render.js                   # SVG horizontal queue diagram
  queue.render.js                           # SVG circular diagram
  bst.render.js                               # SVG binary tree diagram
  heap.render.js                                # SVG heap tree + array (shared by Heap and Heap Sort)
  mergesort.render.js                             # SVG tree diagram w/ inline i/j pointers
  mergesort.detail.js                               # HTML panel, i/j pointer fallback for deep merges
  arrayCommon.js                                      # shared row-of-boxes + pointer helpers
  linearsearch.render.js                                # sequential scan visualization
  binarysearch.render.js                                  # low/mid/high visualization
  bubblesort.render.js                                      # compare/swap visualization
  insertionsort.render.js                                     # key/shift visualization
  selectionsort.render.js                                       # min-tracking visualization
  quicksort.render.js                                             # pivot/partition visualization
  graph.render.js                                                   # circular graph + adjacency matrix
                                                                        # (shared by DFS/BFS/Dijkstra; supports
                                                                        # optional edge weights + distance labels)
  knapsack.render.js                                                    # DP table as an HTML grid
  recursion.render.js                                                     # call-stack chain with return arrows
  complexity.render.js                                                    # injects the Big-O panel into every code pane
```

## Extending it

To add a new algorithm:
1. Write an engine that returns an array of `{ description, line, ...yourData }` steps.
2. Write a renderer that takes one step and draws it as SVG into a `<svg>` element
   (for simple array-based algorithms, reuse `render/arrayCommon.js`'s
   `drawArrayRow` / `drawPointerArrow` / `assignPointerTiers` helpers; for trees,
   `bst.js`'s `layoutBSTTree` or `heap.js`'s `heapNodePosition` patterns are good
   starting points; for graphs, `graph.js` / `weightedgraph.js`'s `parseGraph` +
   `graph.render.js`'s circular layout; for DP tables, `knapsack.render.js`'s
   HTML-table approach).
3. Add a new tab button + `<section class="module">` in `index.html`, and wire it up
   in `app.js` the same way the existing modules are wired.
4. Give it a default input value in its `<input>` so it never opens blank.

Good next candidates: Adjacency List as its own dedicated view (currently
folded into DFS/BFS/Dijkstra's matrix panel), AVL tree rotations, Trie,
Fibonacci/coin-change DP (would reuse the knapsack table renderer directly).

## Notes

- Narration uses `window.speechSynthesis`, built into the browser — no API key needed.
- All state lives in memory; refreshing the page resets everything to its defaults.
- Unweighted graph input (DFS/BFS) is a comma-separated edge list, e.g.
  `A-B,B-C,A-C`. Weighted graph input (Dijkstra) adds `:weight` per edge, e.g.
  `A-B:4,B-C:2`. Both are undirected by default. Node labels can be any short
  string, not just single letters.
- Manually clicking Prev/Next always cancels any pending autoplay timer first,
  so the display never jumps unexpectedly from a stale timer firing late.
- Tested end-to-end with jsdom simulating real clicks through every flow across
  all nineteen modules — insert/delete/traverse (singly and doubly linked),
  push/pop, enqueue/dequeue (simple and circular, including overflow), BST
  insert/search, heap insert/extract-max, DFS/BFS/Dijkstra (including
  disconnected graphs and invalid start nodes), Knapsack (cross-checked
  against brute force on multiple cases, plus a zero-capacity edge case),
  merge sort with pointer annotations, both search algorithms' found/not-found
  cases, and all five sorting algorithms including edge cases (already-sorted,
  reverse-sorted, duplicate values) — zero runtime errors.


## VHS topic dashboard (upgrade stage)

The landing screen is now a topic-first VHS learning dashboard. Expand a topic to see its existing algorithms, select an algorithm to open its original interactive visualization, and use **Back to topics** to return. Use **Mark as completed** from the visualizer toolbar to update local learning progress.

Progress currently uses browser local storage. Firebase Authentication and Firestore synchronization are not part of this stage yet and will be added in a later upgrade stage. The project intentionally does not include a leaderboard or AI assistant.


## Firebase Authentication

Stage 4 adds email/password signup, login, logout, browser session persistence and Firestore user profiles. Follow `FIREBASE_SETUP.md` before testing. In particular, publish the included `firestore.rules` in Firebase Console and serve the project over localhost (not `file://`).

Firestore profile creation is implemented; progress synchronization is not included yet.


## Visualization playback fix

The shared step player now keeps the first step visible during autoplay and waits for narration to finish before advancing when narration is enabled. This applies across all modules that use the shared step player.

// Given merge-sort steps up to (and including) currentIndex, build a
// renderable tree model: nodes with x/y positions, and edges between them.
// Pure function — no DOM — so it can be unit tested in Node.

function buildTreeModel(steps, currentIndex) {
  const nodesById = new Map(); // id -> latest known data for that node
  const childrenOf = new Map(); // parentId -> [childId, ...] in first-seen order
  const order = []; // ids in first-seen order (for stable leaf ordering)

  for (let s = 0; s <= currentIndex; s++) {
    const step = steps[s];
    const { nodeId, phase, parentId } = step;

    if (!nodesById.has(nodeId)) {
      order.push(nodeId);
      if (parentId !== null && parentId !== undefined) {
        if (!childrenOf.has(parentId)) childrenOf.set(parentId, []);
        childrenOf.get(parentId).push(nodeId);
      }
    }
    // latest data for this node wins (so merge overwrites split's array view)
    nodesById.set(nodeId, { ...step });
  }

  // assign x via DFS: leaves get sequential x, internal = avg of children
  let leafCounter = 0;
  const xOf = new Map();
  const depthOf = new Map();

  function visit(id, depth) {
    depthOf.set(id, depth);
    const kids = childrenOf.get(id) || [];
    if (kids.length === 0) {
      xOf.set(id, leafCounter);
      leafCounter += 1;
      return xOf.get(id);
    }
    const xs = kids.map(k => visit(k, depth + 1));
    const avg = xs.reduce((a, b) => a + b, 0) / xs.length;
    xOf.set(id, avg);
    return avg;
  }

  const rootId = order[0];
  if (rootId !== undefined) visit(rootId, 0);

  const nodes = order.map(id => ({
    id,
    x: xOf.get(id),
    y: depthOf.get(id),
    ...nodesById.get(id),
  }));

  const edges = [];
  for (const [parentId, kids] of childrenOf.entries()) {
    for (const kid of kids) edges.push({ from: parentId, to: kid });
  }

  return { nodes, edges };
}

if (typeof module !== 'undefined') module.exports = { buildTreeModel };

// Breadth First Search step engine — uses an explicit queue so the
// visualization can show exactly what's queued at each step.

function bfsSteps(graph, startNode) {
  const steps = [];
  if (!graph.nodes.includes(startNode)) {
    steps.push({ description: `Start node "${startNode}" not in graph`, line: 1, visited: [], queue: [], current: null, order: [] });
    return { steps, order: [] };
  }

  const visited = [startNode];
  const queue = [startNode];
  const order = [];

  steps.push({ description: `Starting BFS from "${startNode}" — enqueue it`, line: 3, visited: [...visited], queue: [...queue], current: null, order: [...order] });

  while (queue.length > 0) {
    const node = queue.shift();
    order.push(node);
    steps.push({ description: `Visiting "${node}"`, line: 6, visited: [...visited], queue: [...queue], current: node, order: [...order] });

    const neighbors = graph.adjacency[node] || [];
    const enqueued = [];
    neighbors.forEach(n => {
      if (!visited.includes(n)) {
        visited.push(n);
        queue.push(n);
        enqueued.push(n);
      }
    });
    if (enqueued.length > 0) {
      steps.push({ description: `Enqueuing unvisited neighbors of "${node}": [${enqueued.join(', ')}]`, line: 9, visited: [...visited], queue: [...queue], current: node, order: [...order] });
    }
  }

  steps.push({ description: `BFS complete. Order: ${order.join(' \u2192 ')}`, line: 12, visited: [...visited], queue: [], current: null, order: [...order] });
  return { steps, order };
}

if (typeof module !== 'undefined') module.exports = { bfsSteps };

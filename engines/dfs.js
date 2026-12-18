// Depth First Search step engine — iterative, using an explicit stack
// so the visualization can show exactly what's on the stack at each step.

function dfsSteps(graph, startNode) {
  const steps = [];
  if (!graph.nodes.includes(startNode)) {
    steps.push({ description: `Start node "${startNode}" not in graph`, line: 1, visited: [], stack: [], current: null, order: [] });
    return { steps, order: [] };
  }

  const visited = [];
  const stack = [startNode];
  const order = [];

  steps.push({ description: `Starting DFS from "${startNode}" — push it onto the stack`, line: 3, visited: [...visited], stack: [...stack], current: null, order: [...order] });

  while (stack.length > 0) {
    const node = stack.pop();
    if (visited.includes(node)) {
      steps.push({ description: `"${node}" already visited — skip`, line: 6, visited: [...visited], stack: [...stack], current: node, order: [...order] });
      continue;
    }
    visited.push(node);
    order.push(node);
    steps.push({ description: `Visiting "${node}"`, line: 8, visited: [...visited], stack: [...stack], current: node, order: [...order] });

    const neighbors = (graph.adjacency[node] || []).slice().reverse(); // reverse so left-to-right order pops naturally
    const pushed = [];
    neighbors.forEach(n => {
      if (!visited.includes(n)) {
        stack.push(n);
        pushed.push(n);
      }
    });
    if (pushed.length > 0) {
      steps.push({ description: `Pushing unvisited neighbors of "${node}" onto the stack: [${pushed.reverse().join(', ')}]`, line: 10, visited: [...visited], stack: [...stack], current: node, order: [...order] });
    }
  }

  steps.push({ description: `DFS complete. Order: ${order.join(' \u2192 ')}`, line: 13, visited: [...visited], stack: [], current: null, order: [...order] });
  return { steps, order };
}

if (typeof module !== 'undefined') module.exports = { dfsSteps };

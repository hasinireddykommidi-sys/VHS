// Dijkstra's algorithm step engine — simple O(V^2) version (linear scan for
// minimum instead of a priority queue), which is easier to visualize step by
// step and is plenty fast for the small graphs this tool is meant to show.

function dijkstraSteps(graph, startNode) {
  const steps = [];
  if (!graph.nodes.includes(startNode)) {
    steps.push({ description: `Start node "${startNode}" not in graph`, line: 1, distances: {}, visited: [], current: null });
    return { steps, distances: {} };
  }

  const distances = {};
  const previous = {};
  const visited = [];
  graph.nodes.forEach(n => { distances[n] = n === startNode ? 0 : Infinity; previous[n] = null; });

  steps.push({
    description: `Starting from "${startNode}" — distance 0, all others infinity`,
    line: 3, distances: { ...distances }, visited: [...visited], current: null,
  });

  while (visited.length < graph.nodes.length) {
    let current = null, best = Infinity;
    graph.nodes.forEach(n => {
      if (!visited.includes(n) && distances[n] < best) { best = distances[n]; current = n; }
    });

    if (current === null) {
      steps.push({ description: `Remaining nodes are unreachable from "${startNode}"`, line: 6, distances: { ...distances }, visited: [...visited], current: null });
      break;
    }

    steps.push({ description: `Visiting "${current}" (current known distance: ${distances[current]})`, line: 6, distances: { ...distances }, visited: [...visited], current });
    visited.push(current);

    const neighbors = graph.adjacency[current] || [];
    neighbors.forEach(({ node: neighbor, weight }) => {
      if (visited.includes(neighbor)) return;
      const newDist = distances[current] + weight;
      steps.push({
        description: `Checking edge ${current} \u2192 ${neighbor} (weight ${weight}): ${distances[current]} + ${weight} = ${newDist} vs current ${distances[neighbor] === Infinity ? '\u221e' : distances[neighbor]}`,
        line: 9, distances: { ...distances }, visited: [...visited], current, relaxEdge: { from: current, to: neighbor },
      });
      if (newDist < distances[neighbor]) {
        distances[neighbor] = newDist;
        previous[neighbor] = current;
        steps.push({
          description: `Shorter path found to "${neighbor}": ${newDist}`,
          line: 11, distances: { ...distances }, visited: [...visited], current, relaxEdge: { from: current, to: neighbor }, updated: neighbor,
        });
      }
    });
  }

  const summary = graph.nodes.map(n => `${n}=${distances[n] === Infinity ? '\u221e' : distances[n]}`).join(', ');
  steps.push({ description: `Done. Shortest distances from ${startNode}: ${summary}`, line: 14, distances: { ...distances }, visited: [...visited], current: null });

  return { steps, distances, previous };
}

if (typeof module !== 'undefined') module.exports = { dijkstraSteps };

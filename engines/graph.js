// Parses a comma-separated edge list like "A-B,B-C,A-C" into a graph:
// { nodes: ['A','B','C'], adjacency: { A:['B','C'], B:['A','C'], C:['B','A'] } }
// Undirected by default. Node order is first-appearance order (used for layout).

function parseGraph(edgeText, directed = false) {
  const nodes = [];
  const adjacency = {};
  const edges = [];

  function ensureNode(label) {
    if (!adjacency[label]) { adjacency[label] = []; nodes.push(label); }
  }

  edgeText.split(',').map(s => s.trim()).filter(Boolean).forEach(pair => {
    const [a, b] = pair.split('-').map(s => s.trim());
    if (!a || !b) return;
    ensureNode(a); ensureNode(b);
    if (!adjacency[a].includes(b)) adjacency[a].push(b);
    if (!directed && !adjacency[b].includes(a)) adjacency[b].push(a);
    edges.push({ from: a, to: b });
  });

  return { nodes, adjacency, edges, directed };
}

if (typeof module !== 'undefined') module.exports = { parseGraph };

// Parses a weighted edge list like "A-B:4,B-C:2,A-C:9" into a graph.
// Format: "from-to:weight". Undirected by default (edge usable both ways).

function parseWeightedGraph(edgeText, directed = false) {
  const nodes = [];
  const adjacency = {}; // { A: [{node:'B', weight:4}, ...] }
  const edges = [];

  function ensureNode(label) {
    if (!adjacency[label]) { adjacency[label] = []; nodes.push(label); }
  }

  edgeText.split(',').map(s => s.trim()).filter(Boolean).forEach(pair => {
    const [pairPart, weightPart] = pair.split(':').map(s => s.trim());
    const weight = weightPart !== undefined ? Number(weightPart) : 1;
    const [a, b] = (pairPart || '').split('-').map(s => s.trim());
    if (!a || !b || isNaN(weight)) return;
    ensureNode(a); ensureNode(b);
    if (!adjacency[a].some(e => e.node === b)) adjacency[a].push({ node: b, weight });
    if (!directed && !adjacency[b].some(e => e.node === a)) adjacency[b].push({ node: a, weight });
    edges.push({ from: a, to: b, weight });
  });

  return { nodes, adjacency, edges, directed };
}

if (typeof module !== 'undefined') module.exports = { parseWeightedGraph };

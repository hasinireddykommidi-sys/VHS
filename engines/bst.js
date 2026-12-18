// Binary Search Tree step engine — insert and search, with x/y positions
// computed for rendering (in-order position for x, depth for y).

function createBSTEngine() {
  let root = null; // { id, value, left, right }
  let idCounter = 0;

  function cloneTree(node) {
    if (!node) return null;
    return { id: node.id, value: node.value, left: cloneTree(node.left), right: cloneTree(node.right) };
  }

  function insert(value) {
    const steps = [];
    const newId = `bst${idCounter++}`;

    function snap(currentId, description, line) {
      steps.push({ description, line, tree: cloneTree(root), currentId, insertedId: null });
    }

    if (!root) {
      root = { id: newId, value, left: null, right: null };
      steps.push({ description: `Tree was empty — ${value} becomes the root`, line: 3, tree: cloneTree(root), currentId: null, insertedId: newId });
      return steps;
    }

    let node = root;
    while (true) {
      snap(node.id, `Comparing ${value} to node(${node.value})`, 5);
      if (value < node.value) {
        if (!node.left) {
          node.left = { id: newId, value, left: null, right: null };
          steps.push({ description: `${value} < ${node.value} — inserting as left child`, line: 6, tree: cloneTree(root), currentId: node.id, insertedId: newId });
          break;
        }
        steps.push({ description: `${value} < ${node.value} — going left`, line: 6, tree: cloneTree(root), currentId: node.id, insertedId: null });
        node = node.left;
      } else if (value > node.value) {
        if (!node.right) {
          node.right = { id: newId, value, left: null, right: null };
          steps.push({ description: `${value} > ${node.value} — inserting as right child`, line: 8, tree: cloneTree(root), currentId: node.id, insertedId: newId });
          break;
        }
        steps.push({ description: `${value} > ${node.value} — going right`, line: 8, tree: cloneTree(root), currentId: node.id, insertedId: null });
        node = node.right;
      } else {
        steps.push({ description: `${value} already exists in the tree — no duplicate inserted`, line: 5, tree: cloneTree(root), currentId: node.id, insertedId: null });
        break;
      }
    }

    steps.push({ description: `Insert complete.`, line: 10, tree: cloneTree(root), currentId: null, insertedId: null });
    return steps;
  }

  function search(value) {
    const steps = [];
    if (!root) {
      steps.push({ description: `Tree is empty`, line: 13, tree: null, currentId: null, found: false });
      return steps;
    }
    let node = root;
    while (node) {
      steps.push({ description: `Comparing ${value} to node(${node.value})`, line: 15, tree: cloneTree(root), currentId: node.id, found: null });
      if (value === node.value) {
        steps.push({ description: `Found ${value}!`, line: 16, tree: cloneTree(root), currentId: node.id, found: true });
        return steps;
      } else if (value < node.value) {
        steps.push({ description: `${value} < ${node.value} — going left`, line: 18, tree: cloneTree(root), currentId: node.id, found: null });
        node = node.left;
      } else {
        steps.push({ description: `${value} > ${node.value} — going right`, line: 20, tree: cloneTree(root), currentId: node.id, found: null });
        node = node.right;
      }
    }
    steps.push({ description: `${value} not found in the tree`, line: 22, tree: cloneTree(root), currentId: null, found: false });
    return steps;
  }

  return { insert, search, getRoot: () => cloneTree(root) };
}

// Pure layout function: assigns x (in-order position) and y (depth) to every
// node in a BST snapshot, for rendering.
function layoutBSTTree(root) {
  if (!root) return { nodes: [], edges: [] };
  const nodes = [];
  const edges = [];
  let xCounter = 0;

  function visit(node, depth) {
    if (!node) return;
    visit(node.left, depth + 1);
    const x = xCounter++;
    nodes.push({ id: node.id, value: node.value, x, y: depth });
    if (node.left) edges.push({ from: node.id, to: node.left.id });
    if (node.right) edges.push({ from: node.id, to: node.right.id });
    visit(node.right, depth + 1);
  }
  visit(root, 0);
  return { nodes, edges };
}

if (typeof module !== 'undefined') module.exports = { createBSTEngine, layoutBSTTree };

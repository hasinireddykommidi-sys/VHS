// Doubly Linked List step engine — insert/delete/traverse with prev+next links.

function createDoublyLinkedListEngine(initialValues = []) {
  let nodes = initialValues.map((v, i) => ({ id: `n${i}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, value: v }));
  let idCounter = nodes.length;

  function snapshot() { return nodes.map(n => ({ id: n.id, value: n.value })); }

  function insert(value, position = 'tail') {
    const steps = [];
    const newNode = { id: `n${idCounter++}_${Date.now()}`, value };

    steps.push({
      description: `Creating new node with value ${value}`,
      line: 4, nodes: snapshot(), newNode: { ...newNode }, highlight: null,
    });

    if (position === 'head' || nodes.length === 0) {
      nodes = [newNode, ...nodes];
      steps.push({
        description: nodes.length === 1 ? `List was empty — node becomes head` : `Inserting at head, linking prev/next`,
        line: 6, nodes: snapshot(), newNode: null, highlight: newNode.id,
      });
    } else {
      for (let i = 0; i < nodes.length; i++) {
        steps.push({
          description: `Traversing: current = node(${nodes[i].value})`,
          line: 9, nodes: snapshot(), newNode: { ...newNode }, highlight: nodes[i].id,
        });
      }
      nodes = [...nodes, newNode];
      steps.push({
        description: `Reached tail — linking node(${value}) with prev/next pointers`,
        line: 10, nodes: snapshot(), newNode: null, highlight: newNode.id,
      });
    }

    steps.push({
      description: `Insert complete. List now has ${nodes.length} node(s).`,
      line: 12, nodes: snapshot(), newNode: null, highlight: null,
    });

    return steps;
  }

  function remove(value) {
    const steps = [];
    let found = false;

    for (let i = 0; i < nodes.length; i++) {
      steps.push({
        description: `Checking node(${nodes[i].value}) ${nodes[i].value === value ? '— match found' : ''}`,
        line: 15, nodes: snapshot(), highlight: nodes[i].id,
      });
      if (nodes[i].value === value) {
        found = true;
        const removedId = nodes[i].id;
        nodes = nodes.filter(n => n.id !== removedId);
        steps.push({
          description: `Removing node(${value}) — relinking neighbours' prev/next`,
          line: 17, nodes: snapshot(), highlight: null,
        });
        break;
      }
    }

    if (!found) {
      steps.push({ description: `Value ${value} not found — nothing removed`, line: 15, nodes: snapshot(), highlight: null });
    } else {
      steps.push({ description: `Delete complete. List now has ${nodes.length} node(s).`, line: 18, nodes: snapshot(), highlight: null });
    }

    return steps;
  }

  function traverseForward() {
    const steps = [];
    if (nodes.length === 0) {
      steps.push({ description: `List is empty`, line: 21, nodes: snapshot(), highlight: null, direction: 'forward' });
      return steps;
    }
    for (let i = 0; i < nodes.length; i++) {
      steps.push({ description: `Visiting node(${nodes[i].value}) \u2192 next`, line: 22, nodes: snapshot(), highlight: nodes[i].id, direction: 'forward' });
    }
    steps.push({ description: `Reached end (None). Forward traversal complete.`, line: 23, nodes: snapshot(), highlight: null, direction: 'forward' });
    return steps;
  }

  function traverseBackward() {
    const steps = [];
    if (nodes.length === 0) {
      steps.push({ description: `List is empty`, line: 26, nodes: snapshot(), highlight: null, direction: 'backward' });
      return steps;
    }
    for (let i = nodes.length - 1; i >= 0; i--) {
      steps.push({ description: `Visiting node(${nodes[i].value}) \u2192 prev`, line: 27, nodes: snapshot(), highlight: nodes[i].id, direction: 'backward' });
    }
    steps.push({ description: `Reached start (None). Backward traversal complete.`, line: 28, nodes: snapshot(), highlight: null, direction: 'backward' });
    return steps;
  }

  return { insert, remove, traverseForward, traverseBackward, snapshot };
}

if (typeof module !== 'undefined') module.exports = { createDoublyLinkedListEngine };

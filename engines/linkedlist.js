// Linked List step engine — dynamic on user actions.
// Maintains persistent list state across calls (like a real app would),
// and each action (insert/delete/traverse) returns its own steps array.

function createLinkedListEngine(initialValues = []) {
  let nodes = initialValues.map((v, i) => ({ id: `n${i}_${Date.now()}_${Math.random().toString(36).slice(2,6)}`, value: v }));
  let idCounter = nodes.length;

  function snapshot() {
    return nodes.map(n => ({ id: n.id, value: n.value }));
  }

  function insert(value, position = 'tail') {
    const steps = [];
    const newNode = { id: `n${idCounter++}_${Date.now()}`, value };

    steps.push({
      description: `Creating new node with value ${value}`,
      line: 31,
      nodes: snapshot(),
      newNode: { ...newNode },
      highlight: null,
    });

    if (position === 'head' || nodes.length === 0) {
      nodes = [newNode, ...nodes];
      steps.push({
        description: nodes.length === 1 ? `List was empty — node becomes head` : `Inserting at head, pointing to old head`,
        line: 33,
        nodes: snapshot(),
        newNode: null,
        highlight: newNode.id,
      });
    } else {
      // walk to tail, recording traversal (mirrors real traversal cost)
      for (let i = 0; i < nodes.length; i++) {
        steps.push({
          description: `Traversing: current = node(${nodes[i].value})`,
          line: 37,
          nodes: snapshot(),
          newNode: { ...newNode },
          highlight: nodes[i].id,
        });
      }
      nodes = [...nodes, newNode];
      steps.push({
        description: `Reached tail — linking node(${value}) after it`,
        line: 38,
        nodes: snapshot(),
        newNode: null,
        highlight: newNode.id,
      });
    }

    steps.push({
      description: `Insert complete. List now has ${nodes.length} node(s).`,
      line: 39,
      nodes: snapshot(),
      newNode: null,
      highlight: null,
    });

    return steps;
  }

  function remove(value) {
    const steps = [];
    let found = false;

    for (let i = 0; i < nodes.length; i++) {
      steps.push({
        description: `Checking node(${nodes[i].value}) ${nodes[i].value === value ? '— match found' : ''}`,
        line: 24,
        nodes: snapshot(),
        highlight: nodes[i].id,
      });
      if (nodes[i].value === value) {
        found = true;
        const removedId = nodes[i].id;
        nodes = nodes.filter(n => n.id !== removedId);
        steps.push({
          description: `Removing node(${value}) and relinking neighbours`,
          line: 26,
          nodes: snapshot(),
          highlight: null,
        });
        break;
      }
    }

    if (!found) {
      steps.push({
        description: `Value ${value} not found in list — nothing removed`,
        line: 24,
        nodes: snapshot(),
        highlight: null,
      });
    } else {
      steps.push({
        description: `Delete complete. List now has ${nodes.length} node(s).`,
        line: 27,
        nodes: snapshot(),
        highlight: null,
      });
    }

    return steps;
  }

  function traverse() {
    const steps = [];
    if (nodes.length === 0) {
      steps.push({ description: `List is empty — nothing to traverse`, line: 23, nodes: snapshot(), highlight: null });
      return steps;
    }
    for (let i = 0; i < nodes.length; i++) {
      steps.push({
        description: `Visiting node(${nodes[i].value})`,
        line: 25,
        nodes: snapshot(),
        highlight: nodes[i].id,
      });
    }
    steps.push({
      description: `Reached end (None). Traversal complete.`,
      line: 27,
      nodes: snapshot(),
      highlight: null,
    });
    return steps;
  }

  return { insert, remove, traverse, snapshot };
}

if (typeof module !== 'undefined') module.exports = { createLinkedListEngine };

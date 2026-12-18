// Queue step engine — simple FIFO, dynamic on user actions.

function createQueueEngine(initialValues = []) {
  let queue = [...initialValues];

  function snapshot() { return [...queue]; }

  function enqueue(value) {
    const steps = [];
    steps.push({
      description: `Enqueuing ${value} at the back`,
      line: 3, queue: snapshot(), highlight: -1, pending: value,
    });
    queue.push(value);
    steps.push({
      description: `${value} added. Queue size: ${queue.length}`,
      line: 4, queue: snapshot(), highlight: queue.length - 1, pending: null,
    });
    return steps;
  }

  function dequeue() {
    const steps = [];
    if (queue.length === 0) {
      steps.push({ description: `Queue is empty — nothing to dequeue`, line: 7, queue: snapshot(), highlight: -1, pending: null });
      return steps;
    }
    const front = queue[0];
    steps.push({
      description: `Dequeuing ${front} from the front`,
      line: 8, queue: snapshot(), highlight: 0, pending: null,
    });
    queue.shift();
    steps.push({
      description: `Removed ${front}. Queue size: ${queue.length}`,
      line: 9, queue: snapshot(), highlight: -1, pending: null,
    });
    return steps;
  }

  return { enqueue, dequeue, snapshot };
}

if (typeof module !== 'undefined') module.exports = { createQueueEngine };

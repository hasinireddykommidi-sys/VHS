// Circular Queue step engine — dynamic capacity + user enqueue/dequeue calls.

function createCircularQueueEngine(capacity) {
  let queue = new Array(capacity).fill(null);
  let front = 0;
  let rear = -1;
  let count = 0;

  function snapshot() {
    return { queue: [...queue], front, rear, count, capacity };
  }

  function isFull() { return count === capacity; }
  function isEmpty() { return count === 0; }

  function enqueue(item) {
    const steps = [];
    steps.push({
      description: `Enqueuing ${item}. Checking if queue is full...`,
      line: 21,
      ...snapshot(),
      highlightIndex: null,
    });

    if (isFull()) {
      steps.push({
        description: `Queue is full — cannot add ${item}`,
        line: 23,
        ...snapshot(),
        highlightIndex: null,
      });
      return steps;
    }

    rear = (rear + 1) % capacity;
    steps.push({
      description: `Not full. Advancing rear pointer to index ${rear}`,
      line: 25,
      ...snapshot(),
      highlightIndex: rear,
    });

    queue[rear] = item;
    steps.push({
      description: `Placing ${item} at index ${rear}`,
      line: 26,
      ...snapshot(),
      highlightIndex: rear,
    });

    count += 1;
    steps.push({
      description: `Enqueue complete. Count is now ${count}`,
      line: 27,
      ...snapshot(),
      highlightIndex: rear,
    });

    return steps;
  }

  function dequeue() {
    const steps = [];
    steps.push({
      description: `Dequeuing. Checking if queue is empty...`,
      line: 31,
      ...snapshot(),
      highlightIndex: null,
    });

    if (isEmpty()) {
      steps.push({
        description: `Queue is empty — nothing to remove`,
        line: 33,
        ...snapshot(),
        highlightIndex: null,
      });
      return steps;
    }

    const removed = queue[front];
    steps.push({
      description: `Removing ${removed} from index ${front}`,
      line: 35,
      ...snapshot(),
      highlightIndex: front,
    });

    queue[front] = null;
    front = (front + 1) % capacity;
    count -= 1;
    steps.push({
      description: `Advancing front pointer to index ${front}. Count is now ${count}`,
      line: 37,
      ...snapshot(),
      highlightIndex: front,
    });

    return steps;
  }

  return { enqueue, dequeue, snapshot };
}

if (typeof module !== 'undefined') module.exports = { createCircularQueueEngine };

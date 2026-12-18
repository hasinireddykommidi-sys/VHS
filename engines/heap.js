// Max Heap step engine — array-backed binary heap.
// Node i has children at 2i+1, 2i+2 and parent at floor((i-1)/2).

function createHeapEngine(initialValues = []) {
  let heap = [];
  // build initial heap via repeated insert logic (silently, no steps) so the
  // starting state is a valid heap even if initialValues wasn't heap-ordered
  initialValues.forEach(v => { heap.push(v); siftUpSilent(heap.length - 1); });

  function siftUpSilent(i) {
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (heap[parent] >= heap[i]) break;
      [heap[parent], heap[i]] = [heap[i], heap[parent]];
      i = parent;
    }
  }

  function snapshot() { return [...heap]; }

  function insert(value) {
    const steps = [];
    heap.push(value);
    let i = heap.length - 1;
    steps.push({ description: `Inserting ${value} at the end (index ${i})`, line: 3, heap: snapshot(), current: i, compareWith: -1, swapped: false });

    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      steps.push({ description: `Comparing node(${heap[i]}) to parent(${heap[parent]})`, line: 6, heap: snapshot(), current: i, compareWith: parent, swapped: false });
      if (heap[parent] >= heap[i]) {
        steps.push({ description: `Parent is larger or equal — heap property holds, done`, line: 6, heap: snapshot(), current: i, compareWith: parent, swapped: false });
        break;
      }
      [heap[parent], heap[i]] = [heap[i], heap[parent]];
      steps.push({ description: `${heap[parent]} > old parent — swapping up`, line: 7, heap: snapshot(), current: parent, compareWith: i, swapped: true });
      i = parent;
    }

    steps.push({ description: `Insert complete. Heap: [${heap.join(', ')}]`, line: 9, heap: snapshot(), current: -1, compareWith: -1, swapped: false });
    return steps;
  }

  function extractMax() {
    const steps = [];
    if (heap.length === 0) {
      steps.push({ description: `Heap is empty`, line: 12, heap: snapshot(), current: -1, compareWith: -1, swapped: false });
      return { steps, max: null };
    }
    const max = heap[0];
    steps.push({ description: `Extracting max: ${max} (root)`, line: 13, heap: snapshot(), current: 0, compareWith: -1, swapped: false });

    const last = heap.pop();
    if (heap.length === 0) {
      steps.push({ description: `Heap is now empty`, line: 15, heap: snapshot(), current: -1, compareWith: -1, swapped: false });
      return { steps, max };
    }
    heap[0] = last;
    steps.push({ description: `Moving last element (${last}) to the root`, line: 15, heap: snapshot(), current: 0, compareWith: -1, swapped: false });

    let i = 0;
    while (true) {
      const left = 2 * i + 1, right = 2 * i + 2;
      let largest = i;
      if (left < heap.length && heap[left] > heap[largest]) largest = left;
      if (right < heap.length && heap[right] > heap[largest]) largest = right;

      if (largest === i) {
        steps.push({ description: `node(${heap[i]}) is >= both children — heap property holds`, line: 20, heap: snapshot(), current: i, compareWith: -1, swapped: false });
        break;
      }
      steps.push({ description: `Comparing node(${heap[i]}) to children — swapping with larger child ${heap[largest]}`, line: 22, heap: snapshot(), current: i, compareWith: largest, swapped: false });
      [heap[i], heap[largest]] = [heap[largest], heap[i]];
      steps.push({ description: `Swapped down`, line: 23, heap: snapshot(), current: largest, compareWith: i, swapped: true });
      i = largest;
    }

    steps.push({ description: `Extract complete. Max was ${max}. Heap: [${heap.join(', ')}]`, line: 25, heap: snapshot(), current: -1, compareWith: -1, swapped: false });
    return { steps, max };
  }

  return { insert, extractMax, snapshot };
}

if (typeof module !== 'undefined') module.exports = { createHeapEngine };

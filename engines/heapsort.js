// Heap Sort step engine — classic in-place version: build a max heap,
// then repeatedly swap the root (max) with the last unsorted element
// and sift down, shrinking the "active heap" by one each time.

function heapSortSteps(inputArray) {
  const steps = [];
  const arr = [...inputArray];
  const n = arr.length;

  function siftDown(size, i, sortedFrom) {
    while (true) {
      const left = 2 * i + 1, right = 2 * i + 2;
      let largest = i;
      if (left < size && arr[left] > arr[largest]) largest = left;
      if (right < size && arr[right] > arr[largest]) largest = right;

      steps.push({ description: `Checking node at index ${i} (${arr[i]}) against its children`, line: 5, array: [...arr], heapSize: size, sortedFrom, current: i, compareWith: largest !== i ? largest : -1, swapped: false });

      if (largest === i) break;
      [arr[i], arr[largest]] = [arr[largest], arr[i]];
      steps.push({ description: `Swapping index ${i} (${arr[largest]}) with larger child at index ${largest} (${arr[i]})`, line: 8, array: [...arr], heapSize: size, sortedFrom, current: largest, compareWith: i, swapped: true });
      i = largest;
    }
  }

  steps.push({ description: `Starting with [${arr.join(', ')}] — building a max heap first`, line: 1, array: [...arr], heapSize: n, sortedFrom: n, current: -1, compareWith: -1, swapped: false });

  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    siftDown(n, i, n);
  }
  steps.push({ description: `Max heap built: [${arr.join(', ')}]`, line: 10, array: [...arr], heapSize: n, sortedFrom: n, current: -1, compareWith: -1, swapped: false });

  for (let end = n - 1; end > 0; end--) {
    [arr[0], arr[end]] = [arr[end], arr[0]];
    steps.push({ description: `Moving max (${arr[end]}) to sorted position at index ${end}`, line: 13, array: [...arr], heapSize: end, sortedFrom: end, current: 0, compareWith: end, swapped: true });
    siftDown(end, 0, end);
  }

  steps.push({ description: `Sorted: [${arr.join(', ')}]`, line: 16, array: [...arr], heapSize: 0, sortedFrom: 0, current: -1, compareWith: -1, swapped: false });
  return { steps, sorted: arr };
}

if (typeof module !== 'undefined') module.exports = { heapSortSteps };

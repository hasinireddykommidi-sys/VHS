// Quick Sort step engine — Lomuto partition scheme.
// Tracks the active [low, high] range, the pivot, and the i/j pointers
// so the renderer can show exactly what's being compared and swapped.
// Once a pivot lands in its final position, that index is marked settled.

function quickSortSteps(inputArray) {
  const steps = [];
  const arr = [...inputArray];
  const n = arr.length;
  const settled = new Set(); // indices known to be in their final sorted position

  function record(description, line, extra) {
    steps.push({
      description, line,
      array: [...arr],
      settled: [...settled],
      ...extra,
    });
  }

  function partition(low, high) {
    const pivot = arr[high];
    record(`Partitioning [${low}..${high}] — pivot = ${pivot} (index ${high})`, 3, { low, high, pivotIndex: high, i: null, j: null });

    let i = low - 1;
    for (let j = low; j < high; j++) {
      record(`Comparing index ${j} (${arr[j]}) to pivot ${pivot}`, 6, { low, high, pivotIndex: high, i, j });
      if (arr[j] <= pivot) {
        i++;
        if (i !== j) {
          [arr[i], arr[j]] = [arr[j], arr[i]];
          record(`${arr[i]} <= pivot — swapping index ${i} and ${j}`, 8, { low, high, pivotIndex: high, i, j });
        } else {
          record(`${arr[i]} <= pivot — already in place`, 8, { low, high, pivotIndex: high, i, j });
        }
      }
    }
    [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
    settled.add(i + 1);
    record(`Placing pivot ${pivot} at its sorted position, index ${i + 1}`, 11, { low, high, pivotIndex: i + 1, i: i + 1, j: null });

    return i + 1;
  }

  function sort(low, high) {
    if (low < high) {
      const pi = partition(low, high);
      sort(low, pi - 1);
      sort(pi + 1, high);
    } else if (low === high) {
      settled.add(low);
    }
  }

  record(`Starting with [${arr.join(', ')}]`, 1, { low: 0, high: n - 1, pivotIndex: null, i: null, j: null });
  sort(0, n - 1);
  record(`Sorted: [${arr.join(', ')}]`, 14, { low: null, high: null, pivotIndex: null, i: null, j: null });

  return { steps, sorted: arr };
}

if (typeof module !== 'undefined') module.exports = { quickSortSteps };

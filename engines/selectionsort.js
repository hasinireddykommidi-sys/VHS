// Selection Sort step engine — for each position, find the minimum in the
// remaining unsorted region and swap it into place.

function selectionSortSteps(inputArray) {
  const steps = [];
  const arr = [...inputArray];
  const n = arr.length;

  steps.push({
    description: `Starting with [${arr.join(', ')}]`,
    line: 1, array: [...arr], sortedUpTo: 0, currentPos: -1, minIndex: -1, compareIndex: -1,
  });

  for (let i = 0; i < n - 1; i++) {
    let minIndex = i;
    steps.push({
      description: `Looking for the smallest value from index ${i} onward — starting guess: index ${i} (${arr[i]})`,
      line: 3, array: [...arr], sortedUpTo: i, currentPos: i, minIndex, compareIndex: -1,
    });

    for (let j = i + 1; j < n; j++) {
      steps.push({
        description: `Comparing index ${j} (${arr[j]}) to current minimum index ${minIndex} (${arr[minIndex]})`,
        line: 5, array: [...arr], sortedUpTo: i, currentPos: i, minIndex, compareIndex: j,
      });
      if (arr[j] < arr[minIndex]) {
        minIndex = j;
        steps.push({
          description: `${arr[j]} is smaller — new minimum is index ${minIndex}`,
          line: 6, array: [...arr], sortedUpTo: i, currentPos: i, minIndex, compareIndex: j,
        });
      }
    }

    if (minIndex !== i) {
      [arr[i], arr[minIndex]] = [arr[minIndex], arr[i]];
      steps.push({
        description: `Swapping index ${i} and index ${minIndex} — array now [${arr.join(', ')}]`,
        line: 8, array: [...arr], sortedUpTo: i + 1, currentPos: i, minIndex: -1, compareIndex: -1,
      });
    } else {
      steps.push({
        description: `Index ${i} was already the minimum — no swap needed`,
        line: 8, array: [...arr], sortedUpTo: i + 1, currentPos: i, minIndex: -1, compareIndex: -1,
      });
    }
  }

  steps.push({
    description: `Sorted: [${arr.join(', ')}]`,
    line: 10, array: [...arr], sortedUpTo: n, currentPos: -1, minIndex: -1, compareIndex: -1,
  });

  return { steps, sorted: arr };
}

if (typeof module !== 'undefined') module.exports = { selectionSortSteps };

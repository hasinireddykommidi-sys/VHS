// Insertion Sort step engine — builds a sorted region from the left,
// shifting larger elements right to make room for the current key.

function insertionSortSteps(inputArray) {
  const steps = [];
  const arr = [...inputArray];
  const n = arr.length;

  steps.push({
    description: `Starting with [${arr.join(', ')}] — index 0 is trivially sorted`,
    line: 1, array: [...arr], sortedUpTo: 0, keyIndex: -1, compareIndex: -1, key: null,
  });

  for (let i = 1; i < n; i++) {
    const key = arr[i];
    steps.push({
      description: `Picking up key = ${key} (index ${i}) to insert into the sorted region`,
      line: 3, array: [...arr], sortedUpTo: i, keyIndex: i, compareIndex: -1, key,
    });

    let j = i - 1;
    while (j >= 0 && arr[j] > key) {
      steps.push({
        description: `${arr[j]} > ${key} — shifting ${arr[j]} right`,
        line: 5, array: [...arr], sortedUpTo: i, keyIndex: j + 1, compareIndex: j, key,
      });
      arr[j + 1] = arr[j];
      j--;
      steps.push({
        description: `Shifted. Array now [${arr.join(', ')}]`,
        line: 6, array: [...arr], sortedUpTo: i, keyIndex: j + 1, compareIndex: j, key,
      });
    }
    arr[j + 1] = key;
    steps.push({
      description: `Placing ${key} at index ${j + 1}`,
      line: 8, array: [...arr], sortedUpTo: i + 1, keyIndex: j + 1, compareIndex: -1, key: null,
    });
  }

  steps.push({
    description: `Sorted: [${arr.join(', ')}]`,
    line: 10, array: [...arr], sortedUpTo: n, keyIndex: -1, compareIndex: -1, key: null,
  });

  return { steps, sorted: arr };
}

if (typeof module !== 'undefined') module.exports = { insertionSortSteps };

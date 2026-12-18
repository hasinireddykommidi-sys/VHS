// Bubble Sort step engine — dynamic on any input array.

function bubbleSortSteps(inputArray) {
  const steps = [];
  const arr = [...inputArray];
  const n = arr.length;
  let sortedFrom = n; // indices >= sortedFrom are known sorted (bubbled to the end)

  steps.push({
    description: `Starting with [${arr.join(', ')}]`,
    line: 1,
    array: [...arr], compareIndices: [], swapped: false, sortedFrom,
  });

  for (let pass = 0; pass < n - 1; pass++) {
    let swappedThisPass = false;
    for (let i = 0; i < n - pass - 1; i++) {
      steps.push({
        description: `Comparing index ${i} (${arr[i]}) and index ${i + 1} (${arr[i + 1]})`,
        line: 3,
        array: [...arr], compareIndices: [i, i + 1], swapped: false, sortedFrom,
      });

      if (arr[i] > arr[i + 1]) {
        [arr[i], arr[i + 1]] = [arr[i + 1], arr[i]];
        swappedThisPass = true;
        steps.push({
          description: `${arr[i + 1]} > ${arr[i]} — swapping`,
          line: 5,
          array: [...arr], compareIndices: [i, i + 1], swapped: true, sortedFrom,
        });
      }
    }
    sortedFrom = n - pass - 1;
    if (!swappedThisPass) {
      sortedFrom = 0; // nothing swapped — already fully sorted
      break;
    }
  }

  steps.push({
    description: `Sorted: [${arr.join(', ')}]`,
    line: 9,
    array: [...arr], compareIndices: [], swapped: false, sortedFrom: 0,
  });

  return { steps, sorted: arr };
}

if (typeof module !== 'undefined') module.exports = { bubbleSortSteps };

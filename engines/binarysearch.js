// Binary Search step engine — dynamic on any array + target.
// Array is sorted first (binary search requires it) — this is done
// transparently and noted in the first step's description.

function binarySearchSteps(inputArray, target) {
  const steps = [];
  const arr = [...inputArray].sort((a, b) => a - b);
  const wasAlreadySorted = inputArray.every((v, i) => v === arr[i]);

  steps.push({
    description: wasAlreadySorted
      ? `Starting binary search for ${target} in [${arr.join(', ')}]`
      : `Array wasn't sorted — sorted it first: [${arr.join(', ')}]`,
    line: 1,
    array: arr,
    low: 0,
    high: arr.length - 1,
    mid: null,
    found: null,
  });

  let low = 0, high = arr.length - 1;
  let found = false;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    steps.push({
      description: `Checking middle: index ${mid} holds ${arr[mid]}`,
      line: 4,
      array: arr, low, high, mid, found: null,
    });

    if (arr[mid] === target) {
      steps.push({
        description: `Found ${target} at index ${mid}!`,
        line: 5,
        array: arr, low, high, mid, found: true,
      });
      found = true;
      break;
    } else if (arr[mid] < target) {
      steps.push({
        description: `${arr[mid]} < ${target} — search the right half`,
        line: 7,
        array: arr, low, high, mid, found: null,
      });
      low = mid + 1;
    } else {
      steps.push({
        description: `${arr[mid]} > ${target} — search the left half`,
        line: 9,
        array: arr, low, high, mid, found: null,
      });
      high = mid - 1;
    }
  }

  if (!found) {
    steps.push({
      description: `${target} is not in the array`,
      line: 11,
      array: arr, low, high, mid: null, found: false,
    });
  }

  return { steps, found };
}

if (typeof module !== 'undefined') module.exports = { binarySearchSteps };

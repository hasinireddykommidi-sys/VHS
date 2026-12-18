// Linear Search step engine — sequential scan, no sorting required.

function linearSearchSteps(inputArray, target) {
  const steps = [];
  const arr = [...inputArray];

  steps.push({
    description: `Searching for ${target} in [${arr.join(', ')}] from the start`,
    line: 1, array: arr, current: -1, found: null,
  });

  let foundIndex = -1;
  for (let i = 0; i < arr.length; i++) {
    steps.push({
      description: `Checking index ${i}: is ${arr[i]} equal to ${target}?`,
      line: 3, array: arr, current: i, found: null,
    });
    if (arr[i] === target) {
      steps.push({
        description: `Found ${target} at index ${i}!`,
        line: 4, array: arr, current: i, found: true,
      });
      foundIndex = i;
      break;
    }
  }

  if (foundIndex === -1) {
    steps.push({
      description: `Reached the end — ${target} is not in the array`,
      line: 7, array: arr, current: -1, found: false,
    });
  }

  return { steps, foundIndex };
}

if (typeof module !== 'undefined') module.exports = { linearSearchSteps };

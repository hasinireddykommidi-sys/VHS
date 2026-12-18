// Merge Sort step engine — dynamic on any input array.
// Produces a flat list of steps; each step includes enough info to draw
// the tree-split diagram (depth, node id, array contents, phase).

function mergeSortSteps(inputArray) {
  const steps = [];
  let nodeCounter = 0;

  function record(phase, depth, nodeId, data, line, description) {
    steps.push({
      index: steps.length,
      phase,        // 'split' | 'base' | 'compare' | 'merge'
      depth,
      nodeId,
      line,
      description,
      ...JSON.parse(JSON.stringify(data)),
    });
  }

  function sort(arr, depth, parentId) {
    const nodeId = nodeCounter++;

    if (arr.length <= 1) {
      record('base', depth, nodeId, { array: arr, parentId }, 4, `Base case: [${arr}]`);
      return { result: arr, nodeId };
    }

    const mid = Math.floor(arr.length / 2);
    record('split', depth, nodeId, { array: arr, parentId, mid }, 6, `Splitting [${arr}] at index ${mid}`);

    const leftRes = sort(arr.slice(0, mid), depth + 1, nodeId);
    const rightRes = sort(arr.slice(mid), depth + 1, nodeId);

    const merged = merge(leftRes.result, rightRes.result, depth, nodeId, leftRes.nodeId, rightRes.nodeId);
    return { result: merged, nodeId };
  }

  function merge(left, right, depth, nodeId, leftChildId, rightChildId) {
    const output = [];
    let i = 0, j = 0;

    while (i < left.length && j < right.length) {
      record('compare', depth, nodeId, {
        left, right, output, i, j, leftChildId, rightChildId,
      }, 24, `Comparing left[${i}]=${left[i]} vs right[${j}]=${right[j]}`);

      if (left[i] < right[j]) {
        output.push(left[i]); i++;
      } else {
        output.push(right[j]); j++;
      }
    }
    output.push(...left.slice(i));
    output.push(...right.slice(j));

    record('merge', depth, nodeId, {
      left, right, output, leftChildId, rightChildId,
    }, 35, `Merged into [${output}]`);

    return output;
  }

  const { result } = sort(inputArray, 0, null);
  return { sorted: result, steps };
}

if (typeof module !== 'undefined') module.exports = { mergeSortSteps };

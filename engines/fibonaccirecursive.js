// Recursive Fibonacci step engine — naive version with TWO recursive calls
// per non-base case, producing an actual branching call tree (unlike
// factorial's linear chain). This is deliberately inefficient — the point
// is to visually show why it's O(2^n) and set up the DP version as the fix.
// Uses the same nodeId/parentId/phase shape as mergesort's treeLayout.js
// so it can reuse that generic tree-layout logic.

function fibonacciRecursiveSteps(n) {
  const steps = [];
  let idCounter = 0;

  function fib(k, parentId, depth) {
    const id = idCounter++;
    steps.push({ phase: 'call', nodeId: id, parentId, depth, n: k, returnValue: null, line: 1, description: `Calling fib(${k})` });

    if (k <= 1) {
      steps.push({ phase: 'base', nodeId: id, parentId, depth, n: k, returnValue: k, line: 3, description: `Base case: fib(${k}) = ${k}` });
      return k;
    }

    const left = fib(k - 1, id, depth + 1);
    const right = fib(k - 2, id, depth + 1);
    const result = left + right;
    steps.push({ phase: 'return', nodeId: id, parentId, depth, n: k, returnValue: result, line: 6, description: `fib(${k}) = fib(${k - 1}) + fib(${k - 2}) = ${left} + ${right} = ${result}` });
    return result;
  }

  const result = fib(n, null, 0);
  steps.push({ phase: 'done', nodeId: null, parentId: null, depth: 0, n: null, returnValue: null, line: 8, description: `Final result: fib(${n}) = ${result}. Total calls made: ${idCounter}` });

  return { steps, result, totalCalls: idCounter };
}

if (typeof module !== 'undefined') module.exports = { fibonacciRecursiveSteps };

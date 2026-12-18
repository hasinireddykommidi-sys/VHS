// Recursion step engine — traces factorial(n) as an explicit call stack,
// recording a step for every call, base case, computation, and return.

function recursionSteps(n) {
  const steps = [];
  const stack = []; // current call stack, as an array of frames
  let idCounter = 0;

  function record(phase, description, extra = {}) {
    steps.push({
      phase, description,
      callStack: stack.map(f => ({ ...f })),
      ...extra,
    });
  }

  function factorial(k) {
    const id = idCounter++;
    const frame = { id, n: k, returnValue: null };
    stack.push(frame);
    record('call', `Calling factorial(${k})`, { activeId: id });

    let result;
    if (k <= 1) {
      frame.returnValue = 1;
      record('base', `Base case: factorial(${k}) = 1`, { activeId: id });
      result = 1;
    } else {
      const childResult = factorial(k - 1);
      frame.returnValue = k * childResult;
      record('compute', `factorial(${k}) = ${k} \u00d7 factorial(${k - 1}) = ${k} \u00d7 ${childResult} = ${frame.returnValue}`, { activeId: id });
      result = frame.returnValue;
    }

    record('return', `factorial(${k}) returns ${result}`, { activeId: id, returning: result });
    stack.pop();
    return result;
  }

  const result = factorial(n);
  record('done', `Final result: factorial(${n}) = ${result}`, { activeId: null });

  return { steps, result };
}

if (typeof module !== 'undefined') module.exports = { recursionSteps };

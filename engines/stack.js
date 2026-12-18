// Stack step engine — LIFO push/pop, dynamic on user actions.

function createStackEngine(initialValues = []) {
  let stack = [...initialValues];

  function snapshot() { return [...stack]; }

  function push(value) {
    const steps = [];
    steps.push({
      description: `Pushing ${value} onto the stack`,
      line: 3, stack: snapshot(), highlight: -1, pending: value,
    });
    stack.push(value);
    steps.push({
      description: `${value} is now on top. Stack size: ${stack.length}`,
      line: 4, stack: snapshot(), highlight: stack.length - 1, pending: null,
    });
    return steps;
  }

  function pop() {
    const steps = [];
    if (stack.length === 0) {
      steps.push({
        description: `Stack is empty — nothing to pop`,
        line: 7, stack: snapshot(), highlight: -1, pending: null,
      });
      return steps;
    }
    const top = stack[stack.length - 1];
    steps.push({
      description: `Popping ${top} from the top`,
      line: 8, stack: snapshot(), highlight: stack.length - 1, pending: null,
    });
    stack.pop();
    steps.push({
      description: `Removed ${top}. Stack size: ${stack.length}`,
      line: 9, stack: snapshot(), highlight: stack.length - 1, pending: null,
    });
    return steps;
  }

  function peek() {
    const steps = [];
    if (stack.length === 0) {
      steps.push({ description: `Stack is empty — nothing to peek`, line: 12, stack: snapshot(), highlight: -1, pending: null });
      return steps;
    }
    steps.push({
      description: `Top of stack is ${stack[stack.length - 1]}`,
      line: 12, stack: snapshot(), highlight: stack.length - 1, pending: null,
    });
    return steps;
  }

  return { push, pop, peek, snapshot };
}

if (typeof module !== 'undefined') module.exports = { createStackEngine };

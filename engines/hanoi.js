// Tower of Hanoi step engine — classic 3-peg recursive puzzle.
// Disks are represented by size (n = largest, 1 = smallest).

function hanoiSteps(n) {
  const steps = [];
  const pegs = { A: [], B: [], C: [] };
  for (let size = n; size >= 1; size--) pegs.A.push(size); // largest at bottom

  function snapshot() { return { A: [...pegs.A], B: [...pegs.B], C: [...pegs.C] }; }

  function move(from, to) {
    const disk = pegs[from].pop();
    pegs[to].push(disk);
    steps.push({
      description: `Move disk ${disk} from ${from} to ${to}`,
      line: 3, pegs: snapshot(), from, to, disk,
    });
  }

  function hanoi(k, source, target, auxiliary) {
    if (k === 0) return;
    hanoi(k - 1, source, auxiliary, target);
    move(source, target);
    hanoi(k - 1, auxiliary, target, source);
  }

  steps.push({ description: `Starting with ${n} disk(s) on peg A`, line: 1, pegs: snapshot(), from: null, to: null, disk: null });
  hanoi(n, 'A', 'C', 'B');
  steps.push({ description: `Done! All ${n} disks moved to peg C in ${steps.length - 1} moves`, line: 8, pegs: snapshot(), from: null, to: null, disk: null });

  return { steps, totalMoves: steps.length - 2 };
}

if (typeof module !== 'undefined') module.exports = { hanoiSteps };

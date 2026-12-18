// Fibonacci (bottom-up DP) step engine — builds a 1D table left to right,
// each cell computed from the two before it. Directly contrasts with the
// recursive version's exponential blowup.

function fibDPSteps(n) {
  const steps = [];
  const dp = new Array(n + 1).fill(0);
  if (n >= 1) dp[1] = 1;

  steps.push({
    description: n >= 1 ? `Base cases: dp[0] = 0, dp[1] = 1` : `Base case: dp[0] = 0`,
    line: 2, table: [...dp], current: n >= 1 ? 1 : 0, sourceA: -1, sourceB: -1,
  });

  for (let i = 2; i <= n; i++) {
    steps.push({
      description: `Computing dp[${i}] = dp[${i - 1}] + dp[${i - 2}]`,
      line: 5, table: [...dp], current: i, sourceA: i - 1, sourceB: i - 2,
    });
    dp[i] = dp[i - 1] + dp[i - 2];
    steps.push({
      description: `dp[${i}] = ${dp[i - 1]} + ${dp[i - 2]} = ${dp[i]}`,
      line: 5, table: [...dp], current: i, sourceA: i - 1, sourceB: i - 2,
    });
  }

  steps.push({
    description: `Done. fib(${n}) = ${dp[n]}`,
    line: 7, table: [...dp], current: -1, sourceA: -1, sourceB: -1,
  });

  return { steps, result: dp[n] };
}

if (typeof module !== 'undefined') module.exports = { fibDPSteps };

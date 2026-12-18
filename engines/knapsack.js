// 0/1 Knapsack step engine — bottom-up DP table.
// dp[i][w] = max value achievable using the first i items with capacity w.

function knapsackSteps(weights, values, capacity) {
  const steps = [];
  const n = weights.length;
  const dp = Array.from({ length: n + 1 }, () => new Array(capacity + 1).fill(0));

  function snapshotTable() { return dp.map(row => [...row]); }

  steps.push({
    description: `Building a table: ${n} items \u00d7 capacity 0..${capacity}. Row 0 (no items) is all zeros.`,
    line: 2, table: snapshotTable(), row: 0, col: -1, itemIndex: -1, decision: null,
  });

  for (let i = 1; i <= n; i++) {
    const weight = weights[i - 1], value = values[i - 1];
    for (let w = 0; w <= capacity; w++) {
      if (weight > w) {
        dp[i][w] = dp[i - 1][w];
        steps.push({
          description: `Item ${i} (w=${weight}, v=${value}) doesn't fit in capacity ${w} — copy value from row above: ${dp[i][w]}`,
          line: 5, table: snapshotTable(), row: i, col: w, itemIndex: i - 1, decision: 'skip-too-heavy',
        });
      } else {
        const withoutItem = dp[i - 1][w];
        const withItem = dp[i - 1][w - weight] + value;
        steps.push({
          description: `Item ${i} (w=${weight}, v=${value}) at capacity ${w}: compare skip (${withoutItem}) vs take (${withItem})`,
          line: 8, table: snapshotTable(), row: i, col: w, itemIndex: i - 1, decision: 'comparing',
          compareRow: i - 1, compareColSkip: w, compareColTake: w - weight,
        });
        dp[i][w] = Math.max(withoutItem, withItem);
        steps.push({
          description: withItem > withoutItem
            ? `Taking item ${i} is better: ${withItem} > ${withoutItem}`
            : `Skipping item ${i} is at least as good: ${withoutItem} >= ${withItem}`,
          line: 10, table: snapshotTable(), row: i, col: w, itemIndex: i - 1,
          decision: withItem > withoutItem ? 'take' : 'skip',
        });
      }
    }
  }

  steps.push({
    description: `Done. Maximum value achievable: ${dp[n][capacity]}`,
    line: 13, table: snapshotTable(), row: n, col: capacity, itemIndex: -1, decision: 'final',
  });

  // backtrack to find which items were taken, for a nice summary
  const chosen = [];
  let w = capacity;
  for (let i = n; i > 0; i--) {
    if (dp[i][w] !== dp[i - 1][w]) {
      chosen.push(i - 1);
      w -= weights[i - 1];
    }
  }
  chosen.reverse();

  return { steps, maxValue: dp[n][capacity], chosenItems: chosen, table: dp };
}

if (typeof module !== 'undefined') module.exports = { knapsackSteps };

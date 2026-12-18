// Longest Common Subsequence step engine — 2D DP table, same shape as
// Knapsack's engine, so it reuses the same table renderer.

function lcsSteps(strA, strB) {
  const steps = [];
  const m = strA.length, n = strB.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));

  function snapshot() { return dp.map(row => [...row]); }

  steps.push({
    description: `Comparing "${strA}" and "${strB}" \u2014 row/col 0 (empty string) is all zeros`,
    line: 2, table: snapshot(), row: 0, col: -1, match: null,
  });

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (strA[i - 1] === strB[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
        steps.push({
          description: `'${strA[i - 1]}' matches '${strB[j - 1]}' \u2014 dp[${i}][${j}] = dp[${i - 1}][${j - 1}] + 1 = ${dp[i][j]}`,
          line: 5, table: snapshot(), row: i, col: j, match: true,
        });
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
        steps.push({
          description: `'${strA[i - 1]}' \u2260 '${strB[j - 1]}' \u2014 dp[${i}][${j}] = max(dp[${i - 1}][${j}], dp[${i}][${j - 1}]) = ${dp[i][j]}`,
          line: 8, table: snapshot(), row: i, col: j, match: false,
        });
      }
    }
  }

  steps.push({
    description: `Done. Longest common subsequence length = ${dp[m][n]}`,
    line: 11, table: snapshot(), row: m, col: n, match: null,
  });

  return { steps, length: dp[m][n], table: dp };
}

if (typeof module !== 'undefined') module.exports = { lcsSteps };

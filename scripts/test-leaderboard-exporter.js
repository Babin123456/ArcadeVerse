const test = require('node:test');
const assert = require('node:assert/strict');
const exp = require('../assets/js/leaderboard-exporter.js');

test('leaderboard exporter formats RFC 4180 CSV and JSON snapshot cleanly', () => {
  const csv = exp.toCsv([
    { rank: 1, github: 'Babin123456', gamesCount: 12, categories: ['arcade', 'puzzle'] },
    { rank: 2, github: 'dev, "test"', gamesCount: 3, categories: ['rhythm'] }
  ]);
  const lines = csv.split('\r\n');
  assert.equal(lines[0], 'rank,github,gamesCount,categories');
  assert.equal(lines[2], '2,"dev, ""test""",3,rhythm');

  const snap = JSON.parse(exp.toJsonSnapshot([{ github: 'Babin123456', gamesCount: 12 }], 'babin'));
  assert.equal(snap.totalContributors, 1);
  assert.equal(snap.filterQuery, 'babin');
});

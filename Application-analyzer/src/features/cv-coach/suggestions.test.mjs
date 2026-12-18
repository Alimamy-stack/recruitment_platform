import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { compareCv } from './suggestions.mjs';

test('separates demonstrated work from interest and missing evidence', () => {
  const output = compareCv('Built a React dashboard for a community service. Interested in pytest.\nUsed Git for code reviews.');
  assert.deepEqual(output.matched, ['Building software', 'Version control and collaboration']);
  assert.deepEqual(output.unshown, ['Testing and debugging']);
  assert.match(output.next, /test/i);
});

test('negation and an unsupported keyword list cannot count as proof', () => {
  assert.deepEqual(compareCv('Did not build with Django. Git, React, pytest.').matched, []);
});

test('handles complete evidence without adding another missing skill', () => {
  const output = compareCv('Built a REST API. Wrote unit tests. Reviewed pull requests.');
  assert.equal(output.matched.length, 3);
  assert.equal(output.unshown.length, 0);
  assert.match(output.next, /concrete result/i);
});

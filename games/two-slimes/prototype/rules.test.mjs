import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {LEVELS} from './levels.js';
import {parseLevel, play, isWon} from './rules.js';

const solutions = JSON.parse(await readFile(new URL('./solutions.json', import.meta.url), 'utf8'));

for (const [i, source] of LEVELS.entries()) {
  test(`${source.id}: the stored solution still wins`, () => {
    let {level, state} = parseLevel(source);
    for (const [player, command] of solutions[i].path) {
      const result = play(level, state, player, command);
      assert.ok(result, `${player} ${command} does nothing`);
      state = result.state;
    }
    assert.equal(isWon(level, state), true);
  });

  test(`${source.id}: needs merging, inner powers and every item`, () => {
    const {withoutMerge, withoutInnerPower, withoutItem} = solutions[i];
    assert.deepEqual([withoutMerge, withoutInnerPower, ...new Set(Object.values(withoutItem))], ['impossible', 'impossible', 'impossible']);
  });
}

function room(...rows) { return parseLevel({map: rows}); }

test('a slime carrying a stone cannot jump, an empty one can', () => {
  const {level, state} = room('#######', '#.....#', '#BsA###', '#######');
  assert.equal(play(level, state, 'a', 'up').state.a.y, 1);
  const facingAway = play(level, state, 'a', 'left').state, heavy = play(level, facingAway, 'a', 'item').state;
  assert.equal(heavy.a.item, 'stone');
  const beside = play(level, heavy, 'a', 'right').state;
  assert.equal(play(level, beside, 'a', 'up'), null);
});

test('a merged slime frees its friend', () => {
  const {level, state} = room('######', '#.AB.#', '######');
  const merged = play(level, state, 'a', 'friend').state;
  assert.equal(merged.inside, 'b');
  assert.equal(play(level, merged, 'b', 'friend').state.inside, null);
});

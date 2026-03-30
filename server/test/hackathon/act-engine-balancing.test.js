'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const {
  buildBalancedGroupsFromPreferences,
  getTeamSizeRule,
  isValidTwoTeamSplit,
} = require('../../src/hackathon/act-engine');

describe('ActEngine balancing helpers', () => {
  it('should return a balanced 2+2 team size rule for four players', () => {
    assert.deepEqual(getTeamSizeRule(['a', 'b', 'c', 'd']), {
      min: 2,
      max: 2,
      exact: [2, 2],
    });
  });

  it('should validate balanced team splits for four players', () => {
    assert.equal(isValidTwoTeamSplit(['a', 'b'], ['c', 'd'], ['a', 'b', 'c', 'd']), true);
    assert.equal(isValidTwoTeamSplit(['a', 'b', 'c'], ['d'], ['a', 'b', 'c', 'd']), false);
  });

  it('should choose the strongest mutual-preference partition for four players', () => {
    const result = buildBalancedGroupsFromPreferences(
      ['alice', 'bob', 'carol', 'dave'],
      {
        alice: { wantMost: 'bob', wantLeast: 'dave', reason: 'pair-1' },
        bob: { wantMost: 'alice', wantLeast: 'dave', reason: 'pair-1' },
        carol: { wantMost: 'dave', wantLeast: 'alice', reason: 'pair-2' },
        dave: { wantMost: 'carol', wantLeast: 'alice', reason: 'pair-2' },
      }
    );

    assert.deepEqual(result.groups, {
      teamA: ['alice', 'bob'],
      teamB: ['carol', 'dave'],
    });
    assert.equal(result.matching.algorithm, 'balanced-partition');
    assert.equal(result.matching.teamSizeRule.max, 2);
    assert.equal(result.matching.mutualWantPairs, 2);
  });
});

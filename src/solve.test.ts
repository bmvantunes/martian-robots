import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { solve } from './solve.ts';

const invalidInputs = [
  ['absent bounds', '', /Line 1: expected upper-right/u],
  ['oversized grid', '51 2', /Line 1: expected an integer/u],
  ['negative coordinate', '2 1\n-1 0 N\nR', /Line 2: expected an integer/u],
  ['fractional coordinate', '2 1\n1.5 0 N\nR', /Line 2: expected an integer/u],
  ['start outside grid', '2 1\n1 2 N\nR', /Line 2: robot starts outside/u],
  ['unknown heading', '2 1\n1 0 X\nR', /Line 2: expected X Y/u],
  ['missing instruction line', '2 1\n1 0 N\n', /Line 3: missing instructions/u],
  ['100 instructions', `2 1\n1 0 N\n${'L'.repeat(100)}`, /Line 3: expected fewer/u],
  ['101 instructions', `2 1\n1 0 N\n${'L'.repeat(101)}`, /Line 3: expected fewer/u],
  ['oversized Y bound', '1 51', /Line 1: expected an integer/u],
  ['start beyond the east edge', '1 1\n2 0 N\nL', /Line 2: robot starts outside/u],
  ['fractional Y coordinate', '1 1\n0 0.5 N\nF', /Line 2: expected an integer/u],
  ['extra grid field', '1 1 1', /Line 1: expected upper-right/u],
  ['extra position field', '1 1\n0 0 N E\nF', /Line 2: expected X Y/u],
  ['space inside commands', '1 1\n0 0 N\nF R', /Line 3: unknown command/u],
  ['exponent in a coordinate', '1e0 1', /Line 1: expected an integer/u],
  ['trailing text in a coordinate', '1x 1', /Line 1: expected an integer/u],
] as const;

describe('Input and output', () => {
  it('starts each run with a fresh world, even for a single-point grid', () => {
    const input = '0 0\n0 0 W\nF\n0 0 N\nFRF';
    assert.equal(solve(input), '0 0 W LOST\n0 0 E');
    assert.equal(solve(input), '0 0 W LOST\n0 0 E');
  });

  it('keeps scents separate on a grid taller than it is wide', () => {
    const input = '1 2\n1 0 E\nF\n0 1 W\nF\n0 2 N\nF';
    assert.equal(solve(input), '1 0 E LOST\n0 1 W LOST\n0 2 N LOST');
  });

  it('distinguishes the scents at (1, 11) and (11, 1)', () => {
    const input = '11 11\n1 11 N\nF\n11 1 E\nF';
    assert.equal(solve(input), '1 11 N LOST\n11 1 E LOST');
  });

  it('accepts coordinates up to 50 and 99 instructions', () => {
    assert.equal(solve(`50 50\n49 50 E\nF${'R'.repeat(98)}`), '50 50 W');
  });

  it('accepts CRLF, tabs, blank separators and an empty instruction line', () => {
    assert.equal(solve('2\t1\r\n\r\n0  0 E\r\n\r\n1 1 S\r\n  F  \r\n'), '0 0 E\n1 0 S');
  });

  it('leaves the robot in place for an explicitly empty final instruction line', () => {
    assert.equal(solve('1 1\n0 0 N\n\n'), '0 0 N');
  });

  it('returns an empty string for a world with no robots', () => {
    assert.equal(solve('5 3\n'), '');
  });

  for (const [name, input, error] of invalidInputs) {
    it(`rejects ${name}`, () => {
      assert.throws(() => solve(input), error);
    });
  }
});

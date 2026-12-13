import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { World } from './world.ts';

describe('Movement and boundaries', () => {
  it('rejects an invalid heading from a JavaScript caller', () => {
    const world = new World({ x: 1, y: 1 });
    assert.throws(
      // @ts-expect-error JavaScript callers can bypass the heading type.
      () => world.run({ x: 0, y: 0, heading: 'X' }, []),
      RangeError,
    );
  });

  it('wraps between west and north without moving', () => {
    const world = new World({ x: 2, y: 2 });
    const north = { x: 1, y: 1, heading: 'N' } as const;
    const west = { x: 1, y: 1, heading: 'W' } as const;

    assert.deepEqual(world.run(north, ['L']), { ...west, lost: false });
    assert.deepEqual(world.run(west, ['R']), { ...north, lost: false });
  });

  it('steps forward in each direction', () => {
    const world = new World({ x: 2, y: 2 });
    const centre = { x: 1, y: 1 };

    for (const [heading, x, y] of [
      ['N', 1, 2],
      ['E', 2, 1],
      ['S', 1, 0],
      ['W', 0, 1],
    ] as const) {
      assert.deepEqual(world.run({ ...centre, heading }, ['F']), { x, y, heading, lost: false });
    }
  });

  it('keeps its bounds when the original coordinates change', () => {
    const corner = { x: 1, y: 1 };
    const world = new World(corner);
    corner.y = 2;

    assert.equal(world.contains({ x: 1, y: 2 }), false);
  });

  it('stops at the first fall and reports the last valid point and heading', () => {
    const world = new World({ x: 2, y: 1 });
    const result = world.run({ x: 0, y: 0, heading: 'N' }, ['R', 'F', 'F', 'F', 'L', 'F']);

    assert.deepEqual(result, { x: 2, y: 0, heading: 'E', lost: true });
  });
});

describe('Scents', () => {
  it('ignores repeated falls and still allows a turn and a safe step', () => {
    const world = new World({ x: 2, y: 2 });
    const edge = { x: 1, y: 2, heading: 'N' } as const;

    assert.deepEqual(world.run(edge, ['F']), { ...edge, lost: true });
    const result = world.run({ x: 1, y: 1, heading: 'N' }, ['F', 'F', 'F', 'R', 'F']);
    assert.deepEqual(result, { x: 2, y: 2, heading: 'E', lost: false });
  });

  it('protects both outward directions at a corner', () => {
    const world = new World({ x: 2, y: 2 });
    const north = { x: 2, y: 2, heading: 'N' } as const;
    const east = { x: 2, y: 2, heading: 'E' } as const;

    assert.deepEqual(world.run(north, ['F']), { ...north, lost: true });
    assert.deepEqual(world.run(east, ['F']), { ...east, lost: false });
  });

  it('allows a robot to fall at a different point after ignoring one fall', () => {
    const world = new World({ x: 2, y: 1 });
    const start = { x: 0, y: 1, heading: 'N' } as const;

    assert.deepEqual(world.run(start, ['F']), { ...start, lost: true });
    const result = world.run(start, ['F', 'R', 'F', 'F', 'F', 'L']);
    assert.deepEqual(result, { x: 2, y: 1, heading: 'E', lost: true });
  });

  it('remembers each point across intervening robots', () => {
    const world = new World({ x: 2, y: 1 });
    const left = { x: 0, y: 0, heading: 'S' } as const;
    const right = { x: 1, y: 0, heading: 'S' } as const;

    assert.deepEqual(world.run(left, ['F']), { ...left, lost: true });
    assert.deepEqual(world.run(right, ['F']), { ...right, lost: true });
    assert.deepEqual(world.run(left, ['F']), { ...left, lost: false });
    assert.deepEqual(world.run(right, ['F']), { ...right, lost: false });
  });
});

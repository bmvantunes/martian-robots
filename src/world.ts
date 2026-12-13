// Clockwise from north, so turning right advances one index.
const directions = [
  { heading: 'N', vector: [0, 1] },
  { heading: 'E', vector: [1, 0] },
  { heading: 'S', vector: [0, -1] },
  { heading: 'W', vector: [-1, 0] },
] as const;
const directionCount = directions.length;

type Direction = (typeof directions)[number];
type Heading = Direction['heading'];
type Vector = Direction['vector'];
type Point = { readonly x: number; readonly y: number };
export type Position = Point & { readonly heading: Heading };
type Result = Position & { readonly lost: boolean };

function getDirectionIndex(heading: string): number {
  return directions.findIndex((direction) => direction.heading === heading);
}

export function isHeading(value: string): value is Heading {
  return getDirectionIndex(value) !== -1;
}

function directionAt(index: number): Direction {
  const direction = directions[index];
  if (direction === undefined) {
    throw new RangeError(`Invalid direction index: ${index}`);
  }
  return direction;
}

const turnOffsets = { L: -1, R: 1 } as const;
type Turn = keyof typeof turnOffsets;

function isTurn(value: string): value is Turn {
  return Object.hasOwn(turnOffsets, value);
}

const moves = {
  F: (position: Point, [dx, dy]: Vector) => ({
    x: position.x + dx,
    y: position.y + dy,
  }),
};

type Command = Turn | keyof typeof moves;

export function isCommand(value: string): value is Command {
  return isTurn(value) || Object.hasOwn(moves, value);
}

export class World {
  private readonly upperRight: Point;
  private readonly scentedPositions = new Set<string>();

  constructor(upperRight: Point) {
    this.upperRight = { ...upperRight };
  }

  contains({ x, y }: Point): boolean {
    return x >= 0 && x <= this.upperRight.x && y >= 0 && y <= this.upperRight.y;
  }

  run(startPosition: Position, instructions: readonly Command[]): Result {
    let directionIndex = getDirectionIndex(startPosition.heading);
    let position = { x: startPosition.x, y: startPosition.y };
    let lost = false;

    for (const command of instructions) {
      if (isTurn(command)) {
        directionIndex = (directionIndex + turnOffsets[command] + directionCount) % directionCount;
        continue;
      }

      const { vector } = directionAt(directionIndex);
      const nextPosition = moves[command](position, vector);

      if (this.contains(nextPosition)) {
        position = nextPosition;
        continue;
      }

      // A scent protects every outward move from the same point, even at a corner.
      const positionKey = `${position.x},${position.y}`;
      if (this.scentedPositions.has(positionKey)) {
        continue;
      }

      this.scentedPositions.add(positionKey);
      lost = true;
      break;
    }

    return { ...position, heading: directionAt(directionIndex).heading, lost };
  }
}

import { World, isCommand, isHeading, type Position } from './world.ts';

function coordinate(token: string, lineNumber: number): number {
  const value = Number(token);
  if (!/^\d+$/u.test(token) || value > 50) {
    throw new Error(`Line ${lineNumber}: expected an integer from 0 to 50, got "${token}"`);
  }
  return value;
}

function parseWorld(text: string): World {
  const [x, y, extra] = text.trim().split(/\s+/u);
  if (x === undefined || y === undefined || extra !== undefined) {
    throw new Error('Line 1: expected upper-right coordinates X Y');
  }
  return new World({ x: coordinate(x, 1), y: coordinate(y, 1) });
}

function parsePosition(text: string, lineNumber: number): Position {
  const [x, y, heading, extra] = text.trim().split(/\s+/u);
  if (
    x === undefined ||
    y === undefined ||
    heading === undefined ||
    !isHeading(heading) ||
    extra !== undefined
  ) {
    throw new Error(`Line ${lineNumber}: expected X Y and a heading (N, E, S or W)`);
  }
  return { x: coordinate(x, lineNumber), y: coordinate(y, lineNumber), heading };
}

function parseInstructions(text: string | undefined, lineNumber: number) {
  if (text === undefined) {
    throw new Error(`Line ${lineNumber}: missing instructions`);
  }
  const instructions = text.trim();
  if (instructions.length >= 100) {
    throw new Error(`Line ${lineNumber}: expected fewer than 100 instructions`);
  }
  return Array.from(instructions, (command) => {
    if (!isCommand(command)) {
      throw new Error(`Line ${lineNumber}: unknown command "${command}"`);
    }
    return command;
  });
}

export function solve(input: string): string {
  const lines = input.split(/\r?\n/u);
  // A trailing newline terminates the last line. A second one represents an empty line.
  if (lines.at(-1) === '') {
    lines.pop();
  }

  const world = parseWorld(lines[0] ?? '');
  const outputLines: string[] = [];

  let lineNumber = 1;
  while (lineNumber < lines.length) {
    const positionLine = lines[lineNumber++];
    if (positionLine === undefined || positionLine.trim() === '') {
      continue;
    }

    const startPosition = parsePosition(positionLine, lineNumber);
    if (!world.contains(startPosition)) {
      throw new Error(`Line ${lineNumber}: robot starts outside the grid`);
    }

    const instructionLine = lines[lineNumber++];
    const instructions = parseInstructions(instructionLine, lineNumber);
    const { x, y, heading, lost } = world.run(startPosition, instructions);
    outputLines.push(`${x} ${y} ${heading}${lost ? ' LOST' : ''}`);
  }

  return outputLines.join('\n');
}

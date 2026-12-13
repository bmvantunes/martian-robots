import { readFileSync } from 'node:fs';
import { solve } from './solve.ts';

try {
  const output = solve(readFileSync(0, 'utf8'));
  if (output.length > 0) {
    console.log(output);
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}

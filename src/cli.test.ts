import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

function runCli(input: string) {
  const script = fileURLToPath(new URL('./cli.ts', import.meta.url));
  return spawnSync(process.execPath, [script], { input, encoding: 'utf8' });
}

describe('CLI', () => {
  it('reproduces the sample output exactly', () => {
    const sample = readFileSync(new URL('../sample.txt', import.meta.url), 'utf8');
    const { status, stdout, stderr } = runCli(sample);
    assert.equal(status, 0);
    assert.equal(stderr, '');
    assert.equal(stdout, '1 1 E\n3 3 N LOST\n2 3 S\n');
  });

  it('validates commands even after a fatal step and emits no partial results', () => {
    const { status, stdout, stderr } = runCli('5 3\n0 0 N\nF\n5 1 E\nFX');
    assert.equal(status, 1);
    assert.equal(stdout, '');
    assert.match(stderr, /Line 5: unknown command "X"/u);
  });

  it('reports a non-Error thrown while writing output', () => {
    const script = `
      console.log = () => { throw 'output unavailable'; };
      await import('./cli.ts');
    `;
    const { status, stdout, stderr } = spawnSync(
      process.execPath,
      ['--input-type=module', '--eval', script],
      { cwd: new URL('.', import.meta.url), input: '1 1\n0 0 N\nF', encoding: 'utf8' },
    );
    assert.equal(status, 1);
    assert.equal(stdout, '');
    assert.equal(stderr, 'output unavailable\n');
  });
});

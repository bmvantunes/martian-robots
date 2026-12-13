# Martian Robots

Run with Node.js 24.12 or later. Node executes the TypeScript directly, so the
CLI and tests need no build step or package installation.

```sh
node src/cli.ts < sample.txt
npm test
```

Expected output for the sample

```text
1 1 E
3 3 N LOST
2 3 S
```

Each test file sits beside the module it covers in `src`. To run just the
movement and scent tests, use `node --test src/world.test.ts`.
Run `npm run test:coverage` for a line, branch and function coverage report.

## Development checks

From the project root, install the development tools and run all checks.

```sh
npm ci
npm run check
```

`npm run check` checks formatting, runs type-aware linting and strict TypeScript
checks, then runs the tests. Linting and type checking cover the implementation
and its tests. Any lint warning fails the command. Project files stay unchanged.

| Tool       | Check only             | Apply fixes        |
| ---------- | ---------------------- | ------------------ |
| Oxfmt      | `npm run format:check` | `npm run format`   |
| Oxlint     | `npm run lint`         | `npm run lint:fix` |
| TypeScript | `npm run typecheck`    | —                  |

The project uses exact versions for direct dependencies. Run `npm outdated`
to check for updates. To upgrade a package, run `npm install <package>@latest`
with `-D` for development tools, then run `npm run check`. Commit both
`package.json` and `package-lock.json` when the versions change.

## Input

The first line gives the inclusive upper-right corner `maxX maxY`. Each robot
then takes two lines, a starting position such as `1 1 E` and up to 99 commands
(`L`, `R` or `F`). Coordinates are integers from 0 to 50 and starts must lie
inside the grid.

Blank lines between robots are skipped. Leading and trailing spaces on an
instruction line are ignored. Spaces between commands are invalid.
An explicitly empty instruction line leaves the robot in place. A missing
line is an error. The CLI validates each
full command string and buffers results so that invalid input produces a line
number on stderr, exit code 1 and no partial output.

## Design decisions

- Each entry in `directions` pairs a heading with its movement vector.
  The entries run clockwise (`N E S W`). A right turn adds one to the index
  and a left turn subtracts one. Adding four before taking the remainder
  makes a left turn from north land at index three (west).
- A forward step adds the current direction's vector. The robot only commits
  to the new position if it lies inside the grid, so a lost robot still
  reports its last valid position.
- Only a move off the grid checks for a scent at the departure point. A first
  fall ends that robot's run. Later robots skip just that command and carry on.
- Scents belong to coordinates. At the north-east corner, a fall to the north
  also protects a later robot heading east. Each input gets its own world.
- The parser recognises commands from `turnOffsets` and `moves`.
  Adding a backwards step would require a handler subtracting the vector
  and tests. The parser picks up the new key and the same boundary rules
  apply. A multi-step command would need to check intermediate points too.

Processing is linear in the input size. The world stores only scented points.
The CLI keeps the input and output in memory for simple error handling.
For very large batches, streaming would reduce memory use at the cost of
potentially emitting results before a later error.

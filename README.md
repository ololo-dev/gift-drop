# Gift Drop

A New Year puzzle for the browser. Gifts fall into the sleigh one by one;
turn them, slide them and pack them tight. A row with no gaps disappears and
makes room for more.

## Rules

- The well is 10 cells wide and 18 rows tall.
- Seven gifts: the box, the ribbon, the candy cane, the sock, the mitten, the
  tree and the bell. The next one is shown beside the well.
- A completed row disappears and everything above it falls one row down.
- Each cleared row is worth **100 points**. Rows cleared together are each
  worth the same.
- Every 5 cleared rows the level goes up and the gifts fall faster.
- The game is over when a new gift has no room at the top.

## Controls

| Key       | What it does       |
| --------- | ------------------ |
| `←` `→`   | move the gift      |
| `↑`       | turn it            |
| `↓`       | one row down       |
| `Space`   | drop it            |
| `P`       | pause              |
| `Enter`   | play again         |

## Run it

```sh
npm start        # http://localhost:5173
npm test
```

No dependencies to install: the game is plain ES modules served by
`server.js`, and the tests run on Node's own test runner (Node 20 or newer).

`http://localhost:5173/?demo=1` lets the elf play by itself;
`&seed=7` makes it the same game every time.

## Where things are

- `src/board.js` — the well: collisions, landing, clearing rows
- `src/gifts.js` — the gifts and how they turn
- `src/game.js` — the rules: moving, landing, score, levels
- `src/elf.js` — the demo player
- `src/render.js`, `src/main.js` — drawing and the keyboard
- `test/` — the tests

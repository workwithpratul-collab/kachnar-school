# Kachnar School

A concept website for a CBSE day school in Raipur, in Hindi and English. The school is not real, and the fees, names and numbers are samples.

Live: https://workwithpratul-collab.github.io/kachnar-school/

A parent walks through one school day. A drawing on a ruled page folds up into a paper school, and the bell takes them from stop to stop: the wall, assembly, classroom, workshop, lunch, last bell, school bag. The class they pick at the wall changes the board, the workshop and the fee bill.

## Run it

1. Open this folder in VS Code.
2. Open the terminal inside VS Code and run `npm install`, then `npm run dev`.
3. Open the address it prints.

| Command | What it does |
|---|---|
| `npm run check` | Lint, types, unit tests, build, project checks, security |
| `npm run test:browser` | Walks the whole site on a phone and a desktop |

Pushing to `main` runs every check and then publishes.

## Where things are

| Folder | What is in it |
|---|---|
| `pages/` | The page templates. Built pages for both languages come from here |
| `src/data/words.json` | Every word, in both languages |
| `src/data/school.js` | Classes, fees, timings, bus routes |
| `src/world/` | The paper world: loading, folding, light, lens |
| `src/ui/` | What each stop does, the contact note, the slip, the bill, the office board |
| `public/day/` | The ten paper scenes: shape (`s*.bin`), light (`l*.webp`), still picture (`p*.webp`) |
| `tools/paper/` | The Blender scripts that made the scenes |

Read [DECISIONS.md](DECISIONS.md) for why it is built this way, [docs/DESIGN.md](docs/DESIGN.md) for the look, and [docs/HANDOVER.md](docs/HANDOVER.md) before giving it to a real school.

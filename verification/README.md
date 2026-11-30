# Offline verification harness

Used to verify this project in an environment where `next`, `framer-motion` and `lucide-react`
could not be installed. **It is not part of the website and is not needed once `npm install` works.**

- `build.mjs` builds a static export of `../src` into `./out` (esbuild + React SSR + Tailwind v4 compiler),
  with the stand-ins in `./shims` for the three missing packages.
- `test.mjs` runs the 83 Playwright checks in `../TEST-REPORT.md` against a static server on port 4173
  (`cd out && python3 -m http.server 4173`).
- `tsconfig.check.json` + `types/` typecheck `../src` against minimal declaration stubs.

The scripts resolve tooling from `/opt/npm-tools/node_modules`; adjust `NM` in `build.mjs` for another machine.
With real dependencies installed, prefer `npm run build`, `npm run typecheck` and `npm run preview`.

# ADR 06: Freeze the graph toolchain

**Accepted.** Pin Node in `.node-version` and `engines.node`, and pnpm in `packageManager`. Commit `pnpm-lock.yaml`. Re-resolving dependencies during scheduled builds made a green local run poor evidence for the next scheduled run. CI installs with `pnpm install --frozen-lockfile --ignore-scripts`. The pipeline uses built-in SQLite and published WASM files; the obsolete extra sql.js install is not needed. Native lifecycle scripts are not required by these tests.

Keep a single package until there is a second independent consumer. Corepack or the version of pnpm named by the manifest works locally. Start with a clean checkout, not a hoisted npm dependency tree. Run `pnpm run check:glossa`. When upgrading, update both Node pins together, regenerate the lock with the pinned pnpm, and verify every grammar on a clean install. Review new dependencies and lifecycle needs explicitly.

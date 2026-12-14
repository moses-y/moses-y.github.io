# 5. Glossa quality gates

## One owner per helper

The module and tree cards use CBDom.esc, and the controller uses CBDom.idOf. Keep null inputs empty. The colour selector in code-brain.js owns grade switching; the older attach path had no caller. Private functions stay private instead of being exposed on window for hypothetical clients. The browser driver still needs window.__codeBrain.

## Static boundary

Run `node src/checks/glossa-quality.js` after installing development dependencies. ESLint checks lexical scope (including unused bindings), unreachable statements, redeclarations and duplicate keys. The extra visitor checks the classic-script contracts used here: direct window/global/root providers, named member access, the dom alias, and literal relative CommonJS requires. It follows the browser and CLI entry points, checks script inclusion, detects dependency cycles, and caps these JS files at 450 lines. The external regression handle is exempt from export checks.

Identical function bodies of at least 45 tokens fail even if formatting differs. This is not semantic clone detection. Dynamic keys, aliases, side-effect-only scripts and new module conventions need an explicit checker update. The existing test-globals.js additionally checks browser names. Scope is Glossa, not generated bundles or unrelated products.

## Real graphs in CI

`npm run check:glossa` also runs the synthetic relation invariants and checks every nonempty published deep snapshot. Use raw links to independently traverse reverse reachability and verify impact and cycle membership. Validate layer ordering, unique tour coverage, real walking edges and one fewer jump than components. Require cycle and disconnected examples without freezing changing repository counts. An implementation cycle is an error; cycles in the repositories being analysed are valid test data.

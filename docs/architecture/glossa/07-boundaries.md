# ADR 07: Explicit Glossa dependencies

**Accepted.** The renderer and CLI are adapters. Both may call `assets/js/glossa-*`; core modules may only depend on other core modules. The graph model itself is a leaf. Keep core functions executable in Node with no DOM, renderer or network. The existing `window` fallback exports an API, not a licence to read browser state.

The checker follows the direct global and CommonJS conventions documented in ADR 05. The browser uses classic scripts. The pinned Three.js loader in cb-layout is the sole dynamic import exception. The CLI may use built-ins or explicitly declared runtime dependencies, never transitive packages. Dynamic indirection is not proof of isolation; review new loading conventions before introducing them. Check locally with `node src/checks/glossa-quality.js`.

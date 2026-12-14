# 2. Walking is not a dependency claim

A deterministic depth-first tour lists each inspection stop once. Complete one weak component before moving on; start with roots, then cycles, with isolated nodes last. A transit node on the golden trail never receives focus or advances analytics. A → B ← C admits an exploratory walk from A to C, but not a dependency path.

Breadth-first search gives a minimum-hop path: traverse both indexes for exploration, outgoing edges for dependencies, incoming edges for impact. File containment stays bidirectional. The selector governs travel between stops, not which stops exist. A missing legal path or repository boundary triggers a jump. A new selection mid-walk finishes the current segment; a new selection mid-flight waits for landing and then routes from there. Idle follows the selected node. Reduced motion skips travel.

Check direction and coverage with `node tests/test-relations.js`. In the browser, switch traversal on a module and step back across a one-way import.

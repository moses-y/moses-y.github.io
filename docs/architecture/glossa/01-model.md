# 1. Repository graph correctness

A directed edge A → B means A imports B (module graph) or A contains B (file tree). A synthetic repository tether is membership, never an import or a route. In particular, two roots are not connected merely because they share a repository. The renderer may replace IDs with objects; the model snapshots IDs first.

`GlossaModel.build` indexes forward and reverse edges and labels weak components by breadth-first search. Tarjan's strongly connected components (1972) distinguish actual cycles from their downstream consumers. A singleton is cyclic only with a self-loop. Extracted cycle flags remain on `extractedCycle`; displayed cycles use the loaded subgraph, which may be truncated. Missing edges do not prove independence.

A new topology object is the revision token on every expansion. Collapse discards it. A count alone allowed stale node references after reopening a same-size graph. Run `node tests/test-relations.js` for the cycle, self-loop, direction and isolation checks.

A downstream vertex found before its cycle during fallback traversal is a dependency, not an entry point. Only zero-incoming roots receive that label.

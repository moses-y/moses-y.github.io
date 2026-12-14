# 4a. Architecture queries

The inspector and offline CLI operate on published deep graphs, not the optional local SQLite index. Agents can fetch `/structure/{id}.deep.json` or run these commands from a checkout:

```sh
node src/tools/glossa.js 1166914292 summary
node src/tools/glossa.js 1166914292 inspect testing/chaos/sim/runner
node src/tools/glossa.js 1166914292 path testing/chaos/sim/__main__ testing/chaos/sim/runner dependencies
```

A valid disconnected path returns null. Unknown IDs and missing graphs return an error with nonzero exit. No registration, tracking or model calls are required.

Collapse each SCC to get an acyclic dependency graph. A sink has layer zero; each other layer is one plus the maximum layer of its dependencies. Cycle peers share a layer. In reverse layer order propagate sets of dependent components to count reachable importers exactly once, even across diamonds. Exclude the module itself. A singleton with no consumers has zero impact. Hotspots rank by potential impact, then direct importers, then ID. This measures structural exposure, not a prediction of defects or actual breakage.

Cache by topology identity. Transitive sets can take quadratic space; this implementation targets the bounded snapshots, not an unbounded global graph. Preserve the supplied scope: absent edges may be outside the extraction boundary.

# 4b. Explain the result where it matters

Expand **Impact** on a module card. Inspect direct and transitive importers, the selected cycle, a representative for every cyclic component and the five largest dependencies by importer reach. These are navigation targets, not severity grades. Limits apply to the loaded snapshot, not the entire project.

Dependency layers use a shared zero baseline scaled to the largest layer. Counts remain visible without colour. Select a layer to list full paths, or a path to focus it. Keeping this view in the inspector avoids moving the graph just to compare layers. Only the selected module's impact details and optional lists are shown, to keep long paths usable on mobile.

Verification: open `fips` in the graph, inspect `testing/chaos/sim/__main__`, expand Impact and compare the layer and affected set with the offline inspector. The three isolated modules should not appear as dependents. Try a cyclic module and verify a peer is selectable.

The inspector reads neighbours from the same indexes as the CLI instead of rescanning the rendered estate. If the extracted cycle flag differs from the loaded SCC result, it reports both rather than silently losing the discrepancy.

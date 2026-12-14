# Glossa: founding principles

**Glossa is an evidence-driven software intelligence engine that transforms source code into navigable, queryable and comparable architectural knowledge for humans and AI agents.**

> Glossa analyses software, not forks.
>
> A fork is an acquisition mechanism. A repository is a source of knowledge. A commit represents an immutable state of that knowledge. An analysis produces evidence about that state.

The product should help people understand what exists and discover what is possible. A renderer, CLI, agent interface or GitHub integration is a consumer of that intelligence, not its definition.

## What defines an observation?

For a versioned repository, identify the input by provider, stable upstream repository ID and immutable commit SHA. Identify the analysis by that input plus engine version and configuration fingerprint. Record evidence, scope, acquisition method, tool versions and execution time as provenance. Preserve individual runs rather than overwriting previous evidence. Never reuse private results outside their authorised scope.

A fork and an authorised checkout of the same revision should produce comparable evidence with the same configuration. A diverging fork is not automatically the same input. For uncommitted local work, record a content snapshot rather than claiming the result describes a clean commit.

When comparing revisions, hold the analysis method constant or explicitly identify what changed. An improved parser finding more edges is not necessarily an architectural regression.

## Design tests

- **Evidence before inference.** Trace measured facts to their source. Label semantic matches, recommendations and potential impact as interpretations. Missing coverage is not a clean finding.
- **Independent core.** A CLI should answer architectural questions without a browser, network service or model. Keep acquisition and presentation outside the graph algorithms.
- **Human and agent parity.** Provide a navigable explanation and a structured result backed by the same evidence. Keep static data discoverable through `llms.txt` without mandatory tracking.
- **Progressive disclosure.** A focused view may hide edges, but it must not rewrite the graph or invent dependencies.
- **Least privilege.** Reading code, publishing results, creating forks and monitoring changes are distinct permissions.
- **Self-analysis.** Apply Glossa's own graph checks to its implementation. Explain changes in coupling, reach and cycles with evidence.
- **Curiosity preservation.** Past choices inform recommendations. They cannot veto a new frontier. Give users control over their preferences and explain why each suggestion surfaced.

## Product direction

Analyse a revision, explore relationships, compare alternatives, discover unfamiliar solutions and monitor change. These are capability goals, not a claim that every interface already exists. Glossa should be independently usable beyond the portfolio.

See [Discovery](discovery.md), [Repository submissions](repository-submissions.md) and the [implementation handoff](../../../task.md).

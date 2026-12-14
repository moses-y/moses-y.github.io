# Discovery beyond familiar repositories

**Status: proposal, not implemented.** See [founding principles](00-principles.md).

A good recommendation can be unfamiliar in implementation and highly relevant in purpose. A developer interested in GraphRAG and code graphs might benefit more from differential dataflow for incremental updates than from a sixth similar GraphRAG library. This is an illustrative hypothesis, not an observed recommendation.

## First experiment

Start with a manually confirmed collection of valued forks. Allow explicit exclusions, corrections and resets. Treat a fork as weak evidence of interest, not an endorsement. Separate explicit choices from passive activity. Do not infer personal preferences from anonymous analytics or train on automatic forks.

Generate candidates from existing semantic neighbours, dependency relationships and graph traversal. Preserve the distinction between extracted facts, inferred similarity and a hypothesis about why an idea might help. Missing metadata reduces confidence, not necessarily merit. Language, framework and stars are not hard relevance gates.

For a 20-result experiment, try this allocation. It is a starting hypothesis, not a permanent policy:

| Channel | Slots | Question |
| --- | ---: | --- |
| Familiar | 7 | What fits an established interest? |
| Adjacent | 5 | Which complementary technique solves a nearby problem? |
| Frontier | 4 | What emerging approach addresses a familiar constraint? |
| Serendipity | 3 | Which unexpected connection has a credible explanation? |
| Wildcard | 1 | What useful idea challenges the current profile? |

Use deterministic tie-breaking and Maximal Marginal Relevance (MMR) to penalise repetition within the selected set. Compare candidate relevance to the user's objective against similarity to already selected results. Exclude exact mirrors and already-seen revisions when requested. If a channel lacks credible candidates, show the shortfall rather than inventing novelty. An estate-only index cannot discover projects outside that estate; new sources need independent eligibility review.

## What each result should explain

Return a stable repository ID, revision if known, channel, objective, relevant evidence, novelty relative to known work, uncertainty and a possible application. Show the same reasons in JSON and the human view. A high ranking does not grant permission to fork, publish or process untrusted code.

For example, an agent could request an unfamiliar approach to incremental architecture analysis, exclude known implementations and require at least one extracted relationship. If evidence is insufficient, return fewer results and explain why.

## How to evaluate

Compare a similarity-only baseline against diversified results on the same candidate pool. Hold out later explicit selections. Measure useful discoveries, novelty, redundancy, domain coverage and rejected recommendations. Ask separately whether something was **new** and whether it was **useful**. Do not optimise solely for clicks. Review false negatives outside the dominant ecosystem before considering learned ranking or contextual bandits.

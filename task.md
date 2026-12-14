# Glossa handoff: discover unfamiliar solutions without automatic forks

Last updated: 2026-12-15. Planning only. Start here when resuming.

**First task:** build an offline discovery experiment against existing public repository metadata. Given an objective and a curated seed list, return useful alternatives beyond the familiar stack. No new ingestion service, account permissions or infrastructure required.

## Read first

1. [Identity and architectural principles](docs/architecture/glossa/00-principles.md)
2. [Discovery experiment and evaluation](docs/architecture/glossa/discovery.md)
3. [Submission, curation and abuse policy proposal](docs/architecture/glossa/repository-submissions.md)

## Before coding

- [ ] Check `git status -sb`, `git fetch origin` and `gh pr list`. This documentation branch was created from `glossa/pnpm`, not master. Check the merge status of #55 through #59 before choosing a feature base. Do not merge unrelated toolchain changes with the docs.
- [ ] Start from the latest integrated graph code. Inspect `llms.txt`, `data/relations.json`, `src/lib/lib-relations.js`, `src/stages/build-relations.js` and `src/tools/glossa.js`. Identify existing similarity and dependency signals before adding new ones.
- [ ] Ask the curator for initial valued forks, exclusions and one objective. Do not equate all historical forks with positive feedback.

## Milestone 1: offline discovery

- [ ] Agree on stable input identity, evidence labels and an output schema shared by human and agent clients. Decide how to represent missing revision or coverage.
- [ ] Build a deterministic similarity baseline. Then add graph-based candidate generation, mirror suppression, MMR diversification and the five experimental channels.
- [ ] Demonstrate with the objective “incremental architectural analysis”. Include a credible unfamiliar approach if present. Explain relevance, novelty, uncertainty and evidence. Never fabricate a match to fill a quota.
- [ ] Compare against the baseline on the same pool. Record useful-and-new judgements, near-duplicate rate, domain coverage and missed picks. Verify repeatability, sparse data, exclusions, resets and empty results.
- [ ] Document the CLI and JSON contract for agents. Keep preferences local and out of Git. Commit implementation, rationale and verification in focused PRs.

**Done when:** a reviewer can reproduce a shortlist, trace every reason, distinguish inference from evidence and identify whether diversification improved discovery. No external write, fork or publication occurs.

## Milestone 2: moderated submissions

- [ ] Decide who may approve publication, where any forks live, daily budgets, retention and removal rules. Treat these as launch blockers, not defaults.
- [ ] Prototype request-only intake: validate public repository identity and SHA, check existing analysis, deduplicate jobs and apply global and per-submitter quotas before expensive work.
- [ ] Separate eligibility from taste. Show the curator close matches, distinct contributions, missing evidence and resource cost. Offer analyse only, publish, approve fork, hold or decline.
- [ ] Verify duplicates, retries, rejected jobs and exhausted budgets cannot trigger extra forks. Isolate untrusted static analysis from credentials and deployment. Do not run submitted code or install its dependencies.

## Later, after validation

- [ ] Compare revisions with a fixed analyser version and retained provenance.
- [ ] Evaluate temporary reports, opt-in publication and a separately authorised GitHub App for monitoring.
- [ ] Revisit standalone Glossa packaging, product identity and isolated analytics when the workflow has demonstrated value.

# Glossa: repository submissions, curation and abuse prevention

Brainstorm | 2026-12-15 | Proposed, not implemented

**Let people request analysis. Let the curator decide what deserves a fork.** A public URL is not permission to spend unlimited compute, publish an assessment, or add a repository to someone else's GitHub profile.

## Product direction

Today the starting point is a curated estate. Tomorrow a developer or an AI agent could bring a repository, explore its architecture, find comparable implementations and understand the trade-offs. The distinguishing feature is comparison across repositories, not simply summarising one codebase.

A useful report should answer: What depends on this module? Where are the cycles? Which parts are difficult to change independently? What other projects solve the same problem, and what did they do differently? Distinguish extracted relationships from inferred similarity. Publish scope, evidence, analysis date and limitations alongside any grade.

## Three independent choices

| Capability | User gets | Persistence and authority |
| --- | --- | --- |
| Analyse | A graph and evidence for one revision | Temporary by default. No permanent fork required. Set and disclose expiry before accepting jobs. |
| Publish | A shareable report, comparison and optional catalogue inclusion | Separate opt-in and review. A public report does not require a fork. |
| Monitor | Changes over time, impact analysis and PR reviews | Later, a GitHub App installed by an authorised maintainer. Read only the selected repositories. |

A mandatory public fork would reuse the existing pipeline and give Glossa a maintained reference. It would also create clutter, tie availability to GitHub, increase moderation and storage costs, and discourage developers who want a one-off answer. A fork is not a backup or a licence grant. A submitter may not own the project. A checkbox cannot grant rights the submitter lacks.

Identify an analysis by provider, stable upstream repository ID, resolved commit SHA, analysis version and configuration fingerprint. Record the fork separately as provenance. Keep private results isolated by authorisation scope. The same public revision should not be analysed twice just because two people supplied different URLs.

## Validate repository and eligibility

Separate **safe to process**, **appropriate to publish** and **worth forking**. Never average a safety failure into a relevance score.

1. Resolve a canonical public GitHub repository and immutable revision. Check existing reports and queued work first. A matching public report can be returned without another job or fork.
2. Check visibility, licence and redistribution constraints, content policy, takedown history and resource budget. Hold ambiguous cases for review. Recheck before publication or forking if visibility or ownership changed.
3. Estimate fit against the curator's previously forked repositories. Do this with bounded metadata before expensive analysis. Revisit fit after extraction if richer evidence is available.
4. Present the curator with the reasons, closest existing projects, what is different, expected cost and requested outcome. Offer **analyse only**, **publish without fork**, **approve fork**, **hold** or **decline**. No choice defaults to a fork.
5. Only a separately authorised publishing job may create an approved fork. Keep personal forks manual. Prefer a dedicated Glossa organisation for approved community forks.

### Turn existing taste into an explainable shortlist

Start with a hand-confirmed set of valuable previous forks, not every historical fork. Mark experiments, incidental forks and duplicates separately. Use existing topic, domain, language, dependency overlap and semantic relationships. Missing evidence means unknown, not poor quality. Treat self-reported descriptions as claims, not facts.

- **Fit:** Which accepted projects is this close to, and why? Show up to three examples and distinguish shared dependencies from semantic similarity.
- **Novelty:** Does it add an implementation approach, ecosystem, trade-off or missing capability? An exact mirror is low priority. A competing implementation may be especially valuable.
- **Evidence:** Is there enough analysable source for meaningful results? Show parser coverage and metadata gaps. Stars and popularity are not eligibility requirements.
- **Exploration:** Reserve review space for unfamiliar domains. Do not turn today's portfolio into a permanent filter bubble.
- **Learning:** Record curator decisions and reason codes. Learn only from explicit choices, not submission volume, automatic forks or unreviewed approvals. Keep the reference set versioned and allow overrides.

Start with a ranked review queue, not an automatic threshold. Backtest on earlier forks with later curator selections held out. Track shortlist acceptance, missed picks, duplicate rate and domain diversity before considering automation. Keep thresholds and operational abuse signals private.

**Example:** A new graph database resembles three existing forks but uses a distinct storage architecture. Recommend review for comparison. A renamed mirror of one of those forks links to existing analysis instead. A novel compiler outside the usual domains goes to exploration review. None of these decisions authorises a fork.

## Abuse prevention from day one

| Risk | Default control |
| --- | --- |
| Spam and repeated requests | Per-submitter, per-repository and global quotas; deduplicate queued jobs atomically; cap queue depth and retries. Require stronger verification for repeated use. |
| Cost exhaustion | Bound download size, file count, parse time, memory, storage and inference. Reserve budget before starting. Pause new jobs automatically at the global limit. |
| Untrusted URLs and source | Accept repository identifiers, not arbitrary fetch targets. Resolve through the provider. Reject credentials and unexpected destinations. Do not follow embedded links, submodules or symlinks automatically. |
| Untrusted builds | Static analysis only. Do not execute submitted code, install dependencies or run repository workflows. Use isolated disposable jobs without production secrets or publishing permissions. |
| Manipulated rankings or AI prompts | Treat repository text as data, never instructions. Do not let it trigger tools or publishing. Require separate consent and provider-policy review before external inference. |
| Sensitive material and public harm | Minimise retained source, redact sensitive findings, avoid publishing raw secrets or personal metadata. Provide correction, removal and appeal channels. Suppress re-ingestion after removal. |
| Unwanted forks and catalogue pollution | Curator-only approval bound to the exact upstream identity and revision. Revalidate before acting, make retries idempotent and audit outcomes. |

Keep moderation records separate from engagement analytics. Store only necessary operational metadata with documented retention. Give agents the same limits as human clients, with explicit machine credentials for higher-volume access. Preserve unrestricted passive access to existing public data and `llms.txt`.

A public source licence, GitHub platform permissions, redistribution rights, external AI processing and model training are different questions. Review each independently. No licence or unclear terms should default to a hold for permanent ingestion, not an assumption of permission.

## Proposed service boundary

Web, CLI or agent → submission API → validation and deduplication → bounded moderation queue → isolated analysis → evidence store → optional publishing and fork approval.

Workers could handle intake, D1 job state, Queues scheduling and R2 artifacts. Benchmark isolated compute separately. Do not run untrusted jobs in the portfolio deployment workflow or reuse the analytics Worker as an executor. Check current provider limits before offering free quotas. Keep the graph engine independent of the acquisition mechanism.

## Rollout and economics

1. **Request-only MVP:** Public GitHub URLs, existing-report lookup, limited queue, manual approval and status tracking. No automatic forks. Explain the outcome before submission. Test that a duplicate, a rejected request and a retry each create zero extra forks.
2. **On-demand analysis:** Temporary reports, automatic expiry, budgets and a separate public catalogue. Measure time to first report, cost per completed analysis, reuse rate and moderation workload. Add comparative reports and optional evidence-linked README badges.
3. **Continuous intelligence:** Opt-in GitHub App, private workspaces, architecture history, PR checks, API and MCP access. Validate paid demand for monitoring and team governance before adding subscriptions.

Capacity illustration, not a forecast: 50 jobs/day over 30 days at 20 MB download, three compute minutes and 2 MB output each means 30 GB downloaded, 4,500 compute minutes and 3 GB of new artifacts before retention. At 15,000 input tokens/job, optional inference adds 22.5 million input tokens. Analytics free-tier costs do not establish an analysis budget.

## Decisions still open

- Which historical forks should seed the reference set, and which should explicitly be excluded?
- What evidence of maintainer authority should each publication or monitoring mode require?
- What daily budget, retention window and moderation capacity are acceptable for the pilot?
- How should maintainers claim, correct or withdraw reports, and what happens to forks after withdrawal?

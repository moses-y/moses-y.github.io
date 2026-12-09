/*
 * content-essays.js - long-form essays, published under /insights/ with the posts.
 * Kept out of lib-site-content.js so neither file passes the 450-line limit.
 * Every incident named here is recorded in a comment beside the code that fixed it.
 */
const H2 = '<h2 style="color:var(--text-primary);margin:36px 0 12px;">';
const P = (s) => `            <p style="margin:0 0 16px;">${s}</p>`;
const h2 = (s) => `            ${H2}${s}</h2>`;
const ul = (items) => `            <ul style="margin:0 0 16px 20px;line-height:1.8;">${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
const ol = (items) => `            <ol style="margin:0 0 16px 20px;line-height:1.8;">${items.map((i) => `<li>${i}</li>`).join('')}</ol>`;

const neverInvents = {
  slug: 'why-my-model-never-invents-a-number',
  title: 'Why My Model Never Invents a Number | Moses Yebei',
  h1: 'Why my model never invents a number',
  tag: 'Essay',
  date: '2026-12-09',
  dateHuman: 'December 9, 2026',
  keywords: 'grounded generation, LLM hallucination, provenance, AI you can audit, Glossa',
  description: 'Nine ways an AI pipeline over 1,760 repositories got its facts wrong, and the rules that came out of fixing them: code produces the facts, the model produces the words.',
  body: [
    P('Glossa reads about 1,760 open-source repositories and writes a technical briefing for each one. Over the months I built it, the briefings were wrong in at least nine different ways. A model said a repository had no licence when it had one. A 1,302-file repository was counted as 200 files. Four hundred and forty-seven Python repositories looked as though none of them did machine learning. Sixty-six briefings stopped mid-sentence. One described "the architecture" of what was really 29 unrelated projects.'),
    P('Here is what surprised me. Almost none of those were the model being careless. In most of them the model was handed a fact that was wrong, missing or stale, and it did what language models do with a gap: it filled it with the most plausible sentence. The guess read exactly as confident as a fact.'),
    P('That is the problem in one line. <strong>A number a model makes up looks identical to a number it was given.</strong> A reader cannot tell them apart, and most of the time neither can the person who built the system. If one briefing in fifty invents a figure, I have published thirty-odd false claims under my name with no way to know which. So everything in Glossa is built around one rule: the model never produces a number. It only writes about numbers it was handed.'),
    h2('Split the work: checks count, the model writes'),
    P('Glossa runs in eight stages. Only one of them, the briefing, uses a language model to write. Everything that produces a fact runs before it, and none of it involves a model.'),
    ul([
      '<strong>Census</strong> lists every repository and its basic facts: language, size, licence, last push.',
      '<strong>Structure</strong> parses the source into a module graph: imports, edges, cycles, depth.',
      '<strong>Supply</strong> reads the dependency manifests and matches them against a public vulnerability database.',
      '<strong>Hygiene</strong> runs 62 checks: tests, CI, committed secrets, lockfiles, container setup.',
      '<strong>Grade</strong> turns those findings into scores on eight weighted axes. The same inputs always produce the same grade, which is the only reason it is safe to publish.'
    ]),
    P('By the time the model sees a repository, every number about it already exists in a file, produced by code I can read and test. The model does the part models are good at: turning checked facts into prose a person wants to read.'),
    h2('The facts can be wrong before the model sees them'),
    P('Moving the counting into code does not make the counting right. Three of the worst errors in Glossa came from my own code, not the model:'),
    ul([
      '<strong>A repository of 1,302 files was counted as 200.</strong> The file list was cut short when it was fetched, long before any prompt, so every figure built on it was low.',
      '<strong>447 Python repositories read as though they contained no machine learning.</strong> The stack detector only knew web and infrastructure frameworks, so PyTorch and TensorFlow were invisible to it.',
      '<strong>The licence check matched the wrong files.</strong> A loose text match counted <code>docs/licensing.md</code> and every vendored third-party licence as the repository\'s own.'
    ]),
    P('None of these were hallucinations, and a better model would not have fixed any of them. They were fixed the way any bug is, in the code, with a comment beside each fix saying what went wrong. Grounding a model only moves the question to whether the ground is solid.'),
    h2('Tell the model what was measured, including "no"'),
    P('<strong>A gap in the facts is an invitation to invent.</strong> I had measured the licence, but never shown the measurement to the model, so it guessed. If it is not told there are no tests, it will happily describe a test suite.'),
    P('So the facts are stated, including the negative ones. Every briefing prompt carries a line marked <em>detected, do not contradict</em>: tests, CI, licence, committed secrets, each yes or no. The same goes for shape. Told to describe "the architecture" of 29 unrelated projects, the model could only generalise. Now the facts say outright: this is a collection, describe it as a portfolio.'),
    h2('A fact needs a date, not just a source'),
    P('Even a correct fact goes stale. Glossa measured each repository\'s licence once, when it first read it, and never again. Repositories that added a licence later kept "No LICENSE file" in their briefings for weeks; up to 142 briefings carried the claim, though some of those repositories really have none. The model had invented nothing. The pipeline handed it an old fact. Now the audit re-reads every repository every two weeks and the stored fact is corrected against the fresh one.'),
    h2('Every fact must be citable'),
    P('A fact the model cannot locate is a fact it cannot cite, and to a reader an uncitable fact is indistinguishable from an invented one. For a while Glossa passed the model function names without saying where they lived, so a briefing could never point at a file and a line. Now it can.'),
    P('Facts are also tagged one by one, as <strong>extracted</strong> or <strong>inferred</strong>. A dependency edge is extracted: it names the packages and anyone can check them. A similarity between two repositories is inferred: it is a number from an embedding model, and the page says so.'),
    h2('Not measured is not the same as fine'),
    P('Most systems collapse "we did not check" into "nothing found". A dashboard shows green because no alert fired, not because anything was tested. Glossa refuses that twice over. A repository graded without module-level analysis is marked <em>partial</em> and loses colour on the graphs. And an unaudited repository gets a colour outside the scale entirely, not the bad end of it. "We have not looked" and "we looked and it is bad" are different statements.'),
    h2('Reject output that is not the answer'),
    P('The model still fails in ways that have nothing to do with facts. Sixty-six briefings were cut off mid-sentence because the model ran out of room, and nothing read the field that said so. Reasoning models sometimes return their scratchpad instead of the article. Both are now caught and rejected, and a later run tries again, often with another model. A missing briefing is better than a wrong one, because a missing one is visible.'),
    h2('What it costs'),
    ul([
      '<strong>The pipeline is most of the work.</strong> 64 scripts and 220 test assertions exist so that one stage can write freely.',
      '<strong>The prose is plainer.</strong> A model kept to checked facts cannot reach for the impressive-sounding detail.',
      '<strong>The gaps show.</strong> Partial and unaudited repositories are visible. A system that hid them would look more complete.'
    ]),
    P('The trade is worth it whenever someone will act on the output: a hiring decision, an audit, a security review, a bank deciding whether a document passes. There, one invented number costs more than all the fluency saved. For a chatbot suggesting recipes, it is probably overkill.'),
    h2('The rules'),
    ol([
      '<strong>Let code produce the facts and the model produce the words.</strong>',
      '<strong>Test the code that produces the facts as hard as you would test the model.</strong>',
      '<strong>State what was measured, including what was absent.</strong>',
      '<strong>Give every fact a date, and re-check it.</strong>',
      '<strong>Make every fact citable, and say which ones are guesses.</strong>',
      '<strong>Never let "not checked" render as "fine".</strong>'
    ]),
    P('Every number on this site walks back to the check that produced it. That is not a property of the model. It is a property of everything built around it. See it for yourself on the <a href="/code-brain.html">Code Graph</a>, in the <a href="/projects.html?view=audits">audits</a>, or in the <a href="https://github.com/moses-y/moses-y.github.io/tree/master/src" target="_blank" rel="noopener">pipeline source</a>. The multi-agent side of the same idea is in my preprint, <a href="/papers/context-handoff-intelligence.pdf" target="_blank" rel="noopener"><em>Context Handoff Intelligence</em></a>.')
  ].join('\n\n'),
  faqs: [],
  ctaTitle: 'Building AI someone has to act on?',
  ctaText: 'I help teams build systems whose answers can be checked: grounded generation, evaluation gates and audit trails.',
  ctaHref: '/services.html',
  ctaLabel: 'See how I can help'
};

const estate = {
  slug: 'what-1760-codebases-taught-me',
  title: 'What 1,760 Codebases Taught Me About Software Health | Moses Yebei',
  h1: 'What 1,760 codebases taught me about software health',
  tag: 'Essay',
  date: '2026-12-09',
  dateHuman: 'December 9, 2026',
  keywords: 'software supply chain, GitHub Actions security, CI hardening, dependency management, open source code health',
  description: 'A deterministic audit of 1,763 open-source repositories: three quarters of the findings are in the supply chain and the CI pipeline, not the code.',
  body: [
    P('Glossa audits every repository it reads with 62 deterministic checks, and grades each one on eight weighted axes. The current run covers 1,763 repositories and produced 9,901 findings. No model is involved in any of it: every finding is a rule that matched, with the file and the evidence attached, and the raw results are published as <a href="/data/hygiene.json">data/hygiene.json</a>.'),
    P('One caveat before any numbers. This is not a random sample of open source. 1,738 of these repositories are forks of AI and machine learning projects I chose to follow, and 26 are my own. Popular, actively maintained projects are over-represented, so if anything the picture below is kinder than the median repository on GitHub.'),
    h2('The grades: most projects are middling, almost none are excellent'),
    P('The mean grade is 61.5 out of 100. Seven repositories reach the A band. 1,188 sit in the C band, and 202 grade D or F. The distribution matters less than where the points are lost, and that was the first surprise.'),
    h2('Three quarters of the problems are not in the code'),
    P('Of the 9,901 findings, 7,460 (75%) are supply-chain findings: how dependencies arrive, how builds run, and what the pipeline trusts. Hygiene inside the code accounts for 962. Committed secrets, for all the attention they get, account for 287.'),
    P('The two most common findings are both about dependencies:'),
    ul([
      '<strong>1,060 repositories have no automated dependency updates.</strong> No Dependabot or Renovate configuration, so every upgrade waits for a person to notice it is needed.',
      '<strong>995 have no vulnerability gate.</strong> Nothing in the pipeline fails a build that introduces a dependency with a known advisory.',
      '<strong>186 pin a dependency to a version with a known vulnerability,</strong> and 72 of those are pinned to a critical one.'
    ]),
    P('Pinning is good practice; it makes builds reproducible. Pinning without a process that moves the pins turns a reproducible build into a reproducible vulnerability.'),
    h2('CI is a liability as often as it is a guard'),
    P('Most of these projects run GitHub Actions, and most of the pipelines have at least one property an attacker or an outage can use:'),
    ul([
      '<strong>1,055 repositories have a workflow job with no timeout.</strong> A wedged step runs to the six-hour platform default.',
      '<strong>704 check out code with credentials persisted.</strong> The token stays in <code>.git/config</code> for every later step, so any install script in the job can read a credential that can push.',
      '<strong>700 use third-party actions pinned to a tag, not a commit.</strong> A tag can be moved; whoever controls it controls the job.',
      '<strong>533 have no <code>permissions</code> block,</strong> so the job token gets the repository default, which is often write.',
      '<strong>241 have CI that never runs a test.</strong> A green check that never executed an assertion is worse than no check, because reviewers trust it.'
    ]),
    P('None of these are exotic. Each one is a single line of YAML: <code>timeout-minutes</code>, <code>persist-credentials: false</code>, a commit SHA instead of a tag, <code>permissions: contents: read</code>. They persist because nothing fails when they are missing.'),
    h2('Secrets: rarer than expected, worse when present'),
    P('132 repositories have at least one secrets finding. 108 commit a <code>.env</code> file, 25 commit values that look real rather than placeholders, and 14 repositories commit a private key. In 35, the <code>.gitignore</code> lists the very file that is tracked: someone knew it should not be committed, and it was committed anyway, typically because the ignore rule was added after the file was first committed. And 91 of the 132 have no secret scanning in CI, so nothing would have stopped the commit.'),
    h2('Tests and the shape of machine learning code'),
    P('259 repositories have no tests at all, and 295 have no CI. Machine learning projects show their own pattern: 493 commit large binaries, usually model weights or datasets, straight into Git rather than Git LFS or external storage. It is the ML equivalent of committing build output, and it makes every clone pay for every checkpoint ever trained.'),
    h2('Containers'),
    P('Where there is a Dockerfile, it is usually unpinned and privileged. 604 repositories build from a base image referenced by a moving tag, and 382 run their container as root. The first makes the build non-reproducible; the second means any compromise of the application is a compromise of the container.'),
    h2('What zero findings means'),
    P('131 repositories have no findings at all. That is not the same as 131 healthy projects. Several checks only apply when there is something to check: a repository with no workflows cannot have an unpinned action. Glossa marks repositories that were only partly analysed as <em>partial</em>, and a clean result on a small repository says less than a clean result on a large one. A finding count is evidence, not a verdict.'),
    h2('Method, and its limits'),
    ul([
      '<strong>Every check is deterministic.</strong> The same tree produces the same findings, and each finding carries its file and evidence.',
      '<strong>Rules are versioned.</strong> When a check is corrected, every result produced by the old version is re-audited, so a fixed false positive does not stay published.',
      '<strong>Forks inherit their upstream.</strong> A finding in a fork is usually a finding in the project it was forked from.',
      '<strong>Counts are per repository</strong> unless stated, so one repository with ten unpinned actions counts once.'
    ]),
    h2('Five fixes worth more than the rest combined'),
    P('If a team took one afternoon from this, it should be these. Together they address the five most common findings, and none needs a change to application code:'),
    ol([
      '<strong>Turn on automated dependency updates</strong> (Dependabot or Renovate), with a vulnerability gate that fails the build.',
      '<strong>Set <code>timeout-minutes</code> on every job.</strong>',
      '<strong>Check out with <code>persist-credentials: false</code></strong> unless the job pushes.',
      '<strong>Pin third-party actions to a commit SHA,</strong> and let the update bot move the pins.',
      '<strong>Declare <code>permissions</code> explicitly,</strong> starting from read-only.'
    ]),
    P('The broader lesson is the one Glossa keeps teaching me. The code is rarely where a project is weakest. The weakness is in everything around the code that nobody reviews because it never fails. Browse the findings yourself in the <a href="/projects.html?view=audits">audits</a>, or read how the checks work in <a href="/insights/why-my-model-never-invents-a-number.html">Why my model never invents a number</a>.')
  ].join('\n\n'),
  faqs: [],
  ctaTitle: 'Want this audit run on your own repositories?',
  ctaText: 'I review delivery pipelines, supply chain and AI systems for teams that need them to hold up under scrutiny.',
  ctaHref: '/services.html',
  ctaLabel: 'See how I can help'
};

module.exports = { essays: [estate, neverInvents] };

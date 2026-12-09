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

module.exports = { essays: [neverInvents] };

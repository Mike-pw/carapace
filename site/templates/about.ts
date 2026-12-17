import { layout } from 'carapace-cms/site/templates/layout';

/**
 * carapace-cms.com's About page — overrides the package's placeholder
 * about.default.ts (which stays the right default for a fresh adopter
 * site). Reuses public/home-landing.css's .landing-* classes so it reads as
 * part of the same site as the homepage, with no extra stylesheet.
 */

export interface RenderedAbout {
  html: string;
  jsonLdContents: string[];
}

const GITHUB_URL = 'https://github.com/Mike-pw/carapace-cms';

const principles = [
  {
    title: 'No admin UI, ever',
    body: 'Every content operation — create, edit, preview, publish, roll back — is an MCP tool call. The conversation with your agent is the interface.',
  },
  {
    title: 'Everything really happens in git',
    body: 'Editorial status is derived from branches and pull requests. Deleting is reversible because history is. Locking is a branch name, not a lock table.',
  },
  {
    title: 'Every feature rides an existing primitive',
    body: 'Scheduled publishing is a date filter plus a cron trigger, not a job queue. New capabilities compose git, the static build, MCP, or a Cloudflare feature — never a new subsystem.',
  },
  {
    title: 'The model is the user',
    body: 'Instead of a syntax optimized for typing by hand, the agent gets a discoverable grammar: a style guide, component registry, and collection schemas it reads before it writes.',
  },
];

const faqs = [
  {
    question: 'Do I need to run a database or a CMS server?',
    answer: 'No. Content is stored as files in a git repository, and the site is a static build — there is no server-side runtime serving requests for regular visitors.',
  },
  {
    question: 'How do edits get published?',
    answer: 'An author (human or AI agent) calls MCP tools to create or edit content on a draft branch in the content repository. Publishing merges that branch, directly or through a GitHub pull request, and triggers a rebuild.',
  },
  {
    question: 'Can an AI agent break my site?',
    answer: 'Content is limited to an allowlist of HTML tags, attributes, and components, checked when it is written and again when it is rendered. Scripts and arbitrary embeds are rejected, and anything that does get published can be reverted through git or an instant deploy rollback.',
  },
  {
    question: 'Why does setup need access to my GitHub account?',
    answer: "A single GitHub App is installed with write access to your content repository only — never the repository your site's own code lives in. It's what lets edits get committed and published, and it's the same credential that proves who you are when you sign in.",
  },
  {
    question: 'Why does setup need access to my Cloudflare account?',
    answer: 'To create the handful of resources the site runs on — a KV namespace for sign-in sessions, the secrets your Workers need, and the deployments themselves. The access requested is scoped to exactly those things.',
  },
  {
    question: 'Which AI tools does it work with?',
    answer: 'Anything that speaks the Model Context Protocol. Carapace ships both a local MCP server and a hosted connector that authenticates with GitHub, so it works with Claude and other MCP-capable clients.',
  },
];

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function renderAbout(canonicalUrl: string): RenderedAbout {
  const body = `<main class="landing" id="main-content" data-pagefind-body>

<section class="landing-hero">
  <p class="landing-eyebrow">About</p>
  <h1>Carapace</h1>
  <p class="landing-lede">An open-source, git-native CMS built around a simple bet: if an AI agent is going to write your content, the CMS should be designed for the agent — and the safest thing to give it is a repository, not a server.</p>
  <div class="landing-actions">
    <a class="button-primary" href="${GITHUB_URL}">View on GitHub</a>
    <a class="button-secondary" href="/blog/how-carapace-works/">How it works</a>
  </div>
</section>

<section class="landing-section" aria-labelledby="principles-heading">
  <h2 id="principles-heading">Principles</h2>
  <p class="landing-section-lede">The design decisions every feature has to pass before it gets built.</p>
  <div class="landing-grid landing-grid-2">
${principles
  .map(
    (p) => `    <article class="landing-card">
      <h3>${esc(p.title)}</h3>
      <p>${esc(p.body)}</p>
    </article>`,
  )
  .join('\n')}
  </div>
</section>

<section class="landing-section" aria-labelledby="faq-heading">
  <h2 id="faq-heading">Questions</h2>
  <div class="landing-fit-cols">
${faqs
  .map(
    (f) => `    <div>
      <h3>${esc(f.question)}</h3>
      <p class="landing-faq-answer">${esc(f.answer)}</p>
    </div>`,
  )
  .join('\n')}
  </div>
</section>

<section class="landing-cta" aria-labelledby="cta-heading">
  <h2 id="cta-heading">Read the source</h2>
  <p>The engine, the MCP server, and every Worker are open source under the MIT license.</p>
  <div class="landing-actions">
    <a class="button-primary" href="${GITHUB_URL}">github.com/Mike-pw/carapace-cms</a>
    <a class="button-secondary" href="/docs/">Docs</a>
  </div>
</section>

</main>`;

  const jsonLdContents = [
    JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map(({ question, answer }) => ({
        '@type': 'Question',
        name: question,
        acceptedAnswer: { '@type': 'Answer', text: answer },
      })),
    }),
  ];

  const html = layout({
    title: 'About — Carapace',
    description: 'What Carapace is, the principles behind it, and answers to common questions about running a git-native, MCP-driven CMS.',
    body,
    extraStyles: ['/home-landing.css'],
    canonicalUrl,
    jsonLdScripts: jsonLdContents.map((json) => `<script type="application/ld+json">${json}</script>`),
  });

  return { html, jsonLdContents };
}

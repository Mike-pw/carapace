import { layout } from 'carapace-cms/site/templates/layout';
import { getSiteInfo } from 'carapace-cms/site/site-info';

/**
 * carapace-cms.com's own front door — overrides the package's generic
 * "Welcome to your site" home.default.ts (which stays the right default
 * for a freshly scaffolded adopter site). This page has a different job:
 * explain to someone who's never heard of Carapace what it is and why
 * it's shaped differently from a headless CMS, in under a minute.
 *
 * Everything here is static markup — no new JS, no content-repo entry —
 * styled by public/home-landing.css (copied verbatim into dist/, so it
 * doesn't need the whole site/styles/ directory overridden).
 */

export interface RenderedHome {
  html: string;
  jsonLdContents: string[];
}

const GITHUB_URL = 'https://github.com/Mike-pw/carapace-cms';
const NPM_URL = 'https://www.npmjs.com/package/carapace-cms';

const differentiators = [
  {
    title: 'Git is the database',
    body: 'Every entry is a file in its own content repo. History, branching, review, and rollback come from git itself — not a feature bolted on top of a database.',
  },
  {
    title: 'MCP is the admin UI',
    body: 'There is no dashboard to log into. Your agent (Claude, or anything that speaks MCP) creates, edits, previews, and publishes through a fixed set of typed tools.',
  },
  {
    title: 'Safe by construction',
    body: 'Content is allowlisted HTML, sanitized at write time and again at render time. An LLM can write straight to your site because there is nothing executable it is allowed to write.',
  },
  {
    title: 'The model reads your design system first',
    body: 'Components, tokens, and collection schemas are exposed as live MCP resources. The agent discovers the vocabulary before writing instead of guessing at markup.',
  },
  {
    title: 'Nothing to breach on the read path',
    body: 'Visitors get static HTML from a CDN. No server-side runtime handles their requests, so there is no CMS process to exploit, patch, or keep awake.',
  },
  {
    title: 'Two independent undo buttons',
    body: 'Revert a single entry through git, or roll the whole deploy back instantly at the edge. Every draft also gets its own protected preview URL before it goes live.',
  },
];

const steps = [
  { tool: 'create_draft', label: 'Branch', body: 'Each entry gets its own draft branch, so authors never queue behind each other.' },
  { tool: 'update_entry', label: 'Write', body: 'The agent writes validated HTML using components it discovered via describe_components.' },
  { tool: 'preview', label: 'Review', body: 'A Cloudflare Worker renders the draft branch at a shareable, access-gated URL.' },
  { tool: 'publish_content', label: 'Ship', body: 'Merge directly or open a real GitHub PR. The merge triggers a static rebuild.' },
];

const replaces = [
  ['Database', 'A git repository'],
  ['Admin dashboard', 'A conversation with your agent'],
  ['Content API server', 'Files read from disk at build time'],
  ['User & role tables', 'GitHub collaborator permissions'],
  ['Job queue for scheduling', 'A date filter and a cron trigger'],
];

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function renderHome(canonicalUrl: string): RenderedHome {
  const site = getSiteInfo();
  const docsPath = site.docsLandingPath ?? '/docs/';

  const body = `<main class="landing" id="main-content">

<section class="landing-hero">
  <p class="landing-eyebrow">Open-source CMS for developers and small teams</p>
  <h1>A CMS with no CMS&nbsp;server.</h1>
  <p class="landing-lede">Your content lives in git. Your AI agent writes it through MCP. Visitors get static HTML from a CDN. No database, no admin panel, no API layer — nothing to run, and nothing to breach.</p>
  <div class="landing-actions">
    <a class="button-primary" href="${GITHUB_URL}">View on GitHub</a>
    <a class="button-secondary" href="${esc(docsPath)}">Read the docs</a>
  </div>
  <p class="landing-note"><a href="${GITHUB_URL}">github.com/Mike-pw/carapace-cms</a> · MIT licensed · This site is built with Carapace, and every page on it was published through its MCP tools.</p>
</section>

<section class="landing-demo" aria-labelledby="demo-heading">
  <h2 id="demo-heading" class="visually-hidden">What editing looks like</h2>
  <figure class="transcript">
    <figcaption>What an edit looks like <span>(illustrative session)</span></figcaption>
    <div class="transcript-turn transcript-user">
      <span class="transcript-who">You</span>
      <p>Write a short post announcing scheduled publishing. Use a callout for the one gotcha, and have it go live Monday at 9.</p>
    </div>
    <div class="transcript-turn transcript-agent">
      <span class="transcript-who">Agent</span>
      <ol class="transcript-calls">
        <li><code>describe_components</code><span>reads the site's allowed vocabulary</span></li>
        <li><code>create_draft</code><span>branch <em>draft/blog/scheduled-publishing</em></span></li>
        <li><code>create_entry</code><span>sanitized HTML + metadata, date set to Monday 09:00</span></li>
        <li><code>preview</code><span>returns a protected preview URL</span></li>
      </ol>
      <p>Draft is up for review at the preview link. Say the word and I'll publish it — it'll stay hidden until Monday.</p>
    </div>
  </figure>
</section>

<section class="landing-section" aria-labelledby="why-heading">
  <h2 id="why-heading">Why it's shaped this way</h2>
  <p class="landing-section-lede">Headless CMSes give you three pieces of infrastructure to run: a database, an API, and an admin UI. Carapace replaces each one with something you already have.</p>
  <div class="landing-grid">
${differentiators
  .map(
    (d) => `    <article class="landing-card">
      <h3>${esc(d.title)}</h3>
      <p>${esc(d.body)}</p>
    </article>`,
  )
  .join('\n')}
  </div>
</section>

<section class="landing-section" aria-labelledby="flow-heading">
  <h2 id="flow-heading">From prompt to production</h2>
  <p class="landing-section-lede">Editorial status isn't stored anywhere — it's derived from git and pull-request state.</p>
  <ol class="landing-steps">
${steps
  .map(
    (s, i) => `    <li>
      <span class="landing-step-num">${i + 1}</span>
      <h3>${esc(s.label)}</h3>
      <code>${esc(s.tool)}</code>
      <p>${esc(s.body)}</p>
    </li>`,
  )
  .join('\n')}
  </ol>
</section>

<section class="landing-section" aria-labelledby="replace-heading">
  <h2 id="replace-heading">What you don't have to run</h2>
  <table class="landing-table">
    <thead><tr><th scope="col">A typical CMS needs</th><th scope="col">Carapace uses</th></tr></thead>
    <tbody>
${replaces.map(([a, b]) => `      <tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('\n')}
    </tbody>
  </table>
  <p class="landing-fineprint">Everything runs on GitHub and Cloudflare — and nothing else. Hobby-to-serious traffic fits in their free tiers.</p>
</section>

<section class="landing-section landing-fit" aria-labelledby="fit-heading">
  <h2 id="fit-heading">Honest about who it's for</h2>
  <div class="landing-fit-cols">
    <div>
      <h3>Built for</h3>
      <ul>
        <li>Developer-led teams and solo builders</li>
        <li>Content shaped like a site: blogs, docs, marketing pages</li>
        <li>People who want content as reviewable git history</li>
        <li>A dozen deliberate authors</li>
      </ul>
    </div>
    <div>
      <h3>Not built for</h3>
      <ul>
        <li>Visual page-builder workflows</li>
        <li>Newsroom-scale concurrent publishing</li>
        <li>Heavy localization or multi-channel content hubs</li>
        <li>A hundred concurrent authors</li>
      </ul>
    </div>
  </div>
</section>

<section class="landing-cta" aria-labelledby="cta-heading">
  <h2 id="cta-heading">Look under the hood</h2>
  <p>Start with how the pieces fit together, or go straight to the source.</p>
  <div class="landing-actions">
    <a class="button-primary" href="/blog/how-carapace-works/">How Carapace works</a>
    <a class="button-secondary" href="${esc(docsPath)}">Docs</a>
    <a class="button-secondary" href="${NPM_URL}">npm package</a>
  </div>
</section>

</main>`;

  const jsonLdContents = [
    JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'Carapace',
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'Any',
      description: site.description,
      url: site.url,
      license: 'https://opensource.org/licenses/MIT',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      sameAs: [GITHUB_URL, NPM_URL],
    }),
  ];

  const html = layout({
    title: 'Carapace — a git-native, MCP-driven CMS',
    description:
      'Carapace is a CMS with no CMS server: content lives in git, AI agents write it through MCP, and visitors get static HTML. No database, no admin panel, no API layer.',
    body,
    extraStyles: ['/home-landing.css'],
    canonicalUrl,
    jsonLdScripts: jsonLdContents.map((json) => `<script type="application/ld+json">${json}</script>`),
  });

  return { html, jsonLdContents };
}

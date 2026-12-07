'use client';

/**
 * Blog article "Two Suppliers. One Hidden Dependency. Zero Warning." (from SCI_V3.html).
 * The site Header comes from the root layout; page.tsx adds the site Footer.
 */
import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { track } from '@/lib/tracking/track';
import BackupVideo from './BackupVideo';
import './article.css';

import { ARTICLE_URL, SLUG, TITLE } from './meta';
const NEWSLETTER_TO = 'media@contexq.com';

const TOC = [
  { id: 'dashboards', label: 'When Both Dashboards Glow Green, and Operations Still Stop' },
  { id: 'cost', label: 'Why Blind Spots Cost More Than Delayed Shipments' },
  { id: 'visibility', label: 'Why Your Reports Never Saw It Coming' },
  { id: 'change', label: 'What We Believe Needs to Change' },
  { id: 'connect', label: 'How ContexQ Connects the Dots' },
  { id: 'verify', label: "Don't Assume Your Backup. Verify It." },
];

const RELATED = [
  {
    href: '/Ecosystem/blogs/future-proofing-modern-supply-chains',
    img: '/assets/images/Ecosystem/blog-covers/future-proofing-modern-supply-chains.webp',
    alt: 'An illustration of a global supply chain network around a globe',
    pill: 'Supply Chain',
    title: 'Optimizing & Future-Proofing Modern Supply Chains',
    text: 'How contextual decision intelligence helps supply chains anticipate disruption instead of reacting to it.',
    read: '4 min read',
  },
  {
    href: '/Ecosystem/blogs/entity-resolution-business-intelligence',
    img: '/assets/images/Ecosystem/blog-covers/entity-resolution-business-intelligence.webp',
    alt: 'A professional reviewing business intelligence dashboards in a modern office',
    pill: 'Data',
    title: 'Unlock Business Intelligence with Entity Resolution',
    text: 'How matching records that refer to the same company or person turns scattered data into one source of truth.',
    read: '3 min read',
  },
];

const QUESTIONS = [
  'Do you know who ultimately owns both suppliers?',
  'Do you know where each supplier sources its critical raw materials?',
  'Do you re-check sub-tier sourcing continuously, not just at onboarding or annual audit?',
  'Are you certain your current suppliers, and backups, are the best fit across pricing, inventory, compliance, and risk?',
];

const CTA_COPY: Record<number, [string, string]> = {
  0: ['Not sure your backup is truly independent?', 'Answer the four questions above, or go straight to a check of your own network.'],
  2: ['Partial visibility is where blind spots live.', "You know some of what sits behind your suppliers. See what you can't."],
  3: ['Almost there. One gap can still cost you.', 'You know most of what sits behind your suppliers. Verify the rest, and check fit on price, inventory, compliance, and risk.'],
  4: ['You say yes to all four. Can you prove it?', 'Confidence is not evidence. Verify your answers against ownership registries and trade data.'],
};

/* ---------- icons ---------- */
const Ico = ({ color = '#D97706', children }: { color?: string; children: ReactNode }) => (
  <span className="ico" aria-hidden="true">
    <svg viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">{children}</svg>
  </span>
);
const Check = () => <Ico color="#10B981"><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></Ico>;
const TrendDown = () => <Ico><path d="M3 7l6 6 4-4 8 8" /><path d="M15 17h6v-6" /></Ico>;

export default function ArticleView() {
  const [active, setActive] = useState('');
  const [copied, setCopied] = useState('');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [chartOn, setChartOn] = useState(false);
  const chartRef = useRef<HTMLElement>(null);

  // Table of contents: highlight the section being read
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }),
      { rootMargin: '-20% 0px -70% 0px' },
    );
    TOC.forEach(({ id }) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);

  // Chart bars grow when the chart comes into view
  useEffect(() => {
    const el = chartRef.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) { setChartOn(true); return; }
    const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { setChartOn(true); io.disconnect(); } }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const copyLink = () => {
    const done = (m: string) => { setCopied(m); window.setTimeout(() => setCopied(''), 2200); };
    if (navigator.clipboard) navigator.clipboard.writeText(ARTICLE_URL).then(() => done('Link copied'), () => done('Copy failed'));
    else done('Copy not supported');
  };

  const answered = Object.keys(answers).length;
  const yes = Object.values(answers).filter((v) => v === 'yes').length;
  // While answering: progress. Once all four are answered: a verdict based on the "Yes" count.
  const PROGRESS = ['', 'One answered, three to go.', 'Two answered, two to go.', 'Three answered, one to go.'];
  const [ctaH, ctaP]: [string, string] =
    answered === 0
      ? CTA_COPY[0]
      : answered < QUESTIONS.length
        ? [PROGRESS[answered], 'Keep going. Every "No" or "Unsure" is a spot where a shared dependency could be hiding.']
        : yes === 0
          ? ['Your backup may be less independent than it looks.', 'No clear answers yet is common. Find out what your primary and backup suppliers share.']
          : CTA_COPY[Math.max(2, yes)];

  const shareUrl = encodeURIComponent(ARTICLE_URL);
  const shareText = encodeURIComponent(TITLE);

  return (
    <div className="sci">
      <div className="wrap">
        <section className="hero" aria-labelledby="title">
          <Link className="back" href="/Ecosystem/blogs"><span aria-hidden="true">←</span> Back to Insights</Link>
          <div className="meta">
            <span className="pill">Supply Chain Risk</span>
            <span className="dot" aria-hidden="true" />
            <time dateTime="2026-12-04">December 4, 2026</time>
            <span className="dot" aria-hidden="true" />
            <span>5 min read</span>
          </div>
          <h1 id="title">{TITLE}</h1>
          <p className="sub">Having a backup supplier feels like smart risk management, until both fail on the exact same day.</p>
        </section>

        <div className="layout">
          <aside className="rail" aria-label="Article tools">
            <h2 id="toc-h">On this page</h2>
            <ol className="toc" aria-labelledby="toc-h">
              {TOC.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className={active === s.id ? 'active' : undefined} aria-current={active === s.id ? 'true' : undefined}>{s.label}</a>
                </li>
              ))}
            </ol>
            <h2>Share</h2>
            <div className="share">
              <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`} target="_blank" rel="noopener noreferrer" aria-label="Share on LinkedIn" onClick={() => track('share', { method: 'linkedin', content_type: 'article', item_id: SLUG })}>
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3V9.75Zm6.5 0h3.83v1.54h.06c.53-1 1.84-2.07 3.78-2.07 4.04 0 4.78 2.66 4.78 6.1V21h-4v-4.9c0-1.17-.02-2.67-1.63-2.67-1.63 0-1.88 1.27-1.88 2.59V21h-4V9.75Z" /></svg>
              </a>
              <a href={`https://twitter.com/intent/tweet?url=${shareUrl}&text=${shareText}`} target="_blank" rel="noopener noreferrer" aria-label="Share on X" onClick={() => track('share', { method: 'x', content_type: 'article', item_id: SLUG })}>
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.78L17.75 3Zm-1.08 16.16h1.7L7.4 4.74H5.58l11.09 14.42Z" /></svg>
              </a>
              <button type="button" aria-label="Copy link" onClick={copyLink}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.5 1.5" /><path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.5-1.5" /></svg>
              </button>
            </div>
            <p className="copied" role="status">{copied}</p>
          </aside>

          <article id="article">
            <section aria-label="Introduction">
              <p className="lead">In a world defined by shifting tariffs, sudden export restrictions, and fragile trade routes, relying on a single vendor feels reckless. So you do what responsible leaders are supposed to do: you qualify a primary supplier and a backup supplier, negotiate separate contracts, and watch both scorecards glow green.</p>
              <p><strong>On paper, you are protected. In reality, your backup plan might be an illusion.</strong></p>

              <BackupVideo />

              <aside className="summary" aria-labelledby="sum-h">
                <h3 className="kick" id="sum-h">Key Takeaways</h3>
                <ul>
                  <li><strong>The Setup:</strong> A carmaker qualified two separate motor suppliers in different regions, both glowing green on every report.</li>
                  <li><strong>The Shock:</strong> When an export restriction hit, the primary stalled, and within days, the backup went silent too.</li>
                  <li><strong>The Blind Spot:</strong> One step back, both sourced their magnets from the exact same upstream plant under different local names.</li>
                </ul>
              </aside>
            </section>

            <section id="dashboards" aria-labelledby="h-dash">
              <h2 className="sec" id="h-dash">When Both Dashboards Glow Green, and Operations Still Stop</h2>
              <p>The most dangerous supply chain risks aren’t flashing red on a Monday report, they hide behind two green checkmarks.</p>
              <p>When a shared upstream plant stalls, the impact hits immediately:</p>
              <ol className="ed icons">
                <li><Ico><circle cx="12" cy="12" r="9" /><path d="M10 9v6M14 9v6" /></Ico><p><strong>Production grinds to a halt</strong> while assembly lines wait on missing parts.</p></li>
                <li><TrendDown /><p><strong>Margins erode</strong> as teams scramble into expensive spot-buying with higher defect rates.</p></li>
                <li><Ico><rect x="4" y="11" width="16" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></Ico><p><strong>Shipments freeze at customs</strong> under strict trade rules where <em>“we didn’t know”</em> is no longer a valid defense.</p></li>
              </ol>
            </section>

            <section id="cost" aria-labelledby="h-cost">
              <h2 className="sec" id="h-cost">Why Blind Spots Cost More Than Delayed Shipments</h2>
              <p>A stalled assembly line is only the visible damage. When teams monitor individual suppliers instead of the full connection behind them, four quiet business risks build up beneath the surface:</p>
              <ol className="ed icons">
                <li><TrendDown /><p><strong>Revenue at risk from false diversification.</strong> You pay to onboard and maintain two vendors, yet carry single-source exposure on your highest-margin product lines.</p></li>
                <li><Ico><path d="M4 8h13l-3-3" /><path d="M20 16H7l3 3" /></Ico><p><strong>Overpaying for hidden overlap.</strong> When two &quot;competing&quot; bids secretly roll up to the same parent or upstream producer, you miss out on better-priced, genuinely independent suppliers, and negotiate against yourself.</p></li>
                <li><Ico><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Ico><p><strong>Weeks lost to sudden sanctions and tariffs.</strong> Without end-to-end mapping, every new export ban triggers a manual fire drill across spreadsheets while goods sit frozen at customs.</p></li>
                <li><Ico><path d="M3 12h11" /><path d="m10 8 4 4-4 4" /><path d="M20 5v14" /></Ico><p><strong>Slower recovery than competitors.</strong> When a shared bottleneck breaks, companies without multi-tier visibility are last in line for scarce alternative capacity.</p></li>
              </ol>
            </section>

            <section id="visibility" aria-labelledby="h-vis">
              <h2 className="sec" id="h-vis">Why Your Reports Never Saw It Coming</h2>
              <p>Your team didn’t miss the warning signs because they were careless, they missed them because visibility stops at Tier-1.</p>

              <figure className="chart" ref={chartRef} aria-labelledby="chart-t">
                <h3 id="chart-t">The Visibility Drop-Off</h3>
                <p className="kicker">Share of organizations with supplier risk visibility, by tier</p>
                <div className="plot">
                  <div className="axis" aria-hidden="true">
                    {[0, 25, 50, 75, 100].map((v) => <span key={v} style={{ left: `${v}%` }}>{v}%</span>)}
                  </div>
                  <div className="grid" aria-hidden="true">
                    <i style={{ left: '25%' }} /><i style={{ left: '50%' }} /><i style={{ left: '75%' }} /><i style={{ left: 'calc(100% - 1px)' }} />
                  </div>
                  <div className="row">
                    <div className="row-head"><span className="big" style={{ color: 'var(--ink)' }}>95%</span><p>Have visibility into direct (Tier-1) supplier risks</p></div>
                    <div className="track" role="img" aria-label="95 percent of organizations have Tier-1 visibility"><div className="fill ink" style={{ width: chartOn ? '95%' : 0 }} /></div>
                  </div>
                  <div className="row">
                    <div className="row-head"><span className="big" style={{ color: 'var(--amber-text)' }}>Only 42%</span><p>Can see into Tier-2 and beyond</p></div>
                    <div className="track" role="img" aria-label="Only 42 percent can see into Tier-2 and beyond; a 58 percent blind spot remains">
                      <div className="fill amber" style={{ width: chartOn ? '42%' : 0 }} />
                      <div className="gap" aria-hidden="true">58% blind spot beyond Tier-1</div>
                    </div>
                  </div>
                </div>
                <figcaption className="foot">Source: McKinsey &amp; Company, Supply Chain Risk Pulse 2025.</figcaption>
              </figure>

              <p>Three everyday realities keep deeper dependencies hidden:</p>
              <ol className="ed icons">
                <li><Ico><path d="M12 3 3 7.5 12 12l9-4.5L12 3Z" /><path d="M3 12l9 4.5 3-1.5" /><path d="M21 12l-2.5 1.2" /><path d="M3 16.5 12 21l9-4.5" strokeDasharray="2 3" /></Ico><p><strong>Disconnected systems.</strong> Contracts, customs forms, and ownership records sit in silos that never talk to each other.</p></li>
                <li><Ico><circle cx="5" cy="12" r="2.5" /><path d="M7.5 12h3l3.5-5.5h4.5" /><path d="M10.5 12l3.5 5.5h4.5" /><circle cx="20" cy="6.5" r="1.5" /><circle cx="20" cy="17.5" r="1.5" /></Ico><p><strong>One factory, many disguises.</strong> A single upstream plant often operates under local spellings, subsidiaries, or shell names, looking like two separate companies.</p></li>
                <li><Ico><circle cx="9" cy="12" r="6" /><circle cx="15" cy="12" r="6" /><circle cx="12" cy="12" r="1" fill="#D97706" /></Ico><p><strong>Siloed vendor scorecards.</strong> Teams grade suppliers one by one; if Vendor A and Vendor B both look healthy, nobody checks whether they share a root.</p></li>
              </ol>
            </section>

            <section id="change" aria-labelledby="h-change">
              <h2 className="sec" id="h-change">What We Believe Needs to Change</h2>
              <p>At ContexQ, we believe the industry has confused signing a backup contract with building real resilience. Checking Tier-1 delivery scores tells you how yesterday went; it tells you nothing about where tomorrow&apos;s bottleneck is hiding.</p>
              <p>Before the next tariff shock or plant shutdown tests your contingency plan, leaders need three shifts:</p>
              <ol className="ed shifts">
                <li><span className="num" aria-hidden="true">01</span><p><strong>Stop judging suppliers in isolation.</strong> A vendor review isn&apos;t complete until you ask: <em>What do my primary and backup suppliers share beneath the surface?</em></p></li>
                <li><span className="num" aria-hidden="true">02</span><p><strong>Look past contract names to real-world connections.</strong> True visibility means mapping corporate ownership, upstream raw-material sources, and physical trade routes, not just legal entity names on an invoice.</p></li>
                <li><span className="num" aria-hidden="true">03</span><p><strong>Replace annual audits with continuous checks.</strong> Supplier ownership and sub-tier sourcing shift quietly all year; static onboarding reviews go stale the moment a contract is signed.</p></li>
              </ol>
            </section>

            <section id="connect" aria-labelledby="h-connect">
              <h2 className="sec" id="h-connect">How ContexQ Connects the Dots</h2>
              <p>You shouldn’t need a massive IT overhaul, or weeks of manual cross-checking, just to see where your suppliers overlap.</p>
              <div className="flow-box">
                <div className="step">
                  <span className="node" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="#38BDF8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1" /><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1" /></svg></span>
                  <span className="num" aria-hidden="true">01</span><h3>Connect</h3>
                  <p>Link ERP records via read-only access, enriched with live sanctions, trade flows, and ownership registries.</p>
                </div>
                <div className="step">
                  <span className="node" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="#38BDF8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="18" r="3" /><circle cx="6" cy="6" r="3" /><path d="M6 21V9a9 9 0 0 0 9 9" /></svg></span>
                  <span className="num" aria-hidden="true">02</span><h3>Resolve</h3>
                  <p>Unify different spellings, shell subsidiaries, and languages into one verified multi-tier map.</p>
                </div>
                <div className="step">
                  <span className="node" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6l-8-3Z" /><path d="m9 12 2 2 4-4" /></svg></span>
                  <span className="num" aria-hidden="true">03</span><h3>Verify &amp; Act</h3>
                  <p>Expose shared Tier-2 and Tier-3 bottlenecks with auditable proof and clear next steps.</p>
                </div>
              </div>
              <p>Once connected, <Link href="/solutions/supply-chain-intelligence">ContexQ Supply Chain Intelligence</Link> turns raw global alerts into immediate decisions:</p>
              <ol className="ed icons">
                <li><Check /><p><strong>Spot hidden overlap early.</strong> Flag shared Tier-2 plants before an export ban stalls both vendors.</p></li>
                <li><Check /><p><strong>Back every alert with proof.</strong> Hand leadership source-verified ownership and trade trails, not guesswork.</p></li>
                <li><Check /><p><strong>Move first with clear next steps.</strong> Know immediately when to qualify a true backup, renegotiate terms, or reroute orders.</p></li>
                <li><Check /><p><strong>Uncover stronger alternatives.</strong> Identify vetted suppliers aligned with your pricing, inventory strategy, compliance rules, and risk appetite, not just your legacy vendor list.</p></li>
              </ol>
            </section>

            <section id="verify" aria-labelledby="h-verify">
              <h2 className="sec" id="h-verify">Don&apos;t Assume Your Backup. Verify It.</h2>
              <p>True resilience isn&apos;t just surviving a disruption. It&apos;s knowing with certainty that every supplier in your network is the best fit for your pricing, inventory goals, compliance standards, and risk appetite.</p>

              <form className="check" aria-labelledby="chk-h" onSubmit={(e) => e.preventDefault()}>
                <h3 id="chk-h">Quick self-check: 4 questions</h3>
                <p style={{ margin: '0 0 6px' }}>Think of your most critical primary and backup supplier pair.</p>
                {QUESTIONS.map((text, i) => {
                  const name = `q${i + 1}`;
                  return (
                    <fieldset className="q" key={name}>
                      <legend>{text}</legend>
                      <div className="opts">
                        {(['yes', 'no', 'unsure'] as const).map((v) => (
                          <label key={v}>
                            <input type="radio" name={name} value={v} checked={answers[name] === v} onChange={() => setAnswers((a) => ({ ...a, [name]: v }))} />
                            <span>{v[0].toUpperCase() + v.slice(1)}</span>
                          </label>
                        ))}
                      </div>
                    </fieldset>
                  );
                })}
              </form>

              <div className="cta">
                <div className="txt" aria-live="polite" aria-atomic="true">
                  <h3>{ctaH}</h3>
                  <p>{ctaP}</p>
                </div>
                <Link className="btn" href="/contact" onClick={() => track('cta_click', { link_text: 'Talk to the team', link_url: '/contact', cta_location: `blog:${SLUG}` })}>
                  Talk to the team
                </Link>
              </div>
            </section>
          </article>
        </div>

        <section className="news" aria-labelledby="news-h">
          <div>
            <h2 id="news-h">Stay in the loop</h2>
            <p>Practical thinking on multi-tier supply chain risk, delivered occasionally. No noise.</p>
          </div>
          {/* The site has no newsletter backend: like the Insights page, this opens the visitor's
              email app addressed to media@contexq.com with their address in the body. */}
          <form action={`mailto:${NEWSLETTER_TO}`} method="get" encType="text/plain">
            <input type="hidden" name="subject" value="Newsletter subscription" />
            <label htmlFor="sci-email">Work email</label>
            <input id="sci-email" type="email" name="body" placeholder="you@company.com" autoComplete="email" required />
            <button className="btn-out" type="submit">Subscribe</button>
            <p className="form-note">Opens your email app with a message to {NEWSLETTER_TO}.</p>
          </form>
        </section>

        <section className="related" aria-labelledby="rel-h">
          <h2 id="rel-h">Related Insights</h2>
          <div className="rgrid">
            {RELATED.map((r) => (
              <Link className="rcard" href={r.href} key={r.href}>
                <div className="rthumb"><img src={r.img} alt={r.alt} loading="lazy" /></div>
                <div className="rbody">
                  <span className="pill">{r.pill}</span>
                  <h3>{r.title}</h3>
                  <p>{r.text}</p>
                  <span className="m">{r.read}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

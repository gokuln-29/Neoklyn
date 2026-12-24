/** Shared by the /solutions pages. */
export const SOLUTION_CSS = `
        .sol { content-visibility: visible; }
        .section.sol { padding-top: 3rem; }
        .sol .hero-title { font-size: clamp(2.3rem, 5.2vw, 4rem) !important; }
        .sol-crumbs { max-width: 960px; margin: 0 auto 1.5rem; font-family: 'JetBrains Mono', monospace; font-size: 0.7rem; letter-spacing: 0.05em; color: var(--muted); }
        .sol-crumbs a { color: var(--muted); text-decoration: none; }
        .sol-crumbs a:hover { color: var(--cyan); }
        .sol-top { justify-content: center; align-items: center; margin: -2rem 0 2.5rem; }
        .sol-cta-btns .btn-ghost { display: inline-flex; align-items: center; justify-content: center; min-height: 46px; padding: 0 1.3rem; border: 1px solid rgba(255,255,255,0.28); border-radius: 4px; color: #fff; }
        .sol-top a, .sol-cta-btns a { min-height: 46px; }
        .sol-facts { max-width: 960px; margin: 0 auto 3rem; display: grid; grid-template-columns: repeat(4, 1fr); gap: 1px; background: var(--border); border: 1px solid var(--border); border-radius: 14px; overflow: hidden; }
        .sol-facts > div { background: rgba(12,12,18,0.9); padding: 1.1rem 1.2rem; display: flex; flex-direction: column; gap: 0.3rem; }
        .sol-facts span { font-family: 'JetBrains Mono', monospace; font-size: 0.62rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--muted); }
        .sol-facts strong { font-size: 0.98rem; font-weight: 600; }
        .sol-inner { max-width: 960px; margin: 0 auto; }
        .sol-h2 { font-size: clamp(1.3rem, 3vw, 1.8rem); font-weight: 600; margin: 3.2rem 0 1.2rem; }
        .sol-grid, .sol-cases { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.1rem; }
        .sol-card { position: relative; background: rgba(12,12,18,0.78); border: 1px solid var(--border); border-radius: 14px; padding: 1.4rem 1.5rem; }
        .sol-card h3 { margin: 0 0 0.55rem; font-size: 1.05rem; font-weight: 600; }
        .sol-card p { margin: 0 0 0.7rem; color: rgba(255,255,255,0.78); line-height: 1.7; font-size: 0.93rem; }
        .sol-p { color: rgba(255,255,255,0.8); line-height: 1.8; max-width: 70ch; }
        .sol-list { margin: 0; padding-left: 1.2rem; display: grid; gap: 0.55rem; color: rgba(255,255,255,0.85); line-height: 1.65; }
        .sol-price strong { font-size: 1.6rem; color: var(--cyan); }
        .sol-price .sol-timeline { color: var(--muted); font-size: 0.85rem; margin-bottom: 0; }
        .sol-case-meta { font-family: 'JetBrains Mono', monospace; font-size: 0.65rem; text-transform: uppercase; letter-spacing: 0.06em; color: var(--muted); margin-bottom: 0.5rem; }
        .sol-results { margin: 0.4rem 0 1rem; padding-left: 1.1rem; color: rgba(255,255,255,0.85); font-size: 0.9rem; line-height: 1.7; }
        .sol-results strong { color: var(--cyan); margin-right: 0.3rem; }
        .sol-link { color: var(--cyan); font-size: 0.88rem; text-decoration: none; }
        .sol-faq details { border-top: 1px solid var(--border); padding: 0.2rem 0; }
        .sol-faq details:last-child { border-bottom: 1px solid var(--border); }
        .sol-faq summary { cursor: pointer; padding: 1rem 0; font-weight: 500; list-style: none; display: flex; justify-content: space-between; gap: 1rem; }
        .sol-faq summary::-webkit-details-marker { display: none; }
        .sol-faq summary::after { content: '+'; color: var(--cyan); font-family: 'JetBrains Mono', monospace; }
        .sol-faq details[open] summary::after { content: '–'; }
        .sol-faq details p { margin: 0 0 1.1rem; color: rgba(255,255,255,0.78); line-height: 1.75; max-width: 70ch; }
        .sol-cta { margin-top: 3.5rem; padding: 2rem; border: 1px solid rgba(6,182,212,0.3); border-radius: 16px; background: rgba(6,182,212,0.05); }
        .sol-cta h2 { margin: 0 0 0.6rem; font-size: 1.5rem; font-weight: 600; }
        .sol-cta p { margin: 0 0 1.3rem; color: var(--muted); line-height: 1.7; max-width: 60ch; }
        .sol-cta-btns { display: flex; flex-wrap: wrap; gap: 0.75rem; }
        .sol-related { margin: 0; padding: 0; list-style: none; display: flex; flex-wrap: wrap; gap: 0.6rem 1.6rem; }
        .sol-related a { color: var(--cyan); text-decoration: none; font-size: 0.92rem; }
        @media (max-width: 760px) {
          .section.sol { padding-top: 1.5rem; }
          .sol-cta-btns .btn-main { flex: 1 1 100%; justify-content: center; }
          .sol-cta-btns .btn-ghost { flex: 1 1 auto; padding: 0 0.9rem; }
          .sol-facts { grid-template-columns: repeat(2, 1fr); }
          .sol-cta { padding: 1.4rem 1.2rem; }
          .sol-cta-btns > * { flex: 1 1 100%; justify-content: center; text-align: center; }
        }
      `;

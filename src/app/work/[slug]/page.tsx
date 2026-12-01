import PageWrapper from "@/components/layout/PageWrapper";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { projects, projectsBySlug } from "../projects";
import { breadcrumbSchema } from "@/lib/schema";
import { solutionsForCase } from "@/data/solutions";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const project = projectsBySlug[slug];

  if (!project) {
    return {
      title: {
        absolute: "Case Study — NeoKlyn",
      },
    };
  }

  const pageTitle = project.seoTitle || `${project.client} Case Study — NeoKlyn`;
  const pageDescription = project.seoDescription || `${project.description} ${project.keyMetric}.`;

  return {
    title: {
      absolute: pageTitle,
    },
    description: pageDescription,
    openGraph: {
      title: pageTitle,
      description: pageDescription,
      url: `https://neoklyn.com/work/${project.slug}`,
      siteName: "NeoKlyn",
      type: "article",
    },
    alternates: { canonical: `https://neoklyn.com/work/${project.slug}` },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description: pageDescription,
    },
  };
}

export function generateStaticParams() {
  return projects.map((project) => ({
    slug: project.slug,
  }));
}

export default async function CaseStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = projectsBySlug[slug];

  if (!project) {
    notFound();
  }

  const breadcrumbs = breadcrumbSchema([
    { name: "Home", url: "https://neoklyn.com" },
    { name: "Work", url: "https://neoklyn.com/work" },
    { name: project.client, url: `https://neoklyn.com/work/${project.slug}` },
  ]);

  return (
    <PageWrapper>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }}
      />
      <section className="section" style={{ paddingTop: "145px" }}>
        <div className="case-shell" style={{ "--case-accent": project.color } as CSSProperties}>
          <div className="reveal case-breadcrumbs">
            <Link href="/">Home</Link>
            <span>/</span>
            <Link href="/work">Work</Link>
            <span>/</span>
            <span>{project.client}</span>
          </div>

          <div className="reveal case-meta-row">
            <span className="case-category">{project.category}</span>
            <span className="case-dot">•</span>
            <span className="case-location">{project.location}</span>
            <span className="case-dot">•</span>
            <span className="case-metric">{project.keyMetric}</span>
          </div>

          <h1 className="reveal case-client">{project.client}</h1>
          <p className="reveal case-title">{project.title}</p>
          <p className="reveal case-tagline">{project.tagline}</p>

          <div className="reveal case-actions">
            <Link href="/work" className="case-back-link">
              ← Back to Portfolio
            </Link>
            <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="case-live-link">
              Visit Live Site ↗
            </a>
          </div>
        </div>

        <div className="reveal case-hero-image">
          <Image
            src={project.image}
            alt={`${project.client} — ${project.title}`}
            fill
            sizes="(max-width: 1380px) 92vw, 1380px"
            style={{ objectFit: "cover" }}
            priority
          />
        </div>

        <div className="case-shell" style={{ "--case-accent": project.color } as CSSProperties}>
          <div className="case-panel reveal">
            <h2 className="case-h2">Overview</h2>
            {project.caseStudy.overview.map((paragraph) => (
              <p key={paragraph} className="case-body">
                {paragraph}
              </p>
            ))}
          </div>

          <div className="case-two-col">
            <div className="case-panel reveal">
              <h2 className="case-h2">Problem</h2>
              <p className="case-body">{project.caseStudy.challenge}</p>
            </div>
            <div className="case-panel reveal case-solution-panel">
              <h2 className="case-h2">Our Solution</h2>
              <p className="case-body">{project.caseStudy.solution}</p>
            </div>
          </div>

          <div className="case-panel reveal">
            <h2 className="case-h2">Tech Stack</h2>
            <div className="case-tech-grid">
              {project.techStack.map((tech) => (
                <span key={tech} className="case-tech-pill">
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <div className="case-results-block reveal">
            <h2 className="case-h2 case-results-title">{project.caseStudy.resultsHeading ?? "Results"}</h2>
            <div className="case-results-grid">
              {project.caseStudy.results.map((result) => (
                <div key={result.metric + result.description} className="case-result-card">
                  <div className="case-result-metric">{result.metric}</div>
                  <div className="case-result-description">{result.description}</div>
                </div>
              ))}
            </div>
            {project.caseStudy.resultsNote && (
              <p className="case-results-note">{project.caseStudy.resultsNote}</p>
            )}
          </div>

          {solutionsForCase(project.slug).length > 0 && (
            <p className="case-results-note" style={{ marginTop: "2rem" }}>
              Looking for something similar?{" "}
              {solutionsForCase(project.slug).map((solution, index) => (
                <span key={solution.slug}>
                  {index > 0 && " · "}
                  <Link href={`/solutions/${solution.slug}`} style={{ color: "var(--cyan)" }}>
                    {solution.eyebrow}
                  </Link>
                </span>
              ))}
            </p>
          )}

          <nav className="reveal" aria-label="More projects" style={{ margin: "3rem 0" }}>
            <h3 style={{ marginBottom: "0.9rem" }}>More projects</h3>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexWrap: "wrap", gap: "0.6rem 1.6rem" }}>
              {[1, 2, 3].map((step) => {
                const other = projects[(projects.findIndex((p) => p.slug === project.slug) + step) % projects.length];
                return (
                  <li key={other.slug}>
                    <Link href={`/work/${other.slug}`} style={{ color: "var(--cyan)", textDecoration: "none" }}>
                      {other.client} case study →
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="reveal case-cta" data-track-location="case_study_cta">
            <h3>Build your next success story.</h3>
            <Link href="/estimate" className="btn-main">
              Get a Free Estimate ↗
            </Link>
            <Link href="/contact" className="btn-ghost" style={{ marginLeft: "0.75rem" }}>
              Start a Project
            </Link>
          </div>
        </div>
      </section>

      <style>{`
        .case-shell {
          max-width: 1060px;
          margin: 0 auto;
          --case-accent: var(--cyan);
        }

        .case-breadcrumbs {
          display: flex;
          align-items: center;
          gap: 0.55rem;
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.67rem;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: var(--dim);
          margin-bottom: 1.4rem;
        }

        .case-breadcrumbs a {
          color: var(--muted);
          text-decoration: none;
        }

        .case-breadcrumbs a:hover {
          color: var(--cyan);
        }

        .case-meta-row {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.7rem;
          margin-bottom: 1.2rem;
        }

        .case-category {
          background: var(--case-accent);
          color: #06080f;
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.65rem;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          border-radius: 5px;
          padding: 0.32rem 0.72rem;
          font-weight: 700;
        }

        .case-dot,
        .case-location,
        .case-metric {
          color: var(--muted);
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.7rem;
          text-transform: uppercase;
          letter-spacing: 0.08em;
        }

        .case-metric {
          color: var(--case-accent);
        }

        .case-client {
          font-size: clamp(2.5rem, 7vw, 4.3rem);
          line-height: 0.98;
          margin-bottom: 0.75rem;
          text-transform: none;
        }

        .case-title {
          font-size: clamp(1.2rem, 3vw, 1.85rem);
          color: var(--case-accent);
          margin-bottom: 0.9rem;
          line-height: 1.3;
        }

        .case-tagline {
          max-width: 760px;
          color: rgba(255,255,255,0.7);
          line-height: 1.75;
          margin-bottom: 2rem;
        }

        .case-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 0.75rem;
          margin-bottom: 2.5rem;
        }

        .case-back-link,
        .case-live-link {
          border: 1px solid var(--border);
          border-radius: 999px;
          padding: 0.65rem 1.1rem;
          text-decoration: none;
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.68rem;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          transition: all 0.22s ease;
        }

        .case-back-link {
          color: var(--muted);
          background: rgba(255,255,255,0.02);
        }

        .case-back-link:hover {
          color: var(--white);
          border-color: rgba(255,255,255,0.28);
        }

        .case-live-link {
          color: var(--case-accent);
          border-color: color-mix(in srgb, var(--case-accent) 45%, var(--border));
          background: color-mix(in srgb, var(--case-accent) 12%, transparent);
        }

        .case-live-link:hover {
          transform: translateX(4px);
          border-color: color-mix(in srgb, var(--case-accent) 70%, var(--border));
        }

        .case-hero-image {
          width: calc(100vw - 8%);
          max-width: 1380px;
          margin: 0 auto 3.5rem;
          height: clamp(280px, 52vw, 620px);
          border-radius: 16px;
          border: 1px solid rgba(255,255,255,0.1);
          position: relative;
          overflow: hidden;
        }

        .case-hero-image::after {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(to top, rgba(8,8,15,0.75), rgba(8,8,15,0.18));
        }

        .case-panel {
          border: 1px solid var(--border);
          border-radius: 16px;
          background: var(--ink);
          padding: clamp(1.4rem, 3vw, 2.25rem);
          margin-bottom: 1.5rem;
        }

        .case-h2 {
          font-size: clamp(1.5rem, 2.5vw, 2rem);
          margin-bottom: 1rem;
          text-transform: none;
          color: var(--case-accent);
        }

        .case-body {
          color: rgba(255,255,255,0.76);
          line-height: 1.85;
          margin-bottom: 1rem;
          font-size: 0.96rem;
        }

        .case-body:last-child {
          margin-bottom: 0;
        }

        .case-two-col {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.5rem;
        }

        .case-solution-panel {
          border-left: 3px solid color-mix(in srgb, var(--case-accent) 70%, transparent);
        }

        .case-tech-grid {
          display: flex;
          flex-wrap: wrap;
          gap: 0.65rem;
        }

        .case-tech-pill {
          border-radius: 999px;
          border: 1px solid rgba(255,255,255,0.14);
          background: rgba(255,255,255,0.02);
          padding: 0.5rem 0.9rem;
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.66rem;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: rgba(255,255,255,0.82);
        }

        .case-results-note {
          margin: 1rem 0 0;
          font-size: 0.8rem;
          line-height: 1.6;
          color: var(--muted);
        }

        .case-results-block {
          margin-top: 0.7rem;
        }

        .case-results-title {
          margin-bottom: 1.2rem;
        }

        .case-results-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 1rem;
        }

        .case-result-card {
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 14px;
          padding: 1.5rem 1.2rem;
          text-align: center;
          background: radial-gradient(circle at 50% 8%, color-mix(in srgb, var(--case-accent) 18%, transparent) 0%, transparent 72%);
        }

        .case-result-metric {
          color: var(--case-accent);
          font-size: clamp(1.8rem, 4vw, 2.65rem);
          line-height: 1;
          margin-bottom: 0.45rem;
          font-weight: 700;
          font-family: var(--font-space-grotesk), sans-serif;
        }

        .case-result-description {
          color: rgba(255,255,255,0.68);
          text-transform: uppercase;
          letter-spacing: 0.05em;
          font-size: 0.66rem;
          font-family: 'JetBrains Mono', monospace;
        }

        .case-cta {
          margin-top: 3.25rem;
          padding: 2.6rem 0 0;
          border-top: 1px solid var(--border);
          text-align: center;
        }

        .case-cta h3 {
          margin-bottom: 1.35rem;
          font-size: clamp(1.3rem, 3.2vw, 2rem);
          text-transform: none;
        }

        @media (max-width: 900px) {
          .case-two-col {
            grid-template-columns: 1fr;
            gap: 0;
          }

          .case-results-grid {
            grid-template-columns: 1fr;
          }

          .case-actions {
            flex-direction: column;
            align-items: flex-start;
          }
        }
      `}</style>
    </PageWrapper>
  );
}

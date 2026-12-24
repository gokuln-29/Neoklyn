import PageWrapper from "@/components/layout/PageWrapper";
import PageHeader from "@/components/ui/PageHeader";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getSolution, solutions } from "@/data/solutions";
import { projectsBySlug } from "@/app/work/projects";
import { breadcrumbSchema, faqSchema, LOCAL_AREA, serviceSchema } from "@/lib/schema";
import { PHONE_HREF, whatsappUrl } from "@/lib/contact";
import { SOLUTION_CSS } from "../styles";

import { DEFAULT_OG_IMAGES, DEFAULT_TWITTER_IMAGES } from "@/lib/seo";
export function generateStaticParams() {
  return solutions.map((solution) => ({ slug: solution.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const solution = getSolution(slug);
  if (!solution) return { title: { absolute: "Solution — NeoKlyn" } };

  const url = `https://neoklyn.com/solutions/${solution.slug}`;
  return {
    title: { absolute: solution.metaTitle },
    description: solution.metaDescription,
    alternates: { canonical: url },
    openGraph: {
      title: solution.metaTitle,
      description: solution.metaDescription,
      url,
      siteName: "NeoKlyn",
        images: DEFAULT_OG_IMAGES,
      type: "website",
    },
    twitter: { card: "summary_large_image",
        images: DEFAULT_TWITTER_IMAGES, title: solution.metaTitle, description: solution.metaDescription },
  };
}

const SERVICE_NAMES: Record<string, string> = {
  web: "Web development",
  mobile: "Mobile app development",
  "ai-agents": "AI agent development",
  ecommerce: "Ecommerce development",
};

export default async function SolutionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const solution = getSolution(slug);
  if (!solution) notFound();

  const url = `https://neoklyn.com/solutions/${solution.slug}`;
  const mobileCost = slug === "mobile-app-development-cost-india";
  const local = slug === "website-development-krishnagiri-hosur";
  const cases = solution.caseSlugs.map((s) => projectsBySlug[s]).filter(Boolean);
  const serviceName = SERVICE_NAMES[solution.serviceSlug];

  const schemas = [
    serviceSchema(solution.eyebrow, solution.metaDescription, local ? LOCAL_AREA : undefined),
    breadcrumbSchema([
      { name: "Home", url: "https://neoklyn.com" },
      { name: "Solutions", url: "https://neoklyn.com/solutions" },
      { name: solution.eyebrow, url },
    ]),
    faqSchema(solution.faqs),
  ];

  return (
    <PageWrapper includeCTA={false}>
      {schemas.map((schema, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      ))}

      <section className="section sol">
        <nav className="sol-crumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link> / <Link href="/solutions">Solutions</Link> / <span>{solution.eyebrow}</span>
        </nav>

        <PageHeader
          label={solution.eyebrow}
          titleOutline={solution.titleOutline}
          titleSolid={solution.titleSolid}
          titleColorClass="title-cyan"
          description={solution.intro}
        />

        {!mobileCost && (
          <div className="sol-cta-btns sol-top" data-track-location={`solution_${solution.slug}_top`}>
            <Link href={`/contact?service=${solution.serviceSlug}`} className="btn-main">Get a free quote ↗</Link>
            <a href={whatsappUrl(solution.whatsappMessage)} target="_blank" rel="noopener noreferrer" className="btn-ghost">Chat on WhatsApp ↗</a>
            <a href={PHONE_HREF} className="btn-ghost">Call us</a>
          </div>
        )}

        <div className="sol-facts reveal" aria-label="At a glance">
          <div>
            <span>Price</span>
            <strong>{solution.pricing.from}</strong>
          </div>
          <div>
            <span>Delivery</span>
            <strong>{solution.pricing.timeline}</strong>
          </div>
          <div>
            <span>Quote</span>
            <strong>Fixed, in writing</strong>
          </div>
          <div>
            <span>Ownership</span>
            <strong>You own the code</strong>
          </div>
        </div>

        <div className="sol-inner">
          {mobileCost && (
            <div className="sol-cta-btns">
              <Link href="/estimate?project=mobile" className="btn-main">Estimate my app cost ↗</Link>
              <a href={whatsappUrl(solution.whatsappMessage)} target="_blank" rel="noopener noreferrer" className="btn-ghost">Discuss my app on WhatsApp</a>
            </div>
          )}
          <h2 className="sol-h2">{mobileCost ? "App development prices by project size" : "What matters most"}</h2>
          <div className="sol-grid">
            {solution.needs.map((need) => (
              <div key={need.title} className="sol-card">
                <h3>{need.title}</h3>
                <p>{need.body}</p>
              </div>
            ))}
          </div>

          <h2 className="sol-h2">What we build</h2>
          <ul className="sol-list">
            {solution.builds.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          {solution.extra && (
            <>
              <h2 className="sol-h2">{solution.extra.heading}</h2>
              {solution.extra.paragraphs.map((p) => (
                <p key={p} className="sol-p">
                  {p}
                </p>
              ))}
              {solution.extra.bullets && (
                <ul className="sol-list">
                  {solution.extra.bullets.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </>
          )}

          <h2 className="sol-h2">Price and timeline</h2>
          <div className="sol-card sol-price">
            <strong>{solution.pricing.from}</strong>
            <p>{solution.pricing.detail}</p>
            <p className="sol-timeline">{solution.pricing.timeline}. 30 days of free fixes after launch.</p>
          </div>

          {cases.length > 0 && (
            <>
              <h2 className="sol-h2">{cases.length > 1 ? "Projects like this" : "A project like this"}</h2>
              <div className="sol-cases">
                {cases.map((project) => (
                  <div key={project.slug} className="sol-card">
                    <div className="sol-case-meta">
                      {project.category} · {project.location}
                    </div>
                    <h3>{project.client}</h3>
                    <p>{project.tagline}</p>
                    <p>
                      <strong>Challenge.</strong> {project.caseStudy.challenge}
                    </p>
                    <p>
                      <strong>What we built.</strong> {project.caseStudy.solution}
                    </p>
                    <ul className="sol-results">
                      {project.caseStudy.results.map((r) => (
                        <li key={r.metric + r.description}>
                          <strong>{r.metric}</strong> {r.description}
                        </li>
                      ))}
                    </ul>
                    <Link href={`/work/${project.slug}`} className="sol-link">
                      Read the full case study →
                    </Link>
                  </div>
                ))}
              </div>
            </>
          )}

          <h2 className="sol-h2">Common questions</h2>
          <div className="sol-faq">
            {solution.faqs.map((faq) => (
              <details key={faq.question}>
                <summary>{faq.question}</summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>

          <div className="sol-cta" data-track-location={`solution_${solution.slug}`}>
            <h2>Get a fixed quote within 24 hours</h2>
            <p>Tell us what you need. You&apos;ll hear back from the engineer who would build it, with a price, a timeline and what&apos;s included.</p>
            <div className="sol-cta-btns">
              <Link href={mobileCost ? "/estimate?project=mobile" : "/estimate"} className="btn-main">
                Get a free estimate ↗
              </Link>
              <a href={whatsappUrl(solution.whatsappMessage)} target="_blank" rel="noopener noreferrer" className="btn-ghost">
                WhatsApp us
              </a>
              <a href={PHONE_HREF} className="btn-ghost">Call us</a>
              <Link href="/contact" className="btn-ghost">
                Contact form
              </Link>
            </div>
          </div>

          <h2 className="sol-h2">Related</h2>
          <ul className="sol-related">
            <li>
              <Link href={`/services/${solution.serviceSlug}`}>{serviceName} services</Link>
            </li>
            {solution.related.map((link) => (
              <li key={link.href}>
                <Link href={link.href}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <style>{SOLUTION_CSS}</style>
    </PageWrapper>
  );
}

import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageWrapper from "@/components/layout/PageWrapper";
import PageHeader from "@/components/ui/PageHeader";
import { SOLUTION_CSS } from "@/app/solutions/styles";
import { getProductPage, productPages } from "@/data/productPages";
import { PHONE_HREF, whatsappUrl } from "@/lib/contact";
import { breadcrumbSchema, faqSchema, serviceSchema } from "@/lib/schema";
import { DEFAULT_OG_IMAGES, DEFAULT_TWITTER_IMAGES } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return productPages.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = getProductPage((await params).slug);
  if (!page) return {};
  const { metaTitle: title, metaDescription: description } = page;
  const url = `https://neoklyn.com/products/${page.slug}`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: "NeoKlyn", images: DEFAULT_OG_IMAGES, type: "website" },
    twitter: { card: "summary_large_image", images: DEFAULT_TWITTER_IMAGES, title, description },
  };
}

export default async function ProductSalesPage({ params }: Props) {
  const page = getProductPage((await params).slug);
  if (!page) notFound();

  const schemas = [
    serviceSchema(page.name, page.metaDescription),
    breadcrumbSchema([
      { name: "Home", url: "https://neoklyn.com" },
      { name: "Products", url: "https://neoklyn.com/products" },
      { name: page.name, url: `https://neoklyn.com/products/${page.slug}` },
    ]),
    faqSchema(page.faqs),
  ];
  const whatsapp = whatsappUrl(page.whatsappMessage);
  const { example } = page;

  return (
    <PageWrapper includeCTA={false}>
      {schemas.map((schema) => (
        <script key={schema["@type"]} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      ))}

      <section className="section sol">
        <nav className="sol-crumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link> / <Link href="/products">Products</Link> / <span>{page.name}</span>
        </nav>

        <PageHeader
          label={page.label}
          titleOutline={page.titleOutline}
          titleSolid={page.titleSolid}
          titleColorClass="title-cyan"
          description={page.intro}
        />

        <div className="sol-cta-btns sol-top" data-track-location={`product_${page.slug}_top`}>
          {page.trialHref ? (
            <a href={page.trialHref} target="_blank" rel="noopener noreferrer" className="btn-main">Start free trial ↗</a>
          ) : (
            <Link href="/contact?service=demo" className="btn-main">Book a free demo</Link>
          )}
          <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn-ghost">Demo on WhatsApp ↗</a>
          <a href={PHONE_HREF} className="btn-ghost">Call us</a>
        </div>

        <div className="sol-facts reveal" aria-label="At a glance">
          {page.facts.map((fact) => (
            <div key={fact.label}>
              <span>{fact.label}</span>
              <strong>{fact.value}</strong>
            </div>
          ))}
        </div>

        <div className="sol-inner">
          <h2 className="sol-h2">What it does</h2>
          <div className="sol-grid">
            {page.features.map((feature) => (
              <div key={feature.title} className="sol-card">
                <h3>{feature.title}</h3>
                <p>{feature.body}</p>
              </div>
            ))}
          </div>

          <h2 className="sol-h2" id="example">{example.heading}</h2>
          <p className="sol-p">{example.intro}</p>
          <div className="pp-table" role="region" aria-labelledby="example" tabIndex={0}>
            <table>
              <thead>
                <tr>{example.columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr>
              </thead>
              <tbody>
                {example.rows.map((row) => (
                  <tr key={row[0]}>{row.map((cell, i) => <td key={example.columns[i]}>{cell}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="sol-p">{example.result}</p>

          <h2 className="sol-h2">How to start</h2>
          <div className="sol-grid">
            {page.steps.map((step) => (
              <div key={step.title} className="sol-card">
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </div>
            ))}
          </div>
          <Image
            src={page.image}
            alt={page.imageAlt}
            width={1440}
            height={760}
            sizes="(max-width: 960px) 100vw, 960px"
            style={{ width: "100%", height: "auto", marginTop: "1.5rem", borderRadius: 14, border: "1px solid var(--border)" }}
          />

          <h2 className="sol-h2">Common questions</h2>
          <div className="sol-faq">
            {page.faqs.map((faq) => (
              <details key={faq.question}>
                <summary>{faq.question}</summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>

          <div className="sol-cta" data-track-location={`product_${page.slug}`}>
            <h2>Book a free demo</h2>
            <p>{page.demoText}</p>
            <div className="sol-cta-btns">
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn-main">Demo on WhatsApp ↗</a>
              <Link href="/contact?service=demo" className="btn-ghost">Request by form</Link>
              <a href={PHONE_HREF} className="btn-ghost">Call us</a>
            </div>
          </div>

          <h2 className="sol-h2">Related</h2>
          <ul className="sol-related">
            {page.related.map((link) => (
              <li key={link.href}><Link href={link.href}>{link.label}</Link></li>
            ))}
            <li><Link href="/products">All products</Link></li>
          </ul>
        </div>
      </section>

      <style>{SOLUTION_CSS}</style>
      <style>{`
        .pp-table { overflow-x: auto; margin: 1.2rem 0; border: 1px solid var(--border); border-radius: 14px; background: rgba(12,12,18,0.78); }
        .pp-table table { width: 100%; border-collapse: collapse; font-size: 0.93rem; line-height: 1.55; }
        .pp-table th, .pp-table td { text-align: left; padding: 0.85rem 1.1rem; border-bottom: 1px solid var(--border); }
        .pp-table th { color: var(--cyan); font-weight: 600; font-size: 0.82rem; }
        .pp-table tr:last-child td { border-bottom: 0; }
      `}</style>
    </PageWrapper>
  );
}

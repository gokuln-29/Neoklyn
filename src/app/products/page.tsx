import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import PageWrapper from "@/components/layout/PageWrapper";
import PageHeader from "@/components/ui/PageHeader";
import { projectsBySlug } from "@/app/work/projects";
import { billingFor, builtForYou, productFaqs, products } from "@/data/products";
import { whatsappUrl } from "@/lib/contact";
import { breadcrumbSchema, faqSchema } from "@/lib/schema";
import { DEFAULT_OG_IMAGES, DEFAULT_TWITTER_IMAGES } from "@/lib/seo";

const URL = "https://neoklyn.com/products";
const TITLE = "Billing Software, WhatsApp CRM & Online Stores — NeoKlyn";
const DESCRIPTION =
  "Billing software for supermarkets, wholesalers and pharmacies, a WhatsApp CRM, online stores, AI agents and digital marketing. See what is live today.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, siteName: "NeoKlyn", images: DEFAULT_OG_IMAGES, type: "website" },
  twitter: { card: "summary_large_image", images: DEFAULT_TWITTER_IMAGES, title: TITLE, description: DESCRIPTION },
};

const liveSites = ["athira-flowers", "athira-flowers-corporate"].map((slug) => projectsBySlug[slug]);

export default function ProductsPage() {
  const schemas = [
    breadcrumbSchema([
      { name: "Home", url: "https://neoklyn.com" },
      { name: "Products", url: URL },
    ]),
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "NeoKlyn products",
      itemListElement: products.map((product, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: product.name,
        url: `${URL}#${product.id}`,
      })),
    },
    faqSchema(productFaqs),
  ];

  return (
    <PageWrapper>
      {schemas.map((schema) => (
        <script key={schema["@type"]} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      ))}
      <section className="section prod">
        <PageHeader
          label="Products"
          titleOutline="OUR"
          titleSolid="PRODUCTS"
          titleColorClass="title-cyan"
          description="Software we built and run ourselves, the work we do for clients, and two of the client websites we have put live. Every product here opens, so you can try it first."
        />

        <div className="prod-inner">
          <h2 className="prod-h2">Ready to use</h2>
          <div className="prod-grid prod-grid-2">
            {products.map((product) => (
              <article key={product.id} id={product.id} className="prod-card">
                <Image
                  src={product.image}
                  alt={`${product.name} screen`}
                  width={1440}
                  height={760}
                  sizes="(max-width: 760px) 100vw, 540px"
                  className="prod-img"
                />
                <div className="prod-body">
                  <span className="prod-kind">{product.kind}</span>
                  <h3>{product.name}</h3>
                  <p>{product.summary}</p>
                  <ul>
                    {product.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                  <div className="prod-links" data-track-location={`products_${product.id}`}>
                    <a href={product.cta.href} {...(product.cta.href.startsWith("/") ? {} : { target: "_blank", rel: "noopener noreferrer" })} className="prod-open">
                      {product.cta.label} ↗
                    </a>
                    <a href={whatsappUrl(product.whatsappMessage)} target="_blank" rel="noopener noreferrer">
                      Ask on WhatsApp
                    </a>
                    {product.detailsHref && <Link href={product.detailsHref}>About {product.name}</Link>}
                  </div>
                </div>
              </article>
            ))}
          </div>

          <h2 className="prod-h2" id="billing-software">Billing software for your kind of shop</h2>
          <p className="prod-lead">
            Shop CRM asks what kind of shop you run when you sign up, then turns on what that shop needs. GST billing, stock and
            supplier purchases come with all of them. Shop nearby? See{" "}
            <Link href="/solutions/billing-software-krishnagiri-hosur">billing software in Krishnagiri and Hosur</Link>.
          </p>
          <dl className="prod-shops">
            {billingFor.map((item) => (
              <div key={item.shop}>
                <dt>{item.href ? <Link href={item.href}>{item.shop}</Link> : item.shop}</dt>
                <dd>{item.text}</dd>
              </div>
            ))}
          </dl>

          <h2 className="prod-h2">Built for you</h2>
          <div className="prod-grid prod-grid-3">
            {builtForYou.map((service) => (
              <Link key={service.name} href={service.href} className="prod-card prod-service">
                <h3>{service.name}</h3>
                <p>{service.text}</p>
              </Link>
            ))}
          </div>

          <h2 className="prod-h2">Live client websites</h2>
          <div className="prod-grid prod-grid-2">
            {liveSites.map((project) => (
              <article key={project.slug} className="prod-card">
                <Image
                  src={project.image}
                  alt={`${project.client} website`}
                  width={1440}
                  height={760}
                  sizes="(max-width: 760px) 100vw, 540px"
                  className="prod-img"
                />
                <div className="prod-body">
                  <span className="prod-kind">{project.location}</span>
                  <h3>{project.client}</h3>
                  <p>{project.tagline}</p>
                  <div className="prod-links">
                    <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="prod-open">
                      Visit {project.liveUrl.replace("https://", "")} ↗
                    </a>
                    <Link href={`/work/${project.slug}`}>Read the case study</Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <p className="prod-lead prod-more">
            <Link href="/work">See all our work</Link>
          </p>

          <h2 className="prod-h2">Common questions</h2>
          <div className="prod-faq">
            {productFaqs.map((faq) => (
              <details key={faq.question}>
                <summary>{faq.question}</summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <style>{`
        .prod-inner { max-width: 1120px; margin: 0 auto; }
        .prod-h2 { font-size: clamp(1.4rem, 3vw, 1.95rem); font-weight: 600; margin: 4rem 0 1.3rem; scroll-margin-top: 9rem; }
        .prod-inner > .prod-h2:first-child { margin-top: 0; }
        .prod-lead { color: rgba(255,255,255,0.8); line-height: 1.75; max-width: 68ch; margin: 0 0 1.6rem; }
        .prod-more { margin: 1.3rem 0 0; }
        .prod-more a { color: var(--cyan); }
        .prod-grid { display: grid; gap: 1.3rem; }
        .prod-grid-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .prod-grid-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
        .prod-card { display: flex; flex-direction: column; background: rgba(12,12,18,0.78); border: 1px solid var(--border); border-radius: 14px; overflow: hidden; scroll-margin-top: 9rem; }
        .prod-img { display: block; width: 100%; height: auto; border-bottom: 1px solid var(--border); }
        .prod-body { display: flex; flex-direction: column; flex: 1; padding: 1.5rem; }
        .prod-kind { color: var(--cyan); font-size: 0.82rem; margin-bottom: 0.35rem; }
        .prod-card h3 { margin: 0 0 0.6rem; font-size: 1.3rem; font-weight: 600; }
        .prod-card p { margin: 0 0 1rem; color: rgba(255,255,255,0.8); line-height: 1.65; font-size: 0.95rem; }
        .prod-card ul { list-style: disc; margin: 0 0 1.4rem; padding-left: 1.1rem; display: grid; gap: 0.4rem; color: rgba(255,255,255,0.8); font-size: 0.9rem; line-height: 1.55; }
        .prod-links { margin-top: auto; display: flex; flex-wrap: wrap; align-items: center; gap: 0.7rem 1.3rem; }
        .prod-links a { color: rgba(255,255,255,0.8); font-size: 0.88rem; padding: 0.5rem 0; text-underline-offset: 4px; }
        .prod-links a:hover { color: var(--white); }
        .prod-links .prod-open { background: var(--cyan); color: var(--bg); font-weight: 600; text-decoration: none; padding: 0.65rem 1.1rem; border-radius: 6px; }
        .prod-links .prod-open:hover { color: var(--bg); filter: brightness(1.1); }
        .prod-service { padding: 1.4rem 1.5rem; text-decoration: none; color: inherit; transition: border-color 0.2s; }
        .prod-service:hover { border-color: rgba(6,182,212,0.5); }
        .prod-service h3 { font-size: 1.08rem; }
        .prod-service p { margin: 0; }
        .prod-shops { margin: 0; border-top: 1px solid var(--border); }
        .prod-shops > div { display: grid; grid-template-columns: minmax(0, 280px) minmax(0, 1fr); gap: 0.4rem 2rem; padding: 1.15rem 0; border-bottom: 1px solid var(--border); }
        .prod-shops dt { font-weight: 600; }
        .prod-shops dt a { color: var(--cyan); text-underline-offset: 4px; }
        .prod-shops dd { margin: 0; color: rgba(255,255,255,0.8); line-height: 1.65; }
        .prod-faq details { border-top: 1px solid var(--border); }
        .prod-faq details:last-child { border-bottom: 1px solid var(--border); }
        .prod-faq summary { cursor: pointer; padding: 1.1rem 0; font-weight: 500; list-style: none; display: flex; justify-content: space-between; gap: 1rem; }
        .prod-faq summary::-webkit-details-marker { display: none; }
        .prod-faq summary::after { content: '+'; color: var(--cyan); }
        .prod-faq details[open] summary::after { content: '–'; }
        .prod-faq details p { margin: 0 0 1.2rem; color: rgba(255,255,255,0.8); line-height: 1.7; max-width: 70ch; }
        @media (max-width: 900px) { .prod-grid-3 { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
        @media (max-width: 760px) {
          .prod-grid-2, .prod-grid-3 { grid-template-columns: minmax(0, 1fr); }
          .prod-shops > div { grid-template-columns: minmax(0, 1fr); }
          .prod-body { padding: 1.2rem; }
        }
      `}</style>
    </PageWrapper>
  );
}

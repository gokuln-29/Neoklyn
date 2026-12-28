import PageWrapper from "@/components/layout/PageWrapper";
import PageHeader from "@/components/ui/PageHeader";
import Link from "next/link";
import type { Metadata } from "next";
import { solutions } from "@/data/solutions";
import { breadcrumbSchema } from "@/lib/schema";

import { DEFAULT_OG_IMAGES, DEFAULT_TWITTER_IMAGES } from "@/lib/seo";
const TITLE = "Solutions by Business Type: Websites, Apps & AI | NeoKlyn";
const DESCRIPTION =
  "Websites, mobile apps and AI agents for clinics, traders, manufacturers, travel agencies and brands. Custom websites at a fixed price from ₹50,000, built in 2-5 weeks.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "https://neoklyn.com/solutions" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "https://neoklyn.com/solutions", siteName: "NeoKlyn",
        images: DEFAULT_OG_IMAGES, type: "website" },
  twitter: { card: "summary_large_image",
        images: DEFAULT_TWITTER_IMAGES, title: TITLE, description: DESCRIPTION },
};

export default function SolutionsIndexPage() {
  const breadcrumbs = breadcrumbSchema([
    { name: "Home", url: "https://neoklyn.com" },
    { name: "Solutions", url: "https://neoklyn.com/solutions" },
  ]);

  return (
    <PageWrapper>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }} />
      <section className="section">
        <PageHeader
          label="Solutions"
          titleOutline="BUILT FOR YOUR"
          titleSolid="BUSINESS"
          titleColorClass="title-cyan"
          description="Pick the one closest to your business to see what we build, what it costs, how long it takes and a project like yours."
        />
        <div style={{ maxWidth: 960, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1.1rem" }}>
          {solutions.map((solution) => (
            <Link
              key={solution.slug}
              href={`/solutions/${solution.slug}`}
              className="tcard sol-index-card"
              style={{ display: "flex", flexDirection: "column", gap: "0.6rem", textDecoration: "none", color: "inherit" }}
            >
              <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "0.65rem", letterSpacing: "0.07em", textTransform: "uppercase", color: "var(--muted)" }}>
                {solution.eyebrow}
              </span>
              <strong style={{ fontSize: "1.05rem", fontWeight: 600 }}>{solution.metaTitle.replace(/\s*\|\s*NeoKlyn$/, "")}</strong>
              <span style={{ color: "var(--muted)", fontSize: "0.88rem", lineHeight: 1.6, flex: 1 }}>{solution.metaDescription}</span>
              <span style={{ color: "var(--cyan)", fontSize: "0.8rem", fontFamily: "'JetBrains Mono', monospace" }}>{solution.pricing.from} · {solution.pricing.timeline} →</span>
            </Link>
          ))}
          <Link
            href="/solutions/billing-software-krishnagiri-hosur"
            className="tcard sol-index-card"
            style={{ display: "flex", flexDirection: "column", gap: "0.6rem", textDecoration: "none", color: "inherit" }}
          >
            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "0.65rem", letterSpacing: "0.07em", textTransform: "uppercase", color: "var(--muted)" }}>
              Billing software in Krishnagiri and Hosur
            </span>
            <strong style={{ fontSize: "1.05rem", fontWeight: 600 }}>Billing Software in Krishnagiri & Hosur, in Tamil</strong>
            <span style={{ color: "var(--muted)", fontSize: "0.88rem", lineHeight: 1.6, flex: 1 }}>GST billing, stock and khata for shops, in Tamil, English and Kannada.</span>
            <span style={{ color: "var(--cyan)", fontSize: "0.8rem", fontFamily: "'JetBrains Mono', monospace" }}>Free 14-day trial →</span>
          </Link>
        </div>
        <style>{`.sol-index-card::before { content: none; }`}</style>
      </section>
    </PageWrapper>
  );
}

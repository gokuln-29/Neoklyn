import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PageWrapper from "@/components/layout/PageWrapper";
import { projectsBySlug } from "@/app/work/projects";
import { whatsappUrl } from "@/lib/contact";
import { CLINIC_WHATSAPP_MESSAGE } from "@/data/clinicLanding";
import { DEFAULT_OG_IMAGES, DEFAULT_TWITTER_IMAGES } from "@/lib/seo";

/**
 * Landing page for outreach messages and ads. Kept out of search on purpose:
 * /solutions/website-for-clinics is the page that should rank. Same rules as
 * src/data/solutions.ts: published prices and real results only.
 */
const TITLE = "Clinic Website With WhatsApp Enquiries | NeoKlyn";
const DESCRIPTION = "A clinic website where patients can message you on WhatsApp. Fixed price from ₹50,000, live in 2-5 weeks.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "https://neoklyn.com/clinics" },
  robots: { index: false, follow: true },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "https://neoklyn.com/clinics", siteName: "NeoKlyn", images: DEFAULT_OG_IMAGES, type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: DEFAULT_TWITTER_IMAGES },
};

const INCLUDES = [
  { title: "WhatsApp and tap-to-call", body: "A patient can call or message you from every screen. WhatsApp opens with the first line already typed." },
  { title: "Your treatments, clearly", body: "A page for each service, plus your timings, location and the people patients will meet." },
  { title: "Appointment requests", body: "A short form that asks for a name, a phone number and a preferred time. No medical details." },
  { title: "Made for phones", body: "Designed phone-first and built to load quickly on mobile data." },
];

const STEPS = [
  { title: "Message us", body: "Tell us your clinic name, city and what patients ask you most." },
  { title: "Get a written quote", body: "A fixed price, scope and timeline within 24 hours." },
  { title: "Go live", body: "Delivery in 2-5 weeks, then 30 days of free fixes. You own the site and the accounts." },
];

const FAQS = [
  { q: "What does ₹50,000 cover?", a: "That is where clinic websites start: your pages, WhatsApp and tap-to-call buttons and an appointment request form. Online payments or a patient portal make it a web app, typically ₹1-4 lakh." },
  { q: "Is the WhatsApp inbox included?", a: "No, it is optional and quoted separately. The website's WhatsApp button works with your normal WhatsApp. Meta charges separately for template messages sent through the WhatsApp Business Platform." },
  { q: "I already have a website. Can you check it?", a: "Yes. The free website check lists what to fix first, whether or not you work with us." },
  { q: "Will you put me at the top of Google?", a: "Nobody can honestly promise that. We make the site match your Google Business Profile and add the details search engines read." },
];

function WhatsAppButton({ location }: { location: string }) {
  return (
    <a href={whatsappUrl(CLINIC_WHATSAPP_MESSAGE)} target="_blank" rel="noopener noreferrer" className="clinic-wa" data-track-location={location}>
      Message us on WhatsApp
    </a>
  );
}

export default function ClinicsPage() {
  const proof = projectsBySlug["sharon-physio"];

  return (
    <PageWrapper includeCTA={false}>
      <div className="clinic">
        <header className="clinic-hero">
          <p className="clinic-eyebrow">For physio, dental and skin clinics</p>
          <h1>Clinic website with WhatsApp enquiries</h1>
          <p className="clinic-lead">
            Patients look you up on their phone. Show them what you treat and when you are open, and let them message you in one tap.
          </p>
          <p className="clinic-price">
            <strong>From ₹50,000</strong> · live in 2-5 weeks · fixed written quote
          </p>
          <div className="clinic-actions">
            <WhatsAppButton location="clinics_hero" />
            <Link href="/website-audit" className="clinic-alt">
              Free check of your current website
            </Link>
          </div>
        </header>

        <section aria-labelledby="clinic-includes">
          <h2 id="clinic-includes">What you get</h2>
          <div className="clinic-grid">
            {INCLUDES.map((item) => (
              <div key={item.title} className="clinic-card">
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="clinic-proof">
          <h2 id="clinic-proof">A clinic we have built for</h2>
          <div className="clinic-card clinic-proof">
            <Image src={proof.image} alt={`${proof.client} website`} width={720} height={380} sizes="(max-width: 760px) 100vw, 420px" />
            <div>
              <h3>
                {proof.client}, {proof.location.split(",")[0]}
              </h3>
              <p className="clinic-metric">+30% booking enquiries</p>
              <p>{proof.caseStudy.solution}</p>
              <Link href={`/work/${proof.slug}`} className="clinic-link">
                Read the case study →
              </Link>
            </div>
          </div>
        </section>

        <section aria-labelledby="clinic-inbox">
          <h2 id="clinic-inbox">Optional: one inbox for your front desk</h2>
          <p className="clinic-p">
            When enquiries pile up on one phone, they get missed. Our WhatsApp CRM puts customer replies in an inbox your team can
            answer, with message templates that you submit to Meta for approval.
          </p>
          <Link href="/work/whatsapp-crm" className="clinic-link">
            See the WhatsApp CRM →
          </Link>
        </section>

        <section aria-labelledby="clinic-steps">
          <h2 id="clinic-steps">How it works</h2>
          <ol className="clinic-grid clinic-steps">
            {STEPS.map((step, i) => (
              <li key={step.title} className="clinic-card">
                <span>{i + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="clinic-faq">
          <h2 id="clinic-faq">Common questions</h2>
          {FAQS.map((faq) => (
            <details key={faq.q}>
              <summary>{faq.q}</summary>
              <p>{faq.a}</p>
            </details>
          ))}
        </section>

        <section className="clinic-final" aria-labelledby="clinic-final">
          <h2 id="clinic-final">Send us your clinic name</h2>
          <p className="clinic-p">We will reply with an example and a few questions, then a written quote.</p>
          <div className="clinic-actions">
            <WhatsAppButton location="clinics_footer" />
            <Link href="/contact" className="clinic-alt">
              Use the contact form instead
            </Link>
          </div>
        </section>
      </div>

      <style>{`
        .clinic { max-width: 920px; margin: 0 auto; padding: 0 1.25rem 5rem; position: relative; z-index: 1; width: 100%; }
        .clinic-hero { text-align: center; padding-bottom: 1rem; }
        .clinic-eyebrow { font-family: 'JetBrains Mono', monospace; font-size: 0.72rem; letter-spacing: 0.08em; text-transform: uppercase; color: var(--cyan); margin: 0 0 1rem; }
        .clinic h1 { font-family: var(--font-space-grotesk), sans-serif; font-size: clamp(2.1rem, 6vw, 3.8rem); line-height: 1.08; letter-spacing: -0.02em; margin: 0 auto 1.1rem; max-width: 18ch; text-wrap: balance; }
        .clinic-lead { color: rgba(255,255,255,0.8); font-size: 1.05rem; line-height: 1.7; max-width: 52ch; margin: 0 auto 1.1rem; }
        .clinic-price { color: var(--muted); font-size: 0.95rem; margin: 0 0 1.6rem; }
        .clinic-price strong { color: var(--white); }
        .clinic-actions { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 0.9rem 1.5rem; }
        .clinic-wa { display: inline-flex; align-items: center; justify-content: center; min-height: 52px; padding: 0 1.8rem; border-radius: 10px; background: #25d366; color: #04210f; font-weight: 700; text-decoration: none; }
        .clinic-wa:hover { filter: brightness(1.08); }
        .clinic-alt, .clinic-link { color: var(--cyan); font-size: 0.92rem; text-underline-offset: 4px; }
        .clinic h2 { font-size: clamp(1.35rem, 3vw, 1.8rem); font-weight: 600; margin: 3.6rem 0 1.2rem; }
        .clinic-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1rem; }
        .clinic-card { background: rgba(12,12,18,0.82); border: 1px solid var(--border); border-radius: 14px; padding: 1.3rem 1.4rem; }
        .clinic-card h3 { margin: 0 0 0.5rem; font-size: 1.05rem; font-weight: 600; }
        .clinic-card p { margin: 0 0 0.6rem; color: rgba(255,255,255,0.78); line-height: 1.7; font-size: 0.93rem; }
        .clinic-proof { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); gap: 1.4rem; align-items: center; }
        .clinic-proof img { width: 100%; height: auto; border-radius: 10px; }
        .clinic-card .clinic-metric { color: var(--cyan); font-size: 1.5rem; font-weight: 700; line-height: 1.3; }
        .clinic-p { color: rgba(255,255,255,0.8); line-height: 1.8; max-width: 62ch; }
        .clinic-steps { list-style: none; padding: 0; margin: 0; }
        .clinic-steps span { display: block; font-family: 'JetBrains Mono', monospace; color: var(--cyan); margin-bottom: 0.5rem; }
        .clinic details { border-top: 1px solid var(--border); }
        .clinic details:last-of-type { border-bottom: 1px solid var(--border); }
        .clinic summary { cursor: pointer; padding: 1rem 0; font-weight: 500; }
        .clinic details p { margin: 0 0 1.1rem; color: rgba(255,255,255,0.78); line-height: 1.75; max-width: 68ch; }
        .clinic-final { text-align: center; }
        .clinic-final .clinic-p { margin: 0 auto 1.4rem; }
        @media (max-width: 760px) {
          .clinic-proof { grid-template-columns: 1fr; }
          .clinic-wa { width: 100%; }
        }
      `}</style>
    </PageWrapper>
  );
}

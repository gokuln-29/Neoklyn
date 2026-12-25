import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import PageWrapper from "@/components/layout/PageWrapper";
import PageHeader from "@/components/ui/PageHeader";
import { billingFor } from "@/data/products";
import { PHONE_HREF, whatsappUrl } from "@/lib/contact";
import { breadcrumbSchema, faqSchema, LOCAL_AREA, serviceSchema } from "@/lib/schema";
import { DEFAULT_OG_IMAGES, DEFAULT_TWITTER_IMAGES } from "@/lib/seo";
import { SOLUTION_CSS } from "../styles";

// Features here must exist in the Shop CRM code. Prices are not published yet, so none are stated.
const URL = "https://neoklyn.com/solutions/billing-software-krishnagiri-hosur";
const TITLE = "Billing Software in Krishnagiri & Hosur, in Tamil | NeoKlyn";
const DESCRIPTION =
  "GST billing software for shops in Krishnagiri and Hosur: barcode billing, stock and khata in Tamil, English and Kannada. Free 14-day trial, no card.";
const SIGNUP = "https://pos.neoklyn.com/signup";
const WHATSAPP = whatsappUrl("Hi NeoKlyn, I have a shop in the Krishnagiri / Hosur area and I'd like a demo and the price of your billing software.");

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, siteName: "NeoKlyn", images: DEFAULT_OG_IMAGES, type: "website" },
  twitter: { card: "summary_large_image", images: DEFAULT_TWITTER_IMAGES, title: TITLE, description: DESCRIPTION },
};

const facts = [
  { label: "Trial", value: "14 days, no card" },
  { label: "Languages", value: "Tamil, English, Kannada" },
  { label: "GST", value: "CGST, SGST and IGST bills" },
  { label: "Runs on", value: "Your computer's browser" },
];

const features = [
  "Barcode billing at the counter, with receipts on an 80 mm thermal printer",
  "Khata for shops that sell on credit: who owes you, how much, and what they have paid",
  "Stock that goes down with each bill and up with each supplier purchase",
  "GSTR-1 file and GSTR-3B figures for you or your accountant to check before filing",
  "Export to Tally and Excel",
  "Payment reminders on WhatsApp",
];

const steps = [
  { title: "1. Try it", body: "Sign up, choose your kind of shop and make a few bills with your own products." },
  { title: "2. Bring your products in", body: "Import your price list from Excel or CSV, or add items as you scan them." },
  { title: "3. Connect the counter", body: "Set up your barcode scanner and receipt printer, print a test bill, then start billing." },
];

const faqs = [
  {
    question: "Can I use the billing software in Tamil?",
    answer: "Yes. The screens are available in Tamil, English and Kannada.",
  },
  {
    question: "How much does it cost?",
    answer:
      "The first 14 days are free and you don't need a card. After that it is a monthly plan. Message us on WhatsApp with your kind of shop and the number of counters, and we will send you the price in writing.",
  },
  {
    question: "Do I need internet to make a bill?",
    answer: "Yes. Counter billing runs in the browser, so the billing computer has to be online.",
  },
  {
    question: "What equipment do I need?",
    answer:
      "A computer with Chrome. A barcode scanner and an 80 mm receipt printer make billing faster. If you already have them, tell us the models and we will check them with you.",
  },
  {
    question: "Will it file my GST returns?",
    answer:
      "No. It prepares the GSTR-1 file for the GST offline tool and shows the GSTR-3B figures. You or your accountant check them and file.",
  },
  {
    question: "What happens to my data if I stop paying?",
    answer: "Your shop becomes read-only. You can still see and download everything, but you can't make changes until you pay again.",
  },
];

export default function BillingSoftwareLocalPage() {
  const schemas = [
    serviceSchema("Billing software in Krishnagiri and Hosur", DESCRIPTION, LOCAL_AREA),
    breadcrumbSchema([
      { name: "Home", url: "https://neoklyn.com" },
      { name: "Solutions", url: "https://neoklyn.com/solutions" },
      { name: "Billing software in Krishnagiri and Hosur", url: URL },
    ]),
    faqSchema(faqs),
  ];

  return (
    <PageWrapper includeCTA={false}>
      {schemas.map((schema) => (
        <script key={schema["@type"]} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      ))}

      <section className="section sol">
        <nav className="sol-crumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link> / <Link href="/solutions">Solutions</Link> / <span>Billing software in Krishnagiri and Hosur</span>
        </nav>

        <PageHeader
          label="For shops in Krishnagiri and Hosur"
          titleOutline="BILLING SOFTWARE IN"
          titleSolid="KRISHNAGIRI & HOSUR"
          titleColorClass="title-cyan"
          description="Shop CRM is our own GST billing, stock and khata software. It works in Tamil, and it is made in Krishnagiri by the people who answer when you call."
        />

        <div className="sol-cta-btns sol-top" data-track-location="solution_billing_local_top">
          <a href={SIGNUP} target="_blank" rel="noopener noreferrer" className="btn-main">Start free trial ↗</a>
          <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="btn-ghost">Demo on WhatsApp ↗</a>
          <a href={PHONE_HREF} className="btn-ghost">Call us</a>
        </div>

        <div className="sol-facts reveal" aria-label="At a glance">
          {facts.map((fact) => (
            <div key={fact.label}>
              <span>{fact.label}</span>
              <strong>{fact.value}</strong>
            </div>
          ))}
        </div>

        <div className="sol-inner">
          <Image
            src="/assets/work/shop-crm.webp"
            alt="Shop CRM billing software screen"
            width={1440}
            height={760}
            sizes="(max-width: 960px) 100vw, 960px"
            style={{ width: "100%", height: "auto", borderRadius: 14, border: "1px solid var(--border)" }}
          />

          <h2 className="sol-h2">What it does</h2>
          <ul className="sol-list">
            {features.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          <h2 className="sol-h2">For your kind of shop</h2>
          <div className="sol-grid">
            {billingFor.map((item) => (
              <div key={item.shop} className="sol-card">
                <h3>{item.shop}</h3>
                <p>{item.text}</p>
                {item.href && <Link href={item.href} className="sol-link">{item.shop}: see how it works →</Link>}
              </div>
            ))}
          </div>

          <h2 className="sol-h2">How to start</h2>
          <div className="sol-grid">
            {steps.map((step) => (
              <div key={step.title} className="sol-card">
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </div>
            ))}
          </div>

          <h2 className="sol-h2">Common questions</h2>
          <div className="sol-faq">
            {faqs.map((faq) => (
              <details key={faq.question}>
                <summary>{faq.question}</summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>

          <div className="sol-cta" data-track-location="solution_billing_local">
            <h2>See it with your own products</h2>
            <p>Tell us what you sell and how many billing counters you have. We will show you the software and send the price in writing.</p>
            <div className="sol-cta-btns">
              <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="btn-main">Demo on WhatsApp ↗</a>
              <a href={PHONE_HREF} className="btn-ghost">Call us</a>
              <a href={SIGNUP} target="_blank" rel="noopener noreferrer" className="btn-ghost">Start free trial</a>
            </div>
          </div>

          <h2 className="sol-h2">Related</h2>
          <ul className="sol-related">
            <li><Link href="/products">All NeoKlyn products</Link></li>
            <li><Link href="/work/shop-crm">How we built Shop CRM</Link></li>
            <li><Link href="/solutions/website-development-krishnagiri-hosur">Website design in Krishnagiri and Hosur</Link></li>
          </ul>
        </div>
      </section>

      <style>{SOLUTION_CSS}</style>
    </PageWrapper>
  );
}

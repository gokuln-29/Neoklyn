import Link from "next/link";
import { offers } from "@/data/offers";

export default function OffersSection() {
  return (
    <section className="section section-alt" id="packages">
      <div className="reveal" style={{ textAlign: "center", marginBottom: "3rem" }}>
        <div className="s-label" style={{ justifyContent: "center" }}>Packages</div>
        <h2 className="s-title">CLEAR PRICES TO START</h2>
        <p className="s-sub" style={{ margin: "0 auto" }}>Need an app, an online store or something else? Ask for a written quote.</p>
      </div>

      <div className="offers reveal" data-track-location="home_packages">
        {offers.map((offer) => (
          <article key={offer.name} className="offer">
            <h3>{offer.name}</h3>
            <p className="offer-price">{offer.price}</p>
            <p>{offer.summary}</p>
            <ul>
              {offer.includes.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <Link href={offer.href} className="btn-ghost" aria-label={`Get a quote for ${offer.name}`}>
              Get a quote →
            </Link>
          </article>
        ))}
      </div>
      <p className="offers-note">Domain, hosting, advertising, Meta&apos;s message charges and taxes are extra.</p>

      <style>{`
        .offers { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1px; max-width: 1240px; margin: 0 auto; background: var(--border); border: 1px solid var(--border); border-radius: 16px; overflow: hidden; }
        .offer { display: flex; flex-direction: column; padding: 2.25rem 1.75rem; background: var(--ink); color: var(--muted); font-size: 0.93rem; line-height: 1.55; }
        .offer h3 { margin: 0; font-family: var(--font-space-grotesk), sans-serif; font-size: 1.2rem; font-weight: 700; color: var(--white); }
        .offer-price { margin: 0.5rem 0 1rem; font-size: 1.35rem; font-weight: 600; color: var(--cyan); }
        .offer ul { margin: 1.1rem 0 1.75rem; padding-left: 1.1rem; list-style: disc; }
        .offer li { margin-bottom: 0.45rem; }
        .offer .btn-ghost { margin-top: auto; align-self: flex-start; padding: 0.75rem 1.4rem; font-size: 0.85rem; }
        .offers-note { margin-top: 1.25rem; text-align: center; color: var(--muted); font-size: 0.85rem; }
        @media (max-width: 1100px) { .offers { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
        @media (max-width: 640px) { .offers { grid-template-columns: 1fr; } .offer { padding: 1.75rem 1.4rem; } }
      `}</style>
    </section>
  );
}

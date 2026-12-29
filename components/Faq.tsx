import type { ReactNode } from "react";
import { FAQ, RELATED, SITE } from "@/lib/seo";

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "NYC Now", item: "https://nycnow.app/" },
        { "@type": "ListItem", position: 2, name: "ParkWatch", item: SITE.url },
      ],
    },
    {
      "@type": "WebApplication",
      "@id": `${SITE.url}#app`,
      name: SITE.name,
      url: SITE.url,
      description: SITE.tagline,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      isPartOf: { "@type": "WebSite", name: "NYC Now", url: "https://nycnow.app/" },
      publisher: { "@type": "Organization", name: "Drevic", url: "https://drevic.com" },
    },
    {
      "@type": "FAQPage",
      "@id": `${SITE.url}#faq`,
      mainEntity: FAQ.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ],
};

const CODE = "https://www.nyc.gov/assets/mome/pdf/Code-of-Conduct-accessible-FINAL-2024-01-01.pdf";
const DOT = "https://www.nyc.gov/html/dot/downloads/pdf/full-rdway-closure-procedure.pdf";
const DDC = "https://www.nyc.gov/site/ddc/projects/inconveniences.page";

const SIGNS = [
  {
    sign: "Film shoot \u201cNo Parking\u201d, on the Film Office form",
    notice: "At least 48 hours before the permit time. Crews may not hold parking more than 24 hours early.",
    ask: "311, then the Film Office, 212-489-6710",
    url: CODE,
    source: "Film Office rules",
  },
  {
    sign: "\u201cVehicular Towing Unit No Parking\u201d",
    notice: "Used when a film permit allows towing. Only the NYPD towing unit may tow. Notice letters go up at least 48 hours ahead when parking is held.",
    ask: "311, then the Film Office, 212-489-6710",
    url: CODE,
    source: "Film Office rules",
  },
  {
    sign: "DOT full road closure work",
    notice: "Temporary parking signs at least 48 hours before the work, with the dates.",
    ask: "311",
    url: DOT,
    source: "DOT closure procedure",
  },
  {
    sign: "City construction project (Department of Design and Construction)",
    notice: "Notices at least 24 hours before. Parking limits generally start at 7 a.m.",
    ask: "311",
    url: DDC,
    source: "DDC notice",
  },
];

const link = "font-semibold text-[var(--c-accent)] hover:underline";

/** Server-rendered questions, related tools and structured data, shown above the footer. */
export default function Faq(): ReactNode {
  return (
    <>
      <section aria-labelledby="signs-heading" className="mt-14">
        <h2 id="signs-heading" className="dk-display text-2xl font-semibold sm:text-3xl">
          Whose sign is it?
        </h2>
        <div className="nn-sheet mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--c-border)]">
                <th scope="col" className="py-2 pr-3">Sign or notice</th>
                <th scope="col" className="py-2 pr-3">How much notice</th>
                <th scope="col" className="py-2">Who to ask</th>
              </tr>
            </thead>
            <tbody>
              {SIGNS.map((r) => (
                <tr key={r.sign} className="border-b border-[var(--c-border)] align-top">
                  <th scope="row" className="py-3 pr-3 font-semibold">{r.sign}</th>
                  <td className="py-3 pr-3 text-[var(--c-muted)]">
                    {r.notice}{" "}
                    <a href={r.url} target="_blank" rel="noreferrer" className={link}>{r.source}</a>
                  </td>
                  <td className="py-3 text-[var(--c-muted)]">{r.ask}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-3 space-y-2 text-sm leading-relaxed text-[var(--c-muted)]">
          <p>
            Rules checked December 29, 2026, for these four cases only. ParkWatch does not show the signs. It also
            cannot show current film shoots: as of that date, the city&apos;s public{" "}
            <a href="https://data.cityofnewyork.us/d/tg4x-b46p" target="_blank" rel="noreferrer" className={link}>film permit list</a>{" "}
            had no new permit since September 28, 2026.
          </p>
          <p>
            Read the cross streets on a result. On December 29, 2026, a search for 725 Bergen St, Brooklyn listed a{" "}
            <a href="https://data.cityofnewyork.us/d/i6b5-j7bu" target="_blank" rel="noreferrer" className={link}>DOT full closure</a>{" "}
            on Bergen Street from East New York Avenue to Mother Gaston Boulevard, December 5, 2026 to March 5, 2027.
            That is about 3 miles from the address.
          </p>
          <p>
            Car gone? <a href="https://nycnow.app/towed" className={link}>Look up a towed car</a>. Got a summons?{" "}
            <a href="https://nycnow.app/ticketfight" className={link}>Check the ticket for mistakes</a>. For street cleaning,
            see <a href="https://nycnow.app/today" className={link}>whether alternate side is on today</a>.
          </p>
        </div>
      </section>
      <section aria-labelledby="faq-heading" className="mt-14">
        <h2 id="faq-heading" className="dk-display text-2xl font-semibold sm:text-3xl">
          Questions
        </h2>
        <div className="nn-sheet mt-4 divide-y divide-[var(--c-border)]">
          {FAQ.map((f) => (
            <details key={f.q} className="group px-4 py-3 sm:px-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-semibold [&::-webkit-details-marker]:hidden">
                <h3 className="text-base">{f.q}</h3>
                <span aria-hidden="true" className="text-[var(--c-muted)] transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-[var(--c-muted)]">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
      <section aria-labelledby="related-heading" className="mt-10">
        <h2 id="related-heading" className="dk-display text-2xl font-semibold sm:text-3xl">
          Related tools
        </h2>
        <ul className="mt-3 space-y-2 text-sm text-[var(--c-muted)]">
          {RELATED.map((r) => (
            <li key={r.slug}>
              <a href={`https://nycnow.app/${r.slug}`} className="inline-block py-1 font-semibold text-[var(--c-accent)] hover:underline">
                {r.name}
              </a>
              : {r.what}
            </li>
          ))}
        </ul>
      </section>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </>
  );
}

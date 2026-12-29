import Link from "next/link";
import { headers } from "next/headers";
import { AdSlot } from "@/components/AdSlot";
import { EventRowSection } from "@/components/EventGrid";
import {
  cityPath,
  fetchEventFacets,
  fetchVenues,
  typePath,
} from "@/lib/events";
import { WhyGodesi } from "@/components/WhyGodesi";
import { FeedSection, sectionAnchor } from "@/components/FeedSection";
import { SiteSearch } from "@/components/SiteSearch";
import { GapodiHome } from "@/components/gapodi/GapodiHome";
import { RealEstateHome } from "@/components/realestate/RealEstateHome";
import { GuideHome } from "@/components/guide/GuideHome";
import { Eve0Home } from "@/components/Eve0Home";
import { WHOS_WHO_PLAYLIST, WHOS_WHO_YOUTUBE } from "@/lib/elite";
import { DJ_SIGNUP, godesiUrl, siteForHost } from "@/lib/sites";
import { youtubePlaylistEmbedUrl } from "@/lib/video";

export const revalidate = 600;

const CTA: Record<string, { href: string; label: string; note: string }> = {
  desinewspaper: {
    href: "/news/report",
    label: "📣 Report news from your city",
    note: "Free · takes two minutes · your name on the byline",
  },
  diwali: {
    href: "/events/new",
    label: "🎟️ List your festival event",
    note: "Free listing · photos, tickets and WhatsApp enquiries",
  },
  iba: {
    href: "/signup",
    label: "🏪 List your business free",
    note: "Free page with photos, reviews, WhatsApp and a QR card",
  },
  itplacement: {
    href: "/leads/new",
    label: "📣 Post an IT requirement free",
    note: "Employers and consultancies post roles; candidates respond free",
  },
  eventringer: {
    href: "/events/new",
    label: "🎟️ List your event free",
    note: "Free listing and ticketing · your event gets its own page here",
  },
  desiwhoswho: {
    href: "/desi-elite/apply",
    label: "🏆 Nominate someone, or apply yourself",
    note: "Free · our desk verifies every entry before it is published",
  },
  djswiki: {
    href: DJ_SIGNUP,
    label: "🎧 Get your free DJs.wiki listing",
    note: "Free for the first year · list once on Godesi and your profile appears here",
  },
  itplacementservices: {
    href: "/signup",
    label: "🏢 List your consultancy free",
    note: "Free claimable page with hotlist, contacts, WhatsApp and photos",
  },
};

export default async function HomePage({
  searchParams,
}: {
  searchParams: { before?: string };
}) {
  const site = siteForHost(headers().get("host"));
  if (site.kind === "chatter") return <GapodiHome before={searchParams.before} />;
  if (site.kind === "realestate") return <RealEstateHome />;
  if (site.kind === "guide") return <GuideHome />;
  if (site.compact) return <Eve0Home site={site} />;
  // Event sites publish their own pages, so their rows link inwards and the
  // page ends with city and type hubs that give those pages internal links.
  const facets = site.eventPages
    ? await fetchEventFacets()
    : { cities: [], types: [] };
  const venues = site.eventPages ? await fetchVenues() : [];
  const upcoming = facets.cities.reduce((sum, city) => sum + city.count, 0);
  const cta = CTA[site.key] ?? {
    href: "/signup",
    label: "Post on Godesi",
    note: "Free · listings, events and requirements",
  };

  return (
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-6">
      <section className={`rounded-3xl bg-gradient-to-r ${site.gradient} px-5 py-10 text-white sm:px-8`}>
        <h1 className="text-3xl font-black sm:text-4xl">{site.tagline}</h1>
        <p className="mt-2 max-w-2xl text-white/90">{site.description}</p>
        {site.eventPages && upcoming ? (
          <dl className="mt-5 flex flex-wrap gap-2 text-sm font-bold">
            <div className="rounded-xl bg-white/15 px-3 py-2">
              <dt className="text-xs font-semibold text-white/80">
                Upcoming events
              </dt>
              <dd className="text-lg font-black">{upcoming}</dd>
            </div>
            <div className="rounded-xl bg-white/15 px-3 py-2">
              <dt className="text-xs font-semibold text-white/80">Cities</dt>
              <dd className="text-lg font-black">{facets.cities.length}</dd>
            </div>
            <div className="rounded-xl bg-white/15 px-3 py-2">
              <dt className="text-xs font-semibold text-white/80">Venues</dt>
              <dd className="text-lg font-black">{venues.length}</dd>
            </div>
          </dl>
        ) : null}
        <div className="mt-5 flex flex-wrap gap-2">
          <a
            href={godesiUrl(cta.href)}
            target="_blank"
            rel="noopener"
            className="rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-slate-900 hover:bg-slate-100"
          >
            {cta.label}
          </a>
          <a
            href={godesiUrl()}
            target="_blank"
            rel="noopener"
            className="rounded-xl border border-white/50 px-4 py-2.5 text-sm font-bold hover:bg-white/15"
          >
            Explore Godesi.com
          </a>
        </div>
        {site.eventPages ? (
          <Link
            href="/list-your-event"
            className="mt-3 inline-block text-sm font-bold text-white underline"
          >
            Organising something? See the fees and how listing works →
          </Link>
        ) : null}
        <p className="mt-2 text-xs text-white/80">{cta.note}</p>
        {site.search ? (
          <SiteSearch
            placeholder={site.search.placeholder}
            suggestions={site.search.suggestions}
          />
        ) : null}
      </section>

      {site.kind === "elite" ? (
        <nav
          aria-label="Browse by category"
          className="flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible"
        >
          {site.sections.map((section) => (
            <a
              key={section.heading}
              href={`#${sectionAnchor(section.heading)}`}
              className="shrink-0 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 shadow-sm transition hover:border-amber-400 hover:bg-amber-50 hover:text-amber-900"
            >
              {section.heading}
            </a>
          ))}
          <a
            href="#watch-desi-whos-who"
            className="shrink-0 rounded-full bg-slate-900 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-slate-800"
          >
            ▶ Watch on YouTube
          </a>
        </nav>
      ) : null}

      {site.key === "djswiki" ? (
        <section className="rounded-3xl border-2 border-fuchsia-300 bg-white p-6">
          <p className="text-xs font-black uppercase tracking-wide text-fuchsia-700">
            Free for 1 year
          </p>
          <h2 className="mt-1 text-2xl font-black">
            Every DJ listed on Godesi.com is published here — free
          </h2>
          <p className="mt-2 max-w-3xl text-sm text-slate-600">
            Add your card in the DJs &amp; sound section of Godesi.com — your
            services, music languages, equipment and rig, packages, event types,
            performance area, years of experience, videos and photos — and the
            same profile appears on DJs.wiki. One form, two directories, no fee
            for the first year, and enquiries come straight to you.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <a
              href={godesiUrl(DJ_SIGNUP)}
              target="_blank"
              rel="noopener"
              className="rounded-xl bg-fuchsia-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-fuchsia-800"
            >
              List your DJ service free
            </a>
            <a
              href={godesiUrl("/categories/events-wedding-dj-and-sound")}
              target="_blank"
              rel="noopener"
              className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              See the DJ section on Godesi
            </a>
          </div>
        </section>
      ) : null}

      {(site.rows ?? []).map((row, index) => (
        <div key={row.heading} className="space-y-8">
          <EventRowSection site={site} row={row} />
          {index === 0 ? <AdSlot accent={site.accent} /> : null}
        </div>
      ))}

      {facets.cities.length ? (
        <section className="space-y-3">
          <h2 className="text-xl font-black">Events by city</h2>
          <ul className="flex flex-wrap gap-2">
            {facets.cities.slice(0, 40).map((city) => (
              <li key={`${city.city}-${city.state}`}>
                <Link
                  href={cityPath(city.city)}
                  className="rounded-full border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {[city.city, city.state].filter(Boolean).join(", ")} (
                  {city.count})
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {facets.types.length ? (
        <section className="space-y-3">
          <h2 className="text-xl font-black">Events by type</h2>
          <ul className="flex flex-wrap gap-2">
            {facets.types.map((type) => (
              <li key={type.type}>
                <Link
                  href={typePath(type.type)}
                  className="rounded-full border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {type.type} ({type.count})
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {venues.length ? (
        <section className="space-y-3">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-xl font-black">Venues to know</h2>
              <p className="text-sm text-slate-600">
                The halls, temples and theatres with the most coming up.
              </p>
            </div>
            <Link href="/venues" className={`text-sm font-black ${site.accent}`}>
              All {venues.length} venues →
            </Link>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {venues.slice(0, 8).map((venue) => (
              <li key={venue.slug}>
                <Link
                  href={`/venues/${venue.slug}`}
                  className="flex h-full flex-col gap-1 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <span className="text-xl" aria-hidden>
                    🏛️
                  </span>
                  <span className="text-sm font-black text-slate-900">
                    {venue.venue}
                  </span>
                  <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    {[venue.city, venue.state].filter(Boolean).join(", ")}
                  </span>
                  <span className="mt-auto pt-1 text-xs font-black text-slate-700">
                    {venue.events.length} upcoming
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {site.eventPages ? (
        <WhyGodesi accent={site.accent} siteName={site.name} />
      ) : null}

      {site.sections.map((section, index) => (
        <div key={section.heading} className="space-y-8">
          <FeedSection site={site} section={section} />
          {index === 0 ? <AdSlot accent={site.accent} /> : null}
        </div>
      ))}

      {site.kind === "elite" ? (() => {
        const playlistEmbed = youtubePlaylistEmbedUrl(WHOS_WHO_PLAYLIST);
        return (
          <section
            id="watch-desi-whos-who"
            className="scroll-mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <p className="text-xs font-black uppercase tracking-wider text-amber-700">
                  YouTube · @desiwhoswho
                </p>
                <h2 className="mt-0.5 text-2xl font-black text-slate-900">
                  Watch on Desi Who&apos;s Who
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Interviews, stories and spotlights with South Asian founders,
                  professionals and community leaders.
                </p>
              </div>
              <a
                href={WHOS_WHO_YOUTUBE}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
              >
                Open YouTube channel →
              </a>
            </div>
            {playlistEmbed ? (
              <div className="mt-4 aspect-video overflow-hidden rounded-2xl border border-slate-200 bg-slate-950">
                <iframe
                  src={playlistEmbed}
                  title="Watch on Desi Who's Who"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full"
                />
              </div>
            ) : (
              <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-5">
                <p className="text-sm font-semibold text-amber-950">
                  Watch interviews and highlights on the official Desi Who&apos;s
                  Who YouTube channel.
                </p>
                <a
                  href={WHOS_WHO_YOUTUBE}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-block rounded-xl bg-amber-600 px-4 py-2 text-sm font-bold text-white hover:bg-amber-700"
                >
                  ▶ Visit youtube.com/@desiwhoswho
                </a>
              </div>
            )}
          </section>
        );
      })() : null}

      <section className="rounded-3xl border border-slate-200 bg-white p-6">
        <h2 className="text-xl font-black">Powered by Godesi</h2>
        <p className="mt-2 max-w-3xl text-sm text-slate-600">
          Everything on {site.name} lives on Godesi — a free desi directory and
          community marketplace with business listings, buyer requirements,
          events with tickets, community news, live desi radio and TV.
        </p>
        <a
          href={godesiUrl()}
          target="_blank"
          rel="noopener"
          className={`mt-3 inline-block text-sm font-bold ${site.accent}`}
        >
          Visit Godesi.com →
        </a>
      </section>
    </main>
  );
}

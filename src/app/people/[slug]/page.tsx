import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { FeedCard, picture } from "@/components/FeedCard";
import { ElitePhoto } from "@/components/ElitePhoto";
import { fetchEliteProfile } from "@/lib/elite";
import { externalUrl } from "@/lib/externalUrl";
import { fetchFeed, isElite } from "@/lib/feed";
import { jsonLd } from "@/lib/jsonLd";
import { eliteSiteForHost } from "@/lib/sites";
import { playlistEmbedUrl, videoEmbedUrl } from "@/lib/video";

export const revalidate = 600;

function place(...parts: (string | null)[]) {
  return parts.filter(Boolean).join(", ");
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  eliteSiteForHost(headers().get("host"));
  const person = await fetchEliteProfile(params.slug);
  if (!person) return {};
  const role = [person.businessName, person.category].filter(Boolean).join(" · ");
  return {
    title: `${person.fullName} — ${role}`,
    description: person.shortBio.slice(0, 160),
    alternates: { canonical: `/people/${person.slug}` },
    openGraph: person.photoUrl ? { images: [person.photoUrl] } : undefined,
  };
}

export default async function PersonPage({
  params,
}: {
  params: { slug: string };
}) {
  const site = eliteSiteForHost(headers().get("host"));
  const person = await fetchEliteProfile(params.slug);
  if (!person) notFound();

  const where = place(person.city, person.state, person.country);
  const photo = picture(person.photoUrl);
  const website = externalUrl(person.websiteUrl);
  const video = externalUrl(person.videoUrl);
  const videoEmbed = videoEmbedUrl(person.videoUrl);
  const playlist = externalUrl(person.playlistUrl);
  const playlistEmbed = playlistEmbedUrl(person.playlistUrl);
  const socials = person.socialLinks
    .map((link) => externalUrl(link))
    .filter((link): link is string => Boolean(link));
  const source = externalUrl(person.sourceUrl);
  const related = (
    await fetchFeed({ kind: "elite", category: person.category, limit: "7" })
  )
    .filter(isElite)
    .filter((item) => item.slug !== person.slug)
    .slice(0, 6);

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 py-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@context": "https://schema.org",
            "@type": "Person",
            name: person.fullName,
            url: `https://${site.domain}/people/${person.slug}`,
            description: person.shortBio,
            ...(person.photoUrl ? { image: person.photoUrl } : {}),
            ...(person.businessName
              ? { worksFor: { "@type": "Organization", name: person.businessName } }
              : {}),
            ...(person.awards.length ? { award: person.awards } : {}),
            address: {
              "@type": "PostalAddress",
              addressLocality: person.city,
              ...(person.state ? { addressRegion: person.state } : {}),
              ...(person.country ? { addressCountry: person.country } : {}),
            },
            sameAs: [person.url, website, ...socials].filter(Boolean),
          }),
        }}
      />

      <nav className="text-sm text-slate-500">
        <a href="/" className="hover:underline">
          {site.name}
        </a>{" "}
        › {person.category}
      </nav>

      <section className="flex flex-col gap-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row">
        <figure className="shrink-0 sm:w-56">
          <div className="aspect-[4/5] w-full overflow-hidden rounded-2xl bg-slate-100">
            <ElitePhoto
              src={photo}
              name={person.fullName}
              className="h-full w-full object-cover object-top"
            />
          </div>
          {person.photoCredit ? (
            <figcaption className="mt-1 text-[10px] leading-tight text-slate-400">
              {person.photoCredit}
            </figcaption>
          ) : null}
        </figure>
        <div className="min-w-0 flex-1 space-y-3">
          <div>
            <h1 className="text-3xl font-black">{person.fullName}</h1>
            <p className={`font-semibold ${site.accent}`}>
              {[person.businessName, person.category].filter(Boolean).join(" · ")}
            </p>
            <p className="text-sm text-slate-500">
              {[where, person.yearsExperience ? `${person.yearsExperience}+ years` : null]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
          {person.awardTitle ? (
            <p className="inline-block rounded-full bg-amber-100 px-3 py-1 text-sm font-bold text-amber-900">
              🏆 {person.awardTitle}
              {person.awardYear ? ` (${person.awardYear})` : ""}
            </p>
          ) : null}
          {person.availableForEvents ? (
            <p className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">
              🎤 Available for speaking &amp; performances
            </p>
          ) : null}
          {person.talents?.length ? (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Talent:
              </span>
              {person.talents.map((talent) => (
                <span
                  key={talent}
                  className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-800"
                >
                  {talent}
                </span>
              ))}
            </div>
          ) : null}
          {person.availableForEvents && person.talentNote ? (
            <p className="rounded-xl bg-emerald-50/70 px-3 py-2 text-xs leading-relaxed text-emerald-950">
              {person.talentNote}
            </p>
          ) : null}
          <p className="whitespace-pre-line text-slate-700">{person.shortBio}</p>
          <div className="flex flex-wrap gap-2 text-sm font-semibold">
            {website ? (
              <a
                href={website}
                target="_blank"
                rel="noopener nofollow"
                className="rounded-full bg-slate-100 px-3 py-1 hover:bg-slate-200"
              >
                🌐 Website
              </a>
            ) : null}
            {!videoEmbed && video ? (
              <a
                href={video}
                target="_blank"
                rel="noopener nofollow"
                className="rounded-full bg-slate-100 px-3 py-1 hover:bg-slate-200"
              >
                ▶️ Video
              </a>
            ) : null}
            {socials.map((link) => (
              <a
                key={link}
                href={link}
                target="_blank"
                rel="noopener nofollow"
                className="rounded-full bg-slate-100 px-3 py-1 hover:bg-slate-200"
              >
                {new URL(link).hostname.replace(/^www\./, "")}
              </a>
            ))}
          </div>
        </div>
      </section>

      {videoEmbed ? (
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-black text-slate-900">
              🎥 Interview &amp; Video
            </h2>
            {video ? (
              <a
                href={video}
                target="_blank"
                rel="noopener nofollow"
                className={`text-xs font-bold ${site.accent} hover:underline`}
              >
                Open video ↗
              </a>
            ) : null}
          </div>
          <div className="aspect-video overflow-hidden rounded-2xl border border-slate-200 bg-slate-950">
            <iframe
              src={videoEmbed}
              title={`${person.fullName} video`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full"
            />
          </div>
        </section>
      ) : null}

      {playlistEmbed ? (
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-black text-slate-900">
              🎬 Videos &amp; Interviews
            </h2>
            {playlist ? (
              <a
                href={playlist}
                target="_blank"
                rel="noopener nofollow"
                className={`text-xs font-bold ${site.accent} hover:underline`}
              >
                Open playlist ↗
              </a>
            ) : null}
          </div>
          <div className="aspect-video overflow-hidden rounded-2xl border border-slate-200 bg-slate-950">
            <iframe
              src={playlistEmbed}
              title={`${person.fullName} videos and interviews`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full"
            />
          </div>
        </section>
      ) : null}

      {person.achievements || person.awards.length ? (
        <section className="grid gap-4 sm:grid-cols-2">
          {person.achievements ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <h2 className="font-bold">Achievements</h2>
              <p className="mt-1 whitespace-pre-line text-sm text-slate-700">
                {person.achievements}
              </p>
            </div>
          ) : null}
          {person.awards.length ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <h2 className="font-bold">Awards</h2>
              <ul className="mt-1 list-disc pl-5 text-sm text-slate-700">
                {person.awards.map((award) => (
                  <li key={award}>{award}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      ) : null}

      <section className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">
        {person.claimed ? (
          <p>This profile is managed by {person.fullName} on GoDesi Elite.</p>
        ) : (
          <p>
            Written by the GoDesi desk from public record
            {source ? (
              <>
                {" "}
                (
                <a href={source} target="_blank" rel="noopener nofollow" className="underline">
                  {person.sourceName ?? "source"}
                </a>
                )
              </>
            ) : null}
            . Is this you?{" "}
            <a
              href={person.claimUrl}
              target="_blank"
              rel="noopener"
              className="font-bold underline"
            >
              Claim it free
            </a>{" "}
            to correct and complete it.
          </p>
        )}
      </section>

      {related.length ? (
        <section className="space-y-3">
          <h2 className="text-xl font-black">More in {person.category}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <FeedCard key={item.slug} item={item} accent={site.accent} />
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}

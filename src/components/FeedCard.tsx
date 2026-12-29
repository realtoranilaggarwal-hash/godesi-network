import {
  FeedItem,
  isBusiness,
  isElite,
  isEvent,
  isLead,
  isNews,
} from "@/lib/feed";
import { ShareRow } from "@/components/ShareRow";
import { ElitePhoto } from "@/components/ElitePhoto";
import { godesiUrl } from "@/lib/sites";

/** Publishers that refuse hot-linking still render through Godesi's proxy. */
export function picture(url: string | null) {
  if (!url) return null;
  if (url.startsWith("/") && !url.startsWith("//")) return godesiUrl(url);
  return url.includes(".public.blob.vercel-storage.com")
    ? url
    : godesiUrl(`/api/img?u=${encodeURIComponent(url)}`);
}

function dateLabel(value: string) {
  return new Date(value).toLocaleDateString("en-US", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function place(city?: string | null, state?: string | null) {
  return [city, state].filter(Boolean).join(", ");
}

function eliteBadge(badge: string) {
  if (badge === "FEATURED") {
    return {
      label: "⭐ Elite",
      className: "bg-gradient-to-r from-amber-500 to-rose-500 text-white",
    };
  }
  if (badge === "PREMIUM") {
    return {
      label: "💎 Premium",
      className: "bg-gradient-to-r from-indigo-500 to-sky-500 text-white",
    };
  }
  return null;
}

/** One teaser card. Elite profiles use AAE-style portrait cards; others keep the standard teaser. */
export function FeedCard({ item, accent }: { item: FeedItem; accent: string }) {
  if (isElite(item)) {
    const unclaimed = !item.claimed;
    const image = picture(item.imageUrl);
    const href = `/people/${item.slug}`;
    const badge = eliteBadge(item.badge);
    const location = place(item.city, item.state);

    return (
      <article className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
        <a
          href={href}
          className="relative block aspect-[4/5] w-full overflow-hidden bg-slate-100"
        >
          <ElitePhoto
            src={image}
            name={item.name}
            className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-[1.03]"
          />
          {badge ? (
            <span
              className={`pointer-events-none absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wide shadow ${badge.className}`}
            >
              {badge.label}
            </span>
          ) : null}
        </a>
        <div className="flex min-w-0 flex-1 flex-col gap-1 p-4">
          <a href={href} className="min-w-0">
            <h3 className="line-clamp-2 text-base font-black leading-snug text-slate-900 group-hover:underline">
              {item.name}
            </h3>
            {item.org ? (
              <p className="mt-0.5 truncate text-sm font-semibold text-slate-700">
                {item.org}
              </p>
            ) : null}
          </a>
          <p className="text-xs font-medium text-slate-500">
            {[item.category, location].filter(Boolean).join(" · ")}
          </p>
          {item.availableForEvents ? (
            <p className="mt-1 inline-flex self-start items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-900">
              🎤 Available for speaking &amp; performances
            </p>
          ) : null}
          {item.talents?.length ? (
            <ul className="mt-1 flex flex-wrap gap-1">
              {item.talents.slice(0, 4).map((talent) => (
                <li
                  key={talent}
                  className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-800"
                >
                  {talent}
                </li>
              ))}
              {item.talents.length > 4 ? (
                <li className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                  +{item.talents.length - 4}
                </li>
              ) : null}
            </ul>
          ) : null}
          {item.teaser ? (
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
              {item.teaser}
            </p>
          ) : null}
          {item.imageCredit ? (
            <p className="pt-1 text-[10px] leading-tight text-slate-400">
              {item.imageCredit}
            </p>
          ) : null}
          {unclaimed ? (
            <p className="mt-2 rounded-lg bg-amber-50 px-2 py-1 text-[11px] font-semibold text-amber-900">
              Unclaimed profile — written from public record
            </p>
          ) : null}
          <a
            {...(unclaimed
              ? { href: item.claimUrl, target: "_blank", rel: "noopener" }
              : { href })}
            className={`mt-auto pt-2 text-xs font-bold ${accent}`}
          >
            {unclaimed ? "View and claim on Godesi →" : "Full profile →"}
          </a>
          <ShareRow url={item.url} title={item.name} image={image} />
        </div>
      </article>
    );
  }

  const title =
    isNews(item) || isEvent(item) || isLead(item) ? item.title : item.name;
  const image = isLead(item)
    ? null
    : picture(isNews(item) || isEvent(item) ? item.imageUrl : item.logoUrl);

  const services = isBusiness(item) ? (item.services ?? []) : [];
  const href = item.url;
  const external = { target: "_blank", rel: "noopener" };

  const meta = isNews(item)
    ? [dateLabel(item.publishedAt), place(item.city, item.state), item.source]
    : isEvent(item)
      ? [dateLabel(item.startsAt), item.venue, place(item.city, item.state)]
      : isLead(item)
        ? [dateLabel(item.postedAt), item.city, item.category]
        : [place(item.city, item.state), item.subcategory ?? item.categorySlug];

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <a href={href} {...external}>
        {image ? (
          <span className="block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image}
              alt={title}
              loading="lazy"
              data-pin-media={image}
              data-pin-description={title}
              className="h-40 w-full object-cover"
            />
          </span>
        ) : null}
      </a>
      <div className="flex flex-1 flex-col p-4">
        <a href={href} {...external} className="min-w-0">
          <h3 className="font-bold leading-snug text-slate-900 group-hover:underline">
            {title}
          </h3>
          <p className="mt-1 line-clamp-3 text-sm text-slate-600">
            {item.teaser}
          </p>
        </a>
        {services.length ? (
          <ul className="mt-2 flex flex-wrap gap-1">
            {services.slice(0, 5).map((service) => (
              <li
                key={service}
                className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700"
              >
                {service}
              </li>
            ))}
          </ul>
        ) : null}
        <p className="mt-auto pt-3 text-xs font-semibold text-slate-500">
          {meta.filter(Boolean).join(" · ")}
        </p>
        <a href={href} {...external} className={`mt-2 text-xs font-bold ${accent}`}>
          {isLead(item) ? "Respond on Godesi →" : "Read on Godesi →"}
        </a>
        <ShareRow url={item.url} title={title} image={image} />
      </div>
    </article>
  );
}

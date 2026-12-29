"use client";

import { useEffect, useRef, useState } from "react";

function initialsFor(name: string) {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length) return "DW";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function ElitePhoto({
  src,
  name,
  className = "h-full w-full object-cover object-top",
}: {
  src: string | null;
  name: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(!src);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (!src) {
      setFailed(true);
      return;
    }
    setFailed(false);
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) {
      setFailed(true);
    }
  }, [src]);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={name}
        className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-amber-100 via-orange-50 to-rose-100 text-amber-900"
      >
        <span className="flex h-20 w-20 items-center justify-center rounded-full bg-white/90 text-2xl font-black tracking-tight text-amber-800 shadow-sm ring-1 ring-amber-200">
          {initialsFor(name)}
        </span>
        <span className="mt-2.5 text-[10px] font-bold uppercase tracking-widest text-amber-800/70">
          Desi Who&apos;s Who
        </span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={imgRef}
      src={src}
      alt={name}
      loading="lazy"
      data-pin-media={src}
      data-pin-description={name}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

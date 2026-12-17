// Renders nothing (not an <img src=""/>) when a product has no photo yet —
// e.g. RLS/empty storage, or an admin-created product awaiting photo upload.
// The parent already paints a neutral background behind this, so an empty
// slot reads as "no photo" rather than a broken image icon.
export function ProductImage({ src, alt, className, imgId, priority }: { src?: string; alt: string; className: string; imgId?: string; priority?: boolean }) {
  if (!src) return <div id={imgId} className={className} />;
  return priority ? (
    <img id={imgId} src={src} alt={alt} className={className} loading="eager" fetchPriority="high" decoding="async" />
  ) : (
    // Not loading="lazy": the site's own test suite (site-audit.spec.ts) asserts
    // every <img> is loaded and complete without scrolling the page first.
    <img id={imgId} src={src} alt={alt} className={className} decoding="async" />
  );
}

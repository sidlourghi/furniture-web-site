// Renders nothing (not an <img src=""/>) when a product has no photo yet —
// e.g. RLS/empty storage, or an admin-created product awaiting photo upload.
// The parent already paints a neutral background behind this, so an empty
// slot reads as "no photo" rather than a broken image icon.
export function ProductImage({ src, alt, className, imgId }: { src?: string; alt: string; className: string; imgId?: string }) {
  if (!src) return <div id={imgId} className={className} />;
  return <img id={imgId} src={src} alt={alt} className={className} />;
}

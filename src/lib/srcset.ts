import { IMAGE_VARIANTS } from "../data/imageVariants";

/** srcSet listing the smaller copies made by scripts/image-variants.py; undefined if there are none. */
export function srcSetFor(src?: string): string | undefined {
  const widths = src ? IMAGE_VARIANTS[src] : undefined;
  if (!src || !widths) return undefined;
  const stem = src.replace(/\.(webp|png|jpg)$/, "");
  return widths.map((w, i) => (i === widths.length - 1 ? `${src} ${w}w` : `${stem}-${w}.webp ${w}w`)).join(", ");
}

/** "auto" lets Chrome pick by the image's real layout width (lazy images only); others assume full width. */
export const SIZES = "auto, (min-width: 1152px) 1152px, 100vw";

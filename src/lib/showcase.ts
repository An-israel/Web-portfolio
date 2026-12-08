/** Up to 4 images for a showcase card: cover first, then the gallery, no duplicates. */
export function showcaseImages(cover: string | null | undefined, gallery: string[] | null | undefined): string[] {
  return [cover, ...(gallery || [])]
    .filter((x): x is string => !!x)
    .filter((x, i, a) => a.indexOf(x) === i)
    .slice(0, 4);
}

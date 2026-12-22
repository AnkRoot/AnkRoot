type WorkImageSource = {
  src: string;
  width: number;
};

type ResponsiveWorkImage = WorkImageSource & {
  variants: readonly WorkImageSource[];
};

export const buildWorkImageSrcSet = (image: ResponsiveWorkImage) => {
  if (image.variants.length === 0) return undefined;

  const sources = new Map<number, string>();
  image.variants.forEach(({ src, width }) => sources.set(width, src));
  sources.set(image.width, image.src);

  return [...sources.entries()]
    .sort(([leftWidth], [rightWidth]) => leftWidth - rightWidth)
    .map(([width, src]) => `${src} ${width}w`)
    .join(', ');
};

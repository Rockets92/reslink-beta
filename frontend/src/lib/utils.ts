export const normalizeWorkerUrl = (input: string): string => {
  const trimmed = input.trim();
  return trimmed.endsWith("/") ? trimmed.slice(0, -1) : trimmed;
};

export const sortedByPosition = <T extends { position: number }>(items: T[]): T[] =>
  [...items].sort((a, b) => a.position - b.position);

export const nowIso = (): string => new Date().toISOString();

/** Uppercase first character of a name, used for generated icons. */
export const getInitial = (title: string): string => {
  const trimmed = title.trim();
  return trimmed ? trimmed[0].toUpperCase() : "?";
};

/**
 * Deterministic pastel palette derived from a seed string, so the same link
 * always gets the same generated icon. Returns a soft background plus a
 * matching darker foreground that keeps the letter readable in both themes.
 */
export const pastelFromString = (seed: string): { bg: string; fg: string } => {
  let hash = 0;
  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash * 31 + seed.charCodeAt(index)) >>> 0;
  }

  const hue = hash % 360;
  return {
    bg: `hsl(${hue}, 68%, 84%)`,
    fg: `hsl(${hue}, 52%, 30%)`
  };
};

/**
 * True when the image URL points at a format that can carry transparency
 * (PNG and friends), so we should paint a solid backdrop behind it.
 */
export const supportsTransparency = (url: string): boolean => {
  const value = url.trim().toLowerCase();
  if (value.startsWith("data:")) {
    return /^data:image\/(png|webp|gif|svg\+xml)/.test(value);
  }
  return /\.(png|webp|gif|svg)(\?|#|$)/.test(value);
};

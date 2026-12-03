/** Curated accents shown in the CV form color picker. */
export const ACCENT_PALETTE = [
  { id: "blue", hex: "#3a6ea5", label: "Azul" },
  { id: "navy", hex: "#1a3a5c", label: "Navy" },
  { id: "charcoal", hex: "#2f3438", label: "Carbón" },
  { id: "slate", hex: "#4a5568", label: "Pizarra" },
  { id: "gold", hex: "#c9a227", label: "Oro" },
  { id: "rose", hex: "#c08f7e", label: "Rosa" },
  { id: "burgundy", hex: "#8b3a4a", label: "Burdeos" },
  { id: "forest", hex: "#2f6b4f", label: "Bosque" },
  { id: "teal", hex: "#1f8a70", label: "Teal" },
] as const;

export const DEFAULT_ACCENT_COLOR = ACCENT_PALETTE[0].hex;

const HEX_RE = /^#([0-9a-fA-F]{6})$/;

export function isAccentColor(value: unknown): value is string {
  return typeof value === "string" && HEX_RE.test(value.trim());
}

export function resolveAccentColor(
  value: unknown,
  fallback: string = DEFAULT_ACCENT_COLOR,
): string {
  if (isAccentColor(value)) return value.trim().toLowerCase();
  if (isAccentColor(fallback)) return fallback.trim().toLowerCase();
  return DEFAULT_ACCENT_COLOR;
}

function parseHex(hex: string): { r: number; g: number; b: number } {
  const raw = hex.replace("#", "");
  return {
    r: parseInt(raw.slice(0, 2), 16),
    g: parseInt(raw.slice(2, 4), 16),
    b: parseInt(raw.slice(4, 6), 16),
  };
}

function toHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return `#${[clamp(r), clamp(g), clamp(b)]
    .map((n) => n.toString(16).padStart(2, "0"))
    .join("")}`;
}

/** Darken a hex color toward black by `amount` (0–1). */
export function darken(hex: string, amount: number): string {
  const { r, g, b } = parseHex(resolveAccentColor(hex));
  const t = 1 - Math.max(0, Math.min(1, amount));
  return toHex(r * t, g * t, b * t);
}

/** Mix hex toward white by `amount` (0–1) for pale tints. */
export function lighten(hex: string, amount: number): string {
  const { r, g, b } = parseHex(resolveAccentColor(hex));
  const a = Math.max(0, Math.min(1, amount));
  return toHex(r + (255 - r) * a, g + (255 - g) * a, b + (255 - b) * a);
}

/** Relative luminance (0–1) for contrast choices. */
export function luminance(hex: string): number {
  const { r, g, b } = parseHex(resolveAccentColor(hex));
  const channel = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrastText(hex: string): string {
  return luminance(hex) > 0.55 ? "#1a1a1a" : "#ffffff";
}

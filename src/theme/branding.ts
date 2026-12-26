export interface SiteBrand {
  name: string;
  logo: string | null;
  primary: string | null;
  accent: string | null;
}

export const brandColor = (value: string | null) =>
  value && /^#[0-9a-f]{6}$/iu.test(value) ? value : null;

const linear = (byte: number) => {
  const value = byte / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
};

// Keep the published color if it fits this role. Otherwise mix toward black or
// white in sRGB, testing the rounded channels that the browser will paint.
const tone = (color: string, target: number, light = false) => {
  const channels = [1, 3, 5].map((i) => Number.parseInt(color.slice(i, i + 2), 16));
  const end = light ? 255 : 0;
  for (let step = 0; step <= 100; step++) {
    const rgb = channels.map((value) => Math.round(value + ((end - value) * step) / 100));
    const [r = 0, g = 0, b = 0] = rgb;
    const luminance = 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
    if (light ? luminance >= target : luminance <= target) {
      return "#" + rgb.map((value) => value.toString(16).padStart(2, "0")).join("");
    }
  }
  return color;
};

export const brandStyles = (brand?: SiteBrand | null) => {
  if (!brand) {
    return undefined;
  }
  const primary = brandColor(brand.primary);
  const accent = brandColor(brand.accent);
  const action = accent ?? primary;
  if (!action) {
    return undefined;
  }
  // Links also sit on highlighted controls. Maintain contrast across both surfaces.
  return {
    "--brand-primary": primary ?? undefined,
    "--brand-accent": accent ?? undefined,
    "--color-inverse": tone(primary ?? action, 0.045),
    "--color-accent": tone(action, 0.1),
    "--color-highlight": tone(action, 0.7, true),
  };
};

export const STYLES = {
  warm: { brightness: 1.15, saturation: 1.35, hue: -3 },
  fresh: { brightness: 1.25, saturation: 1.20, hue: 2 },
  premium: { brightness: 1.05, saturation: 1.15, hue: -1 },
};

export type StyleType = keyof typeof STYLES;

export const STYLE_LABELS: Record<StyleType, string> = {
  warm: "暖调食欲",
  fresh: "清新明亮",
  premium: "高级质感",
};

export const MAX_FILE_SIZE = 10 * 1024 * 1024;

export const ALLOWED_EXTENSIONS = ["image/jpeg", "image/png", "image/webp"];

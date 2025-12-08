/**
 * Color utilities for Vietnamese calendar colors
 * Maps Vietnamese color names to lighter background colors
 */

export interface ColorConfig {
  original: string;      // Original color (darker)
  light: string;         // Light background color
  text: string;          // Text color for contrast
  name: string;          // English name
  vietnamese: string;    // Vietnamese name
}

/**
 * Vietnamese color mapping with lighter shades for backgrounds
 */
export const vietnameseColors: Record<string, ColorConfig> = {
  'đỏ': {
    original: '#DC2626',
    light: '#FEE2E2',      // red-100
    text: '#991B1B',       // red-800
    name: 'Red',
    vietnamese: 'đỏ',
  },
  'tím': {
    original: '#9333EA',
    light: '#F3E8FF',      // purple-100
    text: '#6B21A8',       // purple-800
    name: 'Purple',
    vietnamese: 'tím',
  },
  'xanh': {
    original: '#16A34A',
    light: '#DCFCE7',      // green-100
    text: '#166534',       // green-800
    name: 'Green',
    vietnamese: 'xanh',
  },
  'trắng': {
    original: '#E5E7EB',   // gray-200 (smoke gray instead of pure white)
    light: '#F3F4F6',      // gray-100
    text: '#2F4F4F',       // darkslategray for better contrast
    name: 'White',
    vietnamese: 'trắng',
  },
  'xanh lá': {
    original: '#16A34A',
    light: '#DCFCE7',      // green-100
    text: '#166534',       // green-800
    name: 'Green',
    vietnamese: 'xanh lá',
  },
  'xanh dương': {
    original: '#2563EB',
    light: '#DBEAFE',      // blue-100
    text: '#1E40AF',       // blue-800
    name: 'Blue',
    vietnamese: 'xanh dương',
  },
  'vàng': {
    original: '#FACC15',
    light: '#FEF9C3',      // yellow-100
    text: '#854D0E',       // yellow-800
    name: 'Yellow',
    vietnamese: 'vàng',
  },
  'hồng': {
    original: '#EC4899',
    light: '#FCE7F3',      // pink-100
    text: '#9F1239',       // pink-800
    name: 'Pink',
    vietnamese: 'hồng',
  },
  'nâu': {
    original: '#92400E',
    light: '#FEF3C7',      // amber-100
    text: '#78350F',       // amber-900
    name: 'Brown',
    vietnamese: 'nâu',
  },
  'đen': {
    original: '#000000',
    light: '#E5E7EB',      // gray-200
    text: '#000000',       // black
    name: 'Black',
    vietnamese: 'đen',
  },
  'cam': {
    original: '#EA580C',
    light: '#FFEDD5',      // orange-100
    text: '#9A3412',       // orange-800
    name: 'Orange',
    vietnamese: 'cam',
  },
  'tím than': {
    original: '#581C87',
    light: '#FAF5FF',      // purple-50
    text: '#581C87',       // purple-900
    name: 'Dark Purple',
    vietnamese: 'tím than',
  },
  'xám': {
    original: '#6B7280',
    light: '#F3F4F6',      // gray-100
    text: '#374151',       // gray-700
    name: 'Gray',
    vietnamese: 'xám',
  },
};

/**
 * Special colors for calendar
 */
export const specialColors = {
  today: {
    light: '#FEF3C7',      // amber-100 - distinct from all event colors
    border: '#F59E0B',     // amber-500
    text: '#78350F',       // amber-900
  },
  default: {
    light: '#F9FAFB',      // gray-50 - very light gray for no-color dates
    border: '#E5E7EB',     // gray-200
    text: '#6B7280',       // gray-500
  },
};

/**
 * Get color configuration for a Vietnamese color name
 * @param color - Vietnamese color name
 * @returns Color configuration or undefined
 */
export function getColorConfig(color?: string): ColorConfig | undefined {
  if (!color) return undefined;
  return vietnameseColors[color.toLowerCase()];
}

/**
 * Get background color for a date based on event color
 * @param color - Vietnamese color name from event
 * @param isToday - Whether this is today's date
 * @returns Background color hex code
 */
export function getDateBackgroundColor(color?: string, isToday: boolean = false): string {
  // Today always gets special highlighting
  if (isToday) {
    return specialColors.today.light;
  }

  // If no color, use default
  if (!color) {
    return specialColors.default.light;
  }

  // Get color config
  const config = getColorConfig(color);
  if (config) {
    return config.light;
  }

  // Fallback to default
  return specialColors.default.light;
}

/**
 * Get border color for a date
 * @param color - Vietnamese color name from event
 * @param isToday - Whether this is today's date
 * @returns Border color hex code
 */
export function getDateBorderColor(color?: string, isToday: boolean = false): string {
  if (isToday) {
    return specialColors.today.border;
  }

  if (!color) {
    return specialColors.default.border;
  }

  const config = getColorConfig(color);
  if (config) {
    return config.original;
  }

  return specialColors.default.border;
}

/**
 * Get text color for a date
 * @param color - Vietnamese color name from event
 * @param isToday - Whether this is today's date
 * @returns Text color hex code
 */
export function getDateTextColor(color?: string, isToday: boolean = false): string {
  if (isToday) {
    return specialColors.today.text;
  }

  if (!color) {
    return specialColors.default.text;
  }

  const config = getColorConfig(color);
  if (config) {
    return config.text;
  }

  return specialColors.default.text;
}

/**
 * Get all colors used in events (for legend)
 * @param events - Array of calendar events
 * @returns Array of unique colors with their configurations
 */
export function getUsedColors(events: Array<{ color?: string }>): ColorConfig[] {
  const colors = new Set<string>();

  events.forEach(event => {
    if (event.color) {
      colors.add(event.color);
    }
  });

  return Array.from(colors)
    .map(color => getColorConfig(color))
    .filter((config): config is ColorConfig => config !== undefined)
    .sort((a, b) => a.vietnamese.localeCompare(b.vietnamese));
}

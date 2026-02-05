
import { PostFormat, Language } from './types';

export const FORMAT_DETAILS = {
  [PostFormat.STORY]: { label: 'Story', ratio: '9:16', classes: 'aspect-[9/16]' },
  [PostFormat.SQUARE]: { label: 'Square', ratio: '1:1', classes: 'aspect-square' },
  [PostFormat.VERTICAL]: { label: 'Vertical', ratio: '4:5', classes: 'aspect-[4/5]' },
  [PostFormat.CAROUSEL]: { label: 'Carousel', ratio: '1:1', classes: 'aspect-square' },
};

export const LANGUAGE_CONFIG = {
  [Language.ITALIAN]: { name: 'Italiano', dir: 'ltr' as const },
  [Language.ENGLISH]: { name: 'English', dir: 'ltr' as const },
  [Language.HEBREW]: { name: 'Hebrew (עברית)', dir: 'rtl' as const },
};

export const APP_PALETTE = {
  warm: ['#D2B48C', '#F5F5DC', '#8B4513', '#BC8F8F'], // Tan, Beige, SaddleBrown, RosyBrown
  premium: ['#1A1A1A', '#FFFFFF', '#D4AF37', '#C0C0C0'], // Gold, Silver, Black, White
};


export enum Language {
  ITALIAN = 'it',
  ENGLISH = 'en',
  HEBREW = 'he'
}

export enum PostFormat {
  STORY = '9:16',
  SQUARE = '1:1',
  VERTICAL = '4:5',
  CAROUSEL = 'carousel'
}

export interface User {
  id: string;
  email: string;
  name?: string;
  avatarUrl?: string;
}

export interface BrandKit {
  id: string;
  name: string;
  sector: string;
  description: string;
  websiteUrl?: string;
  logoUrls: string[]; // Supports multiple logos
  primaryColor: string;
  secondaryColor: string;
  mood: string; 
  keywords: string[];
  elementsToAvoid: string[];
}

export interface Slide {
  id: string;
  imageText: string;
  imageUrl?: string;
  layoutType: 'center' | 'bottom' | 'top' | 'asymmetric';
}

export interface InstagramPost {
  id: string;
  brandId: string;
  language: Language;
  format: PostFormat;
  purpose: string;
  mainMessage: string;
  cta?: string;
  includeLogo: boolean;
  slides: Slide[];
  caption: string;
  hashtags: string[][]; 
  altText: string;
  fileName: string;
}

export interface FileData {
  data: string; // base64
  mimeType: string;
  name: string;
}
